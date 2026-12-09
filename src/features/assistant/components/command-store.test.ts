import { describe, expect, it, vi } from "vitest";

// Store chỉ cần chữ ký của các Server Action; không nạp mã máy chủ trong unit test.
vi.mock("@/features/assistant/actions", () => ({ runCommandAction: vi.fn() }));
vi.mock("@/features/calendar/actions", () => ({}));
vi.mock("@/features/finance/actions", () => ({}));
vi.mock("@/features/habits/actions", () => ({}));
vi.mock("@/features/notes/actions", () => ({}));
vi.mock("@/features/todo/actions", () => ({}));

import type { SavedCommandItem } from "@/features/assistant/schema";
import {
  applyResult,
  EMPTY_SESSION,
  keptText,
  summaryHeading,
} from "./command-store";

const item = (id: string): SavedCommandItem => ({
  kind: "todo",
  id,
  tag: "Việc",
  title: id,
  details: "Hôm nay",
  href: "/todo",
  undo: { type: "todo", id },
});

const sending = { ...EMPTY_SESSION, text: "câu đang gửi", sending: true };

describe("applyResult", () => {
  it("ghi hết: ô trống, tiêu đề đếm số mục", () => {
    const next = applyResult(sending, {
      status: "ok",
      saved: [item("a"), item("b")],
      skipped: [],
    });
    expect(next).toMatchObject({ text: "", sending: false, notice: null });
    expect(summaryHeading(next.saved, next.skipped)).toBe("Đã ghi 2 mục");
  });

  it("ghi một phần: giữ đoạn chưa ghi, mục đã ghi trước vẫn còn", () => {
    const first = applyResult(sending, {
      status: "ok",
      saved: [item("a")],
      skipped: [{ source: "ăn trưa", reason: "thiếu số tiền" }],
    });
    expect(first.text).toBe("ăn trưa");
    expect(summaryHeading(first.saved, first.skipped)).toBe(
      "Đã ghi 1 mục, chưa ghi 1",
    );
    const second = applyResult(first, {
      status: "ok",
      saved: [item("b")],
      skipped: [],
    });
    expect(second.saved.map((r) => r.id)).toEqual(["a", "b"]);
  });

  it.each(["limit", "failed", "missingKey"] as const)(
    "lỗi %s: câu còn nguyên và báo chưa ghi gì",
    (reason) => {
      const next = applyResult(sending, { status: "error", reason });
      expect(next.text).toBe("câu đang gửi");
      expect(next.notice?.urgent).toBe(true);
      expect(next.notice?.text).toContain("Chưa ghi gì");
    },
  );

  it("không nhận ra thao tác: nhắc nhẹ, không có tóm tắt", () => {
    const next = applyResult(sending, {
      status: "ok",
      saved: [],
      skipped: [],
    });
    expect(next.notice?.urgent).toBe(false);
    expect(summaryHeading(next.saved, next.skipped)).toBe("");
  });
});

describe("tóm tắt", () => {
  it("mục đã hoàn tác không còn được đếm", () => {
    expect(
      summaryHeading(
        [
          { ...item("a"), undoState: "done" },
          { ...item("b"), undoState: "idle" },
        ],
        [],
      ),
    ).toBe("Đã ghi 1 mục");
  });

  it("mục đã có sẵn không giữ lại trong ô", () => {
    expect(
      keptText([
        { source: "tập thể dục", reason: "đã đánh dấu", done: true },
        { source: "ăn trưa", reason: "x" },
        { source: "ăn trưa", reason: "y" },
      ]),
    ).toBe("ăn trưa");
    expect(summaryHeading([], [{ source: "x", reason: "y", done: true }])).toBe(
      "Chưa ghi được mục nào",
    );
  });
});
