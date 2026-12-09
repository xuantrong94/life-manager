import { type AnimatedIconProps, SvgBase } from "./SvgBase";

type Props = AnimatedIconProps & {
  /**
   * Nhãn trợ năng (lấy từ vi.ts, ví dụ t("common.loading")).
   * Có nhãn: bọc role="status" và đọc nhãn. Không có: chỉ là hình trang trí,
   * dùng khi nút chứa nó đã có chữ hoặc aria-busy.
   */
  label?: string;
  /** Hiện nhãn thành chữ bên cạnh (mặc định chỉ dành cho trình đọc màn hình). */
  showLabel?: boolean;
};

/**
 * Spinner chung thay Loader2/LoaderCircle + animate-spin.
 * Vòng mờ + cung 90° quay 800ms; giảm chuyển động thì đứng yên.
 */
export function Spinner({ label, showLabel = false, size = 20, ...p }: Props) {
  const icon = (
    <SvgBase name="Spinner" variant="lm-svg-spinner" size={size} {...p}>
      <circle className="lm-track" cx="12" cy="12" r="9" />
      <path className="lm-arc" d="M12 3a9 9 0 0 1 9 9" />
    </SvgBase>
  );
  if (!label) return icon;
  return (
    <span
      role="status"
      className="Spinner inline-flex items-center gap-2"
    >
      {icon}
      <span className={showLabel ? undefined : "sr-only"}>{label}</span>
    </span>
  );
}
