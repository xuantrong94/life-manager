import { describe, expect, it } from "vitest";
import { segmentLayout } from "./segmented";

describe("segmentLayout", () => {
  it("màn nhỏ: 2-4 mục vừa thì tabs, tràn thì lưới", () => {
    for (const count of [2, 3, 4]) {
      expect(segmentLayout(count, true, false)).toBe("tabs");
      expect(segmentLayout(count, false, false)).toBe("grid");
    }
  });
  it("màn nhỏ: từ 5 mục luôn là dropdown", () => {
    for (const count of [5, 6, 7]) {
      expect(segmentLayout(count, true, false)).toBe("dropdown");
      expect(segmentLayout(count, false, false)).toBe("dropdown");
    }
  });
  it("màn rộng: vừa một hàng thì tabs, không vừa thì theo quy tắc số mục", () => {
    expect(segmentLayout(7, true, true)).toBe("tabs");
    expect(segmentLayout(7, false, true)).toBe("dropdown");
    expect(segmentLayout(4, false, true)).toBe("grid");
  });
});
