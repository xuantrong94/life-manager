import Link from "next/link";
import { type HabitTab, habitTabHref } from "@/features/habits/schema";
import { pillStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

const TABS: readonly HabitTab[] = ["today", "list"];

/** Hai tab Hôm nay / Danh sách của /habits theo `?tab=` (Story 4.2). */
export function HabitTabs({ activeTab }: { activeTab: HabitTab }) {
  return (
    <nav aria-label={t("habits.tabs.groupLabel")} className="HabitTabs mb-3">
      <ul className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const selected = tab === activeTab;
          return (
            <li key={tab}>
              <Link
                href={habitTabHref(tab)}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-pill px-4 text-[0.9375rem]",
                  pillStateClass(selected),
                )}
              >
                {t(`habits.tabs.${tab}` as const)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
