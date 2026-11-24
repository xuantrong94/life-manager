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
