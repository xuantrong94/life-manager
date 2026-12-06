import { and, asc, desc, eq, gte, isNotNull, isNull, lte, sql } from "drizzle-orm";
import { cache } from "react";
import {
  finAccounts,
  finBillPayments,
  finBills,
  finBudgets,
  finCategories,
  finSavingsGoals,
  finTransactions,
} from "@/db/schema";
import type {
  CalendarItem,
  SearchHit,
  TodoItem,
} from "@/lib/aggregate-types";
import { DEFAULT_TIMEZONE, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { idSchema, ownedBy } from "@/lib/ownership";
import { toSearchKey } from "@/lib/search-key";
import {
  type BillPaymentRow,
  type BillRecurrence,
  type BillRow,
  type BudgetRow,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  type CategoryBreakdown,
  type CategoryColor,
  type CategoryIcon,
  type CategoryKind,
  type CategoryRecord,
  DEFAULT_CATEGORIES,
  isPaidInMonth,
  type MonthSummary,
  monthRange,
  percentOfTotal,
  type SavingsGoalRow,
  shiftFinanceMonth,
  sortTodoItems,
  toCalendarItem,
  toTodoItem,
  type TransactionKind,
  type TransactionRecord,
  type WalletKind,
  type WalletRecord,
} from "./logic";

const DEFAULT_TRANSACTION_LIMIT = 50;

const walletSelectFields = {
  id: finAccounts.id,
  name: finAccounts.name,
  kind: finAccounts.kind,
  archivedAt: finAccounts.archivedAt,
  createdAt: finAccounts.createdAt,
};

const categorySelectFields = {
  id: finCategories.id,
  name: finCategories.name,
  kind: finCategories.kind,
  icon: finCategories.icon,
  color: finCategories.color,
  archivedAt: finCategories.archivedAt,
  createdAt: finCategories.createdAt,
};

const transactionSelectFields = {
  id: finTransactions.id,
  accountId: finTransactions.accountId,
  accountName: finAccounts.name,
  accountKind: finAccounts.kind,
  accountArchivedAt: finAccounts.archivedAt,
  categoryId: finTransactions.categoryId,
  categoryName: finCategories.name,
  categoryKind: finCategories.kind,
  categoryIcon: finCategories.icon,
  categoryColor: finCategories.color,
  categoryArchivedAt: finCategories.archivedAt,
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

function normalizeTransactionRow(row: {
  id: string;
  accountId: string;
  accountName: string;
  accountKind: string;
  accountArchivedAt: Date | null;
  categoryId: string;
  categoryName: string;
  categoryKind: string;
  categoryIcon: string;
  categoryColor: string;
  categoryArchivedAt: Date | null;
  kind: string;
  amountVnd: number;
  date: string;
  time: string | null;
  note: string | null;
  createdAt: Date;
}): TransactionRecord {
  const accountKind: WalletKind =
    row.accountKind === "bank" || row.accountKind === "other"
      ? row.accountKind
      : "cash";
  const categoryKind: CategoryKind =
    row.categoryKind === "income" ? "income" : "expense";
  const categoryIcon: CategoryIcon = (
    CATEGORY_ICONS as readonly string[]
  ).includes(row.categoryIcon)
    ? (row.categoryIcon as CategoryIcon)
    : "sparkles";
  const categoryColor: CategoryColor = (
    CATEGORY_COLORS as readonly string[]
  ).includes(row.categoryColor)
    ? (row.categoryColor as CategoryColor)
    : "green";
  const kind: TransactionKind = row.kind === "income" ? "income" : "expense";

  return {
    id: row.id,
    accountId: row.accountId,
    accountName: row.accountName,
    accountKind,
    accountArchivedAt: row.accountArchivedAt,
    categoryId: row.categoryId,
    categoryName: row.categoryName,
    categoryKind,
    categoryIcon,
    categoryColor,
    categoryArchivedAt: row.categoryArchivedAt,
    kind,
    amountVnd: Number(row.amountVnd),
    date: row.date,
    time: row.time ? row.time.slice(0, 5) : null,
    note: row.note,
    createdAt: row.createdAt,
  };
}

const ensureFinanceDefaultsCached = cache(
  async (userId: string): Promise<void> => {
    const [existence] = await db.execute<{
      has_wallet: boolean;
      has_category: boolean;
    }>(sql`
      select
        exists(select 1 from ${finAccounts} where ${ownedBy(finAccounts, userId)}) as has_wallet,
        exists(select 1 from ${finCategories} where ${ownedBy(finCategories, userId)}) as has_category
    `);

    if (existence?.has_wallet === true && existence?.has_category === true) {
      return;
    }

    await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`);

      const existingWallets = await tx
        .select({ id: finAccounts.id })
        .from(finAccounts)
        .where(ownedBy(finAccounts, userId))
        .limit(1);

      if (existingWallets.length === 0) {
        await tx.insert(finAccounts).values({
          userId,
          name: "Tiền mặt",
          kind: "cash",
        });
      }

      const existingCategories = await tx
        .select({ id: finCategories.id })
        .from(finCategories)
        .where(ownedBy(finCategories, userId))
        .limit(1);

      if (existingCategories.length === 0) {
        const baseMs = Date.now();
        await tx.insert(finCategories).values(
          DEFAULT_CATEGORIES.map((item, idx) => ({
            userId,
            name: item.name,
            kind: item.kind,
            icon: item.icon,
            color: item.color,
            createdAt: new Date(baseMs + idx),
            updatedAt: new Date(baseMs + idx),
          })),
        );
      }
    });
  },
);

/**
 * Gieo lười Ví `"Tiền mặt"` và 11 Danh mục mặc định (8 chi + 3 thu) cho người dùng `userId` khi chưa có bản ghi nào (AD-1):
 * - Khử trùng trong cùng request bằng `React.cache` và kiểm tra tồn tại bằng 1 truy vấn `exists` (kể cả đã ẩn) trước khi mở giao dịch.
 * - Chỉ mở giao dịch DB có khóa tư vấn `pg_advisory_xact_lock(hashtext(userId))` khi thực sự thiếu Ví hoặc Danh mục.
 */
export async function ensureFinanceDefaults(userId: string): Promise<void> {
  return ensureFinanceDefaultsCached(userId);
}

/**
 * Lấy toàn bộ Ví của người dùng (kể cả đã ẩn `archived_at IS NOT NULL`) cho trang quản lý `/finance` (AD-1).
 */
export async function listWallets(userId: string): Promise<WalletRecord[]> {
  const rows = await db
    .select(walletSelectFields)
    .from(finAccounts)
    .where(ownedBy(finAccounts, userId))
    .orderBy(asc(finAccounts.createdAt), asc(finAccounts.name));
  return rows.map(normalizeWalletRow);
}

const listActiveWalletsCached = cache(
  async (userId: string): Promise<WalletRecord[]> => {
    const rows = await db
      .select(walletSelectFields)
      .from(finAccounts)
      .where(and(ownedBy(finAccounts, userId), isNull(finAccounts.archivedAt)))
      .orderBy(asc(finAccounts.createdAt), asc(finAccounts.name));
    return rows.map(normalizeWalletRow);
  },
);

/**
 * Lấy danh sách Ví đang hoạt động (`archived_at IS NULL`) của người dùng cho danh sách chọn khi ghi Giao dịch (khử trùng trong cùng request, AD-1).
 */
export async function listActiveWallets(
  userId: string,
): Promise<WalletRecord[]> {
  return listActiveWalletsCached(userId);
}

/**
 * Lấy toàn bộ Danh mục thu chi của người dùng (kể cả đã ẩn `archived_at IS NOT NULL`) cho trang quản lý `/finance` (AD-1).
 */
export async function listCategories(
  userId: string,
): Promise<CategoryRecord[]> {
  const rows = await db
    .select(categorySelectFields)
    .from(finCategories)
    .where(ownedBy(finCategories, userId))
    .orderBy(asc(finCategories.createdAt), asc(finCategories.name));
  return rows.map(normalizeCategoryRow);
}

const listActiveCategoriesCached = cache(
  async (userId: string, kind?: CategoryKind): Promise<CategoryRecord[]> => {
    const whereClause = kind
      ? and(
          ownedBy(finCategories, userId),
          isNull(finCategories.archivedAt),
          eq(finCategories.kind, kind),
        )
      : and(ownedBy(finCategories, userId), isNull(finCategories.archivedAt));

    const rows = await db
      .select(categorySelectFields)
      .from(finCategories)
      .where(whereClause)
      .orderBy(asc(finCategories.createdAt), asc(finCategories.name));
    return rows.map(normalizeCategoryRow);
  },
);

/**
 * Lấy danh sách Danh mục đang hoạt động (`archived_at IS NULL`, tùy chọn lọc theo `kind`) của người dùng cho danh sách chọn khi ghi Giao dịch (khử trùng trong cùng request, AD-1).
 */
export async function listActiveCategories(
  userId: string,
  kind?: CategoryKind,
): Promise<CategoryRecord[]> {
  return listActiveCategoriesCached(userId, kind);
}

/**
 * Lấy danh sách Giao dịch gần nhất (mặc định tối đa 50 dòng) của người dùng chưa bị xóa mềm (`deleted_at IS NULL`),
 * nối thông tin Ví (`fin_accounts`) và Danh mục (`fin_categories`) của chính người dùng đó,
 * sắp theo `date` giảm dần rồi `created_at` giảm dần (Story 3.2, FR-18, AD-1).
 */
export async function listTransactions(
  userId: string,
  limit: number = DEFAULT_TRANSACTION_LIMIT,
): Promise<TransactionRecord[]> {
  const safeLimit = Math.max(1, Math.min(limit, 200));
  const rows = await db
    .select(transactionSelectFields)
    .from(finTransactions)
    .innerJoin(
      finAccounts,
      and(
        eq(finTransactions.accountId, finAccounts.id),
        ownedBy(finAccounts, userId),
      ),
    )
    .innerJoin(
      finCategories,
      and(
        eq(finTransactions.categoryId, finCategories.id),
        ownedBy(finCategories, userId),
      ),
    )
    .where(
      and(
        ownedBy(finTransactions, userId),
        isNull(finTransactions.deletedAt),
      ),
    )
    .orderBy(
      desc(finTransactions.date),
      sql`${finTransactions.time} DESC NULLS LAST`,
      desc(finTransactions.createdAt),
    )
    .limit(safeLimit);

  return rows.map(normalizeTransactionRow);
}

type MonthQueryFilters = {
  categoryId?: string | null;
  walletId?: string | null;
};

async function resolveOwnedFilters(
  userId: string,
  filters?: MonthQueryFilters,
): Promise<{ categoryId: string | null; walletId: string | null }> {
  let categoryId: string | null = null;
  let walletId: string | null = null;

  const rawCategoryId = filters?.categoryId?.trim();
  if (rawCategoryId && idSchema.safeParse(rawCategoryId).success) {
    const [ownedCat] = await db
      .select({ id: finCategories.id })
      .from(finCategories)
      .where(
        and(
          ownedBy(finCategories, userId),
          eq(finCategories.id, rawCategoryId),
        ),
      )
      .limit(1);
    if (ownedCat) {
      categoryId = ownedCat.id;
    }
  }

  const rawWalletId = filters?.walletId?.trim();
  if (rawWalletId && idSchema.safeParse(rawWalletId).success) {
    const [ownedWallet] = await db
      .select({ id: finAccounts.id })
      .from(finAccounts)
      .where(
        and(ownedBy(finAccounts, userId), eq(finAccounts.id, rawWalletId)),
      )
      .limit(1);
    if (ownedWallet) {
      walletId = ownedWallet.id;
    }
  }

  return { categoryId, walletId };
}

function buildMonthWhereConditions(
  userId: string,
  month: string,
  resolved: { categoryId: string | null; walletId: string | null },
) {
  const { from, to } = monthRange(month);
  const conditions = [
    ownedBy(finTransactions, userId),
    isNull(finTransactions.deletedAt),
    gte(finTransactions.date, from),
    lte(finTransactions.date, to),
  ];
  if (resolved.categoryId) {
    conditions.push(eq(finTransactions.categoryId, resolved.categoryId));
  }
  if (resolved.walletId) {
    conditions.push(eq(finTransactions.accountId, resolved.walletId));
  }
  return and(...conditions);
}

/**
 * Tổng hợp Tổng thu (`incomeVnd`), Tổng chi (`expenseVnd`), Còn lại (`balanceVnd = incomeVnd - expenseVnd`)
 * và tổng số giao dịch (`count`) của tháng `month` (`YYYY-MM`) theo bộ lọc `categoryId` / `walletId` thuộc người dùng (Story 3.3, FR-21, AD-1).
 * Nếu `categoryId` hoặc `walletId` không thuộc `userId` thì tự bỏ lọc đó (không lộ dữ liệu người khác).
 */
export async function getMonthSummary(
  userId: string,
  month: string,
  filters?: MonthQueryFilters,
): Promise<MonthSummary> {
  const resolved = await resolveOwnedFilters(userId, filters);
  const whereClause = buildMonthWhereConditions(userId, month, resolved);

  const [row] = await db
    .select({
      incomeVnd: sql<string>`coalesce(sum(case when ${finTransactions.kind} = 'income' then ${finTransactions.amountVnd} else 0 end), 0)`,
      expenseVnd: sql<string>`coalesce(sum(case when ${finTransactions.kind} = 'expense' then ${finTransactions.amountVnd} else 0 end), 0)`,
      count: sql<number>`count(*)::int`,
    })
    .from(finTransactions)
    .innerJoin(
      finAccounts,
      and(
        eq(finTransactions.accountId, finAccounts.id),
        ownedBy(finAccounts, userId),
      ),
    )
    .innerJoin(
      finCategories,
      and(
        eq(finTransactions.categoryId, finCategories.id),
        ownedBy(finCategories, userId),
      ),
    )
    .where(whereClause);

  const incomeVnd = Number(row?.incomeVnd ?? 0);
  const expenseVnd = Number(row?.expenseVnd ?? 0);
  const count = Number(row?.count ?? 0);

  return {
    incomeVnd,
    expenseVnd,
    balanceVnd: incomeVnd - expenseVnd,
    count,
  };
}

/**
 * Phân rã chi tiêu (`kind = 'expense'`) theo từng Danh mục trong tháng `month` (`YYYY-MM`),
 * sắp theo `totalVnd` giảm dần rồi `name` tăng dần, kèm tỷ lệ phần trăm trên tổng chi của tập đang lọc (Story 3.3, FR-21, AD-1).
 */
export async function getExpenseByCategory(
  userId: string,
  month: string,
  filters?: MonthQueryFilters,
): Promise<CategoryBreakdown[]> {
  const resolved = await resolveOwnedFilters(userId, filters);
  const baseWhere = buildMonthWhereConditions(userId, month, resolved);

  const rows = await db
    .select({
      categoryId: finCategories.id,
      name: finCategories.name,
      icon: finCategories.icon,
      color: finCategories.color,
      archivedAt: finCategories.archivedAt,
      totalVnd: sql<string>`coalesce(sum(${finTransactions.amountVnd}), 0)`,
    })
    .from(finTransactions)
    .innerJoin(
      finAccounts,
      and(
        eq(finTransactions.accountId, finAccounts.id),
        ownedBy(finAccounts, userId),
      ),
    )
    .innerJoin(
      finCategories,
      and(
        eq(finTransactions.categoryId, finCategories.id),
        ownedBy(finCategories, userId),
      ),
    )
    .where(and(baseWhere, eq(finTransactions.kind, "expense")))
    .groupBy(
      finCategories.id,
      finCategories.name,
      finCategories.icon,
      finCategories.color,
      finCategories.archivedAt,
    )
    .orderBy(
      desc(sql`sum(${finTransactions.amountVnd})`),
      asc(finCategories.name),
    );

  const sumExpense = rows.reduce(
    (acc, r) => acc + BigInt(r.totalVnd ?? "0"),
    BigInt(0),
  );

  return rows.map((row) => {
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
    const totalNum = Number(row.totalVnd ?? 0);
    return {
      categoryId: row.categoryId,
      name: row.name,
      icon,
      color,
      archived: row.archivedAt !== null,
      totalVnd: totalNum,
      percent: percentOfTotal(BigInt(row.totalVnd ?? "0"), sumExpense),
    };
  });
}

/**
 * Lấy danh sách Giao dịch trong tháng `month` (`YYYY-MM`) khớp bộ lọc `categoryId` / `walletId` thuộc người dùng,
 * sắp theo `date` giảm dần rồi `created_at` giảm dần, giới hạn tối đa `limit` dòng (mặc định 500)
 * và trả kèm tổng số dòng thực tế (`total`) cùng cờ `truncated` (Story 3.3, FR-21, AD-1).
 */
export async function listTransactionsInMonth(
  userId: string,
  month: string,
  filters?: MonthQueryFilters,
  limit: number = 500,
): Promise<{
  items: TransactionRecord[];
  total: number;
  truncated: boolean;
}> {
  const safeLimit = Math.max(1, Math.min(limit, 500));
  const resolved = await resolveOwnedFilters(userId, filters);
  const whereClause = buildMonthWhereConditions(userId, month, resolved);

  const [rows, countRows] = await Promise.all([
    db
      .select(transactionSelectFields)
      .from(finTransactions)
      .innerJoin(
        finAccounts,
        and(
          eq(finTransactions.accountId, finAccounts.id),
          ownedBy(finAccounts, userId),
        ),
      )
      .innerJoin(
        finCategories,
        and(
          eq(finTransactions.categoryId, finCategories.id),
          ownedBy(finCategories, userId),
        ),
      )
      .where(whereClause)
      .orderBy(
      desc(finTransactions.date),
      sql`${finTransactions.time} DESC NULLS LAST`,
      desc(finTransactions.createdAt),
    )
      .limit(safeLimit),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(finTransactions)
      .innerJoin(
        finAccounts,
        and(
          eq(finTransactions.accountId, finAccounts.id),
          ownedBy(finAccounts, userId),
        ),
      )
      .innerJoin(
        finCategories,
        and(
          eq(finTransactions.categoryId, finCategories.id),
          ownedBy(finCategories, userId),
        ),
      )
      .where(whereClause),
  ]);

  const items = rows.map(normalizeTransactionRow);
  const total = Number(countRows[0]?.count ?? items.length);

  return {
    items,
    total,
    truncated: total > items.length,
  };
}

/**
 * Lấy toàn bộ hạn mức Ngân sách của tháng `month` (`YYYY-MM`) kèm số tiền đã chi thực tế (`spentVnd`)
 * tính trên mọi Ví từ các Giao dịch chi chưa xóa mềm trong tháng (Story 3.4, FR-20, AD-1):
 * - `total`: hạn mức Tổng ngân sách (`category_id IS NULL`) hoặc `null` nếu tháng chưa đặt hạn mức Tổng.
 * - `categories`: danh sách hạn mức theo từng Danh mục chi (kể cả Danh mục đã ẩn nếu đã có hạn mức),
 *   sắp theo `spentVnd` giảm dần rồi `name` tăng dần.
 * - `previousHasBudgets`: `true` khi tháng liền trước có ít nhất 1 hạn mức còn thiếu ở tháng hiện tại (hỗ trợ nút `"Chép tháng trước"`).
 */
export async function getBudgetsForMonth(
  userId: string,
  month: string,
): Promise<{
  total: BudgetRow | null;
  categories: BudgetRow[];
  previousHasBudgets: boolean;
}> {
  const { from, to } = monthRange(month);
  const prevMonth = shiftFinanceMonth(month, -1);
  const prevFrom = prevMonth ? `${prevMonth}-01` : null;

  const [budgetRows, expenseRows, prevBudgetRows] = await Promise.all([
    db
      .select({
        id: finBudgets.id,
        categoryId: finBudgets.categoryId,
        limitVnd: finBudgets.limitVnd,
        categoryName: finCategories.name,
        categoryIcon: finCategories.icon,
        categoryColor: finCategories.color,
        categoryArchivedAt: finCategories.archivedAt,
      })
      .from(finBudgets)
      .leftJoin(
        finCategories,
        and(
          eq(finBudgets.categoryId, finCategories.id),
          ownedBy(finCategories, userId),
        ),
      )
      .where(and(ownedBy(finBudgets, userId), eq(finBudgets.month, from))),
    db
      .select({
        categoryId: finTransactions.categoryId,
        spentVnd: sql<string>`coalesce(sum(${finTransactions.amountVnd}), 0)`,
      })
      .from(finTransactions)
      .innerJoin(
        finAccounts,
        and(
          eq(finTransactions.accountId, finAccounts.id),
          ownedBy(finAccounts, userId),
        ),
      )
      .innerJoin(
        finCategories,
        and(
          eq(finTransactions.categoryId, finCategories.id),
          ownedBy(finCategories, userId),
        ),
      )
      .where(
        and(
          ownedBy(finTransactions, userId),
          isNull(finTransactions.deletedAt),
          eq(finTransactions.kind, "expense"),
          gte(finTransactions.date, from),
          lte(finTransactions.date, to),
        ),
      )
      .groupBy(finTransactions.categoryId),
    prevFrom
      ? db
          .select({
            categoryId: finBudgets.categoryId,
            categoryArchivedAt: finCategories.archivedAt,
            categoryKind: finCategories.kind,
          })
          .from(finBudgets)
          .leftJoin(
            finCategories,
            and(
              eq(finBudgets.categoryId, finCategories.id),
              ownedBy(finCategories, userId),
            ),
          )
          .where(
            and(ownedBy(finBudgets, userId), eq(finBudgets.month, prevFrom)),
          )
      : Promise.resolve([]),
  ]);

  const spentByCategory = new Map<string, bigint>();
  let totalSpentBig = BigInt(0);
  for (const row of expenseRows) {
    const val = BigInt(row.spentVnd ?? "0");
    spentByCategory.set(row.categoryId, val);
    totalSpentBig += val;
  }

  let total: BudgetRow | null = null;
  const categories: BudgetRow[] = [];
  const currentKeys = new Set<string>();

  for (const row of budgetRows) {
    if (row.categoryId === null) {
      currentKeys.add("__total__");
      total = {
        id: row.id,
        categoryId: null,
        name: t("finance.budgets.totalName"),
        icon: "wallet",
        color: "blue",
        archived: false,
        limitVnd: Number(row.limitVnd),
        spentVnd: Number(totalSpentBig),
      };
      continue;
    }

    if (!row.categoryName) {
      continue;
    }

    currentKeys.add(row.categoryId);
    const icon: CategoryIcon = (
      CATEGORY_ICONS as readonly string[]
    ).includes(row.categoryIcon ?? "")
      ? (row.categoryIcon as CategoryIcon)
      : "sparkles";
    const color: CategoryColor = (
      CATEGORY_COLORS as readonly string[]
    ).includes(row.categoryColor ?? "")
      ? (row.categoryColor as CategoryColor)
      : "green";
    const spentBig = spentByCategory.get(row.categoryId) ?? BigInt(0);

    categories.push({
      id: row.id,
      categoryId: row.categoryId,
      name: row.categoryName,
      icon,
      color,
      archived: row.categoryArchivedAt !== null,
      limitVnd: Number(row.limitVnd),
      spentVnd: Number(spentBig),
    });
  }

  categories.sort((a, b) => {
    if (b.spentVnd !== a.spentVnd) return b.spentVnd - a.spentVnd;
    return a.name.localeCompare(b.name, "vi-VN");
  });

  // Kiểm tra tháng liền trước có ít nhất 1 hạn mức hợp lệ (Tổng hoặc Danh mục chi đang hoạt động) chưa có ở tháng này
  const previousHasBudgets = prevBudgetRows.some((p) => {
    if (p.categoryId === null) {
      return !currentKeys.has("__total__");
    }
    if (p.categoryKind !== "expense" || p.categoryArchivedAt !== null) {
      return false;
    }
    return !currentKeys.has(p.categoryId);
  });

  return {
    total,
    categories,
    previousHasBudgets,
  };
}

const billSelectFields = {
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
 * Lấy danh sách Hóa đơn định kỳ của người dùng `userId`, sắp theo `next_due` tăng dần rồi `name` tăng dần (Story 3.5, FR-22, AD-1).
 */
export async function listBills(userId: string): Promise<BillRow[]> {
  const rows = await db
    .select(billSelectFields)
    .from(finBills)
    .where(ownedBy(finBills, userId))
    .orderBy(asc(finBills.nextDue), asc(finBills.name));
  return rows.map(normalizeBillRow);
}

const billPaymentSelectFields = {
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

/**
 * Lấy các lần trả Hóa đơn (`fin_bill_payments`) của người dùng `userId` có thời điểm trả (`paid_at`)
 * rơi vào tháng `month` (`YYYY-MM`) theo múi giờ người dùng (`tz`, mặc định `DEFAULT_TIMEZONE`),
 * sắp theo `paid_at` giảm dần rồi `created_at` giảm dần (Story 3.6, FR-23, AD-1, AD-4).
 */
export async function listBillPaymentsInMonth(
  userId: string,
  month: string,
  tz: string = DEFAULT_TIMEZONE,
): Promise<BillPaymentRow[]> {
  const { from, to } = monthRange(month);
  // Mở rộng cửa sổ UTC 2 ngày hai đầu rồi lọc chính xác bằng isPaidInMonth(paidAt, month, tz)
  const lowerBound = new Date(`${from}T00:00:00Z`);
  lowerBound.setUTCDate(lowerBound.getUTCDate() - 2);
  const upperBound = new Date(`${to}T23:59:59.999Z`);
  upperBound.setUTCDate(upperBound.getUTCDate() + 2);

  const rows = await db
    .select(billPaymentSelectFields)
    .from(finBillPayments)
    .where(
      and(
        ownedBy(finBillPayments, userId),
        gte(finBillPayments.paidAt, lowerBound),
        lte(finBillPayments.paidAt, upperBound),
      ),
    )
    .orderBy(desc(finBillPayments.paidAt), desc(finBillPayments.createdAt));

  return rows
    .map(normalizeBillPaymentRow)
    .filter((item) => isPaidInMonth(item.paidAt, month, tz));
}

const savingsGoalSelectFields = {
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
 * Lấy toàn bộ Mục tiêu tiết kiệm (`fin_savings_goals`) của người dùng `userId` trong một truy vấn,
 * lọc theo `ownedBy(finSavingsGoals, userId)` (Story 3.7, FR-24, AD-1).
 */
export async function listSavingsGoals(
  userId: string,
): Promise<SavingsGoalRow[]> {
  const rows = await db
    .select(savingsGoalSelectFields)
    .from(finSavingsGoals)
    .where(ownedBy(finSavingsGoals, userId))
    .orderBy(asc(finSavingsGoals.createdAt), asc(finSavingsGoals.name));
  return rows.map(normalizeSavingsGoalRow);
}

/**
 * Lấy danh sách Hóa đơn định kỳ có hạn kế tiếp (`next_due`) nằm trong khoảng `[range.from, range.to]` (`YYYY-MM-DD`)
 * dưới dạng `CalendarItem` chỉ đọc cho trang Lịch `/calendar` (Story 3.8, FR-11, AD-1, AD-5):
 * - Mỗi hóa đơn trả đúng 1 mục ở ngày `next_due` (không chiếu các kỳ sau).
 * - Lọc bằng `ownedBy(finBills, userId)`, sắp theo `next_due` tăng dần rồi `name` tăng dần.
 */
export async function listCalendarItems(
  userId: string,
  range: { from: string; to: string },
  today?: string,
): Promise<CalendarItem[]> {
  if (!range.from || !range.to || range.from > range.to) {
    return [];
  }

  const rows = await db
    .select(billSelectFields)
    .from(finBills)
    .where(
      and(
        ownedBy(finBills, userId),
        gte(finBills.nextDue, range.from),
        lte(finBills.nextDue, range.to),
      ),
    )
    .orderBy(asc(finBills.nextDue), asc(finBills.name));

  return rows
    .map(normalizeBillRow)
    .map((bill) => toCalendarItem(bill, today));
}

/**
 * Lấy danh sách Việc gộp Hóa đơn (`TodoItem` với `source: "finance"`) cho ngày `date` (`YYYY-MM-DD`, hôm nay theo múi giờ người dùng) (Story 3.8, FR-16, AD-1, AD-4, AD-5):
 * - Gồm các Hóa đơn có `next_due <= date` chưa trả (`done = false`, đến hạn hôm nay hoặc trễ hạn)
 *   cộng các lần trả (`fin_bill_payments`) có thời điểm trả (`paid_at`) rơi vào ngày `date` theo múi giờ `tz` (`done = true`, chỉ đọc).
 * - Sắp xếp bằng `sortTodoItems`: mục chưa trả đứng trước theo hạn tăng dần rồi tên, mục đã trả hôm nay đứng sau theo kỳ hạn tăng dần rồi tên.
 */
export async function listTodoItems(
  userId: string,
  date: string,
  tz: string = DEFAULT_TIMEZONE,
): Promise<TodoItem[]> {
  const lowerBound = new Date(`${date}T00:00:00Z`);
  lowerBound.setUTCDate(lowerBound.getUTCDate() - 2);
  const upperBound = new Date(`${date}T23:59:59.999Z`);
  upperBound.setUTCDate(upperBound.getUTCDate() + 2);

  const [dueBillRows, paymentRows] = await Promise.all([
    db
      .select(billSelectFields)
      .from(finBills)
      .where(and(ownedBy(finBills, userId), lte(finBills.nextDue, date)))
      .orderBy(asc(finBills.nextDue), asc(finBills.name)),
    db
      .select(billPaymentSelectFields)
      .from(finBillPayments)
      .where(
        and(
          ownedBy(finBillPayments, userId),
          gte(finBillPayments.paidAt, lowerBound),
          lte(finBillPayments.paidAt, upperBound),
        ),
      )
      .orderBy(asc(finBillPayments.dueDate), asc(finBillPayments.billName)),
  ]);

  const unpaidItems = dueBillRows
    .map(normalizeBillRow)
    .map((bill) => toTodoItem({ kind: "unpaid", bill }, date));

  const paidTodayItems = paymentRows
    .map(normalizeBillPaymentRow)
    .filter((payment) => toLocalDate(payment.paidAt, tz) === date)
    .map((payment) => toTodoItem({ kind: "paid", payment }, date));

  return sortTodoItems([...unpaidItems, ...paidTodayItems]);
}

export type FinanceDashboardSummary = {
  month: string;
  expenseVnd: number;
  incomeVnd: number;
  budgetLimitVnd: number | null;
};

/**
 * Tổng hợp Thu chi tháng hiện tại cho Thẻ tổng quan Dashboard (AR7, FR-5, AD-1).
 * Trả `null` khi tháng chưa có giao dịch nào và chưa đặt Ngân sách tháng.
 */
export async function getSummary(
  userId: string,
  today: string,
): Promise<FinanceDashboardSummary | null> {
  const month = today.slice(0, 7);
  const [monthSummary, budgets] = await Promise.all([
    getMonthSummary(userId, month),
    getBudgetsForMonth(userId, month),
  ]);
  const budgetLimitVnd = budgets.total?.limitVnd ?? null;
  if (monthSummary.count === 0 && budgetLimitVnd === null) {
    return null;
  }
  return {
    month,
    expenseVnd: monthSummary.expenseVnd,
    incomeVnd: monthSummary.incomeVnd,
    budgetLimitVnd,
  };
}

export type DailyExpenseRow = {
  date: string;
  totalVnd: number;
};

export type DailyExpensesResult = {
  days: DailyExpenseRow[];
  hasAnyTransaction: boolean;
};

/**
 * Tổng chi theo ngày trong khoảng `from..to` (mọi Ví, chỉ giao dịch `expense`, lọc `user_id`, không giới hạn 500 dòng),
 * kèm cờ `hasAnyTransaction` cho biết người dùng đã từng có giao dịch chưa xóa nào chưa (AD-1).
 */
export async function listDailyExpenses(
  userId: string,
  range: { from: string; to: string },
): Promise<DailyExpensesResult> {
  const [days, anyRows] = await Promise.all([
    db
      .select({
        date: finTransactions.date,
        totalVnd: sql<number>`coalesce(sum(${finTransactions.amountVnd}), 0)`.mapWith(
          Number,
        ),
      })
      .from(finTransactions)
      .where(
        and(
          ownedBy(finTransactions, userId),
          isNull(finTransactions.deletedAt),
          eq(finTransactions.kind, "expense"),
          gte(finTransactions.date, range.from),
          lte(finTransactions.date, range.to),
        ),
      )
      .groupBy(finTransactions.date)
      .orderBy(asc(finTransactions.date)),
    db
      .select({ id: finTransactions.id })
      .from(finTransactions)
      .where(
        and(
          ownedBy(finTransactions, userId),
          isNull(finTransactions.deletedAt),
        ),
      )
      .limit(1),
  ]);

  return {
    days: days.map((row) => ({ date: row.date, totalVnd: row.totalVnd })),
    hasAnyTransaction: anyRows.length > 0,
  };
}

/** Một Giao dịch chưa xóa của người dùng theo id; id sai, đã xóa hoặc của người khác trả `null`. */
export async function getTransaction(
  userId: string,
  id: string,
): Promise<TransactionRecord | null> {
  if (!idSchema.safeParse(id).success) return null;
  const [row] = await db
    .select(transactionSelectFields)
    .from(finTransactions)
    .innerJoin(
      finAccounts,
      and(
        eq(finTransactions.accountId, finAccounts.id),
        ownedBy(finAccounts, userId),
      ),
    )
    .innerJoin(
      finCategories,
      and(
        eq(finTransactions.categoryId, finCategories.id),
        ownedBy(finCategories, userId),
      ),
    )
    .where(
      and(
        ownedBy(finTransactions, userId),
        eq(finTransactions.id, id),
        isNull(finTransactions.deletedAt),
      ),
    )
    .limit(1);
  return row ? normalizeTransactionRow(row) : null;
}

/** Giao dịch chưa xóa của người dùng có ghi chú khớp từ khóa (FR-41), mới nhất trước. */
export async function searchTransactions(
  userId: string,
  query: string,
): Promise<SearchHit[]> {
  const key = toSearchKey(query);
  if (!key) return [];
  const rows = await db
    .select(transactionSelectFields)
    .from(finTransactions)
    .innerJoin(
      finAccounts,
      and(
        eq(finTransactions.accountId, finAccounts.id),
        ownedBy(finAccounts, userId),
      ),
    )
    .innerJoin(
      finCategories,
      and(
        eq(finTransactions.categoryId, finCategories.id),
        ownedBy(finCategories, userId),
      ),
    )
    .where(
      and(
        ownedBy(finTransactions, userId),
        isNull(finTransactions.deletedAt),
        isNotNull(finTransactions.note),
      ),
    )
    .orderBy(
      desc(finTransactions.date),
      sql`${finTransactions.time} DESC NULLS LAST`,
      desc(finTransactions.createdAt),
    );
  return rows
    .map(normalizeTransactionRow)
    .filter((tx) => toSearchKey(tx.note ?? "").includes(key))
    .map((tx) => ({
      source: "finance",
      sourceId: tx.id,
      title: tx.note ?? tx.categoryName,
      href: `/finance?tab=transactions&month=${tx.date.slice(0, 7)}&edit=${tx.id}`,
      date: tx.date,
      time: tx.time,
      details: [tx.categoryName, tx.accountName],
      amountVnd: tx.kind === "expense" ? -tx.amountVnd : tx.amountVnd,
    }));
}
