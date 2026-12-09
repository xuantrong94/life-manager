"use client";

import {
  Calendar,
  CalendarDays,
  CalendarRange,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState, useTransition } from "react";
import { DatePicker } from "@/components/shared/DatePicker";
import { SegmentedField } from "@/components/shared/Segmented";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBillAction, updateBillAction } from "@/features/finance/actions";
import {
  type BillRecurrence,
  type BillRow,
  formatAmountInput,
  nextDueDate,
} from "@/features/finance/logic";
import { billSchema, updateBillSchema } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { SaveButtonLabel } from "@/components/shared/SaveButtonLabel";

const RECURRENCE_ICONS: Record<string, LucideIcon> = {
  weekly: CalendarDays,
  monthly: CalendarRange,
  yearly: Calendar,
};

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
 * Biểu mẫu thêm hoặc sửa Hóa đơn định kỳ dựng trên shadcn Input, Label và Button.
 * Giữ gợi ý kỳ kế tiếp `nextDueDate` và xác thực đầy đủ.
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
        { kind: isEditing ? "success" : "added" },
      );
      router.refresh();
    });
  }

  return (
    <Sheet
      className="BillSheet"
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
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={nameId}>{t("finance.bills.fields.name")}</Label>
          <Input
            id={nameId}
            name="name"
            type="text"
            autoComplete="off"
            data-autofocus
            data-bill-name-input=""
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name)
                setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder={t("finance.bills.placeholders.name")}
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={errors.name ? nameErrorId : undefined}
            className="rounded-control"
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={amountId}>{t("finance.bills.fields.amount")}</Label>
            <Input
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
              aria-invalid={Boolean(errors.amountVnd) || undefined}
              aria-describedby={errors.amountVnd ? amountErrorId : undefined}
              className="rounded-control font-semibold tabular-nums"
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
            <Label htmlFor={dueId}>{t("finance.bills.fields.nextDue")}</Label>
            <DatePicker
              id={dueId}
              name="nextDue"
              min="2000-01-01"
              max="2100-12-31"
              data-bill-due-input=""
              value={nextDue}
              onChange={(nextVal) => {
                setNextDue(nextVal);
                if (errors.nextDue) {
                  setErrors((prev) => ({ ...prev, nextDue: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.nextDue) || undefined}
              aria-describedby={errors.nextDue ? dueErrorId : undefined}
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

        <div className="flex flex-col gap-1.5">
          <Label>{t("finance.bills.fields.recurrence")}</Label>
          <SegmentedField
            label={t("finance.bills.fields.recurrenceGroupLabel")}
            value={recurrence}
            onChange={setRecurrence}
            options={BILL_RECURRENCES.map((rec) => {
              const Icon = RECURRENCE_ICONS[rec];
              return {
                value: rec,
                label: t(RECURRENCE_LABEL_KEYS[rec]),
                icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
              };
            })}
          />
          {previewNextCycle ? (
            <p className="text-[0.8125rem] text-ink-secondary">
              {t("finance.bills.nextCycleHint").replace(
                "{date}",
                previewNextCycle,
              )}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={noteId}>{t("finance.bills.fields.note")}</Label>
          <Input
            id={noteId}
            name="note"
            type="text"
            autoComplete="off"
            data-bill-note-input=""
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (errors.note)
                setErrors((prev) => ({ ...prev, note: undefined }));
            }}
            placeholder={t("finance.bills.placeholders.note")}
            aria-invalid={Boolean(errors.note) || undefined}
            aria-describedby={errors.note ? noteErrorId : undefined}
            className="rounded-control"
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
          aria-busy={isPending}
          type="submit"
          requiresOnline
          disabled={isPending}
          data-bill-submit=""
          className="mt-1 h-control-lg w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
        >
          <SaveButtonLabel
            pending={isPending}
            pendingText={t("finance.bills.sheet.saving")}
            idleText={t("finance.bills.sheet.saveButton")}
          />
        </Button>
      </form>
    </Sheet>
  );
}
