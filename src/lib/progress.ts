/** Trạng thái thanh tiến độ (hàm thuần, AD-6): kẹp 0..max, phần trăm, cờ vượt. */
export type ProgressState = {
  /** Giá trị đã kẹp vào 0..max. */
  value: number;
  max: number;
  /** 0..100, làm tròn. */
  percent: number;
  /** true khi giá trị thật vượt max (ví dụ chi vượt ngân sách). */
  over: boolean;
};

export function progressState(value: number, max: number): ProgressState {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0;
  const raw = Number.isFinite(value) ? value : 0;
  const clamped = Math.min(Math.max(raw, 0), safeMax);
  return {
    value: clamped,
    max: safeMax,
    percent: safeMax === 0 ? 0 : Math.round((clamped / safeMax) * 100),
    over: safeMax > 0 && raw > safeMax,
  };
}
