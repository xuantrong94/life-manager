"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "@/lib/navigation";
import { t } from "@/lib/i18n/vi";

/* Mục đang chọn: màu accent + vạch ngắn ở mép trên, vẽ chồng không chiếm chỗ. */
const ACTIVE_TAB =
  "text-accent before:absolute before:top-0 before:left-1/2 before:h-[3px] before:w-8 before:-translate-x-1/2 before:rounded-full before:bg-accent before:content-[''] forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:before:bg-[Highlight]";

/** Tab bar dưới (điện thoại, dưới 768px): 4 mục + Thêm, cao 64px + safe-area iPhone. */
export function TabBar() {
  const pathname = usePathname();
  const items = [...NAV_ITEMS.primary, NAV_ITEMS.more];
  return (
    <nav
      aria-label={t("nav.mainLabel")}
      className="TabBar fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-surface-base pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-16 px-1">
        {items.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.key} className="flex min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative mx-1 my-1 flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-1 text-center text-[0.8125rem] leading-tight break-words",
                  FOCUS_RING_OFFSET,
                  active ? ACTIVE_TAB : "text-ink-secondary",
                )}
              >
                <span className="flex h-6 items-center justify-center">
                  <Icon
                    aria-hidden="true"
                    className="size-[22px]"
                    strokeWidth={1.75}
                  />
                </span>
                {t(item.label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
