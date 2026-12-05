import { describe, expect, it } from "vitest";
import { toSearchKey } from "./search-key";

describe("toSearchKey", () => {
  it("bỏ dấu, hoa thường và khoảng trắng thừa, gồm cả đ", () => {
    expect(toSearchKey("  Đậu  Hũ Kho ")).toBe("dau hu kho");
    expect(toSearchKey("Thịt".normalize("NFD"))).toBe("thit");
    expect(toSearchKey("")).toBe("");
  });
});
