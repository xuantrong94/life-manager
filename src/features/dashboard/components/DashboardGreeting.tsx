import { formatGreeting } from "@/features/dashboard/logic";
import { formatLongDate } from "@/lib/dates";

type Props = {
  name: string;
  hour: number;
  today: string;
};

/** Lời chào theo mốc giờ kèm tên người dùng và ngày đầy đủ tiếng Việt ở đầu trang chủ (FR-4). */
export function DashboardGreeting({ name, hour, today }: Props) {
  return (
    <header className="DashboardGreeting flex flex-col gap-0.5">
      <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] wrap-anywhere text-ink-primary">
        {formatGreeting(name, hour)}
      </h1>
      <p className="text-[0.9375rem] leading-normal text-ink-secondary">
        {formatLongDate(today)}
      </p>
    </header>
  );
}
