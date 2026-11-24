import { z } from "zod";
import { idSchema } from "@/lib/ownership";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const MIN_VIEW_DATE = "2000-01-01";
const MAX_VIEW_DATE = "2100-12-31";

export const TODO_FILTERS = ["today", "upcoming", "overdue", "done"] as const;
export type TodoFilter = (typeof TODO_FILTERS)[number];

export const TODO_REPEATS = ["daily", "weekly"] as const;
export type TodoRepeat = (typeof TODO_REPEATS)[number];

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

function isDateInBounds(value: string): boolean {
  return (
    isValidCalendarDate(value) &&
    value >= MIN_VIEW_DATE &&
    value <= MAX_VIEW_DATE
  );
}

const viewDateSchema = z.string().trim().refine(isDateInBounds);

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

const optionalRepeatSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    if (!s || s === "none") return null;
    return s;
  })
  .refine(
    (v): v is TodoRepeat | null =>
      v === null || v === "daily" || v === "weekly",
    { message: "todo.errors.repeatInvalid" },
  );

const optionalRepeatDaysSchema = z
  .union([z.array(z.number()), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    if (v === null || v === undefined) return null;
    return v;
  })
  .refine(
    (v) =>
      v === null ||
      v.every((n) => Number.isInteger(n) && n >= 1 && n <= 7),
    { message: "todo.errors.repeatDaysRequired" },
  )
  .transform((v) =>
    v === null ? null : Array.from(new Set(v)).sort((a, b) => a - b),
  );

const optionalRepeatUntilSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .optional()
  .transform((v) => {
    const s = typeof v === "string" ? v.trim() : "";
    return s || null;
  })
  .refine((v) => v === null || isDateInBounds(v), {
    message: "todo.errors.repeatUntilInvalid",
  });

const todoBaseObject = z.object({
  title: z
    .string({ error: "todo.errors.titleLength" })
    .trim()
    .min(1, "todo.errors.titleLength")
    .max(120, "todo.errors.titleLength"),
  dueDate: z
    .string({ error: "todo.errors.dueDateInvalid" })
    .trim()
    .refine(isDateInBounds, { message: "todo.errors.dueDateInvalid" }),
  dueTime: optionalTimeSchema,
  durationMin: optionalDurationSchema,
  tag: optionalTagSchema,
  repeat: optionalRepeatSchema,
  repeatDays: optionalRepeatDaysSchema,
  repeatUntil: optionalRepeatUntilSchema,
});

function refineTodoRecurrence<
  T extends {
    dueDate: string;
    repeat: TodoRepeat | null;
    repeatDays: number[] | null;
    repeatUntil: string | null;
  },
>(data: T, ctx: z.RefinementCtx) {
  if (data.repeat === "weekly") {
    if (!data.repeatDays || data.repeatDays.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["repeatDays"],
        message: "todo.errors.repeatDaysRequired",
      });
    }
  } else if (data.repeatDays && data.repeatDays.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["repeatDays"],
      message: "todo.errors.repeatInvalid",
    });
  }
  if (data.repeat === null && data.repeatUntil !== null) {
    ctx.addIssue({
      code: "custom",
      path: ["repeatUntil"],
      message: "todo.errors.repeatInvalid",
    });
  }
  if (
    data.repeat !== null &&
    data.repeatUntil !== null &&
    data.repeatUntil < data.dueDate
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["repeatUntil"],
      message: "todo.errors.repeatUntilBeforeStart",
    });
  }
}

function normalizeTodoRecurrence<
  T extends {
    repeat: TodoRepeat | null;
    repeatDays: number[] | null;
    repeatUntil: string | null;
  },
>(data: T): T {
  return {
    ...data,
    repeatDays: data.repeat === "weekly" ? data.repeatDays : null,
    repeatUntil: data.repeat ? data.repeatUntil : null,
  };
}

export const todoSchema = todoBaseObject
  .superRefine(refineTodoRecurrence)
  .transform(normalizeTodoRecurrence);

export const updateTodoSchema = todoBaseObject
  .extend({
    id: idSchema,
  })
  .superRefine(refineTodoRecurrence)
  .transform(normalizeTodoRecurrence);

export const toggleTodoSchema = z.object({
  id: idSchema,
  done: z.boolean({ error: "todo.toasts.saveFailed" }),
  date: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => {
      const s = typeof v === "string" ? v.trim() : "";
      return s || undefined;
    })
    .refine((v) => v === undefined || isDateInBounds(v), {
      message: "todo.errors.dueDateInvalid",
    }),
});

export const reorderTodosSchema = z
  .array(idSchema, { error: "todo.errors.reorderInvalid" })
  .min(1, "todo.errors.reorderInvalid")
  .max(200, "todo.errors.reorderInvalid")
  .refine((ids) => new Set(ids).size === ids.length, {
    message: "todo.errors.reorderInvalid",
  });

export type TodoInput = z.infer<typeof todoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type ToggleTodoInput = z.infer<typeof toggleTodoSchema>;
export type ReorderTodosInput = z.infer<typeof reorderTodosSchema>;
