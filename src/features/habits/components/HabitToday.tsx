"use client";

import { ChevronRight, Plus, Sprout } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  logHabitAction,
  setHabitCheckAction,
  undoHabitLogAction,
} from "@/features/habits/actions";
import {
  describePeriodProgress,
  type HabitTodayRow,
} from "@/features/habits/logic";
import { habitDetailHref } from "@/features/habits/schema";
import { FOCUS_RING_OFFSET, pillStateClass } from "@/lib/active-style";
import { CARD_COLORS } from "@/lib/card-colors";
import { cn } from "@/lib/cn";
import { formatWeekdayDayMonth } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import {
  notifyError,
  notifyInfo,
  notifyOffline,
  notifyUndo,
} from "@/lib/notify";
import { HabitLogSheet, type HabitLogSaved } from "./HabitLogSheet";
import { HABIT_ICON_COMPONENTS, HabitSheet } from "./HabitSheet";
import { HabitTabs } from "./HabitTabs";

type Props = { habits: HabitTodayRow[]; today: string };

type Change = { id: string; delta: number; done?: boolean };

type Row = HabitTodayRow & { saving?: boolean };

// Nút một dòng; chỉ khi rộng hơn cả hàng (đơn vị dài, chữ phóng to) mới xuống dòng.
const ACTION_CLASS =
  "min-h-control cursor-pointer px-4 text-[0.9375rem] font-normal";
const WRAPPING_CLASS = "h-auto max-w-full py-1.5 whitespace-normal";

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");

/** "+30 phút", "+1 ly": phần số lượng sau dấu cộng. */
function amountText(habit: HabitTodayRow, value: number): string {
  const unit =
    habit.kind === "duration" ? t("habits.units.minutes") : habit.unit;
  return `${value.toLocaleString("vi-VN")} ${unit}`;
}

/** Nút ghi nhanh của một hàng: đang lưu thì khóa nhưng giữ tiêu điểm. */
function QuickButton({
  habit,
  label,
  onClick,
  pressed,
  className,
}: {
  habit: Row;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      requiresOnline
      // aria-disabled thay vì disabled để nút đang giữ tiêu điểm bàn phím không mất focus.
      {...(habit.saving ? { "aria-disabled": true } : {})}
      aria-pressed={pressed}
      aria-label={fill(t("habits.today.actionFor"), {
        action: label,
        name: habit.name,
      })}
      onClick={() => {
        if (!habit.saving) onClick();
      }}
      className={cn(
        "QuickButton",
        ACTION_CLASS,
        pressed && cn(pillStateClass(true), "hover:bg-accent"),
        className,
      )}
    >
      <span className="min-w-0 break-words">{label}</span>
    </Button>
  );
}

/** Tab Hôm nay: ghi nhận một chạm, tiến độ Kỳ, Hoàn tác và sheet Ghi chú (Story 4.2, FR-27). */
export function HabitToday({ habits, today }: Props) {
  const [, startTransition] = useTransition();
  // Số mới và trạng thái "đang lưu" trở về dữ liệu máy chủ khi mọi lượt ghi đang chạy đã xong.
  const [rows, applyChange] = useOptimistic(
    habits as Row[],
    (current: Row[], change: Change) =>
      current.map((row) =>
        row.id === change.id
          ? {
              ...row,
              total: Math.max(0, row.total + change.delta),
              doneToday: change.done ?? row.doneToday,
              saving: true,
            }
          : row,
      ),
  );
  // Chặn lượt chạm thứ hai đến trước khi giao diện kịp khóa nút.
  // Tập này không dùng để vẽ nên sửa tại chỗ, không cần render lại.
  const [inFlight] = useState(() => new Set<string>());
  const [announcement, setAnnouncement] = useState("");
  const [noteHabit, setNoteHabit] = useState<HabitTodayRow | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  /**
   * Đổi số ngay, gọi máy chủ; lỗi thì số tự trở lại và hiện toast.
   * Lượt Hoàn tác (`isUndo`) không bị chặn khi hàng đang lưu: toast đã đóng nên bỏ qua là mất luôn.
   */
  function run(
    habit: HabitTodayRow,
    change: Omit<Change, "id">,
    request: () => Promise<{
      error?: string;
      unchanged?: boolean;
      after?: () => void;
    }>,
    { failure, isUndo = false }: { failure: string; isUndo?: boolean },
  ) {
    if (!isUndo) {
      if (inFlight.has(habit.id)) return;
      inFlight.add(habit.id);
    }
    startTransition(async () => {
      applyChange({ id: habit.id, ...change });
      try {
        const { error, unchanged, after } = await request();
        if (error) {
          notifyError(error);
          return;
        }
        if (!unchanged) announce(habit, habit.total + change.delta);
        after?.();
      } catch {
        notifyError(failure);
      } finally {
        if (!isUndo) inFlight.delete(habit.id);
      }
    });
  }

  /** Toast Hoàn tác; mất mạng thì chặn như mọi thao tác ghi. */
  function offerUndo(message: string, undo: () => void) {
    notifyUndo(message, () => {
      if (!navigator.onLine) {
        notifyOffline();
        return;
      }
      undo();
    });
  }

  function announce(habit: HabitTodayRow, total: number) {
    setAnnouncement(
      fill(t("habits.today.progressFor"), {
        name: habit.name,
        progress: describePeriodProgress(habit, Math.max(0, total)),
      }),
    );
  }

  function undoLog(habit: HabitTodayRow, logId: string, value: number) {
    const failure = t("habits.log.toasts.undoFailed");
    run(
      // `habit.total` là số trước lần ghi; sau khi ghi là total + value.
      { ...habit, total: habit.total + value },
      { delta: -value },
      async () => {
        const res = await undoHabitLogAction({ id: logId });
        return res.ok ? {} : { error: failure };
      },
      { failure, isUndo: true },
    );
  }

  function offerLogUndo(habit: HabitTodayRow, logId: string, value: number) {
    offerUndo(
      fill(t("habits.log.toasts.logged"), {
        amount: amountText(habit, value),
        name: habit.name,
      }),
      () => undoLog(habit, logId, value),
    );
  }

  /** Đặt đánh dấu của hôm nay; `note` dùng khi Hoàn tác việc bỏ đánh dấu. */
  function setCheck(
    habit: HabitTodayRow,
    done: boolean,
    { note, isUndo = false }: { note?: string; isUndo?: boolean } = {},
  ) {
    const failure = t(
      isUndo ? "habits.log.toasts.undoFailed" : "habits.log.toasts.saveFailed",
    );
    run(
      habit,
      { delta: done ? 1 : -1, done },
      async () => {
        const res = await setHabitCheckAction({
          habitId: habit.id,
          done,
          ...(note === undefined ? {} : { note }),
        });
        if (!res.ok) return { error: isUndo ? failure : res.error.message };
        const { changed } = res.data;
        // Hoàn tác mà không đổi được gì (ví dụ đã sang ngày mới): không được báo như đã hoàn tác.
        if (isUndo && !changed && !done) return { error: failure };
        return {
          unchanged: !changed,
          after: () => {
            if (!isUndo && changed) {
              offerCheckUndo(habit, done, res.data.note);
            }
          },
        };
      },
      { failure, isUndo },
    );
  }

  function offerCheckUndo(
    habit: HabitTodayRow,
    done: boolean,
    note: string | null,
  ) {
    const after = {
      ...habit,
      total: habit.total + (done ? 1 : -1),
      doneToday: done,
    };
    offerUndo(
      fill(
        t(done ? "habits.log.toasts.checked" : "habits.log.toasts.unchecked"),
        { name: habit.name },
      ),
      () =>
        setCheck(after, !done, {
          // Khôi phục đánh dấu thì trả lại cả ghi chú vừa xóa.
          note: done ? undefined : (note ?? ""),
          isUndo: true,
        }),
    );
  }

  function quickLog(habit: HabitTodayRow, value: number) {
    run(
      habit,
      { delta: value },
      async () => {
        const res = await logHabitAction({ habitId: habit.id, value });
        if (!res.ok) return { error: res.error.message };
        return { after: () => offerLogUndo(habit, res.data.id, value) };
      },
      { failure: t("habits.log.toasts.saveFailed") },
    );
  }

  function handleSaved(habit: HabitTodayRow, saved: HabitLogSaved) {
    if (saved.type === "log") {
      announce(habit, habit.total + saved.value);
      offerLogUndo(habit, saved.logId, saved.value);
      return;
    }
    if (!saved.changed) {
      notifyInfo(t("habits.log.toasts.noteSaved"));
      return;
    }
    announce(habit, habit.total + 1);
    offerCheckUndo(habit, true, null);
  }

  return (
    <div className="HabitToday mx-auto w-full max-w-[640px]">
      <div className="mb-3 flex min-h-control-lg flex-wrap items-center">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("habits.title")}
        </h1>
      </div>
      <HabitTabs activeTab="today" />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {rows.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title={t("habits.emptyTitle")}
          message={t("habits.today.emptyMessage")}
          titleAs="h2"
          action={
            <Button
              type="button"
              requiresOnline
              onClick={() => setAdding(true)}
              className="cursor-pointer"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("habits.addButton")}</span>
            </Button>
          }
        />
      ) : (
        <>
          <p className="mb-2 text-[0.8125rem] text-ink-secondary">
            {formatWeekdayDayMonth(today)}
          </p>
          <ul className="flex flex-col gap-2.5">
            {rows.map((habit) => {
              const Icon = HABIT_ICON_COMPONENTS[habit.icon];
              const progress = describePeriodProgress(habit, habit.total);
              return (
                <li
                  key={habit.id}
                  className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-3.5"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Hàng hẹp thì nhãn "Đã đạt" xuống dòng; mũi tên luôn đứng cạnh tên. */}
                    <Link
                      href={habitDetailHref(habit.id, "today")}
                      className={cn(
                        "flex min-h-control min-w-[min(100%,12rem)] flex-1 items-center gap-3 rounded-md hover:underline",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                        <span
                          className={cn(
                            "grid size-control shrink-0 place-items-center rounded-full text-ink-primary",
                            CARD_COLORS[habit.color],
                          )}
                        >
                          <Icon
                            aria-hidden="true"
                            className="size-[22px]"
                            strokeWidth={1.75}
                          />
                        </span>
                        <h2 className="min-w-[min(100%,6rem)] flex-1 font-semibold wrap-anywhere text-ink-primary">
                          {habit.name}
                        </h2>
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-5 shrink-0 text-ink-secondary"
                        strokeWidth={1.75}
                      />
                    </Link>
                    {habit.total >= habit.targetValue ? (
                      <Badge>{t("habits.today.reached")}</Badge>
                    ) : null}
                  </div>
                  {/* Vượt mục tiêu vẫn giữ màu thẻ (không đỏ): vạch dừng ở 100%, nhãn ghi số thật. */}
                  <ProgressBar
                    value={Math.min(habit.total, habit.targetValue)}
                    max={habit.targetValue}
                    label={progress}
                    tone={habit.color}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    {habit.kind === "check" ? (
                      <QuickButton
                        habit={habit}
                        label={t(
                          habit.doneToday
                            ? "habits.today.checked"
                            : "habits.today.check",
                        )}
                        pressed={habit.doneToday}
                        onClick={() => setCheck(habit, !habit.doneToday)}
                      />
                    ) : null}
                    {habit.kind === "duration"
                      ? [15, 30].map((minutes) => (
                          <QuickButton
                            key={minutes}
                            habit={habit}
                            label={fill(t("habits.today.addMinutes"), {
                              n: String(minutes),
                            })}
                            onClick={() => quickLog(habit, minutes)}
                          />
                        ))
                      : null}
                    {habit.kind === "count" || habit.kind === "progress" ? (
                      <QuickButton
                        habit={habit}
                        label={fill(t("habits.today.addOne"), {
                          unit: habit.unit,
                        })}
                        // Đơn vị dài: chỉ xuống dòng khi rộng hơn cả hàng.
                        className={WRAPPING_CLASS}
                        onClick={() => quickLog(habit, 1)}
                      />
                    ) : null}
                    <QuickButton
                      habit={habit}
                      label={t("habits.today.note")}
                      className="ml-auto"
                      onClick={() => {
                        setNoteHabit(habit);
                        setNoteOpen(true);
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <HabitLogSheet
        open={noteOpen}
        onOpenChange={setNoteOpen}
        habit={noteHabit}
        onSaved={handleSaved}
      />
      <HabitSheet open={adding} onOpenChange={setAdding} existing={habits} />
    </div>
  );
}
