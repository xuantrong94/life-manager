"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "@/lib/navigation";
import { t } from "@/lib/i18n/vi";
import { SlidingIndicator } from "./SlidingIndicator";

/* Mục đang chọn: màu accent + vạch ngắn trượt ở mép trên, vẽ chồng không chiếm chỗ. */
const ACTIVE_TAB =
  "text-accent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";

/** Tab bar dưới (điện thoại, dưới 768px): 4 mục + Thêm, cao 56px dưới 640px / 64px từ 640px + safe-area iPhone. */
export function TabBar() {
  return (
    <Suspense fallback={<TabBarView pathname={null} />}>
      <ActiveTabBar />
    </Suspense>
  );
}

/* Ở route động, đường dẫn chỉ biết lúc có request nên phần đọc nó nằm trong Suspense. */
function ActiveTabBar() {
  return <TabBarView pathname={usePathname()} />;
}

function TabBarView({ pathname }: { pathname: string | null }) {
  if (pathname !== null && pathname.startsWith("/notes/")) {
    return null;
  }
  const items = [...NAV_ITEMS.primary, NAV_ITEMS.more];
  return (
    <nav
      aria-label={t("nav.mainLabel")}
      className="TabBarView TabBar fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-surface-base pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-tab-bar px-1">
        {items.map((item) => {
          const active = pathname !== null && isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.key} className="flex min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative mx-1 my-1 flex min-h-12 sm:min-h-14 min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-1 text-center text-[0.75rem] sm:text-[0.8125rem] leading-tight break-words",
                  FOCUS_RING_OFFSET,
                  active ? ACTIVE_TAB : "text-ink-secondary",
                )}
              >
                {active ? (
                  <SlidingIndicator
                    layoutId="tabbar-active-bar"
                    className="absolute top-0 left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-full bg-accent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]"
                  />
                ) : null}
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
