"use client";

import { ChevronRight } from "lucide-react";
import { notifyInfo } from "@/lib/notify";
import { t } from "@/lib/i18n/vi";
import { QUICK_ADD_ITEMS } from "@/lib/quick-add";
import { useRequireOnline } from "./OnlineProvider";
import { Sheet } from "./Sheet";

/**
 * Menu thêm nhanh "+" (UX-DR11): 5 lựa chọn. Biểu mẫu thật thuộc các story sau,
 * nên chọn một mục chỉ đóng menu và hiện toast "đang được chuẩn bị".
 */
export function QuickAddSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { blocked, guard } = useRequireOnline();
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t("nav.quickAdd")}>
      <ul className="mx-4 my-2 overflow-hidden rounded-card border border-hairline">
        {QUICK_ADD_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.key}
              className="border-t border-hairline first:border-t-0"
            >
              <button
                type="button"
                aria-disabled={blocked || undefined}
                onClick={guard(() => {
                  onOpenChange(false);
                  notifyInfo(t("common.comingSoonToast"));
                })}
                className="flex min-h-14 w-full cursor-pointer items-center gap-3.5 px-4 text-left text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-70"
              >
                <Icon
                  aria-hidden="true"
                  className="size-[22px] text-ink-secondary"
                  strokeWidth={1.75}
                />
                <span className="flex-1">{t(item.label)}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-[18px] text-ink-secondary"
                  strokeWidth={1.75}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
