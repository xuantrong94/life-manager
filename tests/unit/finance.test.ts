import { describe, expect, it } from "vitest";
import {
  budgetStatus,
  buildFinanceHref,
  buildSpendSeries,
  canArchiveWallet,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  categoryMatchesKind,
  countDueBills,
  DEFAULT_CATEGORIES,
  describeBill,
  describeBillPayment,
  describeBudget,
  describeGoal,
  formatAmountInput,
  goalStatus,
  groupBills,
  groupGoals,
  groupTransactionsByDate,
  isDuplicateName,
  isPaidInMonth,
  monthRange,
  nextDueDate,
  normalizeFinanceName,
  percentOfTotal,
  pickDefaultWalletId,
  shiftFinanceMonth,
  signedAmount,
  sortTodoItems,
  toCalendarItem,
  toTodoItem,
} from "@/features/finance/logic";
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
  parseFinanceMonthView,
  parseFinanceTab,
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

describe("src/features/finance/schema.ts — parseFinanceTab, parseFinanceMonthView, walletSchema, categorySchema, archiveSchema (Story 3.1 + 3.3)", () => {
  it("parseFinanceTab đọc ?tab=overview|transactions|wallets|categories và mặc định là overview khi vắng hoặc lạ", () => {
    expect(parseFinanceTab({})).toBe("overview");
    expect(parseFinanceTab(null)).toBe("overview");
    expect(parseFinanceTab({ tab: "overview" })).toBe("overview");
    expect(parseFinanceTab({ tab: "wallets" })).toBe("wallets");
    expect(parseFinanceTab({ tab: "categories" })).toBe("categories");
    expect(parseFinanceTab({ tab: "transactions" })).toBe("transactions");
    expect(parseFinanceTab({ tab: "unknown" })).toBe("overview");
    expect(
      parseFinanceTab(new URLSearchParams("tab=categories")),
    ).toBe("categories");
    expect(
      parseFinanceTab(new URLSearchParams("tab=transactions")),
    ).toBe("transactions");
  });

  it("parseFinanceMonthView kẹp month trong 2000-01..2100-12, rơi về today.slice(0, 7) khi sai và nhận UUID category/wallet hợp lệ", () => {
    const catId = "11111111-1111-4111-8111-111111111111";
    const walId = "22222222-2222-4222-8222-222222222222";

    expect(parseFinanceMonthView({}, "2026-11-24")).toEqual({
      month: "2026-11",
      categoryId: null,
      walletId: null,
    });
    expect(
      parseFinanceMonthView(
        { month: "2026-02", category: catId, wallet: walId },
        "2026-11-24",
      ),
    ).toEqual({
      month: "2026-02",
      categoryId: catId,
      walletId: walId,
    });
    // Kẹp biên 2000-01 và 2100-12
    expect(
      parseFinanceMonthView({ month: "1999-12" }, "2026-11-24").month,
    ).toBe("2000-01");
    expect(
      parseFinanceMonthView({ month: "2101-01" }, "2026-11-24").month,
    ).toBe("2100-12");
    // Sai định dạng (2026-13, 2026-00, abc) -> rơi về today.slice(0, 7)
    expect(
      parseFinanceMonthView({ month: "2026-13" }, "2026-11-24").month,
    ).toBe("2026-11");
    expect(
      parseFinanceMonthView({ month: "2026-00" }, "2026-11-24").month,
    ).toBe("2026-11");
    expect(parseFinanceMonthView({ month: "abc" }, "2026-11-24").month).toBe(
      "2026-11",
    );
    // UUID sai rơi về null
    expect(
      parseFinanceMonthView(
        new URLSearchParams("month=2026-10&category=not-uuid&wallet=123"),
        "2026-11-24",
      ),
    ).toEqual({
      month: "2026-10",
      categoryId: null,
      walletId: null,
    });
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
        time: null,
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
        time: null,
        note: null,
      },
    });
  });
});

describe("Story 3.3 (FR-21): monthRange, shiftFinanceMonth, percentOfTotal, buildFinanceHref", () => {
  it("monthRange tính đúng ngày đầu và ngày cuối tháng cho tháng 28, 29 (năm nhuận), 30 và 31 ngày", () => {
    expect(monthRange("2026-02")).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    });
    expect(monthRange("2024-02")).toEqual({
      from: "2024-02-01",
      to: "2024-02-29",
    });
    expect(monthRange("2100-02")).toEqual({
      from: "2100-02-01",
      to: "2100-02-28",
    });
    expect(monthRange("2026-11")).toEqual({
      from: "2026-11-01",
      to: "2026-11-30",
    });
    expect(monthRange("2026-12")).toEqual({
      from: "2026-12-01",
      to: "2026-12-31",
    });
  });

  it("shiftFinanceMonth dịch tháng qua ranh giới năm và trả null ở biên 2000-01 / 2100-12", () => {
    expect(shiftFinanceMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftFinanceMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftFinanceMonth("2000-01", -1)).toBeNull();
    expect(shiftFinanceMonth("2000-01", 1)).toBe("2000-02");
    expect(shiftFinanceMonth("2100-12", 1)).toBeNull();
    expect(shiftFinanceMonth("2100-12", -1)).toBe("2100-11");
  });

  it("percentOfTotal tính phần trăm nguyên làm tròn chuẩn, trả 0 khi total <= 0 và kẹp 0..100", () => {
    expect(percentOfTotal(0, 0)).toBe(0);
    expect(percentOfTotal(100_000, 0)).toBe(0);
    expect(percentOfTotal(-50_000, 100_000)).toBe(0);
    expect(percentOfTotal(1, 3)).toBe(33);
    expect(percentOfTotal(2, 3)).toBe(67);
    expect(percentOfTotal(3_666_000, 6_210_000)).toBe(59);
    expect(percentOfTotal(500_000, 500_000)).toBe(100);
    expect(percentOfTotal(BigInt("5000000000000"), BigInt("10000000000000"))).toBe(
      50,
    );
  });

  it("buildFinanceHref giữ month, category, wallet trên overview/transactions và bỏ bộ lọc trên wallets/categories", () => {
    const catId = "11111111-1111-4111-8111-111111111111";
    const walId = "22222222-2222-4222-8222-222222222222";

    expect(
      buildFinanceHref("overview", {
        month: "2026-11",
        currentMonth: "2026-11",
      }),
    ).toBe("/finance");

    expect(
      buildFinanceHref("overview", {
        month: "2026-10",
        currentMonth: "2026-11",
        categoryId: catId,
        walletId: walId,
      }),
    ).toBe(`/finance?month=2026-10&category=${catId}&wallet=${walId}`);

    expect(
      buildFinanceHref("transactions", {
        month: "2026-10",
        currentMonth: "2026-11",
        categoryId: catId,
      }),
    ).toBe(`/finance?tab=transactions&month=2026-10&category=${catId}`);

    expect(
      buildFinanceHref("wallets", {
        month: "2026-10",
        categoryId: catId,
        walletId: walId,
      }),
    ).toBe("/finance?tab=wallets");

    expect(
      buildFinanceHref("categories", {
        month: "2026-10",
        categoryId: catId,
      }),
    ).toBe("/finance?tab=categories");

    // Tab budgets giữ month nhưng bỏ lọc category/wallet
    expect(
      buildFinanceHref("budgets", {
        month: "2026-10",
        currentMonth: "2026-11",
        categoryId: catId,
        walletId: walId,
      }),
    ).toBe("/finance?tab=budgets&month=2026-10");
  });
});

describe("Story 3.4 (FR-20): budgetStatus, describeBudget, parseFinanceTab(budgets), budgetSchema, removeBudgetSchema, copyBudgetsSchema", () => {
  it("budgetStatus xử lý đúng các ca biên: 0%, trong hạn mức, đúng bằng hạn mức (không vượt) và vượt 1 đồng", () => {
    // 0% (chưa chi)
    expect(budgetStatus(0, 2_000_000)).toEqual({
      percent: 0,
      over: false,
      overBy: 0,
      remaining: 2_000_000,
    });

    // Trong hạn mức (50%)
    expect(budgetStatus(1_500_000, 3_000_000)).toEqual({
      percent: 50,
      over: false,
      overBy: 0,
      remaining: 1_500_000,
    });

    // Đúng bằng hạn mức -> percent = 100, over = false, remaining = 0
    expect(budgetStatus(12_000_000, 12_000_000)).toEqual({
      percent: 100,
      over: false,
      overBy: 0,
      remaining: 0,
    });

    // Vượt đúng 1 đồng -> over = true, overBy = 1, remaining = 0, percent = 100
    expect(budgetStatus(5_000_001, 5_000_000)).toEqual({
      percent: 100,
      over: true,
      overBy: 1,
      remaining: 0,
    });

    // Vượt ở biên bigint lớn
    expect(budgetStatus(6_200_000, 5_000_000)).toEqual({
      percent: 100,
      over: true,
      overBy: 1_200_000,
      remaining: 0,
    });
  });

  it("describeBudget ghép đúng chuỗi rút gọn và chuỗi đầy đủ cho trình đọc màn hình ở cả trạng thái Còn lại và Vượt", () => {
    const within = describeBudget({
      name: "Tổng ngân sách",
      spentVnd: 21_700_000,
      limitVnd: 25_000_000,
    });
    expect(within.over).toBe(false);
    expect(within.spentShortText).toBe("Đã chi 21,7tr / 25tr");
    expect(within.spentFullText).toBe("Đã chi 21.700.000đ / 25.000.000đ");
    expect(within.statusShortText).toBe("Còn lại 3,3tr");
    expect(within.statusFullText).toBe("Còn lại 3.300.000đ");
    expect(within.ariaLabel).toBe(
      "Tổng ngân sách: Đã chi 21.700.000đ / 25.000.000đ · Còn lại 3.300.000đ",
    );

    const over = describeBudget({
      name: "Ăn uống",
      spentVnd: 6_200_000,
      limitVnd: 5_000_000,
    });
    expect(over.over).toBe(true);
    expect(over.spentShortText).toBe("Đã chi 6,2tr / 5tr");
    expect(over.statusShortText).toBe("Vượt 1,2tr");
    expect(over.statusFullText).toBe("Vượt 1.200.000đ");
    expect(over.ariaLabel).toBe(
      "Ăn uống: Đã chi 6.200.000đ / 5.000.000đ · Vượt 1.200.000đ",
    );
  });

  it("parseFinanceTab nhận tab=budgets và budgetSchema / removeBudgetSchema / copyBudgetsSchema kiểm tháng 2000-01..2100-12, categoryId null|uuid, hạn mức 1..10^13", () => {
    expect(parseFinanceTab({ tab: "budgets" })).toBe("budgets");
    expect(parseFinanceTab(new URLSearchParams("tab=budgets"))).toBe("budgets");

    const catId = "11111111-1111-4111-8111-111111111111";

    expect(
      budgetSchema.safeParse({
        month: "2026-11",
        categoryId: null,
        limitVnd: "25.000.000",
      }),
    ).toEqual({
      success: true,
      data: {
        month: "2026-11",
        categoryId: null,
        limitVnd: 25_000_000,
      },
    });

    expect(
      budgetSchema.safeParse({
        month: "2026-11",
        categoryId: catId,
        limitVnd: "5tr",
      }),
    ).toEqual({
      success: true,
      data: {
        month: "2026-11",
        categoryId: catId,
        limitVnd: 5_000_000,
      },
    });

    // Hạn mức 0, âm, rỗng hoặc > 10^13 bị từ chối
    for (const badLimit of ["", "0", -100, "10.000.000.000.001"]) {
      const res = budgetSchema.safeParse({
        month: "2026-11",
        categoryId: null,
        limitVnd: badLimit,
      });
      expect(res.success).toBe(false);
    }

    // Tháng ngoài khoảng hoặc sai định dạng bị từ chối
    expect(
      budgetSchema.safeParse({
        month: "1999-12",
        categoryId: null,
        limitVnd: 1_000_000,
      }).success,
    ).toBe(false);
    expect(
      budgetSchema.safeParse({
        month: "2026-13",
        categoryId: null,
        limitVnd: 1_000_000,
      }).success,
    ).toBe(false);

    expect(
      removeBudgetSchema.safeParse({
        month: "2026-11",
        categoryId: "",
      }),
    ).toEqual({
      success: true,
      data: {
        month: "2026-11",
        categoryId: null,
      },
    });

    expect(
      copyBudgetsSchema.safeParse({
        month: "2026-11",
      }),
    ).toEqual({
      success: true,
      data: {
        month: "2026-11",
      },
    });
  });
});

describe("Story 3.5 (FR-22): nextDueDate, groupBills, describeBill, parseFinanceTab(bills), billSchema, updateBillSchema, deleteBillSchema", () => {
  it("nextDueDate tính đúng kỳ kế tiếp cho chu kỳ weekly, monthly (tháng 28–31 ngày, năm nhuận, giữ anchorDay không trôi) và yearly (29/02 -> 28/02), kẹp 2100-12-31", () => {
    // 1. Weekly (+7 ngày)
    expect(nextDueDate("2026-11-25", "weekly")).toBe("2026-12-02");
    expect(nextDueDate("2100-12-28", "weekly")).toBe("2100-12-31");

    // 2. Monthly (kẹp ngày cuối tháng và giữ ngày gốc khi truyền anchorDay)
    expect(nextDueDate("2026-01-31", "monthly")).toBe("2026-02-28");
    expect(nextDueDate("2024-01-31", "monthly")).toBe("2024-02-29");
    expect(nextDueDate("2026-01-30", "monthly")).toBe("2026-02-28");
    expect(nextDueDate("2024-01-30", "monthly")).toBe("2024-02-29");
    expect(nextDueDate("2026-03-31", "monthly")).toBe("2026-04-30");
    expect(nextDueDate("2026-12-31", "monthly")).toBe("2027-01-31");
    // Giữ ngày gốc 31 sau khi đi qua tháng 2 ngắn (2026-02-28 với anchorDay = 31 -> 2026-03-31)
    expect(nextDueDate("2026-02-28", "monthly", 31)).toBe("2026-03-31");
    expect(nextDueDate("2100-01-31", "monthly")).toBe("2100-02-28");
    expect(nextDueDate("2100-12-15", "monthly")).toBe("2100-12-31");

    // 3. Yearly (29/02 năm nhuận -> 28/02 năm thường, kẹp 2100-12-31)
    expect(nextDueDate("2024-02-29", "yearly")).toBe("2025-02-28");
    expect(nextDueDate("2026-11-27", "yearly")).toBe("2027-11-27");
    expect(nextDueDate("2100-06-15", "yearly")).toBe("2100-12-31");
  });

  it("groupBills và describeBill phân loại đúng Quá hạn (< today), Sắp đến hạn (>= today), sắp theo hạn tăng rồi tên và tạo nhãn Trễ n ngày / Hôm nay / Còn n ngày", () => {
    const bills = [
      {
        id: "b-future",
        name: "Tiền điện",
        amountVnd: 1_250_000,
        recurrence: "monthly" as const,
        nextDue: "2026-11-27",
      },
      {
        id: "b-overdue-2",
        name: "Tiền nước",
        amountVnd: 120_000,
        recurrence: "monthly" as const,
        nextDue: "2026-11-24",
      },
      {
        id: "b-overdue-1",
        name: "Tiền internet",
        amountVnd: 350_000,
        recurrence: "monthly" as const,
        nextDue: "2026-11-20",
      },
      {
        id: "b-today",
        name: "Gym",
        amountVnd: 150_000,
        recurrence: "weekly" as const,
        nextDue: "2026-11-25",
      },
    ];

    const grouped = groupBills(bills, "2026-11-25");
    expect(grouped.overdue.map((b) => b.id)).toEqual([
      "b-overdue-1",
      "b-overdue-2",
    ]);
    expect(grouped.upcoming.map((b) => b.id)).toEqual([
      "b-today",
      "b-future",
    ]);
    expect(grouped.paid).toEqual([]);

    const descOverdue = describeBill(bills[2]!, "2026-11-25");
    expect(descOverdue).toMatchObject({
      overdue: true,
      daysDelta: -5,
      statusLabel: "Trễ 5 ngày",
      subtitle: "Hằng tháng · hạn 20/11",
      amountText: "350.000đ",
    });

    const descToday = describeBill(bills[3]!, "2026-11-25");
    expect(descToday).toMatchObject({
      overdue: false,
      daysDelta: 0,
      statusLabel: "Hôm nay",
      subtitle: "Hằng tuần · hạn 25/11",
      amountText: "150.000đ",
    });

    const descFuture = describeBill(bills[0]!, "2026-11-25");
    expect(descFuture).toMatchObject({
      overdue: false,
      daysDelta: 2,
      statusLabel: "Còn 2 ngày",
      subtitle: "Hằng tháng · hạn 27/11",
      amountText: "1.250.000đ",
    });
  });

  it("parseFinanceTab, buildFinanceHref(bills) và billSchema / updateBillSchema / deleteBillSchema kiểm đầy đủ tên 1..60, số tiền 1..10^13, chu kỳ weekly|monthly|yearly, hạn 2000..2100 và ghi chú <= 200", () => {
    expect(parseFinanceTab({ tab: "bills" })).toBe("bills");
    expect(
      buildFinanceHref("bills", {
        month: "2026-10",
        categoryId: "11111111-1111-4111-8111-111111111111",
      }),
    ).toBe("/finance?tab=bills");

    const valid = billSchema.safeParse({
      name: "  Tiền   điện  ",
      amountVnd: "1.250.000",
      recurrence: "monthly",
      nextDue: "2026-11-27",
      note: "  Mã KH: PE01  ",
    });
    expect(valid).toEqual({
      success: true,
      data: {
        name: "Tiền điện",
        amountVnd: 1_250_000,
        recurrence: "monthly",
        nextDue: "2026-11-27",
        note: "Mã KH: PE01",
      },
    });

    expect(
      billSchema.safeParse({
        name: "",
        amountVnd: 100_000,
        recurrence: "monthly",
        nextDue: "2026-11-27",
      }).success,
    ).toBe(false);
    expect(
      billSchema.safeParse({
        name: "A".repeat(61),
        amountVnd: 100_000,
        recurrence: "monthly",
        nextDue: "2026-11-27",
      }).success,
    ).toBe(false);
    expect(
      billSchema.safeParse({
        name: "Tiền điện",
        amountVnd: 0,
        recurrence: "monthly",
        nextDue: "2026-11-27",
      }).success,
    ).toBe(false);
    expect(
      billSchema.safeParse({
        name: "Tiền điện",
        amountVnd: 100_000,
        recurrence: "daily",
        nextDue: "2026-11-27",
      }).success,
    ).toBe(false);
    expect(
      billSchema.safeParse({
        name: "Tiền điện",
        amountVnd: 100_000,
        recurrence: "monthly",
        nextDue: "1999-12-31",
      }).success,
    ).toBe(false);

    const billId = "11111111-1111-4111-8111-111111111111";
    expect(
      updateBillSchema.safeParse({
        id: billId,
        name: "Tiền điện",
        amountVnd: "1,5tr",
        recurrence: "yearly",
        nextDue: "2027-11-27",
      }).success,
    ).toBe(true);
    expect(deleteBillSchema.safeParse({ id: billId }).success).toBe(true);
  });
});

describe("Story 3.6 (FR-23): isPaidInMonth, describeBillPayment, groupBills(payments), payBillSchema, undoBillPaymentSchema", () => {
  it("isPaidInMonth kiểm đúng ranh giới tháng theo múi giờ người dùng (Asia/Ho_Chi_Minh UTC+7)", () => {
    // 2026-10-31T17:00:00Z là 2026-11-01 00:00:00 giờ Việt Nam -> thuộc tháng 2026-11
    expect(
      isPaidInMonth(
        new Date("2026-10-31T17:00:00Z"),
        "2026-11",
        "Asia/Ho_Chi_Minh",
      ),
    ).toBe(true);
    expect(
      isPaidInMonth(
        new Date("2026-10-31T16:59:59Z"),
        "2026-11",
        "Asia/Ho_Chi_Minh",
      ),
    ).toBe(false);

    // 2026-11-30T16:59:59Z là 2026-11-30 23:59:59 giờ Việt Nam -> vẫn thuộc tháng 2026-11
    expect(
      isPaidInMonth(
        new Date("2026-11-30T16:59:59Z"),
        "2026-11",
        "Asia/Ho_Chi_Minh",
      ),
    ).toBe(true);
    expect(
      isPaidInMonth(
        new Date("2026-11-30T17:00:00Z"),
        "2026-11",
        "Asia/Ho_Chi_Minh",
      ),
    ).toBe(false);
  });

  it("describeBillPayment và groupBills(bills, today, payments) sắp nhóm Đã trả theo paidAt giảm dần và ghép nhãn đã ghi chi / bỏ qua ghi chi", () => {
    const p1 = {
      id: "pay-1",
      billId: "b-1",
      billName: "Bảo hiểm xe",
      amountVnd: 2_400_000,
      dueDate: "2026-11-10",
      paidAt: new Date("2026-11-10T08:00:00Z"),
      transactionId: null,
      createdAt: new Date("2026-11-10T08:00:00Z"),
    };
    const p2 = {
      id: "pay-2",
      billId: "b-2",
      billName: "Tiền nước",
      amountVnd: 180_000,
      dueDate: "2026-11-20",
      paidAt: new Date("2026-11-24T09:00:00Z"),
      transactionId: "tx-123",
      createdAt: new Date("2026-11-24T09:00:00Z"),
    };

    const grouped = groupBills([], "2026-11-25", [p1, p2]);
    expect(grouped.paid.map((p) => p.id)).toEqual(["pay-2", "pay-1"]);

    const descRecorded = describeBillPayment(
      p2,
      "2026-11-25",
      "Asia/Ho_Chi_Minh",
    );
    expect(descRecorded).toMatchObject({
      recordedExpense: true,
      modeLabel: "đã ghi chi",
      paidDateShort: "24/11",
      dueDateShort: "20/11",
      subtitle: "Trả 24/11 · kỳ hạn 20/11 · đã ghi chi",
      amountText: "180.000đ",
    });

    const descSkipped = describeBillPayment(
      p1,
      "2026-11-25",
      "Asia/Ho_Chi_Minh",
    );
    expect(descSkipped).toMatchObject({
      recordedExpense: false,
      modeLabel: "bỏ qua ghi chi",
      paidDateShort: "10/11",
      dueDateShort: "10/11",
      subtitle: "Trả 10/11 · kỳ hạn 10/11 · bỏ qua ghi chi",
      amountText: "2.400.000đ",
    });
  });

  it("payBillSchema và undoBillPaymentSchema kiểm cả 2 chế độ Ghi giao dịch (expense != null) và Bỏ qua (expense = null)", () => {
    const billId = "11111111-1111-4111-8111-111111111111";
    const catId = "22222222-2222-4222-8222-222222222222";
    const accId = "33333333-3333-4333-8333-333333333333";

    expect(
      payBillSchema.safeParse({
        billId,
        expense: null,
      }),
    ).toEqual({
      success: true,
      data: {
        billId,
        expense: null,
      },
    });

    expect(
      payBillSchema.safeParse({
        billId,
        expense: {
          amountVnd: "1.250.000",
          categoryId: catId,
          accountId: accId,
          date: "2026-11-25",
        },
      }),
    ).toEqual({
      success: true,
      data: {
        billId,
        expense: {
          amountVnd: 1_250_000,
          categoryId: catId,
          accountId: accId,
          date: "2026-11-25",
        },
      },
    });

    expect(
      payBillSchema.safeParse({
        billId,
        expense: {
          amountVnd: 0,
          categoryId: catId,
          accountId: accId,
          date: "2026-11-25",
        },
      }).success,
    ).toBe(false);

    expect(undoBillPaymentSchema.safeParse({ paymentId: billId }).success).toBe(
      true,
    );
    expect(
      undoBillPaymentSchema.safeParse({ paymentId: "not-uuid" }).success,
    ).toBe(false);
  });
});

describe("Story 3.7 (FR-24): goalStatus, groupGoals, describeGoal, buildFinanceHref(savings), parseFinanceTab(savings) và goalSchema / updateGoalSchema / contributeGoalSchema / deleteGoalSchema", () => {
  it("goalStatus tính phần trăm làm tròn xuống (99,9% vẫn là 99%, chỉ 100% khi current >= target), achieved và remaining bằng BigInt", () => {
    expect(goalStatus(0, 20_000_000)).toEqual({
      percent: 0,
      achieved: false,
      remaining: 20_000_000,
    });
    expect(goalStatus(6_200_000, 20_000_000)).toEqual({
      percent: 31,
      achieved: false,
      remaining: 13_800_000,
    });
    // 99,9% -> làm tròn xuống 99% (chưa đạt mục tiêu thì không hiện 100%)
    expect(goalStatus(9_999_999, 10_000_000)).toEqual({
      percent: 99,
      achieved: false,
      remaining: 1,
    });
    // Đúng đích -> 100%, achieved: true, remaining: 0
    expect(goalStatus(20_000_000, 20_000_000)).toEqual({
      percent: 100,
      achieved: true,
      remaining: 0,
    });
    // Vượt đích -> vẫn 100%, achieved: true, remaining: 0
    expect(goalStatus(25_000_000, 20_000_000)).toEqual({
      percent: 100,
      achieved: true,
      remaining: 0,
    });
    // Ca biên target = 0
    expect(goalStatus(1_000_000, 0)).toEqual({
      percent: 0,
      achieved: false,
      remaining: 0,
    });
  });

  it("groupGoals chia Đang thực hiện (hạn gần nhất trước, không hạn ở cuối, cùng hạn theo tên) và Đã đạt (theo tên)", () => {
    const gNoDeadline = {
      id: "g-no-dl",
      name: "Mua laptop",
      targetVnd: 25_000_000,
      currentVnd: 4_000_000,
      deadline: null,
      createdAt: new Date("2026-11-01T00:00:00Z"),
    };
    const gFarDeadline = {
      id: "g-far",
      name: "Quỹ khẩn cấp",
      targetVnd: 20_000_000,
      currentVnd: 6_200_000,
      deadline: "2026-12-31",
      createdAt: new Date("2026-11-01T00:00:00Z"),
    };
    const gOverdue = {
      id: "g-overdue",
      name: "Du lịch Đà Lạt",
      targetVnd: 8_000_000,
      currentVnd: 3_500_000,
      deadline: "2026-11-20",
      createdAt: new Date("2026-11-01T00:00:00Z"),
    };
    const gAchievedExact = {
      id: "g-done-2",
      name: "Quà sinh nhật",
      targetVnd: 2_000_000,
      currentVnd: 2_000_000,
      deadline: "2026-12-01",
      createdAt: new Date("2026-11-01T00:00:00Z"),
    };
    const gAchievedOver = {
      id: "g-done-1",
      name: "Mua xe đạp",
      targetVnd: 5_000_000,
      currentVnd: 5_200_000,
      deadline: "2026-10-01",
      createdAt: new Date("2026-11-01T00:00:00Z"),
    };

    const grouped = groupGoals(
      [gNoDeadline, gFarDeadline, gAchievedExact, gOverdue, gAchievedOver],
      "2026-11-25",
    );

    expect(grouped.active.map((g) => g.name)).toEqual([
      "Du lịch Đà Lạt",
      "Quỹ khẩn cấp",
      "Mua laptop",
    ]);
    expect(grouped.achieved.map((g) => g.name)).toEqual([
      "Mua xe đạp",
      "Quà sinh nhật",
    ]);
  });

  it("describeGoal ghép đúng nhãn Đã tích X / Y, Còn n ngày, Hạn hôm nay, Quá hạn n ngày và mục Đã đạt không báo quá hạn", () => {
    const today = "2026-11-25";

    const upcoming = describeGoal(
      {
        name: "Quỹ khẩn cấp",
        targetVnd: 20_000_000,
        currentVnd: 6_200_000,
        deadline: "2026-12-31",
      },
      today,
    );
    expect(upcoming).toMatchObject({
      percent: 31,
      achieved: false,
      overdue: false,
      daysDelta: 36,
      savedShortText: "Đã tích 6,2tr / 20tr",
      savedFullText: "Đã tích 6.200.000đ / 20.000.000đ",
      rightBadgeText: "31%",
      deadlineStatusText: "Còn 36 ngày",
      deadlineText: "Còn 36 ngày · hạn 31/12",
    });

    const dueToday = describeGoal(
      {
        name: "Đóng học phí",
        targetVnd: 10_000_000,
        currentVnd: 5_000_000,
        deadline: "2026-11-25",
      },
      today,
    );
    expect(dueToday).toMatchObject({
      overdue: false,
      daysDelta: 0,
      deadlineStatusText: "Hạn hôm nay",
      deadlineText: "Hạn hôm nay · hạn 25/11",
    });

    const overdue = describeGoal(
      {
        name: "Du lịch Đà Lạt",
        targetVnd: 8_000_000,
        currentVnd: 3_500_000,
        deadline: "2026-11-20",
      },
      today,
    );
    expect(overdue).toMatchObject({
      overdue: true,
      daysDelta: -5,
      deadlineStatusText: "Quá hạn 5 ngày",
      deadlineText: "Quá hạn 5 ngày · hạn 20/11",
    });

    const noDeadline = describeGoal(
      {
        name: "Mua laptop",
        targetVnd: 25_000_000,
        currentVnd: 4_000_000,
        deadline: null,
      },
      today,
    );
    expect(noDeadline).toMatchObject({
      overdue: false,
      daysDelta: null,
      deadlineText: null,
    });

    // Mục đã đạt dù có hạn trong quá khứ vẫn không báo quá hạn, hiện "Đã đạt mục tiêu"
    const achievedPastDeadline = describeGoal(
      {
        name: "Mua xe đạp",
        targetVnd: 5_000_000,
        currentVnd: 5_200_000,
        deadline: "2026-10-01",
      },
      today,
    );
    expect(achievedPastDeadline).toMatchObject({
      percent: 100,
      achieved: true,
      overdue: false,
      rightBadgeText: "Đã đạt mục tiêu",
      deadlineText: null,
    });
  });

  it("parseFinanceTab(savings), buildFinanceHref(savings) và goalSchema / updateGoalSchema / contributeGoalSchema / deleteGoalSchema kiểm đầy đủ biên", () => {
    expect(parseFinanceTab({ tab: "savings" })).toBe("savings");
    expect(
      buildFinanceHref("savings", {
        month: "2026-10",
        categoryId: "11111111-1111-4111-8111-111111111111",
      }),
    ).toBe("/finance?tab=savings");

    const valid = goalSchema.safeParse({
      name: "  Quỹ   khẩn cấp  ",
      targetVnd: "20.000.000",
      currentVnd: "6.200.000",
      deadline: "2026-12-31",
    });
    expect(valid).toEqual({
      success: true,
      data: {
        name: "Quỹ khẩn cấp",
        targetVnd: 20_000_000,
        currentVnd: 6_200_000,
        deadline: "2026-12-31",
      },
    });

    // currentVnd trống hoặc 0 và deadline trống đều hợp lệ
    expect(
      goalSchema.safeParse({
        name: "Mua laptop",
        targetVnd: "25tr",
        currentVnd: "",
        deadline: "",
      }),
    ).toEqual({
      success: true,
      data: {
        name: "Mua laptop",
        targetVnd: 25_000_000,
        currentVnd: 0,
        deadline: null,
      },
    });

    // Lỗi tên trống / > 60 ký tự, target <= 0, current < 0, deadline ngoài 2000..2100
    expect(
      goalSchema.safeParse({
        name: "   ",
        targetVnd: 1_000_000,
      }).success,
    ).toBe(false);
    expect(
      goalSchema.safeParse({
        name: "A".repeat(61),
        targetVnd: 1_000_000,
      }).success,
    ).toBe(false);
    expect(
      goalSchema.safeParse({
        name: "Mục tiêu",
        targetVnd: 0,
      }).success,
    ).toBe(false);
    expect(
      goalSchema.safeParse({
        name: "Mục tiêu",
        targetVnd: 1_000_000,
        currentVnd: -1,
      }).success,
    ).toBe(false);
    expect(
      goalSchema.safeParse({
        name: "Mục tiêu",
        targetVnd: 1_000_000,
        deadline: "1999-12-31",
      }).success,
    ).toBe(false);

    const goalId = "11111111-1111-4111-8111-111111111111";
    expect(
      updateGoalSchema.safeParse({
        id: goalId,
        name: "Quỹ khẩn cấp",
        targetVnd: "10tr",
        currentVnd: "10tr",
        deadline: null,
      }).success,
    ).toBe(true);

    expect(
      contributeGoalSchema.safeParse({
        id: goalId,
        amountVnd: "1.000.000",
      }),
    ).toEqual({
      success: true,
      data: {
        id: goalId,
        amountVnd: 1_000_000,
      },
    });
    expect(
      contributeGoalSchema.safeParse({
        id: goalId,
        amountVnd: 0,
      }).success,
    ).toBe(false);
    expect(
      contributeGoalSchema.safeParse({
        id: goalId,
        amountVnd: "",
      }).success,
    ).toBe(false);

    expect(deleteGoalSchema.safeParse({ id: goalId }).success).toBe(true);
  });
});

describe("Hóa đơn trên Lịch và To-do (Story 3.8)", () => {
  const TODAY = "2026-11-25";
  const bill = {
    id: "bill-1",
    name: "Tiền điện",
    amountVnd: 1_250_000,
    recurrence: "monthly" as const,
    nextDue: TODAY,
  };

  it("toCalendarItem trả mục chỉ đọc ở ngày hạn kế tiếp", () => {
    const item = toCalendarItem(bill, TODAY);
    expect(item).toMatchObject({
      source: "finance",
      sourceId: "bill-1",
      title: "Tiền điện",
      date: TODAY,
      allDay: true,
      href: "/finance?tab=bills",
    });
    expect(item.subtitle).toContain("hạn hôm nay");
    expect(item.ariaLabel).toContain("Hóa đơn Tiền điện");
  });

  it("toTodoItem phân biệt hạn hôm nay và trễ hạn", () => {
    expect(toTodoItem(bill, TODAY)).toMatchObject({
      done: false,
      overdue: false,
      daysOverdue: 0,
      tag: "Hóa đơn",
    });
    expect(toTodoItem({ ...bill, nextDue: "2026-11-20" }, TODAY)).toMatchObject(
      {
        done: false,
        overdue: true,
        daysOverdue: 5,
        tag: "Hóa đơn · Trễ 5 ngày",
      },
    );
  });

  it("toTodoItem cho lần trả trong ngày là mục đã xong", () => {
    const item = toTodoItem(
      {
        kind: "paid",
        payment: {
          id: "pay-1",
          billId: "bill-1",
          billName: "Tiền nước",
          amountVnd: 180_000,
          dueDate: "2026-11-24",
          paidAt: new Date("2026-11-25T02:00:00Z"),
          transactionId: null,
        },
      },
      TODAY,
    );
    expect(item).toMatchObject({
      done: true,
      paymentId: "pay-1",
      sourceId: "bill-1",
      tag: "Hóa đơn · Đã trả",
      overdue: false,
    });
  });

  it("sortTodoItems giữ thứ tự Việc thường, đưa Việc gộp ra sau theo trạng thái, hạn, tên", () => {
    const make = (
      source: "todo" | "finance",
      title: string,
      date: string,
      done = false,
    ) => ({ source, title, date, done });
    const sorted = sortTodoItems([
      make("finance", "Đã trả", "2026-11-01", true),
      make("todo", "Việc B", TODAY),
      make("finance", "Nước", TODAY),
      make("finance", "Điện", TODAY),
      make("finance", "Mạng", "2026-11-20"),
      make("todo", "Việc A", TODAY),
    ]);
    expect(sorted.map((i) => i.title)).toEqual([
      "Việc B",
      "Việc A",
      "Mạng",
      "Điện",
      "Nước",
      "Đã trả",
    ]);
  });

  it("countDueBills đếm hóa đơn quá hạn và đến hạn trong cửa sổ ngày (mặc định 7 ngày)", () => {
    const bills = [
      { nextDue: "2026-11-28" }, // quá hạn
      { nextDue: "2026-12-02" }, // hôm nay
      { nextDue: "2026-12-09" }, // đúng +7 ngày
      { nextDue: "2026-12-10" }, // +8 ngày (ngoài cửa sổ)
    ];
    expect(countDueBills([], "2026-12-02")).toBe(0);
    expect(countDueBills(bills, "2026-12-02")).toBe(3);
    expect(countDueBills(bills, "2026-12-02", 0)).toBe(2);
    expect(countDueBills(bills, "2026-12-02", 10)).toBe(4);
  });

  it("buildSpendSeries tính cộng dồn tuần vắt hai tháng, tháng 28–31 ngày, vượt hạn mức và không ngân sách", () => {
    // Tuần vắt từ tháng 11 sang tháng 12 (2026-12-02 là Thứ Tư; T2 = 2026-11-30)
    const week = buildSpendSeries(
      [
        { date: "2026-11-30", totalVnd: 500_000 },
        { date: "2026-12-01", totalVnd: 700_000 },
        { date: "2026-12-02", totalVnd: 600_000 },
        { date: "2026-12-03", totalVnd: 999_999 }, // ngày tương lai phải bỏ qua
      ],
      "2026-12-02",
      "week",
      10_000_000,
    );
    expect(week.points).toHaveLength(7);
    expect(week.points[0]).toMatchObject({
      date: "2026-11-30",
      label: "T2",
      cumulativeVnd: 500_000,
    });
    expect(week.points[2]).toMatchObject({
      date: "2026-12-02",
      label: "T4",
      cumulativeVnd: 1_800_000,
    });
    expect(week.points[3].cumulativeVnd).toBeNull();
    expect(week.totalVnd).toBe(1_800_000);
    // 10_000_000 * 7 / 31 = 2_258_064.516 -> 2_258_065
    expect(week.limitVnd).toBe(2_258_065);
    expect(week.overLimit).toBe(false);
    expect(week.hasExpense).toBe(true);

    // Tháng 2 năm thường (28 ngày) & năm nhuận (29 ngày)
    const feb28 = buildSpendSeries([], "2026-02-10", "month", 2_800_000);
    expect(feb28.points).toHaveLength(28);
    expect(feb28.hasExpense).toBe(false);
    const feb29Week = buildSpendSeries(
      [{ date: "2024-02-26", totalVnd: 1_000_000 }],
      "2024-02-29",
      "week",
      2_900_000,
    );
    expect(feb29Week.limitVnd).toBe(700_000);
    expect(feb29Week.overLimit).toBe(true);

    // Không đặt ngân sách
    const noBudget = buildSpendSeries(
      [{ date: "2026-12-02", totalVnd: 300_000 }],
      "2026-12-02",
      "month",
      null,
    );
    expect(noBudget.limitVnd).toBeNull();
    expect(noBudget.overLimit).toBe(false);
    expect(noBudget.points).toHaveLength(31);
  });

  it("groupTransactionsByDate xếp trong cùng ngày theo giờ giảm dần (không có giờ xếp cuối), rồi createdAt giảm dần", () => {
    const groups = groupTransactionsByDate([
      {
        id: "no-time-new",
        date: "2026-12-03",
        time: null,
        createdAt: new Date("2026-12-03T12:00:00Z"),
      },
      {
        id: "morning",
        date: "2026-12-03",
        time: "08:00",
        createdAt: new Date("2026-12-03T11:00:00Z"),
      },
      {
        id: "evening",
        date: "2026-12-03",
        time: "19:05",
        createdAt: new Date("2026-12-03T01:00:00Z"),
      },
      {
        id: "noon-older",
        date: "2026-12-03",
        time: "14:30",
        createdAt: new Date("2026-12-03T05:00:00Z"),
      },
      {
        id: "noon-newer",
        date: "2026-12-03",
        time: "14:30",
        createdAt: new Date("2026-12-03T06:00:00Z"),
      },
      {
        id: "no-time-old",
        date: "2026-12-03",
        time: null,
        createdAt: new Date("2026-12-03T02:00:00Z"),
      },
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].items.map((x) => x.id)).toEqual([
      "evening",
      "noon-newer",
      "noon-older",
      "morning",
      "no-time-new",
      "no-time-old",
    ]);
  });
});
