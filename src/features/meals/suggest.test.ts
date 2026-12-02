import { describe, expect, it } from "vitest";
import {
  AI_TEXT_MAX,
  buildSuggestPrompt,
  googleRecipeHref,
  parseAiResult,
  parseStoredSuggest,
  suggestInputSchema,
  suggestOutputSchema,
  suggestStorageKey,
} from "./suggest";

const dish = (over: Record<string, unknown> = {}) => ({
  name: "Canh khổ qua nhồi thịt",
  reason: "Thanh mát, ít béo.",
  ingredients: ["khổ qua", "thịt băm"],
  ...over,
});

describe("suggestInputSchema", () => {
  it("cần ít nhất một mục tiêu hoặc nguyên liệu", () => {
    const empty = { goals: [], otherGoal: "   ", ingredients: "" };
    expect(suggestInputSchema.safeParse(empty).success).toBe(false);
    for (const ok of [
      { ...empty, goals: ["light"] },
      { ...empty, otherGoal: "ăn nhẹ" },
      { ...empty, ingredients: "trứng" },
    ]) {
      expect(suggestInputSchema.safeParse(ok).success).toBe(true);
    }
  });

  it("cắt khoảng trắng, bỏ chip trùng và sắp theo thứ tự cố định", () => {
    const r = suggestInputSchema.parse({
      goals: ["quick", "light", "quick"],
      otherGoal: "  ăn   tối  nhẹ ",
      ingredients: "",
    });
    expect(r.goals).toEqual(["light", "quick"]);
    expect(r.otherGoal).toBe("ăn tối nhẹ");
  });

  it("từ chối ô quá 200 ký tự và mục tiêu lạ", () => {
    const long = "a".repeat(AI_TEXT_MAX + 1);
    expect(
      suggestInputSchema.safeParse({
        goals: [],
        otherGoal: long,
        ingredients: "x",
      }).success,
    ).toBe(false);
    expect(
      suggestInputSchema.safeParse({
        goals: ["khac"],
        otherGoal: "",
        ingredients: "x",
      }).success,
    ).toBe(false);
    expect(
      suggestInputSchema.safeParse({
        goals: [],
        otherGoal: "a".repeat(AI_TEXT_MAX),
        ingredients: "",
      }).success,
    ).toBe(true);
  });
});

describe("suggestOutputSchema / parseAiResult", () => {
  it("nhận đúng định dạng, kể cả 0 món", () => {
    expect(parseAiResult(JSON.stringify({ dishes: [dish()] }))).toMatchObject({
      ok: true,
    });
    expect(parseAiResult('{"dishes":[]}')).toEqual({ ok: true, dishes: [] });
  });

  it("sai định dạng: không phải JSON, thiếu trường, quá giới hạn", () => {
    const bad = [
      "không phải json",
      "{}",
      JSON.stringify({ dishes: [dish({ name: "" })] }),
      JSON.stringify({ dishes: [dish({ name: "a".repeat(81) })] }),
      JSON.stringify({ dishes: [dish({ reason: "a".repeat(201) })] }),
      JSON.stringify({ dishes: [dish({ ingredients: Array(9).fill("x") })] }),
      JSON.stringify({ dishes: Array(7).fill(dish()) }),
    ];
    for (const raw of bad) expect(parseAiResult(raw).ok).toBe(false);
    expect(
      suggestOutputSchema.safeParse({ dishes: Array(6).fill(dish()) }).success,
    ).toBe(true);
  });
});

describe("buildSuggestPrompt", () => {
  it("chỉ chứa mục tiêu và nguyên liệu, nằm trong phần dữ liệu", () => {
    const p = buildSuggestPrompt({
      goals: ["lose_weight"],
      otherGoal: "ăn nhẹ",
      ingredients: "khổ qua",
    });
    expect(p).toContain("giảm cân; ăn nhẹ");
    expect(p).toContain("khổ qua");
    expect(p.startsWith("<du_lieu>")).toBe(true);
  });
});

describe("sessionStorage và liên kết", () => {
  it("đọc dữ liệu hỏng thì trả null", () => {
    expect(parseStoredSuggest(null)).toBeNull();
    expect(parseStoredSuggest("{hỏng")).toBeNull();
    expect(parseStoredSuggest('{"input":1,"dishes":[]}')).toBeNull();
    const good = {
      input: { goals: ["light"], otherGoal: "", ingredients: "" },
      dishes: [dish()],
    };
    expect(parseStoredSuggest(JSON.stringify(good))?.dishes).toHaveLength(1);
  });

  it("khóa gắn người dùng; link Google chỉ có công thức và tên món", () => {
    expect(suggestStorageKey("u1")).not.toBe(suggestStorageKey("u2"));
    const url = new URL(googleRecipeHref("Thịt kho"));
    expect(url.hostname).toBe("www.google.com");
    expect([...url.searchParams.keys()]).toEqual(["q"]);
    expect(url.searchParams.get("q")).toBe("công thức Thịt kho");
  });
});
