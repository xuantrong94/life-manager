import { THEME_COOKIE } from "@/features/settings/constants";

const inlineScript = `(() => {
  try {
    const m = document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(light|dark|system)(?:;|$)/);
    const v = m ? m[1] : "system";
    document.documentElement.dataset.theme = v;
  } catch {}
})();`;

/** Script nội tuyến chạy trước lần sơn đầu để đặt `data-theme` trên `<html>` từ cookie mà không gọi `cookies()` ở server. */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: inlineScript }} />;
}
