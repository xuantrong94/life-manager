"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { logoutAction } from "@/features/auth/actions";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive, type NavItem } from "@/lib/navigation";
import { t } from "@/lib/i18n/vi";

/* Mục đang chọn: nền nhạt + vạch accent ở mép trái (phân biệt với mục đang rê chuột). */
const ACTIVE_ITEM =
  "bg-card-green before:absolute before:top-1/2 before:left-0 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-accent before:content-[''] forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:before:bg-[Highlight]";

const itemClass = (active: boolean) =>
  cn(
    "relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-center text-[0.8125rem] leading-tight text-ink-primary lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-pill lg:px-3 lg:text-[0.9375rem] lg:whitespace-nowrap",
    FOCUS_RING_OFFSET,
    "focus-visible:ring-offset-surface-subtle",
    active ? ACTIVE_ITEM : "hover:bg-card-green/60",
  );

function NavLink({ item }: { item: NavItem }) {
  return (
    <Suspense fallback={<NavLinkView item={item} active={false} />}>
      <ActiveNavLink item={item} />
    </Suspense>
  );
}

/* Ở route động, đường dẫn chỉ biết lúc có request nên phần đọc nó nằm trong Suspense. */
function ActiveNavLink({ item }: { item: NavItem }) {
  return <NavLinkView item={item} active={isActive(usePathname(), item)} />;
}

function NavLinkView({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn("NavLinkView NavLink", itemClass(active))}
    >
      <Icon
        aria-hidden="true"
        className={`size-[22px] ${active ? "text-accent forced-colors:text-[HighlightText]" : "text-ink-secondary"}`}
        strokeWidth={1.75}
      />
      <span>{t(item.label)}</span>
    </Link>
  );
}

/**
 * Điều hướng cho màn từ 768px: thanh bên thu gọn 96px (icon + nhãn) từ 768px,
 * thanh bên đầy đủ 240px từ 1024px. Chỉ khác nhau bằng CSS nên đổi breakpoint không mất trạng thái.
 */
export function SideNav({ userSlot }: { userSlot?: ReactNode }) {
  return (
    <nav
      aria-label={t("nav.mainLabel")}
      className="SideNav sticky top-0 hidden h-dvh w-24 shrink-0 flex-col gap-2 overflow-y-auto border-r border-hairline bg-surface-subtle px-1.5 py-3 md:flex lg:w-60 lg:px-3 lg:py-5"
    >
      <div className="px-3 pt-1 pb-3 text-center text-xs font-semibold tracking-wider text-accent uppercase lg:text-left">
        <span className="lg:hidden">LM</span>
        <span className="hidden lg:inline">{t("app.name")}</span>
      </div>
      <ul className="flex flex-col gap-2">
        {[...NAV_ITEMS.primary, ...NAV_ITEMS.secondary].map((item) => (
          <li key={item.key}>
            <NavLink item={item} />
          </li>
        ))}
      </ul>
      <hr className="my-2.5 border-hairline lg:mx-2" />
      <ul className="flex flex-col gap-2">
        {NAV_ITEMS.utility.map((item) => (
          <li key={item.key}>
            <NavLink item={item} />
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-1.5 border-t border-hairline pt-3">
        {userSlot}
        <form action={logoutAction}>
          <button
            type="submit"
            className={`${itemClass(false)} w-full cursor-pointer`}
          >
            <LogOut
              aria-hidden="true"
              className="size-[22px] text-ink-secondary"
              strokeWidth={1.75}
            />
            <span>{t("auth.logout")}</span>
          </button>
        </form>
      </div>
    </nav>
  );
}
