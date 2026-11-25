"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  createBillAction,
  updateBillAction,
} from "@/features/finance/actions";
import {
  type BillRecurrence,
  type BillRow,
  formatAmountInput,
  nextDueDate,
} from "@/features/finance/logic";
import { billSchema, updateBillSchema } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  today: string;
  editingBill?: BillRow | null;
};

type FieldErrors = {
  name?: string;
  amountVnd?: string;
  nextDue?: string;
  recurrence?: string;
  note?: string;
};

const BILL_RECURRENCES: readonly BillRecurrence[] = [
  "weekly",
  "monthly",
  "yearly",
];

const RECURRENCE_LABEL_KEYS: Record<BillRecurrence, ViKey> = {
  weekly: "finance.bills.recurrenceOptions.weekly",
  monthly: "finance.bills.recurrenceOptions.monthly",
  yearly: "finance.bills.recurrenceOptions.yearly",
};

function buildInitialState(
  editingBill: BillRow | null | undefined,
  today: string,
) {
  if (editingBill) {
    return {
      name: editingBill.name,
      amountText: formatAmountInput(String(editingBill.amountVnd)),
      nextDue: editingBill.nextDue,
      recurrence: editingBill.recurrence,
      note: editingBill.note ?? "",
    };
  }
  return {
    name: "",
    amountText: "",
    nextDue: today,
    recurrence: "monthly" as BillRecurrence,
    note: "",
  };
}

/**
 * Biểu mẫu thêm hoặc sửa Hóa đơn định kỳ trên `/finance?tab=bills` (Story 3.5, FR-22):
 * - Gồm Tên hóa đơn (1..60 ký tự), Số tiền (`inputMode="numeric"`, phân cách nghìn `formatAmountInput`, 1..10^13),
 *   Hạn kế tiếp (`type="date"`, 2000-01-01..2100-12-31), Chu kỳ (`Tuần` / `Tháng` / `Năm`, nhóm radio ≥ 44px) và Ghi chú tùy chọn (≤ 200 ký tự).
 * - Hiển thị gợi ý kỳ kế tiếp sau hạn hiện tại qua hàm thuần `nextDueDate(nextDue, recurrence)`.
 */
export function BillSheet({
  open,
  onOpenChange,
  today,
  editingBill = null,
}: Props) {
  const router = useRouter();
  const baseId = useId();
  const nameId = `${baseId}-name`;
  const nameErrorId = `${baseId}-name-error`;
  const amountId = `${baseId}-amount`;
  const amountErrorId = `${baseId}-amount-error`;
  const dueId = `${baseId}-due`;
  const dueErrorId = `${baseId}-due-error`;
  const noteId = `${baseId}-note`;
  const noteErrorId = `${baseId}-note-error`;

  const resetKey = `${open ? "1" : "0"}:${editingBill?.id ?? "new"}:${editingBill?.name ?? ""}:${editingBill?.amountVnd ?? ""}:${editingBill?.nextDue ?? ""}:${editingBill?.recurrence ?? ""}:${today}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  const initial = buildInitialState(editingBill, today);

  const [name, setName] = useState(initial.name);
  const [amountText, setAmountText] = useState(initial.amountText);
  const [nextDue, setNextDue] = useState(initial.nextDue);
  const [recurrence, setRecurrence] = useState<BillRecurrence>(
    initial.recurrence,
  );
  const [note, setNote] = useState(initial.note);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = buildInitialState(editingBill, today);
    setName(next.name);
    setAmountText(next.amountText);
    setNextDue(next.nextDue);
    setRecurrence(next.recurrence);
    setNote(next.note);
    setErrors({});
  }

  const isEditing = Boolean(editingBill);

  const previewNextCycle =
    /^\d{4}-\d{2}-\d{2}$/.test(nextDue) &&
    nextDue >= "2000-01-01" &&
    nextDue <= "2100-12-31"
      ? nextDueDate(nextDue, recurrence)
      : null;

  function translateIssue(key: string | undefined): string {
    if (
      key &&
      (key.startsWith("finance.bills.errors.") ||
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
      amountVnd: amountText,
      recurrence,
      nextDue,
      note,
    };

    const parsed = isEditing
      ? updateBillSchema.safeParse({ ...payload, id: editingBill?.id })
      : billSchema.safeParse(payload);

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
        ? await updateBillAction(parsed.data)
        : await createBillAction(parsed.data);

      if (!res.ok) {
        setErrors({ name: res.error.message });
        notifyError(res.error.message);
        return;
      }

      onOpenChange(false);
      notifyInfo(
        isEditing
          ? t("finance.bills.toasts.saved")
          : t("finance.bills.toasts.added"),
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
          ? t("finance.bills.sheet.editTitle")
          : t("finance.bills.sheet.addTitle")
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        data-bill-form=""
        className="flex flex-col gap-3.5 px-4 pt-2 pb-6"
      >
        {/* Tên hóa đơn */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={nameId}
            className="text-sm font-medium text-ink-primary"
          >
            {t("finance.bills.fields.name")}
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="off"
            data-autofocus
            data-bill-name-input=""
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder={t("finance.bills.placeholders.name")}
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

        {/* Số tiền & Hạn kế tiếp */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={amountId}
              className="text-sm font-medium text-ink-primary"
            >
              {t("finance.bills.fields.amount")}
            </label>
            <input
              id={amountId}
              name="amountVnd"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              data-bill-amount-input=""
              value={amountText}
              onChange={(e) => {
                setAmountText(formatAmountInput(e.target.value));
                if (errors.amountVnd) {
                  setErrors((prev) => ({ ...prev, amountVnd: undefined }));
                }
              }}
              placeholder={t("finance.bills.placeholders.amount")}
              aria-invalid={Boolean(errors.amountVnd)}
              aria-describedby={errors.amountVnd ? amountErrorId : undefined}
              className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base font-semibold tabular-nums text-ink-primary placeholder:text-ink-tertiary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.amountVnd ? "border-danger" : "border-field"
              }`}
            />
            {errors.amountVnd ? (
              <p
                id={amountErrorId}
                role="alert"
                className="text-[0.8125rem] text-danger"
              >
                {errors.amountVnd}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={dueId}
              className="text-sm font-medium text-ink-primary"
            >
              {t("finance.bills.fields.nextDue")}
            </label>
            <input
              id={dueId}
              name="nextDue"
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              data-bill-due-input=""
              value={nextDue}
              onChange={(e) => {
                setNextDue(e.target.value);
                if (errors.nextDue) {
                  setErrors((prev) => ({ ...prev, nextDue: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.nextDue)}
              aria-describedby={errors.nextDue ? dueErrorId : undefined}
              className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base tabular-nums text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.nextDue ? "border-danger" : "border-field"
              }`}
            />
            {errors.nextDue ? (
              <p
                id={dueErrorId}
                role="alert"
                className="text-[0.8125rem] text-danger"
              >
                {errors.nextDue}
              </p>
            ) : null}
          </div>
        </div>

        {/* Chu kỳ (Tuần / Tháng / Năm) */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink-primary">
            {t("finance.bills.fields.recurrence")}
          </span>
          <div
            role="radiogroup"
            aria-label={t("finance.bills.fields.recurrenceGroupLabel")}
            className="grid grid-cols-3 gap-2"
          >
            {BILL_RECURRENCES.map((rec) => {
              const selected = recurrence === rec;
              return (
                <button
                  key={rec}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-bill-recurrence-option={rec}
                  onClick={() => setRecurrence(rec)}
                  className={`inline-flex h-11 cursor-pointer items-center justify-center rounded-pill border px-3 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected
                      ? "border-accent bg-card-green font-semibold text-ink-primary"
                      : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
                  }`}
                >
                  <span>{t(RECURRENCE_LABEL_KEYS[rec])}</span>
                </button>
              );
            })}
          </div>
          {previewNextCycle ? (
            <p className="text-[0.8125rem] text-ink-secondary">
              {t("finance.bills.nextCycleHint").replace(
                "{date}",
                previewNextCycle,
              )}
            </p>
          ) : null}
        </div>

        {/* Ghi chú */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={noteId}
            className="text-sm font-medium text-ink-primary"
          >
            {t("finance.bills.fields.note")}
          </label>
          <input
            id={noteId}
            name="note"
            type="text"
            autoComplete="off"
            data-bill-note-input=""
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
            }}
            placeholder={t("finance.bills.placeholders.note")}
            aria-invalid={Boolean(errors.note)}
            aria-describedby={errors.note ? noteErrorId : undefined}
            className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base text-ink-primary placeholder:text-ink-tertiary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.note ? "border-danger" : "border-field"
            }`}
          />
          {errors.note ? (
            <p
              id={noteErrorId}
              role="alert"
              className="text-[0.8125rem] text-danger"
            >
              {errors.note}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          requiresOnline
          disabled={isPending}
          data-bill-submit=""
          className="mt-1 h-12 w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
        >
          {isPending
            ? t("finance.bills.sheet.saving")
            : t("finance.bills.sheet.saveButton")}
        </Button>
      </form>
    </Sheet>
  );
}
