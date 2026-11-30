"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import {
  describeHeatmapDay,
  type HabitDetailData,
  type HabitHeatmapDay,
  type HabitRow,
} from "@/features/habits/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { CARD_COLORS, type CardColor } from "@/lib/card-colors";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

type Props = { habit: HabitRow; heatmap: HabitDetailData["heatmap"] };

const WEEKDAYS = ["d1", "d2", "d3", "d4", "d5", "d6", "d7"] as const;

/* ink-* chỉ dùng cho viền và chấm (không cho chữ). Chế độ tối các token này là màu chữ chính. */
const TONE: Record<CardColor, { border: string; fill: string }> = {
  blue: { border: "border-ink-blue", fill: "bg-ink-blue" },
  green: { border: "border-ink-green", fill: "bg-ink-green" },
  purple: { border: "border-ink-purple", fill: "bg-ink-purple" },
  pink: { border: "border-ink-pink", fill: "bg-ink-pink" },
  orange: { border: "border-ink-orange", fill: "bg-ink-orange" },
  yellow: { border: "border-ink-yellow", fill: "bg-ink-yellow" },
};

type Level = Exclude<HabitHeatmapDay["level"], "blank">;

function cellClass(color: CardColor, level: Level): string {
  if (level === "none") return "border border-hairline";
  return cn(
    "border-2",
    TONE[color].border,
    level === "full" && CARD_COLORS[color],
  );
}

/** Dấu mức: vòng rỗng (chưa đạt) hoặc chấm đặc, để không chỉ dựa vào màu. */
function Mark({ color, level }: { color: CardColor; level: Level }) {
  if (level === "none") return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-2 shrink-0 rounded-full",
        level === "partial"
          ? cn("border-2", TONE[color].border)
          : // forced-colors bỏ màu nền, nên chấm đặc phải dùng màu hệ thống.
            cn(TONE[color].fill, "forced-colors:bg-[CanvasText]"),
      )}
    />
  );
}

/** "3", riêng ngày 1 ghi thêm tháng "1/12". */
function dayLabel(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  return day === 1 ? `${day}/${month}` : String(day);
}

/** Số ô phải đi theo phím; 0 nếu phím không dùng cho lưới. */
const ARROW_STEP: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

/** Biểu đồ nhiệt 12 tuần gần nhất: mỗi tuần một hàng, chọn ô để xem số của ngày. */
export function HabitHeatmap({ habit, heatmap }: Props) {
  const { days, daily } = heatmap;
  const titleId = useId();
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  const [picked, setPicked] = useState<string | null>(null);

  const today = days.findLastIndex((day) => day.level !== "blank");
  const found = picked ? days.findIndex((day) => day.date === picked) : -1;
  const selected = found >= 0 ? found : today;
  const isDay = (index: number) =>
    days[index] !== undefined && days[index].level !== "blank";

  function onKeyDown(event: KeyboardEvent, index: number) {
    // Để nguyên phím tắt của trình duyệt, ví dụ Alt+← là lùi trang.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let next: number;
    if (event.key === "Home" || event.key === "End") {
      const rowStart = index - (index % 7);
      const row = Array.from({ length: 7 }, (_, i) => rowStart + i).filter(
        isDay,
      );
      next = event.key === "Home" ? row[0] : row[row.length - 1];
    } else if (event.key in ARROW_STEP) {
      next = index + ARROW_STEP[event.key];
    } else {
      return;
    }
    event.preventDefault();
    if (!isDay(next)) return;
    setPicked(days[next].date);
    buttons.current.get(next)?.focus();
  }

  const legend: { level: Level; label: string }[] = [
    { level: "none", label: t("habits.heatmap.none") },
    ...(daily
      ? [
          { level: "partial" as const, label: t("habits.heatmap.notReached") },
          { level: "full" as const, label: t("habits.heatmap.reached") },
        ]
      : [{ level: "full" as const, label: t("habits.heatmap.logged") }]),
  ];

  return (
    <section className="HabitHeatmap flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-[clamp(0.25rem,calc(30px-1rem),0.875rem)]">
      <h2 id={titleId} className="text-lg font-semibold text-ink-primary">
        {t("habits.heatmap.title")}
      </h2>
      {/* shadcn không có lưới nhiệt: dựng role=grid bằng phần tử gốc. */}
      <div
        role="grid"
        aria-labelledby={titleId}
        className="flex flex-col gap-1"
      >
        <div role="row" className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((key) => (
            <span
              key={key}
              role="columnheader"
              className="text-center text-[0.8125rem] whitespace-nowrap text-ink-secondary"
            >
              {t(`calendar.weekdays.${key}` as const)}
            </span>
          ))}
        </div>
        {Array.from({ length: days.length / 7 }, (_, week) => (
          <div key={week} role="row" className="grid grid-cols-7 gap-1">
            {days.slice(week * 7, week * 7 + 7).map((day, offset) => {
              const index = week * 7 + offset;
              if (day.level === "blank") {
                return <div key={index} role="gridcell" />;
              }
              return (
                <div
                  key={index}
                  role="gridcell"
                  aria-selected={index === selected}
                  className="min-w-0 [container-type:inline-size]"
                >
                  {/* Số trong ô co theo bề rộng ô để không lấn ô bên khi chữ phóng to; dòng dưới lưới giữ đủ cỡ. */}
                  <button
                    type="button"
                    ref={(node) => {
                      if (node) buttons.current.set(index, node);
                      else buttons.current.delete(index);
                    }}
                    tabIndex={index === selected ? 0 : -1}
                    aria-label={describeHeatmapDay(habit, day)}
                    aria-current={index === today ? "date" : undefined}
                    onClick={() => setPicked(day.date)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                    className={cn(
                      "flex h-11 w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-control text-[min(0.8125rem,38cqi)] leading-none whitespace-nowrap text-ink-primary tabular-nums",
                      cellClass(habit.color, day.level),
                      FOCUS_RING_OFFSET,
                      index === selected &&
                        // Vòng focus dày hơn vòng chọn để Tab vào ô đang chọn vẫn thấy.
                        "ring-2 ring-accent ring-offset-2 ring-offset-surface-base focus-visible:ring-4 forced-colors:outline-solid forced-colors:outline-2 forced-colors:outline-[Highlight]",
                    )}
                  >
                    {dayLabel(day.date)}
                    <Mark color={habit.color} level={day.level} />
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {selected >= 0 ? (
        <p className="text-[0.9375rem] break-words text-ink-primary">
          {describeHeatmapDay(habit, days[selected])}
        </p>
      ) : null}
      <ul
        aria-label={t("habits.heatmap.legendLabel")}
        className="flex flex-wrap gap-3 text-[0.8125rem] text-ink-secondary"
      >
        {legend.map((item) => (
          <li key={item.level} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                "grid size-6 place-items-center rounded-control",
                cellClass(habit.color, item.level),
              )}
            >
              <Mark color={habit.color} level={item.level} />
            </span>
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
