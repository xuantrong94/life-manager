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

export const CATEGORY_COLORS = [
  "blue",
  "green",
  "purple",
  "pink",
  "orange",
  "yellow",
] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];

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
 * Nhóm danh sách Giao dịch theo từng ngày (`YYYY-MM-DD`) giảm dần, trong cùng một ngày xếp theo `createdAt` giảm dần (Story 3.2, AD-6).
 */
export function groupTransactionsByDate<
  T extends Pick<TransactionRecord, "date" | "createdAt">,
>(items: readonly T[]): { date: string; items: T[] }[] {
  const sorted = [...items].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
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
export function shiftFinanceMonth(
  month: string,
  dir: -1 | 1,
): string | null {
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
 * Tạo đường dẫn `/finance` cho tab `tab` kèm bộ lọc `month`, `category`, `wallet` (Story 3.3 + 3.4, FR-20, FR-21, AD-6):
 * - Giữ `month` trên 3 tab theo tháng (`"overview"`, `"transactions"`, `"budgets"`).
 * - Chỉ giữ `category`, `wallet` trên hai tab `"overview"` và `"transactions"` (tab `"budgets"` tính trên mọi Ví, không dùng lọc).
 * - Khi `tab === "overview"`, bỏ tham số `tab` để URL gọn (`/finance` hoặc `/finance?month=...`).
 * - Khi `currentMonth` được truyền và `month === currentMonth`, bỏ tham số `month` để URL gọn.
 */
export function buildFinanceHref(
  tab: "overview" | "transactions" | "budgets" | "wallets" | "categories",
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
