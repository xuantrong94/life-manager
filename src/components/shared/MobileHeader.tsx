"use client";

import { Search, Sprout } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { initialLetter } from "@/features/settings/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { AccountDrawer, type ShellUser } from "./AccountDrawer";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  user?: ShellUser | null;
  dateLabel?: string;
  readingHref?: string;
};

/** Thanh đầu dính trên điện thoại (< 768px): logo, ngày ngắn, tìm kiếm, Sáng/Tối và avatar mở ngăn kéo. */
export function MobileHeader(props: Props) {
  return (
    <Suspense fallback={<MobileHeaderContent {...props} pathname={null} />}>
      <ActiveMobileHeader {...props} />
    </Suspense>
  );
}

function ActiveMobileHeader(props: Props) {
  return <MobileHeaderContent {...props} pathname={usePathname()} />;
}

function MobileHeaderContent({
  user = null,
  dateLabel = "",
  readingHref = "/habits",
  pathname,
}: Props & { pathname: string | null }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  if (pathname !== null && pathname.startsWith("/notes/")) {
    return null;
  }

  return (
    <>
      <header className="MobileHeader sticky top-0 z-10 flex min-h-[60px] items-center gap-2 border-b border-hairline bg-surface-base px-4 py-2 md:hidden">
        <Link
          href="/"
          className={cn(
            "flex min-w-0 items-center gap-2 rounded-lg py-0.5",
            FOCUS_RING_OFFSET,
          )}
        >
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-on-accent"
          >
            <Sprout className="size-5" strokeWidth={1.75} />
          </span>
          <span className="min-w-0 leading-snug">
            <span className="block truncate text-[0.9375rem] font-semibold text-ink-primary">
              {t("app.name")}
            </span>
            {dateLabel ? (
              <span className="block truncate text-[0.8125rem] font-normal text-ink-secondary tabular-nums">
                {dateLabel}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="mt-0.5 block h-3.5 w-24 rounded bg-surface-subtle"
              />
            )}
          </span>
        </Link>

        <span className="flex-1" />

        <Link
          href="/search"
          aria-label={t("nav.search")}
          className={cn(
            "inline-flex size-control shrink-0 items-center justify-center rounded-xl text-ink-primary hover:bg-card-green/60",
            FOCUS_RING_OFFSET,
          )}
        >
          <Search aria-hidden="true" className="size-[18px] sm:size-5" strokeWidth={1.75} />
        </Link>

        <ThemeToggle variant="icon" />

        <button
          ref={triggerRef}
          type="button"
          aria-label={t("nav.openAccountMenu")}
          aria-haspopup="dialog"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className={cn(
            "inline-flex size-control shrink-0 cursor-pointer items-center justify-center rounded-xl hover:bg-card-green/60",
            FOCUS_RING_OFFSET,
          )}
        >
          <span
            aria-hidden="true"
            className="grid size-8 sm:size-9 place-items-center rounded-full bg-card-green text-sm font-semibold text-ink-primary"
          >
            {user ? initialLetter(user.name) : "…"}
          </span>
        </button>
      </header>

      <AccountDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onReturnFocus={() => triggerRef.current?.focus()}
        user={user}
        readingHref={readingHref}
      />
    </>
  );
}
