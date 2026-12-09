"use client";

import {
  ArrowDownCircle,
  ArrowUpCircle,
  Car,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  House,
  type LucideIcon,
  Receipt,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
  Wallet,
} from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { ColorPicker } from "@/components/shared/ColorPicker";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { IconPicker } from "@/components/shared/IconPicker";
import { SegmentedField } from "@/components/shared/Segmented";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createCategoryAction,
  updateCategoryAction,
} from "@/features/finance/actions";
import {
  CATEGORY_ICONS,
  type CategoryColor,
  type CategoryIcon,
  type CategoryKind,
  type CategoryRecord,
  isDuplicateName,
} from "@/features/finance/logic";
import {
  categorySchema,
  updateCategorySchema,
} from "@/features/finance/schema";
import { CARD_COLORS } from "@/lib/card-colors";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { SaveButtonLabel } from "@/components/shared/SaveButtonLabel";

const KIND_ICONS: Record<string, LucideIcon> = {
  expense: ArrowDownCircle,
  income: ArrowUpCircle,
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: CategoryRecord | null;
  defaultKind?: CategoryKind;
  existingCategories?: readonly CategoryRecord[];
  onSaved?: (saved: CategoryRecord) => void;
};

type FieldErrors = Partial<Record<"name" | "kind" | "icon" | "color", string>>;

export const CATEGORY_ICON_COMPONENTS: Record<CategoryIcon, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  house: House,
  receipt: Receipt,
  "shopping-bag": ShoppingBag,
  heart: Heart,
  "gamepad-2": Gamepad2,
  wallet: Wallet,
  gift: Gift,
  "trending-up": TrendingUp,
  "graduation-cap": GraduationCap,
  sparkles: Sparkles,
};

export const CATEGORY_COLOR_BG_CLASSES: Record<CategoryColor, string> =
  CARD_COLORS;

const CATEGORY_KIND_OPTIONS: readonly {
  value: CategoryKind;
  labelKey: ViKey;
}[] = [
  { value: "expense", labelKey: "finance.categories.kinds.expense" },
  { value: "income", labelKey: "finance.categories.kinds.income" },
];

function initialValues(
  category?: CategoryRecord | null,
  defaultKind: CategoryKind = "expense",
) {
  return {
    name: category?.name ?? "",
    kind: (category?.kind ?? defaultKind) as CategoryKind,
    icon: (category?.icon ?? "utensils") as CategoryIcon,
    color: (category?.color ?? "orange") as CategoryColor,
  };
}

/**
 * Sheet thêm hoặc sửa Danh mục thu chi dựng trên shadcn Input, Label, Button cùng IconPicker và ColorPicker.
 */
export function CategorySheet({
  open,
  onOpenChange,
  category,
  defaultKind = "expense",
  existingCategories = [],
  onSaved,
}: Props) {
  const baseId = useId();
  const isEdit = Boolean(category?.id);
  const init = initialValues(category, defaultKind);

  const [name, setName] = useState(init.name);
  const [kind, setKind] = useState<CategoryKind>(init.kind);
  const [icon, setIcon] = useState<CategoryIcon>(init.icon);
  const [color, setColor] = useState<CategoryColor>(init.color);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const resetKey = `${open ? "open" : "closed"}-${category?.id ?? "new"}-${defaultKind}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = initialValues(category, defaultKind);
    setName(next.name);
    setKind(next.kind);
    setIcon(next.icon);
    setColor(next.color);
    setErrors({});
  }

  const resetForm = () => {
    const next = initialValues(category, defaultKind);
    setName(next.name);
    setKind(next.kind);
    setIcon(next.icon);
    setColor(next.color);
    setErrors({});
  };

  const dirty =
    name !== init.name ||
    (!isEdit && kind !== init.kind) ||
    icon !== init.icon ||
    color !== init.color;

  const nameId = `${baseId}-name`;
  const nameErrId = `${baseId}-name-error`;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const effectiveKind = isEdit && category ? category.kind : kind;
    const parsed =
      isEdit && category
        ? updateCategorySchema.safeParse({
            id: category.id,
            name,
            icon,
            color,
          })
        : categorySchema.safeParse({
            name,
            kind: effectiveKind,
            icon,
            color,
          });

    const nextErrors: FieldErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors | undefined;
        const key = field ?? "name";
        if (!nextErrors[key]) {
          const msg = issue.message.startsWith("finance.errors.")
            ? t(issue.message as ViKey)
            : issue.message;
          nextErrors[key] = msg;
        }
      }
    } else {
      const sameKindItems = existingCategories.filter(
        (c) => c.kind === effectiveKind,
      );
      if (
        isDuplicateName(
          sameKindItems,
          parsed.data.name,
          isEdit ? category?.id : undefined,
        )
      ) {
        nextErrors.name = t("finance.errors.duplicateName");
      }
    }

    if (!parsed.success || Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }

    setErrors({});
    startTransition(async () => {
      const res =
        isEdit && category
          ? await updateCategoryAction({
              id: category.id,
              name: parsed.data.name,
              icon: parsed.data.icon,
              color: parsed.data.color,
            })
          : await createCategoryAction({
              name: parsed.data.name,
              kind: effectiveKind,
              icon: parsed.data.icon,
              color: parsed.data.color,
            });

      if (!res.ok) {
        if (res.error.message === t("finance.errors.duplicateName")) {
          setErrors({ name: res.error.message });
          setTimeout(() => summaryRef.current?.focus(), 0);
          return;
        }
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }

      notifyInfo(
        isEdit
          ? t("finance.toasts.categorySaved")
          : t("finance.toasts.categoryAdded"),
      );
      onSaved?.(res.data);
      onOpenChange(false);
    });
  }

  const errorItems = errors.name ? [{ id: nameId, message: errors.name }] : [];

  return (
    <Sheet
      className="CategorySheet"
      open={open}
      onOpenChange={onOpenChange}
      title={
        isEdit
          ? t("finance.categories.sheet.editTitle")
          : t("finance.categories.sheet.addTitle")
      }
      dirty={dirty}
      onDiscard={resetForm}
      footer={
        <Button
          aria-busy={pending}
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          <SaveButtonLabel
            pending={pending}
            pendingText={t("finance.categories.sheet.saving")}
          />
        </Button>
      }
    >
      <form
        id={`${baseId}-form`}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 px-4 py-2"
      >
        {errorItems.length > 0 ? (
          <FormErrorSummary
            ref={summaryRef}
            title={t("auth.errors.summaryTitle").replace(
              "{n}",
              String(errorItems.length),
            )}
            items={errorItems}
          />
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={nameId}>{t("finance.categories.fields.name")}</Label>
          <Input
            id={nameId}
            name="name"
            type="text"
            data-autofocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) {
                setErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            placeholder={t("finance.categories.placeholders.name")}
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={errors.name ? nameErrId : undefined}
            className="rounded-xl"
          />
          {errors.name ? (
            <p id={nameErrId} className="text-[0.8125rem] text-danger">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>{t("finance.categories.fields.kind")}</Label>
          <SegmentedField
            label={t("finance.categories.fields.kindGroupLabel")}
            value={kind}
            onChange={setKind}
            locked={isEdit}
            options={CATEGORY_KIND_OPTIONS.map((opt) => {
              const Icon = KIND_ICONS[opt.value];
              return {
                value: opt.value,
                label: t(opt.labelKey),
                icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
              };
            })}
          />
        </div>

        <IconPicker
          label={t("finance.categories.fields.icon")}
          groupLabel={t("finance.categories.fields.iconGroupLabel")}
          options={CATEGORY_ICONS.map((iconKey) => ({
            value: iconKey,
            label: t(`finance.categories.icons.${iconKey}` as const),
            icon: CATEGORY_ICON_COMPONENTS[iconKey],
          }))}
          value={icon}
          onChange={setIcon}
        />

        <ColorPicker
          label={t("finance.categories.fields.color")}
          groupLabel={t("finance.categories.fields.colorGroupLabel")}
          value={color}
          onChange={setColor}
        />
      </form>
    </Sheet>
  );
}
