"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FeedbackAction, FeedbackKind, FeedbackState } from "./feedback";

/** Thời gian hiện, giữ đúng UX-DR9 của toast: 4 giây, có Hoàn tác thì 6 giây. */
export const FEEDBACK_MS = 4000;
export const FEEDBACK_UNDO_MS = 6000;
/** Thời gian mờ đi trước khi gỡ (khớp --lm-svg-fast). */
const OUT_MS = 150;

export type FeedbackItem = {
  /** Tăng mỗi lần hiện, dùng làm `key` để glyph vẽ lại. */
  id: number;
  kind: FeedbackKind;
  message: string;
  action?: FeedbackAction;
  duration: number;
};

/**
 * Quản lý một dòng InlineFeedback: tối đa một phản hồi (mới thay cũ, như toast),
 * tự ẩn sau `duration`, tạm dừng khi rê chuột hoặc focus, Hoàn tác thì ẩn ngay.
 */
export function useInlineFeedback() {
  const [item, setItem] = useState<FeedbackItem | null>(null);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [paused, setPaused] = useState(false);
  const idRef = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const deadline = useRef(0);
  const remaining = useRef(0);

  const clear = () => clearTimeout(timer.current);

  const dismiss = useCallback(() => {
    clear();
    setPhase("out");
    const id = idRef.current;
    timer.current = setTimeout(() => {
      if (idRef.current === id) setItem(null);
    }, OUT_MS);
  }, []);

  const arm = useCallback(
    (ms: number) => {
      clear();
      remaining.current = ms;
      deadline.current = Date.now() + ms;
      timer.current = setTimeout(dismiss, ms);
    },
    [dismiss],
  );

  const show = useCallback(
    (
      kind: FeedbackKind,
      message: string,
      opts: { action?: FeedbackAction; duration?: number } = {},
    ) => {
      const duration = opts.duration ?? (opts.action ? FEEDBACK_UNDO_MS : FEEDBACK_MS);
      idRef.current += 1;
      const action = opts.action && {
        label: opts.action.label,
        onClick: () => {
          dismiss();
          opts.action!.onClick();
        },
      };
      setItem({ id: idRef.current, kind, message, action, duration });
      setPhase("in");
      setPaused(false);
      arm(duration);
    },
    [arm, dismiss],
  );

  const pause = useCallback(() => {
    if (!item || paused) return;
    clear();
    remaining.current = Math.max(0, deadline.current - Date.now());
    setPaused(true);
  }, [item, paused]);

  const resume = useCallback(() => {
    if (!item || !paused) return;
    setPaused(false);
    arm(remaining.current);
  }, [item, paused, arm]);

  useEffect(() => clear, []);

  return { item, phase, paused, show, dismiss, pause, resume };
}

/**
 * Trạng thái cho nút Lưu dùng FeedbackLabel: chạy một thao tác bất đồng bộ,
 * pending → success (giữ `successMs`) → idle; lỗi giữ `errorMs`. Lần chạy mới thay lần cũ.
 */
export function useActionFeedback({ successMs = 1200, errorMs = 2400 } = {}) {
  const [state, setState] = useState<FeedbackState>("idle");
  const run = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const start = useCallback(
    async <T,>(task: () => Promise<T>): Promise<T | undefined> => {
      const id = ++run.current;
      clearTimeout(timer.current);
      setState("pending");
      try {
        const result = await task();
        if (id === run.current) {
          setState("success");
          timer.current = setTimeout(() => id === run.current && setState("idle"), successMs);
        }
        return result;
      } catch {
        if (id === run.current) {
          setState("error");
          timer.current = setTimeout(() => id === run.current && setState("idle"), errorMs);
        }
        return undefined;
      }
    },
    [successMs, errorMs],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return { state, run: start, reset: () => setState("idle") };
}

/**
 * Trạng thái hiệu ứng cho từng hàng: `flash(id, "added")` nháy nền rồi về idle;
 * `remove(id, done)` thu gọn hàng rồi gọi `done` để gỡ khỏi dữ liệu.
 */
export function useRowFeedback({ flashMs = 900, removeMs = 200 } = {}) {
  const [rows, setRows] = useState<Record<string, "added" | "updated" | "removing">>({});
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const later = (fn: () => void, ms: number) => {
    const h = setTimeout(() => {
      timers.current.delete(h);
      fn();
    }, ms);
    timers.current.add(h);
  };
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  const set = (id: string, value?: "added" | "updated" | "removing") =>
    setRows((prev) => {
      const next = { ...prev };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });

  const flash = useCallback(
    (id: string, kind: "added" | "updated") => {
      set(id, kind);
      later(() => set(id), flashMs);
    },
    [flashMs],
  );

  const remove = useCallback(
    (id: string, done: () => void) => {
      set(id, "removing");
      later(() => {
        set(id);
        done();
      }, removeMs);
    },
    [removeMs],
  );

  return { stateOf: (id: string) => rows[id] ?? "idle", flash, remove };
}
