import {
  setHabitCheckAction,
  undoHabitLogAction,
} from "@/features/habits/actions";
import type { HabitTodayRow } from "@/features/habits/logic";
import { t } from "@/lib/i18n/vi";
import {
  notifyError,
  notifyInfo,
  notifyOffline,
  notifyUndo,
} from "@/lib/notify";
import type { HabitLogSaved } from "./HabitLogSheet";

export const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");

/** "+30 phút", "+1 ly": phần số lượng sau dấu cộng. */
function amountText(habit: HabitTodayRow, value: number): string {
  const unit =
    habit.kind === "duration" ? t("habits.units.minutes") : habit.unit;
  return `${value.toLocaleString("vi-VN")} ${unit}`;
}

export function habitLoggedMessage(habit: HabitTodayRow, value: number) {
  return fill(t("habits.log.toasts.logged"), {
    amount: amountText(habit, value),
    name: habit.name,
  });
}

export function habitCheckMessage(habit: HabitTodayRow, done: boolean) {
  return fill(
    t(done ? "habits.log.toasts.checked" : "habits.log.toasts.unchecked"),
    { name: habit.name },
  );
}

/** Toast Hoàn tác; mất mạng thì chặn như mọi thao tác ghi. */
export function offerHabitUndo(message: string, undo: () => void) {
  notifyUndo(
    message,
    () => {
      if (!navigator.onLine) {
        notifyOffline();
        return;
      }
      undo();
    },
    { kind: "success" },
  );
}

/**
 * Phản hồi sau khi lưu từ nơi không có số liệu lạc quan (menu "+", Story 6.5):
 * toast kèm Hoàn tác; số trên trang đang đứng do Server Action làm mới.
 */
export function notifyHabitLogSaved(
  habit: HabitTodayRow,
  saved: HabitLogSaved,
) {
  const undo = async (request: () => Promise<boolean>) => {
    const failure = t("habits.log.toasts.undoFailed");
    try {
      if (!(await request())) notifyError(failure);
    } catch {
      notifyError(failure);
    }
  };
  if (saved.type === "log") {
    offerHabitUndo(habitLoggedMessage(habit, saved.value), () =>
      undo(async () => (await undoHabitLogAction({ id: saved.logId })).ok),
    );
    return;
  }
  if (!saved.changed) {
    notifyInfo(t("habits.log.toasts.noteSaved"), { kind: "success" });
    return;
  }
  offerHabitUndo(habitCheckMessage(habit, true), () =>
    undo(async () => {
      const res = await setHabitCheckAction({ habitId: habit.id, done: false });
      // Không đổi được gì (đã sang ngày mới) thì không được coi là đã hoàn tác.
      return res.ok && res.data.changed;
    }),
  );
}
