import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/vi";

describe("t", () => {
  it("trả đúng chuỗi theo khóa", () => {
    expect(t("common.save")).toBe("Lưu");
    expect(t("app.name")).toBe("Life Manager");
  });
  it("khóa sai lỗi lúc biên dịch", () => {
    // @ts-expect-error khóa không tồn tại
    t("common.khong-co");
  });
});
