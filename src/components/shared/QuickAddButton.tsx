import { Plus } from "lucide-react";
import { t } from "@/lib/i18n/vi";

/**
 * Nút thêm nhanh "+". Chưa mở menu: QuickAddSheet thuộc task B của Story 1.5.
 * variant "fab": nút tròn nổi (điện thoại, tablet); "bar": nút "+ Thêm" ở thanh trên (desktop).
 */
export function QuickAddButton({ variant }: { variant: "fab" | "bar" }) {
  if (variant === "bar") {
    return (
      <button
        type="button"
        className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-pill bg-accent px-5 text-[0.9375rem] font-semibold text-on-accent outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base"
      >
        <Plus aria-hidden="true" className="size-5" strokeWidth={2} />
        {t("nav.add")}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={t("nav.quickAdd")}
      className="fixed right-4 bottom-[calc(4rem+1rem+env(safe-area-inset-bottom))] z-30 flex size-14 items-center justify-center rounded-full bg-accent text-on-accent outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base md:right-6 md:bottom-6 lg:hidden"
    >
      <Plus aria-hidden="true" className="size-6" strokeWidth={2} />
    </button>
  );
}
