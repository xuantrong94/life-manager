"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { t } from "@/lib/i18n/vi";

export default function NotesLoading() {
  return (
    <Suspense fallback={<NotesSkeleton quotes={false} />}>
      <TabSkeleton />
    </Suspense>
  );
}

/** useSearchParams cần nằm trong Suspense khi Next dựng trước khung chờ. */
function TabSkeleton() {
  return <NotesSkeleton quotes={useSearchParams().get("tab") === "quotes"} />;
}

function NotesSkeleton({ quotes }: { quotes: boolean }) {
  const label = t(quotes ? "notes.quotes.loadingLabel" : "notes.loadingLabel");
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 md:gap-6"
    >
      <span className="sr-only">{label}</span>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-xl md:size-11" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-4 w-52" />
            <div aria-hidden="true" className="mt-1 h-9" />
          </div>
        </div>
        <Skeleton className="h-11 w-40 rounded-pill" />
      </div>

      <Skeleton className="h-11 w-full rounded-pill md:w-72" />

      {quotes ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-4"
            >
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-3.5 w-28" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2.5 rounded-card bg-card-pink p-4">
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3.5 w-1/3" />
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
        </>
      )}
    </div>
  );
}
