"use server";

import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import {
  finAccounts,
  finBillPayments,
  finBills,
  finBudgets,
  finCategories,
  finSavingsGoals,
  finTransactions,
} from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { DEFAULT_TIMEZONE, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t, type ViKey } from "@/lib/i18n/vi";
import { idSchema, ownedBy, ownedById } from "@/lib/ownership";
import {
  type BillPaymentRow,
  type BillRecurrence,
  type BillRow,
  canArchiveWallet,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  type CategoryColor,
  type CategoryIcon,
  type CategoryKind,
  type CategoryRecord,
  categoryMatchesKind,
  isDuplicateName,
  nextDueDate,
  type SavingsGoalRow,
  shiftFinanceMonth,
  type TransactionKind,
  type TransactionRecord,
  type WalletKind,
  type WalletRecord,
} from "./logic";
import {
  archiveSchema,
  billSchema,
  budgetSchema,
  categorySchema,
  contributeGoalSchema,
  copyBudgetsSchema,
  deleteBillSchema,
  deleteGoalSchema,
  goalSchema,
  payBillSchema,
  removeBudgetSchema,
  transactionSchema,
  undoBillPaymentSchema,
  updateBillSchema,
  updateCategorySchema,
  updateGoalSchema,
  updateTransactionSchema,
  updateWalletSchema,
  walletSchema,
} from "./schema";

const MAX_WALLETS_PER_USER = 30;
const MAX_CATEGORIES_PER_USER = 100;
const MAX_BILLS_PER_USER = 100;
const MAX_SAVINGS_GOALS_PER_USER = 50;
const MAX_SAVINGS_GOAL_AMOUNT_VND = 10_000_000_000_000;

async function revalidateFinancePage() {
  try {
    revalidatePath("/finance");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

function firstErrorMessage(issues: { message: string }[]): string {
  const key = issues[0]?.message;
  if (
    key &&
    (key.startsWith("finance.errors.") ||
      key.startsWith("finance.budgets.errors.") ||
      key.startsWith("finance.bills.errors.") ||
      key.startsWith("finance.savings.errors."))
  ) {
    return t(key as ViKey);
  }
  if (key === "common.errors.invalidId") {
    return t("common.errors.invalidId");
  }
  return t("finance.toasts.saveFailed");
}

const walletReturning = {
  id: finAccounts.id,
  name: finAccounts.name,
  kind: finAccounts.kind,
  archivedAt: finAccounts.archivedAt,
  createdAt: finAccounts.createdAt,
};

const categoryReturning = {
  id: finCategories.id,
  name: finCategories.name,
  kind: finCategories.kind,
  icon: finCategories.icon,
  color: finCategories.color,
  archivedAt: finCategories.archivedAt,
  createdAt: finCategories.createdAt,
};

const transactionReturning = {
  id: finTransactions.id,
  accountId: finTransactions.accountId,
  categoryId: finTransactions.categoryId,
  kind: finTransactions.kind,
  amountVnd: finTransactions.amountVnd,
  date: finTransactions.date,
  time: finTransactions.time,
  note: finTransactions.note,
  createdAt: finTransactions.createdAt,
};

function normalizeWalletRow(row: {
  id: string;
  name: string;
  kind: string;
  archivedAt: Date | null;
  createdAt: Date;
}): WalletRecord {
  const kind: WalletKind =
    row.kind === "bank" || row.kind === "other" ? row.kind : "cash";
  return {
    id: row.id,
    name: row.name,
    kind,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
  };
}

function normalizeCategoryRow(row: {
  id: string;
  name: string;
  kind: string;
  icon: string;
  color: string;
  archivedAt: Date | null;
  createdAt: Date;
}): CategoryRecord {
  const kind: CategoryKind = row.kind === "income" ? "income" : "expense";
  const icon: CategoryIcon = (
    CATEGORY_ICONS as readonly string[]
  ).includes(row.icon)
    ? (row.icon as CategoryIcon)
    : "sparkles";
  const color: CategoryColor = (
    CATEGORY_COLORS as readonly string[]
  ).includes(row.color)
    ? (row.color as CategoryColor)
    : "green";
  return {
    id: row.id,
    name: row.name,
    kind,
    icon,
    color,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
  };
}

function buildTransactionRecord(
  tx: {
    id: string;
    accountId: string;
    categoryId: string;
    kind: string;
    amountVnd: number;
    date: string;
    time: string | null;
    note: string | null;
    createdAt: Date;
  },
  wallet: WalletRecord,
  category: CategoryRecord,
): TransactionRecord {
  const kind: TransactionKind = tx.kind === "income" ? "income" : "expense";
  return {
    id: tx.id,
    accountId: wallet.id,
    accountName: wallet.name,
    accountKind: wallet.kind,
    accountArchivedAt: wallet.archivedAt,
    categoryId: category.id,
    categoryName: category.name,
    categoryKind: category.kind,
    categoryIcon: category.icon,
    categoryColor: category.color,
    categoryArchivedAt: category.archivedAt,
    kind,
    amountVnd: Number(tx.amountVnd),
    date: tx.date,
    time: tx.time ? tx.time.slice(0, 5) : null,
    note: tx.note,
    createdAt: tx.createdAt,
  };
}

/**
 * Tạo một Ví mới cho người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2):
 * kiểm Zod `walletSchema`, giới hạn tối đa 30 Ví/người dùng và tên không trùng (kể cả Ví đã ẩn).
 */
export async function createWalletAction(
  input: unknown,
): Promise<ActionResult<WalletRecord>> {
  return safeAction(async (user) => {
    const parsed = walletSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({ id: finAccounts.id, name: finAccounts.name })
        .from(finAccounts)
        .where(ownedBy(finAccounts, user.id));

      if (existing.length >= MAX_WALLETS_PER_USER) {
        return fail(t("finance.errors.walletLimitReached"));
      }
      if (isDuplicateName(existing, parsed.data.name)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [created] = await db
        .insert(finAccounts)
        .values({
          userId: user.id,
          name: parsed.data.name,
          kind: parsed.data.kind,
        })
        .returning(walletReturning);

      if (!created) return fail(t("finance.toasts.saveFailed"));
      await revalidateFinancePage();
      return ok(normalizeWalletRow(created));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Cập nhật tên và loại của một Ví thuộc người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2).
 */
export async function updateWalletAction(
  input: unknown,
): Promise<ActionResult<WalletRecord>> {
  return safeAction(async (user) => {
    const parsed = updateWalletSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({ id: finAccounts.id, name: finAccounts.name })
        .from(finAccounts)
        .where(ownedBy(finAccounts, user.id));

      if (!existing.some((w) => w.id === parsed.data.id)) {
        return fail(t("common.errors.notFound"));
      }
      if (isDuplicateName(existing, parsed.data.name, parsed.data.id)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [updated] = await db
        .update(finAccounts)
        .set({
          name: parsed.data.name,
          kind: parsed.data.kind,
          updatedAt: new Date(),
        })
        .where(ownedById(finAccounts, user.id, parsed.data.id))
        .returning(walletReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeWalletRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Đặt trạng thái ẩn/hiện tuyệt đối (`archived_at`) cho một Ví thuộc người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2):
 * từ chối nếu người dùng cố ẩn Ví đang hoạt động cuối cùng.
 */
export async function setWalletArchivedAction(
  input: unknown,
): Promise<ActionResult<WalletRecord>> {
  return safeAction(async (user) => {
    const parsed = archiveSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select(walletReturning)
        .from(finAccounts)
        .where(ownedBy(finAccounts, user.id));

      const target = existing.find((w) => w.id === parsed.data.id);
      if (!target) {
        return fail(t("common.errors.notFound"));
      }
      if (
        parsed.data.archived &&
        !canArchiveWallet(existing, parsed.data.id)
      ) {
        return fail(t("finance.errors.cannotArchiveLastWallet"));
      }

      const nextArchivedAt = parsed.data.archived
        ? (target.archivedAt ?? new Date())
        : null;

      const [updated] = await db
        .update(finAccounts)
        .set({
          archivedAt: nextArchivedAt,
          updatedAt: new Date(),
        })
        .where(ownedById(finAccounts, user.id, parsed.data.id))
        .returning(walletReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeWalletRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Tạo một Danh mục thu/chi mới cho người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2):
 * kiểm Zod `categorySchema`, giới hạn tối đa 100 Danh mục/người dùng và tên không trùng trong cùng loại (`expense` / `income`).
 */
export async function createCategoryAction(
  input: unknown,
): Promise<ActionResult<CategoryRecord>> {
  return safeAction(async (user) => {
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({
          id: finCategories.id,
          name: finCategories.name,
          kind: finCategories.kind,
        })
        .from(finCategories)
        .where(ownedBy(finCategories, user.id));

      if (existing.length >= MAX_CATEGORIES_PER_USER) {
        return fail(t("finance.errors.categoryLimitReached"));
      }
      const sameKind = existing.filter((c) => c.kind === parsed.data.kind);
      if (isDuplicateName(sameKind, parsed.data.name)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [created] = await db
        .insert(finCategories)
        .values({
          userId: user.id,
          name: parsed.data.name,
          kind: parsed.data.kind,
          icon: parsed.data.icon,
          color: parsed.data.color,
        })
        .returning(categoryReturning);

      if (!created) return fail(t("finance.toasts.saveFailed"));
      await revalidateFinancePage();
      return ok(normalizeCategoryRow(created));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Cập nhật tên, biểu tượng và màu của một Danh mục thuộc người dùng đang đăng nhập (không đổi loại thu/chi) (Story 3.1, FR-19, AD-1, AD-2).
 */
export async function updateCategoryAction(
  input: unknown,
): Promise<ActionResult<CategoryRecord>> {
  return safeAction(async (user) => {
    const parsed = updateCategorySchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({
          id: finCategories.id,
          name: finCategories.name,
          kind: finCategories.kind,
        })
        .from(finCategories)
        .where(ownedBy(finCategories, user.id));

      const target = existing.find((c) => c.id === parsed.data.id);
      if (!target) {
        return fail(t("common.errors.notFound"));
      }

      const sameKind = existing.filter((c) => c.kind === target.kind);
      if (isDuplicateName(sameKind, parsed.data.name, parsed.data.id)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [updated] = await db
        .update(finCategories)
        .set({
          name: parsed.data.name,
          icon: parsed.data.icon,
          color: parsed.data.color,
          updatedAt: new Date(),
        })
        .where(ownedById(finCategories, user.id, parsed.data.id))
        .returning(categoryReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeCategoryRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Đặt trạng thái ẩn/hiện tuyệt đối (`archived_at`) cho một Danh mục thuộc người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2).
 */
export async function setCategoryArchivedAction(
  input: unknown,
): Promise<ActionResult<CategoryRecord>> {
  return safeAction(async (user) => {
    const parsed = archiveSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const [target] = await db
        .select(categoryReturning)
        .from(finCategories)
        .where(ownedById(finCategories, user.id, parsed.data.id));

      if (!target) {
        return fail(t("common.errors.notFound"));
      }

      const nextArchivedAt = parsed.data.archived
        ? (target.archivedAt ?? new Date())
        : null;

      const [updated] = await db
        .update(finCategories)
        .set({
          archivedAt: nextArchivedAt,
          updatedAt: new Date(),
        })
        .where(ownedById(finCategories, user.id, parsed.data.id))
        .returning(categoryReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeCategoryRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Tạo một Giao dịch thu/chi mới cho người dùng đang đăng nhập (Story 3.2, FR-18, AD-1, AD-2, AD-3):
 * - Kiểm Zod `transactionSchema` (`amountVnd` là số nguyên đồng `1..10^13`, ngày `2000-01-01..2100-12-31`, ghi chú `<= 200`).
 * - Ví (`accountId`) và Danh mục (`categoryId`) phải thuộc chính người dùng đó (`ownedById`) và đang hoạt động (`archived_at IS NULL`).
 * - Loại của Danh mục phải khớp với loại Giao dịch (`expense` hoặc `income`).
 */
export async function createTransactionAction(
  input: unknown,
): Promise<ActionResult<TransactionRecord>> {
  return safeAction(async (user) => {
    const parsed = transactionSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const [[walletRow], [categoryRow]] = await Promise.all([
        db
          .select(walletReturning)
          .from(finAccounts)
          .where(ownedById(finAccounts, user.id, parsed.data.accountId)),
        db
          .select(categoryReturning)
          .from(finCategories)
          .where(ownedById(finCategories, user.id, parsed.data.categoryId)),
      ]);

      if (!walletRow || !categoryRow) {
        return fail(t("common.errors.notFound"));
      }
      if (walletRow.archivedAt !== null || categoryRow.archivedAt !== null) {
        return fail(t("finance.errors.archivedItemNotAllowed"));
      }

      const wallet = normalizeWalletRow(walletRow);
      const category = normalizeCategoryRow(categoryRow);

      if (!categoryMatchesKind(category.kind, parsed.data.kind)) {
        return fail(t("finance.errors.categoryKindMismatch"));
      }

      const [created] = await db
        .insert(finTransactions)
        .values({
          userId: user.id,
          accountId: parsed.data.accountId,
          categoryId: parsed.data.categoryId,
          kind: parsed.data.kind,
          amountVnd: parsed.data.amountVnd,
          date: parsed.data.date,
          time: parsed.data.time,
          note: parsed.data.note,
        })
        .returning(transactionReturning);

      if (!created) return fail(t("finance.toasts.saveFailed"));
      await revalidateFinancePage();
      return ok(buildTransactionRecord(created, wallet, category));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Cập nhật một Giao dịch chưa bị xóa mềm của chính người dùng đang đăng nhập (Story 3.2, FR-18, AD-1, AD-2, AD-3):
 * - Nếu Giao dịch đang dùng Ví hoặc Danh mục đã ẩn, cho phép giữ nguyên Ví/Danh mục đã ẩn đó khi sửa các trường khác;
 *   nhưng nếu đổi sang Ví hoặc Danh mục khác thì mục mới phải đang hoạt động (`archived_at IS NULL`).
 * - Danh mục phải khớp loại thu/chi với Giao dịch.
 */
export async function updateTransactionAction(
  input: unknown,
): Promise<ActionResult<TransactionRecord>> {
  return safeAction(async (user) => {
    const parsed = updateTransactionSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const [existingTx] = await db
        .select(transactionReturning)
        .from(finTransactions)
        .where(
          and(
            ownedById(finTransactions, user.id, parsed.data.id),
            isNull(finTransactions.deletedAt),
          ),
        );

      if (!existingTx) {
        return fail(t("common.errors.notFound"));
      }

      const [[walletRow], [categoryRow]] = await Promise.all([
        db
          .select(walletReturning)
          .from(finAccounts)
          .where(ownedById(finAccounts, user.id, parsed.data.accountId)),
        db
          .select(categoryReturning)
          .from(finCategories)
          .where(ownedById(finCategories, user.id, parsed.data.categoryId)),
      ]);

      if (!walletRow || !categoryRow) {
        return fail(t("common.errors.notFound"));
      }

      if (
        walletRow.archivedAt !== null &&
        walletRow.id !== existingTx.accountId
      ) {
        return fail(t("finance.errors.archivedItemNotAllowed"));
      }
      if (
        categoryRow.archivedAt !== null &&
        categoryRow.id !== existingTx.categoryId
      ) {
        return fail(t("finance.errors.archivedItemNotAllowed"));
      }

      const wallet = normalizeWalletRow(walletRow);
      const category = normalizeCategoryRow(categoryRow);

      if (!categoryMatchesKind(category.kind, parsed.data.kind)) {
        return fail(t("finance.errors.categoryKindMismatch"));
      }

      const [updated] = await db
        .update(finTransactions)
        .set({
          accountId: parsed.data.accountId,
          categoryId: parsed.data.categoryId,
          kind: parsed.data.kind,
          amountVnd: parsed.data.amountVnd,
          date: parsed.data.date,
          time: parsed.data.time,
          note: parsed.data.note,
          updatedAt: new Date(),
        })
        .where(
          and(
            ownedById(finTransactions, user.id, parsed.data.id),
            isNull(finTransactions.deletedAt),
          ),
        )
        .returning(transactionReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(buildTransactionRecord(updated, wallet, category));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Xóa mềm một Giao dịch (`deleted_at = now()`) của chính người dùng đang đăng nhập để có thể Hoàn tác trong 6 giây (Story 3.2, FR-18, AD-1, UX-DR9).
 */
export async function deleteTransactionAction(
  idInput: unknown,
): Promise<ActionResult<{ id: string }>> {
  return safeAction(async (user) => {
    const parsed = idSchema.safeParse(idInput);
    if (!parsed.success) return fail(t("common.errors.invalidId"));
    try {
      const [deleted] = await db
        .update(finTransactions)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            ownedById(finTransactions, user.id, parsed.data),
            isNull(finTransactions.deletedAt),
          ),
        )
        .returning({ id: finTransactions.id });

      if (!deleted) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(deleted);
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Khôi phục một Giao dịch vừa xóa mềm (`deleted_at = null`) của chính người dùng đang đăng nhập (Story 3.2, FR-18, AD-1, UX-DR9).
 */
export async function restoreTransactionAction(
  idInput: unknown,
): Promise<ActionResult<TransactionRecord>> {
  return safeAction(async (user) => {
    const parsed = idSchema.safeParse(idInput);
    if (!parsed.success) return fail(t("finance.toasts.restoreFailed"));
    try {
      const [restored] = await db
        .update(finTransactions)
        .set({ deletedAt: null, updatedAt: new Date() })
        .where(
          and(
            ownedById(finTransactions, user.id, parsed.data),
            isNotNull(finTransactions.deletedAt),
          ),
        )
        .returning(transactionReturning);

      if (!restored) return fail(t("finance.toasts.restoreFailed"));

      const [[walletRow], [categoryRow]] = await Promise.all([
        db
          .select(walletReturning)
          .from(finAccounts)
          .where(ownedById(finAccounts, user.id, restored.accountId)),
        db
          .select(categoryReturning)
          .from(finCategories)
          .where(ownedById(finCategories, user.id, restored.categoryId)),
      ]);

      if (!walletRow || !categoryRow) {
        return fail(t("finance.toasts.restoreFailed"));
      }

      await revalidateFinancePage();
      return ok(
        buildTransactionRecord(
          restored,
          normalizeWalletRow(walletRow),
          normalizeCategoryRow(categoryRow),
        ),
      );
    } catch {
      return fail(t("finance.toasts.restoreFailed"));
    }
  });
}

/**
 * Đặt hoặc cập nhật hạn mức Ngân sách tháng (`month` dạng `YYYY-MM`, `categoryId` là `null` cho Tổng hoặc UUID Danh mục chi, `limitVnd` nguyên 1..10^13)
 * của chính người dùng đang đăng nhập (Story 3.4, FR-20, AD-1, AD-2, AD-3):
 * - Upsert tuyệt đối, idempotent (không tạo trùng dòng dù gọi lặp hoặc song song, kể cả hạn mức Tổng `category_id IS NULL`).
 * - Danh mục phải thuộc người dùng, có `kind === "expense"`.
 * - Nếu đặt mới cho một Danh mục chưa có hạn mức ở tháng đó thì Danh mục phải đang hoạt động (`archived_at IS NULL`);
 *   nếu Danh mục đã ẩn nhưng tháng đó đã có sẵn hạn mức của Danh mục đó (hoặc truyền `allowArchivedRestore: true` từ Hoàn tác) thì vẫn cho phép cập nhật.
 */
export async function setBudgetAction(
  input: unknown,
): Promise<
  ActionResult<{
    id: string;
    month: string;
    categoryId: string | null;
    limitVnd: number;
  }>
> {
  return safeAction(async (user) => {
    const allowArchivedRestore =
      typeof input === "object" &&
      input !== null &&
      "allowArchivedRestore" in input &&
      (input as { allowArchivedRestore?: unknown }).allowArchivedRestore ===
        true;

    const parsed = budgetSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    const { month, categoryId, limitVnd } = parsed.data;
    const monthDate = `${month}-01`;

    try {
      const saved = await db.transaction(async (tx) => {
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtext(${`${user.id}:budget:${monthDate}`}))`,
        );

        if (categoryId !== null) {
          const [cat] = await tx
            .select({
              id: finCategories.id,
              kind: finCategories.kind,
              archivedAt: finCategories.archivedAt,
            })
            .from(finCategories)
            .where(ownedById(finCategories, user.id, categoryId));

          if (!cat) {
            return { error: t("common.errors.notFound") } as const;
          }
          if (cat.kind !== "expense") {
            return {
              error: t("finance.budgets.errors.categoryExpenseOnly"),
            } as const;
          }

          const [existingCatBudget] = await tx
            .select({ id: finBudgets.id })
            .from(finBudgets)
            .where(
              and(
                ownedBy(finBudgets, user.id),
                eq(finBudgets.month, monthDate),
                eq(finBudgets.categoryId, categoryId),
              ),
            );

          if (
            cat.archivedAt !== null &&
            !existingCatBudget &&
            !allowArchivedRestore
          ) {
            return { error: t("finance.errors.archivedItemNotAllowed") } as const;
          }

          if (existingCatBudget) {
            const [updated] = await tx
              .update(finBudgets)
              .set({
                limitVnd,
                updatedAt: new Date(),
              })
              .where(ownedById(finBudgets, user.id, existingCatBudget.id))
              .returning({
                id: finBudgets.id,
                categoryId: finBudgets.categoryId,
                limitVnd: finBudgets.limitVnd,
              });
            return { data: updated } as const;
          }

          const [inserted] = await tx
            .insert(finBudgets)
            .values({
              userId: user.id,
              month: monthDate,
              categoryId,
              limitVnd,
            })
            .returning({
              id: finBudgets.id,
              categoryId: finBudgets.categoryId,
              limitVnd: finBudgets.limitVnd,
            });
          return { data: inserted } as const;
        }

        // Hạn mức Tổng (categoryId === null)
        const [existingTotal] = await tx
          .select({ id: finBudgets.id })
          .from(finBudgets)
          .where(
            and(
              ownedBy(finBudgets, user.id),
              eq(finBudgets.month, monthDate),
              isNull(finBudgets.categoryId),
            ),
          );

        if (existingTotal) {
          const [updated] = await tx
            .update(finBudgets)
            .set({
              limitVnd,
              updatedAt: new Date(),
            })
            .where(ownedById(finBudgets, user.id, existingTotal.id))
            .returning({
              id: finBudgets.id,
              categoryId: finBudgets.categoryId,
              limitVnd: finBudgets.limitVnd,
            });
          return { data: updated } as const;
        }

        const [inserted] = await tx
          .insert(finBudgets)
          .values({
            userId: user.id,
            month: monthDate,
            categoryId: null,
            limitVnd,
          })
          .returning({
            id: finBudgets.id,
            categoryId: finBudgets.categoryId,
            limitVnd: finBudgets.limitVnd,
          });
        return { data: inserted } as const;
      });

      if ("error" in saved && saved.error) {
        return fail(saved.error);
      }
      if (!saved.data) {
        return fail(t("finance.toasts.saveFailed"));
      }

      await revalidateFinancePage();
      return ok({
        id: saved.data.id,
        month,
        categoryId: saved.data.categoryId,
        limitVnd: Number(saved.data.limitVnd),
      });
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Bỏ (xóa hẳn) hạn mức Ngân sách Tổng hoặc theo Danh mục của tháng `month` (`YYYY-MM`) của chính người dùng đang đăng nhập,
 * trả lại `previousLimitVnd` để nút Hoàn tác 6 giây có thể đặt lại đúng hạn mức cũ (Story 3.4, FR-20, AD-1, UX-DR9).
 */
export async function removeBudgetAction(
  input: unknown,
): Promise<
  ActionResult<{
    month: string;
    categoryId: string | null;
    previousLimitVnd: number;
  }>
> {
  return safeAction(async (user) => {
    const parsed = removeBudgetSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    const { month, categoryId } = parsed.data;
    const monthDate = `${month}-01`;

    try {
      const whereClause =
        categoryId === null
          ? and(
              ownedBy(finBudgets, user.id),
              eq(finBudgets.month, monthDate),
              isNull(finBudgets.categoryId),
            )
          : and(
              ownedBy(finBudgets, user.id),
              eq(finBudgets.month, monthDate),
              eq(finBudgets.categoryId, categoryId),
            );

      const [deleted] = await db
        .delete(finBudgets)
        .where(whereClause)
        .returning({
          categoryId: finBudgets.categoryId,
          limitVnd: finBudgets.limitVnd,
        });

      if (!deleted) {
        return fail(t("common.errors.notFound"));
      }

      await revalidateFinancePage();
      return ok({
        month,
        categoryId: deleted.categoryId,
        previousLimitVnd: Number(deleted.limitVnd),
      });
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Sao chép các hạn mức Ngân sách từ tháng liền trước sang tháng `month` (`YYYY-MM`) trong một giao dịch DB (Story 3.4, FR-20, AD-1):
 * - Chỉ thêm các hạn mức còn thiếu ở tháng `month` (không ghi đè hạn mức đã có).
 * - Chỉ sao chép hạn mức Tổng và các Danh mục chi đang hoạt động (`archived_at IS NULL`) thuộc chính người dùng đó.
 * - Khi tháng trước không có hạn mức nào, trả lỗi `"Tháng trước chưa đặt ngân sách"`.
 * - Khi mọi hạn mức hợp lệ của tháng trước đều đã có ở tháng này, trả `{ copiedCount: 0 }`.
 */
export async function copyBudgetsFromPreviousMonthAction(
  input: unknown,
): Promise<ActionResult<{ copiedCount: number }>> {
  return safeAction(async (user) => {
    const parsed = copyBudgetsSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    const { month } = parsed.data;
    const prevMonth = shiftFinanceMonth(month, -1);
    if (!prevMonth) {
      return fail(t("finance.budgets.toasts.prevMonthEmpty"));
    }

    const monthDate = `${month}-01`;
    const prevMonthDate = `${prevMonth}-01`;

    try {
      const result = await db.transaction(async (tx) => {
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtext(${`${user.id}:budget:${monthDate}`}))`,
        );

        const prevRows = await tx
          .select({
            categoryId: finBudgets.categoryId,
            limitVnd: finBudgets.limitVnd,
            categoryKind: finCategories.kind,
            categoryArchivedAt: finCategories.archivedAt,
          })
          .from(finBudgets)
          .leftJoin(
            finCategories,
            and(
              eq(finBudgets.categoryId, finCategories.id),
              ownedBy(finCategories, user.id),
            ),
          )
          .where(
            and(
              ownedBy(finBudgets, user.id),
              eq(finBudgets.month, prevMonthDate),
            ),
          );

        const eligiblePrev = prevRows.filter((r) => {
          if (r.categoryId === null) return true;
          return r.categoryKind === "expense" && r.categoryArchivedAt === null;
        });

        if (eligiblePrev.length === 0) {
          return { emptyPrev: true, copiedCount: 0 } as const;
        }

        const currentRows = await tx
          .select({
            categoryId: finBudgets.categoryId,
          })
          .from(finBudgets)
          .where(
            and(ownedBy(finBudgets, user.id), eq(finBudgets.month, monthDate)),
          );

        const existingKeys = new Set(
          currentRows.map((r) => r.categoryId ?? "__total__"),
        );

        const toInsert = eligiblePrev.filter(
          (r) => !existingKeys.has(r.categoryId ?? "__total__"),
        );

        if (toInsert.length > 0) {
          await tx.insert(finBudgets).values(
            toInsert.map((r) => ({
              userId: user.id,
              month: monthDate,
              categoryId: r.categoryId,
              limitVnd: Number(r.limitVnd),
            })),
          );
        }

        return { emptyPrev: false, copiedCount: toInsert.length } as const;
      });

      if (result.emptyPrev) {
        return fail(t("finance.budgets.toasts.prevMonthEmpty"));
      }

      if (result.copiedCount > 0) {
        await revalidateFinancePage();
      }
      return ok({ copiedCount: result.copiedCount });
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

const billReturning = {
  id: finBills.id,
  name: finBills.name,
  amountVnd: finBills.amountVnd,
  recurrence: finBills.recurrence,
  nextDue: finBills.nextDue,
  note: finBills.note,
  createdAt: finBills.createdAt,
};

function normalizeBillRow(row: {
  id: string;
  name: string;
  amountVnd: number;
  recurrence: string;
  nextDue: string;
  note: string | null;
  createdAt: Date;
}): BillRow {
  const recurrence: BillRecurrence =
    row.recurrence === "weekly" || row.recurrence === "yearly"
      ? row.recurrence
      : "monthly";
  return {
    id: row.id,
    name: row.name,
    amountVnd: Number(row.amountVnd),
    recurrence,
    nextDue: row.nextDue,
    note: row.note,
    createdAt: row.createdAt,
  };
}

/**
 * Tạo Hóa đơn định kỳ mới cho chính người dùng đang đăng nhập (Story 3.5, FR-22, AD-1, AD-2, AD-3):
 * - Kiểm tra giới hạn tối đa 100 Hóa đơn trên mỗi người dùng trong giao dịch DB có khóa tư vấn `pg_advisory_xact_lock`.
 */
export async function createBillAction(
  input: unknown,
): Promise<ActionResult<BillRow>> {
  return safeAction(async (user) => {
    const parsed = billSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    try {
      const created = await db.transaction(async (tx) => {
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtext(${`${user.id}:bills`}))`,
        );

        const existing = await tx
          .select({ id: finBills.id })
          .from(finBills)
          .where(ownedBy(finBills, user.id));

        if (existing.length >= MAX_BILLS_PER_USER) {
          return { error: t("finance.bills.errors.limitReached") } as const;
        }

        const [row] = await tx
          .insert(finBills)
          .values({
            userId: user.id,
            name: parsed.data.name,
            amountVnd: parsed.data.amountVnd,
            recurrence: parsed.data.recurrence,
            nextDue: parsed.data.nextDue,
            note: parsed.data.note,
          })
          .returning(billReturning);

        return { data: row } as const;
      });

      if ("error" in created && created.error) {
        return fail(created.error);
      }
      if (!created.data) {
        return fail(t("finance.toasts.saveFailed"));
      }

      await revalidateFinancePage();
      return ok(normalizeBillRow(created.data));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Cập nhật thông tin một Hóa đơn định kỳ (tên, số tiền, chu kỳ, hạn kế tiếp, ghi chú) của chính người dùng đang đăng nhập (Story 3.5, FR-22, AD-1, AD-2, AD-3).
 */
export async function updateBillAction(
  input: unknown,
): Promise<ActionResult<BillRow>> {
  return safeAction(async (user) => {
    const parsed = updateBillSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    try {
      const [updated] = await db
        .update(finBills)
        .set({
          name: parsed.data.name,
          amountVnd: parsed.data.amountVnd,
          recurrence: parsed.data.recurrence,
          nextDue: parsed.data.nextDue,
          note: parsed.data.note,
          updatedAt: new Date(),
        })
        .where(ownedById(finBills, user.id, parsed.data.id))
        .returning(billReturning);

      if (!updated) {
        return fail(t("common.errors.notFound"));
      }

      await revalidateFinancePage();
      return ok(normalizeBillRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Xóa hẳn một Hóa đơn định kỳ của chính người dùng đang đăng nhập và trả lại dữ liệu cũ để nút Hoàn tác 6 giây có thể tạo lại (Story 3.5, FR-22, AD-1, UX-DR9).
 */
export async function deleteBillAction(
  input: unknown,
): Promise<ActionResult<BillRow>> {
  return safeAction(async (user) => {
    const rawId =
      typeof input === "object" && input !== null && "id" in input
        ? (input as { id?: unknown }).id
        : input;
    const parsed = deleteBillSchema.safeParse({ id: rawId });
    if (!parsed.success) {
      return fail(t("common.errors.invalidId"));
    }

    try {
      const [deleted] = await db
        .delete(finBills)
        .where(ownedById(finBills, user.id, parsed.data.id))
        .returning(billReturning);

      if (!deleted) {
        return fail(t("common.errors.notFound"));
      }

      await revalidateFinancePage();
      return ok(normalizeBillRow(deleted));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

const billPaymentReturning = {
  id: finBillPayments.id,
  billId: finBillPayments.billId,
  billName: finBillPayments.billName,
  amountVnd: finBillPayments.amountVnd,
  dueDate: finBillPayments.dueDate,
  paidAt: finBillPayments.paidAt,
  transactionId: finBillPayments.transactionId,
  createdAt: finBillPayments.createdAt,
};

function normalizeBillPaymentRow(row: {
  id: string;
  billId: string | null;
  billName: string;
  amountVnd: number;
  dueDate: string;
  paidAt: Date;
  transactionId: string | null;
  createdAt: Date;
}): BillPaymentRow {
  return {
    id: row.id,
    billId: row.billId,
    billName: row.billName,
    amountVnd: Number(row.amountVnd),
    dueDate: row.dueDate,
    paidAt: row.paidAt,
    transactionId: row.transactionId,
    createdAt: row.createdAt,
  };
}

class BillPayRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BillPayRuleError";
  }
}

/**
 * Đánh dấu đã trả một Hóa đơn định kỳ trong một giao dịch DB nguyên tử (Story 3.6, FR-23, AD-1, AD-2, AD-3):
 * - Khóa tư vấn `pg_advisory_xact_lock(hashtext("${userId}:bill:${billId}"))` để chặn trả trùng từ nhiều tab/request song song.
 * - Kiểm Hóa đơn thuộc người dùng (`ownedById`) và kỳ `due_date = bill.nextDue` chưa được trả (nếu đã trả, từ chối `"Kỳ này đã được đánh dấu đã trả"`).
 * - Ghi một dòng vào `fin_bill_payments` với `billName = bill.name`, `amountVnd = bill.amountVnd`, `dueDate = bill.nextDue`.
 * - Nếu `expense` không null: kiểm Ví (`accountId`) và Danh mục (`categoryId`) thuộc người dùng, đang hoạt động (`archived_at IS NULL`) và Danh mục có `kind === "expense"`;
 *   chèn Giao dịch chi (`fin_transactions`) với `billPaymentId = payment.id` và gắn `payment.transactionId = tx.id`.
 * - Dời `bill.nextDue` đúng 1 kỳ bằng `nextDueDate(bill.nextDue, bill.recurrence)`.
 * - Bất kỳ lỗi nào ở giữa đều ném ngoại lệ để rollback toàn bộ giao dịch DB, không để lại dữ liệu dở dang.
 */
export async function payBillAction(
  input: unknown,
): Promise<
  ActionResult<{
    bill: BillRow;
    payment: BillPaymentRow;
  }>
> {
  return safeAction(async (user) => {
    const parsed = payBillSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    const { billId, expense } = parsed.data;

    try {
      const result = await db.transaction(async (tx) => {
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtext(${`${user.id}:bill:${billId}`}))`,
        );

        const [billRow] = await tx
          .select(billReturning)
          .from(finBills)
          .where(ownedById(finBills, user.id, billId));

        if (!billRow) {
          throw new BillPayRuleError(t("common.errors.notFound"));
        }

        const bill = normalizeBillRow(billRow);

        const [existingPayment] = await tx
          .select({ id: finBillPayments.id })
          .from(finBillPayments)
          .where(
            and(
              ownedBy(finBillPayments, user.id),
              eq(finBillPayments.billId, bill.id),
              eq(finBillPayments.dueDate, bill.nextDue),
            ),
          )
          .limit(1);

        if (existingPayment) {
          throw new BillPayRuleError(
            t("finance.bills.pay.alreadyPaidError"),
          );
        }

        // 1. Chèn lần trả trước (để có payment.id cho FK fin_transactions.bill_payment_id)
        const [insertedPayment] = await tx
          .insert(finBillPayments)
          .values({
            userId: user.id,
            billId: bill.id,
            billName: bill.name,
            amountVnd: bill.amountVnd,
            dueDate: bill.nextDue,
            paidAt: new Date(),
            transactionId: null,
          })
          .returning(billPaymentReturning);

        if (!insertedPayment) {
          throw new BillPayRuleError(t("finance.toasts.saveFailed"));
        }

        let finalPayment = insertedPayment;

        // 2. Nếu người dùng chọn "Ghi giao dịch", kiểm Ví + Danh mục chi đang hoạt động và chèn Giao dịch chi trong CÙNG giao dịch DB
        if (expense !== null) {
          const [[walletRow], [categoryRow]] = await Promise.all([
            tx
              .select(walletReturning)
              .from(finAccounts)
              .where(ownedById(finAccounts, user.id, expense.accountId)),
            tx
              .select(categoryReturning)
              .from(finCategories)
              .where(ownedById(finCategories, user.id, expense.categoryId)),
          ]);

          if (!walletRow || !categoryRow) {
            throw new BillPayRuleError(t("common.errors.notFound"));
          }

          if (
            walletRow.archivedAt !== null ||
            categoryRow.archivedAt !== null
          ) {
            throw new BillPayRuleError(
              t("finance.errors.archivedItemNotAllowed"),
            );
          }

          if (categoryRow.kind !== "expense") {
            throw new BillPayRuleError(
              t("finance.errors.categoryKindMismatch"),
            );
          }

          const now = new Date();
          const tz = DEFAULT_TIMEZONE;
          const todayInTz = toLocalDate(now, tz);
          const txTime =
            expense.date === todayInTz
              ? new Intl.DateTimeFormat("en-GB", {
                  timeZone: tz,
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }).format(now)
              : null;

          const [createdTx] = await tx
            .insert(finTransactions)
            .values({
              userId: user.id,
              accountId: expense.accountId,
              categoryId: expense.categoryId,
              kind: "expense",
              amountVnd: expense.amountVnd,
              date: expense.date,
              time: txTime,
              note: bill.name,
              billPaymentId: insertedPayment.id,
            })
            .returning({ id: finTransactions.id });

          if (!createdTx) {
            throw new BillPayRuleError(t("finance.toasts.saveFailed"));
          }

          const [updatedPayment] = await tx
            .update(finBillPayments)
            .set({ transactionId: createdTx.id })
            .where(ownedById(finBillPayments, user.id, insertedPayment.id))
            .returning(billPaymentReturning);

          if (!updatedPayment) {
            throw new BillPayRuleError(t("finance.toasts.saveFailed"));
          }
          finalPayment = updatedPayment;
        }

        // 3. Dời hạn kế tiếp của Hóa đơn đúng 1 kỳ
        const advancedDue = nextDueDate(bill.nextDue, bill.recurrence);
        const [updatedBill] = await tx
          .update(finBills)
          .set({
            nextDue: advancedDue,
            updatedAt: new Date(),
          })
          .where(ownedById(finBills, user.id, bill.id))
          .returning(billReturning);

        if (!updatedBill) {
          throw new BillPayRuleError(t("finance.toasts.saveFailed"));
        }

        return {
          bill: normalizeBillRow(updatedBill),
          payment: normalizeBillPaymentRow(finalPayment),
        };
      });

      await revalidateFinancePage();
      return ok(result);
    } catch (err) {
      if (err instanceof BillPayRuleError) {
        return fail(err.message);
      }
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: unknown }).code === "23505"
      ) {
        return fail(t("finance.bills.pay.alreadyPaidError"));
      }
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Hoàn tác một lần đánh dấu đã trả Hóa đơn trong vòng 6 giây (Story 3.6, FR-23, AD-1, UX-DR9):
 * - Chỉ cho phép Hoàn tác khi Hóa đơn gốc vẫn còn tồn tại thuộc người dùng và `bill.nextDue` hiện tại
 *   đúng bằng `nextDueDate(payment.dueDate, bill.recurrence)` (nếu hạn đã bị sửa hoặc đã trả thêm kỳ sau hoặc hóa đơn đã bị xóa thì từ chối `"Không thể hoàn tác nữa"`).
 * - Trong một giao dịch DB: đặt lại `bill.nextDue = payment.dueDate`, xóa hẳn Giao dịch chi đã tạo kèm (nếu có) và xóa hẳn dòng `fin_bill_payments`.
 */
export async function undoBillPaymentAction(
  input: unknown,
): Promise<ActionResult<{ bill: BillRow }>> {
  return safeAction(async (user) => {
    const rawId =
      typeof input === "object" && input !== null && "paymentId" in input
        ? (input as { paymentId?: unknown }).paymentId
        : input;
    const parsed = undoBillPaymentSchema.safeParse({ paymentId: rawId });
    if (!parsed.success) {
      return fail(t("finance.bills.pay.cannotUndoError"));
    }

    try {
      const restoredBill = await db.transaction(async (tx) => {
        const [paymentRow] = await tx
          .select(billPaymentReturning)
          .from(finBillPayments)
          .where(ownedById(finBillPayments, user.id, parsed.data.paymentId));

        if (!paymentRow || !paymentRow.billId) {
          throw new BillPayRuleError(t("finance.bills.pay.cannotUndoError"));
        }

        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtext(${`${user.id}:bill:${paymentRow.billId}`}))`,
        );

        const [billRow] = await tx
          .select(billReturning)
          .from(finBills)
          .where(ownedById(finBills, user.id, paymentRow.billId));

        if (!billRow) {
          throw new BillPayRuleError(t("finance.bills.pay.cannotUndoError"));
        }

        const bill = normalizeBillRow(billRow);
        const expectedCurrentNextDue = nextDueDate(
          paymentRow.dueDate,
          bill.recurrence,
        );

        if (bill.nextDue !== expectedCurrentNextDue) {
          throw new BillPayRuleError(t("finance.bills.pay.cannotUndoError"));
        }

        // 1. Đặt lại next_due về due_date cũ của lần trả
        const [revertedBill] = await tx
          .update(finBills)
          .set({
            nextDue: paymentRow.dueDate,
            updatedAt: new Date(),
          })
          .where(ownedById(finBills, user.id, bill.id))
          .returning(billReturning);

        if (!revertedBill) {
          throw new BillPayRuleError(t("finance.bills.pay.cannotUndoError"));
        }

        // 2. Xóa hẳn lần trả (nhờ FK ON DELETE SET NULL sẽ tự gỡ liên kết trước khi xóa giao dịch)
        await tx
          .delete(finBillPayments)
          .where(ownedById(finBillPayments, user.id, paymentRow.id));

        // 3. Nếu lần trả có tạo kèm một Giao dịch chi, xóa hẳn Giao dịch đó
        if (paymentRow.transactionId) {
          await tx
            .delete(finTransactions)
            .where(
              ownedById(finTransactions, user.id, paymentRow.transactionId),
            );
        }

        return normalizeBillRow(revertedBill);
      });

      await revalidateFinancePage();
      return ok({ bill: restoredBill });
    } catch (err) {
      if (err instanceof BillPayRuleError) {
        return fail(err.message);
      }
      return fail(t("finance.bills.pay.cannotUndoError"));
    }
  });
}

const savingsGoalReturning = {
  id: finSavingsGoals.id,
  name: finSavingsGoals.name,
  targetVnd: finSavingsGoals.targetVnd,
  currentVnd: finSavingsGoals.currentVnd,
  deadline: finSavingsGoals.deadline,
  createdAt: finSavingsGoals.createdAt,
};

function normalizeSavingsGoalRow(row: {
  id: string;
  name: string;
  targetVnd: number;
  currentVnd: number;
  deadline: string | null;
  createdAt: Date;
}): SavingsGoalRow {
  return {
    id: row.id,
    name: row.name,
    targetVnd: Number(row.targetVnd),
    currentVnd: Number(row.currentVnd),
    deadline: row.deadline,
    createdAt: row.createdAt,
  };
}

/**
 * Tạo Mục tiêu tiết kiệm mới cho chính người dùng đang đăng nhập (Story 3.7, FR-24, AD-1, AD-2, AD-3):
 * - Kiểm Zod `goalSchema` (`name` 1..60, `targetVnd` 1..10^13, `currentVnd` 0..10^13, `deadline` tùy chọn 2000-01-01..2100-12-31).
 * - Kiểm giới hạn tối đa 50 Mục tiêu trên mỗi người dùng trong giao dịch DB có khóa tư vấn `pg_advisory_xact_lock`.
 */
export async function createGoalAction(
  input: unknown,
): Promise<ActionResult<SavingsGoalRow>> {
  return safeAction(async (user) => {
    const parsed = goalSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    try {
      const created = await db.transaction(async (tx) => {
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtext(${`${user.id}:savings_goals`}))`,
        );

        const existing = await tx
          .select({ id: finSavingsGoals.id })
          .from(finSavingsGoals)
          .where(ownedBy(finSavingsGoals, user.id));

        if (existing.length >= MAX_SAVINGS_GOALS_PER_USER) {
          return {
            error: t("finance.savings.errors.limitReached"),
          } as const;
        }

        const [row] = await tx
          .insert(finSavingsGoals)
          .values({
            userId: user.id,
            name: parsed.data.name,
            targetVnd: parsed.data.targetVnd,
            currentVnd: parsed.data.currentVnd,
            deadline: parsed.data.deadline,
          })
          .returning(savingsGoalReturning);

        return { data: row } as const;
      });

      if ("error" in created && created.error) {
        return fail(created.error);
      }
      if (!created.data) {
        return fail(t("finance.toasts.saveFailed"));
      }

      await revalidateFinancePage();
      return ok(normalizeSavingsGoalRow(created.data));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Cập nhật tuyệt đối các trường (`name`, `targetVnd`, `currentVnd`, `deadline`) của một Mục tiêu tiết kiệm
 * thuộc người dùng đang đăng nhập (Story 3.7, FR-24, AD-1, AD-2, AD-3).
 */
export async function updateGoalAction(
  input: unknown,
): Promise<ActionResult<SavingsGoalRow>> {
  return safeAction(async (user) => {
    const parsed = updateGoalSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    try {
      const [updated] = await db
        .update(finSavingsGoals)
        .set({
          name: parsed.data.name,
          targetVnd: parsed.data.targetVnd,
          currentVnd: parsed.data.currentVnd,
          deadline: parsed.data.deadline,
          updatedAt: new Date(),
        })
        .where(ownedById(finSavingsGoals, user.id, parsed.data.id))
        .returning(savingsGoalReturning);

      if (!updated) {
        return fail(t("common.errors.notFound"));
      }

      await revalidateFinancePage();
      return ok(normalizeSavingsGoalRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Góp thêm số tiền `amountVnd` (`1..10^13`) vào một Mục tiêu tiết kiệm của chính người dùng đang đăng nhập (Story 3.7, FR-24, AD-1, AD-2, AD-3):
 * - Thực hiện nguyên tử bằng một câu `UPDATE current_vnd = current_vnd + amountVnd` có điều kiện `current_vnd + amountVnd <= 10^13`
 *   nên hai lần góp song song trên cùng mục tiêu đều được cộng dồn chính xác, không mất số.
 * - Nếu tổng vượt `10.000.000.000.000đ`, từ chối kèm thông báo lỗi rõ ràng.
 */
export async function contributeGoalAction(
  input: unknown,
): Promise<ActionResult<SavingsGoalRow>> {
  return safeAction(async (user) => {
    const parsed = contributeGoalSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }

    const { id, amountVnd } = parsed.data;

    try {
      const result = await db.transaction(async (tx) => {
        const [updated] = await tx
          .update(finSavingsGoals)
          .set({
            currentVnd: sql`${finSavingsGoals.currentVnd} + ${amountVnd}`,
            updatedAt: new Date(),
          })
          .where(
            and(
              ownedById(finSavingsGoals, user.id, id),
              sql`${finSavingsGoals.currentVnd} + ${amountVnd} <= ${MAX_SAVINGS_GOAL_AMOUNT_VND}`,
            ),
          )
          .returning(savingsGoalReturning);

        if (updated) {
          return { data: updated } as const;
        }

        const [existing] = await tx
          .select({ id: finSavingsGoals.id })
          .from(finSavingsGoals)
          .where(ownedById(finSavingsGoals, user.id, id))
          .limit(1);

        if (!existing) {
          return { error: t("common.errors.notFound") } as const;
        }
        return { error: t("finance.savings.errors.maxExceeded") } as const;
      });

      if ("error" in result && result.error) {
        return fail(result.error);
      }
      if (!result.data) {
        return fail(t("finance.toasts.saveFailed"));
      }

      await revalidateFinancePage();
      return ok(normalizeSavingsGoalRow(result.data));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Xóa hẳn một Mục tiêu tiết kiệm của chính người dùng đang đăng nhập và trả lại dữ liệu cũ
 * để nút Hoàn tác 6 giây có thể tạo lại đúng mục tiêu cũ (Story 3.7, FR-24, AD-1, UX-DR9).
 */
export async function deleteGoalAction(
  input: unknown,
): Promise<ActionResult<SavingsGoalRow>> {
  return safeAction(async (user) => {
    const rawId =
      typeof input === "object" && input !== null && "id" in input
        ? (input as { id?: unknown }).id
        : input;
    const parsed = deleteGoalSchema.safeParse({ id: rawId });
    if (!parsed.success) {
      return fail(t("common.errors.invalidId"));
    }

    try {
      const [deleted] = await db
        .delete(finSavingsGoals)
        .where(ownedById(finSavingsGoals, user.id, parsed.data.id))
        .returning(savingsGoalReturning);

      if (!deleted) {
        return fail(t("common.errors.notFound"));
      }

      await revalidateFinancePage();
      return ok(normalizeSavingsGoalRow(deleted));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

