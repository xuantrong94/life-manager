import { z } from "zod";
import { addDays } from "@/lib/dates";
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
