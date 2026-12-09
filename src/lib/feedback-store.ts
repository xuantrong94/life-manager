import type {
  FeedbackAction,
  FeedbackKind,
} from "@/components/shared/motion-icons";

/**
 * Store phản hồi thao tác dùng chung (thay toast Sonner, feat-0092).
 * Ở cấp module nên phản hồi và nút Hoàn tác đi theo khi chuyển trang.
 * Mỗi lúc một phản hồi (mới thay cũ); 4 giây, có hành động thì 6 giây (UX-DR9);
 * tạm dừng giữ thời gian còn lại; bấm hành động thì ẩn ngay (một lần duy nhất).
 * Nhiều khe (FeedbackSlot) có thể cùng mount: khe có ưu tiên cao nhất hiển thị
 * (Sheet 2 > trang 1 > khung dự phòng 0), cùng ưu tiên thì khe mount sau cùng.
 */

export const FEEDBACK_MS = 4000;
export const FEEDBACK_ACTION_MS = 6000;
/** Thời gian mờ đi trước khi gỡ (khớp --lm-svg-fast). */
export const FEEDBACK_OUT_MS = 150;

export type FeedbackItem = {
  /** Tăng mỗi lần hiện, dùng làm `key` để glyph vẽ lại. */
  id: number;
  kind: FeedbackKind;
  message: string;
  action?: FeedbackAction;
  duration: number;
  /** Hiện vòng đếm ngược trên nút hành động (chỉ Hoàn tác). */
  countdown: boolean;
};

export type FeedbackSnapshot = {
  item: FeedbackItem | null;
  phase: "in" | "out";
  paused: boolean;
  /** Khe đang được hiển thị phản hồi (id do allocateFeedbackSlotId cấp), null khi chưa có khe. */
  slot: number | null;
};

export type ShowOptions = {
  action?: FeedbackAction;
  duration?: number;
  /** Vòng đếm ngược trên nút hành động; mặc định có khi có hành động. */
  countdown?: boolean;
};

type Slot = { id: number; priority: number };

const EMPTY: FeedbackSnapshot = {
  item: null,
  phase: "in",
  paused: false,
  slot: null,
};

let snapshot: FeedbackSnapshot = EMPTY;
let slots: Slot[] = [];
let nextItemId = 0;
let nextSlotId = 0;
let lastAnnouncedId = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let deadline = 0;
let remaining = 0;
const listeners = new Set<() => void>();

function emit(next: Partial<FeedbackSnapshot>) {
  snapshot = { ...snapshot, ...next };
  for (const listener of listeners) listener();
}

function topSlot(): number | null {
  let best: Slot | null = null;
  for (const slot of slots) {
    if (!best || slot.priority >= best.priority) best = slot;
  }
  return best ? best.id : null;
}

function clear() {
  clearTimeout(timer);
  timer = undefined;
}

function arm(ms: number) {
  clear();
  remaining = ms;
  deadline = Date.now() + ms;
  timer = setTimeout(dismissFeedback, ms);
}

/** Hiện một phản hồi, thay phản hồi đang có. Trả về id của phản hồi. */
export function showFeedback(
  kind: FeedbackKind,
  message: string,
  { action, duration, countdown }: ShowOptions = {},
) {
  nextItemId += 1;
  const id = nextItemId;
  const wrapped = action && {
    label: action.label,
    onClick: () => {
      // Bấm lại trong lúc mờ đi, hoặc phản hồi đã bị thay: không chạy lần hai.
      if (snapshot.item?.id !== id || snapshot.phase === "out") return;
      dismissFeedback();
      action.onClick();
    },
  };
  const ms = duration ?? (action ? FEEDBACK_ACTION_MS : FEEDBACK_MS);
  if (slots.length === 0 && process.env.NODE_ENV !== "production") {
    console.warn(`[feedback] Không có FeedbackSlot nào để hiện: "${message}"`);
  }
  emit({
    item: {
      id,
      kind,
      message,
      action: wrapped,
      duration: ms,
      countdown: Boolean(wrapped) && (countdown ?? true),
    },
    phase: "in",
    paused: false,
  });
  arm(ms);
  return id;
}

/** Mờ đi rồi gỡ phản hồi hiện tại. */
export function dismissFeedback() {
  const current = snapshot.item;
  if (!current) return;
  clear();
  emit({ phase: "out", paused: false });
  timer = setTimeout(() => {
    if (snapshot.item?.id === current.id) emit({ item: null, phase: "in" });
  }, FEEDBACK_OUT_MS);
}

/** Tạm dừng hẹn giờ (rê chuột hoặc focus vào phản hồi). */
export function pauseFeedback() {
  if (!snapshot.item || snapshot.paused || snapshot.phase === "out") return;
  clear();
  remaining = Math.max(0, deadline - Date.now());
  emit({ paused: true });
}

/** Chạy tiếp hẹn giờ với thời gian còn lại. */
export function resumeFeedback() {
  if (!snapshot.item || !snapshot.paused) return;
  emit({ paused: false });
  arm(remaining);
}

/** Thời gian (ms) phản hồi hiện tại đã chạy, để vòng đếm ngược nối tiếp khi đổi khe. */
export function getFeedbackElapsed() {
  const item = snapshot.item;
  if (!item) return 0;
  const left = snapshot.paused ? remaining : Math.max(0, deadline - Date.now());
  return Math.min(item.duration, Math.max(0, item.duration - left));
}

/** Id phản hồi mới nhất đã phát (0 khi chưa có); dùng để biết lỗi có sau một lần lưu hay không. */
export const latestFeedbackId = () => nextItemId;

/**
 * Trình đọc màn hình chỉ đọc mỗi phản hồi một lần: trả về true ở lần đầu cho id này,
 * kể cả khi phản hồi chuyển sang khe khác (Sheet đóng, chuyển trang).
 */
export function claimAnnouncement(id: number) {
  if (id <= lastAnnouncedId) return false;
  lastAnnouncedId = id;
  return true;
}

/** Cấp id cho một khe (gọi trong bộ khởi tạo useState, không có tác dụng phụ khác). */
export function allocateFeedbackSlotId() {
  nextSlotId += 1;
  return nextSlotId;
}

/** Đăng ký khe đã có id khi mount; trả về hàm gỡ. */
export function registerFeedbackSlot(id: number, priority: number) {
  const slot = { id, priority };
  slots = [...slots.filter((s) => s.id !== id), slot];
  emit({ slot: topSlot() });
  return () => {
    const wasVisible = snapshot.slot === id;
    slots = slots.filter((s) => s.id !== id);
    emit({ slot: topSlot() });
    // Khe đang hiện bị gỡ khi đang tạm dừng (Esc đóng Sheet, chuyển trang): không có
    // mouseleave/blur nào bắn ra, nên chạy tiếp hẹn giờ để phản hồi không treo mãi.
    if (wasVisible) resumeFeedback();
  };
}

export function subscribeFeedback(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getFeedbackSnapshot = () => snapshot;
export const getFeedbackServerSnapshot = () => EMPTY;

/**
 * Trạng thái nút Lưu (SaveButtonLabel): đang lưu → "pending"; có phản hồi lỗi/mất mạng
 * phát ra sau khi lần lưu này bắt đầu (`attemptStartId`) và đang hiện → "error"; còn lại "idle".
 */
export function saveLabelState(
  snap: FeedbackSnapshot,
  pending: boolean,
  attemptStartId: number | null,
): "idle" | "pending" | "error" {
  if (pending) return "pending";
  const item = snap.item;
  if (
    attemptStartId !== null &&
    item &&
    item.id > attemptStartId &&
    snap.phase === "in" &&
    (item.kind === "error" || item.kind === "offline")
  ) {
    return "error";
  }
  return "idle";
}

/** Chỉ dùng trong test: đưa store về trạng thái đầu. */
export function resetFeedbackStore() {
  clear();
  slots = [];
  nextItemId = 0;
  nextSlotId = 0;
  lastAnnouncedId = 0;
  snapshot = EMPTY;
}
