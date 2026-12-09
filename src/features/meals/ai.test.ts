import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type AiClient, draftPlan, suggestDishes } from "./ai";
import { buildPlanSkeleton } from "./plan";
import { type AiPlanRecipeSummary, buildDraftPrompt } from "./plan-ai";

const INPUT = {
  goals: ["light" as const],
  otherGoal: "",
  ingredients: "trứng",
};
const GOOD = JSON.stringify({
  dishes: [{ name: "Trứng hấp", reason: "Nhẹ bụng.", ingredients: ["trứng"] }],
});

function fake(response: unknown | Error) {
  const generateContent = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response as Awaited<
      ReturnType<AiClient["models"]["generateContent"]>
    >;
  });
  return {
    client: { models: { generateContent } } as AiClient,
    generateContent,
  };
}

beforeEach(() => vi.stubEnv("GEMINI_API_KEY", "khoa-gia"));
afterEach(() => vi.unstubAllEnvs());

describe("suggestDishes", () => {
  it("thiếu khóa: không gọi SDK", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const f = fake({ text: GOOD });
    expect(await suggestDishes(INPUT, () => f.client)).toEqual({
      kind: "missingKey",
    });
    expect(f.generateContent).not.toHaveBeenCalled();
  });

  it("thành công: đúng một lần gọi, chỉ gửi dữ liệu người dùng nhập", async () => {
    const f = fake({ text: GOOD, candidates: [{ finishReason: "STOP" }] });
    const r = await suggestDishes(INPUT, () => f.client);
    expect(r).toMatchObject({ kind: "ok" });
    expect(f.generateContent).toHaveBeenCalledTimes(1);
    const arg = f.generateContent.mock.calls[0] as unknown as [
      { contents: string; config: Record<string, unknown> },
    ];
    expect(arg[0].contents).toContain("trứng");
    expect(arg[0].config.responseMimeType).toBe("application/json");
    expect(arg[0].config).not.toHaveProperty("tools");
  });

  it("0 món: none", async () => {
    const f = fake({ text: '{"dishes":[]}' });
    expect(await suggestDishes(INPUT, () => f.client)).toEqual({
      kind: "none",
    });
  });

  it("bị chặn: blockReason, finishReason lạ hoặc không có chữ", async () => {
    for (const res of [
      { promptFeedback: { blockReason: "SAFETY" } },
      { text: GOOD, candidates: [{ finishReason: "SAFETY" }] },
      { candidates: [{ finishReason: "STOP" }] },
    ]) {
      expect(await suggestDishes(INPUT, () => fake(res).client)).toEqual({
        kind: "blocked",
      });
    }
  });

  it("bị cắt: MAX_TOKENS dù có chữ", async () => {
    const f = fake({
      text: GOOD.slice(0, 20),
      candidates: [{ finishReason: "MAX_TOKENS" }],
    });
    expect(await suggestDishes(INPUT, () => f.client)).toEqual({
      kind: "truncated",
    });
  });

  it("sai định dạng và quá 6 món: badFormat", async () => {
    const seven = JSON.stringify({
      dishes: Array(7).fill({ name: "a", reason: "b", ingredients: [] }),
    });
    for (const text of ["xin chào", seven]) {
      expect(await suggestDishes(INPUT, () => fake({ text }).client)).toEqual({
        kind: "badFormat",
      });
    }
  });

  it("SDK ném lỗi: failed, không thử lại", async () => {
    const f = fake(new Error("timeout"));
    expect(await suggestDishes(INPUT, () => f.client)).toEqual({
      kind: "failed",
    });
    expect(f.generateContent).toHaveBeenCalledTimes(1);
  });
});

describe("buildDraftPrompt và draftPlan", () => {
  const SKELETON = buildPlanSkeleton({
    weekStart: "2026-11-30",
    mode: "simple_dinner",
    weekendComplex: true,
    people: 2,
    busyDays: [1, 2, 3, 4, 5],
  });
  const RECIPES: AiPlanRecipeSummary[] = [
    {
      id: "r1",
      name: "Cơm trắng",
      dishType: "starch",
      effort: "quick",
      keeps: "keeps",
      tags: ["cơ bản"],
      totalMinutes: 25,
      activeMinutes: 5,
    },
    {
      id: "r2",
      name: "Thịt kho trứng",
      dishType: "savory",
      effort: "quick",
      keeps: "keeps",
      tags: ["món Việt"],
      totalMinutes: 30,
      activeMinutes: 15,
    },
    {
      id: "r3",
      name: "Canh bí đỏ",
      dishType: "soup",
      effort: "quick",
      keeps: "keeps",
      tags: [],
      totalMinutes: 20,
      activeMinutes: 10,
    },
  ];
  const GOOD_PLAN = JSON.stringify({
    slots: [
      { date: "2026-11-30", slot: "lunch", recipeIds: ["r1", "r2", "r3"] },
    ],
  });

  it("prompt chỉ chứa khung tuần và trường tối thiểu của công thức", () => {
    const prompt = buildDraftPrompt(SKELETON, RECIPES);
    expect(prompt).toContain("<du_lieu>");
    expect(prompt).toContain("id=r2 | name=Thịt kho trứng");
    expect(prompt).toContain("2026-11-30 lunch");
    expect(prompt).not.toContain("@");
  });

  it("thiếu khóa: missingKey và không gọi SDK", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const f = fake({ text: GOOD_PLAN });
    expect(await draftPlan(SKELETON, RECIPES, () => f.client)).toEqual({
      kind: "missingKey",
    });
    expect(f.generateContent).not.toHaveBeenCalled();
  });

  it("thành công: trả slots hợp lệ", async () => {
    const f = fake({ text: GOOD_PLAN, candidates: [{ finishReason: "STOP" }] });
    expect(await draftPlan(SKELETON, RECIPES, () => f.client)).toEqual({
      kind: "ok",
      slots: [
        { date: "2026-11-30", slot: "lunch", recipeIds: ["r1", "r2", "r3"] },
      ],
    });
  });

  it("bị chặn, bị cắt, sai định dạng và lỗi SDK đều phân loại đúng", async () => {
    expect(
      await draftPlan(
        SKELETON,
        RECIPES,
        () => fake({ promptFeedback: { blockReason: "SAFETY" } }).client,
      ),
    ).toEqual({ kind: "blocked" });
    expect(
      await draftPlan(
        SKELETON,
        RECIPES,
        () =>
          fake({
            text: GOOD_PLAN.slice(0, 10),
            candidates: [{ finishReason: "MAX_TOKENS" }],
          }).client,
      ),
    ).toEqual({ kind: "truncated" });
    expect(
      await draftPlan(
        SKELETON,
        RECIPES,
        () => fake({ text: "not json" }).client,
      ),
    ).toEqual({ kind: "badFormat" });
    expect(
      await draftPlan(
        SKELETON,
        RECIPES,
        () => fake(new Error("network")).client,
      ),
    ).toEqual({ kind: "failed" });
  });
});

describe("log khi lỗi", () => {
  it("gợi ý món và bản nháp tuần ghi đúng một dòng, không lộ khóa", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("khoa-gia hết hạn"), { status: 403 });
    await suggestDishes(INPUT, () => fake(error).client);
    await draftPlan(
      buildPlanSkeleton({
        weekStart: "2026-11-30",
        mode: "simple_dinner",
        weekendComplex: true,
        people: 2,
        busyDays: [1],
      }),
      [],
      () => fake({ text: "hỏng" }).client,
    );
    const records = logged.mock.calls.map((c) => JSON.parse(String(c[1])));
    expect(records).toMatchObject([
      { scope: "meals.suggest", kind: "failed", code: 403 },
      { scope: "meals.plan", kind: "badFormat", reply: "hỏng" },
    ]);
    expect(JSON.stringify(logged.mock.calls)).not.toContain("khoa-gia");
    logged.mockRestore();
  });
});
