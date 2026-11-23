import { t } from "@/lib/i18n/vi";

/** Khối xám chờ tải; nhấp nháy tắt khi người dùng chọn giảm chuyển động. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-control bg-hairline motion-reduce:animate-none ${className}`}
    />
  );
}

/** Skeleton cùng hình dạng Card (UX-DR10: không spinner toàn trang). */
export function SkeletonCard() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex min-h-33 flex-col gap-2.5 rounded-card border border-hairline bg-surface-subtle p-4"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <Skeleton className="h-3 w-2/5" />
      <Skeleton className="h-3 w-3/5" />
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="mt-auto h-1.5 w-full rounded-pill" />
    </div>
  );
}

/** Skeleton cùng hình dạng một hàng danh sách. */
export function SkeletonRow() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex items-center gap-3 py-2.5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <Skeleton className="size-6 shrink-0" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-3 w-7/10" />
        <Skeleton className="h-3 w-2/5" />
      </div>
    </div>
  );
}
