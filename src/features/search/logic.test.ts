import { describe, expect, it, vi } from "vitest";

const hit = (id: string) => ({ source: "notes", sourceId: id, title: id, href: "/" });
const many = (n: number) => Array.from({ length: n }, (_, i) => hit(String(i)));

const mocks = vi.hoisted(() => ({
  notes: vi.fn(),
  todos: vi.fn(),
  events: vi.fn(),
  transactions: vi.fn(),
  recipes: vi.fn(),
}));

vi.mock("@/features/notes/queries", () => ({ searchNotes: mocks.notes }));
vi.mock("@/features/todo/queries", () => ({ searchTodos: mocks.todos }));
vi.mock("@/features/calendar/queries", () => ({ searchEvents: mocks.events }));
vi.mock("@/features/finance/queries", () => ({ searchTransactions: mocks.transactions }));
vi.mock("@/features/meals/queries", () => ({ searchRecipes: mocks.recipes }));

import { parseSearchView, searchHref } from "./logic";
import { searchAll } from "./queries";

describe("parseSearchView, searchHref", () => {
  it("chuẩn hóa từ khóa, bỏ nguồn lạ, cần ít nhất 2 ký tự", () => {
    expect(parseSearchView({ q: "  Phở   bò ", type: "meals" })).toEqual({
      q: "Phở bò",
      source: "meals",
      ready: true,
    });
    expect(parseSearchView({ q: "p", type: "x" })).toEqual({ q: "p", source: null, ready: false });
    expect(parseSearchView({}).ready).toBe(false);
    expect(parseSearchView({ q: "a".repeat(300) }).q).toHaveLength(100);
  });
  it("dựng địa chỉ", () => {
    expect(searchHref({ q: "", source: null })).toBe("/search");
    expect(searchHref({ q: "a b", source: "todo" })).toBe("/search?q=a+b&type=todo");
  });
});

describe("searchAll", () => {
  it("cắt 5 mục ở Tất cả, một nguồn lỗi không hỏng nguồn khác, bỏ nhóm rỗng", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.notes.mockResolvedValue(many(8));
    mocks.todos.mockResolvedValue([]);
    mocks.events.mockRejectedValue(new Error("hỏng"));
    mocks.transactions.mockResolvedValue(many(1));
    mocks.recipes.mockResolvedValue([]);
    const groups = await searchAll("u", parseSearchView({ q: "pho" }), "2026-12-06");
    expect(groups.map((g) => [g.source, g.hits.length, g.total, g.failed])).toEqual([
      ["notes", 5, 8, false],
      ["calendar", 0, 0, true],
      ["finance", 1, 1, false],
    ]);
  });
  it("chọn một nguồn thì chỉ gọi nguồn đó, tối đa 50; từ khóa ngắn không gọi gì", async () => {
    vi.clearAllMocks();
    mocks.notes.mockResolvedValue(many(60));
    const [group] = await searchAll("u", parseSearchView({ q: "pho", type: "notes" }), "2026-12-06");
    expect([group.hits.length, group.total]).toEqual([50, 60]);
    expect(mocks.todos).not.toHaveBeenCalled();
    vi.clearAllMocks();
    expect(await searchAll("u", parseSearchView({ q: "p" }), "2026-12-06")).toEqual([]);
    expect(mocks.notes).not.toHaveBeenCalled();
  });
});
