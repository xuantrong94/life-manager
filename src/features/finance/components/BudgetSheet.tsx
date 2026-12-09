"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { setBudgetAction } from "@/features/finance/actions";
import {
  type BudgetRow,
  type CategoryRecord,
  formatAmountInput,
} from "@/features/finance/logic";
import { budgetSchema } from "@/features/finance/schema";
import { pillStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { CATEGORY_ICON_COMPONENTS } from "./CategorySheet";
import { SaveButtonLabel } from "@/components/shared/SaveButtonLabel";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  month: string;
  editingBudget?: BudgetRow | null;
  defaultCategoryId?: string | null;
  categories: readonly CategoryRecord[];
};

const TOTAL_TARGET_KEY = "__total__";

function buildInitialState(
  editingBudget: BudgetRow | null | undefined,
  defaultCategoryId: string | null | undefined,
) {
  if (editingBudget) {
    return {
      targetKey: editingBudget.categoryId ?? TOTAL_TARGET_KEY,
      limitText: formatAmountInput(String(editingBudget.limitVnd)),
    };
  }
  return {
    targetKey: defaultCategoryId ?? TOTAL_TARGET_KEY,
    limitText: "",
  };
}

/**
 * Biểu mẫu đặt hoặc sửa hạn mức Ngân sách tháng dựng trên shadcn Input, Label, RadioGroup và Button.
 * Giữ khóa đối tượng khi sửa, bàn phím số mở sẵn và xác thực hạn mức 1..10^13 đồng.
 */
export function BudgetSheet({
  open,
  onOpenChange,
  month,
  editingBudget = null,
  defaultCategoryId = null,
  categories,
}: Props) {
  const router = useRouter();
  const baseId = useId();
  const limitId = `${baseId}-limit`;
  const limitErrorId = `${baseId}-limit-error`;

  const resetKey = `${open ? "1" : "0"}:${month}:${editingBudget?.id ?? "new"}:${editingBudget?.limitVnd ?? ""}:${defaultCategoryId ?? ""}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  const initial = buildInitialState(editingBudget, defaultCategoryId);

  const [targetKey, setTargetKey] = useState<string>(initial.targetKey);
  const [limitText, setLimitText] = useState<string>(initial.limitText);
  const [limitError, setLimitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = buildInitialState(editingBudget, defaultCategoryId);
    setTargetKey(next.targetKey);
    setLimitText(next.limitText);
    setLimitError(null);
  }

  const activeExpenseCategories = categories.filter(
    (c) => c.kind === "expense" && c.archivedAt === null,
  );

  const editingArchivedCategory =
    editingBudget &&
    editingBudget.categoryId !== null &&
    !activeExpenseCategories.some((c) => c.id === editingBudget.categoryId)
      ? {
          id: editingBudget.categoryId,
          name: editingBudget.name,
          icon: editingBudget.icon,
          archived: editingBudget.archived,
        }
      : null;

  const isEditing = Boolean(editingBudget);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLimitError(null);

    const categoryId = targetKey === TOTAL_TARGET_KEY ? null : targetKey;
    const parsed = budgetSchema.safeParse({
      month,
      categoryId,
      limitVnd: limitText,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const msgKey = firstIssue?.message;
      const msg =
        msgKey &&
        (msgKey.startsWith("finance.budgets.errors.") ||
          msgKey.startsWith("finance.errors."))
          ? t(msgKey as ViKey)
          : t("finance.budgets.errors.limitRange");
      setLimitError(msg);
      return;
    }

    startTransition(async () => {
      const res = await setBudgetAction(parsed.data);
      if (!res.ok) {
        setLimitError(res.error.message);
        notifyError(res.error.message);
        return;
      }
      onOpenChange(false);
      notifyInfo(t("finance.budgets.toasts.saved"), { kind: "success" });
      router.refresh();
    });
  }

  return (
    <Sheet
      className="BudgetSheet"
      open={open}
      onOpenChange={onOpenChange}
      title={
        isEditing
          ? t("finance.budgets.sheet.editTitle")
          : t("finance.budgets.sheet.setTitle")
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        data-budget-form=""
        className="flex flex-col gap-3.5 px-4 pt-2 pb-6"
      >
        <div className="flex flex-col gap-1.5">
          <Label>{t("finance.budgets.fields.targetLabel")}</Label>
          <RadioGroup
            value={targetKey}
            onValueChange={(next) => {
              if (!isEditing) setTargetKey(next);
            }}
            disabled={isEditing}
            aria-label={t("finance.budgets.fields.targetGroupLabel")}
          >
            {(!isEditing || targetKey === TOTAL_TARGET_KEY) && (
              <RadioGroupItem
                value={TOTAL_TARGET_KEY}
                disabled={isEditing}
                data-budget-target-option="total"
                className={cn(
                  "inline-flex h-control w-auto items-center gap-1.5 rounded-pill px-3.5 text-sm disabled:cursor-default disabled:opacity-100",
                  pillStateClass(targetKey === TOTAL_TARGET_KEY),
                )}
              >
                <span>{t("finance.budgets.totalOption")}</span>
              </RadioGroupItem>
            )}

            {activeExpenseCategories
              .filter((cat) => !isEditing || cat.id === targetKey)
              .map((cat) => {
                const selected = targetKey === cat.id;
                const IconComp = CATEGORY_ICON_COMPONENTS[cat.icon] ?? Sparkles;
                return (
                  <RadioGroupItem
                    key={cat.id}
                    value={cat.id}
                    disabled={isEditing}
                    data-budget-target-option={cat.id}
                    className={cn(
                      "inline-flex h-auto min-h-control w-auto max-w-full items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-sm whitespace-normal disabled:cursor-default disabled:opacity-100",
                      pillStateClass(selected),
                    )}
                  >
                    <IconComp
                      aria-hidden="true"
                      className={cn(
                        "size-4 shrink-0",
                        selected ? "" : "text-ink-secondary",
                      )}
                      strokeWidth={1.75}
                    />
                    <span className="min-w-0 break-words">{cat.name}</span>
                  </RadioGroupItem>
                );
              })}

            {editingArchivedCategory ? (
              <RadioGroupItem
                value={editingArchivedCategory.id}
                disabled
                data-budget-target-option={editingArchivedCategory.id}
                className={cn(
                  "inline-flex h-auto min-h-control w-auto max-w-full cursor-default items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-sm whitespace-normal disabled:opacity-100",
                  pillStateClass(true),
                )}
              >
                <span className="min-w-0 break-words">
                  {editingArchivedCategory.name} (
                  {t("finance.budgets.archivedBadge")})
                </span>
              </RadioGroupItem>
            ) : null}
          </RadioGroup>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={limitId}>
            {t("finance.budgets.fields.limitLabel")}
          </Label>
          <Input
            id={limitId}
            name="limitVnd"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            data-autofocus
            data-budget-limit-input=""
            value={limitText}
            onChange={(e) => {
              setLimitText(formatAmountInput(e.target.value));
              if (limitError) setLimitError(null);
            }}
            placeholder={t("finance.budgets.placeholders.limit")}
            aria-invalid={Boolean(limitError) || undefined}
            aria-describedby={limitError ? limitErrorId : undefined}
            className="h-16 rounded-control px-4 text-right text-[1.75rem] font-semibold tabular-nums"
          />
          {limitError ? (
            <p
              id={limitErrorId}
              role="alert"
              className="text-[0.8125rem] text-danger"
            >
              {limitError}
            </p>
          ) : null}
        </div>

        <Button
          aria-busy={isPending}
          type="submit"
          requiresOnline
          disabled={isPending}
          data-budget-submit=""
          className="mt-1 h-control-lg w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
        >
          <SaveButtonLabel
            pending={isPending}
            pendingText={t("finance.budgets.sheet.saving")}
          />
        </Button>
      </form>
    </Sheet>
  );
}
