"use client";

import { WifiOff } from "lucide-react";
import { t } from "@/lib/i18n/vi";
import { useOnline } from "./OnlineProvider";

/** Banner "Không có kết nối" (icon + chữ, không chỉ màu). Vùng role=status luôn có mặt để đọc được khi nội dung đổi. */
export function OfflineBanner() {
  const online = useOnline();
  return (
    <div role="status" aria-live="polite">
      {online ? null : (
        <div className="flex items-start gap-2.5 border-b border-hairline bg-card-yellow px-4 py-2.5 text-sm leading-snug text-ink-primary">
          <WifiOff
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-ink-yellow"
            strokeWidth={1.75}
          />
          <p>
            <b className="font-semibold">{t("common.offlineTitle")}</b>{" "}
            {t("common.offlineDetail")}
          </p>
        </div>
      )}
    </div>
  );
}
