import { ListChecks, Sun } from "lucide-react";
import { SegmentedNav } from "@/components/shared/Segmented";
import { type HabitTab, habitTabHref } from "@/features/habits/schema";
import { t } from "@/lib/i18n/vi";

const TABS: readonly { key: HabitTab; Icon: typeof Sun }[] = [
  { key: "today", Icon: Sun },
  { key: "list", Icon: ListChecks },
];

/** Hai mục Hôm nay / Danh sách của /habits theo `?tab=` (Story 4.2). */
export function HabitTabs({ activeTab }: { activeTab: HabitTab }) {
  return (
    <SegmentedNav
      className="HabitTabs mb-3"
      label={t("habits.tabs.groupLabel")}
      activeKey={activeTab}
      items={TABS.map(({ key, Icon }) => ({
        key,
        label: t(`habits.tabs.${key}` as const),
        icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
        href: habitTabHref(key),
      }))}
    />
  );
}
