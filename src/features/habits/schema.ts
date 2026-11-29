import { z } from "zod";
import { CARD_COLORS, type CardColor } from "@/lib/card-colors";
import { t } from "@/lib/i18n/vi";
import { idSchema } from "@/lib/ownership";
import {
  HABIT_ICONS,
  type HabitKind,
  type HabitPeriod,
  validateHabitTarget,
} from "./logic";

export const HABIT_KIND_VALUES = [
  "check",
  "duration",
  "count",
  "progress",
] as const satisfies readonly HabitKind[];

export const HABIT_PERIOD_VALUES = [
  "day",
  "week",
  "month",
  "year",
] as const satisfies readonly HabitPeriod[];

export const HABIT_NAME_MAX = 40;
export const HABIT_UNIT_MAX = 20;
export const MAX_HABITS_PER_USER = 100;

/** Chuẩn hóa tên và đơn vị: Unicode dựng sẵn (NFC), bỏ khoảng trắng thừa. Dùng cả ở client và server. */
export function normalizeHabitText(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

const objectError = { error: () => t("common.errors.generic") };

// Thông báo là chữ tiếng Việt sẵn (giới hạn mục tiêu có tham số nên không dùng khóa).
const habitFields = {
  name: z
    .string({ error: () => t("habits.errors.nameLength") })
    .transform(normalizeHabitText)
    .refine((v) => v.length >= 1 && v.length <= HABIT_NAME_MAX, {
      error: () => t("habits.errors.nameLength"),
    }),
  kind: z.enum(HABIT_KIND_VALUES, {
    error: () => t("habits.errors.kindInvalid"),
  }),
  period: z.enum(HABIT_PERIOD_VALUES, {
    error: () => t("habits.errors.periodInvalid"),
  }),
  targetValue: z.number({ error: () => t("habits.errors.targetInvalid") }),
  unit: z
    .string({ error: () => t("habits.errors.unitLength") })
    .transform(normalizeHabitText)
    .default(""),
  icon: z.enum(HABIT_ICONS, { error: () => t("habits.errors.iconInvalid") }),
  color: z.enum(Object.keys(CARD_COLORS) as [CardColor, ...CardColor[]], {
    error: () => t("habits.errors.colorInvalid"),
  }),
};

type Values = {
  kind: HabitKind;
  period: HabitPeriod;
  targetValue: number;
  unit: string;
};

function checkByKind(v: Values, ctx: z.RefinementCtx) {
  const targetError = validateHabitTarget(v.kind, v.period, v.targetValue);
  if (targetError) {
    ctx.addIssue({
      code: "custom",
      path: ["targetValue"],
      message: targetError,
    });
  }
  const typedUnit = v.kind === "count" || v.kind === "progress";
  if (typedUnit && (v.unit.length < 1 || v.unit.length > HABIT_UNIT_MAX)) {
    ctx.addIssue({
      code: "custom",
      path: ["unit"],
      message: t("habits.errors.unitLength"),
    });
  }
}

/** `check` và `duration` có đơn vị cố định. */
function withFixedUnit<T extends Values>(v: T): T {
  if (v.kind === "check") return { ...v, unit: t("habits.units.times") };
  if (v.kind === "duration") return { ...v, unit: t("habits.units.minutes") };
  return v;
}

export const habitSchema = z
  .object(habitFields, objectError)
  .superRefine(checkByKind)
  .transform(withFixedUnit);

export const updateHabitSchema = z
  .object({ id: idSchema, ...habitFields }, objectError)
  .superRefine(checkByKind)
  .transform(withFixedUnit);

export const HABIT_NOTE_MAX = 200;

export const HABIT_TABS = ["today", "list"] as const;
export type HabitTab = (typeof HABIT_TABS)[number];

/** Tab của /habits theo `?tab=`; thiếu hoặc lạ thì là Hôm nay. */
export function parseHabitTab(value: string | string[] | undefined): HabitTab {
  return value === "list" ? "list" : "today";
}

/** Ghi chú: dạng NFC, bỏ khoảng trắng hai đầu; trống thì là `null`. */
const noteSchema = z
  .string({ error: () => t("habits.log.errors.noteLength") })
  .transform((v) => v.normalize("NFC").trim())
  .refine((v) => v.length <= HABIT_NOTE_MAX, {
    error: () => t("habits.log.errors.noteLength"),
  })
  .transform((v) => v || null);

/** Giới hạn số lượng phụ thuộc Kiểu theo dõi nên kiểm ở action bằng validateHabitLogValue. */
export const habitLogSchema = z.object(
  {
    habitId: idSchema,
    value: z.number({ error: () => t("common.errors.generic") }),
    note: noteSchema.optional(),
  },
  objectError,
);

export const habitCheckSchema = z.object(
  {
    habitId: idSchema,
    done: z.boolean({ error: () => t("common.errors.generic") }),
    /** Không truyền thì giữ nguyên ghi chú đang có. */
    note: noteSchema.optional(),
  },
  objectError,
);

export const habitLogIdSchema = z.object({ id: idSchema }, objectError);

/** Đường dẫn tới một tab của /habits. */
export function habitTabHref(tab: HabitTab): string {
  return tab === "list" ? "/habits?tab=list" : "/habits";
}

/** Đường dẫn trang chi tiết; `from` để liên kết quay lại về đúng tab. */
export function habitDetailHref(id: string, from: HabitTab): string {
  return from === "list" ? `/habits/${id}?from=list` : `/habits/${id}`;
}
