import { describe, expect, it } from "vitest";
import {
  defaultKeeps,
  isSeasoningName,
  normalizeSourceUrl,
  parseQuantity,
  stripLeadingStepNumber,
  toRecipeSearchKey,
} from "./logic";
import { parseRecipeView, recipeListHref, recipeSchema } from "./schema";

const input = {
  name: "  Thịt   kho ",
  servings: 4,
  dishType: "savory",
  ingredients: [
    { name: "Thịt", qty: 600, unit: "g", toTaste: false, kind: "main" },
  ],
  steps: [
    { title: "Ướp thịt", text: "Ướp 20 phút", imageIds: [] },
    { title: "", text: "Kho nhỏ lửa", imageIds: [] },
  ],
  totalMinutes: 60,
  activeMinutes: 20,
  effort: "medium",
  keeps: "keeps",
  tags: ["món Việt", "Món Việt", " dễ  làm "],
  sourceUrl: "",
};

describe("gia vị, tìm kiếm, bước làm", () => {
  it("gợi ý gia vị theo tên có dấu", () => {
    for (const name of ["Muối", "  nước   mắm ", "Đường phèn", "Dầu ăn"]) {
      expect(isSeasoningName(name)).toBe(true);
    }
    for (const name of ["Thịt ba chỉ", "Đậu phụ", "Muỗng", "Me chua", ""]) {
      expect(isSeasoningName(name)).toBe(false);
    }
  });
  it("khóa tìm bỏ dấu, gồm cả đ, nhận chữ tổ hợp", () => {
    expect(toRecipeSearchKey("  Đậu  Hũ Kho ")).toBe("dau hu kho");
    expect(toRecipeSearchKey("Thịt".normalize("NFD"))).toBe("thit");
  });
  it("bảo quản mặc định, số lượng, tách bước", () => {
    expect(defaultKeeps("soup")).toBe("eat_fresh");
    expect(defaultKeeps("vegetable")).toBe("eat_fresh");
    expect(defaultKeeps("savory")).toBe("keeps");
    expect(parseQuantity(" 1,5 ")).toBe(1.5);
    expect(parseQuantity("1/2")).toBeNaN();
    expect(parseQuantity("")).toBeNaN();
    expect(stripLeadingStepNumber("Bước 1: Sơ chế nguyên liệu")).toBe(
      "Sơ chế nguyên liệu",
    );
    expect(stripLeadingStepNumber("2. Ướp thịt")).toBe("Ướp thịt");
    expect(stripLeadingStepNumber("Bước 3")).toBe("");
  });
});

describe("link nguồn", () => {
  it("các biến thể của một link cho cùng khóa", () => {
    const key = normalizeSourceUrl("https://Example.com/thit-kho")!.key;
    for (const v of [
      "http://www.example.com/thit-kho/",
      "https://example.com/thit-kho?utm_source=a&fbclid=1#b",
    ]) {
      expect(normalizeSourceUrl(v)!.key).toBe(key);
    }
    expect(
      normalizeSourceUrl("https://example.com/thit-kho?id=2")!.key,
    ).not.toBe(key);
  });
  it("từ chối giao thức lạ, tài khoản trong link, chữ thường", () => {
    for (const v of [
      "javascript:alert(1)",
      "data:text/html,a",
      "ftp://a.com",
      "https://u:p@a.com",
      "thit kho",
      "http://localhost",
    ]) {
      expect(normalizeSourceUrl(v)).toBeNull();
    }
  });
});

describe("recipeSchema", () => {
  it("chuẩn hóa chữ, bước và thẻ trùng", () => {
    const out = recipeSchema.parse(input);
    expect(out.name).toBe("Thịt kho");
    expect(out.steps).toEqual([
      {
        title: "Ướp thịt",
        text: "Ướp 20 phút",
        imageIds: [],
        pendingImageTokens: [],
      },
      { title: "", text: "Kho nhỏ lửa", imageIds: [], pendingImageTokens: [] },
    ]);
    expect(out.tags).toEqual(["món Việt", "dễ làm"]);
    expect(out.copiedFromId).toBeNull();
  });
  it("vừa đủ bỏ số và đơn vị; không vừa đủ thì bắt buộc cả hai", () => {
    const item = input.ingredients[0];
    expect(
      recipeSchema.parse({
        ...input,
        ingredients: [{ ...item, toTaste: true }],
      }).ingredients[0],
    ).toMatchObject({ qty: null, unit: "" });
    for (const bad of [
      { ...item, qty: null },
      { ...item, qty: 0 },
      { ...item, qty: 100_001 },
      { ...item, unit: "" },
    ]) {
      expect(
        recipeSchema.safeParse({ ...input, ingredients: [bad] }).success,
      ).toBe(false);
    }
  });
  it("chặn các giới hạn", () => {
    const many = (n: number) => Array.from({ length: n }, (_, i) => `t${i}`);
    for (const patch of [
      { name: "" },
      { name: "a".repeat(81) },
      { servings: 0 },
      { servings: 101 },
      { servings: 1.5 },
      { ingredients: [] },
      { ingredients: Array(51).fill(input.ingredients[0]) },
      { steps: [] },
      { steps: [{ title: "  ", text: " ", imageIds: [] }] },
      { totalMinutes: 1441 },
      { activeMinutes: 61 },
      { tags: many(11) },
      { tags: ["a".repeat(31)] },
      { sourceUrl: "javascript:1" },
    ]) {
      expect(recipeSchema.safeParse({ ...input, ...patch }).success).toBe(
        false,
      );
    }
  });
});

describe("tham số URL", () => {
  it("rơi về mặc định và dựng lại được", () => {
    expect(
      parseRecipeView({
        page: "-2",
        mine: "x",
        q: ["a"],
        type: "bogus,vegetable,soup,soup",
        effort: "quick,invalid",
        keeps: "eat_fresh,keeps",
      }),
    ).toEqual({
      q: "",
      tag: "",
      mine: false,
      types: ["soup", "vegetable"],
      efforts: ["quick"],
      keeps: ["keeps", "eat_fresh"],
      page: 1,
    });
    expect(
      recipeListHref({
        q: "thit kho",
        tag: "chay",
        mine: true,
        types: ["vegetable", "soup"],
        efforts: ["quick"],
        keeps: ["keeps"],
      }),
    ).toBe(
      "/meals?q=thit+kho&tag=chay&mine=1&type=soup%2Cvegetable&effort=quick&keeps=keeps",
    );
    expect(recipeListHref({ page: 1 })).toBe("/meals");
  });
});
