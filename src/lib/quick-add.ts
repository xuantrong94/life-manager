import {
  Banknote,
  CalendarPlus,
  ListChecks,
  NotebookPen,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import type { ViKey } from "@/lib/i18n/vi";

export type QuickAddItem = { key: string; label: ViKey; icon: LucideIcon };

/** Năm lựa chọn của menu "+" (UX-DR11). Biểu mẫu thật thuộc các story sau. */
export const QUICK_ADD_ITEMS: QuickAddItem[] = [
  { key: "todo", label: "quickAdd.todo", icon: ListChecks },
  { key: "event", label: "quickAdd.event", icon: CalendarPlus },
  { key: "transaction", label: "quickAdd.transaction", icon: Banknote },
  { key: "habit", label: "quickAdd.habit", icon: Sprout },
  { key: "note", label: "quickAdd.note", icon: NotebookPen },
];
