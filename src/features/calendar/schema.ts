import { z } from "zod";
import type { CalendarItemSource } from "@/lib/aggregate-types";
import { addDays } from "@/lib/dates";
import type { ViKey } from "@/lib/i18n/vi";
import { idSchema } from "@/lib/ownership";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const MIN_VIEW_DATE = "2000-01-01";
const MAX_VIEW_DATE = "2100-12-31";
const MAX_SPAN_DAYS = 366;

export const EVENT_COLORS = [
  "blue",
  "green",
  "purple",
  "pink",
  "orange",
  "yellow",
] as const;

export type EventColor = (typeof EVENT_COLORS)[number];

export type CalendarView = "month" | "week";

/**
 * Bảng cấu hình chip lọc theo loại Mục lịch trên `/calendar` (FR-12, Story 2.6).
 * Hiện tại chỉ có nguồn `calendar` ("Sự kiện"); các nguồn khác (`finance`, `habits`, `meals`)
 * sẽ thêm một dòng vào đây khi các Epic 3, 4, 6 hoàn thành.
 */
export const CALENDAR_TYPE_CHIPS: readonly {
  key: CalendarItemSource;
  labelKey: ViKey;
}[] = [{ key: "calendar", labelKey: "calendar.types.calendar" }] as const;

export type CalendarViewState = {
  view: CalendarView;
  date: string;
  types: CalendarItemSource[];
};

function isValidCalendarDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isDateInBounds(value: string): boolean {
  return (
    isValidCalendarDate(value) &&
    value >= MIN_VIEW_DATE &&
    value <= MAX_VIEW_DATE
  );
}

const viewDateSchema = z.string().trim().refine(isDateInBounds);
const viewModeSchema = z.enum(["month", "week"]);

function firstParam(
  value: string | string[] | undefined | null,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return typeof value === "string" ? value : undefined;
}

/**
 * Đọc tham số URL `?date=yyyy-MM-dd` của trang `/calendar` bằng Zod.
 * Ngày hỏng hoặc ngoài 2000-01-01..2100-12-31 rơi về `today` để không lỗi trang.
 */
export function parseCalendarDate(
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | null
    | undefined,
  today: string,
): string {
  let rawDate: string | undefined;
  if (searchParams instanceof URLSearchParams) {
    rawDate = searchParams.get("date") ?? undefined;
  } else if (searchParams && typeof searchParams === "object") {
    rawDate = firstParam(searchParams.date);
  }
  const parsed = viewDateSchema.safeParse(rawDate);
  return parsed.success ? parsed.data : today;
}

/**
 * Đọc tham số URL `?view=month|week&date=yyyy-MM-dd&types=...` của `/calendar` bằng Zod:
 * - `view`: mặc định `"month"`
 * - `date`: mặc định `today` (kẹp trong `2000-01-01..2100-12-31`)
 * - `types`: vắng = bật mọi loại trong `CALENDAR_TYPE_CHIPS`; `"none"` = tắt hết (`[]`);
 *   danh sách khóa cách nhau dấu phẩy lọc theo các khóa hợp lệ (nếu toàn khóa lạ hoặc rỗng thì về mặc định bật hết).
 */
export function parseCalendarView(
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | null
    | undefined,
  today: string,
): CalendarViewState {
  let rawView: string | undefined;
  let rawTypes: string | undefined;
  if (searchParams instanceof URLSearchParams) {
    rawView = searchParams.get("view") ?? undefined;
    rawTypes = searchParams.get("types") ?? undefined;
  } else if (searchParams && typeof searchParams === "object") {
    rawView = firstParam(searchParams.view);
    rawTypes = firstParam(searchParams.types);
  }

  const viewParsed = viewModeSchema.safeParse(rawView);
  const view: CalendarView = viewParsed.success ? viewParsed.data : "month";
  const date = parseCalendarDate(searchParams, today);

  const allTypes = CALENDAR_TYPE_CHIPS.map((c) => c.key);
  let types: CalendarItemSource[] = allTypes;
  if (typeof rawTypes === "string") {
    const trimmed = rawTypes.trim();
    if (trimmed === "none") {
      types = [];
    } else if (trimmed.length > 0) {
      const allowed = new Set<string>(allTypes);
      const picked: CalendarItemSource[] = [];
      for (const token of trimmed.split(",")) {
        const key = token.trim();
        if (
          allowed.has(key) &&
          !picked.includes(key as CalendarItemSource)
        ) {
          picked.push(key as CalendarItemSource);
        }
      }
      if (picked.length > 0) {
        types = picked;
      }
    }
  }

  return { view, date, types };
}

function optionalTimeField(errorKey: string) {
  return z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => {
      const s = typeof v === "string" ? v.trim() : "";
      if (!s) return null;
      return s.length === 8 && s.endsWith(":00") ? s.slice(0, 5) : s;
    })
    .refine((v) => v === null || TIME_RE.test(v), {
      message: errorKey,
    });
}

const optionalEndDateSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return s || null;
  })
  .refine((v) => v === null || isDateInBounds(v), {
    message: "calendar.errors.endDateInvalid",
  });

const optionalColorSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return s || "green";
  })
  .refine(
    (v): v is EventColor =>
      (EVENT_COLORS as readonly string[]).includes(v),
    { message: "calendar.errors.colorInvalid" },
  );

const optionalNoteSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return s || null;
  })
  .refine((v) => v === null || v.length <= 1000, {
    message: "calendar.errors.noteLength",
  });

const eventBaseObject = z.object({
  title: z
    .string({ error: "calendar.errors.titleLength" })
    .trim()
    .min(1, "calendar.errors.titleLength")
    .max(120, "calendar.errors.titleLength"),
  startDate: z
    .string({ error: "calendar.errors.startDateInvalid" })
    .trim()
    .refine(isDateInBounds, {
      message: "calendar.errors.startDateInvalid",
    }),
  endDate: optionalEndDateSchema,
  startTime: optionalTimeField("calendar.errors.startTimeInvalid"),
  endTime: optionalTimeField("calendar.errors.endTimeInvalid"),
  allDay: z.boolean().optional().default(false),
  color: optionalColorSchema,
  note: optionalNoteSchema,
});

function refineEventFields<
  T extends {
    startDate: string;
    endDate: string | null;
    startTime: string | null;
    endTime: string | null;
    allDay: boolean;
  },
>(data: T, ctx: z.RefinementCtx) {
  const effectiveEndDate = data.endDate ?? data.startDate;
  if (effectiveEndDate < data.startDate) {
    ctx.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "calendar.errors.endDateBeforeStart",
    });
  } else if (effectiveEndDate > addDays(data.startDate, MAX_SPAN_DAYS)) {
    ctx.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "calendar.errors.endDateTooFar",
    });
  }

  if (!data.allDay) {
    if (data.endTime !== null && data.startTime === null) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "calendar.errors.endTimeRequiresStart",
      });
    } else if (
      effectiveEndDate === data.startDate &&
      data.startTime !== null &&
      data.endTime !== null &&
      data.endTime <= data.startTime
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "calendar.errors.endTimeBeforeStart",
      });
    }
  }
}

function normalizeEventFields<
  T extends {
    startDate: string;
    endDate: string | null;
    startTime: string | null;
    endTime: string | null;
    allDay: boolean;
    color: EventColor;
  },
>(data: T) {
  return {
    ...data,
    endDate: data.endDate ?? data.startDate,
    startTime: data.allDay ? null : data.startTime,
    endTime: data.allDay ? null : data.endTime,
  };
}

export const eventSchema = eventBaseObject
  .superRefine(refineEventFields)
  .transform(normalizeEventFields);

export const updateEventSchema = eventBaseObject
  .extend({
    id: idSchema,
  })
  .superRefine(refineEventFields)
  .transform(normalizeEventFields);

export type EventInput = z.infer<typeof eventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
