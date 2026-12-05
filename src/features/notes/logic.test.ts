import { describe, expect, it } from "vitest";
import {
  decideNoteLeave,
  evaluateNoteDraft,
  extractNoteExcerpt,
  filterNotes,
  formatNoteUpdatedAt,
  groupPinnedNotes,
  listNoteTags,
  normalizeNoteTags,
  noteCounterState,
  pickRandomQuote,
  shouldWarnBeforeUnload,
} from "./logic";
import {
  noteListHref,
  parseNotesTab,
  parseNoteView,
  saveNoteSchema,
  saveQuoteSchema,
} from "./schema";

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

const note = (
  title: string,
  extra: Partial<{
    contentMd: string;
    tags: string[];
    pinned: boolean;
    day: number;
  }> = {},
) => ({
  title,
  contentMd: extra.contentMd ?? "",
  tags: extra.tags ?? [],
  pinned: extra.pinned ?? false,
  createdAt: new Date(Date.UTC(2026, 11, 1)),
  updatedAt: new Date(Date.UTC(2026, 11, extra.day ?? 1)),
});

describe("thẻ, tìm kiếm và ghim", () => {
  const list = [
    note("Kế hoạch đọc sách", { tags: ["Đọc sách"], day: 1 }),
    note("Đà Lạt", {
      contentMd: "Lên kế hoạch đi chơi",
      tags: ["Du lịch"],
      day: 3,
    }),
    note("Quà cho mẹ", { tags: ["Gia đình", "du lịch"], pinned: true, day: 2 }),
  ];

  it("chuẩn hóa thẻ: gộp khoảng trắng, bỏ rỗng và trùng khác hoa thường", () => {
    expect(
      normalizeNoteTags([
        "  Đọc   sách ",
        "đọc sách",
        "",
        "  ",
        "Du lịch".normalize("NFD"),
      ]),
    ).toEqual(["Đọc sách", "Du lịch"]);
  });

  it("tìm bỏ dấu trong tiêu đề hoặc nội dung, cùng thỏa với thẻ", () => {
    expect(filterNotes(list, { q: "ke hoach", tag: "" })).toHaveLength(2);
    expect(
      filterNotes(list, { q: "ke hoach", tag: "DU LỊCH" }).map((n) => n.title),
    ).toEqual(["Đà Lạt"]);
    expect(filterNotes(list, { q: "", tag: "du lịch" })).toHaveLength(2);
    expect(filterNotes(list, { q: "", tag: "lạ" })).toEqual([]);
    expect(filterNotes(list, { q: "", tag: "" })).toHaveLength(3);
  });

  it("tách nhóm ghim, trong nhóm sửa gần nhất trước", () => {
    const groups = groupPinnedNotes(list);
    expect(groups.pinned.map((n) => n.title)).toEqual(["Quà cho mẹ"]);
    expect(groups.others.map((n) => n.title)).toEqual([
      "Đà Lạt",
      "Kế hoạch đọc sách",
    ]);
  });

  it("liệt kê thẻ đang dùng không trùng, xếp theo tiếng Việt", () => {
    expect(listNoteTags(list)).toEqual(["Du lịch", "Đọc sách", "Gia đình"]);
  });

  it("đổi thẻ tính là thay đổi; ghi chú mới chỉ có thẻ không phải bản trống", () => {
    const base = {
      title: "A",
      contentMd: "",
      lastSavedTitle: "A",
      lastSavedContentMd: "",
      isPersisted: true,
    };
    expect(
      evaluateNoteDraft({ ...base, tags: ["x"], lastSavedTags: [] }).canSave,
    ).toBe(true);
    expect(
      evaluateNoteDraft({ ...base, tags: ["x"], lastSavedTags: ["x"] }).isDirty,
    ).toBe(false);
    expect(
      decideNoteLeave({
        title: "",
        contentMd: "",
        tags: ["x"],
        lastSavedTitle: null,
        lastSavedContentMd: null,
        isPersisted: false,
        saveStatus: "idle",
        online: true,
      }),
    ).toBe("confirm-discard");
  });

  it("schema chặn thẻ thứ 11 và thẻ quá 30 ký tự; thẻ trùng được gộp", () => {
    const parse = (tags: string[]) =>
      saveNoteSchema.safeParse({ id: crypto.randomUUID(), title: "A", tags });
    const ten = Array.from({ length: 10 }, (_, i) => `t${i}`);
    expect(parse([...ten, "T0"]).success).toBe(true);
    expect(parse([...ten, "t10"]).success).toBe(false);
    expect(parse(["a".repeat(30)]).success).toBe(true);
    expect(parse(["a".repeat(31)]).success).toBe(false);
  });

  it("đọc và dựng địa chỉ danh sách", () => {
    expect(parseNoteView({ q: ["  kế   hoạch "], tag: undefined })).toEqual({
      q: "kế hoạch",
      tag: "",
    });
    expect(noteListHref({ q: "", tag: "" })).toBe("/notes");
    expect(
      parseNoteView(
        Object.fromEntries(
          new URL(noteListHref({ q: "a&b", tag: "Đọc sách" }), "http://x")
            .searchParams,
        ),
      ),
    ).toEqual({ q: "a&b", tag: "Đọc sách" });
  });
});

describe("pickRandomQuote", () => {
  const list = [{ id: "a" }, { id: "b" }, { id: "c" }];

  it("trả null khi chưa có câu nào", () => {
    expect(pickRandomQuote([])).toBeNull();
  });

  it("chọn theo hàm ngẫu nhiên trên toàn bộ danh sách", () => {
    expect(pickRandomQuote(list, null, () => 0)?.id).toBe("a");
    expect(pickRandomQuote(list, null, () => 0.99)?.id).toBe("c");
  });

  it("không lặp câu đang hiện khi còn câu khác", () => {
    for (const r of [0, 0.5, 0.99]) {
      expect(pickRandomQuote(list, "a", () => r)?.id).not.toBe("a");
    }
  });

  it("chỉ có một câu thì vẫn trả câu đó", () => {
    expect(pickRandomQuote([{ id: "a" }], "a")?.id).toBe("a");
  });
});

describe("saveQuoteSchema và parseNotesTab", () => {
  const id = "3f6c2a0e-8d4b-4c1e-9a57-1b2c3d4e5f60";

  it("cắt khoảng trắng hai đầu, giữ xuống dòng, nguồn trống thành null", () => {
    expect(
      saveQuoteSchema.parse({ id, text: "  dòng 1\ndòng 2  ", source: "  " }),
    ).toEqual({ id, text: "dòng 1\ndòng 2", source: null });
  });

  it("chặn nội dung rỗng, quá 500 và nguồn quá 100 ký tự", () => {
    expect(saveQuoteSchema.safeParse({ id, text: "  " }).success).toBe(false);
    expect(
      saveQuoteSchema.safeParse({ id, text: "a".repeat(501) }).success,
    ).toBe(false);
    expect(
      saveQuoteSchema.safeParse({ id, text: "a", source: "b".repeat(101) })
        .success,
    ).toBe(false);
    expect(
      saveQuoteSchema.safeParse({
        id,
        text: "a".repeat(500),
        source: "b".repeat(100),
      }).success,
    ).toBe(true);
  });

  it("chỉ nhận tab quotes, còn lại về notes", () => {
    expect(parseNotesTab({ tab: "quotes" })).toBe("quotes");
    expect(parseNotesTab({ tab: "x" })).toBe("notes");
    expect(parseNotesTab({})).toBe("notes");
  });
});
