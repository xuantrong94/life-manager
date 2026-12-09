"use client";

import { useEffect, useState, useTransition } from "react";
import { SunMoon } from "@/components/shared/motion-icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { updateThemeAction } from "@/features/settings/actions";
import type { Theme } from "@/features/settings/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError } from "@/lib/notify";
import { applyDomTheme } from "@/lib/theme-dom";
import { useRequireOnline } from "./OnlineProvider";

const THEME_EVENT = "lm-theme-change";

function readDomTheme(): Theme {
  if (typeof document === "undefined") return "system";
  const raw = document.documentElement.dataset.theme;
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  return "system";
}

function isEffectiveDark(theme: Theme): boolean {
  if (theme === "dark") return true;
  if (theme === "light") return false;
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

type Props = {
  variant?: "sidebar" | "icon";
  collapsed?: boolean;
  className?: string;
};

/** Nút bật/tắt giao diện Sáng ↔ Tối trên thanh bên và thanh đầu điện thoại; lỗi hoặc mất mạng thì hoàn lại và báo toast. */
export function ThemeToggle({
  variant = "sidebar",
  collapsed = false,
  className,
}: Props) {
  const [dark, setDark] = useState(false);
  // Lần đồng bộ đầu sau khi mount (đọc giao diện thật) không chạy chuyển động Sáng ↔ Tối.
  const [ready, setReady] = useState(false);
  const [, startTransition] = useTransition();
  const { blocked, guard } = useRequireOnline(true);

  useEffect(() => {
    const sync = () => setDark(isEffectiveDark(readDomTheme()));
    sync();
    // Bật chuyển động sau khi lần đồng bộ đầu đã vẽ (rAF không chạy khi tab ẩn nên dùng hẹn giờ).
    const readyTimer = setTimeout(() => setReady(true), 50);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onThemeEvent = () => sync();
    media.addEventListener("change", sync);
    window.addEventListener(THEME_EVENT, onThemeEvent);
    return () => {
      clearTimeout(readyTimer);
      media.removeEventListener("change", sync);
      window.removeEventListener(THEME_EVENT, onThemeEvent);
    };
  }, []);

  const label = dark ? t("nav.lightTheme") : t("nav.darkTheme");

  const handleToggle = guard(() => {
    const prev = readDomTheme();
    const next: Theme = isEffectiveDark(prev) ? "light" : "dark";
    applyDomTheme(next);
    setDark(next === "dark");
    startTransition(async () => {
      try {
        const res = await updateThemeAction(next);
        if (!res.ok) {
          applyDomTheme(prev);
          setDark(isEffectiveDark(prev));
          notifyError(t("settings.errors.saveFailed"));
        }
      } catch {
        applyDomTheme(prev);
        setDark(isEffectiveDark(prev));
        notifyError(t("settings.errors.saveFailed"));
      }
    });
  });

  if (variant === "icon") {
    return (
      <button
        type="button"
        aria-label={t("nav.toggleTheme")}
        aria-disabled={blocked || undefined}
        onClick={handleToggle}
        className={cn(
          "ThemeToggle inline-flex size-control shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink-primary hover:bg-card-green/60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
          FOCUS_RING_OFFSET,
          className,
        )}
      >
        {/* Hiện biểu tượng của giao diện sẽ chuyển sang: đang tối thì mặt trời. */}
        <SunMoon
          showMoon={!dark}
          instant={!ready}
          className="size-[18px] sm:size-5"
        />
      </button>
    );
  }

  const button = (
    <button
      type="button"
      aria-label={collapsed ? label : undefined}
      aria-disabled={blocked || undefined}
      onClick={handleToggle}
      className={cn(
        "ThemeToggle relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-control px-3 text-[0.9375rem] whitespace-nowrap text-ink-primary hover:bg-card-green/60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
        collapsed && "justify-center px-0",
        FOCUS_RING_OFFSET,
        "focus-visible:ring-offset-surface-subtle",
        className,
      )}
    >
      <SunMoon
        showMoon={!dark}
        instant={!ready}
        className="size-5 shrink-0 text-ink-secondary"
      />
      {!collapsed && <span className="truncate">{label}</span>}
    </button>
  );

  if (!collapsed) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
