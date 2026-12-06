import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import {
  events,
  finAccounts,
  finCategories,
  finTransactions,
  mealRecipes,
  notes,
  todoCompletions,
  todos,
} from "@/db/schema";
import { searchEvents } from "@/features/calendar/queries";
import { getTransaction, searchTransactions } from "@/features/finance/queries";
import { searchRecipes } from "@/features/meals/queries";
import { searchNotes } from "@/features/notes/queries";
import { parseSearchView } from "@/features/search/logic";
import { searchAll } from "@/features/search/queries";
import { searchTodos } from "@/features/todo/queries";
import { db } from "@/lib/db";
import { toSearchKey } from "@/lib/search-key";
import { asUser, createUser, type TestUser } from "./harness";

const TODAY = "2026-12-06";
let A: TestUser;
let B: TestUser;
let txA: string;

/** Từ khóa riêng cho tệp này để công thức của tệp khác trong thư viện chung không lẫn vào. */
const WORD = "Phở xàoz";
const Q = "pho xaoz";

async function seed(user: TestUser, label: string) {
  await db.insert(notes).values([
    { userId: user.id, title: `Ghi ${WORD} ${label}`, contentMd: "" },
    { userId: user.id, title: `Khác ${label}`, contentMd: `quán ${WORD} ngon` },
    { userId: user.id, title: `${WORD} đã xóa`, deletedAt: new Date() },
  ]);
  const [daily] = await db
    .insert(todos)
    .values({ userId: user.id, title: `Ăn ${WORD} ${label}`, dueDate: "2026-01-01", repeat: "daily" })
    .returning({ id: todos.id });
  await db.insert(todoCompletions).values({ userId: user.id, todoId: daily.id, date: TODAY });
  await db.insert(todos).values([
    { userId: user.id, title: `Mua đồ ${label}`, tag: WORD, dueDate: "2026-12-08" },
    { userId: user.id, title: `${WORD} đã xóa`, dueDate: TODAY, deletedAt: new Date() },
  ]);
  await db.insert(events).values([
    { userId: user.id, title: `Hẹn ${label}`, note: `ăn ${WORD}`, startDate: "2026-01-12", endDate: "2026-01-12", allDay: true, repeat: "monthly" },
    { userId: user.id, title: `${WORD} đã xóa`, startDate: TODAY, endDate: TODAY, deletedAt: new Date() },
  ]);
  const [account] = await db
    .insert(finAccounts)
    .values({ userId: user.id, name: "Tiền mặt", kind: "cash" })
    .returning({ id: finAccounts.id });
  const [category] = await db
    .insert(finCategories)
    .values({ userId: user.id, name: "Ăn uống", kind: "expense", icon: "utensils", color: "orange" })
    .returning({ id: finCategories.id });
  const base = {
    userId: user.id,
    accountId: account.id,
    categoryId: category.id,
    kind: "expense",
    amountVnd: 45000,
    date: "2026-11-30",
  };
  const [tx] = await db
    .insert(finTransactions)
    .values({ ...base, note: `${WORD} sáng ${label}` })
    .returning({ id: finTransactions.id });
  await db.insert(finTransactions).values([
    { ...base, note: null },
    { ...base, note: `${WORD} đã xóa`, deletedAt: new Date() },
  ]);
  return tx.id;
}

function recipe(userId: string, name: string, deleted = false) {
  return {
    userId,
    name,
    searchName: toSearchKey(name),
    servings: 4,
    dishType: "soup",
    ingredients: [],
    steps: [],
    effort: "quick",
    keeps: "keeps",
    deletedAt: deleted ? new Date() : null,
  };
}

beforeEach(async () => {
  A = await createUser("search-a");
  B = await createUser("search-b");
  await db.delete(mealRecipes);
  txA = await seed(A, "của A");
  await seed(B, "của B");
  await db.insert(mealRecipes).values([
    recipe(B.id, `${WORD} bò`),
    recipe(A.id, `${WORD} đã ẩn`, true),
  ]);
});

describe("Tìm kiếm chung — cách ly người dùng và mục đã xóa (FR-41)", () => {
  it("ghi chú, việc, sự kiện, giao dịch chỉ của mình và bỏ mục đã xóa", async () => {
    asUser(A);
    const lists = [
      await searchNotes(Q),
      await searchTodos(A.id, Q, TODAY),
      await searchEvents(A.id, Q, TODAY),
      await searchTransactions(A.id, Q),
    ];
    expect(lists.map((x) => x.length)).toEqual([2, 2, 1, 1]);
    const text = JSON.stringify(lists);
    expect(text).not.toContain("của B");
    expect(text).not.toContain("đã xóa");
  });

  it("mục lặp trỏ tới lần gần nhất, việc đã tick đánh dấu xong và đứng sau", async () => {
    const found = await searchTodos(A.id, Q, TODAY);
    expect(found.map((x) => [x.date, x.done])).toEqual([
      ["2026-12-08", false],
      [TODAY, true],
    ]);
    expect(found[1].href).toBe(`/todo?date=${TODAY}&edit=${found[1].sourceId}`);
    const [event] = await searchEvents(A.id, Q, TODAY);
    expect(event.date).toBe("2026-12-12");
    expect(event.snippet).toContain(WORD);
  });

  it("giao dịch mang số tiền có dấu, địa chỉ đúng tháng; đọc theo id chỉ của mình", async () => {
    const [tx] = await searchTransactions(A.id, Q);
    expect(tx.amountVnd).toBe(-45000);
    expect(tx.href).toBe(`/finance?tab=transactions&month=2026-11&edit=${txA}`);
    expect((await getTransaction(A.id, txA))?.id).toBe(txA);
    expect(await getTransaction(B.id, txA)).toBeNull();
    expect(await getTransaction(A.id, "sai")).toBeNull();
  });

  it("công thức thuộc thư viện chung, bỏ công thức đã ẩn; ký tự đại diện không khớp bừa", async () => {
    expect((await searchRecipes(Q)).map((x) => x.title)).toEqual([`${WORD} bò`]);
    expect(await searchRecipes("%%")).toEqual([]);
  });

  it("searchAll gộp đủ năm nhóm theo thứ tự", async () => {
    asUser(A);
    const groups = await searchAll(A.id, parseSearchView({ q: Q }), TODAY);
    expect(groups.map((g) => g.source)).toEqual(["notes", "todo", "calendar", "finance", "meals"]);
    expect(groups.every((g) => !g.failed)).toBe(true);
  });
});
