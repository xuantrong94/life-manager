import { Skeleton } from "@/components/shared/Skeleton";
import { t } from "@/lib/i18n/vi";

export default function NoteDetailLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t("common.loading")}
      className="mx-auto flex w-full max-w-[1040px] flex-col gap-4"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-9 w-24 rounded-pill" />
      </div>
      <div aria-hidden="true" className="h-9" />
      <Skeleton className="h-12 w-full rounded-control" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-[360px] w-full rounded-card" />
        <Skeleton className="hidden h-[360px] w-full rounded-card lg:block" />
      </div>
    </div>
  );
}
