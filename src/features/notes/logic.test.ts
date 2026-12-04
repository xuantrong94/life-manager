import { describe, expect, it } from "vitest";
import {
  decideNoteLeave,
  evaluateNoteDraft,
  extractNoteExcerpt,
  formatNoteUpdatedAt,
  noteCounterState,
  shouldWarnBeforeUnload,
} from "./logic";

describe("extractNoteExcerpt", () => {
  it("trả về chuỗi rỗng khi nội dung trống hoặc chỉ có khoảng trắng", () => {
    expect(extractNoteExcerpt("")).toBe("");
    expect(extractNoteExcerpt("   \n\t  ")).toBe("");
  });

  it("gỡ cú pháp markdown và gom thành một dòng sạch", () => {
    const md = [
      "# Kế hoạch đọc sách",
      "",
      "Hoàn thành **Atomic Habits** và *3 thói quen nhỏ*.",
      "- [x] Đọc chương 4",
      "- [ ] Tóm tắt ý chính",
      "> Trích dẫn hay",
      "| Ngày | Thời lượng |",
      "|---|---|",
      "| Thứ 5 | 25 phút |",
      "Xem [tài liệu](https://example.com) và `npm test`.",
    ].join("\n");

    const excerpt = extractNoteExcerpt(md, 300);
    expect(excerpt).toContain("Kế hoạch đọc sách");
    expect(excerpt).toContain("Atomic Habits");
    expect(excerpt).toContain("3 thói quen nhỏ");
    expect(excerpt).toContain("Đọc chương 4");
    expect(excerpt).toContain("tài liệu");
    expect(excerpt).not.toContain("**");
    expect(excerpt).not.toContain("https://example.com");
    expect(excerpt).not.toContain("[x]");
    expect(excerpt).not.toContain("|");
  });

  it("cắt gọn kèm dấu ba chấm khi vượt quá độ dài tối đa", () => {
    const long = "a".repeat(200);
    const res = extractNoteExcerpt(long, 50);
    expect(res.length).toBeLessThanOrEqual(51);
    expect(res.endsWith("…")).toBe(true);
  });
});

describe("formatNoteUpdatedAt", () => {
  // 2026-12-04 10:30:00 +07:00 = 2026-12-04T03:30:00Z
  const now = new Date("2026-12-04T03:30:00.000Z");

  it("hiện Vừa xong dưới 1 phút", () => {
    const updated = new Date("2026-12-04T03:29:30.000Z");
    expect(formatNoteUpdatedAt(updated, now)).toBe("Vừa xong");
  });

  it("hiện Sửa X phút trước dưới 60 phút", () => {
    const updated = new Date("2026-12-04T03:20:00.000Z");
    expect(formatNoteUpdatedAt(updated, now)).toBe("Sửa 10 phút trước");
  });

  it("hiện Hôm nay · HH:mm khi cùng ngày nhưng từ 60 phút trở lên", () => {
    const updated = new Date("2026-12-04T01:15:00.000Z"); // 08:15 +07
    expect(formatNoteUpdatedAt(updated, now)).toBe("Hôm nay · 08:15");
  });

  it("hiện Hôm qua · HH:mm khi thuộc ngày hôm trước theo giờ VN", () => {
    const updated = new Date("2026-12-03T14:40:00.000Z"); // 21:40 +07 ngày 03/12
    expect(formatNoteUpdatedAt(updated, now)).toBe("Hôm qua · 21:40");
  });

  it("hiện dd/MM/yyyy · HH:mm khi cũ hơn hôm qua", () => {
    const updated = new Date("2026-12-01T02:15:00.000Z"); // 09:15 +07 ngày 01/12
    expect(formatNoteUpdatedAt(updated, now)).toBe("01/12/2026 · 09:15");
  });
});

describe("evaluateNoteDraft và decideNoteLeave", () => {
  it("rời im lặng khi ghi chú mới trống cả tiêu đề và nội dung", () => {
    const input = {
      title: "   ",
      contentMd: "",
      lastSavedTitle: null,
      lastSavedContentMd: null,
      isPersisted: false,
      saveStatus: "idle" as const,
      online: true,
    };
    expect(evaluateNoteDraft(input).isEmpty).toBe(true);
    expect(decideNoteLeave(input)).toBe("leave");
    expect(shouldWarnBeforeUnload(input)).toBe(false);
  });

  it("hỏi Bỏ thay đổi khi đã gõ nội dung nhưng thiếu tiêu đề", () => {
    const input = {
      title: "   ",
      contentMd: "Nội dung chưa có tiêu đề",
      lastSavedTitle: null,
      lastSavedContentMd: null,
      isPersisted: false,
      saveStatus: "missing-title" as const,
      online: true,
    };
    expect(evaluateNoteDraft(input).canSave).toBe(false);
    expect(decideNoteLeave(input)).toBe("confirm-discard");
    expect(shouldWarnBeforeUnload(input)).toBe(true);
  });

  it("lưu nốt rồi rời khi có thay đổi hợp lệ và đang có mạng", () => {
    const input = {
      title: "Ghi chú mới",
      contentMd: "Nội dung",
      lastSavedTitle: null,
      lastSavedContentMd: null,
      isPersisted: false,
      saveStatus: "idle" as const,
      online: true,
    };
    expect(evaluateNoteDraft(input).canSave).toBe(true);
    expect(decideNoteLeave(input)).toBe("flush-and-leave");
    expect(shouldWarnBeforeUnload(input)).toBe(true);
  });

  it("rời im lặng khi đã lưu xong và không còn thay đổi", () => {
    const input = {
      title: "Ghi chú cũ",
      contentMd: "Nội dung cũ",
      lastSavedTitle: "Ghi chú cũ",
      lastSavedContentMd: "Nội dung cũ",
      isPersisted: true,
      saveStatus: "saved" as const,
      online: true,
    };
    expect(evaluateNoteDraft(input).isDirty).toBe(false);
    expect(decideNoteLeave(input)).toBe("leave");
    expect(shouldWarnBeforeUnload(input)).toBe(false);
  });

  it("cảnh báo khi mất mạng hoặc lưu lỗi mà còn chữ chưa đồng bộ", () => {
    const input = {
      title: "Ghi chú cũ",
      contentMd: "Nội dung mới",
      lastSavedTitle: "Ghi chú cũ",
      lastSavedContentMd: "Nội dung cũ",
      isPersisted: true,
      saveStatus: "error" as const,
      online: true,
    };
    expect(decideNoteLeave(input)).toBe("confirm-discard");
    expect(shouldWarnBeforeUnload(input)).toBe(true);

    const offlineInput = {
      ...input,
      saveStatus: "offline" as const,
      online: false,
    };
    expect(decideNoteLeave(offlineInput)).toBe("confirm-discard");
  });
});

describe("noteCounterState", () => {
  it("phân loại đúng normal, near (≥ 90%) và limit", () => {
    expect(noteCounterState(100, 200)).toBe("normal");
    expect(noteCounterState(179, 200)).toBe("normal");
    expect(noteCounterState(180, 200)).toBe("near");
    expect(noteCounterState(200, 200)).toBe("limit");
  });
});
