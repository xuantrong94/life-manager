"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import {
  CALENDAR_TYPE_CHIPS,
  type CalendarView,
} from "@/features/calendar/schema";
import type { CalendarItemSource } from "@/lib/aggregate-types";
import { t } from "@/lib/i18n/vi";
import { buildCalendarHref } from "./CalendarToolbar";

type Props = {
  view: CalendarView;
  date: string;
  today: string;
  types: readonly CalendarItemSource[];
};

/**
 * Hàng chip lọc theo loại Mục lịch trên `/calendar` (UX-DR5, FR-12, Story 2.6):
 * bọc trong `ChipRow` (`role="group"`, `aria-label="Loại mục lịch"`), mỗi chip là nút + `aria-pressed`
 * cao 44px; khi bật/tắt đẩy tham số `?types=` lên URL (vắng = bật hết, `none` = tắt hết),
 * giữ nguyên `view` và `date`.
 */
export function CalendarTypeChips({ view, date, today, types }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleToggle(target: CalendarItemSource) {
    const nextTypes = types.includes(target)
      ? types.filter((item) => item !== target)
      : [...types, target];
    const href = buildCalendarHref({
      view,
      date,
      today,
      types: nextTypes,
    });
    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  return (
    <div
      data-calendar-type-chips=""
      aria-busy={pending || undefined}
      className="mb-2.5"
    >
      <ChipRow label={t("calendar.types.groupLabel")}>
        {CALENDAR_TYPE_CHIPS.map((item) => {
          const selected = types.includes(item.key);
          return (
            <Chip
              key={item.key}
              selected={selected}
              onSelect={() => handleToggle(item.key)}
              className="h-11 px-4 text-[0.9375rem] before:inset-0"
            >
              {selected ? (
                <Check
                  aria-hidden="true"
                  className="size-4 text-accent"
                  strokeWidth={2.25}
                />
              ) : null}
              <span>{t(item.labelKey)}</span>
            </Chip>
          );
        })}
      </ChipRow>
    </div>
  );
}
