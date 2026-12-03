import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { finAccounts, finCategories } from "@/db/schema";
import { DEFAULT_CATEGORIES } from "@/features/finance/logic";

const mockExecute = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    execute: (...args: unknown[]) => mockExecute(...args),
    transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

import { ensureFinanceDefaults } from "@/features/finance/queries";

function createFakeTx(opts: {
  existingWallets: Array<{ id: string }>;
  existingCategories: Array<{ id: string }>;
}) {
  const inserted: Array<{ table: unknown; values: unknown }> = [];
  const txExecute = vi.fn().mockResolvedValue([]);

  const tx = {
    execute: txExecute,
    select: () => ({
      from: (table: unknown) => ({
        where: () => ({
          limit: async () =>
            table === finAccounts
              ? opts.existingWallets
              : opts.existingCategories,
        }),
      }),
    }),
    insert: (table: unknown) => ({
      values: async (values: unknown) => {
        inserted.push({ table, values });
      },
    }),
  };

  return { tx, txExecute, inserted };
}

describe("ensureFinanceDefaults: đường nóng kiểm tồn tại trước khi mở giao dịch", () => {
  beforeEach(() => {
    mockExecute.mockReset();
    mockTransaction.mockReset();
  });

  it("user đã có Ví và Danh mục: chỉ chạy 1 truy vấn exists, không mở giao dịch", async () => {
    mockExecute.mockResolvedValueOnce([
      { has_wallet: true, has_category: true },
    ]);

    await ensureFinanceDefaults("user-existing");

    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("user đã ẩn hết Ví và Danh mục (bản ghi vẫn tồn tại trong DB): không lọc archived_at, không mở giao dịch và không gieo lại", async () => {
    mockExecute.mockResolvedValueOnce([
      { has_wallet: true, has_category: true },
    ]);

    await ensureFinanceDefaults("user-archived-all");

    expect(mockExecute).toHaveBeenCalledTimes(1);
    const query = new PgDialect().sqlToQuery(
      mockExecute.mock.calls[0]?.[0] as SQL,
    );
    expect(query.sql.toLowerCase()).not.toContain("archived_at");
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("user mới (chưa có Ví và Danh mục): mở giao dịch có khóa, gieo Ví Tiền mặt và 11 Danh mục", async () => {
    mockExecute.mockResolvedValueOnce([
      { has_wallet: false, has_category: false },
    ]);
    const { tx, txExecute, inserted } = createFakeTx({
      existingWallets: [],
      existingCategories: [],
    });
    mockTransaction.mockImplementationOnce(
      async (cb: (t: typeof tx) => Promise<void>) => cb(tx),
    );

    await ensureFinanceDefaults("user-new");

    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(txExecute).toHaveBeenCalledTimes(1);
    expect(inserted).toHaveLength(2);
    expect(inserted[0]).toMatchObject({
      table: finAccounts,
      values: {
        userId: "user-new",
        name: "Tiền mặt",
        kind: "cash",
      },
    });
    expect(inserted[1]?.table).toBe(finCategories);
    expect(Array.isArray(inserted[1]?.values)).toBe(true);
    expect((inserted[1]?.values as unknown[]).length).toBe(
      DEFAULT_CATEGORIES.length,
    );
  });

  it("user chỉ thiếu Danh mục (đã có Ví): mở giao dịch và chỉ gieo 11 Danh mục", async () => {
    mockExecute.mockResolvedValueOnce([
      { has_wallet: true, has_category: false },
    ]);
    const { tx, inserted } = createFakeTx({
      existingWallets: [{ id: "wallet-1" }],
      existingCategories: [],
    });
    mockTransaction.mockImplementationOnce(
      async (cb: (t: typeof tx) => Promise<void>) => cb(tx),
    );

    await ensureFinanceDefaults("user-missing-categories");

    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(inserted).toHaveLength(1);
    expect(inserted[0]?.table).toBe(finCategories);
  });
});
