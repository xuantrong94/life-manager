import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

const ai = vi.hoisted(() => ({
  enabled: true,
  calls: 0,
  outcome: { kind: "ok" } as { kind: string; dishes?: unknown[] },
}));

// Không gọi Gemini thật: thay lớp AI bằng bản giả, đếm số lần được gọi.
vi.mock("@/features/meals/ai", () => ({
  isAiEnabled: () => ai.enabled,
  suggestDishes: async () => {
    ai.calls += 1;
    return ai.outcome;
  },
}));

import { mealAiAttempts } from "@/db/schema";
import { suggestDishesAction } from "@/features/meals/actions";
import { getAiQuota } from "@/features/meals/queries";
import { MAX_AI_ASKS_PER_DAY } from "@/features/meals/suggest";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;
const INPUT = { goals: ["light"], otherGoal: "", ingredients: "" };
const DISH = { name: "Trứng hấp", reason: "Nhẹ bụng.", ingredients: ["trứng"] };

const run = async (input: unknown = INPUT) => {
  const res = await suggestDishesAction(input);
  if (!res.ok) throw new Error(res.error.message);
  return res.data;
};

beforeEach(async () => {
  await db.delete(mealAiAttempts);
  ai.enabled = true;
  ai.calls = 0;
  ai.outcome = { kind: "ok", dishes: [DISH] };
  A = await createUser("ai-a");
  B = await createUser("ai-b");
  asUser(A);
});

afterAll(() => asUser(null));

describe("suggestDishesAction", () => {
  it("trả món và trừ một lượt", async () => {
    expect(await run()).toMatchObject({
      status: "ok",
      remaining: MAX_AI_ASKS_PER_DAY - 1,
    });
    expect(await getAiQuota(A.id)).toBe(MAX_AI_ASKS_PER_DAY - 1);
    expect(ai.calls).toBe(1);
  });

  it("đầu vào sai: không gọi AI, không trừ lượt", async () => {
    const res = await suggestDishesAction({
      goals: [],
      otherGoal: "",
      ingredients: "",
    });
    expect(res.ok).toBe(false);
    expect(ai.calls).toBe(0);
    expect(await getAiQuota(A.id)).toBe(MAX_AI_ASKS_PER_DAY);
  });

  it("thiếu khóa: báo chưa bật, không trừ lượt", async () => {
    ai.enabled = false;
    expect(await run()).toEqual({ status: "disabled" });
    expect(ai.calls).toBe(0);
    expect(await getAiQuota(A.id)).toBe(MAX_AI_ASKS_PER_DAY);
  });

  it("AI lỗi vẫn trừ lượt; 0 món báo none", async () => {
    ai.outcome = { kind: "failed" };
    expect(await run()).toMatchObject({ status: "error", reason: "failed" });
    ai.outcome = { kind: "none" };
    expect(await run()).toMatchObject({ status: "none" });
    expect(await getAiQuota(A.id)).toBe(MAX_AI_ASKS_PER_DAY - 2);
  });

  it("hết lượt: không gọi AI; lượt của người khác không bị ảnh hưởng", async () => {
    for (let i = 0; i < MAX_AI_ASKS_PER_DAY; i++) await run();
    expect(await run()).toEqual({ status: "quota", remaining: 0 });
    expect(ai.calls).toBe(MAX_AI_ASKS_PER_DAY);
    asUser(B);
    expect(await getAiQuota(B.id)).toBe(MAX_AI_ASKS_PER_DAY);
    expect(await run()).toMatchObject({ status: "ok" });
  });

  it("gọi đồng thời ở lượt cuối: chỉ một yêu cầu lọt", async () => {
    for (let i = 0; i < MAX_AI_ASKS_PER_DAY - 1; i++) await run();
    const results = await Promise.all([1, 2, 3, 4].map(() => run()));
    expect(results.filter((r) => r.status === "ok")).toHaveLength(1);
    expect(results.filter((r) => r.status === "quota")).toHaveLength(3);
    expect(
      await db
        .select()
        .from(mealAiAttempts)
        .where(eq(mealAiAttempts.userId, A.id)),
    ).toHaveLength(MAX_AI_ASKS_PER_DAY);
  });

  it("lượt quá 24 giờ được tính lại", async () => {
    await db.insert(mealAiAttempts).values(
      Array.from({ length: MAX_AI_ASKS_PER_DAY }, () => ({
        userId: A.id,
        createdAt: new Date(Date.now() - 25 * 3600 * 1000),
      })),
    );
    expect(await getAiQuota(A.id)).toBe(MAX_AI_ASKS_PER_DAY);
    expect(await run()).toMatchObject({
      status: "ok",
      remaining: MAX_AI_ASKS_PER_DAY - 1,
    });
  });
});
