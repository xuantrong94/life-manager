import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  CheckDraw,
  ChevronToggle,
  EyeIcon,
  GaugeArc,
  PaidBadge,
  PinIcon,
  PlusClose,
  ProgressRing,
  RefreshSpin,
  SaveStatus,
  SparklesBusy,
  Spinner,
  SunMoon,
  clamp01,
  drawProps,
} from "@/components/shared/motion-icons";
import { Checkbox } from "@/components/ui/checkbox";

const html = <P extends object>(el: FunctionComponent<P>, props: P) =>
  renderToStaticMarkup(createElement(el, props));

describe("motion-icons: khung chung", () => {
  it("SVG mặc định aria-hidden, focusable=false, className bắt đầu bằng tên component", () => {
    const out = html(PlusClose, { open: false, className: "size-5" });
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain('focusable="false"');
    expect(out).toMatch(/class="PlusClose lm-svg lm-svg-plus size-5"/);
  });

  it("data-state đi theo props", () => {
    expect(html(PlusClose, { open: true })).toContain('data-state="on"');
    expect(html(SunMoon, { showMoon: false })).toContain('data-state="off"');
    expect(html(PinIcon, { off: true })).toContain('data-state="on"');
    expect(html(EyeIcon, { off: false })).toContain('data-state="off"');
    expect(html(CheckDraw, { checked: true })).toContain('data-state="on"');
    expect(html(PaidBadge, { paid: false })).toContain('data-state="off"');
  });

  it("drawProps: hiện thì không có data-hidden, ẩn thì có; độ dài vào --lm-len", () => {
    expect(drawProps(16, true)["data-hidden"]).toBeUndefined();
    expect(drawProps(16, false)["data-hidden"]).toBe("true");
    expect(drawProps(26, true).style).toEqual({ "--lm-len": 26 });
  });

  it("clamp01 kẹp về 0..1 và chặn NaN/Infinity", () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(3)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
    expect(clamp01(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe("motion-icons: từng icon", () => {
  it("ProgressRing: phần đầy theo tỉ lệ, đạt thì ✓ hiện", () => {
    const half = html(ProgressRing, { value: 0.5 });
    expect(half).toContain("stroke-dashoffset:50");
    expect(half).toContain('data-state="off"');
    expect(half).toContain('data-hidden="true"');
    const full = html(ProgressRing, { value: 1.4 });
    expect(full).toContain("stroke-dashoffset:0");
    expect(full).toContain('data-state="on"');
  });

  it("GaugeArc: có nhãn thì role=img, vượt thì data-over, 0 thì không vẽ cung giá trị", () => {
    const over = html(GaugeArc, {
      value: 1.2,
      over: true,
      label: "Đã dùng 120%",
    });
    expect(over).toContain('role="img"');
    expect(over).toContain('aria-label="Đã dùng 120%"');
    expect(over).not.toContain("aria-hidden");
    expect(over).toContain('data-over="true"');
    expect(html(GaugeArc, { value: 0 })).not.toContain("lm-value");
  });

  it("SaveStatus ghi data-status; chỉ nét của trạng thái hiện tại được vẽ", () => {
    const saved = html(SaveStatus, { status: "saved" });
    expect(saved).toContain('data-status="saved"');
    expect(saved.match(/data-hidden="true"/g)).toHaveLength(1);
  });

  it("RefreshSpin xoay theo số lần bấm", () => {
    expect(html(RefreshSpin, { turns: 2 })).toContain("--lm-turn:720deg");
  });

  it("ChevronToggle bỏ trống open thì không có data-state (xoay theo cha)", () => {
    expect(html(ChevronToggle, {})).not.toContain("data-state");
    expect(html(ChevronToggle, { open: true })).toContain('data-state="on"');
  });

  it("SparklesBusy chỉ có data-busy khi đang chạy", () => {
    expect(html(SparklesBusy, { busy: true })).toContain('data-busy="true"');
    expect(html(SparklesBusy, { busy: false })).not.toContain("data-busy");
  });

  it("Spinner: có nhãn thì role=status và đọc nhãn; không nhãn thì chỉ là hình", () => {
    const labelled = html(Spinner, { label: "Đang tải…" });
    expect(labelled).toContain('role="status"');
    expect(labelled).toContain("Đang tải…");
    expect(labelled).toContain("sr-only");
    const bare = html(Spinner, {});
    expect(bare).not.toContain("role=");
    expect(bare).toContain('width="20"');
  });

  it("GaugeArc: phần cung theo tỉ lệ đã dùng, vượt 100% thì đầy", () => {
    expect(html(GaugeArc, { value: 0.3 })).toContain("stroke-dashoffset:70");
    expect(html(GaugeArc, { value: 1.2, over: true })).toContain(
      "stroke-dashoffset:0",
    );
  });

  it("PaidBadge: intro thì vẽ ✓ khi xuất hiện; instant tắt chuyển tiếp", () => {
    expect(html(PaidBadge, { paid: true, intro: true })).toContain(
      'data-intro="true"',
    );
    expect(html(PaidBadge, { paid: true })).not.toContain("data-intro");
    expect(html(SunMoon, { showMoon: true, instant: true })).toContain(
      'data-static="true"',
    );
  });

  it("ProgressRing tone=current vẽ bằng màu chữ của nút chứa", () => {
    expect(html(ProgressRing, { value: 0.5, tone: "current" })).toContain(
      'data-tone="current"',
    );
  });
});

describe("Checkbox shadcn + CheckTick", () => {
  const box = (checked: boolean) =>
    renderToStaticMarkup(
      createElement(Checkbox, { checked, "aria-label": "x" }),
    );

  it("đã tick: Indicator data-state=checked là cha trực tiếp của nét ✓", () => {
    expect(box(true)).toMatch(
      /data-state="checked"[^>]*data-slot="checkbox-indicator"[^>]*><svg[^>]*class="CheckTick lm-svg lm-svg-tick|data-slot="checkbox-indicator"[^>]*data-state="checked"[^>]*><svg[^>]*class="CheckTick lm-svg lm-svg-tick/,
    );
  });

  it("chưa tick: nét ✓ vẫn được dựng (forceMount) để xóa ngược", () => {
    const out = box(false);
    expect(out).toContain('data-state="unchecked"');
    expect(out).toContain("CheckTick lm-svg lm-svg-tick");
  });
});
