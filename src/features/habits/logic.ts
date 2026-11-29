import { t } from "@/lib/i18n/vi";

// Logic thuần của Thói quen (AD-6). Danh sách Kiểu theo dõi và Kỳ nằm ở schema.ts.

export const HABIT_ICONS = [
  "book-open",
  "droplet",
  "dumbbell",
  "moon",
  "graduation-cap",
  "pencil",
  "heart",
  "sprout",
] as const;

export type HabitIcon = (typeof HABIT_ICONS)[number];
export type HabitKind = "check" | "duration" | "count" | "progress";
export type HabitPeriod = "day" | "week" | "month" | "year";

export type HabitRow = {
  id: string;
  name: string;
  kind: HabitKind;
  period: HabitPeriod;
  /** Số nguyên dương; Kiểu `duration` tính bằng phút. */
  targetValue: number;
  unit: string;
  icon: HabitIcon;
  color: import("@/lib/card-colors").CardColor;
};

/** Số ngày dài nhất của một Kỳ. */
const PERIOD_MAX_DAYS: Record<HabitPeriod, number> = {
  day: 1,
  week: 7,
  month: 31,
  year: 366,
};
const MAX_COUNT_TARGET = 1_000_000;

const formatCount = (n: number) => n.toLocaleString("vi-VN");

function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const parts: string[] = [];
  if (hours > 0) {
    parts.push(t("habits.target.hours").replace("{n}", formatCount(hours)));
  }
  if (minutes > 0 || hours === 0) {
    parts.push(t("habits.target.minutes").replace("{n}", String(minutes)));
  }
  return parts.join(" ");
}

/** `null` khi mục tiêu hợp lệ theo Kiểu theo dõi và Kỳ; ngược lại là câu báo lỗi tiếng Việt. */
export function validateHabitTarget(
  kind: HabitKind,
  period: HabitPeriod,
  target: number,
): string | null {
  if (!Number.isInteger(target) || target < 1) {
    return t("habits.errors.targetInvalid");
  }
  const periodLabel = t(`habits.periodNames.${period}` as const);
  if (kind === "check") {
    const max = PERIOD_MAX_DAYS[period];
    return target > max
      ? t("habits.errors.checkTooLarge")
          .replace("{period}", periodLabel)
          .replace("{max}", String(max))
      : null;
  }
  if (kind === "duration") {
    const max = PERIOD_MAX_DAYS[period] * 24 * 60;
    return target > max
      ? t("habits.errors.durationTooLarge")
          .replace("{period}", periodLabel)
          .replace("{max}", formatMinutes(max))
      : null;
  }
  return target > MAX_COUNT_TARGET
    ? t("habits.errors.countTooLarge").replace(
        "{max}",
        formatCount(MAX_COUNT_TARGET),
      )
    : null;
}

/** Dòng mục tiêu trên thẻ, ví dụ "10 giờ mỗi tuần", "8 ly mỗi ngày". */
export function describeHabitTarget(
  habit: Pick<HabitRow, "kind" | "period" | "targetValue" | "unit">,
): string {
  const amount =
    habit.kind === "duration"
      ? formatMinutes(habit.targetValue)
      : `${formatCount(habit.targetValue)} ${habit.unit}`;
  return t("habits.target.perPeriod")
    .replace("{amount}", amount)
    .replace("{period}", t(`habits.periodNames.${habit.period}` as const));
}

/** Tách tổng số phút đã lưu về hai ô giờ và phút của biểu mẫu. */
export function splitDurationMinutes(total: number): {
  hours: string;
  minutes: string;
} {
  return { hours: String(Math.floor(total / 60)), minutes: String(total % 60) };
}

/** Chỉ nhận chữ số: "1.5" hay "1.000" không được hiểu thành số khác. Ô trống là 0. */
function parseDigits(raw: string): number {
  const value = raw.trim();
  if (!value) return 0;
  return /^\d+$/.test(value) ? Number(value) : Number.NaN;
}

/** Đổi các ô mục tiêu của biểu mẫu sang giá trị lưu (`duration` là phút) kèm lỗi theo ô. */
export function readHabitTarget(input: {
  kind: HabitKind;
  period: HabitPeriod;
  target: string;
  hours: string;
  minutes: string;
}): {
  targetValue: number;
  errors: { targetValue?: string; minutes?: string };
} {
  const errors: { targetValue?: string; minutes?: string } = {};
  let targetValue: number;
  if (input.kind === "duration") {
    const hours = parseDigits(input.hours);
    const minutes = parseDigits(input.minutes);
    if (Number.isNaN(hours)) errors.targetValue = t("habits.errors.numberOnly");
    if (Number.isNaN(minutes)) errors.minutes = t("habits.errors.numberOnly");
    else if (minutes > 59) errors.minutes = t("habits.errors.minutesRange");
    targetValue = hours * 60 + minutes;
  } else if (input.kind === "check" && input.period === "day") {
    targetValue = 1;
  } else {
    targetValue = parseDigits(input.target);
    if (Number.isNaN(targetValue)) {
      errors.targetValue = t("habits.errors.numberOnly");
    }
  }
  if (!errors.targetValue && !errors.minutes) {
    const message = validateHabitTarget(input.kind, input.period, targetValue);
    if (message) errors.targetValue = message;
  }
  return { targetValue, errors };
}
