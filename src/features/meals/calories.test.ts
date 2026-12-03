import { describe, expect, it } from "vitest";
import {
  compareDayCalories,
  estimateRecipeCalories,
  gramsForIngredient,
  matchFood,
} from "./calories";
import { SPOON_SIZE_SPELLINGS, type RecipeIngredient } from "./logic";
import { NUTRITION_FOODS } from "./nutrition-data";
import { recipeSchema } from "./schema";

const line = (
  name: string,
  qty: number | null,
  unit: string,
  patch: Partial<RecipeIngredient> = {},
): RecipeIngredient => ({
  name,
  qty,
  unit,
  toTaste: qty === null,
  kind: "main",
  ...patch,
});

const seasoning = { kind: "seasoning" } as const;

const braise = [
  line("Thịt ba chỉ", 500, "g"),
  line("Trứng vịt", 6, "quả"),
  line("Nước dừa tươi", 300, "ml"),
  line("Dầu ăn", 1, "muỗng canh", seasoning),
  line("Đường", 2, "muỗng canh", seasoning),
  line("Nước mắm", 3, "muỗng canh", seasoning),
];

describe("NUTRITION_FOODS", () => {
  it("có 181 mục, không trùng mã và không trùng tên khớp", () => {
    expect(NUTRITION_FOODS).toHaveLength(181);
    expect(new Set(NUTRITION_FOODS.map((f) => f.id)).size).toBe(181);
    const names = NUTRITION_FOODS.flatMap((f) => [
      ...f.names,
      ...(f.approx ?? []),
    ]);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) {
      expect(name).toBe(
        name.normalize("NFC").trim().toLocaleLowerCase("vi-VN"),
      );
    }
  });

  it("chỉ chứa số hợp lệ", () => {
    for (const food of NUTRITION_FOODS) {
      expect(food.kcal, food.name).toBeGreaterThan(0);
      expect(food.kcal, food.name).toBeLessThanOrEqual(900);
      if (food.waste !== null) {
        expect(food.waste, food.name).toBeGreaterThanOrEqual(0);
        expect(food.waste, food.name).toBeLessThan(100);
      }
      for (const grams of Object.values(food.units ?? {})) {
        expect(grams, food.name).toBeGreaterThan(0);
      }
      if (food.density !== undefined) expect(food.density).toBeGreaterThan(0);
    }
  });
});

describe("matchFood", () => {
  it("khớp cả tên, không phân biệt hoa thường và khoảng trắng thừa", () => {
    expect(matchFood("  TRỨNG   vịt ")?.food.id).toBe(423);
    expect(matchFood("Thịt ba chỉ")).toMatchObject({
      food: { id: 296 },
      approx: true,
    });
    expect(matchFood("Rau dền đỏ")?.food.id).toBe(155);
    expect(matchFood("Bột năng")?.food.id).toBe(43);
  });

  it("không đoán theo một phần tên hoặc bỏ dấu", () => {
    expect(matchFood("Trứng vịt muối")).toBeNull();
    expect(matchFood("trung vit")).toBeNull();
    expect(matchFood("")).toBeNull();
  });
});

describe("gramsForIngredient", () => {
  const oil = matchFood("dầu ăn")!.food;
  const egg = matchFood("trứng vịt")!.food;

  it("đổi khối lượng, thể tích và đơn vị đếm", () => {
    expect(gramsForIngredient(line("x", 1.5, "KG"), egg)).toEqual({
      grams: 1500,
      source: "mass",
    });
    expect(gramsForIngredient(line("x", 2, "lít"), oil)?.grams).toBeCloseTo(
      1840,
    );
    expect(gramsForIngredient(line("x", 1, "muỗng cà phê"), egg)).toEqual({
      grams: 5,
      source: "volume",
      estimated: true,
    });
    expect(gramsForIngredient(line("x", 300, "ml"), egg)).toMatchObject({
      estimated: false,
    });
    expect(gramsForIngredient(line("x", 6, "quả"), egg)).toEqual({
      grams: 420,
      source: "count",
      perUnit: 70,
      unit: "quả",
    });
  });

  it("gam nhập tay thắng; đơn vị lạ, vừa đủ hoặc thiếu số thì không đổi được", () => {
    expect(
      gramsForIngredient(line("x", 6, "quả", { grams: 300 }), egg),
    ).toEqual({ grams: 300, source: "manual" });
    expect(gramsForIngredient(line("x", 1, "bó"), egg)).toBeNull();
    expect(gramsForIngredient(line("x", 1, "constructor"), egg)).toBeNull();
    expect(gramsForIngredient(line("x", null, ""), egg)).toBeNull();
    expect(gramsForIngredient(line("x", Number.NaN, "g"), egg)).toBeNull();
  });

  it("đổi đủ 8 cách viết cỡ cà phê (5 ml) và 2 cách viết cỡ canh (15 ml), không sửa đơn vị gốc", () => {
    expect(SPOON_SIZE_SPELLINGS["cà phê"]).toHaveLength(8);
    expect(SPOON_SIZE_SPELLINGS.canh).toHaveLength(2);
    for (const prefix of ["thìa", "muỗng"] as const) {
      for (const spelling of SPOON_SIZE_SPELLINGS["cà phê"]) {
        const input = line("Đường", 2, `${prefix} ${spelling.toUpperCase()}`);
        expect(gramsForIngredient(input, egg), input.unit).toEqual({
          grams: 10,
          source: "volume",
          estimated: true,
        });
        expect(input.unit).toBe(`${prefix} ${spelling.toUpperCase()}`);
      }
      for (const spelling of SPOON_SIZE_SPELLINGS.canh) {
        const input = line("Nước", 2, `${prefix} ${spelling.toUpperCase()}`);
        expect(gramsForIngredient(input, egg), input.unit).toEqual({
          grams: 30,
          source: "volume",
          estimated: true,
        });
      }
    }
    expect(gramsForIngredient(line("Đường", 1, "muỗng"), egg)).toBeNull();
    expect(gramsForIngredient(line("Đường", 1, "thìa"), egg)).toBeNull();
    expect(gramsForIngredient(line("Đường", 1, "thìa cfx"), egg)).toBeNull();
  });
});

describe("estimateRecipeCalories", () => {
  it("ra đúng số của công thức mẫu, có trừ thải bỏ", () => {
    const result = estimateRecipeCalories(braise, 4);
    expect(
      result.lines.map(({ result: r }) =>
        r.status === "counted" ? Math.round(r.kcal) : r.status,
      ),
    ).toEqual([1274, 680, 63, 124, 101, "skipped"]);
    expect(Math.round(result.total! / 10) * 10).toBe(2240);
    expect(Math.round(result.perServing! / 10) * 10).toBe(560);
    expect(result.missingCount).toBe(0);
  });

  it("nêu đúng lý do của dòng chưa tính", () => {
    const result = estimateRecipeCalories(
      [
        line("Dầu ăn", null, "", seasoning),
        line("Muối", null, "", seasoning),
        line("Lá chuối non", 1, "bó"),
        line("Su su", 1, "bó"),
        line("Trứng vịt", 2, "quả", { foodId: 0 }),
        line("Thịt ba chỉ", null, ""),
      ],
      2,
    );
    expect(
      result.lines.map(({ result: r }) =>
        r.status === "missing" ? r.reason : r.status,
      ),
    ).toEqual([
      "to_taste",
      "skipped",
      "no_food",
      "no_unit",
      "excluded",
      "to_taste",
    ]);
    expect(result.total).toBeNull();
    expect(result.perServing).toBeNull();
    expect(result.missingCount).toBe(5);
  });

  it("lựa chọn của người tạo thắng tự nhận; mục không còn trong bảng thì coi là chưa có", () => {
    const [chosen, gone] = estimateRecipeCalories(
      [
        line("Trứng vịt", 100, "g", { foodId: 420 }),
        line("Trứng vịt", 100, "g", { foodId: 99999 }),
      ],
      1,
    ).lines.map((l) => l.result);
    expect(chosen).toMatchObject({
      status: "counted",
      food: { id: 420 },
      approx: false,
    });
    expect(gone).toMatchObject({ status: "missing", reason: "no_food" });
  });

  it("mục không ghi thải bỏ thì không trừ", () => {
    const fish = matchFood("cá nục")!.food;
    expect(fish.waste).toBeNull();
    const result = estimateRecipeCalories([line("Cá nục", 200, "g")], 1);
    expect(result.total).toBeCloseTo(2 * fish.kcal);
  });
});

describe("compareDayCalories", () => {
  // Khuyến nghị 2000: mục tiêu 1600, đạt từ 1440 đến 1760.
  it("đạt trong 90–110% của 80% mức khuyến nghị, tính cả hai biên", () => {
    expect(compareDayCalories([1439.9], 2000)).toBe("under");
    expect(compareDayCalories([1000, 440], 2000)).toBe("ok");
    expect(compareDayCalories([1760], 2000)).toBe("ok");
    expect(compareDayCalories([1760.1], 2000)).toBe("over");
  });

  it("thiếu dữ liệu hoặc không có mức khuyến nghị thì không kết luận", () => {
    expect(compareDayCalories([1600, null], 2000)).toBe("unknown");
    expect(compareDayCalories([], 2000)).toBe("unknown");
    expect(compareDayCalories([1600], null)).toBe("unknown");
    expect(compareDayCalories([1600], 0)).toBe("unknown");
  });
});

describe("recipeSchema với lựa chọn calo", () => {
  const input = (patch: Partial<RecipeIngredient>) => ({
    name: "Thịt kho",
    servings: 4,
    dishType: "savory",
    ingredients: [{ ...line("Thịt", 500, "g"), ...patch }],
    steps: [{ title: "", text: "Kho.", imageIds: [] }],
    totalMinutes: null,
    activeMinutes: null,
    effort: "medium",
    keeps: "keeps",
    tags: [],
    sourceUrl: "",
  });
  const first = (patch: Partial<RecipeIngredient>) =>
    recipeSchema.parse(input(patch)).ingredients[0];

  it("giữ mục đã chọn và gam; công thức cũ không có hai trường này vẫn hợp lệ", () => {
    expect(first({ foodId: 295, grams: 450.5 })).toMatchObject({
      foodId: 295,
      grams: 450.5,
    });
    expect(first({})).not.toHaveProperty("grams");
    expect(first({})).not.toHaveProperty("foodId");
  });

  it("bỏ gam khi vừa đủ hoặc không tính", () => {
    expect(first({ toTaste: true, grams: 10 })).not.toHaveProperty("grams");
    expect(first({ foodId: 0, grams: 10 })).not.toHaveProperty("grams");
  });

  it("từ chối mục lạ và số gam sai", () => {
    for (const patch of [
      { foodId: 450 },
      { foodId: -1 },
      { foodId: 1.5 },
      { grams: 0 },
      { grams: -5 },
      { grams: 100_001 },
      { grams: Number.NaN },
    ]) {
      expect(
        recipeSchema.safeParse(input(patch)).success,
        JSON.stringify(patch),
      ).toBe(false);
    }
  });
});
