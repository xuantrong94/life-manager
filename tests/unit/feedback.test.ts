import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FeedbackLabel,
  InlineFeedback,
} from "@/components/shared/motion-icons";
import {
  FEEDBACK_ACTION_MS,
  FEEDBACK_MS,
  FEEDBACK_OUT_MS,
  allocateFeedbackSlotId,
  claimAnnouncement,
  dismissFeedback,
  getFeedbackElapsed,
  getFeedbackSnapshot,
  latestFeedbackId,
  saveLabelState,
  pauseFeedback,
  registerFeedbackSlot,
  resetFeedbackStore,
  resumeFeedback,
  showFeedback,
} from "@/lib/feedback-store";
import {
  notifyAction,
  notifyError,
  notifyInfo,
  notifyOffline,
  notifyUndo,
} from "@/lib/notify";
import {
  clearRow,
  flashRow,
  getRowState,
  markRowRemoving,
  resetRowFeedbackStore,
  ROW_FLASH_MS,
  runRowRemoval,
} from "@/lib/row-feedback-store";

beforeEach(() => {
  vi.useFakeTimers();
  resetFeedbackStore();
  resetRowFeedbackStore();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("feedback-store", () => {
  it("mới thay cũ: chỉ giữ phản hồi sau cùng", () => {
    showFeedback("success", "Đã lưu");
    showFeedback("error", "Không lưu được");
    expect(getFeedbackSnapshot().item?.message).toBe("Không lưu được");
    expect(getFeedbackSnapshot().item?.kind).toBe("error");
  });

  it("tự ẩn sau 4 giây (mờ 150ms rồi gỡ)", () => {
    showFeedback("info", "x");
    vi.advanceTimersByTime(FEEDBACK_MS - 1);
    expect(getFeedbackSnapshot().phase).toBe("in");
    vi.advanceTimersByTime(1);
    expect(getFeedbackSnapshot().phase).toBe("out");
    vi.advanceTimersByTime(FEEDBACK_OUT_MS);
    expect(getFeedbackSnapshot().item).toBeNull();
  });

  it("có hành động thì 6 giây; bấm hành động thì ẩn ngay và chạy callback", () => {
    const undo = vi.fn();
    showFeedback("deleted", "Đã xóa", {
      action: { label: "Hoàn tác", onClick: undo },
    });
    expect(getFeedbackSnapshot().item?.duration).toBe(FEEDBACK_ACTION_MS);
    getFeedbackSnapshot().item?.action?.onClick();
    expect(undo).toHaveBeenCalledOnce();
    expect(getFeedbackSnapshot().phase).toBe("out");
  });

  it("tạm dừng giữ thời gian còn lại, chạy tiếp đúng phần còn lại", () => {
    showFeedback("info", "x");
    vi.advanceTimersByTime(1000);
    pauseFeedback();
    vi.advanceTimersByTime(10_000);
    expect(getFeedbackSnapshot().item).not.toBeNull();
    expect(getFeedbackSnapshot().paused).toBe(true);
    resumeFeedback();
    vi.advanceTimersByTime(FEEDBACK_MS - 1000 - 1);
    expect(getFeedbackSnapshot().phase).toBe("in");
    vi.advanceTimersByTime(1);
    expect(getFeedbackSnapshot().phase).toBe("out");
  });

  it("khe ưu tiên cao nhất hiển thị; cùng ưu tiên thì khe mount sau; gỡ khe thì khe khác nhận lại", () => {
    const page = allocateFeedbackSlotId();
    const sheet = allocateFeedbackSlotId();
    const shell = allocateFeedbackSlotId();
    const offPage = registerFeedbackSlot(page, 1);
    const offSheet = registerFeedbackSlot(sheet, 2);
    registerFeedbackSlot(shell, 0);
    expect(getFeedbackSnapshot().slot).toBe(sheet);
    offSheet();
    expect(getFeedbackSnapshot().slot).toBe(page);
    offPage();
    expect(getFeedbackSnapshot().slot).toBe(shell);
  });

  it("phản hồi giữ nguyên khi khe đổi (Sheet đóng thì trang hiện tiếp)", () => {
    const page = allocateFeedbackSlotId();
    const sheet = allocateFeedbackSlotId();
    registerFeedbackSlot(page, 1);
    const offSheet = registerFeedbackSlot(sheet, 2);
    showFeedback("added", "Đã thêm việc");
    offSheet();
    expect(getFeedbackSnapshot().item?.message).toBe("Đã thêm việc");
    expect(getFeedbackSnapshot().slot).toBe(page);
  });

  it("dismiss khi không có phản hồi thì không làm gì", () => {
    expect(() => dismissFeedback()).not.toThrow();
    expect(getFeedbackSnapshot().item).toBeNull();
  });
});

describe("notify (giữ API cũ)", () => {
  it("notifyError → error; notifyInfo có kind; notifyUndo mặc định deleted kèm Hoàn tác", () => {
    notifyError("Lỗi");
    expect(getFeedbackSnapshot().item?.kind).toBe("error");
    notifyInfo("Đã lưu", { kind: "success" });
    expect(getFeedbackSnapshot().item?.kind).toBe("success");
    notifyInfo("Thông tin");
    expect(getFeedbackSnapshot().item?.kind).toBe("info");
    notifyUndo("Đã xóa", () => {});
    expect(getFeedbackSnapshot().item?.kind).toBe("deleted");
    expect(getFeedbackSnapshot().item?.action?.label).toBe("Hoàn tác");
    notifyUndo("Đã ghi", () => {}, { kind: "success" });
    expect(getFeedbackSnapshot().item?.kind).toBe("success");
  });
});

describe("row-feedback-store", () => {
  it("flashRow nháy rồi về idle", () => {
    flashRow("a", "added");
    expect(getRowState("a")).toBe("added");
    vi.advanceTimersByTime(ROW_FLASH_MS);
    expect(getRowState("a")).toBe("idle");
  });

  it("markRowRemoving giữ tới khi clearRow (xóa lỗi thì hiện lại)", () => {
    markRowRemoving("b");
    vi.advanceTimersByTime(60_000);
    expect(getRowState("b")).toBe("removing");
    clearRow("b");
    expect(getRowState("b")).toBe("idle");
  });
});

describe("InlineFeedback, FeedbackLabel", () => {
  const html = <P extends object>(el: FunctionComponent<P>, props: P) =>
    renderToStaticMarkup(createElement(el, props));

  it("thường là role=status, lỗi/mất mạng là role=alert", () => {
    expect(html(InlineFeedback, { kind: "success", message: "x" })).toContain(
      'role="status"',
    );
    expect(html(InlineFeedback, { kind: "error", message: "x" })).toContain(
      'role="alert"',
    );
    expect(html(InlineFeedback, { kind: "offline", message: "x" })).toContain(
      'role="alert"',
    );
  });

  it("có hành động + countdown thì hiện nút và vòng đếm ngược", () => {
    const out = html(InlineFeedback, {
      kind: "deleted",
      message: "Đã xóa",
      action: { label: "Hoàn tác", onClick: () => {} },
      countdown: 6000,
    });
    expect(out).toContain("Hoàn tác");
    expect(out).toContain("CountdownRing");
  });

  it("FeedbackLabel dựng đủ 4 nhãn chồng nhau, chỉ nhãn hiện tại không aria-hidden", () => {
    const out = html(FeedbackLabel, {
      state: "error",
      idle: "Lưu",
      pending: "Đang lưu",
      success: "Đã lưu",
      error: "Thử lại",
    });
    for (const text of ["Lưu", "Đang lưu", "Đã lưu", "Thử lại"]) {
      expect(out).toContain(text);
    }
    expect(out).toContain('data-for="error" aria-hidden="false"');
    expect(out).toContain('data-for="idle" aria-hidden="true"');
  });
});

describe("feedback-store (sau review)", () => {
  it("cùng ưu tiên: khe mount sau hiển thị; gỡ nó thì khe trước nhận lại", () => {
    const a = allocateFeedbackSlotId();
    const b = allocateFeedbackSlotId();
    registerFeedbackSlot(a, 1);
    const offB = registerFeedbackSlot(b, 1);
    expect(getFeedbackSnapshot().slot).toBe(b);
    offB();
    expect(getFeedbackSnapshot().slot).toBe(a);
  });

  it("bấm hành động lần hai (đang mờ đi) không chạy lại callback", () => {
    const undo = vi.fn();
    showFeedback("deleted", "Đã xóa", {
      action: { label: "Hoàn tác", onClick: undo },
    });
    const click = getFeedbackSnapshot().item!.action!.onClick;
    click();
    click();
    expect(undo).toHaveBeenCalledOnce();
  });

  it("gỡ khe đang hiện khi đang tạm dừng thì hẹn giờ chạy tiếp, không treo", () => {
    const id = allocateFeedbackSlotId();
    const off = registerFeedbackSlot(id, 2);
    showFeedback("info", "x");
    pauseFeedback();
    off();
    expect(getFeedbackSnapshot().paused).toBe(false);
    vi.advanceTimersByTime(FEEDBACK_MS + FEEDBACK_OUT_MS);
    expect(getFeedbackSnapshot().item).toBeNull();
  });

  it("thời gian đã trôi để vòng đếm ngược nối tiếp, kể cả khi tạm dừng", () => {
    showFeedback("deleted", "x", { action: { label: "u", onClick() {} } });
    vi.advanceTimersByTime(2000);
    expect(getFeedbackElapsed()).toBe(2000);
    pauseFeedback();
    vi.advanceTimersByTime(5000);
    expect(getFeedbackElapsed()).toBe(2000);
  });

  it("đọc màn hình mỗi phản hồi một lần", () => {
    const id = showFeedback("success", "x");
    expect(claimAnnouncement(id)).toBe(true);
    expect(claimAnnouncement(id)).toBe(false);
  });

  it("chỉ Hoàn tác có vòng đếm ngược; notifyAction 4 giây không vòng", () => {
    notifyUndo("Đã xóa", () => {});
    expect(getFeedbackSnapshot().item?.countdown).toBe(true);
    notifyAction("Đã lưu giao dịch", "Xem", () => {});
    expect(getFeedbackSnapshot().item?.countdown).toBe(false);
    expect(getFeedbackSnapshot().item?.duration).toBe(FEEDBACK_MS);
    expect(getFeedbackSnapshot().item?.action?.label).toBe("Xem");
  });

  it("notifyOffline → kind offline", () => {
    notifyOffline();
    expect(getFeedbackSnapshot().item?.kind).toBe("offline");
  });
});

describe("saveLabelState (nút Lưu của Sheet)", () => {
  it("đang lưu thì pending", () => {
    expect(saveLabelState(getFeedbackSnapshot(), true, 0)).toBe("pending");
  });

  it("lỗi/mất mạng phát ra sau khi lần lưu bắt đầu thì error", () => {
    const start = latestFeedbackId();
    notifyError("Không lưu được");
    expect(saveLabelState(getFeedbackSnapshot(), false, start)).toBe("error");
    notifyOffline();
    expect(saveLabelState(getFeedbackSnapshot(), false, start)).toBe("error");
  });

  it("lỗi cũ (trước khi lưu) hoặc chưa từng lưu thì idle", () => {
    notifyError("Lỗi cũ của trang");
    const start = latestFeedbackId();
    expect(saveLabelState(getFeedbackSnapshot(), false, start)).toBe("idle");
    expect(saveLabelState(getFeedbackSnapshot(), false, null)).toBe("idle");
  });

  it("phản hồi đang mờ đi hoặc thành công thì idle", () => {
    const start = latestFeedbackId();
    notifyError("x");
    dismissFeedback();
    expect(saveLabelState(getFeedbackSnapshot(), false, start)).toBe("idle");
    notifyInfo("Đã lưu", { kind: "success" });
    expect(saveLabelState(getFeedbackSnapshot(), false, start)).toBe("idle");
  });
});

describe("runRowRemoval", () => {
  it("ok:false thì hàng hiện lại", async () => {
    const res = await runRowRemoval("a", async () => ({ ok: false }));
    expect(res?.ok).toBe(false);
    expect(getRowState("a")).toBe("idle");
  });

  it("ném lỗi thì hàng hiện lại và trả null", async () => {
    const res = await runRowRemoval("b", async () => {
      throw new Error("mạng");
    });
    expect(res).toBeNull();
    expect(getRowState("b")).toBe("idle");
  });

  it("thành công thì giữ thu gọn rồi tự dọn trạng thái", async () => {
    await runRowRemoval("c", async () => ({ ok: true }));
    expect(getRowState("c")).toBe("removing");
    vi.advanceTimersByTime(ROW_FLASH_MS);
    expect(getRowState("c")).toBe("idle");
  });
});
