import { and, gte, isNull, lte } from "drizzle-orm";
import { events } from "@/db/schema";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import { type EventRecord, sortEvents } from "./logic";
import { EVENT_COLORS, type EventColor } from "./schema";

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
  createdAt: Date;
}): EventRecord {
  const color: EventColor = (EVENT_COLORS as readonly string[]).includes(
    row.color,
  )
    ? (row.color as EventColor)
    : "green";
  return {
    ...row,
    startTime: row.startTime ? row.startTime.slice(0, 5) : null,
    endTime: row.endTime ? row.endTime.slice(0, 5) : null,
    color,
  };
}

/**
 * Lấy danh sách Sự kiện của người dùng chồng lên khoảng ngày `[from, to]` (`YYYY-MM-DD`):
 * `ownedBy(events, userId)`, chưa xóa mềm (`deleted_at IS NULL`), `start_date <= to AND end_date >= from` (AD-1).
 */
export async function listEventsInRange(
  userId: string,
  from: string,
  to: string,
): Promise<EventRecord[]> {
  if (from > to) return [];
  const rows = await db
    .select(eventSelectFields)
    .from(events)
    .where(
      and(
        ownedBy(events, userId),
        isNull(events.deletedAt),
        lte(events.startDate, to),
        gte(events.endDate, from),
      ),
    );
  return sortEvents(rows.map(normalizeRow));
}
