"use client";

import {
  Car,
  Check,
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
import { Chip } from "@/components/shared/Chip";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  createCategoryAction,
  updateCategoryAction,
} from "@/features/finance/actions";
import {
  CATEGORY_COLORS,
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
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chế độ sửa: truyền bản ghi cần sửa; không truyền là thêm mới. */
  category?: CategoryRecord | null;
  /** Loại mặc định khi thêm mới (`"expense"` | `"income"`). */
  defaultKind?: CategoryKind;
  /** Danh sách Danh mục hiện có của người dùng để kiểm tra trùng tên theo cùng loại. */
  existingCategories?: readonly CategoryRecord[];
  onSaved?: (saved: CategoryRecord) => void;
};

type FieldErrors = Partial<
  Record<"name" | "kind" | "icon" | "color", string>
>;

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

export const CATEGORY_COLOR_BG_CLASSES: Record<CategoryColor, string> = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  pink: "bg-card-pink",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
};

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
 * Sheet thêm hoặc sửa Danh mục thu chi trên `/finance` (Story 3.1, FR-19, UX-DR3):
 * - Tên (1..40 ký tự, không trùng trong cùng loại `expense`/`income`)
 * - Loại (`Chi` / `Thu`, chỉ chọn khi thêm mới; khi sửa bị khóa không đổi được)
 * - Nhóm radio 12 Biểu tượng (`role="radiogroup"`, `role="radio"`, `aria-checked`, `aria-label` tiếng Việt)
 * - Nhóm radio 6 Màu token (`role="radiogroup"`, `role="radio"`, `aria-checked`, `aria-label` tiếng Việt)
 * - Nút Lưu dính đáy `requiresOnline`; hỏi "Bỏ thay đổi?" khi đóng dở.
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
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          {pending ? t("finance.categories.sheet.saving") : t("common.save")}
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

        <div>
          <label
            htmlFor={nameId}
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            {t("finance.categories.fields.name")}
          </label>
          <input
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
            className={`h-12 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.name ? "border-danger" : "border-field"
            }`}
          />
          {errors.name ? (
            <p
              id={nameErrId}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("finance.categories.fields.kind")}
          </span>
          <div
            role="group"
            aria-label={t("finance.categories.fields.kindGroupLabel")}
            className="flex flex-wrap gap-2"
          >
            {CATEGORY_KIND_OPTIONS.map((opt) => {
              const selected = kind === opt.value;
              return (
                <Chip
                  key={opt.value}
                  selected={selected}
                  disabled={isEdit}
                  onSelect={() => {
                    if (!isEdit) {
                      setKind(opt.value);
                    }
                  }}
                  className="h-11 px-4 text-[0.9375rem] before:inset-0"
                >
                  {selected ? (
                    <Check
                      aria-hidden="true"
                      className="size-4 text-accent"
                      strokeWidth={2.25}
                    />
                  ) : null}
                  <span>{t(opt.labelKey)}</span>
                </Chip>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("finance.categories.fields.icon")}
          </span>
          <div
            role="radiogroup"
            aria-label={t("finance.categories.fields.iconGroupLabel")}
            className="flex flex-wrap gap-2"
          >
            {CATEGORY_ICONS.map((iconKey) => {
              const selected = icon === iconKey;
              const IconComp = CATEGORY_ICON_COMPONENTS[iconKey];
              const label = t(`finance.categories.icons.${iconKey}` as const);
              return (
                <button
                  key={iconKey}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={label}
                  onClick={() => setIcon(iconKey)}
                  className={`grid size-11 cursor-pointer place-items-center rounded-xl text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected
                      ? "border-2 border-accent bg-card-green"
                      : "border border-field bg-surface-base hover:bg-surface-subtle"
                  }`}
                >
                  <IconComp
                    aria-hidden="true"
                    className="size-[22px]"
                    strokeWidth={1.75}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("finance.categories.fields.color")}
          </span>
          <div
            role="radiogroup"
            aria-label={t("finance.categories.fields.colorGroupLabel")}
            className="flex flex-wrap gap-2"
          >
            {CATEGORY_COLORS.map((colorKey) => {
              const selected = color === colorKey;
              const label = t(`finance.categories.colors.${colorKey}` as const);
              return (
                <button
                  key={colorKey}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={label}
                  onClick={() => setColor(colorKey)}
                  className={`grid size-11 cursor-pointer place-items-center rounded-full text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    CATEGORY_COLOR_BG_CLASSES[colorKey]
                  } ${
                    selected
                      ? "border-2 border-accent"
                      : "border border-field"
                  }`}
                >
                  {selected ? (
                    <Check
                      aria-hidden="true"
                      className="size-5 text-ink-primary"
                      strokeWidth={2.25}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </form>
    </Sheet>
  );
}
