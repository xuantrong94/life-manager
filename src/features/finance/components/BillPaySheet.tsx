"use client";

import { Sparkles } from "lucide-react";
import { type FormEvent, useId, useState, useTransition } from "react";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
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
 * Sheet `"Ghi giao dịch chi {amount} cho {name}?"` mở ra khi người dùng bấm `"Đã trả"` trên một Hóa đơn định kỳ (Story 3.6, FR-23):
 * - Điền sẵn số tiền của Hóa đơn (`formatAmountInput`), Danh mục chi nhớ theo từng Hóa đơn trên máy (`localStorage`),
 *   Ví dùng gần nhất (`pickDefaultWalletId`) và Ngày hôm nay (cho phép sửa).
 * - Hai nút hành động: `"Ghi giao dịch"` (ghi lần trả + tạo Giao dịch chi + dời hạn 1 kỳ trong một giao dịch DB)
 *   và `"Bỏ qua"` (chỉ ghi lần trả + dời hạn 1 kỳ, không tạo Giao dịch chi).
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
  const walletId = `${baseId}-wallet`;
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
          keyof FieldErrors | undefined;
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

        {/* Số tiền */}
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

        {/* Danh mục chi */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink-primary">
            {t("finance.bills.pay.categoryField")}
          </span>
          <div
            role="radiogroup"
            aria-label={t("finance.bills.pay.categoryGroupLabel")}
            aria-describedby={errors.categoryId ? categoryErrorId : undefined}
            className="flex flex-wrap gap-2"
          >
            {activeExpenseCategories.map((cat) => {
              const selected = categoryId === cat.id;
              const IconComp = CATEGORY_ICON_COMPONENTS[cat.icon] ?? Sparkles;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-bill-pay-category={cat.id}
                  onClick={() => {
                    setCategoryId(cat.id);
                    if (errors.categoryId) {
                      setErrors((prev) => ({
                        ...prev,
                        categoryId: undefined,
                      }));
                    }
                  }}
                  className={cn(
                    "inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-pill px-3.5 text-sm",
                    pillStateClass(selected),
                    // Tên do người dùng đặt: chỉ xuống dòng khi rộng hơn cả hàng.
                    "h-auto min-h-11 max-w-full py-1.5 whitespace-normal",
                  )}
                >
                  <IconComp
                    aria-hidden="true"
                    className={`size-4 shrink-0 ${selected ? "" : "text-ink-secondary"}`}
                    strokeWidth={1.75}
                  />
                  <span className="min-w-0 break-words">{cat.name}</span>
                </button>
              );
            })}
          </div>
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

        {/* Ví & Ngày */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={walletId}
              className="text-sm font-medium text-ink-primary"
            >
              {t("finance.bills.pay.walletField")}
            </label>
            <select
              id={walletId}
              name="accountId"
              data-bill-pay-wallet=""
              value={accountId}
              onChange={(e) => {
                setAccountId(e.target.value);
                if (errors.accountId) {
                  setErrors((prev) => ({ ...prev, accountId: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.accountId)}
              aria-describedby={errors.accountId ? walletErrorId : undefined}
              className={`h-12 w-full cursor-pointer rounded-control border bg-surface-subtle px-3 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.accountId ? "border-danger" : "border-field"
              }`}
            >
              {activeWallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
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
            <label
              htmlFor={dateId}
              className="text-sm font-medium text-ink-primary"
            >
              {t("finance.bills.pay.dateField")}
            </label>
            <input
              id={dateId}
              name="date"
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              data-bill-pay-date=""
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) {
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? dateErrorId : undefined}
              className={`h-12 w-full rounded-control border bg-surface-subtle px-3.5 text-base tabular-nums text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.date ? "border-danger" : "border-field"
              }`}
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

        {/* Hai nút: Ghi giao dịch & Bỏ qua */}
        <div className="mt-1 flex flex-col gap-2">
          <Button
            type="submit"
            requiresOnline
            disabled={isPending}
            data-bill-pay-record=""
            className="h-12 w-full cursor-pointer rounded-pill text-[0.9375rem] font-semibold"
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
            className="h-12 w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
          >
            {t("finance.bills.pay.skipButton")}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
