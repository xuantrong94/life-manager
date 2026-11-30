"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { SegmentedField } from "@/components/shared/Segmented";
import { updateThemeAction } from "@/features/settings/actions";
import { THEME_COOKIE } from "@/features/settings/constants";
import type { Theme } from "@/features/settings/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyOffline } from "@/lib/notify";

const OPTIONS: {
  value: Theme;
  labelKey:
    "settings.themes.light" | "settings.themes.dark" | "settings.themes.system";
  Icon: typeof Sun;
}[] = [
  { value: "light", labelKey: "settings.themes.light", Icon: Sun },
  { value: "dark", labelKey: "settings.themes.dark", Icon: Moon },
  { value: "system", labelKey: "settings.themes.system", Icon: Monitor },
];

function applyDomTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

/** Khối chọn giao diện Sáng / Tối / Hệ thống (radio), áp dụng và lưu ngay. */
export function ThemePicker({ initialTheme }: { initialTheme: Theme }) {
  const [selected, setSelected] = useState<Theme>(initialTheme);
  const [, startTransition] = useTransition();
  const { blocked } = useRequireOnline(true);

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
    <div className="ThemePicker">
      <SegmentedField
        label={t("settings.appearanceTitle")}
        value={selected}
        onChange={selectTheme}
        blocked={blocked}
        onBlocked={notifyOffline}
        tabIcons
        options={OPTIONS.map(({ value, labelKey, Icon }) => ({
          value,
          label: t(labelKey),
          icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
        }))}
      />
      <p className="mt-2.5 text-[0.8125rem] text-ink-secondary">
        {t("settings.systemHint")}
      </p>
    </div>
  );
}
