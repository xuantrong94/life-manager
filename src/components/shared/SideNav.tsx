"use client";

import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sprout,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Suspense,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { logoutAction } from "@/features/auth/actions";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { NAV_ITEMS, isActive, type NavItem } from "@/lib/navigation";
import { SIDEBAR_COOKIE } from "@/lib/sidebar-cookie";
import type { ShellUser } from "./AccountDrawer";
import { SkeletonRow } from "./Skeleton";
import { SlidingIndicator } from "./SlidingIndicator";
import { ThemeToggle } from "./ThemeToggle";
import { UserBadge } from "./UserBadge";

const ACTIVE_ITEM =
  "bg-card-green forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";

const ITEM_BASE = cn(
  "relative flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-[0.9375rem] whitespace-nowrap text-ink-primary transition-colors group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0",
  FOCUS_RING_OFFSET,
  "focus-visible:ring-offset-surface-subtle",
);

function NavItemLink({
  item,
  hrefOverride,
  allowActive = true,
}: {
  item: NavItem;
  hrefOverride?: string;
  allowActive?: boolean;
}) {
  return (
    <Suspense
      fallback={
        <NavItemView
          item={item}
          href={hrefOverride ?? item.href}
          active={false}
        />
      }
    >
      <ActiveNavItemLink
        item={item}
        hrefOverride={hrefOverride}
        allowActive={allowActive}
      />
    </Suspense>
  );
}

function ActiveNavItemLink({
  item,
  hrefOverride,
  allowActive,
}: {
  item: NavItem;
  hrefOverride?: string;
  allowActive: boolean;
}) {
  const pathname = usePathname();
  const active = allowActive && isActive(pathname, item);
  return (
    <NavItemView
      item={item}
      href={hrefOverride ?? item.href}
      active={active}
    />
  );
}

function NavItemView({
  item,
  href,
  active,
}: {
  item: NavItem;
  href: string;
  active: boolean;
}) {
  const Icon = item.icon;
  const label = t(item.label);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={label}
        className={cn(
          ITEM_BASE,
          "h-11 group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:p-0!",
          active ? ACTIVE_ITEM : "hover:bg-card-green/60",
        )}
      >
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          aria-label={label}
        >
          {active ? (
            <SlidingIndicator
              layoutId="sidenav-active-bar"
              className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-accent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]"
            />
          ) : null}
          <Icon
            aria-hidden="true"
            className={cn(
              "size-5 shrink-0",
              active
                ? "text-accent forced-colors:text-[HighlightText]"
                : "text-ink-secondary",
            )}
            strokeWidth={1.75}
          />
          <span className="sidebar-label truncate group-data-[collapsible=icon]:hidden">
            {label}
          </span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

type Props = {
  user?: ShellUser | null;
  readingHref?: string;
};

const SETTINGS_ITEM: NavItem = {
  key: "settings",
  href: "/settings",
  label: "nav.settings",
  icon: Settings,
};

const SIDEBAR_EVENT = "lm-sidebar-change";

function subscribeSidebar(onStoreChange: () => void) {
  window.addEventListener(SIDEBAR_EVENT, onStoreChange);
  return () => window.removeEventListener(SIDEBAR_EVENT, onStoreChange);
}

function getSidebarSnapshot(): boolean {
  return document.documentElement.dataset.sidebar !== "collapsed";
}

function subscribeDesktop(onStoreChange: () => void) {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia("(min-width: 1024px)").matches;
}

/**
 * Thanh bên điều hướng dựng trên shadcn Sidebar:
 * - Desktop >= 1024px: 240px thu gọn 72px (lưu cookie, không nhấp nháy).
 * - Tablet 768–1023px: cố định 72px chỉ biểu tượng kèm tooltip.
 * - Điện thoại < 768px: ẩn (dùng MobileHeader + AccountDrawer + TabBar).
 */
export function SideNav({ user = null, readingHref = "/habits" }: Props) {
  const desktopOpen = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    () => true,
  );
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    () => true,
  );

  const effectiveOpen = isDesktop ? desktopOpen : false;
  const isCollapsed = !effectiveOpen;

  function handleOpenChange(next: boolean) {
    if (!isDesktop) return;
    const value = next ? "expanded" : "collapsed";
    document.documentElement.dataset.sidebar = value;
    document.cookie = `${SIDEBAR_COOKIE}=${value}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    window.dispatchEvent(new CustomEvent(SIDEBAR_EVENT, { detail: value }));
  }

  const collapseLabel = isCollapsed
    ? t("nav.expandSidebar")
    : t("nav.collapseSidebar");
  const CollapseIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose;

  const accountTrigger = (
    <DropdownMenuTrigger asChild>
      <button
        type="button"
        aria-label={
          user
            ? t("nav.accountLabel").replace("{name}", user.name)
            : t("nav.accountMenu")
        }
        className={cn(
          "flex min-h-[52px] w-full cursor-pointer items-center rounded-control px-1.5 py-1.5 text-left hover:bg-card-green/60",
          isCollapsed && "justify-center px-0",
          FOCUS_RING_OFFSET,
          "focus-visible:ring-offset-surface-subtle",
        )}
      >
        {user ? (
          <UserBadge
            name={user.name}
            subtitle={user.email}
            iconOnly={isCollapsed}
            className="min-w-0 flex-1"
          />
        ) : (
          <SkeletonRow />
        )}
      </button>
    </DropdownMenuTrigger>
  );

  return (
    <div className="SideNav hidden shrink-0 md:block">
      <SidebarProvider
        open={effectiveOpen}
        onOpenChange={handleOpenChange}
        style={
          {
            "--sidebar-width": "240px",
            "--sidebar-width-icon": "72px",
          } as CSSProperties
        }
        className="min-h-0 w-auto shrink-0"
      >
        <Sidebar
          collapsible="icon"
          aria-label={t("nav.mainLabel")}
          className="border-r border-hairline"
        >
          <SidebarHeader
            className={cn(
              "flex flex-row items-center gap-2.5 px-3.5 py-3",
              isCollapsed && "flex-col items-center gap-1 px-0 py-3",
            )}
          >
            <Link
              href="/"
              aria-label={t("app.name")}
              className={cn(
                "flex min-w-0 items-center gap-2.5 rounded-lg",
                FOCUS_RING_OFFSET,
                "focus-visible:ring-offset-surface-subtle",
              )}
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-on-accent"
              >
                <Sprout className="size-5" strokeWidth={1.75} />
              </span>
              <span className="sidebar-label truncate text-[0.9375rem] font-semibold text-ink-primary group-data-[collapsible=icon]:hidden">
                {t("app.name")}
              </span>
            </Link>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={collapseLabel}
                  onClick={() => handleOpenChange(!desktopOpen)}
                  className={cn(
                    "hidden size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink-secondary hover:bg-card-green/60 hover:text-ink-primary lg:inline-flex",
                    !isCollapsed && "ml-auto",
                    FOCUS_RING_OFFSET,
                    "focus-visible:ring-offset-surface-subtle",
                  )}
                >
                  <CollapseIcon
                    aria-hidden="true"
                    className="size-5"
                    strokeWidth={1.75}
                  />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" align="center">
                {collapseLabel}
              </TooltipContent>
            </Tooltip>
          </SidebarHeader>

          <SidebarContent className="px-2.5">
            <SidebarGroup className="p-0">
              <SidebarMenu className="gap-1">
                {[...NAV_ITEMS.primary, ...NAV_ITEMS.secondary].map((item) => (
                  <NavItemLink key={item.key} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroup>

            <SidebarSeparator className="mx-2 my-2 bg-hairline" />

            <SidebarGroup className="p-0">
              <SidebarGroupLabel className="sidebar-label h-auto px-3 pt-1 pb-1 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary uppercase group-data-[collapsible=icon]:hidden">
                {t("nav.toolsGroup")}
              </SidebarGroupLabel>
              <SidebarMenu className="gap-1">
                {NAV_ITEMS.shortcuts.map((item) => (
                  <NavItemLink
                    key={item.key}
                    item={item}
                    hrefOverride={
                      item.key === "readingLibrary" ? readingHref : undefined
                    }
                    allowActive={false}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="gap-1 border-t border-hairline p-2.5">
            <SidebarMenu className="gap-1">
              <NavItemLink item={SETTINGS_ITEM} />
            </SidebarMenu>

            <ThemeToggle variant="sidebar" collapsed={isCollapsed} />

            <DropdownMenu>
              {isCollapsed && user ? (
                <Tooltip>
                  <TooltipTrigger asChild>{accountTrigger}</TooltipTrigger>
                  <TooltipContent side="right" align="center">
                    {user.name}
                  </TooltipContent>
                </Tooltip>
              ) : (
                accountTrigger
              )}
              <DropdownMenuContent side="top" align="start" className="w-52">
                <form action={logoutAction}>
                  <DropdownMenuItem variant="danger" asChild>
                    <button type="submit" className="w-full">
                      <LogOut
                        aria-hidden="true"
                        className="size-5 shrink-0"
                        strokeWidth={1.75}
                      />
                      <span>{t("auth.logout")}</span>
                    </button>
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
      </SidebarProvider>
    </div>
  );
}
