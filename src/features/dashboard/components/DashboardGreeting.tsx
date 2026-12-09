import type { ReactNode } from "react";
import { formatGreeting, greetingImage } from "@/features/dashboard/logic";
import { formatLongDate } from "@/lib/dates";
import { GreetingImage } from "./GreetingImage";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type Props = {
  name: string;
  hour: number;
  today: string;
  summarySlot?: ReactNode;
};

/** Lời chào theo mốc giờ kèm ngày đầy đủ, dòng tóm tắt ngày và ảnh banner theo buổi (tỉ lệ 3:1). */
export function DashboardGreeting({ name, hour, today, summarySlot }: Props) {
  return (
    <header className="DashboardGreeting flex flex-col-reverse items-stretch gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
      <div className="min-w-0 flex-1">
        <h1 className="text-[1.625rem] leading-[1.25] font-bold tracking-[-0.01em] wrap-anywhere text-ink-primary md:text-display">
          {formatGreeting(name, hour)}
        </h1>
        <div className="mt-1 flex flex-col gap-0.5 text-meta text-ink-secondary">
          <p>{formatLongDate(today)}</p>
          {summarySlot}
        </div>
        <FeedbackSlot className="mt-1" />
      </div>
      <GreetingImage src={greetingImage(hour)} />
    </header>
  );
}
