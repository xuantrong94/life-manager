import { useSyncExternalStore } from "react";

/**
 * Trạng thái hiệu ứng của từng hàng danh sách (feat-0092): hàng vừa thêm/sửa nháy nền,
 * hàng đang xóa mờ dần trong lúc chờ máy chủ rồi được gỡ khi dữ liệu mới về.
 * Ở cấp module để Sheet, menu hàng và danh sách không phải truyền props qua nhau.
 * CSS: `[data-row-state]` trong globals.css (tắt khi giảm chuyển động).
 */

export type RowFeedbackState = "idle" | "added" | "updated" | "removing";

/** Thời gian giữ nền nháy trước khi mờ về (khớp hiệu ứng 250ms ra/vào). */
export const ROW_FLASH_MS = 1500;

let rows: Record<string, Exclude<RowFeedbackState, "idle">> = {};
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();

function set(id: string, value: Exclude<RowFeedbackState, "idle"> | null) {
  const next = { ...rows };
  if (value) next[id] = value;
  else delete next[id];
  rows = next;
  for (const listener of listeners) listener();
}

function clearTimer(id: string) {
  const timer = timers.get(id);
  if (timer) clearTimeout(timer);
  timers.delete(id);
}

/** Nháy nền hàng vừa thêm hoặc sửa. */
export function flashRow(id: string, kind: "added" | "updated") {
  clearTimer(id);
  set(id, kind);
  timers.set(
    id,
    setTimeout(() => {
      timers.delete(id);
      set(id, null);
    }, ROW_FLASH_MS),
  );
}

/** Mờ hàng đang xóa (không bấm được) trong lúc chờ máy chủ. */
export function markRowRemoving(id: string) {
  clearTimer(id);
  set(id, "removing");
}

/** Đưa hàng về bình thường (ví dụ xóa thất bại). */
export function clearRow(id: string) {
  clearTimer(id);
  set(id, null);
}

export function getRowState(id: string): RowFeedbackState {
  return rows[id] ?? "idle";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Trạng thái hiệu ứng của một hàng, dùng làm `data-row-state`. */
export function useRowFeedbackState(id: string): RowFeedbackState {
  return useSyncExternalStore(
    subscribe,
    () => getRowState(id),
    () => "idle",
  );
}

/** Chỉ dùng trong test. */
export function resetRowFeedbackStore() {
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  rows = {};
}

/** Toàn bộ trạng thái hàng (cho danh sách dựng hàng trong vòng lặp, không gọi hook theo từng hàng được). */
export function useRowFeedbackStates(): Readonly<
  Record<string, RowFeedbackState>
> {
  return useSyncExternalStore(
    subscribe,
    () => rows,
    () => EMPTY_ROWS,
  );
}

const EMPTY_ROWS: Record<string, RowFeedbackState> = {};

/**
 * Chạy thao tác xóa một hàng: mờ/thu gọn hàng trong lúc chờ; lỗi (`ok: false`) hoặc ném lỗi
 * thì hiện lại hàng. Thành công thì để dữ liệu mới gỡ hàng, sau đó dọn trạng thái.
 * Trả về `null` khi thao tác ném lỗi (mất kết nối giữa chừng…).
 */
export async function runRowRemoval<R extends { ok: boolean }>(
  id: string,
  action: () => Promise<R>,
): Promise<R | null> {
  markRowRemoving(id);
  try {
    const res = await action();
    if (!res.ok) clearRow(id);
    else
      timers.set(
        id,
        setTimeout(() => {
          timers.delete(id);
          if (rows[id] === "removing") set(id, null);
        }, ROW_FLASH_MS),
      );
    return res;
  } catch {
    clearRow(id);
    return null;
  }
}
