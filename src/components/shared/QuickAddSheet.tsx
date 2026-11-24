"use client";

import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { EventSheet } from "@/features/calendar/components/EventSheet";
import { parseCalendarDate } from "@/features/calendar/schema";
import { TodoSheet } from "@/features/todo/components/TodoSheet";
import { parseTodoView } from "@/features/todo/schema";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyInfo } from "@/lib/notify";
import { QUICK_ADD_ITEMS } from "@/lib/quick-add";
import { useRequireOnline } from "./OnlineProvider";
import { Sheet } from "./Sheet";

function resolveTodoDefaultDate(pathname: string): string {
  const today = toLocalDate(new Date());
  if (typeof window === "undefined") {
    return today;
  }
  if (pathname === "/todo") {
    const view = parseTodoView(
      new URLSearchParams(window.location.search),
      today,
    );
    return view.filter ? today : view.date;
  }
  if (pathname === "/calendar") {
    return parseCalendarDate(
      new URLSearchParams(window.location.search),
      today,
    );
  }
  return today;
}

function resolveEventDefaultDate(pathname: string): string {
  const today = toLocalDate(new Date());
  if (typeof window === "undefined") {
    return today;
  }
  if (pathname === "/calendar") {
    return parseCalendarDate(
      new URLSearchParams(window.location.search),
      today,
    );
  }
  if (pathname === "/todo") {
    const view = parseTodoView(
      new URLSearchParams(window.location.search),
      today,
    );
    return view.filter ? today : view.date;
  }
  return today;
}

/**
 * Menu thêm nhanh "+" (UX-DR11): 5 lựa chọn.
 * Mục "Việc" (todo) mở TodoSheet và mục "Sự kiện" (event) mở EventSheet ngay tại trang đang xem;
 * các mục còn lại thuộc các story sau nên hiện toast "đang được chuẩn bị".
 */
export function QuickAddSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { blocked, guard } = useRequireOnline();
  const pathname = usePathname();
  const [todoOpen, setTodoOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const [defaultDate, setDefaultDate] = useState("");

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange} title={t("nav.quickAdd")}>
        <ul className="mx-4 my-2 overflow-hidden rounded-card border border-hairline">
          {QUICK_ADD_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.key}
                className="border-t border-hairline first:border-t-0"
              >
                <button
                  type="button"
                  aria-disabled={blocked || undefined}
                  onClick={guard(() => {
                    onOpenChange(false);
                    if (item.key === "todo") {
                      setDefaultDate(resolveTodoDefaultDate(pathname));
                      setTodoOpen(true);
                      return;
                    }
                    if (item.key === "event") {
                      setDefaultDate(resolveEventDefaultDate(pathname));
                      setEventOpen(true);
                      return;
                    }
                    notifyInfo(t("common.comingSoonToast"));
                  })}
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3.5 px-4 text-left text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-70"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-[22px] text-ink-secondary"
                    strokeWidth={1.75}
                  />
                  <span className="flex-1">{t(item.label)}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-[18px] text-ink-secondary"
                    strokeWidth={1.75}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </Sheet>
      <TodoSheet
        open={todoOpen}
        onOpenChange={setTodoOpen}
        defaultDate={defaultDate}
      />
      <EventSheet
        open={eventOpen}
        onOpenChange={setEventOpen}
        defaultDate={defaultDate}
      />
    </>
  );
}
