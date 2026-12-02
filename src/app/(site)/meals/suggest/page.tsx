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
      className="SuggestSkeleton mx-auto flex w-full max-w-[640px] flex-col gap-3"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("meals.suggest.title")}
      </h1>
      <Skeleton className="h-4 w-4/5 rounded-md" />
      <div className="flex gap-2">
        <Skeleton className="h-11 w-24 rounded-pill" />
        <Skeleton className="h-11 w-24 rounded-pill" />
        <Skeleton className="h-11 w-28 rounded-pill" />
      </div>
      <Skeleton className="h-20 w-full rounded-lg" />
      <Skeleton className="h-20 w-full rounded-lg" />
      <Skeleton className="h-12 w-full rounded-pill" />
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
