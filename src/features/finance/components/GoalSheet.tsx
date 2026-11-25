"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  createGoalAction,
  updateGoalAction,
} from "@/features/finance/actions";
import {
  formatAmountInput,
  type SavingsGoalRow,
} from "@/features/finance/logic";
import { goalSchema, updateGoalSchema } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingGoal?: SavingsGoalRow | null;
};

type FieldErrors = {
  name?: string;
  targetVnd?: string;
  currentVnd?: string;
  deadline?: string;
};

function buildInitialState(editingGoal: SavingsGoalRow | null | undefined) {
  if (editingGoal) {
    return {
      name: editingGoal.name,
      targetText: formatAmountInput(String(editingGoal.targetVnd)),
      currentText:
        editingGoal.currentVnd > 0
          ? formatAmountInput(String(editingGoal.currentVnd))
          : "0",
      deadline: editingGoal.deadline ?? "",
    };
  }
  return {
    name: "",
    targetText: "",
    currentText: "",
    deadline: "",
  };
}

/**
 * Biểu mẫu thêm hoặc sửa Mục tiêu tiết kiệm trên `/finance?tab=savings` (Story 3.7, FR-24):
 * - Gồm Tên mục tiêu (1..60 ký tự), 2 cột cho Số tiền đích (`1..10^13`, phân cách nghìn `formatAmountInput`)
 *   và Đã tích lũy (`0..10^13`, mặc định 0 nếu bỏ trống), cùng Hạn tùy chọn (`type="date"`, 2000-01-01..2100-12-31).
 * - Khi sửa mục tiêu đang có: đặt tuyệt đối mọi trường (nếu đặt đích nhỏ hơn hoặc bằng số đã tích thì chuyển sang Đã đạt; lớn hơn thì quay lại Đang thực hiện).
 */
export function GoalSheet({
  open,
  onOpenChange,
  editingGoal = null,
}: Props) {
  const router = useRouter();
  const baseId = useId();
  const nameId = `${baseId}-name`;
  const nameErrorId = `${baseId}-name-error`;
  const targetId = `${baseId}-target`;
  const targetErrorId = `${baseId}-target-error`;
  const currentId = `${baseId}-current`;
  const currentErrorId = `${baseId}-current-error`;
  const deadlineId = `${baseId}-deadline`;
  const deadlineErrorId = `${baseId}-deadline-error`;

  const resetKey = `${open ? "1" : "0"}:${editingGoal?.id ?? "new"}:${editingGoal?.name ?? ""}:${editingGoal?.targetVnd ?? ""}:${editingGoal?.currentVnd ?? ""}:${editingGoal?.deadline ?? ""}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  const initial = buildInitialState(editingGoal);

  const [name, setName] = useState(initial.name);
  const [targetText, setTargetText] = useState(initial.targetText);
  const [currentText, setCurrentText] = useState(initial.currentText);
  const [deadline, setDeadline] = useState(initial.deadline);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = buildInitialState(editingGoal);
    setName(next.name);
    setTargetText(next.targetText);
    setCurrentText(next.currentText);
    setDeadline(next.deadline);
    setErrors({});
  }

  const isEditing = Boolean(editingGoal);

  function translateIssue(key: string | undefined): string {
    if (
      key &&
      (key.startsWith("finance.savings.errors.") ||
        key.startsWith("finance.errors."))
    ) {
      return t(key as ViKey);
    }
    return t("finance.toasts.saveFailed");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    const payload = {
      name,
      targetVnd: targetText,
      currentVnd: currentText,
      deadline: deadline.trim() || null,
    };

    const parsed = isEditing
      ? updateGoalSchema.safeParse({ ...payload, id: editingGoal?.id })
      : goalSchema.safeParse(payload);

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = translateIssue(issue.message);
        }
      }
      if (Object.keys(nextErrors).length === 0) {
        nextErrors.name = translateIssue(parsed.error.issues[0]?.message);
      }
      setErrors(nextErrors);
      return;
    }

    startTransition(async () => {
      const res = isEditing
        ? await updateGoalAction(parsed.data)
        : await createGoalAction(parsed.data);

      if (!res.ok) {
        setErrors({ name: res.error.message });
        notifyError(res.error.message);
        return;
      }

      onOpenChange(false);
      notifyInfo(
        isEditing
          ? t("finance.savings.toasts.saved")
          : t("finance.savings.toasts.added"),
      );
      router.refresh();
    });
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={
        isEditing
          ? t("finance.savings.sheet.editTitle")
          : t("finance.savings.sheet.addTitle")
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        data-goal-form=""
        className="flex flex-col gap-3.5 px-4 pt-2 pb-6"
      >
        {/* Tên mục tiêu */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={nameId}
            className="text-sm font-medium text-ink-primary"
          >
            {t("finance.savings.fields.name")}
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="off"
            data-autofocus
            data-goal-name-input=""
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) {
                setErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            placeholder={t("finance.savings.placeholders.name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? nameErrorId : undefined}
            className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base text-ink-primary placeholder:text-ink-tertiary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.name ? "border-danger" : "border-field"
            }`}
          />
          {errors.name ? (
            <p
              id={nameErrorId}
              role="alert"
              className="text-[0.8125rem] text-danger"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        {/* Số tiền đích & Đã tích lũy */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={targetId}
              className="text-sm font-medium text-ink-primary"
            >
              {t("finance.savings.fields.target")}
            </label>
            <input
              id={targetId}
              name="targetVnd"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              data-goal-target-input=""
              value={targetText}
              onChange={(e) => {
                setTargetText(formatAmountInput(e.target.value));
                if (errors.targetVnd) {
                  setErrors((prev) => ({ ...prev, targetVnd: undefined }));
                }
              }}
              placeholder={t("finance.savings.placeholders.target")}
              aria-invalid={Boolean(errors.targetVnd)}
              aria-describedby={errors.targetVnd ? targetErrorId : undefined}
              className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base font-semibold tabular-nums text-ink-primary placeholder:text-ink-tertiary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.targetVnd ? "border-danger" : "border-field"
              }`}
            />
            {errors.targetVnd ? (
              <p
                id={targetErrorId}
                role="alert"
                className="text-[0.8125rem] text-danger"
              >
                {errors.targetVnd}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={currentId}
              className="text-sm font-medium text-ink-primary"
            >
              {t("finance.savings.fields.current")}
            </label>
            <input
              id={currentId}
              name="currentVnd"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              data-goal-current-input=""
              value={currentText}
              onChange={(e) => {
                setCurrentText(formatAmountInput(e.target.value));
                if (errors.currentVnd) {
                  setErrors((prev) => ({ ...prev, currentVnd: undefined }));
                }
              }}
              placeholder={t("finance.savings.placeholders.current")}
              aria-invalid={Boolean(errors.currentVnd)}
              aria-describedby={errors.currentVnd ? currentErrorId : undefined}
              className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base font-semibold tabular-nums text-ink-primary placeholder:text-ink-tertiary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.currentVnd ? "border-danger" : "border-field"
              }`}
            />
            {errors.currentVnd ? (
              <p
                id={currentErrorId}
                role="alert"
                className="text-[0.8125rem] text-danger"
              >
                {errors.currentVnd}
              </p>
            ) : null}
          </div>
        </div>

        {/* Hạn (không bắt buộc) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={deadlineId}
            className="text-sm font-medium text-ink-primary"
          >
            {t("finance.savings.fields.deadline")}
          </label>
          <input
            id={deadlineId}
            name="deadline"
            type="date"
            min="2000-01-01"
            max="2100-12-31"
            data-goal-deadline-input=""
            value={deadline}
            onChange={(e) => {
              setDeadline(e.target.value);
              if (errors.deadline) {
                setErrors((prev) => ({ ...prev, deadline: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.deadline)}
            aria-describedby={errors.deadline ? deadlineErrorId : undefined}
            className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base tabular-nums text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.deadline ? "border-danger" : "border-field"
            }`}
          />
          {errors.deadline ? (
            <p
              id={deadlineErrorId}
              role="alert"
              className="text-[0.8125rem] text-danger"
            >
              {errors.deadline}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          requiresOnline
          disabled={isPending}
          data-goal-submit=""
          className="mt-1 h-12 w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
        >
          {isPending
            ? t("finance.savings.sheet.saving")
            : t("finance.savings.sheet.saveButton")}
        </Button>
      </form>
    </Sheet>
  );
}
