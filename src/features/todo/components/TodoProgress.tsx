import { ProgressBar } from "@/components/shared/ProgressBar";
import type { TaskProgress } from "@/features/todo/logic";

type Props = {
  progress: TaskProgress | null;
};

/**
 * Khối tiến độ dưới ngày trên trang /todo (UX-DR7):
 * vùng aria-live="polite" với nhãn "x/y việc đã xong" (tabular-nums) và ProgressBar 6px;
 * khi không có việc (`progress === null`) thì ẩn hoàn toàn.
 */
export function TodoProgress({ progress }: Props) {
  if (!progress) return null;
  return (
    <div aria-live="polite" className="mb-4 tabular-nums">
      <ProgressBar
        value={progress.done}
        max={progress.total}
        label={progress.label}
      />
    </div>
  );
}
