import { Progress } from "@/components/ui/progress";
import { progressState } from "@/lib/progress";

export type AreaTone =
  | "blue"
  | "green"
  | "purple"
  | "orange"
  | "yellow"
  | "pink";

/** Màu khu vực chỉ dùng cho thanh (không cho chữ: ink-* trên pastel không đạt 4,5:1). */
const TONE_FILL: Record<AreaTone, string> = {
  blue: "bg-ink-blue",
  green: "bg-ink-green",
  purple: "bg-ink-purple",
  orange: "bg-ink-orange",
  yellow: "bg-ink-yellow",
  pink: "bg-ink-pink",
};

type Props = {
  value: number;
  max: number;
  /** Nhãn chữ bắt buộc (ví dụ "5/13 việc đã xong"): không chỉ dựa vào màu (UX-DR7). */
  label: string;
  tone?: AreaTone;
};

/** Thanh tiến độ 6px dựng trên shadcn Progress kèm nhãn chữ; vượt thì thanh đổi danger, nhãn đậm. */
export function ProgressBar({ value, max, label, tone }: Props) {
  const state = progressState(value, max);
  const fillClass = state.over
    ? "bg-danger"
    : tone
      ? TONE_FILL[tone]
      : "bg-accent";

  return (
    <div className="ProgressBar flex flex-col gap-1">
      <Progress
        value={state.percent}
        max={100}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={state.max}
        aria-valuenow={state.value}
        aria-valuetext={label}
        indicatorClassName={fillClass}
      />
      <p
        className={`text-meta text-ink-primary ${state.over ? "font-bold" : ""}`}
      >
        {label}
      </p>
    </div>
  );
}
