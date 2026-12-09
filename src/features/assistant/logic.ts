import { z } from "zod";
import { pickDefaultWalletId } from "@/features/finance/logic";
import { addDays } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { formatVnd, parseVnd } from "@/lib/money";
import { toSearchKey } from "@/lib/search-key";
import {
  MAX_COMMAND_ITEMS,
  type AiItem,
  type CommandLabel,
  type SkippedCommandItem,
} from "./schema";

export type CommandContext = {
  text: string;
  today: string;
  defaultDate: string;
  lastWalletId?: string | null;
  categories: readonly {
    id: string;
    name: string;
    kind: "expense" | "income";
  }[];
  wallets: readonly { id: string; name: string; archivedAt: Date | null }[];
  habits: readonly {
    id: string;
    name: string;
    kind: string;
    unit: string;
  }[];
};

type Base = CommandLabel & { source: string };

/** Một thao tác đã kiểm, sẵn sàng đưa vào Server Action tương ứng. */
export type CommandWrite = Base &
  (
    | {
        kind: "transaction";
        input: {
          kind: "expense" | "income";
          amountVnd: number;
          categoryId: string;
          accountId: string;
          date: string;
          time: string | null;
          note: string | null;
        };
      }
    | {
        kind: "event";
        input: {
          title: string;
          startDate: string;
          endDate: string;
          startTime: string | null;
          endTime: string | null;
          allDay: boolean;
        };
      }
    | {
        kind: "todo";
        input: { title: string; dueDate: string; dueTime: string | null };
      }
    | {
        kind: "habit";
        habitId: string;
        /** `null` với Thói quen kiểu đánh dấu. */
        value: number | null;
      }
    | { kind: "note"; input: { title: string; contentMd: string } }
  );

const DIGIT_WORDS: Record<string, number> = {
  không: 0,
  một: 1,
  mốt: 1,
  hai: 2,
  ba: 3,
  bốn: 4,
  tư: 4,
  năm: 5,
  lăm: 5,
  nhăm: 5,
  sáu: 6,
  bảy: 7,
  bẩy: 7,
  tám: 8,
  chín: 9,
};

const SCALE_WORDS: Record<string, number> = {
  k: 1e3,
  nghìn: 1e3,
  nghin: 1e3,
  ngàn: 1e3,
  ngan: 1e3,
  tr: 1e6,
  triệu: 1e6,
  trieu: 1e6,
  m: 1e6,
  tỷ: 1e9,
  tỉ: 1e9,
  ty: 1e9,
};

const CURRENCY_WORDS = new Set(["đ", "d", "đồng", "vnd", "vnđ"]);

/** Số đứng cạnh các từ này là giờ hoặc ngày, không phải số tiền. */
const TIME_UNITS = new Set(["h", "giờ"]);
const DATE_LABELS = new Set(["ngày", "tháng", "thứ", "mùng"]);

type NumberRun = {
  total: number;
  group: number | null;
  scale: number;
};

function numberOf(token: string): number | null {
  if (/^\d{1,3}([.,]\d{3})+$/.test(token)) {
    return parseVnd(token.replaceAll(",", "."));
  }
  if (/^\d+$/.test(token)) return parseVnd(token);
  if (/^\d+[.,]\d+$/.test(token)) return Number(token.replace(",", "."));
  return null;
}

/** Ghép thêm một từ vào cụm số; `null` khi từ đó không nối tiếp được. */
function extend(run: NumberRun, token: string): NumberRun | null {
  const { total, group, scale } = run;
  const digit = Object.hasOwn(DIGIT_WORDS, token) ? DIGIT_WORDS[token] : null;
  if (digit !== null) {
    if (group === null) return { total, scale, group: digit };
    return group >= 10 && group % 10 === 0
      ? { total, scale, group: group + digit }
      : null;
  }
  const numeric = numberOf(token);
  if (numeric !== null) {
    if (group === null) return { total, scale, group: numeric };
    return group >= 100 && group % 100 === 0 && numeric < 100
      ? { total, scale, group: group + numeric }
      : null;
  }
  if (token === "mười") {
    if (group === null) return { total, scale, group: 10 };
    return group % 100 === 0 ? { total, scale, group: group + 10 } : null;
  }
  if (token === "mươi" || token === "chục") {
    const last = group === null ? 0 : group % 10;
    return group !== null && last > 0 && group % 100 < 10
      ? { total, scale, group: group - last + last * 10 }
      : null;
  }
  if (token === "trăm") {
    return group !== null && group > 0 && group < 10
      ? { total, scale, group: group * 100 }
      : null;
  }
  if (token === "linh" || token === "lẻ") {
    return group !== null && group % 100 === 0 ? run : null;
  }
  if (token === "rưỡi") {
    if (group === null) {
      return scale > 0 ? { total: total + scale / 2, scale: 0, group } : null;
    }
    return group >= 100 && group % 100 === 0
      ? { total, scale, group: group + 50 }
      : null;
  }
  if (Object.hasOwn(SCALE_WORDS, token)) {
    const next = SCALE_WORDS[token];
    return group === null
      ? null
      : { total: total + group * next, scale: next, group: null };
  }
  return null;
}

type Amount = { value: number; bare: boolean };

/** Các giá trị đọc được từ một cụm số; `bare` là số trần, không có đơn vị. */
function amountsOf(run: NumberRun, hasCurrency: boolean): Amount[] {
  const { total, group, scale } = run;
  const amount = (value: number, bare: boolean) => ({
    value: Math.round(value),
    bare,
  });
  if (total === 0) {
    return group === null ? [] : [amount(group, !hasCurrency)];
  }
  if (group === null) return [amount(total, false)];
  const found = [amount(total + group, false)];
  if (scale > 0) {
    // "1tr2" = 1.200.000, "1tr25" = 1.250.000; "30k 2 ly" vẫn đọc được 30.000.
    const divisor = group < 10 ? 10 : group < 100 ? 100 : 1000;
    found.push(
      amount(total + (group * scale) / divisor, false),
      amount(total, false),
      amount(group, true),
    );
  }
  return found;
}

/** Mọi số tiền suy được từ câu (chữ số hoặc số viết bằng chữ). */
function readAmounts(sentence: string): Amount[] {
  const tokens =
    sentence
      .normalize("NFC")
      .toLowerCase()
      .match(/\d+(?:[.,]\d+)*|\p{L}+/gu) ?? [];
  const empty: NumberRun = { total: 0, group: null, scale: 0 };
  const found: Amount[] = [];
  let run = empty;
  /** Từ đứng ngay trước cụm số đang đọc. */
  let before = "";
  let previous = "";
  const close = (after: string) => {
    const timeLike = TIME_UNITS.has(after) || DATE_LABELS.has(before);
    found.push(
      ...amountsOf(run, CURRENCY_WORDS.has(after)).filter(
        (a) => !(a.bare && timeLike),
      ),
    );
  };
  for (const token of tokens) {
    const next = extend(run, token);
    if (next) {
      if (run === empty) before = previous;
      run = next;
    } else {
      close(token);
      run = extend(empty, token) ?? empty;
      before = previous;
    }
    previous = token;
  }
  close("");
  return found;
}

/**
 * Số tiền AI đề xuất phải suy được từ câu; trong khoản chi, số trần dưới 1000 hiểu là nghìn.
 * `null` khi không khớp.
 */
function confirmAmount(
  proposed: number,
  amounts: readonly Amount[],
  direction: "expense" | "income",
): number | null {
  for (const { value, bare } of amounts) {
    const thousands = direction === "expense" && bare && value < 1000;
    const real = thousands ? value * 1000 : value;
    if (real > 0 && (proposed === real || (thousands && proposed === value))) {
      return real;
    }
  }
  return null;
}

/** Tìm theo tên: khớp hẳn, rồi không dấu, rồi chứa nhau khi chỉ có một mục. */
function findByName<T extends { name: string }>(
  list: readonly T[],
  name: string | null | undefined,
): T | undefined {
  const wanted = name?.normalize("NFC").trim().toLowerCase();
  if (!wanted) return undefined;
  const exact = list.find(
    (x) => x.name.normalize("NFC").toLowerCase() === wanted,
  );
  if (exact) return exact;
  const key = toSearchKey(wanted);
  const same = list.find((x) => toSearchKey(x.name) === key);
  if (same) return same;
  const near = list.filter((x) => {
    const other = toSearchKey(x.name);
    return (
      ` ${other} `.includes(` ${key} `) || ` ${key} `.includes(` ${other} `)
    );
  });
  return near.length === 1 ? near[0] : undefined;
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** "Hôm nay", "Ngày mai, 09/12", còn lại "dd/MM" (khác năm thì kèm năm). */
function dayLabel(date: string, today: string): string {
  const [year, month, day] = date.split("-");
  const short = `${day}/${month}`;
  if (date === today) return t("common.today");
  if (date === addDays(today, 1)) {
    return `${t("assistant.summary.tomorrow")}, ${short}`;
  }
  return year === today.slice(0, 4) ? short : `${short}/${year}`;
}

/** Kết thúc mặc định: một giờ sau giờ bắt đầu, qua nửa đêm thì sang ngày sau. */
function oneHourLater(date: string, time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return {
    endDate: hour === 23 ? addDays(date, 1) : date,
    endTime: `${String((hour + 1) % 24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
  };
}

const clip = (value: string | null | undefined, max: number) =>
  (value ?? "").trim().slice(0, max);

function join(...parts: (string | null | undefined)[]) {
  return parts.filter(Boolean).join(" · ");
}

function resolveItem(
  item: AiItem,
  source: string,
  ctx: CommandContext,
  amounts: readonly Amount[],
): CommandWrite | { reason: string } {
  const date = item.date?.trim() || ctx.defaultDate;
  const startTime = item.startTime?.trim() || null;
  const title = clip(item.title, 120);

  // Ngày AI trả sai định dạng thì bỏ riêng mục đó, không tự đổi sang ngày khác.
  const dates = [date, item.endDate?.trim() || date];
  if (dates.some((d) => !z.iso.date().safeParse(d).success)) {
    return { reason: t("assistant.skip.date") };
  }

  switch (item.kind) {
    case "transaction": {
      const direction = item.direction ?? "expense";
      const amountVnd =
        item.amount == null
          ? null
          : confirmAmount(item.amount, amounts, direction);
      if (amountVnd === null) return { reason: t("assistant.skip.amount") };

      const wallet =
        findByName(ctx.wallets, item.wallet) ??
        ctx.wallets.find(
          (w) =>
            w.id ===
            pickDefaultWalletId(
              ctx.wallets.map((x) => ({ id: x.id, archivedAt: x.archivedAt })),
              ctx.lastWalletId,
            ),
        );
      if (!wallet) return { reason: t("assistant.skip.wallet") };

      const ofKind = ctx.categories.filter((c) => c.kind === direction);
      const category =
        findByName(ofKind, item.category) ??
        ofKind.find((c) =>
          ["khac", "thu nhap khac"].includes(toSearchKey(c.name)),
        );
      if (!category) return { reason: t("assistant.skip.category") };

      const note = clip(item.title, 200) || null;
      return {
        kind: "transaction",
        source,
        tag: t(`assistant.summary.${direction}`),
        title: join(formatVnd(amountVnd), note),
        details: join(
          category.name,
          wallet.name,
          dayLabel(date, ctx.today),
          startTime,
        ),
        input: {
          kind: direction,
          amountVnd,
          categoryId: category.id,
          accountId: wallet.id,
          date,
          time: startTime,
          note,
        },
      };
    }
    case "event": {
      if (!title) return { reason: t("assistant.skip.title") };
      const givenEndDate = item.endDate?.trim() || null;
      let endDate = givenEndDate ?? date;
      let endTime = startTime ? item.endTime?.trim() || null : null;
      if (startTime && !endTime && !givenEndDate && TIME_RE.test(startTime)) {
        ({ endDate, endTime } = oneHourLater(date, startTime));
      }
      return {
        kind: "event",
        source,
        tag: t("assistant.summary.event"),
        title,
        details: join(
          dayLabel(date, ctx.today),
          startTime
            ? [startTime, endTime].filter(Boolean).join("–")
            : t("assistant.summary.allDay"),
          endDate === date
            ? null
            : `${t("assistant.summary.until")} ${dayLabel(endDate, ctx.today)}`,
        ),
        input: {
          title,
          startDate: date,
          endDate,
          startTime,
          endTime,
          allDay: !startTime,
        },
      };
    }
    case "todo": {
      if (!title) return { reason: t("assistant.skip.title") };
      return {
        kind: "todo",
        source,
        tag: t("assistant.summary.todo"),
        title,
        details: join(dayLabel(date, ctx.today), startTime),
        input: { title, dueDate: date, dueTime: startTime },
      };
    }
    case "habit": {
      const habit = findByName(ctx.habits, item.habit);
      if (!habit) return { reason: t("assistant.skip.habit") };
      if (item.date?.trim() && item.date.trim() !== ctx.today) {
        return { reason: t("assistant.skip.habitDate") };
      }
      const isCheck = habit.kind === "check";
      if (!isCheck && !(item.value && item.value > 0)) {
        return { reason: t("assistant.skip.habitValue") };
      }
      const value = isCheck ? null : item.value!;
      return {
        kind: "habit",
        source,
        tag: t("assistant.summary.habit"),
        title: habit.name,
        details: join(
          value === null
            ? t("assistant.summary.checked")
            : `${value} ${habit.kind === "duration" ? t("assistant.summary.minutes") : habit.unit}`,
          t("common.today"),
        ),
        habitId: habit.id,
        value,
      };
    }
    case "note": {
      const contentMd = item.content?.trim() ?? "";
      const noteTitle = title || clip(contentMd.split("\n")[0], 120);
      if (!noteTitle) return { reason: t("assistant.skip.title") };
      return {
        kind: "note",
        source,
        tag: t("assistant.summary.note"),
        title: noteTitle,
        details: clip(contentMd, 120),
        input: { title: noteTitle, contentMd },
      };
    }
  }
}

/**
 * Đối chiếu đề xuất của AI với câu gốc và dữ liệu của chính người dùng, điền mặc định (FR-49, FR-51).
 * Chỉ sinh thao tác tạo mới; mục không đủ dữ liệu nằm trong `skipped` kèm lý do.
 */
export function resolveCommandItems(
  items: readonly AiItem[],
  ctx: CommandContext,
): { writes: CommandWrite[]; skipped: SkippedCommandItem[] } {
  const writes: CommandWrite[] = [];
  const skipped: SkippedCommandItem[] = [];
  const amounts = readAmounts(ctx.text);
  items.forEach((item, index) => {
    const source = item.source?.trim() || item.title?.trim() || ctx.text;
    if (index >= MAX_COMMAND_ITEMS) {
      skipped.push({ source, reason: t("assistant.skip.tooMany") });
      return;
    }
    const result = resolveItem(item, source, ctx, amounts);
    if ("reason" in result) skipped.push({ source, reason: result.reason });
    else writes.push(result);
  });
  return { writes, skipped };
}
