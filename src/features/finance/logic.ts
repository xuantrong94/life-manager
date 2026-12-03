import type { CalendarItem, TodoItem } from "@/lib/aggregate-types";
import { CARD_COLORS, type CardColor } from "@/lib/card-colors";
import { addDays, DEFAULT_TIMEZONE, startOfWeek, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { formatVnd, formatVndShort, parseVnd } from "@/lib/money";

export const CATEGORY_ICONS = [
  "utensils",
  "car",
  "house",
  "receipt",
  "shopping-bag",
  "heart",
  "gamepad-2",
  "wallet",
  "gift",
  "trending-up",
  "graduation-cap",
  "sparkles",
] as const;

export type CategoryIcon = (typeof CATEGORY_ICONS)[number];

export type CategoryColor = CardColor;

export const CATEGORY_COLORS = Object.keys(
  CARD_COLORS,
) as readonly CategoryColor[];

export type WalletKind = "cash" | "bank" | "other";
export type CategoryKind = "expense" | "income";
export type TransactionKind = CategoryKind;

export type WalletRecord = {
  id: string;
  name: string;
  kind: WalletKind;
  archivedAt: Date | null;
  createdAt: Date;
};

export type CategoryRecord = {
  id: string;
  name: string;
  kind: CategoryKind;
  icon: CategoryIcon;
  color: CategoryColor;
  archivedAt: Date | null;
  createdAt: Date;
};

export type TransactionRecord = {
  id: string;
  accountId: string;
  accountName: string;
  accountKind: WalletKind;
  accountArchivedAt: Date | null;
  categoryId: string;
  categoryName: string;
  categoryKind: CategoryKind;
  categoryIcon: CategoryIcon;
  categoryColor: CategoryColor;
  categoryArchivedAt: Date | null;
  kind: TransactionKind;
  amountVnd: number;
  date: string;
  time: string | null;
  note: string | null;
  createdAt: Date;
};

/**
 * Bộ 11 Danh mục mặc định (8 chi + 3 thu) tạo lười khi người dùng mở Thu chi lần đầu (Story 3.1, FR-19, AD-6).
 */
export const DEFAULT_CATEGORIES: readonly {
  name: string;
  kind: CategoryKind;
  icon: CategoryIcon;
  color: CategoryColor;
}[] = [
  { name: "Ăn uống", kind: "expense", icon: "utensils", color: "orange" },
  { name: "Đi lại", kind: "expense", icon: "car", color: "blue" },
  { name: "Nhà ở", kind: "expense", icon: "house", color: "purple" },
  { name: "Hóa đơn", kind: "expense", icon: "receipt", color: "yellow" },
  { name: "Mua sắm", kind: "expense", icon: "shopping-bag", color: "pink" },
  { name: "Sức khỏe", kind: "expense", icon: "heart", color: "green" },
  { name: "Giải trí", kind: "expense", icon: "gamepad-2", color: "purple" },
  { name: "Khác", kind: "expense", icon: "sparkles", color: "blue" },
  { name: "Lương", kind: "income", icon: "wallet", color: "green" },
  { name: "Thưởng", kind: "income", icon: "gift", color: "yellow" },
  {
    name: "Thu nhập khác",
    kind: "income",
    icon: "trending-up",
    color: "blue",
  },
] as const;

/**
 * Chuẩn hóa tên Ví hoặc Danh mục (cắt khoảng trắng hai đầu, gộp các khoảng trắng liên tiếp thành 1 dấu cách) (AD-6).
 */
export function normalizeFinanceName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

/**
 * Kiểm tra tên `name` có bị trùng (không phân biệt hoa thường và khoảng trắng thừa) với mục nào trong `items` không (AD-6).
 * Khi sửa một mục hiện có, truyền `exceptId` để bỏ qua chính mục đó.
 */
export function isDuplicateName(
  items: readonly { id: string; name: string }[],
  name: string,
  exceptId?: string,
): boolean {
  const target = normalizeFinanceName(name).toLocaleLowerCase("vi-VN");
  if (!target) return false;
  return items.some(
    (item) =>
      item.id !== exceptId &&
      normalizeFinanceName(item.name).toLocaleLowerCase("vi-VN") === target,
  );
}

/**
 * Kiểm tra có được phép ẩn Ví `walletId` không (AD-6):
 * - Nếu Ví đã ẩn sẵn hoặc không nằm trong danh sách đang hoạt động → `true`
 * - Phải còn ít nhất 1 Ví đang hoạt động khác (`archivedAt === null`) sau khi ẩn Ví này → không cho ẩn Ví hoạt động cuối cùng.
 */
export function canArchiveWallet(
  wallets: readonly { id: string; archivedAt: Date | null }[],
  walletId: string,
): boolean {
  const activeWallets = wallets.filter((w) => w.archivedAt === null);
  const targetIsActive = activeWallets.some((w) => w.id === walletId);
  if (!targetIsActive) return true;
  return activeWallets.length > 1;
}

function addThousandDots(digits: string): string {
  const parts: string[] = [];
  for (let i = digits.length; i > 0; i -= 3) {
    const start = Math.max(0, i - 3);
    parts.unshift(digits.slice(start, i));
  }
  return parts.join(".");
}

/**
 * Định dạng chuỗi người dùng đang gõ hoặc dán vào ô Số tiền của `TransactionSheet` (Story 3.2, FR-18, AD-6):
 * - Nếu chuỗi dán chứa hậu tố rút gọn (`"45k"`, `"17,6tr"`, `"1,2 tỷ"`) mà `parseVnd(raw)` đọc được `> 0`,
 *   quy ra chuỗi chữ số nguyên đã phân cách chấm nghìn (`"45.000"`, `"17.600.000"`).
 * - Khi người dùng gõ chữ số bình thường: chỉ giữ chữ số `0..9`, cắt tối đa 14 chữ số, bỏ số `0` thừa ở đầu
 *   (nhưng nếu người dùng gõ riêng `"0"` thì giữ `"0"` để có thể báo lỗi khi bấm Lưu), và chèn dấu chấm phân cách nghìn (`"1234567"` → `"1.234.567"`).
 */
export function formatAmountInput(raw: string): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (/[a-zA-ZđĐỷỶ]/.test(trimmed)) {
    const parsed = parseVnd(trimmed);
    if (parsed !== null && parsed > 0) {
      return addThousandDots(String(parsed));
    }
  }

  const digitsOnly = trimmed.replace(/\D/g, "").slice(0, 14);
  if (!digitsOnly) return "";
  const stripped = digitsOnly.replace(/^0+/, "");
  if (!stripped) return "0";
  return addThousandDots(stripped);
}

/**
 * Định dạng số tiền Giao dịch kèm dấu `"-"` (Chi) hoặc `"+"` (Thu) để hiển thị trong danh sách (Story 3.2, AD-6):
 * - `signedAmount("expense", 45000)` → `"-45.000đ"`
 * - `signedAmount("income", 17600000)` → `"+17.600.000đ"`
 */
export function signedAmount(
  kind: TransactionKind,
  amountVnd: number | bigint,
): string {
  const abs =
    typeof amountVnd === "bigint"
      ? amountVnd < BigInt(0)
        ? -amountVnd
        : amountVnd
      : Math.abs(Math.trunc(amountVnd));
  const formatted = formatVnd(abs);
  return kind === "income" ? `+${formatted}` : `-${formatted}`;
}

/**
 * Nhóm danh sách Giao dịch theo từng ngày (`YYYY-MM-DD`) giảm dần; trong cùng một ngày xếp theo giờ `HH:mm` giảm dần (không có giờ xếp cuối),
 * rồi theo `createdAt` giảm dần.
 */
export function groupTransactionsByDate<
  T extends Pick<TransactionRecord, "date" | "createdAt"> & {
    time?: string | null;
  },
>(items: readonly T[]): { date: string; items: T[] }[] {
  const sorted = [...items].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    const aTime = a.time?.trim() ? a.time.trim().slice(0, 5) : null;
    const bTime = b.time?.trim() ? b.time.trim().slice(0, 5) : null;
    if (aTime !== bTime) {
      if (aTime === null) return 1;
      if (bTime === null) return -1;
      return bTime.localeCompare(aTime);
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  const groups: { date: string; items: T[] }[] = [];
  for (const item of sorted) {
    const last = groups[groups.length - 1];
    if (last && last.date === item.date) {
      last.items.push(item);
    } else {
      groups.push({ date: item.date, items: [item] });
    }
  }
  return groups;
}

/**
 * Kiểm tra loại của Danh mục (`categoryKind`) có khớp với loại của Giao dịch (`txKind`) không (Story 3.2, AD-6).
 */
export function categoryMatchesKind(
  categoryKind: CategoryKind | string | null | undefined,
  txKind: TransactionKind,
): boolean {
  return categoryKind === txKind;
}

/**
 * Chọn `id` Ví mặc định khi mở biểu mẫu tạo Giao dịch mới (Story 3.2, AD-6):
 * ưu tiên `lastUsedWalletId` nếu Ví đó đang hoạt động (`archivedAt === null`),
 * ngược lại chọn Ví đang hoạt động đầu tiên trong danh sách; nếu không có Ví hoạt động nào thì trả `""`.
 */
export function pickDefaultWalletId(
  wallets: readonly Pick<WalletRecord, "id" | "archivedAt">[],
  lastUsedWalletId?: string | null,
): string {
  const active = wallets.filter((w) => w.archivedAt === null);
  if (active.length === 0) return "";
  if (lastUsedWalletId && active.some((w) => w.id === lastUsedWalletId)) {
    return lastUsedWalletId;
  }
  return active[0]?.id ?? "";
}

export type MonthSummary = {
  incomeVnd: number;
  expenseVnd: number;
  balanceVnd: number;
  count: number;
};

export type CategoryBreakdown = {
  categoryId: string;
  name: string;
  icon: CategoryIcon;
  color: CategoryColor;
  archived: boolean;
  totalVnd: number;
  percent: number;
};

const MIN_MONTH_BOUND = "2000-01";
const MAX_MONTH_BOUND = "2100-12";

/**
 * Trả khoảng ngày dương lịch `{ from: "YYYY-MM-01", to: "YYYY-MM-DD" }` của tháng `month` (`YYYY-MM`),
 * tính đúng số ngày cuối tháng 28/29/30/31 theo năm nhuận (Story 3.3, AD-6).
 */
export function monthRange(month: string): { from: string; to: string } {
  const [yStr, mStr] = month.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const paddedMonth = String(m).padStart(2, "0");
  const paddedLastDay = String(lastDay).padStart(2, "0");
  return {
    from: `${yStr}-${paddedMonth}-01`,
    to: `${yStr}-${paddedMonth}-${paddedLastDay}`,
  };
}

/**
 * Dịch chuyển tháng `YYYY-MM` tiến (`dir = 1`) hoặc lùi (`dir = -1`) 1 tháng;
 * trả `null` nếu vượt ra ngoài khoảng hợp lệ `"2000-01".."2100-12"` (Story 3.3, AD-6).
 */
export function shiftFinanceMonth(month: string, dir: -1 | 1): string | null {
  const [yStr, mStr] = month.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) {
    return null;
  }
  const totalMonths = y * 12 + (m - 1) + dir;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (totalMonths % 12) + 1;
  const formatted = `${String(nextYear).padStart(4, "0")}-${String(nextMonth).padStart(2, "0")}`;
  if (formatted < MIN_MONTH_BOUND || formatted > MAX_MONTH_BOUND) {
    return null;
  }
  return formatted;
}

/**
 * Tính phần trăm nguyên `0..100` (`Math.round(part * 100 / total)`) bằng số nguyên `BigInt`,
 * trả `0` khi `total <= 0` hoặc `part <= 0`, kẹp tối đa `100` (Story 3.3, AD-3, AD-6).
 */
export function percentOfTotal(
  part: number | bigint,
  total: number | bigint,
): number {
  const p =
    typeof part === "bigint"
      ? part
      : Number.isFinite(part)
        ? BigInt(Math.trunc(part))
        : BigInt(0);
  const t =
    typeof total === "bigint"
      ? total
      : Number.isFinite(total)
        ? BigInt(Math.trunc(total))
        : BigInt(0);
  if (t <= BigInt(0) || p <= BigInt(0)) return 0;
  if (p >= t) return 100;
  const scaled = (p * BigInt(200) + t) / (t * BigInt(2));
  const num = Number(scaled);
  return Math.max(0, Math.min(100, num));
}

/**
 * Tạo đường dẫn `/finance` cho tab `tab` kèm bộ lọc `month`, `category`, `wallet` (Story 3.3..3.7, FR-20..FR-24, AD-6):
 * - Giữ `month` trên 3 tab theo tháng (`"overview"`, `"transactions"`, `"budgets"`).
 * - Chỉ giữ `category`, `wallet` trên hai tab `"overview"` và `"transactions"` (tab `"budgets"`, `"bills"`, `"savings"`, `"wallets"`, `"categories"` không dùng lọc).
 * - Khi `tab === "overview"`, bỏ tham số `tab` để URL gọn (`/finance` hoặc `/finance?month=...`).
 * - Khi `currentMonth` được truyền và `month === currentMonth`, bỏ tham số `month` để URL gọn.
 */
export function buildFinanceHref(
  tab:
    | "overview"
    | "transactions"
    | "budgets"
    | "bills"
    | "savings"
    | "wallets"
    | "categories",
  view?: {
    month?: string | null;
    currentMonth?: string | null;
    categoryId?: string | null;
    walletId?: string | null;
  },
): string {
  const params = new URLSearchParams();
  if (tab !== "overview") {
    params.set("tab", tab);
  }
  if (tab === "overview" || tab === "transactions" || tab === "budgets") {
    const month = view?.month?.trim();
    const currentMonth = view?.currentMonth?.trim();
    if (month && (!currentMonth || month !== currentMonth)) {
      params.set("month", month);
    }
  }
  if (tab === "overview" || tab === "transactions") {
    const categoryId = view?.categoryId?.trim();
    if (categoryId) {
      params.set("category", categoryId);
    }
    const walletId = view?.walletId?.trim();
    if (walletId) {
      params.set("wallet", walletId);
    }
  }
  const qs = params.toString();
  return qs ? `/finance?${qs}` : "/finance";
}

export type BudgetRow = {
  id: string;
  categoryId: string | null;
  name: string;
  icon: CategoryIcon;
  color: CategoryColor;
  archived: boolean;
  limitVnd: number;
  spentVnd: number;
};

/**
 * Tính trạng thái ngân sách bằng số học nguyên `BigInt` (Story 3.4, FR-20, AD-3, AD-6):
 * - `percent`: `0..100` (kẹp tối đa `100` để vẽ thanh tiến độ)
 * - `over`: `spent > limit` (khi `spent === limit` thì `over = false`, `remaining = 0`)
 * - `overBy`: số tiền vượt (`spent - limit` khi `spent > limit`, ngược lại `0`)
 * - `remaining`: số tiền còn lại (`limit - spent` khi `spent <= limit`, ngược lại `0`)
 */
export function budgetStatus(
  spentInput: number | bigint,
  limitInput: number | bigint,
): {
  percent: number;
  over: boolean;
  overBy: number;
  remaining: number;
} {
  const spentBig =
    typeof spentInput === "bigint"
      ? spentInput
      : Number.isFinite(spentInput)
        ? BigInt(Math.max(0, Math.trunc(spentInput)))
        : BigInt(0);
  const limitBig =
    typeof limitInput === "bigint"
      ? limitInput
      : Number.isFinite(limitInput)
        ? BigInt(Math.max(0, Math.trunc(limitInput)))
        : BigInt(0);

  const safeSpent = spentBig < BigInt(0) ? BigInt(0) : spentBig;
  const safeLimit = limitBig < BigInt(0) ? BigInt(0) : limitBig;

  if (safeLimit === BigInt(0)) {
    return {
      percent: 0,
      over: false,
      overBy: 0,
      remaining: 0,
    };
  }

  const over = safeSpent > safeLimit;
  const overByBig = over ? safeSpent - safeLimit : BigInt(0);
  const remainingBig = over ? BigInt(0) : safeLimit - safeSpent;
  const percent = over ? 100 : percentOfTotal(safeSpent, safeLimit);

  return {
    percent,
    over,
    overBy: Number(overByBig),
    remaining: Number(remainingBig),
  };
}

/**
 * Ghép các chuỗi nhãn hiển thị và trợ năng cho một dòng Ngân sách tháng (Story 3.4, FR-20, UX-DR7, AD-6, AD-8):
 * - `spentShortText` / `spentFullText`: `"Đã chi 6,2tr / 5tr"` / `"Đã chi 6.200.000đ / 5.000.000đ"`
 * - `statusShortText` / `statusFullText`: `"Vượt 1,2tr"` khi `over = true`, hoặc `"Còn lại 3,3tr"` khi `over = false`
 * - `progressLabel`: nhãn ngắn hiển thị dưới thanh `ProgressBar` (`"Đã chi 6,2tr / 5tr · Vượt 1,2tr"`)
 * - `ariaLabel`: nhãn đầy đủ số tiền cho trình đọc màn hình (`"Ăn uống: Đã chi 6.200.000đ / 5.000.000đ · Vượt 1.200.000đ"`).
 */
export function describeBudget(
  row: Pick<BudgetRow, "name" | "spentVnd" | "limitVnd">,
): {
  percent: number;
  over: boolean;
  overBy: number;
  remaining: number;
  spentShortText: string;
  spentFullText: string;
  statusShortText: string;
  statusFullText: string;
  progressLabel: string;
  ariaLabel: string;
} {
  const status = budgetStatus(row.spentVnd, row.limitVnd);

  const spentShortText = t("finance.budgets.spentOfLimit")
    .replace("{spent}", formatVndShort(row.spentVnd))
    .replace("{limit}", formatVndShort(row.limitVnd));
  const spentFullText = t("finance.budgets.spentOfLimit")
    .replace("{spent}", formatVnd(row.spentVnd))
    .replace("{limit}", formatVnd(row.limitVnd));

  const statusShortText = status.over
    ? t("finance.budgets.overBy").replace(
        "{amount}",
        formatVndShort(status.overBy),
      )
    : t("finance.budgets.remaining").replace(
        "{amount}",
        formatVndShort(status.remaining),
      );
  const statusFullText = status.over
    ? t("finance.budgets.overBy").replace("{amount}", formatVnd(status.overBy))
    : t("finance.budgets.remaining").replace(
        "{amount}",
        formatVnd(status.remaining),
      );

  const progressLabel = `${spentShortText} · ${statusShortText}`;
  const ariaLabel = `${row.name}: ${spentFullText} · ${statusFullText}`;

  return {
    ...status,
    spentShortText,
    spentFullText,
    statusShortText,
    statusFullText,
    progressLabel,
    ariaLabel,
  };
}

export type BillRecurrence = "weekly" | "monthly" | "yearly";

export type BillRow = {
  id: string;
  name: string;
  amountVnd: number;
  recurrence: BillRecurrence;
  nextDue: string;
  note: string | null;
  createdAt: Date;
};

/** Đếm số hóa đơn quá hạn hoặc đến hạn trong `days` ngày tới (mặc định 7 ngày, gồm cả `today`). */
export function countDueBills(
  bills: readonly Pick<BillRow, "nextDue">[],
  today: string,
  days = 7,
): number {
  const safeDays = Math.max(0, Math.floor(days));
  const limit = addDays(today, safeDays);
  let count = 0;
  for (const bill of bills) {
    if (bill.nextDue <= limit) count += 1;
  }
  return count;
}

export type SpendPeriod = "week" | "month";

export type SpendPoint = {
  date: string;
  label: string;
  dailyVnd: number;
  cumulativeVnd: number | null;
};

export type SpendSeries = {
  period: SpendPeriod;
  points: SpendPoint[];
  totalVnd: number;
  limitVnd: number | null;
  overLimit: boolean;
  hasExpense: boolean;
};

const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

/**
 * Dựng chuỗi tổng chi cộng dồn cho biểu đồ Tuần này / Tháng này so với hạn mức (AD-3, AD-4, AD-6):
 * - Tuần bắt đầu thứ Hai (kể cả ngày thuộc tháng trước); hạn mức tuần = hạn mức tháng ÷ số ngày tháng hiện tại × 7 (làm tròn đến đồng).
 * - Ngày chưa tới (`date > today`) có `cumulativeVnd: null` để không vẽ điểm.
 */
export function buildSpendSeries(
  dailyExpenses: readonly { date: string; totalVnd: number }[],
  today: string,
  period: SpendPeriod,
  monthlyBudgetVnd: number | null,
): SpendSeries {
  const byDate = new Map<string, number>();
  for (const row of dailyExpenses) {
    byDate.set(row.date, (byDate.get(row.date) ?? 0) + Math.trunc(row.totalVnd));
  }

  const month = today.slice(0, 7);
  const { from: monthFrom, to: monthTo } = monthRange(month);
  const daysInMonth = Number(monthTo.slice(8, 10));

  const dates: { date: string; label: string }[] = [];
  if (period === "week") {
    const weekStart = startOfWeek(today);
    for (let i = 0; i < 7; i += 1) {
      dates.push({ date: addDays(weekStart, i), label: WEEKDAY_LABELS[i] });
    }
  } else {
    for (let i = 0; i < daysInMonth; i += 1) {
      dates.push({ date: addDays(monthFrom, i), label: String(i + 1) });
    }
  }

  let running = 0;
  const points: SpendPoint[] = dates.map(({ date, label }) => {
    const dailyVnd = byDate.get(date) ?? 0;
    if (date > today) {
      return { date, label, dailyVnd: 0, cumulativeVnd: null };
    }
    running += dailyVnd;
    return { date, label, dailyVnd, cumulativeVnd: running };
  });

  let limitVnd: number | null = null;
  if (monthlyBudgetVnd !== null && monthlyBudgetVnd > 0) {
    limitVnd =
      period === "week"
        ? Math.round((monthlyBudgetVnd * 7) / daysInMonth)
        : Math.trunc(monthlyBudgetVnd);
  }

  return {
    period,
    points,
    totalVnd: running,
    limitVnd,
    overLimit: limitVnd !== null && running > limitVnd,
    hasExpense: running > 0,
  };
}

const MAX_BILL_DATE = "2100-12-31";
const MIN_BILL_DATE = "2000-01-01";
const MS_PER_DAY = 86_400_000;

function daysInUtcMonth(year: number, month1To12: number): number {
  return new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
}

function clampCalendarDate(value: string): string {
  if (value < MIN_BILL_DATE) return MIN_BILL_DATE;
  if (value > MAX_BILL_DATE) return MAX_BILL_DATE;
  return value;
}

/**
 * Tính hạn kỳ kế tiếp từ hạn `due` (`YYYY-MM-DD`) theo chu kỳ `recurrence` (`"weekly" | "monthly" | "yearly"`)
 * và tham số tùy chọn `anchorDay` (`1..31`, ngày gốc của chuỗi hằng tháng khi người dùng muốn giữ ngày 29–31 không bị trôi sau tháng ngắn) (Story 3.5, FR-22, AR8, AD-6):
 * - `"weekly"`: cộng 7 ngày dương lịch.
 * - `"monthly"`: sang tháng kế tiếp, dùng `anchorDay ?? day` kẹp vào số ngày cuối tháng đích (31/01 → 28/02 hoặc 29/02 năm nhuận; 31/03 → 30/04; 31/12 → 31/01 năm sau).
 * - `"yearly"`: sang năm kế tiếp cùng tháng, dùng `anchorDay ?? day` kẹp vào số ngày cuối tháng đích (29/02/2024 → 28/02/2025).
 * - Kết quả luôn kẹp trong `"2000-01-01".."2100-12-31"`.
 */
export function nextDueDate(
  due: string,
  recurrence: BillRecurrence,
  anchorDay?: number,
): string {
  if (recurrence === "weekly") {
    return clampCalendarDate(addDays(due, 7));
  }

  const [yStr, mStr, dStr] = due.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  const targetAnchor =
    typeof anchorDay === "number" &&
    Number.isInteger(anchorDay) &&
    anchorDay >= 1 &&
    anchorDay <= 31
      ? anchorDay
      : d;

  let nextY = y;
  let nextM = m;
  if (recurrence === "monthly") {
    if (m === 12) {
      nextY = y + 1;
      nextM = 1;
    } else {
      nextM = m + 1;
    }
  } else {
    nextY = y + 1;
  }

  const maxDay = daysInUtcMonth(nextY, nextM);
  const clampedDay = Math.min(targetAnchor, maxDay);
  const formatted = `${String(nextY).padStart(4, "0")}-${String(nextM).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
  return clampCalendarDate(formatted);
}

export type BillPaymentRow = {
  id: string;
  billId: string | null;
  billName: string;
  amountVnd: number;
  dueDate: string;
  paidAt: Date;
  transactionId: string | null;
  createdAt: Date;
};

/**
 * Kiểm tra thời điểm trả hóa đơn `paidAt` (`Date` hoặc chuỗi ngày `YYYY-MM-DD`) có nằm trong tháng `month` (`YYYY-MM`)
 * theo múi giờ người dùng (`tz`, mặc định `DEFAULT_TIMEZONE`) hay không (Story 3.6, FR-23, AD-4, AD-6).
 */
export function isPaidInMonth(
  paidAt: Date | string,
  month: string,
  tz: string = DEFAULT_TIMEZONE,
): boolean {
  const localDate =
    typeof paidAt === "string"
      ? /^\d{4}-\d{2}-\d{2}/.test(paidAt)
        ? paidAt.slice(0, 10)
        : toLocalDate(new Date(paidAt), tz)
      : toLocalDate(paidAt, tz);
  return localDate.slice(0, 7) === month;
}

/**
 * Chia danh sách Hóa đơn thành 3 nhóm `overdue` (`nextDue < today`), `upcoming` (`nextDue >= today`),
 * và `paid` (danh sách các lần trả trong tháng `payments`, sắp theo `paidAt` giảm dần);
 * hai nhóm `overdue` và `upcoming` sắp theo `nextDue` tăng dần rồi `name` tăng dần theo tiếng Việt (Story 3.5 + 3.6, FR-22, FR-23, AD-6).
 */
export function groupBills<
  T extends Pick<BillRow, "name" | "nextDue">,
  P extends Pick<BillPaymentRow, "paidAt"> = BillPaymentRow,
>(
  bills: readonly T[],
  today: string,
  payments: readonly P[] = [],
): {
  overdue: T[];
  upcoming: T[];
  paid: P[];
} {
  const sorted = [...bills].sort((a, b) => {
    if (a.nextDue !== b.nextDue) return a.nextDue.localeCompare(b.nextDue);
    return a.name.localeCompare(b.name, "vi-VN");
  });

  const overdue: T[] = [];
  const upcoming: T[] = [];

  for (const bill of sorted) {
    if (bill.nextDue < today) {
      overdue.push(bill);
    } else {
      upcoming.push(bill);
    }
  }

  const paid = [...payments].sort(
    (a, b) => b.paidAt.getTime() - a.paidAt.getTime(),
  );

  return {
    overdue,
    upcoming,
    paid,
  };
}

function diffDaysUtc(fromDate: string, toDate: string): number {
  const [y1, m1, d1] = fromDate.split("-").map(Number);
  const [y2, m2, d2] = toDate.split("-").map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / MS_PER_DAY);
}

/**
 * Ghép các chuỗi nhãn hiển thị và trợ năng cho một Hóa đơn định kỳ so với ngày `today` (`YYYY-MM-DD`) (Story 3.5, FR-22, AD-6, AD-8):
 * - `overdue`: `true` khi `bill.nextDue < today`
 * - `daysDelta`: số ngày tính từ `today` đến `bill.nextDue` (âm khi trễ, `0` khi hôm nay, dương khi sắp đến hạn)
 * - `statusLabel`: `"Trễ n ngày"`, `"Hôm nay"` hoặc `"Còn n ngày"`
 * - `recurrenceLabel`: `"Hằng tuần"` / `"Hằng tháng"` / `"Hằng năm"`
 * - `dueShort`: `"DD/MM"` (hoặc `"DD/MM/YYYY"` nếu khác năm với `today`)
 * - `subtitle`: `"Hằng tháng · hạn 27/11"`
 * - `amountText`: `formatVnd(bill.amountVnd)`
 * - `ariaLabel`: nhãn đầy đủ cho trình đọc màn hình.
 */
export function describeBill(
  bill: Pick<BillRow, "name" | "amountVnd" | "recurrence" | "nextDue">,
  today: string,
): {
  overdue: boolean;
  daysDelta: number;
  statusLabel: string;
  recurrenceLabel: string;
  dueShort: string;
  subtitle: string;
  amountText: string;
  ariaLabel: string;
} {
  const daysDelta = diffDaysUtc(today, bill.nextDue);
  const overdue = daysDelta < 0;

  let statusLabel: string;
  if (daysDelta < 0) {
    statusLabel = t("finance.bills.status.overdue").replace(
      "{days}",
      String(Math.abs(daysDelta)),
    );
  } else if (daysDelta === 0) {
    statusLabel = t("finance.bills.status.today");
  } else {
    statusLabel = t("finance.bills.status.upcoming").replace(
      "{days}",
      String(daysDelta),
    );
  }

  const recurrenceLabel =
    bill.recurrence === "weekly"
      ? t("finance.bills.recurrence.weekly")
      : bill.recurrence === "yearly"
        ? t("finance.bills.recurrence.yearly")
        : t("finance.bills.recurrence.monthly");

  const [dueY, dueM, dueD] = bill.nextDue.split("-");
  const [todayY] = today.split("-");
  const dueShort =
    dueY && todayY && dueY !== todayY
      ? `${dueD}/${dueM}/${dueY}`
      : `${dueD}/${dueM}`;

  const subtitle = t("finance.bills.dueSubtitle")
    .replace("{recurrence}", recurrenceLabel)
    .replace("{due}", dueShort);

  const amountText = formatVnd(bill.amountVnd);
  const ariaLabel = `${bill.name}: ${amountText} · ${subtitle} · ${statusLabel}`;

  return {
    overdue,
    daysDelta,
    statusLabel,
    recurrenceLabel,
    dueShort,
    subtitle,
    amountText,
    ariaLabel,
  };
}

/**
 * Ghép các chuỗi nhãn hiển thị và trợ năng cho một lần trả Hóa đơn (`BillPaymentRow`) trong nhóm Đã trả (Story 3.6, FR-23, AD-6, AD-8):
 * - `recordedExpense`: `payment.transactionId !== null`
 * - `modeLabel`: `"đã ghi chi"` hoặc `"bỏ qua ghi chi"`
 * - `paidDateShort` / `dueDateShort`: `"DD/MM"` (hoặc `"DD/MM/YYYY"` nếu khác năm với `today`)
 * - `subtitle`: `"Trả 25/11 · kỳ hạn 27/11 · đã ghi chi"`
 * - `amountText`: `formatVnd(payment.amountVnd)`
 * - `ariaLabel`: nhãn đầy đủ cho trình đọc màn hình.
 */
export function describeBillPayment(
  payment: Pick<
    BillPaymentRow,
    "billName" | "amountVnd" | "dueDate" | "paidAt" | "transactionId"
  >,
  today: string,
  tz: string = DEFAULT_TIMEZONE,
): {
  recordedExpense: boolean;
  modeLabel: string;
  paidLocalDate: string;
  paidDateShort: string;
  dueDateShort: string;
  subtitle: string;
  amountText: string;
  ariaLabel: string;
} {
  const paidLocalDate = toLocalDate(payment.paidAt, tz);
  const [todayY] = today.split("-");

  const [pY, pM, pD] = paidLocalDate.split("-");
  const paidDateShort =
    pY && todayY && pY !== todayY ? `${pD}/${pM}/${pY}` : `${pD}/${pM}`;

  const [dY, dM, dD] = payment.dueDate.split("-");
  const dueDateShort =
    dY && todayY && dY !== todayY ? `${dD}/${dM}/${dY}` : `${dD}/${dM}`;

  const recordedExpense = payment.transactionId !== null;
  const modeLabel = recordedExpense
    ? t("finance.bills.pay.recordedLabel")
    : t("finance.bills.pay.skippedLabel");

  const subtitle = t("finance.bills.pay.paidRowSubtitle")
    .replace("{paidDate}", paidDateShort)
    .replace("{dueDate}", dueDateShort)
    .replace("{mode}", modeLabel);

  const amountText = formatVnd(payment.amountVnd);
  const ariaLabel = `${payment.billName}: ${amountText} · ${subtitle}`;

  return {
    recordedExpense,
    modeLabel,
    paidLocalDate,
    paidDateShort,
    dueDateShort,
    subtitle,
    amountText,
    ariaLabel,
  };
}

export type SavingsGoalRow = {
  id: string;
  name: string;
  targetVnd: number;
  currentVnd: number;
  deadline: string | null;
  createdAt: Date;
};

/**
 * Tính trạng thái Mục tiêu tiết kiệm bằng số học nguyên `BigInt` (Story 3.7, FR-24, AD-3, AD-6):
 * - `achieved`: `current >= target` (khi `target <= 0`, `achieved = false`)
 * - `percent`: phần trăm nguyên `0..100` làm tròn xuống (`floor(current * 100 / target)`),
 *   chỉ bằng `100` khi đã đạt (`current >= target`); `99,9%` vẫn là `99`.
 * - `remaining`: số tiền còn thiếu để đạt đích (`target - current` khi `current < target`, ngược lại `0`).
 */
export function goalStatus(
  currentInput: number | bigint,
  targetInput: number | bigint,
): {
  percent: number;
  achieved: boolean;
  remaining: number;
} {
  const currentBig =
    typeof currentInput === "bigint"
      ? currentInput
      : Number.isFinite(currentInput)
        ? BigInt(Math.max(0, Math.trunc(currentInput)))
        : BigInt(0);
  const targetBig =
    typeof targetInput === "bigint"
      ? targetInput
      : Number.isFinite(targetInput)
        ? BigInt(Math.max(0, Math.trunc(targetInput)))
        : BigInt(0);

  const safeCurrent = currentBig < BigInt(0) ? BigInt(0) : currentBig;
  const safeTarget = targetBig < BigInt(0) ? BigInt(0) : targetBig;

  if (safeTarget === BigInt(0)) {
    return {
      percent: 0,
      achieved: false,
      remaining: 0,
    };
  }

  const achieved = safeCurrent >= safeTarget;
  if (achieved) {
    return {
      percent: 100,
      achieved: true,
      remaining: 0,
    };
  }

  const floorPct = Number((safeCurrent * BigInt(100)) / safeTarget);
  const percent = Math.max(0, Math.min(99, floorPct));
  const remaining = Number(safeTarget - safeCurrent);

  return {
    percent,
    achieved: false,
    remaining,
  };
}

/**
 * Chia danh sách Mục tiêu tiết kiệm thành 2 nhóm (Story 3.7, FR-24, AD-6):
 * - `active` (Đang thực hiện: `currentVnd < targetVnd`): mục có `deadline` đứng trước sắp theo `deadline` tăng dần (hạn gần nhất trước),
 *   mục không có `deadline` (`null`) đứng ở cuối, cùng hạn thì sắp theo `name` tiếng Việt tăng dần.
 * - `achieved` (Đã đạt: `currentVnd >= targetVnd`): sắp theo `name` tiếng Việt tăng dần.
 */
export function groupGoals<
  T extends Pick<
    SavingsGoalRow,
    "name" | "targetVnd" | "currentVnd" | "deadline"
  >,
>(
  goals: readonly T[],
  today?: string,
): {
  active: T[];
  achieved: T[];
} {
  void today;
  const active: T[] = [];
  const achieved: T[] = [];

  for (const goal of goals) {
    const status = goalStatus(goal.currentVnd, goal.targetVnd);
    if (status.achieved) {
      achieved.push(goal);
    } else {
      active.push(goal);
    }
  }

  active.sort((a, b) => {
    if (a.deadline !== null && b.deadline !== null) {
      if (a.deadline !== b.deadline) {
        return a.deadline.localeCompare(b.deadline);
      }
      return a.name.localeCompare(b.name, "vi-VN");
    }
    if (a.deadline !== null) return -1;
    if (b.deadline !== null) return 1;
    return a.name.localeCompare(b.name, "vi-VN");
  });

  achieved.sort((a, b) => a.name.localeCompare(b.name, "vi-VN"));

  return {
    active,
    achieved,
  };
}

/**
 * Ghép các chuỗi nhãn hiển thị và trợ năng cho một Mục tiêu tiết kiệm so với ngày `today` (`YYYY-MM-DD`) (Story 3.7, FR-24, UX-DR7, AD-6, AD-8):
 * - `percent`, `achieved`, `remaining` từ `goalStatus(goal.currentVnd, goal.targetVnd)`
 * - `savedShortText` / `savedFullText`: `"Đã tích 6,2tr / 20tr"` / `"Đã tích 6.200.000đ / 20.000.000đ"`
 * - `rightBadgeText`: `"Đã đạt mục tiêu"` khi `achieved = true`, ngược lại `"{percent}%"`
 * - `overdue`: `true` khi chưa đạt (`!achieved`), có `deadline` và `deadline < today` (mục đã đạt không bao giờ báo quá hạn)
 * - `daysDelta`: chênh ngày từ `today` đến `deadline` (hoặc `null` nếu không có `deadline`)
 * - `deadlineStatusText`: `"Còn n ngày"`, `"Hạn hôm nay"`, `"Quá hạn n ngày"` (hoặc `null` nếu không có `deadline` hoặc đã đạt)
 * - `deadlineShort`: `"DD/MM"` (hoặc `"DD/MM/YYYY"` nếu khác năm với `today`, hoặc `null` nếu không có `deadline`)
 * - `deadlineText`: `"Còn 36 ngày · hạn 31/12"` / `"Quá hạn 5 ngày · hạn 20/11"` / `"Hạn hôm nay · hạn 25/11"` (hoặc `null` khi không có hạn hoặc đã đạt)
 * - `ariaValueText`: nhãn đọc số tiền đầy đủ cho `aria-valuetext` của thanh tiến độ
 * - `ariaLabel`: nhãn đầy đủ cho cả mục tiêu.
 */
export function describeGoal(
  goal: Pick<SavingsGoalRow, "name" | "targetVnd" | "currentVnd" | "deadline">,
  today: string,
): {
  percent: number;
  achieved: boolean;
  remaining: number;
  overdue: boolean;
  daysDelta: number | null;
  savedShortText: string;
  savedFullText: string;
  rightBadgeText: string;
  deadlineShort: string | null;
  deadlineStatusText: string | null;
  deadlineText: string | null;
  ariaValueText: string;
  ariaLabel: string;
} {
  const status = goalStatus(goal.currentVnd, goal.targetVnd);

  const savedShortText = t("finance.savings.savedOfTarget")
    .replace("{saved}", formatVndShort(goal.currentVnd))
    .replace("{target}", formatVndShort(goal.targetVnd));
  const savedFullText = t("finance.savings.savedOfTarget")
    .replace("{saved}", formatVnd(goal.currentVnd))
    .replace("{target}", formatVnd(goal.targetVnd));

  const rightBadgeText = status.achieved
    ? t("finance.savings.status.achieved")
    : `${status.percent}%`;

  let daysDelta: number | null = null;
  let overdue = false;
  let deadlineShort: string | null = null;
  let deadlineStatusText: string | null = null;
  let deadlineText: string | null = null;

  if (goal.deadline) {
    daysDelta = diffDaysUtc(today, goal.deadline);
    const [dY, dM, dD] = goal.deadline.split("-");
    const [todayY] = today.split("-");
    deadlineShort =
      dY && todayY && dY !== todayY ? `${dD}/${dM}/${dY}` : `${dD}/${dM}`;

    if (!status.achieved) {
      overdue = daysDelta < 0;
      if (daysDelta < 0) {
        deadlineStatusText = t("finance.savings.status.overdue").replace(
          "{n}",
          String(Math.abs(daysDelta)),
        );
      } else if (daysDelta === 0) {
        deadlineStatusText = t("finance.savings.status.today");
      } else {
        deadlineStatusText = t("finance.savings.status.remaining").replace(
          "{n}",
          String(daysDelta),
        );
      }
      deadlineText = t("finance.savings.deadlineSubtitle")
        .replace("{status}", deadlineStatusText)
        .replace("{deadline}", deadlineShort);
    }
  }

  const ariaValueText = status.achieved
    ? `${savedFullText} · ${t("finance.savings.status.achieved")}`
    : `${savedFullText} (${status.percent}%)`;

  const ariaParts = [goal.name, ariaValueText];
  if (deadlineText) {
    ariaParts.push(deadlineText);
  }
  const ariaLabel = ariaParts.join(" · ");

  return {
    ...status,
    overdue,
    daysDelta,
    savedShortText,
    savedFullText,
    rightBadgeText,
    deadlineShort,
    deadlineStatusText,
    deadlineText,
    ariaValueText,
    ariaLabel,
  };
}

/**
 * Chuyển một Hóa đơn định kỳ (`BillRow`) thành một `CalendarItem` chuẩn chỉ đọc cho Lịch (Story 3.8, FR-11, AD-5, AD-6):
 * - Mỗi hóa đơn xuất hiện đúng 1 mục ở ngày hạn kế tiếp (`date = bill.nextDue`, `allDay = true`, `href = "/finance?tab=bills"`).
 * - Kèm `subtitle` (`"1.250.000đ · Hằng tháng · hạn hôm nay"` hoặc `"1.250.000đ · Hằng tháng · hạn 27/11"`)
 *   và `ariaLabel` (`"Hóa đơn Tiền điện, 1.250.000đ, hạn hôm nay"`).
 */
export function toCalendarItem(
  bill: Pick<BillRow, "id" | "name" | "amountVnd" | "recurrence" | "nextDue">,
  today?: string,
): CalendarItem {
  const refDate = today ?? bill.nextDue;
  const desc = describeBill(bill, refDate);
  const duePart =
    today && bill.nextDue === today
      ? t("calendar.bill.dueToday")
      : t("calendar.bill.dueDate").replace("{due}", desc.dueShort);
  const subtitle = `${desc.amountText} · ${desc.recurrenceLabel} · ${duePart}`;
  const ariaLabel = t("calendar.bill.ariaLabel")
    .replace("{name}", bill.name)
    .replace("{amount}", desc.amountText)
    .replace("{due}", duePart);

  return {
    source: "finance",
    sourceId: bill.id,
    title: bill.name,
    date: bill.nextDue,
    allDay: true,
    color: null,
    href: "/finance?tab=bills",
    subtitle,
    ariaLabel,
  };
}

export type BillTodoSourceInput =
  | {
      kind: "unpaid";
      bill: Pick<
        BillRow,
        "id" | "name" | "amountVnd" | "recurrence" | "nextDue"
      >;
    }
  | {
      kind: "paid";
      payment: Pick<
        BillPaymentRow,
        | "id"
        | "billId"
        | "billName"
        | "amountVnd"
        | "dueDate"
        | "paidAt"
        | "transactionId"
      >;
    };

/**
 * Chuyển một Hóa đơn chưa trả có `nextDue <= today` hoặc một lần trả Hóa đơn trong ngày `today`
 * thành một `TodoItem` chuẩn (`source: "finance"`, `href: "/finance?tab=bills"`) cho To-do hôm nay (Story 3.8, FR-16, AD-5, AD-6):
 * - Chưa trả (`kind: "unpaid"`): `done = false`, `tag = "Hóa đơn"` (hoặc `"Hóa đơn · Trễ n ngày"` khi `nextDue < today`),
 *   `overdue = nextDue < today`, `daysOverdue = max(0, today - nextDue)`, `subtitle = "1.250.000đ · hạn hôm nay"` hoặc `"350.000đ · hạn 20/11"`.
 * - Đã trả hôm nay (`kind: "paid"`): `done = true`, `tag = "Hóa đơn · Đã trả"`,
 *   `subtitle = "180.000đ · đã ghi chi"` hoặc `"180.000đ · bỏ qua ghi chi"`.
 */
export function toTodoItem(
  input:
    | Pick<BillRow, "id" | "name" | "amountVnd" | "recurrence" | "nextDue">
    | BillTodoSourceInput,
  today: string,
): TodoItem {
  const normalized: BillTodoSourceInput =
    "kind" in input ? input : { kind: "unpaid", bill: input };

  if (normalized.kind === "paid") {
    const { payment } = normalized;
    const amountText = formatVnd(payment.amountVnd);
    const modeLabel =
      payment.transactionId !== null
        ? t("finance.bills.pay.recordedLabel")
        : t("finance.bills.pay.skippedLabel");
    return {
      source: "finance",
      sourceId: payment.billId ?? payment.id,
      paymentId: payment.id,
      title: payment.billName,
      date: payment.dueDate,
      tag: `${t("todo.tags.bill")} · ${t("todo.bill.paidBadge")}`,
      done: true,
      href: "/finance?tab=bills",
      subtitle: `${amountText} · ${modeLabel}`,
      overdue: false,
      daysOverdue: 0,
      amountVnd: payment.amountVnd,
    };
  }

  const { bill } = normalized;
  const desc = describeBill(bill, today);
  const daysOverdue = desc.daysDelta < 0 ? Math.abs(desc.daysDelta) : 0;
  const overdue = daysOverdue > 0;
  const overdueText = overdue
    ? t("todo.bill.overdue").replace("{n}", String(daysOverdue))
    : null;
  const tag = overdueText
    ? `${t("todo.tags.bill")} · ${overdueText}`
    : t("todo.tags.bill");
  const dueText =
    bill.nextDue === today
      ? t("todo.bill.dueToday")
      : t("todo.bill.dueDate").replace("{due}", desc.dueShort);

  return {
    source: "finance",
    sourceId: bill.id,
    title: bill.name,
    date: bill.nextDue,
    tag,
    done: false,
    href: "/finance?tab=bills",
    subtitle: `${desc.amountText} · ${dueText}`,
    overdue,
    daysOverdue,
    amountVnd: bill.amountVnd,
    recurrence: bill.recurrence,
  };
}

/**
 * Sắp xếp danh sách Việc trên To-do hôm nay gồm Việc thường (`source === "todo"`) và Việc gộp (`source !== "todo"`) (Story 3.8, FR-16, AD-6):
 * - Việc thường (`source === "todo"`) luôn đứng trước và giữ nguyên thứ tự truyền vào (đã sắp theo `sortTodosManual`).
 * - Việc gộp (`source !== "todo"`, ví dụ `"finance"`) đứng sau:
 *   1) Mục chưa xong (`done === false`) đứng trước mục đã xong (`done === true`),
 *   2) Sắp theo `date` (hạn `next_due`) tăng dần (trễ nhất trước, rồi hạn hôm nay),
 *   3) Cùng ngày hạn thì sắp theo `title` tiếng Việt tăng dần.
 */
export function sortTodoItems<
  T extends Pick<TodoItem, "source" | "title" | "date" | "done">,
>(items: readonly T[]): T[] {
  const regular: T[] = [];
  const aggregated: T[] = [];

  for (const item of items) {
    if (item.source === "todo") {
      regular.push(item);
    } else {
      aggregated.push(item);
    }
  }

  aggregated.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.title.localeCompare(b.title, "vi-VN");
  });

  return [...regular, ...aggregated];
}
