"use client";

import { Sparkles } from "lucide-react";
import { type FormEvent, useId, useState, useTransition } from "react";
import { DatePicker } from "@/components/shared/DatePicker";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { payBillAction } from "@/features/finance/actions";
import {
  type BillPaymentRow,
  type BillRow,
  type CategoryRecord,
  formatAmountInput,
  nextDueDate,
  pickDefaultWalletId,
  type WalletRecord,
} from "@/features/finance/logic";
import { payBillSchema } from "@/features/finance/schema";
import { pillStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t, type ViKey } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";
import { notifyError } from "@/lib/notify";
import { CATEGORY_ICON_COMPONENTS } from "./CategorySheet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bill: BillRow | null;
  today: string;
  wallets: readonly WalletRecord[];
  categories: readonly CategoryRecord[];
  onPaid: (result: { bill: BillRow; payment: BillPaymentRow }) => void;
};

type FieldErrors = {
  amountVnd?: string;
  categoryId?: string;
  accountId?: string;
  date?: string;
};

const LAST_WALLET_STORAGE_KEY = "lm:finance:lastWalletId";
const BILL_CATEGORY_STORAGE_PREFIX = "lm:finance:billCategory:";

function readLastUsedWalletId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_WALLET_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveLastUsedWalletId(walletId: string) {
  if (typeof window === "undefined" || !walletId) return;
  try {
    window.localStorage.setItem(LAST_WALLET_STORAGE_KEY, walletId);
  } catch {
    // Bỏ qua lỗi localStorage ở chế độ ẩn danh.
  }
}

function readRememberedBillCategoryId(
  billId: string | undefined,
  activeExpenseCategories: readonly CategoryRecord[],
): string {
  if (typeof window === "undefined" || !billId) return "";
  try {
    const remembered = window.localStorage.getItem(
      `${BILL_CATEGORY_STORAGE_PREFIX}${billId}`,
    );
    if (
      remembered &&
      activeExpenseCategories.some((c) => c.id === remembered)
    ) {
      return remembered;
    }
  } catch {
    // Bỏ qua lỗi localStorage.
  }
  const billCat = activeExpenseCategories.find((c) => c.name === "Hóa đơn");
  return billCat?.id ?? activeExpenseCategories[0]?.id ?? "";
}

function saveRememberedBillCategoryId(billId: string, categoryId: string) {
  if (typeof window === "undefined" || !billId || !categoryId) return;
  try {
    window.localStorage.setItem(
      `${BILL_CATEGORY_STORAGE_PREFIX}${billId}`,
      categoryId,
    );
  } catch {
    // Bỏ qua lỗi localStorage.
  }
}

function buildInitialState(
  bill: BillRow | null,
  today: string,
  wallets: readonly WalletRecord[],
  activeExpenseCategories: readonly CategoryRecord[],
) {
  const lastWalletId = readLastUsedWalletId();
  return {
    amountText: bill ? formatAmountInput(String(bill.amountVnd)) : "",
    categoryId: readRememberedBillCategoryId(bill?.id, activeExpenseCategories),
    accountId: pickDefaultWalletId(wallets, lastWalletId),
    date: today,
  };
}

/**
 * Sheet thanh toán Hóa đơn định kỳ dựng trên shadcn Input, Label, RadioGroup, Select và Button.
 * Dùng chung cho Thu chi, To-do và Lịch; giữ thao tác nguyên tử "Ghi giao dịch" / "Bỏ qua".
 */
export function BillPaySheet({
  open,
  onOpenChange,
  bill,
  today,
  wallets,
  categories,
  onPaid,
}: Props) {
  const baseId = useId();
  const amountId = `${baseId}-amount`;
  const amountErrorId = `${baseId}-amount-error`;
  const categoryErrorId = `${baseId}-category-error`;
  const walletLabelId = `${baseId}-wallet-label`;
  const walletErrorId = `${baseId}-wallet-error`;
  const dateId = `${baseId}-date`;
  const dateErrorId = `${baseId}-date-error`;

  const activeWallets = wallets.filter((w) => w.archivedAt === null);
  const activeExpenseCategories = categories.filter(
    (c) => c.kind === "expense" && c.archivedAt === null,
  );

  const resetKey = `${open ? "1" : "0"}:${bill?.id ?? "none"}:${bill?.amountVnd ?? ""}:${bill?.nextDue ?? ""}:${today}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  const initial = buildInitialState(
    bill,
    today,
    activeWallets,
    activeExpenseCategories,
  );

  const [amountText, setAmountText] = useState(initial.amountText);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [accountId, setAccountId] = useState(initial.accountId);
  const [date, setDate] = useState(initial.date);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = buildInitialState(
      bill,
      today,
      activeWallets,
      activeExpenseCategories,
    );
    setAmountText(next.amountText);
    setCategoryId(next.categoryId);
    setAccountId(next.accountId);
    setDate(next.date);
    setErrors({});
  }

  const sheetTitle = bill
    ? t("finance.bills.pay.sheetTitle")
        .replace("{amount}", formatVnd(bill.amountVnd))
        .replace("{name}", bill.name)
    : t("finance.bills.pay.button");

  const nextDuePreview = bill
    ? (() => {
        const next = nextDueDate(bill.nextDue, bill.recurrence);
        const [y, m, d] = next.split("-");
        const [todayY] = today.split("-");
        return y && todayY && y !== todayY ? `${d}/${m}/${y}` : `${d}/${m}`;
      })()
    : "";

  function translateIssue(key: string | undefined): string {
    if (key && key.startsWith("finance.errors.")) {
      return t(key as ViKey);
    }
    return t("finance.toasts.saveFailed");
  }

  function handleRecordExpense(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!bill) return;
    setErrors({});

    const parsed = payBillSchema.safeParse({
      billId: bill.id,
      expense: {
        amountVnd: amountText,
        categoryId,
        accountId,
        date,
      },
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const subField = (issue.path[1] ?? issue.path[0]) as
          | keyof FieldErrors
          | undefined;
        if (subField && !nextErrors[subField]) {
          nextErrors[subField] = translateIssue(issue.message);
        }
      }
      if (Object.keys(nextErrors).length === 0) {
        nextErrors.amountVnd = translateIssue(parsed.error.issues[0]?.message);
      }
      setErrors(nextErrors);
      return;
    }

    startTransition(async () => {
      const res = await payBillAction(parsed.data);
      if (!res.ok) {
        setErrors({ amountVnd: res.error.message });
        notifyError(res.error.message);
        return;
      }
      if (parsed.data.expense) {
        saveLastUsedWalletId(parsed.data.expense.accountId);
        saveRememberedBillCategoryId(bill.id, parsed.data.expense.categoryId);
      }
      onOpenChange(false);
      onPaid(res.data);
    });
  }

  function handleSkipExpense() {
    if (!bill) return;
    setErrors({});

    startTransition(async () => {
      const res = await payBillAction({
        billId: bill.id,
        expense: null,
      });
      if (!res.ok) {
        setErrors({ amountVnd: res.error.message });
        notifyError(res.error.message);
        return;
      }
      onOpenChange(false);
      onPaid(res.data);
    });
  }

  return (
    <Sheet
      className="BillPaySheet"
      open={open}
      onOpenChange={onOpenChange}
      title={sheetTitle}
    >
      <form
        noValidate
        onSubmit={handleRecordExpense}
        data-bill-pay-form=""
        className="flex flex-col gap-3.5 px-4 pt-1 pb-6"
      >
        {nextDuePreview ? (
          <p className="text-[0.8125rem] text-ink-secondary">
            {t("finance.bills.pay.nextDueHint").replace(
              "{date}",
              nextDuePreview,
            )}
          </p>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={amountId}>{t("finance.bills.fields.amount")}</Label>
          <Input
            id={amountId}
            name="amountVnd"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            data-autofocus
            data-bill-pay-amount=""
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
          <Label>{t("finance.bills.pay.categoryField")}</Label>
          <RadioGroup
            value={categoryId}
            onValueChange={(nextId) => {
              setCategoryId(nextId);
              if (errors.categoryId) {
                setErrors((prev) => ({ ...prev, categoryId: undefined }));
              }
            }}
            aria-label={t("finance.bills.pay.categoryGroupLabel")}
            aria-describedby={errors.categoryId ? categoryErrorId : undefined}
          >
            {activeExpenseCategories.map((cat) => {
              const selected = categoryId === cat.id;
              const IconComp = CATEGORY_ICON_COMPONENTS[cat.icon] ?? Sparkles;
              return (
                <RadioGroupItem
                  key={cat.id}
                  value={cat.id}
                  data-bill-pay-category={cat.id}
                  className={cn(
                    "inline-flex h-auto min-h-control w-auto max-w-full items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-sm whitespace-normal",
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
          </RadioGroup>
          {errors.categoryId ? (
            <p
              id={categoryErrorId}
              role="alert"
              className="text-[0.8125rem] text-danger"
            >
              {errors.categoryId}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label id={walletLabelId}>{t("finance.bills.pay.walletField")}</Label>
            <Select
              value={accountId}
              onValueChange={(nextVal) => {
                setAccountId(nextVal);
                if (errors.accountId) {
                  setErrors((prev) => ({ ...prev, accountId: undefined }));
                }
              }}
            >
              <SelectTrigger
                aria-labelledby={walletLabelId}
                data-bill-pay-wallet=""
                aria-invalid={Boolean(errors.accountId) || undefined}
                aria-describedby={errors.accountId ? walletErrorId : undefined}
                className="h-control-lg w-full bg-surface-subtle"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {activeWallets.map((w) => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.accountId ? (
              <p
                id={walletErrorId}
                role="alert"
                className="text-[0.8125rem] text-danger"
              >
                {errors.accountId}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor={dateId}>{t("finance.bills.pay.dateField")}</Label>
            <DatePicker
              id={dateId}
              name="date"
              min="2000-01-01"
              max="2100-12-31"
              data-bill-pay-date=""
              value={date}
              onChange={(nextVal) => {
                setDate(nextVal);
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.date) || undefined}
              aria-describedby={errors.date ? dateErrorId : undefined}
            />
            {errors.date ? (
              <p
                id={dateErrorId}
                role="alert"
                className="text-[0.8125rem] text-danger"
              >
                {errors.date}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-1 flex flex-col gap-2">
          <Button
            type="submit"
            requiresOnline
            disabled={isPending}
            data-bill-pay-record=""
            className="h-control-lg w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
          >
            {isPending
              ? t("finance.bills.pay.saving")
              : t("finance.bills.pay.recordButton")}
          </Button>
          <Button
            type="button"
            variant="outline"
            requiresOnline
            disabled={isPending}
            data-bill-pay-skip=""
            onClick={handleSkipExpense}
            className="h-control-lg w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
          >
            {t("finance.bills.pay.skipButton")}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
