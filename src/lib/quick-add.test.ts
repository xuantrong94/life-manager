import { describe, expect, it } from "vitest";
import { QUICK_ADD_ITEMS, resolveQuickAddDate } from "./quick-add";

const TODAY = "2026-12-05";

describe("resolveQuickAddDate", () => {
  it("lấy ngày đang xem ở Lịch và To-do", () => {
    expect(resolveQuickAddDate("/calendar", "?date=2026-11-20", TODAY)).toBe(
      "2026-11-20",
    );
    expect(resolveQuickAddDate("/todo", "?date=2027-01-02", TODAY)).toBe(
      "2027-01-02",
    );
  });

  it("To-do đang lọc, ngày hỏng hoặc không có thì lấy hôm nay", () => {
    expect(
      resolveQuickAddDate("/todo", "?date=2026-11-20&filter=overdue", TODAY),
    ).toBe(TODAY);
    expect(resolveQuickAddDate("/calendar", "?date=2026-13-40", TODAY)).toBe(
      TODAY,
    );
    expect(resolveQuickAddDate("/todo", "", TODAY)).toBe(TODAY);
  });

  it("trang khác luôn lấy hôm nay, kể cả khi có ?date", () => {
    for (const path of ["/", "/finance", "/habits", "/notes", "/meals/plan"]) {
      expect(resolveQuickAddDate(path, "?date=2026-11-20", TODAY)).toBe(TODAY);
    }
  });

  it("menu giữ đúng năm mục", () => {
    expect(QUICK_ADD_ITEMS.map((item) => item.key)).toEqual([
      "todo",
      "event",
      "transaction",
      "habit",
      "note",
    ]);
  });
});
