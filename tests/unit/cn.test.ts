import { describe, expect, it } from "vitest";
import { cn } from "@/lib/cn";

describe("cn", () => {
  it("gộp tên lớp và bỏ giá trị falsy", () => {
    expect(cn("a", false, undefined, "b")).toBe("a b");
  });
  it("tailwind-merge giữ lớp xung đột cuối cùng", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });
});
