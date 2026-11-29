import Link from "next/link";
import type { HabitTab } from "@/features/habits/schema";
import { pillStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

const TABS: readonly { key: HabitTab; href: string }[] = [
  { key: "today", href: "/habits" },
  { key: "list", href: "/habits?tab=list" },
];

/** Hai tab Hôm nay / Danh sách của /habits theo `?tab=` (Story 4.2). */
export function HabitTabs({ activeTab }: { activeTab: HabitTab }) {
  return (
    <nav aria-label={t("habits.tabs.groupLabel")} className="HabitTabs mb-3">
      <ul className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const selected = tab.key === activeTab;
          return (
            <li key={tab.key}>
              <Link
                href={tab.href}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-pill px-4 text-[0.9375rem]",
                  pillStateClass(selected),
                )}
              >
                {t(`habits.tabs.${tab.key}` as const)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
