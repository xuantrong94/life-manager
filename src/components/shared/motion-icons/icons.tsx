import type { CSSProperties, ReactNode } from "react";
import { type AnimatedIconProps, SvgBase, clamp01, drawProps } from "./SvgBase";

const state = (on: boolean) => (on ? "on" : "off");

/* ------------------------------------------------------------------ */
/* 1. CheckDraw — ô kiểm Việc: nền đổi 150ms, nét ✓ tự vẽ 200ms.        */
/* Dùng trong Checkbox Indicator với forceMount để bỏ tick cũng chạy.  */
/* ------------------------------------------------------------------ */
export function CheckDraw({
  checked,
  ...p
}: AnimatedIconProps & { checked: boolean }) {
  return (
    <SvgBase
      name="CheckDraw"
      variant="lm-svg-check"
      data-state={state(checked)}
      {...p}
    >
      <rect className="lm-box" x="2" y="2" width="20" height="20" rx="6" />
      <path
        className="lm-tick"
        d="M7.5 12.3l3 3 6-6.2"
        {...drawProps(16, checked)}
      />
    </SvgBase>
  );
}

/**
 * Chỉ nét ✓ cho Checkbox shadcn: đặt trong Indicator `forceMount`, nét tự vẽ
 * khi Indicator có data-state="checked" và xóa ngược khi bỏ tick (CSS trong globals.css).
 */
export function CheckTick(p: AnimatedIconProps) {
  return (
    <SvgBase name="CheckTick" variant="lm-svg-tick" {...p}>
      <path className="lm-tick" d="M5 12.5l4.5 4.5L19 7.5" data-draw="" />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 2. ProgressRing — vòng tiến độ Kỳ của Thói quen; đủ thì vẽ ✓.      */
/* ------------------------------------------------------------------ */
export function ProgressRing({
  value,
  done = value >= 1,
  tone = "accent",
  ...p
}: AnimatedIconProps & {
  /** Tỉ lệ 0..1. */
  value: number;
  done?: boolean;
  /** "current": vẽ bằng màu chữ của nút chứa (nút đang chọn nền accent). */
  tone?: "accent" | "current";
}) {
  const v = clamp01(value);
  return (
    <SvgBase
      name="ProgressRing"
      variant="lm-svg-ring"
      data-tone={tone === "current" ? "current" : undefined}
      data-state={state(done)}
      {...p}
    >
      <circle className="lm-track" cx="12" cy="12" r="10" />
      <circle
        className="lm-fill"
        cx="12"
        cy="12"
        r="10"
        pathLength={100}
        style={{ strokeDashoffset: 100 - v * 100 }}
        opacity={v === 0 ? 0 : 1}
      />
      <path
        className="lm-tick"
        d="M8.2 12.2l2.6 2.6 5-5"
        {...drawProps(12, done)}
      />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 3. PaidBadge — hóa đơn có huy hiệu tròn; đã trả thì tô accent + ✓.  */
/* ------------------------------------------------------------------ */
export function PaidBadge({
  paid,
  intro = false,
  ...p
}: AnimatedIconProps & {
  paid: boolean;
  /** Vẽ ✓ khi xuất hiện: hàng vừa chuyển sang nhóm Đã trả được mount mới. */
  intro?: boolean;
}) {
  return (
    <SvgBase
      name="PaidBadge"
      variant="lm-svg-paid"
      data-state={state(paid)}
      data-intro={intro ? "true" : undefined}
      {...p}
    >
      <path d="M5 3.5h11a2 2 0 0 1 2 2V13" />
      <path d="M5 3.5v17l2.2-1.4 2.3 1.4 2.3-1.4 1.2.8" />
      <path d="M8.5 8h6M8.5 11.5h4" />
      <circle className="lm-badge" cx="18" cy="18" r="4.5" />
      <path
        className="lm-tick"
        d="M16 18.1l1.4 1.4 2.6-2.7"
        {...drawProps(8, paid)}
      />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 4. GaugeArc — cung bán nguyệt; vẽ một lần khi mount (intro).        */
/* `children` là phần chữ SVG đặt trong cung (toạ độ viewBox 200×118). */
/* ------------------------------------------------------------------ */
export function GaugeArc({
  value,
  over = false,
  intro = true,
  label,
  className,
  style,
  children,
}: Omit<AnimatedIconProps, "size"> & {
  /** Tỉ lệ đã dùng; > 1 được kẹp về 1 và nên kèm `over`. */
  value: number;
  over?: boolean;
  /** Vẽ từ 0 khi xuất hiện (mặc định có). */
  intro?: boolean;
  /** Nhãn trợ năng của cả đồng hồ (role="img"). */
  label?: string;
  children?: ReactNode;
}) {
  const v = clamp01(value);
  const arc = "M16 104a84 84 0 0 1 168 0";
  return (
    <SvgBase
      name="GaugeArc"
      variant="lm-svg-gauge"
      viewBox="0 0 200 118"
      width={200}
      height={118}
      label={label}
      data-over={over ? "true" : undefined}
      data-intro={intro ? "true" : undefined}
      className={className}
      style={style}
    >
      <path className="lm-track" d={arc} pathLength={100} />
      {v > 0 ? (
        <path
          className="lm-value"
          d={arc}
          pathLength={100}
          style={{ strokeDashoffset: 100 - v * 100 }}
        />
      ) : null}
      {children}
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 5. PlusClose — dấu + xoay 135° thành ×.                             */
/* ------------------------------------------------------------------ */
export function PlusClose({
  open,
  ...p
}: AnimatedIconProps & { open: boolean }) {
  return (
    <SvgBase
      name="PlusClose"
      variant="lm-svg-plus"
      data-state={state(open)}
      {...p}
    >
      <path d="M12 5v14M5 12h14" />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 6. SunMoon — mặt trời xoay ra, trăng khuyết xoay vào.               */
/* ------------------------------------------------------------------ */
export function SunMoon({
  showMoon,
  ...p
}: AnimatedIconProps & {
  /** true: hiện trăng khuyết; false: hiện mặt trời. */
  showMoon: boolean;
}) {
  return (
    <SvgBase
      name="SunMoon"
      variant="lm-svg-sunmoon"
      data-state={state(showMoon)}
      {...p}
    >
      <g className="lm-sun">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </g>
      <path
        className="lm-moon"
        d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.3 6.3 0 0 0 9.7 9.7z"
      />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 7. SaveStatus — đám mây: đang lưu (cung quay), đã lưu (✓), mất mạng */
/* (vạch chéo). Chữ trạng thái đặt bên cạnh trong vùng aria-live.     */
/* ------------------------------------------------------------------ */
export type SaveStatusValue = "idle" | "saving" | "saved" | "offline";

export function SaveStatus({
  status,
  ...p
}: AnimatedIconProps & { status: SaveStatusValue }) {
  return (
    <SvgBase
      name="SaveStatus"
      variant="lm-svg-save"
      data-status={status}
      {...p}
    >
      <path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.4 9.2 4.7 4.7 0 0 0 7 18.5z" />
      <path className="lm-part lm-saving" d="M12 11.5a3 3 0 1 1-3 3" />
      <path
        className="lm-part lm-saved"
        d="M9.6 14.3l1.8 1.8 3.2-3.3"
        {...drawProps(9, status === "saved")}
      />
      <path
        className="lm-part lm-offline"
        d="M3.5 3.5l17 17"
        {...drawProps(26, status === "offline")}
      />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 8. RefreshSpin — xoay đúng một vòng mỗi khi `turns` tăng.           */
/* ------------------------------------------------------------------ */
export function RefreshSpin({
  turns,
  style,
  ...p
}: AnimatedIconProps & {
  /** Số lần đã bấm làm mới (tăng dần). */ turns: number;
}) {
  return (
    <SvgBase
      name="RefreshSpin"
      variant="lm-svg-refresh"
      style={{ ...style, "--lm-turn": `${turns * 360}deg` } as CSSProperties}
      {...p}
    >
      <path d="M19.5 12a7.5 7.5 0 0 1-12.9 5.2" />
      <path d="M4.5 12a7.5 7.5 0 0 1 12.9-5.2" />
      <path d="M17.8 3.2v3.8H14" />
      <path d="M6.2 20.8V17H10" />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 9. ChevronToggle — chevron xuống, mở thì xoay 180°.                 */
/* ------------------------------------------------------------------ */
export function ChevronToggle({
  open,
  ...p
}: AnimatedIconProps & {
  /**
   * Bỏ trống để xoay theo cha: [data-state="open"], [aria-expanded="true"]
   * hoặc <details open> (Radix Accordion/Dropdown, summary).
   */
  open?: boolean;
}) {
  return (
    <SvgBase
      name="ChevronToggle"
      variant="lm-svg-chevron"
      data-state={open === undefined ? undefined : state(open)}
      {...p}
    >
      <path d="M6.5 9.5 12 15l5.5-5.5" />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 10. PinIcon, EyeIcon — `off` vẽ vạch chéo (Bỏ ghim / Ẩn).           */
/* ------------------------------------------------------------------ */
export function PinIcon({ off, ...p }: AnimatedIconProps & { off: boolean }) {
  return (
    <SvgBase name="PinIcon" variant="lm-svg-pin" data-state={state(off)} {...p}>
      <g className="lm-head">
        <path d="M9 3.5h6M10 3.5v5.2L7 12.5h10l-3-3.8V3.5" />
      </g>
      <path d="M12 12.5v8" />
      <path d="M3.5 3.5l17 17" {...drawProps(26, off)} />
    </SvgBase>
  );
}

export function EyeIcon({ off, ...p }: AnimatedIconProps & { off: boolean }) {
  return (
    <SvgBase name="EyeIcon" variant="lm-svg-eye" data-state={state(off)} {...p}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle className="lm-pupil" cx="12" cy="12" r="2.8" />
      <path d="M3.5 3.5l17 17" {...drawProps(26, off)} />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* 11. SparklesBusy — ba ngôi sao; chỉ lấp lánh khi `busy`.            */
/* ------------------------------------------------------------------ */
export function SparklesBusy({
  busy,
  ...p
}: AnimatedIconProps & { busy: boolean }) {
  return (
    <SvgBase
      name="SparklesBusy"
      variant="lm-svg-sparkles"
      data-busy={busy ? "true" : undefined}
      {...p}
    >
      <path
        className="lm-star"
        d="M10 3.5l1.6 4.4L16 9.5l-4.4 1.6L10 15.5l-1.6-4.4L4 9.5l4.4-1.6z"
      />
      <path
        className="lm-star"
        d="M18 13l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"
      />
      <path
        className="lm-star"
        d="M17.5 3l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5L15.5 5l1.5-.5z"
      />
    </SvgBase>
  );
}
