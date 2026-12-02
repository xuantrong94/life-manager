import { THEME_COOKIE } from "@/features/settings/constants";
import { SIDEBAR_COOKIE } from "@/lib/sidebar-cookie";

const inlineScript = `(() => {
  try {
    const tm = document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(light|dark|system)(?:;|$)/);
    document.documentElement.dataset.theme = tm ? tm[1] : "system";
    const sm = document.cookie.match(/(?:^|;\\s*)${SIDEBAR_COOKIE}=(expanded|collapsed)(?:;|$)/);
    document.documentElement.dataset.sidebar = sm ? sm[1] : "expanded";
  } catch {}
})();`;

/** Script nội tuyến chạy trước lần sơn đầu để đặt `data-theme` và `data-sidebar` trên `<html>` từ cookie mà không gọi `cookies()` ở server. */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: inlineScript }} />;
}
