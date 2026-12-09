import { runCommandAction } from "@/features/assistant/actions";
import type {
  CommandResult,
  SavedCommandItem,
  SkippedCommandItem,
} from "@/features/assistant/schema";
import { MAX_COMMAND_LENGTH } from "@/features/assistant/schema";
import { deleteEventAction } from "@/features/calendar/actions";
import { deleteTransactionAction } from "@/features/finance/actions";
import {
  setHabitCheckAction,
  undoHabitLogAction,
} from "@/features/habits/actions";
import { deleteNoteAction } from "@/features/notes/actions";
import { deleteTodoAction } from "@/features/todo/actions";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

/**
 * Phiên nhập của ô nhập thông minh. Giữ ngoài nội dung sheet vì: nút "+" có hai bản (nổi và trên thanh),
 * đóng sheet khi đang gửi vẫn phải khóa gửi lại và còn kết quả cho lần mở kế tiếp.
 */

export type UndoState = "idle" | "busy" | "failed" | "done";
export type SavedRow = SavedCommandItem & { undoState: UndoState };

export type CommandSession = {
  text: string;
  sending: boolean;
  saved: SavedRow[];
  skipped: SkippedCommandItem[];
  /** Câu báo khi không ghi được gì; `urgent` là lỗi. */
  notice: { text: string; urgent: boolean } | null;
};

export const EMPTY_SESSION: CommandSession = {
  text: "",
  sending: false,
  saved: [],
  skipped: [],
  notice: null,
};

const rowKey = (row: SavedCommandItem) => `${row.kind}:${row.id}`;

/** Câu tóm tắt đầu danh sách; chuỗi rỗng khi chưa có gì để tóm tắt. */
export function summaryHeading(
  saved: readonly SavedRow[],
  skipped: readonly SkippedCommandItem[],
): string {
  if (saved.length === 0 && skipped.length === 0) return "";
  const n = saved.filter((r) => r.undoState !== "done").length;
  if (saved.length === 0) return t("assistant.result.none");
  return (
    skipped.length > 0
      ? t("assistant.result.savedSome").replace("{m}", String(skipped.length))
      : t("assistant.result.saved")
  ).replace("{n}", String(n));
}

/** Đoạn chưa ghi được giữ lại trong ô để bổ sung rồi gửi lại. */
export function keptText(skipped: readonly SkippedCommandItem[]): string {
  const sources = skipped.filter((s) => !s.done).map((s) => s.source);
  return [...new Set(sources)].join(", ").slice(0, MAX_COMMAND_LENGTH);
}

/** Ghép kết quả của một lần gửi vào phiên; mục đã ghi trước đó vẫn còn để Hoàn tác. */
export function applyResult(
  session: CommandSession,
  result: CommandResult,
): CommandSession {
  const base = { ...session, sending: false };
  if (result.status === "error") {
    return {
      ...base,
      notice: {
        text: t(`assistant.failure.${result.reason}`),
        urgent: true,
      },
    };
  }
  if (result.saved.length === 0 && result.skipped.length === 0) {
    return {
      ...base,
      notice: { text: t("assistant.input.nothing"), urgent: false },
    };
  }
  const added: SavedRow[] = result.saved.map((item) => ({
    ...item,
    undoState: "idle",
  }));
  const keys = new Set(added.map(rowKey));
  return {
    text: keptText(result.skipped),
    sending: false,
    saved: [...session.saved.filter((r) => !keys.has(rowKey(r))), ...added],
    skipped: result.skipped,
    notice: null,
  };
}

let session = EMPTY_SESSION;
let sheetOpen = false;
/** Tăng khi bỏ phiên (rời khu đăng nhập) để kết quả về muộn không lọt sang phiên sau. */
let generation = 0;
const listeners = new Set<() => void>();

function set(next: CommandSession) {
  session = next;
  listeners.forEach((listener) => listener());
}

export function subscribeCommand(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      generation += 1;
      session = EMPTY_SESSION;
      sheetOpen = false;
    }
  };
}

export const getCommandSnapshot = () => session;
export const getCommandServerSnapshot = () => EMPTY_SESSION;

export function setCommandText(text: string) {
  set({ ...session, text });
}

/** Sheet mở; trả hàm gọi khi đóng: bỏ tóm tắt, giữ câu đang gõ; đang gửi thì giữ nguyên chờ kết quả. */
export function openCommandSheet() {
  sheetOpen = true;
  return () => {
    sheetOpen = false;
    if (!session.sending) set({ ...EMPTY_SESSION, text: session.text });
  };
}

export async function sendCommand(context: {
  defaultDate: string;
  lastWalletId: string | null;
}) {
  const text = session.text.trim();
  if (!text || session.sending) return;
  const sentIn = generation;
  set({ ...session, sending: true, notice: null });

  let next: CommandSession;
  try {
    const res = await runCommandAction({ text, ...context });
    next = res.ok
      ? applyResult(session, res.data)
      : {
          ...session,
          sending: false,
          notice: { text: res.error.message, urgent: true },
        };
  } catch {
    // Không biết máy chủ đã ghi chưa nên không nói "chưa ghi gì".
    next = {
      ...session,
      sending: false,
      notice: { text: t("assistant.failure.unknown"), urgent: true },
    };
  }
  if (sentIn !== generation) return;
  set(next);

  if (sheetOpen) return;
  if (next.notice) {
    if (next.notice.urgent) notifyError(next.notice.text);
    else notifyInfo(next.notice.text);
  } else {
    notifyInfo(summaryHeading(next.saved, next.skipped), { kind: "added" });
  }
}

function runUndo({ undo }: SavedCommandItem) {
  switch (undo.type) {
    case "transaction":
      return deleteTransactionAction(undo.id);
    case "event":
      return deleteEventAction(undo.id);
    case "todo":
      return deleteTodoAction(undo.id);
    case "note":
      return deleteNoteAction(undo.id);
    case "habitLog":
      return undoHabitLogAction({ id: undo.id });
    case "habitCheck":
      return setHabitCheckAction({ habitId: undo.habitId, done: false });
  }
}

export async function undoCommandRow(row: SavedRow) {
  const key = rowKey(row);
  const mark = (undoState: UndoState) =>
    set({
      ...session,
      saved: session.saved.map((r) =>
        rowKey(r) === key ? { ...r, undoState } : r,
      ),
    });
  mark("busy");
  try {
    const res = await runUndo(row);
    mark(res.ok ? "done" : "failed");
  } catch {
    mark("failed");
  }
}
