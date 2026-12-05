import { Skeleton } from "@/components/shared/Skeleton";
import { t } from "@/lib/i18n/vi";

export default function NotesLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t("notes.loadingLabel")}
      className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 md:gap-6"
    >
      <span className="sr-only">{t("notes.loadingLabel")}</span>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-xl md:size-11" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-4 w-52" />
          </div>
        </div>
        <Skeleton className="h-11 w-40 rounded-pill" />
      </div>

      <div className="flex flex-col gap-3">
        <Skeleton className="h-11 w-full rounded-control" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20 rounded-pill" />
          <Skeleton className="h-8 w-24 rounded-pill" />
          <Skeleton className="h-8 w-20 rounded-pill" />
        </div>
      </div>

      <Skeleton className="h-5 w-24" />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-4"
          >
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-16 rounded-pill" />
              <Skeleton className="h-5 w-20 rounded-pill" />
            </div>
            <Skeleton className="mt-3 h-3.5 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
