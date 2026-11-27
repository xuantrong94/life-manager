import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  icon: LucideIcon;
  title: string;
  message: string;
  /** Mức tiêu đề: trang giữ chỗ dùng h1; trong thẻ nhỏ dùng "p" hoặc h2. */
  titleAs?: "h1" | "h2" | "p";
  /** Hành động chính (ví dụ nút "Thêm việc đầu tiên"). */
  action?: ReactNode;
};

/** Trạng thái rỗng: biểu tượng nhỏ + câu thân thiện + hành động (EXPERIENCE: State Patterns). */
export function EmptyState({
  icon: Icon,
  title,
  message,
  titleAs: Title = "p",
  action,
}: Props) {
  return (
    <div className="EmptyState flex flex-col items-center gap-1.5 rounded-card border border-dashed border-field px-[clamp(0.25rem,calc(36px-1rem),1.25rem)] py-8 text-center">
      <div className="mb-1 flex size-14 items-center justify-center rounded-full bg-card-blue text-ink-primary">
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
      </div>
      <Title className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {title}
      </Title>
      <p className="text-base leading-normal text-ink-secondary">{message}</p>
      {/* Chữ phóng to thì đệm ngang của nút co lại để nhãn vẫn một dòng; ở 100% giữ 24px. */}
      {action ? (
        <div className="mt-2 [&_[data-slot=button]]:px-[clamp(0.375rem,calc(40px-1rem),1.5rem)]">
          {action}
        </div>
      ) : null}
    </div>
  );
}
