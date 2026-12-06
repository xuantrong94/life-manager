"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Checkbox } from "@/components/ui/checkbox";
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
 * Bộ lọc loại Mục lịch trên `/calendar` (UX-DR5, FR-12, Story 2.6; dạng checkbox từ feat-0090):
 * `fieldset` có `legend` "Hiển thị:" và mỗi loại một shadcn `Checkbox` kèm nhãn, cả hàng là vùng chạm ≥ 44px;
 * bật/tắt đẩy tham số `?types=` lên URL (vắng = bật hết, `none` = tắt hết), giữ nguyên `view` và `date`.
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
      className="CalendarTypeChips mb-2.5"
    >
      <fieldset className="m-0 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 border-0 p-0">
        <legend className="float-left mr-1 p-0 text-sm text-ink-secondary">
          {t("calendar.types.legend")}
        </legend>
        {CALENDAR_TYPE_CHIPS.map((item) => {
          const checked = types.includes(item.key);
          return (
            <label
              key={item.key}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-[0.9375rem] text-ink-primary"
            >
              <Checkbox
                className="size-5"
                checked={checked}
                onCheckedChange={() => handleToggle(item.key)}
              />
              <span>{t(item.labelKey)}</span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
