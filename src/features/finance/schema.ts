import { z } from "zod";
import { parseVnd } from "@/lib/money";
import { idSchema } from "@/lib/ownership";
import {
  type BillRecurrence,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  type CategoryColor,
  type CategoryIcon,
  type CategoryKind,
  normalizeFinanceName,
  type TransactionKind,
  type WalletKind,
} from "./logic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;
const MIN_TX_DATE = "2000-01-01";
const MAX_TX_DATE = "2100-12-31";
const MIN_FINANCE_MONTH = "2000-01";
const MAX_FINANCE_MONTH = "2100-12";
const MAX_AMOUNT_VND = 10_000_000_000_000;

const WALLET_KIND_VALUES: readonly WalletKind[] = ["cash", "bank", "other"];
const CATEGORY_KIND_VALUES: readonly CategoryKind[] = ["expense", "income"];
const BILL_RECURRENCE_VALUES: readonly BillRecurrence[] = [
  "weekly",
  "monthly",
  "yearly",
];

export type FinanceTab =
  | "overview"
  | "transactions"
  | "budgets"
  | "bills"
  | "savings"
  | "wallets"
  | "categories";

export type FinanceMonthView = {
  month: string;
  categoryId: string | null;
  walletId: string | null;
};

function firstParam(
  value: string | string[] | undefined | null,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return typeof value === "string" ? value : undefined;
}

function readParam(
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | null
    | undefined,
  key: string,
): string | undefined {
  if (searchParams instanceof URLSearchParams) {
    return searchParams.get(key) ?? undefined;
  }
  if (searchParams && typeof searchParams === "object") {
    return firstParam(searchParams[key]);
  }
  return undefined;
}

/**
 * Đọc tham số URL `?tab=overview|transactions|budgets|bills|savings|wallets|categories` trên trang `/finance`:
 * mặc định là `"overview"`, giá trị lạ rơi về `"overview"` (Story 3.3..3.7, FR-20..FR-24).
 */
export function parseFinanceTab(
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | null
    | undefined,
): FinanceTab {
  const raw = readParam(searchParams, "tab");
  if (
    raw === "transactions" ||
    raw === "budgets" ||
    raw === "bills" ||
    raw === "savings" ||
    raw === "wallets" ||
    raw === "categories"
  ) {
    return raw;
  }
  return "overview";
}

function normalizeMonthParam(
  rawMonth: string | undefined,
  today: string,
): string {
  const fallback =
    typeof today === "string" && MONTH_RE.test(today.slice(0, 7))
      ? today.slice(0, 7)
      : MIN_FINANCE_MONTH;
  if (!rawMonth) return fallback;
  const trimmed = rawMonth.trim();
  if (!MONTH_RE.test(trimmed)) return fallback;
  const [, monthPart] = trimmed.split("-");
  const m = Number(monthPart);
  if (!Number.isInteger(m) || m < 1 || m > 12) return fallback;
  if (trimmed < MIN_FINANCE_MONTH) return MIN_FINANCE_MONTH;
  if (trimmed > MAX_FINANCE_MONTH) return MAX_FINANCE_MONTH;
  return trimmed;
}

function normalizeUuidParam(rawId: string | undefined): string | null {
  if (!rawId) return null;
  const trimmed = rawId.trim();
  const parsed = idSchema.safeParse(trimmed);
  return parsed.success ? parsed.data : null;
}

/**
 * Đọc tham số URL `?month=YYYY-MM&category=<uuid>&wallet=<uuid>` trên `/finance` (Story 3.3, FR-21):
 * - `month`: kẹp trong `"2000-01".."2100-12"`; thiếu hoặc sai định dạng rơi về `today.slice(0, 7)`.
 * - `categoryId` / `walletId`: UUID hợp lệ hoặc `null`.
 */
export function parseFinanceMonthView(
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | null
    | undefined,
  today: string,
): FinanceMonthView {
  const month = normalizeMonthParam(readParam(searchParams, "month"), today);
  const categoryId = normalizeUuidParam(readParam(searchParams, "category"));
  const walletId = normalizeUuidParam(readParam(searchParams, "wallet"));
  return { month, categoryId, walletId };
}

function isValidCalendarDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isDateInBounds(value: string): boolean {
  return (
    isValidCalendarDate(value) &&
    value >= MIN_TX_DATE &&
    value <= MAX_TX_DATE
  );
}

const nameFieldSchema = z
  .string({ error: "finance.errors.nameLength" })
  .transform((v) => normalizeFinanceName(v))
  .refine((v) => v.length >= 1 && v.length <= 40, {
    message: "finance.errors.nameLength",
  });

const walletKindSchema = z
  .string({ error: "finance.errors.walletKindInvalid" })
  .trim()
  .refine(
    (v): v is WalletKind =>
      (WALLET_KIND_VALUES as readonly string[]).includes(v),
    { message: "finance.errors.walletKindInvalid" },
  );

const categoryKindSchema = z
  .string({ error: "finance.errors.categoryKindInvalid" })
  .trim()
  .refine(
    (v): v is CategoryKind =>
      (CATEGORY_KIND_VALUES as readonly string[]).includes(v),
    { message: "finance.errors.categoryKindInvalid" },
  );

const categoryIconSchema = z
  .string({ error: "finance.errors.categoryIconInvalid" })
  .trim()
  .refine(
    (v): v is CategoryIcon =>
      (CATEGORY_ICONS as readonly string[]).includes(v),
    { message: "finance.errors.categoryIconInvalid" },
  );

const categoryColorSchema = z
  .string({ error: "finance.errors.categoryColorInvalid" })
  .trim()
  .refine(
    (v): v is CategoryColor =>
      (CATEGORY_COLORS as readonly string[]).includes(v),
    { message: "finance.errors.categoryColorInvalid" },
  );

export const walletSchema = z.object({
  name: nameFieldSchema,
  kind: walletKindSchema,
});

export const updateWalletSchema = walletSchema.extend({
  id: idSchema,
});

export const categorySchema = z.object({
  name: nameFieldSchema,
  kind: categoryKindSchema,
  icon: categoryIconSchema,
  color: categoryColorSchema,
});

export const updateCategorySchema = z.object({
  id: idSchema,
  name: nameFieldSchema,
  icon: categoryIconSchema,
  color: categoryColorSchema,
});

export const archiveSchema = z.object({
  id: idSchema,
  archived: z.boolean({ error: "finance.toasts.saveFailed" }),
});

const transactionKindSchema = z
  .string({ error: "finance.errors.categoryKindInvalid" })
  .trim()
  .refine(
    (v): v is TransactionKind =>
      (CATEGORY_KIND_VALUES as readonly string[]).includes(v),
    { message: "finance.errors.categoryKindInvalid" },
  );

const amountVndSchema = z
  .union([z.number(), z.string()], { error: "finance.errors.amountRange" })
  .transform((v) => {
    if (typeof v === "number") {
      if (!Number.isInteger(v)) return Number.NaN;
      return v;
    }
    const parsed = parseVnd(v);
    return parsed === null ? Number.NaN : parsed;
  })
  .refine(
    (v) => Number.isInteger(v) && v >= 1 && v <= MAX_AMOUNT_VND,
    { message: "finance.errors.amountRange" },
  );

const transactionCategoryIdSchema = z
  .string({ error: "finance.errors.categoryRequired" })
  .trim()
  .refine((v) => idSchema.safeParse(v).success, {
    message: "finance.errors.categoryRequired",
  });

const transactionAccountIdSchema = z
  .string({ error: "finance.errors.walletRequired" })
  .trim()
  .refine((v) => idSchema.safeParse(v).success, {
    message: "finance.errors.walletRequired",
  });

const transactionDateSchema = z
  .string({ error: "finance.errors.dateInvalid" })
  .trim()
  .refine(isDateInBounds, {
    message: "finance.errors.dateInvalid",
  });

const optionalNoteSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return s || null;
  })
  .refine((v) => v === null || v.length <= 200, {
    message: "finance.errors.noteLength",
  });

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const optionalTimeSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    if (!s) return null;
    return s.length === 8 && s[2] === ":" && s[5] === ":" ? s.slice(0, 5) : s;
  })
  .refine((v) => v === null || TIME_RE.test(v), {
    message: "finance.errors.timeInvalid",
  });

export const transactionSchema = z.object({
  kind: transactionKindSchema,
  amountVnd: amountVndSchema,
  categoryId: transactionCategoryIdSchema,
  accountId: transactionAccountIdSchema,
  date: transactionDateSchema,
  time: optionalTimeSchema,
  note: optionalNoteSchema,
});

export const updateTransactionSchema = transactionSchema.extend({
  id: idSchema,
});

function isValidFinanceMonth(value: string): boolean {
  if (!MONTH_RE.test(value)) return false;
  const [, monthPart] = value.split("-");
  const m = Number(monthPart);
  if (!Number.isInteger(m) || m < 1 || m > 12) return false;
  return value >= MIN_FINANCE_MONTH && value <= MAX_FINANCE_MONTH;
}

const budgetMonthSchema = z
  .string({ error: "finance.budgets.errors.monthInvalid" })
  .trim()
  .refine(isValidFinanceMonth, {
    message: "finance.budgets.errors.monthInvalid",
  });

const budgetCategoryIdSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    if (v === null || v === undefined) return null;
    const trimmed = v.trim();
    return trimmed ? trimmed : null;
  })
  .refine((v) => v === null || idSchema.safeParse(v).success, {
    message: "common.errors.invalidId",
  });

const budgetLimitVndSchema = z
  .union([z.number(), z.string()], {
    error: "finance.budgets.errors.limitRange",
  })
  .transform((v) => {
    if (typeof v === "number") {
      if (!Number.isInteger(v)) return Number.NaN;
      return v;
    }
    const parsed = parseVnd(v);
    return parsed === null ? Number.NaN : parsed;
  })
  .refine(
    (v) => Number.isInteger(v) && v >= 1 && v <= MAX_AMOUNT_VND,
    { message: "finance.budgets.errors.limitRange" },
  );

export const budgetSchema = z.object({
  month: budgetMonthSchema,
  categoryId: budgetCategoryIdSchema,
  limitVnd: budgetLimitVndSchema,
});

export const removeBudgetSchema = z.object({
  month: budgetMonthSchema,
  categoryId: budgetCategoryIdSchema,
});

export const copyBudgetsSchema = z.object({
  month: budgetMonthSchema,
});

const billNameSchema = z
  .string({ error: "finance.bills.errors.nameLength" })
  .transform((v) => normalizeFinanceName(v))
  .refine((v) => v.length >= 1 && v.length <= 60, {
    message: "finance.bills.errors.nameLength",
  });

const billAmountVndSchema = z
  .union([z.number(), z.string()], {
    error: "finance.bills.errors.amountRange",
  })
  .transform((v) => {
    if (typeof v === "number") {
      if (!Number.isInteger(v)) return Number.NaN;
      return v;
    }
    const parsed = parseVnd(v);
    return parsed === null ? Number.NaN : parsed;
  })
  .refine(
    (v) => Number.isInteger(v) && v >= 1 && v <= MAX_AMOUNT_VND,
    { message: "finance.bills.errors.amountRange" },
  );

const billRecurrenceSchema = z
  .string({ error: "finance.bills.errors.recurrenceInvalid" })
  .trim()
  .refine(
    (v): v is BillRecurrence =>
      (BILL_RECURRENCE_VALUES as readonly string[]).includes(v),
    { message: "finance.bills.errors.recurrenceInvalid" },
  );

const billNextDueSchema = z
  .string({ error: "finance.bills.errors.nextDueInvalid" })
  .trim()
  .refine(isDateInBounds, {
    message: "finance.bills.errors.nextDueInvalid",
  });

const billNoteSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return s || null;
  })
  .refine((v) => v === null || v.length <= 200, {
    message: "finance.bills.errors.noteLength",
  });

export const billSchema = z.object({
  name: billNameSchema,
  amountVnd: billAmountVndSchema,
  recurrence: billRecurrenceSchema,
  nextDue: billNextDueSchema,
  note: billNoteSchema,
});

export const updateBillSchema = billSchema.extend({
  id: idSchema,
});

export const deleteBillSchema = z.object({
  id: idSchema,
});

const billPaymentExpenseSchema = z.object({
  amountVnd: amountVndSchema,
  categoryId: transactionCategoryIdSchema,
  accountId: transactionAccountIdSchema,
  date: transactionDateSchema,
});

export const payBillSchema = z.object({
  billId: idSchema,
  expense: z.union([billPaymentExpenseSchema, z.null()]).optional().transform((v) => v ?? null),
});

export const undoBillPaymentSchema = z.object({
  paymentId: idSchema,
});

const goalNameSchema = z
  .string({ error: "finance.savings.errors.nameLength" })
  .transform((v) => normalizeFinanceName(v))
  .refine((v) => v.length >= 1 && v.length <= 60, {
    message: "finance.savings.errors.nameLength",
  });

const goalTargetVndSchema = z
  .union([z.number(), z.string()], {
    error: "finance.savings.errors.targetRange",
  })
  .transform((v) => {
    if (typeof v === "number") {
      if (!Number.isInteger(v)) return Number.NaN;
      return v;
    }
    const parsed = parseVnd(v);
    return parsed === null ? Number.NaN : parsed;
  })
  .refine(
    (v) => Number.isInteger(v) && v >= 1 && v <= MAX_AMOUNT_VND,
    { message: "finance.savings.errors.targetRange" },
  );

const goalCurrentVndSchema = z
  .union([z.number(), z.string(), z.null(), z.undefined()], {
    error: "finance.savings.errors.currentRange",
  })
  .optional()
  .transform((v) => {
    if (v === null || v === undefined) return 0;
    if (typeof v === "number") {
      if (!Number.isInteger(v)) return Number.NaN;
      return v;
    }
    const trimmed = v.trim();
    if (!trimmed) return 0;
    const parsed = parseVnd(trimmed);
    return parsed === null ? Number.NaN : parsed;
  })
  .refine(
    (v) => Number.isInteger(v) && v >= 0 && v <= MAX_AMOUNT_VND,
    { message: "finance.savings.errors.currentRange" },
  );

const goalDeadlineSchema = z
  .union([z.string(), z.null(), z.undefined()], {
    error: "finance.savings.errors.deadlineInvalid",
  })
  .optional()
  .transform((v) => {
    if (v === null || v === undefined) return null;
    const s = v.trim();
    return s || null;
  })
  .refine((v) => v === null || isDateInBounds(v), {
    message: "finance.savings.errors.deadlineInvalid",
  });

const contributeAmountVndSchema = z
  .union([z.number(), z.string()], {
    error: "finance.savings.errors.contributeRange",
  })
  .transform((v) => {
    if (typeof v === "number") {
      if (!Number.isInteger(v)) return Number.NaN;
      return v;
    }
    const parsed = parseVnd(v);
    return parsed === null ? Number.NaN : parsed;
  })
  .refine(
    (v) => Number.isInteger(v) && v >= 1 && v <= MAX_AMOUNT_VND,
    { message: "finance.savings.errors.contributeRange" },
  );

export const goalSchema = z.object({
  name: goalNameSchema,
  targetVnd: goalTargetVndSchema,
  currentVnd: goalCurrentVndSchema,
  deadline: goalDeadlineSchema,
});

export const updateGoalSchema = goalSchema.extend({
  id: idSchema,
});

export const contributeGoalSchema = z.object({
  id: idSchema,
  amountVnd: contributeAmountVndSchema,
});

export const deleteGoalSchema = z.object({
  id: idSchema,
});

export type WalletInput = z.infer<typeof walletSchema>;
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ArchiveInput = z.infer<typeof archiveSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type BudgetInput = z.infer<typeof budgetSchema>;
export type RemoveBudgetInput = z.infer<typeof removeBudgetSchema>;
export type CopyBudgetsInput = z.infer<typeof copyBudgetsSchema>;
export type BillInput = z.infer<typeof billSchema>;
export type UpdateBillInput = z.infer<typeof updateBillSchema>;
export type DeleteBillInput = z.infer<typeof deleteBillSchema>;
export type PayBillInput = z.infer<typeof payBillSchema>;
export type UndoBillPaymentInput = z.infer<typeof undoBillPaymentSchema>;
export type GoalInput = z.infer<typeof goalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type ContributeGoalInput = z.infer<typeof contributeGoalSchema>;
export type DeleteGoalInput = z.infer<typeof deleteGoalSchema>;
