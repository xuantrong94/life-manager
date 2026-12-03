import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { type HabitTab, habitTabHref } from "@/features/habits/schema";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

/** Liên kết "‹ Thói quen" về đúng tab đã mở trang chi tiết. */
export function HabitBackLink({ tab }: { tab: HabitTab }) {
  return (
    <Link
      href={habitTabHref(tab)}
      className={cn(
        "HabitBackLink inline-flex min-h-control items-center gap-1 self-start rounded-md pr-2 text-[0.9375rem] whitespace-nowrap text-ink-primary hover:underline",
        FOCUS_RING_OFFSET,
      )}
    >
      <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
      {t("habits.title")}
    </Link>
  );
}
