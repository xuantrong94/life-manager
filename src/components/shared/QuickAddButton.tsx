"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import type { CategoryRecord, WalletRecord } from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { useRequireOnline } from "./OnlineProvider";
import { QuickAddSheet } from "./QuickAddSheet";

type Props = {
  variant: "fab" | "bar";
  wallets?: readonly WalletRecord[];
  categories?: readonly CategoryRecord[];
};

/**
 * Nút thêm nhanh "+" mở QuickAddSheet. variant "fab": nút tròn nổi (điện thoại, tablet);
 * "bar": nút "+ Thêm" ở thanh trên (desktop). Mất mạng thì aria-disabled, bấm hiện toast, không mở sheet.
 */
export function QuickAddButton({
  variant,
  wallets = [],
  categories = [],
}: Props) {
  const [open, setOpen] = useState(false);
  const { blocked, guard } = useRequireOnline();
  const common = {
    type: "button" as const,
    "aria-haspopup": "dialog" as const,
    "aria-disabled": blocked || undefined,
    onClick: guard(() => setOpen(true)),
  };
  return (
    <>
      {variant === "bar" ? (
        <button
          {...common}
          className="QuickAddButton hidden min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-pill bg-accent px-5 text-[0.9375rem] font-semibold whitespace-nowrap text-on-accent outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base aria-disabled:cursor-not-allowed aria-disabled:opacity-70 lg:inline-flex"
        >
          <Plus aria-hidden="true" className="size-5" strokeWidth={2} />
          {t("nav.quickAdd")}
        </button>
      ) : (
        <button
          {...common}
          aria-label={t("nav.quickAdd")}
          className="QuickAddButton fixed right-4 bottom-[calc(var(--tab-bar-height)+0.75rem+env(safe-area-inset-bottom))] z-30 flex size-12 cursor-pointer items-center justify-center rounded-full bg-accent text-on-accent outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base aria-disabled:cursor-not-allowed aria-disabled:opacity-70 sm:bottom-[calc(var(--tab-bar-height)+1rem+env(safe-area-inset-bottom))] sm:size-14 md:right-6 md:bottom-6 lg:hidden"
        >
          <Plus aria-hidden="true" className="size-5 sm:size-6" strokeWidth={2} />
        </button>
      )}
      <QuickAddSheet
        open={open}
        onOpenChange={setOpen}
        wallets={wallets}
        categories={categories}
      />
    </>
  );
}
