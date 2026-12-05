import {
  Banknote,
  CalendarPlus,
  ListChecks,
  NotebookPen,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { parseCalendarDate } from "@/features/calendar/schema";
import { parseTodoView } from "@/features/todo/schema";
import type { ViKey } from "@/lib/i18n/vi";

export type QuickAddItem = { key: string; label: ViKey; icon: LucideIcon };

/**
 * Ngày mặc định của biểu mẫu mở từ menu "+" (FR-40): ngày đang xem ở `/calendar` và `/todo`
 * (đang lọc thì không có ngày đang xem), nơi khác là `today`.
 */
export function resolveQuickAddDate(
  pathname: string,
  search: string,
  today: string,
): string {
  if (pathname === "/calendar") {
    return parseCalendarDate(new URLSearchParams(search), today);
  }
  if (pathname === "/todo") {
    const view = parseTodoView(new URLSearchParams(search), today);
    return view.filter ? today : view.date;
  }
  return today;
}

/** Năm lựa chọn của menu "+" (UX-DR11). */
export const QUICK_ADD_ITEMS: QuickAddItem[] = [
  { key: "todo", label: "quickAdd.todo", icon: ListChecks },
  { key: "event", label: "quickAdd.event", icon: CalendarPlus },
  { key: "transaction", label: "quickAdd.transaction", icon: Banknote },
  { key: "habit", label: "quickAdd.habit", icon: Sprout },
  { key: "note", label: "quickAdd.note", icon: NotebookPen },
];
