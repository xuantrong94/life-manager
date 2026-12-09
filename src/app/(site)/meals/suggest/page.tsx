import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { isAiEnabled } from "@/features/meals/ai";
import { DishSuggest } from "@/features/meals/components/DishSuggest";
import {
  getAiQuota,
  getImportQuota,
  listTagChips,
} from "@/features/meals/queries";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

function SuggestSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="SuggestSkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-28 rounded-md" />
        <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("meals.suggest.title")}
        </h1>
        <Skeleton className="h-4 w-80 max-w-full rounded-md" />
      </div>
      <div aria-hidden="true" className="h-9" />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-5 lg:col-span-5">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-control w-24 rounded-pill" />
            <Skeleton className="h-control w-24 rounded-pill" />
            <Skeleton className="h-control w-28 rounded-pill" />
          </div>
          <Skeleton className="h-20 w-full rounded-control" />
          <Skeleton className="h-20 w-full rounded-control" />
          <Skeleton className="h-control-lg w-full rounded-pill" />
        </div>
        <div className="flex flex-col gap-3 lg:col-span-7">
          <Skeleton className="h-36 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
        </div>
      </div>
    </div>
  );
}

async function SuggestContent() {
  const user = await requireUser();
  const [remaining, importRemaining, tags] = await Promise.all([
    getAiQuota(user.id),
    getImportQuota(user.id),
    listTagChips(),
  ]);
  return (
    <DishSuggest
      userId={user.id}
      enabled={isAiEnabled()}
      remaining={remaining}
      importRemaining={importRemaining}
      tags={tags}
    />
  );
}

export default function MealsSuggestPage() {
  return (
    <Suspense fallback={<SuggestSkeleton />}>
      <SuggestContent />
    </Suspense>
  );
}
