import { initialLetter } from "@/features/settings/logic";
import { cn } from "@/lib/cn";

type Props = {
  name: string;
  subtitle?: string;
  compactOnTablet?: boolean;
  className?: string;
};

/** Hình tròn chữ cái đầu in hoa + tên hiển thị (và dòng phụ tùy chọn như email). */
export function UserBadge({
  name,
  subtitle,
  compactOnTablet = false,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex items-center gap-3",
        compactOnTablet && "flex-col gap-1 text-center lg:flex-row lg:gap-2.5 lg:text-left",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-card-green text-base font-semibold text-ink-primary"
      >
        {initialLetter(name)}
      </div>
      <div
        className={cn(
          "min-w-0",
          compactOnTablet && "max-w-full lg:flex-1",
        )}
      >
        <p className="truncate text-sm font-semibold text-ink-primary lg:text-[0.9375rem]">
          {name}
        </p>
        {subtitle ? (
          <p className="truncate text-[0.8125rem] text-ink-secondary">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
