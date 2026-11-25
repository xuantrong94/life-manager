import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import {
  finAccounts,
  finBudgets,
  finCategories,
  finTransactions,
  users,
} from "@/db/schema";
import {
  copyBudgetsFromPreviousMonthAction,
  createCategoryAction,
  createTransactionAction,
  createWalletAction,
  deleteTransactionAction,
  removeBudgetAction,
  restoreTransactionAction,
  setBudgetAction,
  setCategoryArchivedAction,
  setWalletArchivedAction,
  updateCategoryAction,
  updateTransactionAction,
  updateWalletAction,
} from "@/features/finance/actions";
import {
  ensureFinanceDefaults,
  getBudgetsForMonth,
  getExpenseByCategory,
  getMonthSummary,
  listActiveCategories,
  listActiveWallets,
  listCategories,
  listTransactions,
  listTransactionsInMonth,
  listWallets,
} from "@/features/finance/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

beforeEach(async () => {
  await db.delete(finTransactions);
  await db.delete(finBudgets);
  await db.delete(finCategories);
  await db.delete(finAccounts);
  A = await createUser("fin-a");
  B = await createUser("fin-b");
  asUser(A);
});

afterAll(async () => {
  asUser(null);
});

describe("ensureFinanceDefaults: gieo lười Ví Tiền mặt và 11 Danh mục mặc định (Story 3.1, FR-19)", () => {
  it("gọi song song hoặc gọi lặp nhiều lần vẫn chỉ tạo đúng 1 Ví Tiền mặt, 8 Danh mục chi và 3 Danh mục thu; ẩn hết không bị gieo lại", async () => {
    // Gọi song song 5 lần (kiểm pg_advisory_xact_lock)
    await Promise.all([
      ensureFinanceDefaults(A.id),
      ensureFinanceDefaults(A.id),
      ensureFinanceDefaults(A.id),
      ensureFinanceDefaults(A.id),
      ensureFinanceDefaults(A.id),
    ]);

    const wallets = await listWallets(A.id);
    expect(wallets).toHaveLength(1);
    expect(wallets[0]).toMatchObject({
      name: "Tiền mặt",
      kind: "cash",
      archivedAt: null,
    });

    const categories = await listCategories(A.id);
    expect(categories).toHaveLength(11);
    const expenses = categories.filter((c) => c.kind === "expense");
    const incomes = categories.filter((c) => c.kind === "income");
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

    // Ẩn toàn bộ 11 Danh mục của A rồi gọi lại ensureFinanceDefaults -> không bị gieo lại
    for (const cat of categories) {
      const res = await setCategoryArchivedAction({
        id: cat.id,
        archived: true,
      });
      expect(res.ok).toBe(true);
    }
    expect(await listActiveCategories(A.id)).toHaveLength(0);

    await ensureFinanceDefaults(A.id);
    expect(await listCategories(A.id)).toHaveLength(11);
    expect(await listActiveCategories(A.id)).toHaveLength(0);
  });
});

describe("Ví (fin_accounts): thêm, sửa, ẩn/hiện, không trùng tên, giới hạn 30 Ví, không ẩn Ví hoạt động cuối cùng (Story 3.1)", () => {
  it("thêm, sửa, ẩn/hiện Ví, loại Ví ẩn khỏi listActiveWallets và chặn ẩn Ví hoạt động cuối cùng", async () => {
    await ensureFinanceDefaults(A.id);
    const [cashWallet] = await listWallets(A.id);
    expect(cashWallet?.name).toBe("Tiền mặt");
    if (!cashWallet) return;

    // Không cho ẩn Ví hoạt động duy nhất ("Tiền mặt")
    expect(
      await setWalletArchivedAction({
        id: cashWallet.id,
        archived: true,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Cần giữ ít nhất một ví đang dùng" },
    });

    // Thêm Ví thứ 2 ("Techcombank")
    const created = await createWalletAction({
      name: "  Techcombank  ",
      kind: "bank",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const bankId = created.data.id;

    // Bây giờ có 2 Ví hoạt động -> ẩn được "Tiền mặt"
    const archiveCash = await setWalletArchivedAction({
      id: cashWallet.id,
      archived: true,
    });
    expect(archiveCash.ok).toBe(true);

    // listActiveWallets chỉ còn "Techcombank", còn listWallets vẫn có cả 2
    expect((await listActiveWallets(A.id)).map((w) => w.name)).toEqual([
      "Techcombank",
    ]);
    expect(await listWallets(A.id)).toHaveLength(2);

    // Lúc này "Techcombank" là Ví hoạt động cuối cùng -> không ẩn được
    expect(
      await setWalletArchivedAction({
        id: bankId,
        archived: true,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Cần giữ ít nhất một ví đang dùng" },
    });

    // Từ chối tạo Ví trùng tên với Ví đã ẩn ("tiền mặt") hoặc Ví đang dùng ("TECHCOMBANK")
    expect(
      await createWalletAction({ name: "tiền   mặt", kind: "other" }),
    ).toEqual({
      ok: false,
      error: { message: "Tên này đã có" },
    });
    expect(
      await updateWalletAction({
        id: bankId,
        name: "Tiền mặt",
        kind: "bank",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Tên này đã có" },
    });

    // Sửa tên và loại của "Techcombank"
    const updated = await updateWalletAction({
      id: bankId,
      name: "Techcombank Lương",
      kind: "other",
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data).toMatchObject({
        name: "Techcombank Lương",
        kind: "other",
      });
    }

    // Hiện lại "Tiền mặt" (idempotent)
    const restoreCash = await setWalletArchivedAction({
      id: cashWallet.id,
      archived: false,
    });
    expect(restoreCash.ok).toBe(true);
    expect((await listActiveWallets(A.id)).map((w) => w.name)).toEqual([
      "Tiền mặt",
      "Techcombank Lương",
    ]);
  });

  it("chặn vượt giới hạn 30 Ví trên một người dùng", async () => {
    for (let i = 1; i <= 30; i += 1) {
      const res = await createWalletAction({
        name: `Ví số ${i}`,
        kind: "cash",
      });
      expect(res.ok).toBe(true);
    }

    expect(
      await createWalletAction({ name: "Ví thứ 31", kind: "bank" }),
    ).toEqual({
      ok: false,
      error: { message: "Tối đa 30 ví" },
    });
  });
});

describe("Danh mục (fin_categories): thêm, sửa, ẩn/hiện, trùng tên theo loại, khóa loại thu/chi khi sửa (Story 3.1)", () => {
  it("thêm, sửa tên/icon/màu (không đổi loại thu/chi), ẩn khỏi listActiveCategories nhưng giữ trong listCategories, kiểm trùng tên trong cùng loại", async () => {
    const createdExp = await createCategoryAction({
      name: "Cà phê",
      kind: "expense",
      icon: "utensils",
      color: "orange",
    });
    expect(createdExp.ok).toBe(true);
    if (!createdExp.ok) return;
    const expId = createdExp.data.id;

    // Cùng tên "Cà phê" trong loại "expense" bị từ chối
    expect(
      await createCategoryAction({
        name: "  cà   phê ",
        kind: "expense",
        icon: "heart",
        color: "pink",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Tên này đã có" },
    });

    // Khác loại ("income") được phép trùng tên nếu cần
    const sameNameIncome = await createCategoryAction({
      name: "Cà phê",
      kind: "income",
      icon: "trending-up",
      color: "green",
    });
    expect(sameNameIncome.ok).toBe(true);

    // Sửa Danh mục chi (kể cả khi client cố gửi kind = "income", kind vẫn giữ "expense")
    const updated = await updateCategoryAction({
      id: expId,
      name: "Cà phê & Trà",
      kind: "income",
      icon: "sparkles",
      color: "purple",
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data).toMatchObject({
        name: "Cà phê & Trà",
        kind: "expense",
        icon: "sparkles",
        color: "purple",
      });
    }

    // Ẩn Danh mục -> không xuất hiện trong listActiveCategories nhưng còn trong listCategories
    const archived = await setCategoryArchivedAction({
      id: expId,
      archived: true,
    });
    expect(archived.ok).toBe(true);
    expect(
      (await listActiveCategories(A.id, "expense")).map((c) => c.id),
    ).not.toContain(expId);
    expect((await listCategories(A.id)).map((c) => c.id)).toContain(expId);

    // Tên của Danh mục đã ẩn vẫn không được tạo trùng trong cùng loại
    expect(
      await createCategoryAction({
        name: "cà phê & trà",
        kind: "expense",
        icon: "utensils",
        color: "orange",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Tên này đã có" },
    });

    // Hiện lại Danh mục
    const restored = await setCategoryArchivedAction({
      id: expId,
      archived: false,
    });
    expect(restored.ok).toBe(true);
    expect(
      (await listActiveCategories(A.id, "expense")).map((c) => c.id),
    ).toContain(expId);
  });
});

describe("cách ly giữa người dùng A và B cho Ví và Danh mục (AD-1)", () => {
  it("A không đọc, sửa hay ẩn/hiện được Ví hoặc Danh mục của B; xóa user cascade dữ liệu", async () => {
    asUser(B);
    await ensureFinanceDefaults(B.id);
    const bWallet = await createWalletAction({
      name: "Ví riêng của B",
      kind: "bank",
    });
    const bCat = await createCategoryAction({
      name: "Danh mục riêng của B",
      kind: "expense",
      icon: "wallet",
      color: "blue",
    });
    expect(bWallet.ok && bCat.ok).toBe(true);
    if (!bWallet.ok || !bCat.ok) return;

    asUser(A);
    expect(await listWallets(A.id)).toEqual([]);
    expect(await listCategories(A.id)).toEqual([]);

    // A cố sửa hoặc ẩn Ví của B -> trả Không tìm thấy mục này, giống hệt randomUUID()
    const editBWallet = await updateWalletAction({
      id: bWallet.data.id,
      name: "Bị A sửa",
      kind: "cash",
    });
    const editMissingWallet = await updateWalletAction({
      id: randomUUID(),
      name: "Bị A sửa",
      kind: "cash",
    });
    expect(editBWallet).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(editBWallet).toEqual(editMissingWallet);

    expect(
      await setWalletArchivedAction({
        id: bWallet.data.id,
        archived: true,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    // A cố sửa hoặc ẩn Danh mục của B -> trả Không tìm thấy mục này
    expect(
      await updateCategoryAction({
        id: bCat.data.id,
        name: "Bị A sửa",
        icon: "heart",
        color: "pink",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(
      await setCategoryArchivedAction({
        id: bCat.data.id,
        archived: true,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    // Chưa đăng nhập -> từ chối
    asUser(null);
    expect(
      await createWalletAction({ name: "Ví", kind: "cash" }),
    ).toEqual({
      ok: false,
      error: { message: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé." },
    });

    // Xóa B -> cascade xóa fin_accounts và fin_categories của B
    await db.delete(users).where(eq(users.id, B.id));
    expect(await db.select().from(finAccounts)).toHaveLength(0);
    expect(await db.select().from(finCategories)).toHaveLength(0);
  });
});

describe("Giao dịch (fin_transactions — Story 3.2, FR-18): tạo, sửa, xóa mềm, Hoàn tác, khớp loại, mục ẩn và cách ly A/B", () => {
  it("tạo Giao dịch chi và thu (lưu bigint nguyên tới 10^13), listTransactions trả theo ngày giảm dần rồi createdAt giảm dần, sửa, xóa mềm và Hoàn tác đúng id", async () => {
    await ensureFinanceDefaults(A.id);
    const wallets = await listActiveWallets(A.id);
    const expCats = await listActiveCategories(A.id, "expense");
    const incCats = await listActiveCategories(A.id, "income");
    const cash = wallets[0];
    const foodCat = expCats.find((c) => c.name === "Ăn uống") ?? expCats[0];
    const travelCat = expCats.find((c) => c.name === "Đi lại") ?? expCats[1];
    const salaryCat = incCats.find((c) => c.name === "Lương") ?? incCats[0];
    expect(cash && foodCat && travelCat && salaryCat).toBeTruthy();
    if (!cash || !foodCat || !travelCat || !salaryCat) return;

    // 1. Giao dịch ngày hôm qua (2026-11-23): Lương 17.600.000đ
    const txSalary = await createTransactionAction({
      kind: "income",
      amountVnd: "17.600.000",
      categoryId: salaryCat.id,
      accountId: cash.id,
      date: "2026-11-23",
      note: "Tháng 11",
    });
    expect(txSalary.ok).toBe(true);

    // 2. Hai giao dịch ngày hôm nay (2026-11-24): Bún bò 45.000đ và Grab 62.000đ
    const txFood = await createTransactionAction({
      kind: "expense",
      amountVnd: 45_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-11-24",
      note: "Bún bò",
    });
    await new Promise((r) => setTimeout(r, 10));
    const txGrab = await createTransactionAction({
      kind: "expense",
      amountVnd: "62k",
      categoryId: travelCat.id,
      accountId: cash.id,
      date: "2026-11-24",
      note: "Grab",
    });
    expect(txFood.ok && txGrab.ok).toBe(true);
    if (!txFood.ok || !txGrab.ok) return;

    const list = await listTransactions(A.id, 50);
    expect(
      list.map((t) => ({
        category: t.categoryName,
        amount: t.amountVnd,
        date: t.date,
        note: t.note,
      })),
    ).toEqual([
      {
        category: "Đi lại",
        amount: 62_000,
        date: "2026-11-24",
        note: "Grab",
      },
      {
        category: "Ăn uống",
        amount: 45_000,
        date: "2026-11-24",
        note: "Bún bò",
      },
      {
        category: "Lương",
        amount: 17_600_000,
        date: "2026-11-23",
        note: "Tháng 11",
      },
    ]);

    // Sửa Giao dịch Bún bò lên 55.000đ (hoặc biên bigint 10^13)
    const updated = await updateTransactionAction({
      id: txFood.data.id,
      kind: "expense",
      amountVnd: 10_000_000_000_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-11-24",
      note: "Bún bò đặc biệt",
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data.amountVnd).toBe(10_000_000_000_000);
      expect(updated.data.note).toBe("Bún bò đặc biệt");
    }

    // Xóa mềm Giao dịch -> biến mất khỏi listTransactions
    const del = await deleteTransactionAction(txFood.data.id);
    expect(del).toEqual({ ok: true, data: { id: txFood.data.id } });
    expect((await listTransactions(A.id)).map((t) => t.id)).not.toContain(
      txFood.data.id,
    );

    // Sửa Giao dịch đã xóa mềm bị từ chối
    expect(
      await updateTransactionAction({
        id: txFood.data.id,
        kind: "expense",
        amountVnd: 50_000,
        categoryId: foodCat.id,
        accountId: cash.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    // Hoàn tác -> khôi phục lại đúng id và thứ tự
    const restored = await restoreTransactionAction(txFood.data.id);
    expect(restored.ok).toBe(true);
    expect((await listTransactions(A.id)).map((t) => t.id)).toContain(
      txFood.data.id,
    );

    // Hoàn tác lần 2 khi đã active báo Không hoàn tác được
    expect(await restoreTransactionAction(txFood.data.id)).toEqual({
      ok: false,
      error: { message: "Không hoàn tác được" },
    });
  });

  it("từ chối Danh mục lệch loại thu/chi, không cho chọn mới Danh mục/Ví đã ẩn nhưng cho phép giữ mục đã ẩn khi sửa Giao dịch cũ", async () => {
    await ensureFinanceDefaults(A.id);
    const [cash] = await listActiveWallets(A.id);
    const [expCat] = await listActiveCategories(A.id, "expense");
    const [incCat] = await listActiveCategories(A.id, "income");
    const bankRes = await createWalletAction({
      name: "Techcombank",
      kind: "bank",
    });
    expect(cash && expCat && incCat && bankRes.ok).toBeTruthy();
    if (!cash || !expCat || !incCat || !bankRes.ok) return;
    const bank = bankRes.data;

    // 1. Tạo Giao dịch Chi nhưng truyền Danh mục Thu -> lỗi categoryKindMismatch
    expect(
      await createTransactionAction({
        kind: "expense",
        amountVnd: 45_000,
        categoryId: incCat.id,
        accountId: cash.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Danh mục không khớp loại thu/chi" },
    });

    // 2. Tạo một Giao dịch hợp lệ trên expCat và bank, sau đó ẩn cả expCat và bank
    const tx = await createTransactionAction({
      kind: "expense",
      amountVnd: 120_000,
      categoryId: expCat.id,
      accountId: bank.id,
      date: "2026-11-24",
      note: "Trước khi ẩn",
    });
    expect(tx.ok).toBe(true);
    if (!tx.ok) return;

    await setCategoryArchivedAction({ id: expCat.id, archived: true });
    await setWalletArchivedAction({ id: bank.id, archived: true });

    // 3. Tạo Giao dịch mới với Danh mục hoặc Ví đã ẩn -> bị từ chối
    expect(
      await createTransactionAction({
        kind: "expense",
        amountVnd: 30_000,
        categoryId: expCat.id,
        accountId: cash.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không thể chọn mới mục đã ẩn" },
    });

    const activeExpCats = await listActiveCategories(A.id, "expense");
    const secondExpCat = activeExpCats[0];
    if (!secondExpCat) return;

    expect(
      await createTransactionAction({
        kind: "expense",
        amountVnd: 30_000,
        categoryId: secondExpCat.id,
        accountId: bank.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không thể chọn mới mục đã ẩn" },
    });

    // 4. Sửa Giao dịch cũ `tx` nhưng GIỮ NGUYÊN expCat và bank đã ẩn -> thành công!
    const updatedKeepArchived = await updateTransactionAction({
      id: tx.data.id,
      kind: "expense",
      amountVnd: 150_000,
      categoryId: expCat.id,
      accountId: bank.id,
      date: "2026-11-24",
      note: "Sửa số tiền giữ mục đã ẩn",
    });
    expect(updatedKeepArchived.ok).toBe(true);

    // 5. Nhưng nếu một Giao dịch khác (đang dùng cash + secondExpCat) cố đổi sang expCat hoặc bank đã ẩn -> bị từ chối!
    const otherTx = await createTransactionAction({
      kind: "expense",
      amountVnd: 50_000,
      categoryId: secondExpCat.id,
      accountId: cash.id,
      date: "2026-11-24",
    });
    expect(otherTx.ok).toBe(true);
    if (!otherTx.ok) return;

    expect(
      await updateTransactionAction({
        id: otherTx.data.id,
        kind: "expense",
        amountVnd: 50_000,
        categoryId: expCat.id,
        accountId: cash.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không thể chọn mới mục đã ẩn" },
    });
  });

  it("cách ly giữa người dùng A và B cho Giao dịch: A không dùng được Ví/Danh mục của B và không đọc/sửa/xóa/khôi phục Giao dịch của B (AD-1)", async () => {
    asUser(B);
    await ensureFinanceDefaults(B.id);
    const [bWallet] = await listActiveWallets(B.id);
    const [bCat] = await listActiveCategories(B.id, "expense");
    expect(bWallet && bCat).toBeTruthy();
    if (!bWallet || !bCat) return;

    const bTx = await createTransactionAction({
      kind: "expense",
      amountVnd: 99_000,
      categoryId: bCat.id,
      accountId: bWallet.id,
      date: "2026-11-24",
      note: "Giao dịch của B",
    });
    expect(bTx.ok).toBe(true);
    if (!bTx.ok) return;

    asUser(A);
    await ensureFinanceDefaults(A.id);
    const [aWallet] = await listActiveWallets(A.id);
    const [aCat] = await listActiveCategories(A.id, "expense");
    if (!aWallet || !aCat) return;

    // A không thấy Giao dịch của B
    expect(await listTransactions(A.id)).toEqual([]);

    // A không tạo được Giao dịch gắn Ví của B hoặc Danh mục của B
    expect(
      await createTransactionAction({
        kind: "expense",
        amountVnd: 50_000,
        categoryId: aCat.id,
        accountId: bWallet.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(
      await createTransactionAction({
        kind: "expense",
        amountVnd: 50_000,
        categoryId: bCat.id,
        accountId: aWallet.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    // A không sửa hoặc xóa được Giao dịch của B
    expect(
      await updateTransactionAction({
        id: bTx.data.id,
        kind: "expense",
        amountVnd: 10_000,
        categoryId: aCat.id,
        accountId: aWallet.id,
        date: "2026-11-24",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(await deleteTransactionAction(bTx.data.id)).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    // B xóa mềm giao dịch của B, A thử khôi phục cũng bị từ chối
    asUser(B);
    await deleteTransactionAction(bTx.data.id);

    asUser(A);
    expect(await restoreTransactionAction(bTx.data.id)).toEqual({
      ok: false,
      error: { message: "Không hoàn tác được" },
    });
  });

  it("Story 3.3 (FR-21): getMonthSummary, getExpenseByCategory và listTransactionsInMonth tính đúng tổng thu/chi/còn lại âm/dương, phân rã danh mục chi, biên ngày tháng, loại giao dịch xóa mềm và lọc theo Ví/Danh mục (kể cả đã ẩn)", async () => {
    await ensureFinanceDefaults(A.id);
    const [cash] = await listActiveWallets(A.id);
    const bankRes = await createWalletAction({
      name: "Techcombank",
      kind: "bank",
    });
    const expCats = await listActiveCategories(A.id, "expense");
    const incCats = await listActiveCategories(A.id, "income");
    const foodCat = expCats.find((c) => c.name === "Ăn uống");
    const travelCat = expCats.find((c) => c.name === "Đi lại");
    const houseCat = expCats.find((c) => c.name === "Nhà ở");
    const salaryCat = incCats.find((c) => c.name === "Lương");
    expect(
      cash &&
        bankRes.ok &&
        foodCat &&
        travelCat &&
        houseCat &&
        salaryCat,
    ).toBeTruthy();
    if (
      !cash ||
      !bankRes.ok ||
      !foodCat ||
      !travelCat ||
      !houseCat ||
      !salaryCat
    ) {
      return;
    }
    const bank = bankRes.data;

    // 1. Giao dịch ngoài tháng 11/2026 (2026-10-31 và 2026-12-01) -> không tính vào 2026-11
    await createTransactionAction({
      kind: "expense",
      amountVnd: 500_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-10-31",
      note: "Cuối tháng 10",
    });
    await createTransactionAction({
      kind: "income",
      amountVnd: 9_000_000,
      categoryId: salaryCat.id,
      accountId: bank.id,
      date: "2026-12-01",
      note: "Đầu tháng 12",
    });

    // 2. Giao dịch ở biên tháng 11/2026 (2026-11-01 và 2026-11-30) + giữa tháng
    await createTransactionAction({
      kind: "income",
      amountVnd: 15_000_000,
      categoryId: salaryCat.id,
      accountId: bank.id,
      date: "2026-11-01",
      note: "Lương đầu tháng",
    });
    await createTransactionAction({
      kind: "expense",
      amountVnd: 3_000_000,
      categoryId: houseCat.id,
      accountId: bank.id,
      date: "2026-11-01",
      note: "Tiền nhà",
    });
    await createTransactionAction({
      kind: "expense",
      amountVnd: 1_500_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-11-15",
      note: "Đi chợ",
    });
    await createTransactionAction({
      kind: "expense",
      amountVnd: 500_000,
      categoryId: travelCat.id,
      accountId: cash.id,
      date: "2026-11-30",
      note: "Xăng xe cuối tháng",
    });

    // 3. Một giao dịch đã xóa mềm trong tháng 11 -> phải bị loại trừ khỏi cả tổng và danh sách
    const deletedTx = await createTransactionAction({
      kind: "expense",
      amountVnd: 999_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-11-20",
      note: "Sẽ xóa mềm",
    });
    expect(deletedTx.ok).toBe(true);
    if (deletedTx.ok) {
      await deleteTransactionAction(deletedTx.data.id);
    }

    // Tổng hợp tháng 2026-11: Thu 15.000.000, Chi 5.000.000 (3tr + 1,5tr + 500k), Còn lại +10.000.000, 4 giao dịch
    const summaryNov = await getMonthSummary(A.id, "2026-11");
    expect(summaryNov).toEqual({
      incomeVnd: 15_000_000,
      expenseVnd: 5_000_000,
      balanceVnd: 10_000_000,
      count: 4,
    });

    // Phân rã Chi theo danh mục tháng 2026-11: Nhà ở (3tr, 60%), Ăn uống (1,5tr, 30%), Đi lại (500k, 10%)
    const breakdownNov = await getExpenseByCategory(A.id, "2026-11");
    expect(
      breakdownNov.map((b) => ({
        name: b.name,
        totalVnd: b.totalVnd,
        percent: b.percent,
        archived: b.archived,
      })),
    ).toEqual([
      { name: "Nhà ở", totalVnd: 3_000_000, percent: 60, archived: false },
      { name: "Ăn uống", totalVnd: 1_500_000, percent: 30, archived: false },
      { name: "Đi lại", totalVnd: 500_000, percent: 10, archived: false },
    ]);

    // Ẩn Danh mục "Ăn uống" và Ví "Techcombank" -> vẫn lọc và thống kê được lịch sử tháng 11!
    await setCategoryArchivedAction({ id: foodCat.id, archived: true });
    await setWalletArchivedAction({ id: bank.id, archived: true });

    const filteredByArchivedFood = await getMonthSummary(A.id, "2026-11", {
      categoryId: foodCat.id,
    });
    expect(filteredByArchivedFood).toEqual({
      incomeVnd: 0,
      expenseVnd: 1_500_000,
      balanceVnd: -1_500_000, // Âm khi chỉ lọc danh mục chi!
      count: 1,
    });

    const filteredByArchivedBank = await getMonthSummary(A.id, "2026-11", {
      walletId: bank.id,
    });
    expect(filteredByArchivedBank).toEqual({
      incomeVnd: 15_000_000,
      expenseVnd: 3_000_000,
      balanceVnd: 12_000_000,
      count: 2,
    });

    const txInNovCash = await listTransactionsInMonth(A.id, "2026-11", {
      walletId: cash.id,
    });
    expect(txInNovCash.total).toBe(2);
    expect(txInNovCash.truncated).toBe(false);
    expect(txInNovCash.items.map((i) => i.note)).toEqual([
      "Xăng xe cuối tháng",
      "Đi chợ",
    ]);
  });

  it("Story 3.3 (FR-21, AD-1): tự bỏ lọc khi truyền categoryId/walletId của người dùng B và hỗ trợ giới hạn 500 dòng (truncated) trong khi tổng tháng vẫn chính xác trên toàn bộ dòng", async () => {
    asUser(B);
    await ensureFinanceDefaults(B.id);
    const [bWallet] = await listActiveWallets(B.id);
    const [bCat] = await listActiveCategories(B.id, "expense");
    expect(bWallet && bCat).toBeTruthy();
    if (!bWallet || !bCat) return;
    await createTransactionAction({
      kind: "expense",
      amountVnd: 888_000,
      categoryId: bCat.id,
      accountId: bWallet.id,
      date: "2026-11-10",
    });

    asUser(A);
    await ensureFinanceDefaults(A.id);
    const [aWallet] = await listActiveWallets(A.id);
    const [aCat] = await listActiveCategories(A.id, "expense");
    expect(aWallet && aCat).toBeTruthy();
    if (!aWallet || !aCat) return;

    // Gieo nhanh 505 giao dịch chi 1.000đ trong tháng 2026-11 cho A
    const baseMs = Date.now();
    await db.insert(finTransactions).values(
      Array.from({ length: 505 }, (_, idx) => ({
        userId: A.id,
        accountId: aWallet.id,
        categoryId: aCat.id,
        kind: "expense",
        amountVnd: 1_000,
        date: "2026-11-15",
        note: `TX-${idx + 1}`,
        createdAt: new Date(baseMs + idx),
        updatedAt: new Date(baseMs + idx),
      })),
    );

    // 1. Khi A truyền categoryId/walletId của B -> bộ lọc lạ bị bỏ qua (trả dữ liệu của A, tuyệt đối không rò rỉ 888.000đ của B)
    const summaryWithForeignFilter = await getMonthSummary(A.id, "2026-11", {
      categoryId: bCat.id,
      walletId: bWallet.id,
    });
    expect(summaryWithForeignFilter).toEqual({
      incomeVnd: 0,
      expenseVnd: 505_000,
      balanceVnd: -505_000,
      count: 505,
    });

    // 2. listTransactionsInMonth cắt đúng 500 dòng mới nhất và bật cờ truncated = true, total = 505
    const listRes = await listTransactionsInMonth(A.id, "2026-11");
    expect(listRes.items).toHaveLength(500);
    expect(listRes.total).toBe(505);
    expect(listRes.truncated).toBe(true);
    expect(listRes.items[0]?.note).toBe("TX-505");
  });
});

describe("Ngân sách tháng (fin_budgets — Story 3.4, FR-20): đặt/upsert Tổng và Danh mục, đã chi trên mọi Ví, bỏ, Sao chép từ tháng trước và cách ly A/B", () => {
  it("đặt và upsert không tạo trùng (kể cả Tổng category_id = null), tính đã chi từ mọi Ví (bỏ giao dịch thu, xóa mềm và tháng khác), bỏ hạn mức trả previousLimitVnd", async () => {
    await ensureFinanceDefaults(A.id);
    const [cash] = await listActiveWallets(A.id);
    const bankRes = await createWalletAction({
      name: "Techcombank",
      kind: "bank",
    });
    const expCats = await listActiveCategories(A.id, "expense");
    const incCats = await listActiveCategories(A.id, "income");
    const foodCat = expCats.find((c) => c.name === "Ăn uống");
    const houseCat = expCats.find((c) => c.name === "Nhà ở");
    const travelCat = expCats.find((c) => c.name === "Đi lại");
    const salaryCat = incCats.find((c) => c.name === "Lương");
    expect(
      cash &&
        bankRes.ok &&
        foodCat &&
        houseCat &&
        travelCat &&
        salaryCat,
    ).toBeTruthy();
    if (
      !cash ||
      !bankRes.ok ||
      !foodCat ||
      !houseCat ||
      !travelCat ||
      !salaryCat
    ) {
      return;
    }
    const bank = bankRes.data;

    // 1. Đặt hạn mức Tổng 2 lần (upsert idempotent, không tạo trùng dòng category_id = null)
    const total1 = await setBudgetAction({
      month: "2026-11",
      categoryId: null,
      limitVnd: 20_000_000,
    });
    const total2 = await setBudgetAction({
      month: "2026-11",
      categoryId: null,
      limitVnd: 25_000_000,
    });
    expect(total1.ok && total2.ok).toBe(true);
    if (total1.ok && total2.ok) {
      expect(total2.data.id).toBe(total1.data.id);
      expect(total2.data.limitVnd).toBe(25_000_000);
    }

    // 2. Đặt hạn mức cho Nhà ở (12tr), Ăn uống (4tr -> rồi cập nhật lên 5tr), Đi lại (2tr, chưa chi)
    await setBudgetAction({
      month: "2026-11",
      categoryId: houseCat.id,
      limitVnd: 12_000_000,
    });
    await setBudgetAction({
      month: "2026-11",
      categoryId: foodCat.id,
      limitVnd: 4_000_000,
    });
    await setBudgetAction({
      month: "2026-11",
      categoryId: foodCat.id,
      limitVnd: 5_000_000,
    });
    await setBudgetAction({
      month: "2026-11",
      categoryId: travelCat.id,
      limitVnd: 2_000_000,
    });

    // 3. Tạo giao dịch trên cả 2 Ví (Tiền mặt + Techcombank), giao dịch thu, giao dịch tháng khác và giao dịch xóa mềm
    await createTransactionAction({
      kind: "expense",
      amountVnd: 12_000_000,
      categoryId: houseCat.id,
      accountId: bank.id,
      date: "2026-11-01",
      note: "Tiền thuê nhà",
    });
    await createTransactionAction({
      kind: "expense",
      amountVnd: 4_000_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-11-10",
      note: "Đi chợ",
    });
    await createTransactionAction({
      kind: "expense",
      amountVnd: 2_200_000,
      categoryId: foodCat.id,
      accountId: bank.id,
      date: "2026-11-20",
      note: "Liên hoan",
    });
    // Giao dịch thu -> không được tính vào spentVnd
    await createTransactionAction({
      kind: "income",
      amountVnd: 30_000_000,
      categoryId: salaryCat.id,
      accountId: bank.id,
      date: "2026-11-05",
    });
    // Giao dịch tháng 10 -> không tính vào tháng 11
    await createTransactionAction({
      kind: "expense",
      amountVnd: 900_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-10-31",
    });
    // Giao dịch xóa mềm -> không tính vào spentVnd
    const delTx = await createTransactionAction({
      kind: "expense",
      amountVnd: 800_000,
      categoryId: foodCat.id,
      accountId: cash.id,
      date: "2026-11-15",
    });
    if (delTx.ok) {
      await deleteTransactionAction(delTx.data.id);
    }

    const res = await getBudgetsForMonth(A.id, "2026-11");
    expect(res.total).toMatchObject({
      categoryId: null,
      name: "Tổng ngân sách",
      limitVnd: 25_000_000,
      spentVnd: 18_200_000, // 12tr + 4tr + 2,2tr trên cả 2 Ví
    });
    expect(
      res.categories.map((c) => ({
        name: c.name,
        limitVnd: c.limitVnd,
        spentVnd: c.spentVnd,
      })),
    ).toEqual([
      { name: "Nhà ở", limitVnd: 12_000_000, spentVnd: 12_000_000 },
      { name: "Ăn uống", limitVnd: 5_000_000, spentVnd: 6_200_000 },
      { name: "Đi lại", limitVnd: 2_000_000, spentVnd: 0 },
    ]);

    // 4. Bỏ hạn mức Đi lại -> trả về previousLimitVnd = 2.000.000 để Hoàn tác
    const removed = await removeBudgetAction({
      month: "2026-11",
      categoryId: travelCat.id,
    });
    expect(removed).toEqual({
      ok: true,
      data: {
        month: "2026-11",
        categoryId: travelCat.id,
        previousLimitVnd: 2_000_000,
      },
    });
    const afterRemove = await getBudgetsForMonth(A.id, "2026-11");
    expect(afterRemove.categories.map((c) => c.name)).toEqual([
      "Nhà ở",
      "Ăn uống",
    ]);
  });

  it("từ chối Danh mục thu và Danh mục đã ẩn khi đặt mới, nhưng hạn mức đã có của Danh mục sau đó bị ẩn vẫn hiện, sửa và bỏ được", async () => {
    await ensureFinanceDefaults(A.id);
    const expCats = await listActiveCategories(A.id, "expense");
    const incCats = await listActiveCategories(A.id, "income");
    const foodCat = expCats[0];
    const travelCat = expCats[1];
    const salaryCat = incCats[0];
    expect(foodCat && travelCat && salaryCat).toBeTruthy();
    if (!foodCat || !travelCat || !salaryCat) return;

    // 1. Đặt hạn mức cho Danh mục thu -> lỗi
    expect(
      await setBudgetAction({
        month: "2026-11",
        categoryId: salaryCat.id,
        limitVnd: 10_000_000,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Chỉ đặt ngân sách cho danh mục chi" },
    });

    // 2. Ẩn Danh mục Đi lại trước khi đặt hạn mức -> đặt mới bị từ chối
    await setCategoryArchivedAction({ id: travelCat.id, archived: true });
    expect(
      await setBudgetAction({
        month: "2026-11",
        categoryId: travelCat.id,
        limitVnd: 1_500_000,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không thể chọn mới mục đã ẩn" },
    });

    // 3. Đặt hạn mức cho Ăn uống khi đang hoạt động, sau đó ẩn Ăn uống -> vẫn hiện (archived = true), vẫn sửa và bỏ được!
    await setBudgetAction({
      month: "2026-11",
      categoryId: foodCat.id,
      limitVnd: 3_000_000,
    });
    await setCategoryArchivedAction({ id: foodCat.id, archived: true });

    const view1 = await getBudgetsForMonth(A.id, "2026-11");
    expect(view1.categories).toHaveLength(1);
    expect(view1.categories[0]).toMatchObject({
      categoryId: foodCat.id,
      archived: true,
      limitVnd: 3_000_000,
    });

    const updatedArchived = await setBudgetAction({
      month: "2026-11",
      categoryId: foodCat.id,
      limitVnd: 4_500_000,
    });
    expect(updatedArchived.ok).toBe(true);

    const removedArchived = await removeBudgetAction({
      month: "2026-11",
      categoryId: foodCat.id,
    });
    expect(removedArchived).toEqual({
      ok: true,
      data: {
        month: "2026-11",
        categoryId: foodCat.id,
        previousLimitVnd: 4_500_000,
      },
    });
  });

  it("copyBudgetsFromPreviousMonthAction chỉ chèn các dòng còn thiếu, không ghi đè hạn mức đã đặt, idempotent khi gọi nhiều lần và báo lỗi khi tháng trước trống", async () => {
    await ensureFinanceDefaults(A.id);
    const expCats = await listActiveCategories(A.id, "expense");
    const foodCat = expCats[0];
    const houseCat = expCats[1];
    expect(foodCat && houseCat).toBeTruthy();
    if (!foodCat || !houseCat) return;

    // 1. Khi tháng 2026-10 trống -> sao chép sang 2026-11 báo lỗi
    expect(
      await copyBudgetsFromPreviousMonthAction({ month: "2026-11" }),
    ).toEqual({
      ok: false,
      error: { message: "Tháng trước chưa đặt ngân sách" },
    });

    // 2. Đặt hạn mức ở tháng 2026-10: Tổng (20tr), Ăn uống (4tr), Nhà ở (10tr)
    await setBudgetAction({
      month: "2026-10",
      categoryId: null,
      limitVnd: 20_000_000,
    });
    await setBudgetAction({
      month: "2026-10",
      categoryId: foodCat.id,
      limitVnd: 4_000_000,
    });
    await setBudgetAction({
      month: "2026-10",
      categoryId: houseCat.id,
      limitVnd: 10_000_000,
    });

    // Ở tháng 2026-11 đã đặt trước Ăn uống = 5.500.000đ
    await setBudgetAction({
      month: "2026-11",
      categoryId: foodCat.id,
      limitVnd: 5_500_000,
    });

    const beforeCopy = await getBudgetsForMonth(A.id, "2026-11");
    expect(beforeCopy.previousHasBudgets).toBe(true);

    // 3. Sao chép từ 2026-10 sang 2026-11 -> chỉ thêm Tổng (20tr) và Nhà ở (10tr), KHÔNG ghi đè Ăn uống (5,5tr)!
    const copy1 = await copyBudgetsFromPreviousMonthAction({
      month: "2026-11",
    });
    expect(copy1).toEqual({ ok: true, data: { copiedCount: 2 } });

    const afterCopy1 = await getBudgetsForMonth(A.id, "2026-11");
    expect(afterCopy1.previousHasBudgets).toBe(false);
    expect(afterCopy1.total?.limitVnd).toBe(20_000_000);
    expect(
      afterCopy1.categories.map((c) => ({
        id: c.categoryId,
        limitVnd: c.limitVnd,
      })),
    ).toEqual(
      expect.arrayContaining([
        { id: foodCat.id, limitVnd: 5_500_000 },
        { id: houseCat.id, limitVnd: 10_000_000 },
      ]),
    );

    // 4. Gọi sao chép lần 2 -> idempotent, copiedCount = 0
    const copy2 = await copyBudgetsFromPreviousMonthAction({
      month: "2026-11",
    });
    expect(copy2).toEqual({ ok: true, data: { copiedCount: 0 } });
  });

  it("cách ly giữa người dùng A và B cho Ngân sách tháng (AD-1): A không thấy, không sửa, không bỏ, không sao chép hạn mức của B và không dùng được Danh mục của B", async () => {
    asUser(B);
    await ensureFinanceDefaults(B.id);
    const [bCat] = await listActiveCategories(B.id, "expense");
    expect(bCat).toBeTruthy();
    if (!bCat) return;

    await setBudgetAction({
      month: "2026-10",
      categoryId: null,
      limitVnd: 30_000_000,
    });
    await setBudgetAction({
      month: "2026-11",
      categoryId: null,
      limitVnd: 30_000_000,
    });
    await setBudgetAction({
      month: "2026-11",
      categoryId: bCat.id,
      limitVnd: 8_000_000,
    });

    asUser(A);
    await ensureFinanceDefaults(A.id);

    // 1. A không thấy hạn mức của B
    const aBudgets = await getBudgetsForMonth(A.id, "2026-11");
    expect(aBudgets).toEqual({
      total: null,
      categories: [],
      previousHasBudgets: false,
    });

    // 2. A không đặt được hạn mức gắn Danh mục của B
    expect(
      await setBudgetAction({
        month: "2026-11",
        categoryId: bCat.id,
        limitVnd: 2_000_000,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    // 3. A không bỏ được hạn mức Tổng hoặc Danh mục của B
    expect(
      await removeBudgetAction({
        month: "2026-11",
        categoryId: null,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(
      await removeBudgetAction({
        month: "2026-11",
        categoryId: bCat.id,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    // 4. A sao chép từ tháng 2026-10 không lấy hạn mức của B
    expect(
      await copyBudgetsFromPreviousMonthAction({ month: "2026-11" }),
    ).toEqual({
      ok: false,
      error: { message: "Tháng trước chưa đặt ngân sách" },
    });
  });
});
