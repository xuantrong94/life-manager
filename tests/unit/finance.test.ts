import { describe, expect, it } from "vitest";
import {
  canArchiveWallet,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  DEFAULT_CATEGORIES,
  isDuplicateName,
  normalizeFinanceName,
} from "@/features/finance/logic";
import {
  archiveSchema,
  categorySchema,
  parseFinanceTab,
  updateCategorySchema,
  updateWalletSchema,
  walletSchema,
} from "@/features/finance/schema";

describe("src/features/finance/logic.ts — DEFAULT_CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS, normalizeFinanceName, isDuplicateName, canArchiveWallet (Story 3.1, FR-19)", () => {
  it("DEFAULT_CATEGORIES có đúng 8 Danh mục chi và 3 Danh mục thu với icon thuộc CATEGORY_ICONS và màu thuộc CATEGORY_COLORS", () => {
    expect(CATEGORY_ICONS).toHaveLength(12);
    expect(CATEGORY_COLORS).toEqual([
      "blue",
      "green",
      "purple",
      "pink",
      "orange",
      "yellow",
    ]);

    const expenses = DEFAULT_CATEGORIES.filter((c) => c.kind === "expense");
    const incomes = DEFAULT_CATEGORIES.filter((c) => c.kind === "income");

    expect(expenses.map((c) => c.name)).toEqual([
      "Ăn uống",
      "Đi lại",
      "Nhà ở",
      "Hóa đơn",
      "Mua sắm",
      "Sức khỏe",
      "Giải trí",
      "Khác",
    ]);
    expect(incomes.map((c) => c.name)).toEqual([
      "Lương",
      "Thưởng",
      "Thu nhập khác",
    ]);

    for (const cat of DEFAULT_CATEGORIES) {
      expect(CATEGORY_ICONS).toContain(cat.icon);
      expect(CATEGORY_COLORS).toContain(cat.color);
    }
  });

  it("normalizeFinanceName và isDuplicateName chuẩn hóa khoảng trắng thừa và so sánh không phân biệt hoa thường", () => {
    expect(normalizeFinanceName("   Ăn   uống   ")).toBe("Ăn uống");
    expect(normalizeFinanceName("Techcombank")).toBe("Techcombank");

    const items = [
      { id: "w-1", name: "Tiền mặt" },
      { id: "w-2", name: "Techcombank" },
    ];

    expect(isDuplicateName(items, "tiền   mặt")).toBe(true);
    expect(isDuplicateName(items, "  TECHCOMBANK ")).toBe(true);
    expect(isDuplicateName(items, "Vietcombank")).toBe(false);
    // Khi sửa chính mục đó (exceptId = "w-2") thì không báo trùng với chính nó
    expect(isDuplicateName(items, "techcombank", "w-2")).toBe(false);
    expect(isDuplicateName(items, "Tiền mặt", "w-2")).toBe(true);
  });

  it("canArchiveWallet chặn ẩn Ví đang hoạt động cuối cùng nhưng cho phép khi còn >= 2 Ví hoạt động", () => {
    const onlyOneActive = [
      { id: "w-1", archivedAt: null },
      { id: "w-2", archivedAt: new Date("2026-11-20T00:00:00Z") },
    ];
    expect(canArchiveWallet(onlyOneActive, "w-1")).toBe(false);
    expect(canArchiveWallet(onlyOneActive, "w-2")).toBe(true);

    const twoActive = [
      { id: "w-1", archivedAt: null },
      { id: "w-2", archivedAt: null },
    ];
    expect(canArchiveWallet(twoActive, "w-1")).toBe(true);
    expect(canArchiveWallet(twoActive, "w-2")).toBe(true);
  });
});

describe("src/features/finance/schema.ts — parseFinanceTab, walletSchema, categorySchema, archiveSchema (Story 3.1)", () => {
  it("parseFinanceTab đọc ?tab=wallets|categories và rơi về wallets khi vắng hoặc lạ", () => {
    expect(parseFinanceTab({})).toBe("wallets");
    expect(parseFinanceTab(null)).toBe("wallets");
    expect(parseFinanceTab({ tab: "wallets" })).toBe("wallets");
    expect(parseFinanceTab({ tab: "categories" })).toBe("categories");
    expect(parseFinanceTab({ tab: "unknown" })).toBe("wallets");
    expect(
      parseFinanceTab(new URLSearchParams("tab=categories")),
    ).toBe("categories");
  });

  it("walletSchema và updateWalletSchema chuẩn hóa tên 1..40 ký tự và kiểm loại ví cash|bank|other", () => {
    const valid = walletSchema.safeParse({
      name: "  Techcombank   Lương ",
      kind: "bank",
    });
    expect(valid).toEqual({
      success: true,
      data: {
        name: "Techcombank Lương",
        kind: "bank",
      },
    });

    expect(
      walletSchema.safeParse({ name: "   ", kind: "cash" }).success,
    ).toBe(false);
    expect(
      walletSchema.safeParse({ name: "A".repeat(41), kind: "cash" }).success,
    ).toBe(false);
    expect(
      walletSchema.safeParse({ name: "Ví", kind: "crypto" }).success,
    ).toBe(false);

    expect(
      updateWalletSchema.safeParse({
        id: "11111111-1111-4111-8111-111111111111",
        name: "Tiền mặt",
        kind: "cash",
      }).success,
    ).toBe(true);
  });

  it("categorySchema, updateCategorySchema và archiveSchema kiểm tên, loại expense|income, 12 icon và 6 màu token", () => {
    const validCat = categorySchema.safeParse({
      name: "  Cà   phê  ",
      kind: "expense",
      icon: "utensils",
      color: "orange",
    });
    expect(validCat).toEqual({
      success: true,
      data: {
        name: "Cà phê",
        kind: "expense",
        icon: "utensils",
        color: "orange",
      },
    });

    expect(
      categorySchema.safeParse({
        name: "Cà phê",
        kind: "invalid",
        icon: "utensils",
        color: "orange",
      }).success,
    ).toBe(false);
    expect(
      categorySchema.safeParse({
        name: "Cà phê",
        kind: "expense",
        icon: "unknown-icon",
        color: "orange",
      }).success,
    ).toBe(false);
    expect(
      categorySchema.safeParse({
        name: "Cà phê",
        kind: "expense",
        icon: "utensils",
        color: "#ff0000",
      }).success,
    ).toBe(false);

    // updateCategorySchema không cho phép đổi kind (chỉ nhận id, name, icon, color)
    const updatedCat = updateCategorySchema.safeParse({
      id: "11111111-1111-4111-8111-111111111111",
      name: "Ăn uống & Cà phê",
      kind: "income",
      icon: "utensils",
      color: "green",
    });
    expect(updatedCat).toEqual({
      success: true,
      data: {
        id: "11111111-1111-4111-8111-111111111111",
        name: "Ăn uống & Cà phê",
        icon: "utensils",
        color: "green",
      },
    });

    expect(
      archiveSchema.safeParse({
        id: "11111111-1111-4111-8111-111111111111",
        archived: true,
      }).success,
    ).toBe(true);
  });
});
