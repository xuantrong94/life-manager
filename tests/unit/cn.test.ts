import { describe, expect, it } from "vitest";
import { cn } from "@/lib/cn";

describe("cn với token cỡ control (feat-0077)", () => {
  it("gộp đúng h-control / min-h-control / size-control với class chiều cao Tailwind", () => {
    expect(cn("h-control", "h-11")).toBe("h-11");
    expect(cn("h-11", "h-control")).toBe("h-control");
    expect(cn("min-h-control-lg", "min-h-12")).toBe("min-h-12");
    expect(cn("min-h-12", "min-h-control-lg")).toBe("min-h-control-lg");
    expect(cn("size-control", "size-11")).toBe("size-11");
    expect(cn("size-11", "size-control")).toBe("size-control");
    expect(cn("h-tab-bar", "h-16")).toBe("h-16");
    expect(cn("h-16", "h-tab-bar")).toBe("h-tab-bar");
  });
});
