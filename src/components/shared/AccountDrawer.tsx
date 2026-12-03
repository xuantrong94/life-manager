"use client";

import { LogOut, Settings } from "lucide-react";
import Link from "next/link";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { logoutAction } from "@/features/auth/actions";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { NAV_ITEMS } from "@/lib/navigation";
import { SkeletonRow } from "./Skeleton";
import { UserBadge } from "./UserBadge";

export type ShellUser = {
  name: string;
  email: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReturnFocus?: () => void;
  user?: ShellUser | null;
  readingHref?: string;
};

const ROW_CLASS = cn(
  "flex min-h-control-lg w-full items-center gap-3 rounded-control px-3 text-sm sm:text-[0.9375rem] text-ink-primary hover:bg-card-green/60",
  FOCUS_RING_OFFSET,
);

/** Ngăn kéo tài khoản và khu vực phụ trên điện thoại (dùng ui/drawer, Esc đóng và trả tiêu điểm). */
export function AccountDrawer({
  open,
  onOpenChange,
  onReturnFocus,
  user = null,
  readingHref = "/habits",
}: Props) {
  const close = () => onOpenChange(false);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        onCloseAutoFocus={(event) => {
          if (!onReturnFocus) return;
          event.preventDefault();
          onReturnFocus();
        }}
        className="AccountDrawer px-3 pt-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:hidden"
      >
        <DrawerTitle className="sr-only">{t("nav.accountMenu")}</DrawerTitle>
        <DrawerDescription className="sr-only">
          {t("nav.accountMenu")}
        </DrawerDescription>
        <div className="overflow-y-auto">
          <div className="px-1 py-2">
            {user ? (
              <UserBadge name={user.name} subtitle={user.email} />
            ) : (
              <SkeletonRow />
            )}
          </div>

          <ul className="mt-1 flex flex-col gap-0.5">
            {NAV_ITEMS.secondary.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.key}>
                  <Link href={item.href} onClick={close} className={ROW_CLASS}>
                    <Icon
                      aria-hidden="true"
                      className="size-5 shrink-0 text-ink-secondary"
                      strokeWidth={1.75}
                    />
                    <span>{t(item.label)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-2.5 border-t border-hairline pt-2.5">
            <p className="px-3 pb-1 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary uppercase">
              {t("nav.toolsGroup")}
            </p>
            <ul className="flex flex-col gap-0.5">
              {NAV_ITEMS.shortcuts.map((item) => {
                const Icon = item.icon;
                const href =
                  item.key === "readingLibrary" ? readingHref : item.href;
                return (
                  <li key={item.key}>
                    <Link href={href} onClick={close} className={ROW_CLASS}>
                      <Icon
                        aria-hidden="true"
                        className="size-5 shrink-0 text-ink-secondary"
                        strokeWidth={1.75}
                      />
                      <span>{t(item.label)}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href="/settings" onClick={close} className={ROW_CLASS}>
                  <Settings
                    aria-hidden="true"
                    className="size-5 shrink-0 text-ink-secondary"
                    strokeWidth={1.75}
                  />
                  <span>{t("nav.settings")}</span>
                </Link>
              </li>
              <li>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className={cn(ROW_CLASS, "cursor-pointer text-left")}
                  >
                    <LogOut
                      aria-hidden="true"
                      className="size-5 shrink-0 text-ink-secondary"
                      strokeWidth={1.75}
                    />
                    <span>{t("auth.logout")}</span>
                  </button>
                </form>
              </li>
            </ul>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
