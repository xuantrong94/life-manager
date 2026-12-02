import { THEME_COOKIE } from "@/features/settings/constants";
import type { Theme } from "@/features/settings/logic";

/** Áp giao diện lên thẻ `<html>` và lưu cookie để ThemeScript đọc trước lần sơn đầu. */
export function applyDomTheme(theme: Theme): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("lm-theme-change", { detail: theme }));
  }
}
