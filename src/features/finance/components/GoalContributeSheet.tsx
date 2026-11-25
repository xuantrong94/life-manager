"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { contributeGoalAction } from "@/features/finance/actions";
import {
  formatAmountInput,
  goalStatus,
  type SavingsGoalRow,
} from "@/features/finance/logic";
import { contributeGoalSchema } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { formatVnd, parseVnd } from "@/lib/money";
import { notifyError, notifyInfo } from "@/lib/notify";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: SavingsGoalRow | null;
  onContributed?: (updated: SavingsGoalRow, addedAmountVnd: number) => void;
};

/**
 * Biểu mẫu góp thêm tiền vào một Mục tiêu tiết kiệm trên `/finance?tab=savings` (Story 3.7, FR-24):
 * - Hiển thị số tiền hiện đã tích và số tiền đích (`"Hiện đã tích 6.200.000đ. Mục tiêu 20.000.000đ."`).
 * - Ô nhập số tiền góp thêm (`inputMode="numeric"`, `formatAmountInput`, `1..10^13`).
 * - Hiển thị dòng xem trước `"Sau khi góp: 7.200.000đ · 36%"` (hoặc `"Sau khi góp: … · Đã đạt mục tiêu"` khi vượt/đạt đích).
 * - Khi gửi: gọi `contributeGoalAction` cộng dồn nguyên tử và báo kết quả qua `onContributed` (cho vùng `aria-live="polite"`).
 */
export function GoalContributeSheet({
  open,
  onOpenChange,
  goal,
  onContributed,
}: Props) {
  const router = useRouter();
  const baseId = useId();
  const amountId = `${baseId}-contribute-amount`;
  const amountErrorId = `${baseId}-contribute-error`;

  const resetKey = `${open ? "1" : "0"}:${goal?.id ?? ""}:${goal?.currentVnd ?? ""}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  const [amountText, setAmountText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setAmountText("");
    setError(null);
  }

  const parsedAdd = parseVnd(amountText);
  const validAdd =
    parsedAdd !== null && parsedAdd >= 1 ? parsedAdd : 0;
  const afterVnd = (goal?.currentVnd ?? 0) + validAdd;
  const afterStatus = goal
    ? goalStatus(afterVnd, goal.targetVnd)
    : { percent: 0, achieved: false, remaining: 0 };

  const summaryText = goal
    ? t("finance.savings.sheet.contributeSummary")
        .replace("{saved}", formatVnd(goal.currentVnd))
        .replace("{target}", formatVnd(goal.targetVnd))
    : "";

  const previewText =
    goal && validAdd > 0
      ? afterStatus.achieved
        ? t("finance.savings.sheet.contributePreviewAchieved").replace(
            "{after}",
            formatVnd(afterVnd),
          )
        : t("finance.savings.sheet.contributePreview")
            .replace("{after}", formatVnd(afterVnd))
            .replace("{percent}", String(afterStatus.percent))
      : null;

  function translateIssue(key: string | undefined): string {
    if (
      key &&
      (key.startsWith("finance.savings.errors.") ||
        key.startsWith("finance.errors."))
    ) {
      return t(key as ViKey);
    }
    return t("finance.savings.errors.contributeRange");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!goal) return;
    setError(null);

    const parsed = contributeGoalSchema.safeParse({
      id: goal.id,
      amountVnd: amountText,
    });

    if (!parsed.success) {
      setError(translateIssue(parsed.error.issues[0]?.message));
      return;
    }

    startTransition(async () => {
      const res = await contributeGoalAction(parsed.data);
      if (!res.ok) {
        setError(res.error.message);
        notifyError(res.error.message);
        return;
      }

      const st = goalStatus(res.data.currentVnd, res.data.targetVnd);
      const msg = t("finance.savings.toasts.contributed")
        .replace("{amount}", formatVnd(parsed.data.amountVnd))
        .replace("{name}", res.data.name)
        .replace("{current}", formatVnd(res.data.currentVnd))
        .replace("{percent}", String(st.percent));

      onOpenChange(false);
      onContributed?.(res.data, parsed.data.amountVnd);
      notifyInfo(msg);
      router.refresh();
    });
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("finance.savings.sheet.contributeTitle").replace(
        "{name}",
        goal?.name ?? "",
      )}
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        data-goal-contribute-form=""
        className="flex flex-col gap-3.5 px-4 pt-2 pb-6"
      >
        {summaryText ? (
          <p
            data-goal-contribute-summary=""
            className="text-[0.8125rem] text-ink-secondary"
          >
            {summaryText}
          </p>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={amountId}
            className="text-sm font-medium text-ink-primary"
          >
            {t("finance.savings.fields.contributeAmount")}
          </label>
          <input
            id={amountId}
            name="amountVnd"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            data-autofocus
            data-goal-contribute-input=""
            value={amountText}
            onChange={(e) => {
              setAmountText(formatAmountInput(e.target.value));
              if (error) setError(null);
            }}
            placeholder={t("finance.savings.placeholders.contributeAmount")}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? amountErrorId : undefined}
            className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base font-semibold tabular-nums text-ink-primary placeholder:text-ink-tertiary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              error ? "border-danger" : "border-field"
            }`}
          />
          {error ? (
            <p
              id={amountErrorId}
              role="alert"
              className="text-[0.8125rem] text-danger"
            >
              {error}
            </p>
          ) : null}
        </div>

        {previewText ? (
          <p
            data-goal-contribute-preview=""
            className="text-[0.8125rem] text-ink-secondary"
          >
            {previewText}
          </p>
        ) : null}

        <Button
          type="submit"
          requiresOnline
          disabled={isPending}
          data-goal-contribute-submit=""
          className="mt-1 h-12 w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
        >
          {isPending
            ? t("finance.savings.sheet.saving")
            : t("finance.savings.contributeButton")}
        </Button>
      </form>
    </Sheet>
  );
}
