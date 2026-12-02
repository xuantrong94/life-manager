import {
  BookOpen,
  CalendarDays,
  House,
  LayoutGrid,
  ListChecks,
  NotebookPen,
  Receipt,
  Search,
  Settings,
  Sprout,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ViKey } from "@/lib/i18n/vi";

export type NavItem = {
  key: string;
  href: string;
  label: ViKey;
  icon: LucideIcon;
};

const item = (
  key: string,
  href: string,
  label: ViKey,
  icon: LucideIcon,
): NavItem => ({ key, href, label, icon });

/**
 * Dữ liệu điều hướng ghi một nơi, dùng cho tab bar, thanh bên và trang /more.
 * primary: bốn mục cố định của tab bar; more: mục "Thêm";
 * secondary + utility: các khu vực còn lại (liệt kê ở /more và trong thanh bên).
 */
export const NAV_ITEMS = {
  primary: [
    item("home", "/", "nav.home", House),
    item("calendar", "/calendar", "nav.calendar", CalendarDays),
    item("todo", "/todo", "nav.todo", ListChecks),
    item("finance", "/finance", "nav.finance", Wallet),
  ],
  more: item("more", "/more", "nav.more", LayoutGrid),
  secondary: [
    item("habits", "/habits", "nav.habits", Sprout),
    item("meals", "/meals", "nav.meals", UtensilsCrossed),
    item("notes", "/notes", "nav.notes", NotebookPen),
  ],
  shortcuts: [
    item("recurringBills", "/finance?tab=bills", "nav.recurringBills", Receipt),
    item("readingLibrary", "/habits", "nav.readingLibrary", BookOpen),
  ],
  utility: [
    item("search", "/search", "nav.search", Search),
    item("settings", "/settings", "nav.settings", Settings),
  ],
};

/** Các mục nằm sau "Thêm" (thứ tự hiển thị ở /more). */
export const MORE_CHILDREN: NavItem[] = [
  ...NAV_ITEMS.secondary,
  ...NAV_ITEMS.utility,
];

function matches(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * Mục có đang chọn không (hàm thuần). Trang chủ chỉ khớp chính xác "/";
 * "Thêm" sáng ở /more và ở mọi khu vực nằm sau nó.
 */
export function isActive(pathname: string, navItem: NavItem): boolean {
  if (navItem.key === "home") return pathname === "/";
  if (navItem.key === "more") {
    return (
      matches(pathname, navItem.href) ||
      MORE_CHILDREN.some((c) => matches(pathname, c.href))
    );
  }
  return matches(pathname, navItem.href);
}
