import { describe, expect, it } from "vitest";
import { MORE_CHILDREN, NAV_ITEMS, isActive } from "@/lib/navigation";

const by = (key: string) =>
  [...NAV_ITEMS.primary, NAV_ITEMS.more, ...MORE_CHILDREN].find(
    (i) => i.key === key,
  )!;

describe("isActive", () => {
  it("trang chủ chỉ sáng ở '/'", () => {
    expect(isActive("/", by("home"))).toBe(true);
    expect(isActive("/calendar", by("home"))).toBe(false);
    expect(isActive("/more", by("home"))).toBe(false);
  });

  it("khu vực sáng ở đường dẫn của nó và trang con, không sáng ở tên gần giống", () => {
    expect(isActive("/calendar", by("calendar"))).toBe(true);
    expect(isActive("/calendar/2026-11", by("calendar"))).toBe(true);
    expect(isActive("/calendars", by("calendar"))).toBe(false);
    expect(isActive("/todo", by("calendar"))).toBe(false);
  });

  it("'Thêm' sáng ở /more và ở mọi khu vực nằm sau nó", () => {
    for (const p of [
      "/more",
      "/habits",
      "/meals/tuan",
      "/notes",
      "/search",
      "/settings",
    ]) {
      expect(isActive(p, by("more"))).toBe(true);
    }
    for (const p of ["/", "/calendar", "/todo", "/finance"]) {
      expect(isActive(p, by("more"))).toBe(false);
    }
  });

  it("mỗi đường dẫn chỉ sáng đúng một tab trên tab bar", () => {
    const tabs = [...NAV_ITEMS.primary, NAV_ITEMS.more];
    for (const p of [
      "/",
      "/calendar",
      "/todo",
      "/finance",
      "/more",
      "/habits",
      "/settings",
    ]) {
      expect(tabs.filter((t) => isActive(p, t))).toHaveLength(1);
    }
  });
});

describe("dữ liệu điều hướng", () => {
  it("tab bar có 4 mục cố định cộng Thêm; /more liệt kê 5 khu vực còn lại", () => {
    expect(NAV_ITEMS.primary.map((i) => i.href)).toEqual([
      "/",
      "/calendar",
      "/todo",
      "/finance",
    ]);
    expect(NAV_ITEMS.more.href).toBe("/more");
    expect(MORE_CHILDREN.map((i) => i.href)).toEqual([
      "/habits",
      "/meals",
      "/notes",
      "/search",
      "/settings",
    ]);
  });
});
