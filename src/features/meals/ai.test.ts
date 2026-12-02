import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type AiClient, suggestDishes } from "./ai";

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
