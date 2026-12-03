"use client";

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import * as React from "react";
import {
  type DayButton,
  DayPicker,
  getDefaultClassNames,
} from "react-day-picker";
import { Button, buttonVariants } from "@/components/ui/button";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "dropdown",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      className={cn(
        "group/calendar bg-surface-base p-1 [--cell-size:2.375rem]",
        className,
      )}
      formatters={{
        formatMonthDropdown: (date) => `Tháng ${date.getMonth() + 1}`,
        formatWeekdayName: (date) => {
          const d = date.getDay();
          return d === 0 ? "CN" : `T${d + 1}`;
        },
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-3",
          defaultClassNames.months,
        ),
        month: cn("flex w-full flex-col gap-3", defaultClassNames.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "size-9 min-h-9 rounded-control border border-hairline bg-surface-subtle p-0 text-ink-primary select-none aria-disabled:opacity-40",
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "size-9 min-h-9 rounded-control border border-hairline bg-surface-subtle p-0 text-ink-primary select-none aria-disabled:opacity-40",
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          "flex h-9 w-full items-center justify-center px-10",
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          "flex h-9 w-full items-center justify-center gap-1.5 text-sm font-medium",
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          "relative flex items-center rounded-control border border-field bg-surface-base px-2 py-1 text-sm font-medium text-ink-primary has-focus:ring-2 has-focus:ring-accent",
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn(
          "absolute inset-0 cursor-pointer opacity-0",
          defaultClassNames.dropdown,
        ),
        caption_label: cn(
          "flex items-center gap-1 text-sm font-medium text-ink-primary select-none",
          defaultClassNames.caption_label,
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "w-(--cell-size) text-center text-[0.75rem] font-medium text-ink-secondary select-none",
          defaultClassNames.weekday,
        ),
        week: cn("mt-1 flex w-full", defaultClassNames.week),
        day: cn(
          "group/day relative size-(--cell-size) p-0.5 text-center select-none",
          defaultClassNames.day,
        ),
        today: cn(
          "rounded-control bg-card-green font-semibold text-ink-primary",
          defaultClassNames.today,
        ),
        outside: cn(
          "text-ink-tertiary opacity-60",
          defaultClassNames.outside,
        ),
        disabled: cn(
          "cursor-not-allowed text-ink-tertiary opacity-35",
          defaultClassNames.disabled,
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className: rootClass, rootRef, ...rootProps }) => (
          <div
            data-slot="calendar"
            ref={rootRef}
            className={cn(rootClass)}
            {...rootProps}
          />
        ),
        Chevron: ({ className: chevClass, orientation, ...chevProps }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon
                className={cn("size-4", chevClass)}
                {...chevProps}
              />
            );
          }
          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", chevClass)}
                {...chevProps}
              />
            );
          }
          return (
            <ChevronDownIcon
              className={cn("size-3.5 text-ink-secondary", chevClass)}
              {...chevProps}
            />
          );
        },
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      ref={ref}
      type="button"
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString("vi-VN")}
      data-selected-single={Boolean(modifiers.selected)}
      className={cn(
        "size-full min-h-0 rounded-control p-0 text-[0.875rem] font-normal tabular-nums text-ink-primary hover:bg-card-green/60 data-[selected-single=true]:bg-accent data-[selected-single=true]:font-semibold data-[selected-single=true]:text-on-accent data-[selected-single=true]:hover:bg-accent/90 forced-colors:data-[selected-single=true]:bg-[Highlight] forced-colors:data-[selected-single=true]:text-[HighlightText]",
        FOCUS_RING_OFFSET,
        className,
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
