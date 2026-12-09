import type { CSSProperties, ReactNode } from "react";
import { type AnimatedIconProps, SvgBase } from "./SvgBase";
import { Spinner } from "./Spinner";

/** Các loại phản hồi thao tác (khớp các toast hiện có trong lib/notify.ts). */
export type FeedbackKind =
  | "success" // Đã lưu
  | "added" // Đã thêm
  | "updated" // Đã cập nhật
  | "deleted" // Đã xóa (thường kèm Hoàn tác)
  | "copied" // Đã sao chép
  | "undone" // Đã hoàn tác
  | "error" // Không lưu được
  | "offline" // Bị chặn vì mất mạng
  | "info"; // Thông tin chung

/** Nét tự vẽ khi mount; `delay` tính bằng ms. Path phải có pathLength=100. */
const draw = (delay = 0) => ({
  "data-in": "",
  pathLength: 100,
  style: { "--lm-delay": `${delay}ms` } as CSSProperties,
});

/* ------------------------------------------------------------------ */
/* FeedbackGlyph — icon tự vẽ một lần theo loại phản hồi.              */
/* Đổi `key` (ví dụ id của lần phản hồi) để phát lại.                  */
/* ------------------------------------------------------------------ */
export function FeedbackGlyph({
  kind,
  ...p
}: AnimatedIconProps & { kind: FeedbackKind }) {
  return (
    <SvgBase
      name="FeedbackGlyph"
      variant="lm-svg-feedback"
      data-kind={kind}
      {...p}
    >
      {GLYPHS[kind]}
    </SvgBase>
  );
}

const GLYPHS: Record<FeedbackKind, ReactNode> = {
  success: (
    <>
      <circle cx="12" cy="12" r="9" {...draw()} />
      <path d="M8.2 12.3l2.6 2.6 5-5.2" {...draw(120)} />
    </>
  ),
  added: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" {...draw()} />
      <path d="M12 8v8" {...draw(110)} />
      <path d="M8 12h8" {...draw(170)} />
    </>
  ),
  updated: (
    <>
      <path d="M19.5 10.5A7.7 7.7 0 0 0 5.3 7.6" {...draw()} />
      <path d="M4.5 13.5a7.7 7.7 0 0 0 14.2 2.9" {...draw(60)} />
      <path d="M5 4v3.8h3.8" {...draw(120)} />
      <path d="M19 20v-3.8h-3.8" {...draw(160)} />
      <path d="M9.4 12.2l1.8 1.8 3.4-3.5" {...draw(180)} />
    </>
  ),
  deleted: (
    <>
      <g className="lm-lid">
        <path d="M4 7h16" />
        <path d="M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2" />
      </g>
      <path d="M6 7l.9 12.1a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 7" />
      <path d="M10 11v6" {...draw(140)} />
      <path d="M14 11v6" {...draw(190)} />
    </>
  ),
  copied: (
    <>
      <rect x="3.5" y="3.5" width="12" height="12" rx="3" />
      <g className="lm-sheet-front">
        <rect x="8.5" y="8.5" width="12" height="12" rx="3" />
      </g>
      <path d="M11.6 14.6l1.9 1.9 3.3-3.4" {...draw(140)} />
    </>
  ),
  undone: (
    <>
      <path d="M8.5 14.5 4 10l4.5-4.5" {...draw(140)} />
      <path d="M4 10h10.5a5.5 5.5 0 0 1 0 11H11" {...draw()} />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="9" {...draw()} />
      <path d="M12 7.5v5.5" {...draw(120)} />
      <circle
        className="lm-dot"
        cx="12"
        cy="16.3"
        r="1.1"
        style={{ "--lm-delay": "220ms" } as CSSProperties}
      />
    </>
  ),
  offline: (
    <>
      <path d="M2.5 8.8a14 14 0 0 1 19 0" />
      <path d="M5.5 12.2a9.5 9.5 0 0 1 13 0" />
      <path d="M8.6 15.5a5 5 0 0 1 6.8 0" />
      <circle className="lm-dot" cx="12" cy="19" r="1.1" />
      <path d="M3.5 3.5l17 17" {...draw(60)} />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" {...draw()} />
      <circle
        className="lm-dot"
        cx="12"
        cy="7.9"
        r="1.1"
        style={{ "--lm-delay": "120ms" } as CSSProperties}
      />
      <path d="M12 11v5.5" {...draw(150)} />
    </>
  ),
};

/* ------------------------------------------------------------------ */
/* CountdownRing — vòng thời gian còn lại (Hoàn tác 6 giây).            */
/* ------------------------------------------------------------------ */
export function CountdownRing({
  duration,
  elapsed = 0,
  paused = false,
  ...p
}: AnimatedIconProps & {
  /** Tổng thời gian (ms). */
  duration: number;
  /** Phần đã trôi (ms) khi vòng được dựng lại ở khe khác. */
  elapsed?: number;
  paused?: boolean;
}) {
  return (
    <SvgBase
      name="CountdownRing"
      variant="lm-svg-countdown"
      size={p.size ?? 16}
      data-paused={paused ? "true" : undefined}
      style={
        {
          ...p.style,
          "--lm-duration": `${duration}ms`,
          "--lm-elapsed": `${-Math.max(0, elapsed)}ms`,
        } as CSSProperties
      }
      className={p.className}
    >
      <circle className="lm-track" cx="12" cy="12" r="9" strokeWidth={2.5} />
      <circle
        className="lm-left"
        cx="12"
        cy="12"
        r="9"
        strokeWidth={2.5}
        pathLength={100}
      />
    </SvgBase>
  );
}

/* ------------------------------------------------------------------ */
/* InlineFeedback — dòng phản hồi tại chỗ thay toast.                  */
/* Đặt gần chỗ vừa thao tác (đầu danh sách, chân Sheet, cạnh nút Lưu). */
/* ------------------------------------------------------------------ */
export type FeedbackAction = { label: string; onClick: () => void };

export type InlineFeedbackProps = {
  kind: FeedbackKind;
  message: string;
  /** "in" khi vừa hiện, "out" trong 150ms trước khi gỡ. */
  phase?: "in" | "out";
  action?: FeedbackAction;
  /** Có thì hiện vòng đếm ngược trên nút hành động (ms). */
  countdown?: number;
  paused?: boolean;
  /** Tạm dừng hẹn giờ khi rê chuột hoặc focus vào (WCAG 2.2.1). */
  onPause?: () => void;
  onResume?: () => void;
  className?: string;
  /**
   * Tự mang role status/alert (mặc định). FeedbackSlot tắt đi vì nó giữ một vùng live
   * cố định riêng, để trình đọc màn hình đọc chắc chắn và chỉ một lần.
   */
  live?: boolean;
  /** Phần thời gian đã trôi (ms) để vòng đếm ngược nối tiếp khi đổi khe. */
  elapsed?: number;
};

export function InlineFeedback({
  kind,
  message,
  phase = "in",
  action,
  countdown,
  paused = false,
  onPause,
  onResume,
  className,
  live = true,
  elapsed = 0,
}: InlineFeedbackProps) {
  const urgent = kind === "error" || kind === "offline";
  return (
    <div
      role={live ? (urgent ? "alert" : "status") : undefined}
      data-kind={kind}
      data-phase={phase}
      className={["InlineFeedback", "lm-feedback", className]
        .filter(Boolean)
        .join(" ")}
      onMouseEnter={onPause}
      onMouseLeave={onResume}
      onFocus={onPause}
      onBlur={onResume}
    >
      <FeedbackGlyph kind={kind} size={18} />
      <span className="lm-fb-text">{message}</span>
      {action ? (
        <button type="button" className="lm-fb-action" onClick={action.onClick}>
          {countdown ? (
            <CountdownRing
              duration={countdown}
              elapsed={elapsed}
              paused={paused}
            />
          ) : null}
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FeedbackLabel — nội dung nút Lưu theo trạng thái thao tác.           */
/* Bốn nhãn chồng trong một ô lưới nên bề rộng nút không đổi.          */
/* Đặt làm children của <Button> shadcn; nút nên có aria-busy khi chờ. */
/* ------------------------------------------------------------------ */
export type FeedbackState = "idle" | "pending" | "success" | "error";

/** Ô trống 16px giữ chỗ icon khi nhãn đang ẩn, để bề rộng nút không đổi. */
const IconSlot = () => (
  <span
    aria-hidden="true"
    style={{ display: "inline-block", width: 16, height: 16 }}
  />
);

export function FeedbackLabel({
  state,
  idle,
  pending,
  success,
  error,
  successKind = "success",
  className,
}: {
  state: FeedbackState;
  idle: ReactNode;
  pending: string;
  success: string;
  error: string;
  /** Glyph cho trạng thái thành công: success, added, updated, deleted… */
  successKind?: Exclude<FeedbackKind, "error" | "offline" | "info">;
  /** Tên component bọc (AD-10), ví dụ "SaveButtonLabel". */
  className?: string;
}) {
  return (
    <span
      className={[className, "FeedbackLabel", "lm-feedback-label"]
        .filter(Boolean)
        .join(" ")}
      data-state={state}
    >
      <span
        className="lm-fl-item"
        data-for="idle"
        aria-hidden={state !== "idle"}
      >
        {idle}
      </span>
      <span
        className="lm-fl-item"
        data-for="pending"
        aria-hidden={state !== "pending"}
      >
        {state === "pending" ? <Spinner size={16} /> : <IconSlot />}
        {pending}
      </span>
      <span
        className="lm-fl-item"
        data-for="success"
        aria-hidden={state !== "success"}
      >
        {state === "success" ? (
          <FeedbackGlyph
            kind={successKind}
            size={16}
            style={{ color: "inherit" }}
          />
        ) : (
          <IconSlot />
        )}
        {success}
      </span>
      <span
        className="lm-fl-item"
        data-for="error"
        aria-hidden={state !== "error"}
      >
        {state === "error" ? (
          <FeedbackGlyph kind="error" size={16} style={{ color: "inherit" }} />
        ) : (
          <IconSlot />
        )}
        {error}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* FeedbackRow — bọc một hàng danh sách: nháy nền khi thêm/sửa,         */
/* thu gọn khi xóa (gỡ hàng khỏi danh sách sau --lm-svg-base).          */
/* ------------------------------------------------------------------ */
export type RowState = "idle" | "added" | "updated" | "removing";

export function FeedbackRow({
  state = "idle",
  children,
  className,
}: {
  state?: RowState;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={["FeedbackRow", className].filter(Boolean).join(" ")}
      data-state={state}
      aria-hidden={state === "removing" || undefined}
      inert={state === "removing" || undefined}
    >
      <div className="lm-row-inner">{children}</div>
    </div>
  );
}
