"use server";

import { and, count, gt, lt, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { logAiFailure } from "@/lib/ai-log";
import { assistantAiAttempts } from "@/db/schema";
import { createEventAction } from "@/features/calendar/actions";
import { createTransactionAction } from "@/features/finance/actions";
import {
  ensureFinanceDefaults,
  listActiveCategories,
  listActiveWallets,
} from "@/features/finance/queries";
import { logHabitAction, setHabitCheckAction } from "@/features/habits/actions";
import { listHabits } from "@/features/habits/queries";
import { saveNoteAction } from "@/features/notes/actions";
import { createTodoAction } from "@/features/todo/actions";
import { fail, ok, safeAction, type ActionResult } from "@/lib/action-result";
import { toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { t, type ViKey } from "@/lib/i18n/vi";
import { ownedBy } from "@/lib/ownership";
import { analyzeCommand, hasAssistantAiKey } from "./ai";
import { resolveCommandItems, type CommandWrite } from "./logic";
import {
  commandInputSchema,
  MAX_ASSISTANT_ASKS_PER_DAY,
  type CommandResult,
  type SavedCommandItem,
} from "./schema";

/** Giữ một lượt (khóa theo người dùng để gọi đồng thời không vượt mốc); false khi đã hết. */
async function takeAssistantSlot(userId: string): Promise<boolean> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${`${userId}:assistant`}))`,
    );
    const since = sql`now() - interval '24 hours'`;
    await tx
      .delete(assistantAiAttempts)
      .where(
        and(
          ownedBy(assistantAiAttempts, userId),
          lt(assistantAiAttempts.createdAt, since),
        ),
      );
    const [{ used }] = await tx
      .select({ used: count() })
      .from(assistantAiAttempts)
      .where(
        and(
          ownedBy(assistantAiAttempts, userId),
          gt(assistantAiAttempts.createdAt, since),
        ),
      );
    if (used >= MAX_ASSISTANT_ASKS_PER_DAY) return false;
    await tx.insert(assistantAiAttempts).values({ userId });
    return true;
  });
}

type WriteOutcome = SavedCommandItem | { reason: string; done?: boolean };

/** Ghi một mục bằng Server Action sẵn có của đúng khu vực (giữ nguyên kiểm lỗi và cách ly). */
async function writeItem(write: CommandWrite): Promise<WriteOutcome> {
  const { kind, tag, title, details } = write;
  const label = { kind, tag, title, details };
  switch (write.kind) {
    case "transaction": {
      const res = await createTransactionAction(write.input);
      if (!res.ok) return { reason: res.error.message };
      const { id } = res.data;
      return {
        ...label,
        id,
        href: `/finance?tab=transactions&month=${write.input.date.slice(0, 7)}`,
        undo: { type: "transaction", id },
      };
    }
    case "event": {
      const res = await createEventAction(write.input);
      if (!res.ok) return { reason: res.error.message };
      const { id } = res.data;
      return {
        ...label,
        id,
        href: `/calendar?date=${write.input.startDate}`,
        undo: { type: "event", id },
      };
    }
    case "todo": {
      const res = await createTodoAction(write.input);
      if (!res.ok) return { reason: res.error.message };
      const { id } = res.data;
      return {
        ...label,
        id,
        href: `/todo?date=${write.input.dueDate}`,
        undo: { type: "todo", id },
      };
    }
    case "habit": {
      const { habitId, value } = write;
      const href = "/habits";
      if (value === null) {
        const res = await setHabitCheckAction({ habitId, done: true });
        if (!res.ok) return { reason: res.error.message };
        // Dấu có sẵn không thuộc lần ghi này nên không đưa vào Hoàn tác.
        if (!res.data.changed) {
          return { reason: t("assistant.skip.habitDone"), done: true };
        }
        return {
          ...label,
          id: habitId,
          href,
          undo: { type: "habitCheck", habitId },
        };
      }
      const res = await logHabitAction({ habitId, value });
      if (!res.ok) return { reason: res.error.message };
      const { id } = res.data;
      return { ...label, id, href, undo: { type: "habitLog", id } };
    }
    case "note": {
      const res = await saveNoteAction({ id: randomUUID(), ...write.input });
      if (!res.ok) return { reason: res.error.message };
      const { id } = res.data;
      return {
        ...label,
        id,
        href: "/notes",
        undo: { type: "note", id },
      };
    }
  }
}

/**
 * Phân tích một câu bằng AI rồi ghi ngay (FR-49, FR-51; AD-11: bấm gửi là ý định ghi, chỉ tạo mới).
 * Thiếu khóa thì không trừ lượt; hết lượt hoặc AI lỗi thì không ghi gì.
 * Ghi từng mục: mục lỗi nằm trong `skipped`, mục khác vẫn giữ.
 */
export async function runCommandAction(
  input: unknown,
): Promise<ActionResult<CommandResult>> {
  return safeAction<CommandResult>(async (user) => {
    const parsed = commandInputSchema.safeParse(input);
    if (!parsed.success) {
      return fail(t(parsed.error.issues[0].message as ViKey));
    }
    const { text, defaultDate, lastWalletId } = parsed.data;
    const failed = (
      reason: Extract<CommandResult, { status: "error" }>["reason"],
    ) => ok<CommandResult>({ status: "error", reason });

    const startedAt = Date.now();
    let step = "chuẩn bị dữ liệu";
    try {
      if (!hasAssistantAiKey()) return failed("missingKey");
      await ensureFinanceDefaults(user.id);
      const [categories, wallets, habits] = await Promise.all([
        listActiveCategories(user.id),
        listActiveWallets(user.id),
        listHabits(user.id),
      ]);
      step = "giữ lượt";
      if (!(await takeAssistantSlot(user.id))) return failed("limit");
      step = "phân tích câu";

      const today = toLocalDate(new Date());
      const names = (list: readonly { name: string }[]) =>
        list.map((x) => x.name);
      const outcome = await analyzeCommand({
        text,
        today,
        defaultDate,
        expenseCategories: names(
          categories.filter((c) => c.kind === "expense"),
        ),
        incomeCategories: names(categories.filter((c) => c.kind === "income")),
        wallets: names(wallets),
        habits: names(habits),
      });
      if (outcome.kind !== "ok") return failed(outcome.kind);

      step = "ghi dữ liệu";
      const { writes, skipped } = resolveCommandItems(outcome.items, {
        text,
        today,
        defaultDate,
        lastWalletId,
        categories,
        wallets,
        habits,
      });
      const saved: SavedCommandItem[] = [];
      for (const write of writes) {
        let result: WriteOutcome;
        try {
          result = await writeItem(write);
        } catch (error) {
          logAiFailure({
            scope: "assistant.write",
            step: write.kind,
            kind: "failed",
            error,
            secrets: [text, write.source],
          });
          result = { reason: t("assistant.skip.failed") };
        }
        if ("reason" in result) {
          skipped.push({ source: write.source, ...result });
        } else {
          saved.push(result);
        }
      }
      return ok({ status: "ok", saved, skipped });
    } catch (error) {
      logAiFailure({
        scope: "assistant.run",
        step,
        kind: "failed",
        startedAt,
        error,
        secrets: [text],
      });
      return failed("failed");
    }
  });
}
