"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { setBudgetAction } from "@/features/finance/actions";
import {
  type BudgetRow,
  type CategoryRecord,
  formatAmountInput,
} from "@/features/finance/logic";
import { budgetSchema } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { CATEGORY_ICON_COMPONENTS } from "./CategorySheet";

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
 * Biểu mẫu đặt hoặc sửa hạn mức Ngân sách tháng (Tổng hoặc theo Danh mục chi đang hoạt động) trên `/finance?tab=budgets` (Story 3.4, FR-20, UX-DR10):
 * - Khi đặt mới: cho phép chọn chip `"Tổng"` hoặc các Danh mục chi đang hoạt động (`kind === "expense" && archivedAt === null`).
 * - Khi sửa hạn mức đang có (`editingBudget` truyền vào): khóa đối tượng áp dụng (hiển thị cả khi Danh mục đó đã bị ẩn để người dùng sửa được hạn mức lịch sử).
 * - Ô nhập hạn mức `inputMode="numeric"` tự động chèn dấu chấm phân cách nghìn (`formatAmountInput`), kiểm 1..10^13 đồng và nối lỗi dưới trường qua `aria-describedby`.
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

  // Khi đang sửa một hạn mức của Danh mục đã ẩn, vẫn hiện chip của Danh mục đó (chỉ đọc)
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
      notifyInfo(t("finance.budgets.toasts.saved"));
      router.refresh();
    });
  }

  return (
    <Sheet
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
        {/* Áp dụng cho: Tổng hoặc Danh mục chi */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink-primary">
            {t("finance.budgets.fields.targetLabel")}
          </span>
          <div
            role="radiogroup"
            aria-label={t("finance.budgets.fields.targetGroupLabel")}
            className="flex flex-wrap gap-2"
          >
            {(!isEditing || targetKey === TOTAL_TARGET_KEY) && (
              <button
                type="button"
                role="radio"
                aria-checked={targetKey === TOTAL_TARGET_KEY}
                disabled={isEditing}
                data-budget-target-option="total"
                onClick={() => {
                  if (!isEditing) setTargetKey(TOTAL_TARGET_KEY);
                }}
                className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-pill border px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default ${
                  targetKey === TOTAL_TARGET_KEY
                    ? "border-accent bg-card-green font-semibold text-ink-primary"
                    : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
                }`}
              >
                <span>{t("finance.budgets.totalOption")}</span>
              </button>
            )}

            {activeExpenseCategories
              .filter((cat) => !isEditing || cat.id === targetKey)
              .map((cat) => {
                const selected = targetKey === cat.id;
                const IconComp =
                  CATEGORY_ICON_COMPONENTS[cat.icon] ?? Sparkles;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isEditing}
                    data-budget-target-option={cat.id}
                    onClick={() => {
                      if (!isEditing) setTargetKey(cat.id);
                    }}
                    className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-pill border px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default ${
                      selected
                        ? "border-accent bg-card-green font-semibold text-ink-primary"
                        : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
                    }`}
                  >
                    <IconComp
                      aria-hidden="true"
                      className={`size-4 shrink-0 ${
                        selected ? "text-accent" : "text-ink-secondary"
                      }`}
                      strokeWidth={1.75}
                    />
                    <span>{cat.name}</span>
                  </button>
                );
              })}

            {editingArchivedCategory ? (
              <button
                type="button"
                role="radio"
                aria-checked={true}
                disabled={true}
                data-budget-target-option={editingArchivedCategory.id}
                className="inline-flex h-11 cursor-default items-center gap-1.5 rounded-pill border border-accent bg-card-green px-3.5 text-sm font-semibold text-ink-primary"
              >
                <span>
                  {editingArchivedCategory.name} (
                  {t("finance.budgets.archivedBadge")})
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Ô nhập hạn mức */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={limitId}
            className="text-sm font-medium text-ink-primary"
          >
            {t("finance.budgets.fields.limitLabel")}
          </label>
          <input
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
            aria-invalid={Boolean(limitError)}
            aria-describedby={limitError ? limitErrorId : undefined}
            className={`h-16 w-full rounded-control border bg-surface-subtle px-4 text-right text-[1.75rem] font-semibold tabular-nums text-ink-primary placeholder:text-ink-tertiary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              limitError ? "border-danger" : "border-field"
            }`}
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
          type="submit"
          requiresOnline
          disabled={isPending}
          data-budget-submit=""
          className="mt-1 h-12 w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
        >
          {isPending ? t("finance.budgets.sheet.saving") : t("common.save")}
        </Button>
      </form>
    </Sheet>
  );
}
