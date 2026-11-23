"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { updateThemeAction } from "@/features/settings/actions";
import { THEME_COOKIE } from "@/features/settings/constants";
import type { Theme } from "@/features/settings/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

const OPTIONS: { value: Theme; labelKey: "settings.themes.light" | "settings.themes.dark" | "settings.themes.system"; Icon: typeof Sun }[] = [
  { value: "light", labelKey: "settings.themes.light", Icon: Sun },
  { value: "dark", labelKey: "settings.themes.dark", Icon: Moon },
  { value: "system", labelKey: "settings.themes.system", Icon: Monitor },
];

function applyDomTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

/** Khối chọn giao diện Sáng / Tối / Hệ thống bằng Chip (role=group, aria-pressed, cao 44px), áp dụng và lưu ngay. */
export function ThemePicker({ initialTheme }: { initialTheme: Theme }) {
  const [selected, setSelected] = useState<Theme>(initialTheme);
  const [, startTransition] = useTransition();
  const { blocked, guard } = useRequireOnline(true);

  useEffect(() => {
    applyDomTheme(selected);
  }, [selected]);

  function selectTheme(next: Theme) {
    if (next === selected) return;
    const prev = selected;
    setSelected(next);
    applyDomTheme(next);
    startTransition(async () => {
      const res = await updateThemeAction(next);
      if (!res.ok) {
        setSelected(prev);
        applyDomTheme(prev);
        notifyError(t("settings.errors.saveFailed"));
        return;
      }
      notifyInfo(t("settings.saved"));
    });
  }

  return (
    <div>
      <div
        role="group"
        aria-label={t("settings.appearanceTitle")}
        className="flex flex-wrap gap-2"
      >
        {OPTIONS.map(({ value, labelKey, Icon }) => {
          const isSelected = selected === value;
          return (
            <Chip
              key={value}
              selected={isSelected}
              aria-disabled={blocked || undefined}
              onClick={guard(() => selectTheme(value))}
              className="h-11 gap-1.5 px-4 text-[0.9375rem] before:inset-0"
            >
              {isSelected ? (
                <Check
                  aria-hidden="true"
                  className="size-[18px] text-accent"
                  strokeWidth={2}
                />
              ) : null}
              <Icon
                aria-hidden="true"
                className={`size-[18px] ${isSelected ? "text-accent" : "text-ink-secondary"}`}
                strokeWidth={1.75}
              />
              <span>{t(labelKey)}</span>
            </Chip>
          );
        })}
      </div>
      <p className="mt-2.5 text-[0.8125rem] text-ink-secondary">
        {t("settings.systemHint")}
      </p>
    </div>
  );
}
