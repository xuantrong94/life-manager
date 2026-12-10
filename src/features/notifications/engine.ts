import { expandEventOccurrences } from "@/features/calendar/logic";
import { listEventsInRange } from "@/features/calendar/queries";
import { listHabitsToday } from "@/features/habits/queries";
import { listTodosForView } from "@/features/todo/queries";
import { DEFAULT_TIMEZONE, toLocalDate } from "@/lib/dates";
import {
  type NotificationType,
  type PlannedNotification,
  isQuietNow,
  planEventReminders,
  planHabitDigest,
  planTodoDigest,
} from "./logic";
import {
  claimNotification,
  getPrefsView,
  listDeliverableUsers,
  markChannelBlocked,
  releaseNotification,
} from "./queries";
import { sendTelegramMessage } from "./telegram";

export type RunSummary = {
  users: number;
  sent: number;
  duplicates: number;
  failed: number;
};

type Collector = (
  userId: string,
  option: number | string,
  now: Date,
  today: string,
) => Promise<PlannedNotification[]>;

/** Mỗi loại một bộ thu thập; dùng lại truy vấn có phạm vi người dùng của feature nguồn (AD-1). */
const collectors: Record<NotificationType, Collector> = {
  event_upcoming: async (userId, option, now, today) => {
    const events = await listEventsInRange(userId, today, today);
    const occurrences = events.flatMap((e) =>
      expandEventOccurrences(e, today, today),
    );
    return planEventReminders(occurrences, now, Number(option));
  },
  todo_due: async (userId, option, now, today) => {
    const [todayTodos, overdue] = await Promise.all([
      listTodosForView(userId, { date: today, filter: null }, today),
      listTodosForView(userId, { date: today, filter: "overdue" }, today),
    ]);
    return planTodoDigest(
      todayTodos.filter((x) => !x.done).map((x) => x.title),
      overdue.filter((x) => !x.done).map((x) => x.title),
      now,
      String(option),
    );
  },
  habit_pending: async (userId, option, now, today) => {
    const habits = await listHabitsToday(userId, today);
    return planHabitDigest(
      habits.filter((h) => !h.doneToday).map((h) => h.name),
      now,
      String(option),
    );
  },
};

/** Quét mọi người dùng đang bật thông báo và gửi các tin tới mốc (gọi từ `/api/cron/notify`). */
export async function runNotifications(
  now: Date = new Date(),
): Promise<RunSummary> {
  const summary: RunSummary = { users: 0, sent: 0, duplicates: 0, failed: 0 };
  const targets = await listDeliverableUsers();
  const today = toLocalDate(now, DEFAULT_TIMEZONE);
  for (const { userId, chatId } of targets) {
    summary.users += 1;
    try {
      const prefs = await getPrefsView(userId);
      if (isQuietNow(now, prefs.quiet.enabled ? prefs.quiet : null)) continue;
      const planned: PlannedNotification[] = [];
      for (const p of prefs.types) {
        if (!p.enabled) continue;
        planned.push(...(await collectors[p.type](userId, p.option, now, today)));
      }
      for (const item of planned) {
        const claimed = await claimNotification(
          userId,
          item.type,
          item.sourceId,
          item.slot,
        );
        if (!claimed) {
          summary.duplicates += 1;
          continue;
        }
        const res = await sendTelegramMessage(chatId, item.text);
        if (res.ok) {
          summary.sent += 1;
          continue;
        }
        summary.failed += 1;
        if (res.blocked) {
          await markChannelBlocked(userId);
          break;
        }
        await releaseNotification(userId, item.type, item.sourceId, item.slot);
      }
    } catch {
      summary.failed += 1;
    }
  }
  return summary;
}
