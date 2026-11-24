import { formatVnd, parseVnd } from "@/lib/money";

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
