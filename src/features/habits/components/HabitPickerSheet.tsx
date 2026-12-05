"use client";

import { Check, ChevronRight, Sprout } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Sheet } from "@/components/shared/Sheet";
import { Skeleton } from "@/components/shared/Skeleton";
import { listHabitsTodayAction } from "@/features/habits/actions";
import {
  describePeriodProgress,
  type HabitTodayRow,
} from "@/features/habits/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { CARD_COLORS } from "@/lib/card-colors";
import { cn } from "@/lib/cn";
import { formatWeekdayDayMonth, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyHabitLogSaved } from "./habit-log-feedback";
import { HabitLogSheet } from "./HabitLogSheet";
import { HABIT_ICON_COMPONENTS } from "./HabitSheet";

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; today: string; habits: HabitTodayRow[] };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Nút "+" nhận lại tiêu điểm, vì dòng menu đã mở sheet này không còn trên trang. */
  fallbackFocus?: () => HTMLElement | null;
};

const LINK_CLASS = cn(
  "inline-flex min-h-control cursor-pointer items-center rounded-md text-[0.9375rem] font-semibold text-accent underline underline-offset-2",
  FOCUS_RING_OFFSET,
);

/** Sheet chọn Thói quen của menu "+": tải khi mở, chọn một dòng thì mở HabitLogSheet (Story 6.5, FR-40). */
export function HabitPickerSheet({ open, onOpenChange, fallbackFocus }: Props) {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [habit, setHabit] = useState<HabitTodayRow | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // Mỗi lần mở bắt đầu lại từ khung chờ để không hiện số cũ.
  const [wasOpen, setWasOpen] = useState(open);
  // Chỉ đọc đồng hồ khi mở: đọc lúc prerender làm hỏng Cache Components.
  const [openedOn, setOpenedOn] = useState("");
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setLoad({ status: "loading" });
      setLeaving(false);
      setOpenedOn(toLocalDate(new Date()));
    }
  }

  useEffect(() => {
    if (!open) return;
    // Đóng, mở lại hoặc thử lại thì bỏ kết quả của lượt tải cũ.
    let stale = false;
    const failed = (message: string) => {
      if (!stale) setLoad({ status: "error", message });
    };
    listHabitsTodayAction().then(
      (res) => {
        if (!res.ok) return failed(res.error.message);
        if (!stale) setLoad({ status: "ready", ...res.data });
      },
      () => failed(t("habits.picker.loadFailed")),
    );
    return () => {
      stale = true;
    };
  }, [open, attempt]);

  const today = load.status === "ready" ? load.today : openedOn;

  return (
    <>
      <Sheet
        className="HabitPickerSheet"
        open={open}
        onOpenChange={onOpenChange}
        title={t("habits.picker.title")}
        description={
          today
            ? t("habits.picker.today").replace(
                "{date}",
                formatWeekdayDayMonth(today),
              )
            : undefined
        }
        fallbackFocus={fallbackFocus}
        suppressHistoryBack={leaving}
      >
        {load.status === "loading" ? (
          <div
            role="status"
            aria-busy="true"
            className="mx-4 my-2 overflow-hidden rounded-card border border-hairline"
          >
            <span className="sr-only">{t("common.loading")}</span>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex min-h-15 items-center gap-3 border-t border-hairline px-3.5 first:border-t-0"
              >
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-2.5 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : load.status === "error" ? (
          <div className="flex flex-col items-center gap-2 px-6 py-6 text-center">
            <p role="alert" className="text-ink-primary">
              {load.message}
            </p>
            <button
              type="button"
              className={LINK_CLASS}
              onClick={() => {
                setLoad({ status: "loading" });
                setAttempt((n) => n + 1);
              }}
            >
              {t("habits.picker.retry")}
            </button>
          </div>
        ) : load.habits.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-6 text-center">
            <Sprout
              aria-hidden="true"
              className="size-7 text-ink-secondary"
              strokeWidth={1.75}
            />
            <p className="text-ink-primary">{t("habits.picker.empty")}</p>
            <Link
              href="/habits"
              replace
              className={LINK_CLASS}
              onClick={() => {
                // Điều hướng thay luôn mục lịch sử của sheet.
                setLeaving(true);
                onOpenChange(false);
              }}
            >
              {t("habits.picker.emptyLink")}
            </Link>
          </div>
        ) : (
          <ul className="mx-4 my-2 overflow-hidden rounded-card border border-hairline">
            {load.habits.map((row) => {
              const Icon = HABIT_ICON_COMPONENTS[row.icon];
              const done = row.kind === "check" && row.doneToday;
              return (
                <li
                  key={row.id}
                  className="border-t border-hairline first:border-t-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHabit(row);
                      onOpenChange(false);
                      setLogOpen(true);
                    }}
                    className="flex min-h-15 w-full cursor-pointer items-center gap-3 px-3.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full text-ink-primary",
                        CARD_COLORS[row.color],
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-5"
                        strokeWidth={1.75}
                      />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold wrap-anywhere text-ink-primary">
                        {row.name}
                      </span>
                      {done ? (
                        <span className="flex items-center gap-1 text-[0.8125rem] font-semibold text-accent">
                          <Check
                            aria-hidden="true"
                            className="size-4 shrink-0"
                            strokeWidth={2}
                          />
                          {t("habits.picker.done")}
                        </span>
                      ) : (
                        <span className="text-[0.8125rem] wrap-anywhere text-ink-secondary tabular-nums">
                          {describePeriodProgress(row, row.total)}
                        </span>
                      )}
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="size-[18px] shrink-0 text-ink-secondary"
                      strokeWidth={1.75}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Sheet>
      <HabitLogSheet
        open={logOpen}
        onOpenChange={setLogOpen}
        habit={habit}
        onSaved={notifyHabitLogSaved}
        fallbackFocus={fallbackFocus}
      />
    </>
  );
}
