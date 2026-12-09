import type { CSSProperties, ReactNode, SVGProps } from "react";

/** Props chung của mọi icon động: kích thước và lớp bổ sung. */
export type AnimatedIconProps = {
  /** Cạnh icon tính bằng px (mặc định 24). */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Hiện ngay trạng thái hiện tại, không chạy chuyển tiếp (ví dụ lần đồng bộ đầu sau khi mount). */
  instant?: boolean;
};

type BaseProps = AnimatedIconProps & {
  /** Có nhãn: SVG là hình có nghĩa (role="img"); không có: trang trí, aria-hidden. */
  label?: string;
  /** Tên component, đứng đầu className (AD-10). */
  name: string;
  /** Lớp kiểu của thư viện, ví dụ "lm-svg-check". */
  variant: string;
  viewBox?: string;
  width?: number;
  height?: number;
  children: ReactNode;
} & Omit<SVGProps<SVGSVGElement>, "children" | "className" | "style">;

/**
 * Khung SVG chung: nét 1.75 currentColor, đầu bo tròn. Mặc định aria-hidden:
 * nhãn trợ năng đặt trên nút hoặc vùng chứa; chỉ hình đứng một mình mới truyền `label`.
 */
export function SvgBase({
  name,
  variant,
  size = 24,
  viewBox = "0 0 24 24",
  width,
  height,
  className,
  style,
  children,
  label,
  instant,
  ...rest
}: BaseProps) {
  return (
    <svg
      {...rest}
      viewBox={viewBox}
      width={width ?? size}
      height={height ?? size}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      focusable="false"
      data-static={instant ? "true" : undefined}
      className={[name, "lm-svg", variant, className].filter(Boolean).join(" ")}
      style={style}
    >
      {children}
    </svg>
  );
}

/** Thuộc tính cho một nét tự vẽ: `len` là độ dài path, `shown` là đã vẽ xong hay chưa. */
export function drawProps(len: number, shown: boolean) {
  return {
    "data-draw": "",
    "data-hidden": shown ? undefined : "true",
    style: { "--lm-len": len } as CSSProperties,
  };
}

/** Kẹp tỉ lệ về khoảng 0..1. */
export function clamp01(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}
