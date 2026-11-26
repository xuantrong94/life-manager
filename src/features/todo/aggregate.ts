import { payBillAction } from "@/features/finance/actions";
import type { ActionResult } from "@/lib/action-result";
import type { TodoItem, TodoSource } from "@/lib/aggregate-types";
import { t } from "@/lib/i18n/vi";
import { toggleTodoDoneAction } from "./actions";

export type { TodoSource };

export type TodoToggleTarget = Pick<TodoItem, "source" | "sourceId"> & {
  date?: string;
};

export type TodoToggleHandler = (
  item: TodoToggleTarget,
  done: boolean,
) => Promise<ActionResult<{ done: boolean }>>;

/**
 * Bảng ánh xạ `source → handler` khi tick một Việc trên To-do (AD-5, AR7, Story 3.8).
 * Thêm nguồn gộp mới (finance ở Story 3.8, habits ở Story 4.9) chỉ cần đăng ký thêm dòng tại đây,
 * không sửa logic hay giao diện của To-do.
 */
export const TODO_HANDLERS: Partial<Record<TodoSource, TodoToggleHandler>> = {
  todo: async (item, done) => {
    const res = await toggleTodoDoneAction({
      id: item.sourceId,
      done,
      ...(item.date ? { date: item.date } : {}),
    });
    if (!res.ok) return res;
    return { ok: true, data: { done: res.data.done } };
  },
  finance: async (item, done) => {
    if (!done) {
      return {
        ok: false,
        error: { message: t("finance.bills.pay.cannotUndoError") },
      };
    }
    const res = await payBillAction({
      billId: item.sourceId,
      expense: null,
    });
    if (!res.ok) return res;
    return { ok: true, data: { done: true } };
  },
};

/**
 * Tick hoặc bỏ tick một Việc (của To-do hoặc Việc gộp) qua bảng ánh xạ `TODO_HANDLERS` (AD-5).
 * Nguồn chưa có trong bảng hoặc không hợp lệ trả về `{ ok: false }` tiếng Việt.
 */
export async function toggleItem(
  item: TodoToggleTarget,
  done: boolean,
): Promise<ActionResult<{ done: boolean }>> {
  const handler = TODO_HANDLERS[item.source as TodoSource];
  if (!handler) {
    return { ok: false, error: { message: t("todo.toasts.saveFailed") } };
  }
  return handler(item, done);
}
