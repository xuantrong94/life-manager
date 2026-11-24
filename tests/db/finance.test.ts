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
  finCategories,
  finTransactions,
  users,
} from "@/db/schema";
import {
  createCategoryAction,
  createTransactionAction,
  createWalletAction,
  deleteTransactionAction,
  restoreTransactionAction,
  setCategoryArchivedAction,
  setWalletArchivedAction,
  updateCategoryAction,
  updateTransactionAction,
  updateWalletAction,
} from "@/features/finance/actions";
import {
  ensureFinanceDefaults,
  listActiveCategories,
  listActiveWallets,
  listCategories,
  listTransactions,
  listWallets,
} from "@/features/finance/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

beforeEach(async () => {
  await db.delete(finTransactions);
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
});
