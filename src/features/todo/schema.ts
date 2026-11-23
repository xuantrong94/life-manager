import { z } from "zod";
import { idSchema } from "@/lib/ownership";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const MIN_VIEW_DATE = "2000-01-01";
const MAX_VIEW_DATE = "2100-12-31";

export const TODO_FILTERS = ["today", "upcoming", "overdue", "done"] as const;
export type TodoFilter = (typeof TODO_FILTERS)[number];

export type TodoView = {
  date: string;
  filter: TodoFilter | null;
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

const viewDateSchema = z
  .string()
  .trim()
  .refine(
    (v) =>
      isValidCalendarDate(v) && v >= MIN_VIEW_DATE && v <= MAX_VIEW_DATE,
  );

const viewFilterSchema = z.enum(TODO_FILTERS);

function firstParam(
  value: string | string[] | undefined | null,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return typeof value === "string" ? value : undefined;
}

/**
 * Đọc tham số URL `?date=yyyy-MM-dd&filter=today|upcoming|overdue|done` bằng Zod.
 * Ngày hỏng hoặc ngoài 2000-01-01..2100-12-31 rơi về `today`; filter lạ rơi về `null`.
 */
export function parseTodoView(
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | null
    | undefined,
  today: string,
): TodoView {
  let rawDate: string | undefined;
  let rawFilter: string | undefined;
  if (searchParams instanceof URLSearchParams) {
    rawDate = searchParams.get("date") ?? undefined;
    rawFilter = searchParams.get("filter") ?? undefined;
  } else if (searchParams && typeof searchParams === "object") {
    rawDate = firstParam(searchParams.date);
    rawFilter = firstParam(searchParams.filter);
  }
  const dateParsed = viewDateSchema.safeParse(rawDate);
  const filterParsed = viewFilterSchema.safeParse(rawFilter);
  return {
    date: dateParsed.success ? dateParsed.data : today,
    filter: filterParsed.success ? filterParsed.data : null,
  };
}

const optionalTimeSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    if (!s) return null;
    // PostgreSQL time có thể trả HH:mm:ss; chuẩn hóa về HH:mm trước khi kiểm.
    return s.length === 8 && s.endsWith(":00") ? s.slice(0, 5) : s;
  })
  .refine((v) => v === null || TIME_RE.test(v), {
    message: "todo.errors.dueTimeInvalid",
  });

const optionalDurationSchema = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return v;
    const s = v.trim();
    if (!s) return null;
    if (!/^-?\d+$/.test(s)) return Number.NaN;
    return Number(s);
  })
  .refine(
    (v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 1440),
    { message: "todo.errors.durationRange" },
  );

const optionalTagSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return s || null;
  })
  .refine((v) => v === null || v.length <= 30, {
    message: "todo.errors.tagLength",
  });

export const todoSchema = z.object({
  title: z
    .string({ error: "todo.errors.titleLength" })
    .trim()
    .min(1, "todo.errors.titleLength")
    .max(120, "todo.errors.titleLength"),
  dueDate: z
    .string({ error: "todo.errors.dueDateInvalid" })
    .trim()
    .refine(isValidCalendarDate, { message: "todo.errors.dueDateInvalid" }),
  dueTime: optionalTimeSchema,
  durationMin: optionalDurationSchema,
  tag: optionalTagSchema,
});

export const updateTodoSchema = todoSchema.extend({
  id: idSchema,
});

export const toggleTodoSchema = z.object({
  id: idSchema,
  done: z.boolean({ error: "todo.toasts.saveFailed" }),
});

export type TodoInput = z.infer<typeof todoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type ToggleTodoInput = z.infer<typeof toggleTodoSchema>;
