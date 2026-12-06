import { and, gte, isNotNull, isNull, lte, or } from "drizzle-orm";
import { events } from "@/db/schema";
import type { SearchHit } from "@/lib/aggregate-types";
import { addDays } from "@/lib/dates";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import { toSearchKey } from "@/lib/search-key";
import {
  describeEventRepeat,
  type EventRecord,
  nextEventOccurrenceDate,
  sortEvents,
} from "./logic";
import { EVENT_COLORS, type EventColor, type EventRepeat } from "./schema";

const VALID_EVENT_REPEATS: readonly EventRepeat[] = [
  "daily",
  "weekly",
  "monthly",
  "yearly",
];

const eventSelectFields = {
  id: events.id,
  title: events.title,
  startDate: events.startDate,
  endDate: events.endDate,
  startTime: events.startTime,
  endTime: events.endTime,
  allDay: events.allDay,
  color: events.color,
  note: events.note,
  repeat: events.repeat,
  repeatDays: events.repeatDays,
  repeatUntil: events.repeatUntil,
  createdAt: events.createdAt,
};

function normalizeRow(row: {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  allDay: boolean;
  color: string;
  note: string | null;
  repeat: string | null;
  repeatDays: number[] | null;
  repeatUntil: string | null;
  createdAt: Date;
}): EventRecord {
  const color: EventColor = (EVENT_COLORS as readonly string[]).includes(
    row.color,
  )
    ? (row.color as EventColor)
    : "green";
  const repeat: EventRepeat | null =
    row.repeat &&
    (VALID_EVENT_REPEATS as readonly string[]).includes(row.repeat)
      ? (row.repeat as EventRepeat)
      : null;
  return {
    ...row,
    startTime: row.startTime ? row.startTime.slice(0, 5) : null,
    endTime: row.endTime ? row.endTime.slice(0, 5) : null,
    color,
    repeat,
    repeatDays: repeat === "weekly" ? (row.repeatDays ?? []) : null,
    repeatUntil: repeat ? (row.repeatUntil ?? null) : null,
  };
}

/**
 * Lấy danh sách Sự kiện (đơn và lặp) của người dùng có thể xuất hiện trong khoảng ngày `[from, to]` (`YYYY-MM-DD`):
 * - `ownedBy(events, userId)` và chưa xóa mềm (`deleted_at IS NULL`) (AD-1)
 * - Sự kiện đơn (`repeat IS NULL`): `start_date <= to AND end_date >= from`
 * - Sự kiện lặp (`repeat IS NOT NULL`): `start_date <= to AND (repeat_until IS NULL OR repeat_until >= addDays(from, -366))`
 */
export async function listEventsInRange(
  userId: string,
  from: string,
  to: string,
): Promise<EventRecord[]> {
  if (from > to) return [];
  const earliestRepeatUntil = addDays(from, -366);
  const rows = await db
    .select(eventSelectFields)
    .from(events)
    .where(
      and(
        ownedBy(events, userId),
        isNull(events.deletedAt),
        or(
          and(
            isNull(events.repeat),
            lte(events.startDate, to),
            gte(events.endDate, from),
          ),
          and(
            isNotNull(events.repeat),
            lte(events.startDate, to),
            or(
              isNull(events.repeatUntil),
              gte(events.repeatUntil, earliestRepeatUntil),
            ),
          ),
        ),
      ),
    );
  return sortEvents(rows.map(normalizeRow));
}

/**
 * Sự kiện chưa xóa của người dùng có tiêu đề hoặc ghi chú khớp từ khóa (FR-41). Chuỗi lặp là một dòng,
 * trỏ tới lần gần nhất; ngày gần `today` đứng trước.
 */
export async function searchEvents(
  userId: string,
  query: string,
  today: string,
): Promise<SearchHit[]> {
  const key = toSearchKey(query);
  if (!key) return [];
  const rows = await db
    .select(eventSelectFields)
    .from(events)
    .where(and(ownedBy(events, userId), isNull(events.deletedAt)));
  const distance = (date: string) =>
    Math.abs(Date.parse(date) - Date.parse(today));
  return rows
    .filter(
      (row) =>
        toSearchKey(row.title).includes(key) ||
        toSearchKey(row.note ?? "").includes(key),
    )
    .map((row) => {
      const event = normalizeRow(row);
      const date = nextEventOccurrenceDate(event, today);
      return {
        source: "calendar" as const,
        sourceId: event.id,
        title: event.title,
        href: `/calendar?date=${date}&edit=${event.id}`,
        date,
        time: event.allDay ? null : event.startTime,
        repeatLabel: event.repeat ? describeEventRepeat(event) : null,
        snippet: toSearchKey(event.note ?? "").includes(key) ? event.note : null,
      };
    })
    .sort(
      (a, b) =>
        distance(a.date) - distance(b.date) ||
        a.title.localeCompare(b.title, "vi"),
    );
}
