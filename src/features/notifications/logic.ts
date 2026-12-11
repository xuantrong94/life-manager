import { TZDate } from "@date-fns/tz";
import { DEFAULT_TIMEZONE, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

/** Danh mục loại thông báo (FR-52): thêm loại mới chỉ cần thêm một mục vào đây và vào `planners` của engine. */
export const NOTIFICATION_TYPE_IDS = [
  "event_upcoming",
  "todo_due",
  "habit_pending",
  "todo_time",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPE_IDS)[number];

/** Loại đặc biệt lưu giờ yên lặng trong `notification_prefs`. */
export const QUIET_HOURS_TYPE = "quiet_hours";

/** Quá mốc nhắc bao nhiêu phút thì bỏ, không gửi bù nữa. */
export const CATCH_UP_MINUTES = 30;
/** Số dòng tối đa trong một tin tổng hợp. */
export const DIGEST_MAX_LINES = 8;
export const QUIET_DEFAULT = { start: "22:00", end: "06:30" } as const;

export const LEAD_MINUTES_OPTIONS = [0, 5, 15, 30, 60] as const;
export const DIGEST_TIME_OPTIONS = {
  todo_due: ["07:00", "08:00", "12:00", "18:00"],
  habit_pending: ["19:00", "20:00", "21:00", "22:00"],
} as const;

export type NotificationOption = number | string;

export type NotificationTypeDef = {
  id: NotificationType;
  /** Khóa trong `option` JSON. */
  optionKey: "leadMinutes" | "time";
  options: readonly NotificationOption[];
  defaultOption: NotificationOption;
};

export const NOTIFICATION_TYPES: readonly NotificationTypeDef[] = [
  {
    id: "event_upcoming",
    optionKey: "leadMinutes",
    options: LEAD_MINUTES_OPTIONS,
    defaultOption: 15,
  },
  {
    id: "todo_due",
    optionKey: "time",
    options: DIGEST_TIME_OPTIONS.todo_due,
    defaultOption: "08:00",
  },
  {
    id: "habit_pending",
    optionKey: "time",
    options: DIGEST_TIME_OPTIONS.habit_pending,
    defaultOption: "21:00",
  },
  {
    id: "todo_time",
    optionKey: "leadMinutes",
    options: LEAD_MINUTES_OPTIONS,
    defaultOption: 15,
  },
];

export function isNotificationType(v: unknown): v is NotificationType {
  return (NOTIFICATION_TYPE_IDS as readonly unknown[]).includes(v);
}

export function getTypeDef(type: NotificationType): NotificationTypeDef {
  return NOTIFICATION_TYPES.find((d) => d.id === type) as NotificationTypeDef;
}

/** Chuẩn hóa giá trị tùy chọn; lạ hoặc thiếu thì dùng mặc định của loại. */
export function normalizeOption(
  type: NotificationType,
  raw: unknown,
): NotificationOption {
  const def = getTypeDef(type);
  return def.options.includes(raw as NotificationOption)
    ? (raw as NotificationOption)
    : def.defaultOption;
}

export type QuietHours = { start: string; end: string };

const HM = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidHm(v: unknown): v is string {
  return typeof v === "string" && HM.test(v);
}

export function hmToMinutes(hm: string): number {
  const m = HM.exec(hm);
  if (!m) return 0;
  return Number(m[1]) * 60 + Number(m[2]);
}

/** Số phút kể từ 00:00 của `now` theo múi giờ. */
export function minutesOfDay(
  now: Date,
  tz: string = DEFAULT_TIMEZONE,
): number {
  const d = new TZDate(now, tz);
  return d.getHours() * 60 + d.getMinutes();
}

/** Đang trong giờ yên lặng (qua nửa đêm được: 22:00–06:30). Hai mốc bằng nhau nghĩa là không có giờ yên lặng. */
export function isQuietNow(
  now: Date,
  quiet: QuietHours | null,
  tz: string = DEFAULT_TIMEZONE,
): boolean {
  if (!quiet) return false;
  const start = hmToMinutes(quiet.start);
  const end = hmToMinutes(quiet.end);
  if (start === end) return false;
  const cur = minutesOfDay(now, tz);
  return start < end ? cur >= start && cur < end : cur >= start || cur < end;
}

/** Mốc `target` (phút trong ngày) đã tới và chưa quá cửa sổ gửi bù. */
export function inCatchUpWindow(nowMin: number, targetMin: number): boolean {
  return nowMin >= targetMin && nowMin < targetMin + CATCH_UP_MINUTES;
}

export type PlannedNotification = {
  type: NotificationType;
  sourceId: string;
  slot: string;
  text: string;
  /** Tiêu đề thông báo đẩy theo loại. */
  title: string;
  /** Trang mở khi bấm vào thông báo đẩy. */
  url: string;
};

/** Trang liên quan của từng loại khi bấm vào thông báo đẩy. */
export const NOTIFICATION_URLS: Record<NotificationType, string> = {
  event_upcoming: "/calendar",
  todo_due: "/todo",
  habit_pending: "/habits",
  todo_time: "/todo",
};

const titleOf = (type: NotificationType) =>
  t(`notifications.push.title.${type}` as const);

export type EventInput = {
  id: string;
  title: string;
  startTime: string | null;
  allDay: boolean;
  occurrenceStart: string;
};

/**
 * Nhắc Sự kiện sắp bắt đầu hôm nay: mốc nhắc = giờ bắt đầu − `leadMinutes`; gửi trong cửa sổ bù
 * và chỉ trước giờ bắt đầu. Sự kiện cả ngày hoặc không có giờ không nhắc.
 */
export function planEventReminders(
  occurrences: readonly EventInput[],
  now: Date,
  leadMinutes: number,
  tz: string = DEFAULT_TIMEZONE,
): PlannedNotification[] {
  const today = toLocalDate(now, tz);
  const nowMin = minutesOfDay(now, tz);
  const out: PlannedNotification[] = [];
  for (const ev of occurrences) {
    if (ev.allDay || !ev.startTime || ev.occurrenceStart !== today) continue;
    const startMin = hmToMinutes(ev.startTime);
    const remindAt = startMin - leadMinutes;
    if (remindAt < 0) continue;
    // Nhắc trước giờ thì không gửi khi đã tới giờ; nhắc đúng giờ (lead 0) gửi từ giờ bắt đầu.
    if (leadMinutes > 0 && nowMin >= startMin) continue;
    if (!inCatchUpWindow(nowMin, remindAt)) continue;
    out.push({
      type: "event_upcoming",
      title: titleOf("event_upcoming"),
      url: NOTIFICATION_URLS.event_upcoming,
      sourceId: ev.id,
      slot: `${today}T${ev.startTime}`,
      text: (leadMinutes === 0
        ? t("notifications.message.eventNow")
        : t("notifications.message.eventSoon").replace(
            "{n}",
            String(Math.max(1, startMin - nowMin)),
          )
      )
        .replace("{title}", ev.title)
        .replace("{time}", ev.startTime),
    });
  }
  return out;
}

export type TodoReminderInput = {
  id: string;
  title: string;
  dueTime: string | null;
  done: boolean;
};

/**
 * Nhắc Việc có giờ trong ngày `now`: mốc nhắc = giờ − `leadMinutes`; gửi trong cửa sổ bù.
 * Việc đã xong hoặc không có giờ bị bỏ; Việc lặp truyền vào là lần xuất hiện của hôm nay
 * nên `sourceId` có ngày để mỗi lần lặp nhắc một lần.
 */
export function planTodoReminders(
  todos: readonly TodoReminderInput[],
  now: Date,
  leadMinutes: number,
  tz: string = DEFAULT_TIMEZONE,
): PlannedNotification[] {
  const today = toLocalDate(now, tz);
  const nowMin = minutesOfDay(now, tz);
  const out: PlannedNotification[] = [];
  for (const todo of todos) {
    if (todo.done || !todo.dueTime || !isValidHm(todo.dueTime.slice(0, 5))) continue;
    const time = todo.dueTime.slice(0, 5);
    const dueMin = hmToMinutes(time);
    const remindAt = dueMin - leadMinutes;
    if (remindAt < 0) continue;
    if (leadMinutes > 0 && nowMin >= dueMin) continue;
    if (!inCatchUpWindow(nowMin, remindAt)) continue;
    out.push({
      type: "todo_time",
      title: titleOf("todo_time"),
      url: NOTIFICATION_URLS.todo_time,
      sourceId: `${todo.id}:${today}`,
      slot: `${today}T${time}`,
      text: (leadMinutes === 0
        ? t("notifications.message.todoNow")
        : t("notifications.message.todoSoon").replace(
            "{n}",
            String(Math.max(1, dueMin - nowMin)),
          )
      )
        .replace("{title}", todo.title)
        .replace("{time}", time),
    });
  }
  return out;
}

function lines(titles: readonly string[]): string {
  const shown = titles.slice(0, DIGEST_MAX_LINES).map((x) => `• ${x}`);
  const rest = titles.length - shown.length;
  if (rest > 0) shown.push(t("notifications.message.more").replace("{n}", String(rest)));
  return shown.join("\n");
}

/** Tin tổng hợp Việc chưa xong hôm nay và Việc quá hạn, gửi một lần mỗi ngày tại giờ chọn. */
export function planTodoDigest(
  todayTitles: readonly string[],
  overdueTitles: readonly string[],
  now: Date,
  time: string,
  tz: string = DEFAULT_TIMEZONE,
): PlannedNotification[] {
  if (todayTitles.length + overdueTitles.length === 0) return [];
  if (!inCatchUpWindow(minutesOfDay(now, tz), hmToMinutes(time))) return [];
  const blocks: string[] = [];
  if (todayTitles.length > 0) {
    blocks.push(
      t("notifications.message.todoHeadline").replace(
        "{n}",
        String(todayTitles.length),
      ),
      lines(todayTitles),
    );
  }
  if (overdueTitles.length > 0) {
    blocks.push(
      t("notifications.message.todoOverdue").replace(
        "{n}",
        String(overdueTitles.length),
      ),
      lines(overdueTitles),
    );
  }
  return [
    {
      type: "todo_due",
      title: titleOf("todo_due"),
      url: NOTIFICATION_URLS.todo_due,
      sourceId: "digest",
      slot: toLocalDate(now, tz),
      text: blocks.join("\n"),
    },
  ];
}

/** Tin tổng hợp Thói quen chưa ghi nhận hôm nay, gửi một lần mỗi ngày tại giờ chọn. */
export function planHabitDigest(
  pendingNames: readonly string[],
  now: Date,
  time: string,
  tz: string = DEFAULT_TIMEZONE,
): PlannedNotification[] {
  if (pendingNames.length === 0) return [];
  if (!inCatchUpWindow(minutesOfDay(now, tz), hmToMinutes(time))) return [];
  return [
    {
      type: "habit_pending",
      title: titleOf("habit_pending"),
      url: NOTIFICATION_URLS.habit_pending,
      sourceId: "digest",
      slot: toLocalDate(now, tz),
      text: [
        t("notifications.message.habitHeadline").replace(
          "{n}",
          String(pendingNames.length),
        ),
        lines(pendingNames),
      ].join("\n"),
    },
  ];
}

/** Nhãn thiết bị ngắn từ User-Agent, ví dụ "Safari trên iPhone"; không nhận ra thì "Trình duyệt". */
export function deviceLabel(userAgent: string | null | undefined): string {
  const ua = userAgent ?? "";
  const browser = /coc_coc/i.test(ua)
    ? "Cốc Cốc"
    : /Edg\//.test(ua)
      ? "Edge"
      : /Firefox|FxiOS/.test(ua)
        ? "Firefox"
        : /Chrome|CriOS/.test(ua)
          ? "Chrome"
          : /Safari/.test(ua)
            ? "Safari"
            : null;
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(ua)
            ? "Mac"
            : /Linux/.test(ua)
              ? "Linux"
              : null;
  if (browser && os) return `${browser} trên ${os}`;
  return browser ?? os ?? t("notifications.webpush.deviceUnknown");
}
