import { describe, expect, it } from "vitest";
import {
  canArchiveWallet,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  categoryMatchesKind,
  DEFAULT_CATEGORIES,
  formatAmountInput,
  groupTransactionsByDate,
  isDuplicateName,
  normalizeFinanceName,
  pickDefaultWalletId,
  signedAmount,
} from "@/features/finance/logic";
import {
  archiveSchema,
  categorySchema,
  parseFinanceTab,
  transactionSchema,
  updateCategorySchema,
  updateTransactionSchema,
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
  it("parseFinanceTab đọc ?tab=wallets|categories|transactions và rơi về wallets khi vắng hoặc lạ", () => {
    expect(parseFinanceTab({})).toBe("wallets");
    expect(parseFinanceTab(null)).toBe("wallets");
    expect(parseFinanceTab({ tab: "wallets" })).toBe("wallets");
    expect(parseFinanceTab({ tab: "categories" })).toBe("categories");
    expect(parseFinanceTab({ tab: "transactions" })).toBe("transactions");
    expect(parseFinanceTab({ tab: "unknown" })).toBe("wallets");
    expect(
      parseFinanceTab(new URLSearchParams("tab=categories")),
    ).toBe("categories");
    expect(
      parseFinanceTab(new URLSearchParams("tab=transactions")),
    ).toBe("transactions");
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

describe("Story 3.2 (FR-18): formatAmountInput, signedAmount, groupTransactionsByDate, categoryMatchesKind, pickDefaultWalletId, transactionSchema", () => {
  it("formatAmountInput chèn dấu chấm phân cách nghìn khi gõ chữ số, hiểu chuỗi dán có hậu tố (45k, 17,6tr) và giữ '0' khi gõ 0", () => {
    expect(formatAmountInput("")).toBe("");
    expect(formatAmountInput("   ")).toBe("");
    expect(formatAmountInput("0")).toBe("0");
    expect(formatAmountInput("000")).toBe("0");
    expect(formatAmountInput("045000")).toBe("45.000");
    expect(formatAmountInput("1234567")).toBe("1.234.567");
    expect(formatAmountInput("1.234.567")).toBe("1.234.567");
    expect(formatAmountInput("45k")).toBe("45.000");
    expect(formatAmountInput("17,6tr")).toBe("17.600.000");
    expect(formatAmountInput("1,2 tỷ")).toBe("1.200.000.000");
  });

  it("signedAmount, categoryMatchesKind, pickDefaultWalletId và groupTransactionsByDate xử lý đúng các ca biên", () => {
    expect(signedAmount("expense", 45_000)).toBe("-45.000đ");
    expect(signedAmount("income", 17_600_000)).toBe("+17.600.000đ");

    expect(categoryMatchesKind("expense", "expense")).toBe(true);
    expect(categoryMatchesKind("income", "income")).toBe(true);
    expect(categoryMatchesKind("expense", "income")).toBe(false);
    expect(categoryMatchesKind("income", "expense")).toBe(false);

    const wallets = [
      { id: "w-archived", archivedAt: new Date("2026-11-20T00:00:00Z") },
      { id: "w-1", archivedAt: null },
      { id: "w-2", archivedAt: null },
    ];
    expect(pickDefaultWalletId(wallets, "w-2")).toBe("w-2");
    expect(pickDefaultWalletId(wallets, "w-archived")).toBe("w-1");
    expect(pickDefaultWalletId(wallets, null)).toBe("w-1");
    expect(pickDefaultWalletId([], "w-1")).toBe("");

    const grouped = groupTransactionsByDate([
      {
        id: "tx-old",
        date: "2026-11-23",
        createdAt: new Date("2026-11-23T08:00:00Z"),
      },
      {
        id: "tx-today-1",
        date: "2026-11-24",
        createdAt: new Date("2026-11-24T09:00:00Z"),
      },
      {
        id: "tx-today-2",
        date: "2026-11-24",
        createdAt: new Date("2026-11-24T12:00:00Z"),
      },
    ]);
    expect(grouped.map((g) => ({
      date: g.date,
      ids: g.items.map((x) => x.id),
    }))).toEqual([
      { date: "2026-11-24", ids: ["tx-today-2", "tx-today-1"] },
      { date: "2026-11-23", ids: ["tx-old"] },
    ]);
  });

  it("transactionSchema và updateTransactionSchema kiểm số tiền 1..10^13, UUID Ví/Danh mục, ngày 2000..2100 và ghi chú <= 200 ký tự", () => {
    const catId = "11111111-1111-4111-8111-111111111111";
    const accId = "22222222-2222-4222-8222-222222222222";

    const valid = transactionSchema.safeParse({
      kind: "expense",
      amountVnd: "1.234.567",
      categoryId: catId,
      accountId: accId,
      date: "2026-11-24",
      note: "  Bún bò  ",
    });
    expect(valid).toEqual({
      success: true,
      data: {
        kind: "expense",
        amountVnd: 1_234_567,
        categoryId: catId,
        accountId: accId,
        date: "2026-11-24",
        note: "Bún bò",
      },
    });

    // Số tiền = 0, trống, âm hoặc > 10^13 bị từ chối với finance.errors.amountRange
    for (const badAmount of ["", "0", "-45000", "10.000.000.000.001"]) {
      const res = transactionSchema.safeParse({
        kind: "expense",
        amountVnd: badAmount,
        categoryId: catId,
        accountId: accId,
        date: "2026-11-24",
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.issues[0]?.message).toBe(
          "finance.errors.amountRange",
        );
      }
    }

    // Chưa chọn Danh mục -> finance.errors.categoryRequired
    const noCat = transactionSchema.safeParse({
      kind: "expense",
      amountVnd: "45.000",
      categoryId: "",
      accountId: accId,
      date: "2026-11-24",
    });
    expect(noCat.success).toBe(false);
    if (!noCat.success) {
      expect(noCat.error.issues[0]?.message).toBe(
        "finance.errors.categoryRequired",
      );
    }

    // Ngày ngoài 2000..2100 hoặc ghi chú > 200 ký tự
    expect(
      transactionSchema.safeParse({
        kind: "expense",
        amountVnd: 45_000,
        categoryId: catId,
        accountId: accId,
        date: "1999-12-31",
      }).success,
    ).toBe(false);
    expect(
      transactionSchema.safeParse({
        kind: "expense",
        amountVnd: 45_000,
        categoryId: catId,
        accountId: accId,
        date: "2026-11-24",
        note: "N".repeat(201),
      }).success,
    ).toBe(false);

    expect(
      updateTransactionSchema.safeParse({
        id: "33333333-3333-4333-8333-333333333333",
        kind: "income",
        amountVnd: "17,6tr",
        categoryId: catId,
        accountId: accId,
        date: "2026-11-23",
        note: "",
      }),
    ).toEqual({
      success: true,
      data: {
        id: "33333333-3333-4333-8333-333333333333",
        kind: "income",
        amountVnd: 17_600_000,
        categoryId: catId,
        accountId: accId,
        date: "2026-11-23",
        note: null,
      },
    });
  });
});
