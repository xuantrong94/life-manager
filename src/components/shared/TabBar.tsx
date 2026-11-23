"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActive } from "@/lib/navigation";
import { t } from "@/lib/i18n/vi";

/** Tab bar dưới (điện thoại, dưới 768px): 4 mục + Thêm, cao 64px + safe-area iPhone. */
export function TabBar() {
  const pathname = usePathname();
  const items = [...NAV_ITEMS.primary, NAV_ITEMS.more];
  return (
    <nav
      aria-label={t("nav.mainLabel")}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-surface-base pb-[env(safe-area-inset-bottom)] md:hidden"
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
                className={`mx-1 my-0.5 flex min-h-14 min-w-0 flex-1 break-words flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-center text-[0.8125rem] leading-tight outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active ? "font-semibold text-accent" : "text-ink-secondary"
                }`}
              >
                <span
                  className={`flex h-7 w-14 max-w-full items-center justify-center rounded-pill ${
                    active ? "bg-card-green" : ""
                  }`}
                >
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
