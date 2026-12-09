import { eq, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const ai = vi.hoisted(() => ({
  enabled: true,
  calls: [] as unknown[],
  outcome: { kind: "ok" } as { kind: string; items?: unknown[] },
}));

// Không gọi Gemini thật: thay lớp AI bằng bản giả, ghi lại dữ liệu được gửi.
vi.mock("@/features/assistant/ai", () => ({
  hasAssistantAiKey: () => ai.enabled,
  analyzeCommand: async (input: unknown) => {
    ai.calls.push(input);
    return ai.outcome;
  },
}));

import {
  assistantAiAttempts,
  finAccounts,
  finTransactions,
  habitLogs,
  habits,
  notes,
  todos,
} from "@/db/schema";
import { runCommandAction } from "@/features/assistant/actions";
import { MAX_ASSISTANT_ASKS_PER_DAY } from "@/features/assistant/schema";
import { addDays, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;
const today = toLocalDate(new Date());
const tomorrow = addDays(today, 1);

const run = async (text: string, extra: Record<string, unknown> = {}) => {
  const res = await runCommandAction({ text, defaultDate: today, ...extra });
  if (!res.ok) throw new Error(res.error.message);
  return res.data;
};

const ok = async (text: string, extra: Record<string, unknown> = {}) => {
  const data = await run(text, extra);
  if (data.status !== "ok") throw new Error(data.reason);
  return data;
};

const spend = {
  kind: "transaction",
  source: "cafe 30k",
  direction: "expense",
  amount: 30000,
  title: "cafe",
};
const call = {
  kind: "todo",
  source: "mai gọi mẹ",
  title: "Gọi mẹ",
  date: tomorrow,
};

const rows = (userId: string) =>
  Promise.all([
    db.select().from(finTransactions).where(eq(finTransactions.userId, userId)),
    db.select().from(todos).where(eq(todos.userId, userId)),
  ]);

const attempts = async (userId: string) =>
  (
    await db
      .select()
      .from(assistantAiAttempts)
      .where(eq(assistantAiAttempts.userId, userId))
  ).length;

beforeEach(async () => {
  ai.enabled = true;
  ai.calls = [];
  ai.outcome = { kind: "ok", items: [spend, call] };
  A = await createUser("assistant-a");
  B = await createUser("assistant-b");
  asUser(A);
});

afterAll(() => asUser(null));

describe("runCommandAction", () => {
  it("ghi một Giao dịch và một Việc, trả href và undo", async () => {
    const data = await ok("cafe 30k và mai gọi mẹ");
    const [txs, tasks] = await rows(A.id);
    expect(txs).toMatchObject([{ amountVnd: 30000, date: today }]);
    expect(tasks).toMatchObject([{ title: "Gọi mẹ", dueDate: tomorrow }]);
    expect(data.skipped).toEqual([]);
    expect(data.saved).toMatchObject([
      {
        kind: "transaction",
        href: `/finance?tab=transactions&month=${today.slice(0, 7)}`,
        undo: { type: "transaction", id: txs[0].id },
      },
      {
        kind: "todo",
        href: `/todo?date=${tomorrow}`,
        undo: { type: "todo", id: tasks[0].id },
      },
    ]);
    expect(await attempts(A.id)).toBe(1);
  });

  it("ghi Sự kiện, Ghi chú, Thói quen; dấu có sẵn không vào Hoàn tác", async () => {
    const [habit] = await db
      .insert(habits)
      .values({
        userId: A.id,
        preset: "custom",
        name: "Tập thể dục",
        kind: "check",
        period: "day",
        targetValue: 1,
        unit: "lần",
        icon: "target",
        color: "green",
      })
      .returning({ id: habits.id });
    ai.outcome = {
      kind: "ok",
      items: [
        { kind: "event", title: "Họp", startTime: "15:00", date: tomorrow },
        { kind: "note", title: "Ý tưởng", content: "quà sinh nhật" },
        { kind: "habit", habit: "tập thể dục" },
      ],
    };
    const first = await ok("họp, ghi chú, tập thể dục");
    expect(first.skipped).toEqual([]);
    expect(first.saved.map((s) => s.undo.type)).toEqual([
      "event",
      "note",
      "habitCheck",
    ]);
    expect(first.saved.map((s) => s.href)).toEqual([
      `/calendar?date=${tomorrow}`,
      "/notes",
      "/habits",
    ]);
    const second = await ok("họp, ghi chú, tập thể dục");
    expect(second.saved.map((s) => s.kind)).toEqual(["event", "note"]);
    expect(second.skipped).toMatchObject([{ reason: "Đã đánh dấu trước đó." }]);
    expect(
      await db.select().from(habitLogs).where(eq(habitLogs.habitId, habit.id)),
    ).toHaveLength(1);
    expect(
      await db.select().from(notes).where(eq(notes.userId, A.id)),
    ).toHaveLength(2);
  });

  it("mục lỗi được báo riêng, mục khác vẫn ghi", async () => {
    ai.outcome = {
      kind: "ok",
      items: [{ ...spend, amount: 99000 }, call],
    };
    const data = await ok("cafe 30k và mai gọi mẹ");
    expect(data.saved.map((s) => s.kind)).toEqual(["todo"]);
    expect(data.skipped).toHaveLength(1);
  });

  it("không dùng ví hay thói quen của người khác", async () => {
    const [wallet] = await db
      .insert(finAccounts)
      .values({ userId: B.id, name: "Ví bí mật", kind: "cash" })
      .returning({ id: finAccounts.id });
    ai.outcome = {
      kind: "ok",
      items: [{ ...spend, wallet: "Ví bí mật" }],
    };
    await ok("cafe 30k ví bí mật", { lastWalletId: wallet.id });
    const [txs] = await rows(A.id);
    expect(txs).toHaveLength(1);
    expect(txs[0].accountId).not.toBe(wallet.id);
    expect((ai.calls[0] as { wallets: string[] }).wallets).not.toContain(
      "Ví bí mật",
    );
    expect((await rows(B.id))[0]).toHaveLength(0);
  });

  it("thiếu khóa: không trừ lượt, không ghi", async () => {
    ai.enabled = false;
    expect(await run("cafe 30k")).toEqual({
      status: "error",
      reason: "missingKey",
    });
    expect(await attempts(A.id)).toBe(0);
    expect(ai.calls).toHaveLength(0);
  });

  it.each(["blocked", "truncated", "badFormat", "failed"])(
    "AI trả %s: không ghi gì, vẫn trừ lượt",
    async (kind) => {
      ai.outcome = { kind };
      expect(await run("cafe 30k")).toEqual({ status: "error", reason: kind });
      const [txs, tasks] = await rows(A.id);
      expect([...txs, ...tasks]).toEqual([]);
      expect(await attempts(A.id)).toBe(1);
    },
  );

  it("hết 50 lượt thì không gọi AI; người khác không bị ảnh hưởng", async () => {
    await db.insert(assistantAiAttempts).values(
      Array.from({ length: MAX_ASSISTANT_ASKS_PER_DAY - 1 }, () => ({
        userId: A.id,
      })),
    );
    const results = await Promise.all([run("cafe 30k"), run("cafe 30k")]);
    expect(results.map((r) => r.status).sort()).toEqual(["error", "ok"]);
    expect(ai.calls).toHaveLength(1);
    expect(await attempts(A.id)).toBe(MAX_ASSISTANT_ASKS_PER_DAY);
    asUser(B);
    await ok("cafe 30k");
  });

  it("câu rỗng, quá dài hoặc chưa đăng nhập: không gọi AI", async () => {
    for (const text of ["  ", "a".repeat(501)]) {
      const res = await runCommandAction({ text, defaultDate: today });
      expect(res.ok).toBe(false);
    }
    asUser(null);
    expect((await runCommandAction({ text: "x", defaultDate: today })).ok).toBe(
      false,
    );
    expect(ai.calls).toHaveLength(0);
  });
});

describe("log lỗi của runCommandAction", () => {
  it("thiếu bảng đếm lượt: log nêu bước và mã database, kể cả production", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("NODE_ENV", "production");
    await db.execute(
      sql`alter table assistant_ai_attempts rename to assistant_ai_attempts_off`,
    );
    try {
      asUser(A);
      expect(await run("cafe 30k")).toEqual({
        status: "error",
        reason: "failed",
      });
      expect(logged).toHaveBeenCalledOnce();
      const line = String(logged.mock.calls[0][1]);
      expect(JSON.parse(line)).toMatchObject({
        scope: "assistant.run",
        step: "giữ lượt",
        code: "42P01",
      });
      expect(line).not.toContain("cafe");
    } finally {
      await db.execute(
        sql`alter table assistant_ai_attempts_off rename to assistant_ai_attempts`,
      );
      vi.unstubAllEnvs();
      logged.mockRestore();
    }
  });
});
