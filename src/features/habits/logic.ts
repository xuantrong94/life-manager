import {
  addDays,
  formatWeekdayDayMonth,
  isoWeekday,
  startOfMonth,
  startOfWeek,
} from "@/lib/dates";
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

export type HabitPreset = "study" | "reading" | "custom";

export type HabitRow = {
  id: string;
  /** Mẫu đã dùng khi tạo; không đổi khi sửa. */
  preset: HabitPreset;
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

/** Giới hạn của một Bản ghi. */
const HABIT_LOG_MAX_MINUTES = 24 * 60;
const HABIT_LOG_MAX_COUNT = 10_000;
/** Số lượng điền sẵn trong sheet Ghi chú. */
export const HABIT_LOG_DEFAULT_MINUTES = 30;

/** Thói quen ở tab Hôm nay: tổng Kỳ hiện tại và Bản ghi đánh dấu của hôm nay. */
export type HabitTodayRow = HabitRow & {
  total: number;
  doneToday: boolean;
  /** Ghi chú của Bản ghi hôm nay; chỉ có với Kiểu `check`. */
  todayNote: string | null;
};

/** Ngày đầu của Kỳ chứa `today` (tuần bắt đầu thứ Hai). */
export function habitPeriodStart(period: HabitPeriod, today: string): string {
  if (period === "week") return startOfWeek(today);
  if (period === "month") return startOfMonth(today);
  if (period === "year") return `${today.slice(0, 4)}-01-01`;
  return today;
}

/** Tổng Bản ghi trong Kỳ hiện tại, tính đến hết `today`. */
export function periodProgress(
  habit: Pick<HabitRow, "period" | "targetValue">,
  logs: readonly { date: string; value: number }[],
  today: string,
): { total: number; target: number; reached: boolean } {
  const start = habitPeriodStart(habit.period, today);
  const total = logs.reduce(
    (sum, log) =>
      log.date >= start && log.date <= today ? sum + log.value : sum,
    0,
  );
  return {
    total,
    target: habit.targetValue,
    reached: total >= habit.targetValue,
  };
}

type StreakHabit = Pick<HabitRow, "period" | "targetValue">;
type DatedValue = { date: string; value: number };

/** Mốc đầu các Kỳ đã đạt mục tiêu, chỉ tính Bản ghi đến hết `today`. */
function reachedPeriods(
  habit: StreakHabit,
  logs: readonly DatedValue[],
  today: string,
): Set<string> {
  const totals = new Map<string, number>();
  for (const log of logs) {
    if (log.date > today) continue;
    const start = habitPeriodStart(habit.period, log.date);
    totals.set(start, (totals.get(start) ?? 0) + log.value);
  }
  const reached = new Set<string>();
  for (const [start, total] of totals) {
    if (total >= habit.targetValue) reached.add(start);
  }
  return reached;
}

/** Mốc đầu Kỳ liền trước; `null` khi không lùi được nữa (`addDays` kẹp ở ngày nhỏ nhất). */
function previousPeriodStart(
  period: HabitPeriod,
  start: string,
): string | null {
  const previous = habitPeriodStart(period, addDays(start, -1));
  return previous < start ? previous : null;
}

/** Số Kỳ liên tiếp đạt mục tiêu tính đến nay. Kỳ đang dở chưa đạt thì chưa làm đứt chuỗi. */
export function currentStreak(
  habit: StreakHabit,
  logs: readonly DatedValue[],
  today: string,
): number {
  const reached = reachedPeriods(habit, logs, today);
  let start: string | null = habitPeriodStart(habit.period, today);
  if (!reached.has(start)) start = previousPeriodStart(habit.period, start);
  let count = 0;
  while (start !== null && reached.has(start)) {
    count += 1;
    start = previousPeriodStart(habit.period, start);
  }
  return count;
}

/** Đoạn Kỳ liên tiếp đạt mục tiêu dài nhất, tính đến hết `today`. */
export function longestStreak(
  habit: StreakHabit,
  logs: readonly DatedValue[],
  today: string,
): number {
  let longest = 0;
  let run = 0;
  let last: string | null = null;
  for (const start of [...reachedPeriods(habit, logs, today)].sort()) {
    run =
      last !== null && previousPeriodStart(habit.period, start) === last
        ? run + 1
        : 1;
    longest = Math.max(longest, run);
    last = start;
  }
  return longest;
}

const HEATMAP_WEEKS = 12;

/** Một ô của biểu đồ nhiệt. `blank`: ngày chưa tới hoặc ngoài khoảng ngày hỗ trợ, không vẽ ô. */
export type HabitHeatmapDay = {
  /** Rỗng khi ô là `blank`. */
  date: string;
  value: number;
  level: "none" | "partial" | "full" | "blank";
};

type HeatmapHabit = Pick<HabitRow, "kind" | "period" | "targetValue">;

/** Chỉ Thói quen Kỳ ngày có mục tiêu cho từng ngày; Kiểu đánh dấu không có mức dở dang. */
function hasDailyTarget(habit: HeatmapHabit): boolean {
  return habit.period === "day" && habit.kind !== "check";
}

/** Tuần này và 11 tuần trước, mỗi tuần 7 ô từ thứ Hai, cũ trước mới sau. */
export function buildHabitHeatmap(
  habit: HeatmapHabit,
  logs: readonly DatedValue[],
  today: string,
): { daily: boolean; days: HabitHeatmapDay[] } {
  const totals = new Map<string, number>();
  for (const log of logs) {
    totals.set(log.date, (totals.get(log.date) ?? 0) + log.value);
  }
  const start = startOfWeek(
    addDays(startOfWeek(today), -7 * (HEATMAP_WEEKS - 1)),
  );
  const daily = hasDailyTarget(habit);
  const days = Array.from<unknown, HabitHeatmapDay>(
    { length: HEATMAP_WEEKS * 7 },
    (_, index) => {
      const date = addDays(start, index);
      // `addDays` kẹp ở ngày nhỏ nhất: lệch thứ nghĩa là ô nằm ngoài khoảng.
      if (date > today || isoWeekday(date) !== (index % 7) + 1) {
        return { date: "", value: 0, level: "blank" };
      }
      const value = totals.get(date) ?? 0;
      const level =
        value <= 0
          ? "none"
          : daily && value < habit.targetValue
            ? "partial"
            : "full";
      return { date, value, level };
    },
  );
  return { daily, days };
}

/** Dòng mô tả một ngày, ví dụ "Thứ Năm, 03/12 · 3 ly · Chưa đạt". */
export function describeHeatmapDay(
  habit: HeatmapHabit & Pick<HabitRow, "unit">,
  day: HabitHeatmapDay,
): string {
  const parts = [formatWeekdayDayMonth(day.date)];
  if (day.value <= 0) {
    parts.push(t("habits.heatmap.none"));
  } else {
    parts.push(
      habit.kind === "check"
        ? t("habits.heatmap.done")
        : habit.kind === "duration"
          ? formatMinutes(day.value)
          : `${formatCount(day.value)} ${habit.unit}`,
    );
    if (hasDailyTarget(habit)) {
      parts.push(
        t(
          day.level === "full"
            ? "habits.heatmap.reached"
            : "habits.heatmap.notReached",
        ),
      );
    }
  }
  return parts.join(" · ");
}

/** Số liệu trang chi tiết một Thói quen. */
export type HabitDetailData = {
  habit: HabitRow;
  /** Tổng Kỳ hiện tại. */
  total: number;
  currentStreak: number;
  longestStreak: number;
  /** Biểu đồ nhiệt 12 tuần; `daily`: ô có ba mức. */
  heatmap: { daily: boolean; days: HabitHeatmapDay[] };
};

const formatHours = (minutes: number) =>
  (minutes / 60).toLocaleString("vi-VN", { maximumFractionDigits: 2 });

/** Nhãn tiến độ, ví dụ "0,5/10 giờ tuần này", "3/8 ly hôm nay". */
export function describePeriodProgress(
  habit: Pick<HabitRow, "kind" | "period" | "targetValue" | "unit">,
  total: number,
): string {
  const when = t(`habits.today.when.${habit.period}` as const);
  if (habit.kind === "check" && habit.period === "day") {
    return t(
      total > 0 ? "habits.today.checkedToday" : "habits.today.notCheckedToday",
    );
  }
  let amount: string;
  if (habit.kind === "duration") {
    // Mục tiêu tròn giờ thì đọc theo giờ; còn lại theo phút để không làm tròn mất nghĩa.
    amount =
      habit.targetValue % 60 === 0
        ? `${formatHours(total)}/${formatCount(habit.targetValue / 60)} ${t("habits.today.hoursUnit")}`
        : `${formatCount(total)}/${formatCount(habit.targetValue)} ${t("habits.units.minutes")}`;
  } else {
    amount = `${formatCount(total)}/${formatCount(habit.targetValue)} ${habit.unit}`;
  }
  return `${amount} ${when}`;
}

/** `null` khi số lượng của một Bản ghi hợp lệ theo Kiểu theo dõi; ngược lại là câu báo lỗi. */
export function validateHabitLogValue(
  kind: HabitKind,
  value: number,
): string | null {
  const max =
    kind === "check"
      ? 1
      : kind === "duration"
        ? HABIT_LOG_MAX_MINUTES
        : HABIT_LOG_MAX_COUNT;
  if (Number.isInteger(value) && value >= 1 && value <= max) return null;
  return kind === "duration"
    ? t("habits.log.errors.minutes").replace("{max}", String(max))
    : t("habits.log.errors.count").replace("{max}", formatCount(max));
}

/** Giá trị điền sẵn của Mẫu Học tập: 10 giờ mỗi tuần (Story 4.5, FR-30). Tên lấy từ i18n. */
export const HABIT_STUDY_PRESET = {
  preset: "study",
  kind: "duration",
  period: "week",
  targetValue: 600,
  icon: "graduation-cap",
  color: "purple",
} as const satisfies Partial<HabitRow>;

export const HABIT_ITEM_STATUSES = ["todo", "doing", "done"] as const;
export type HabitItemStatus = (typeof HABIT_ITEM_STATUSES)[number];

/** Bài tập của một Thói quen mẫu Học tập. */
export type HabitItem = {
  id: string;
  habitId: string;
  title: string;
  status: HabitItemStatus;
  dueDate: string | null;
};

/** Chưa xong và hạn trước `today`; hạn là hôm nay chưa tính quá hạn. */
export function isHabitItemOverdue(
  item: Pick<HabitItem, "status" | "dueDate">,
  today: string,
): boolean {
  return (
    item.status !== "done" && item.dueDate !== null && item.dueDate < today
  );
}

/** Không hạn đứng sau; cùng hạn giữ thứ tự đầu vào (thứ tự tạo). */
function byDueDate(a: HabitItem, b: HabitItem): number {
  if (a.dueDate === b.dueDate) return 0;
  if (a.dueDate === null) return 1;
  if (b.dueDate === null) return -1;
  return a.dueDate < b.dueDate ? -1 : 1;
}

/** Chia Bài tập thành nhóm chưa xong và đã xong, mỗi nhóm xếp theo hạn gần nhất. */
export function groupHabitItems(items: readonly HabitItem[]): {
  open: HabitItem[];
  done: HabitItem[];
} {
  const sorted = [...items].sort(byDueDate);
  return {
    open: sorted.filter((item) => item.status !== "done"),
    done: sorted.filter((item) => item.status === "done"),
  };
}

/** Đường dẫn Thư viện sách: thói quen mẫu Đọc sách đầu tiên của người dùng, chưa có thì về `/habits`. */
export function readingLibraryHref(
  habits: readonly Pick<HabitRow, "id" | "preset">[],
): string {
  const reading = habits.find((h) => h.preset === "reading");
  return reading ? `/habits/${reading.id}` : "/habits";
}
