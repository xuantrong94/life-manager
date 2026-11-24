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

import { finAccounts, finCategories, users } from "@/db/schema";
import {
  createCategoryAction,
  createWalletAction,
  setCategoryArchivedAction,
  setWalletArchivedAction,
  updateCategoryAction,
  updateWalletAction,
} from "@/features/finance/actions";
import {
  ensureFinanceDefaults,
  listActiveCategories,
  listActiveWallets,
  listCategories,
  listWallets,
} from "@/features/finance/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

beforeEach(async () => {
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
