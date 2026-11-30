import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { RecipeLibrary } from "@/features/meals/components/RecipeLibrary";
import { getImportQuota, listRecipes } from "@/features/meals/queries";
import { parseRecipeView } from "@/features/meals/schema";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function LibrarySkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="LibrarySkeleton mx-auto flex w-full max-w-[640px] flex-col gap-2.5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("meals.title")}
        </h1>
        <Skeleton className="h-12 w-44 rounded-pill" />
      </div>
      <div>
        <Skeleton className="mb-2 h-4 w-32 rounded-md" />
        <Skeleton className="h-12 rounded-lg" />
      </div>
      <div className="flex gap-2 py-1.5">
        <Skeleton className="h-11 w-20 rounded-pill" />
        <Skeleton className="h-11 w-24 rounded-pill" />
        <Skeleton className="h-11 w-24 rounded-pill" />
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-3.5"
        >
          <Skeleton className="my-1 h-4 w-3/5 rounded-md" />
          <Skeleton className="my-0.5 h-3 w-4/5 rounded-md" />
          <Skeleton className="h-5 w-2/5 rounded-pill" />
        </div>
      ))}
    </div>
  );
}

/** Một Suspense cho cả trang: đổi bộ lọc giữ nguyên ô tìm và nội dung cũ trong lúc tải. */
async function LibraryContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [raw, user] = await Promise.all([searchParams, requireUser()]);
  const view = parseRecipeView(raw);
  const [data, importRemaining] = await Promise.all([
    listRecipes(user.id, view),
    getImportQuota(user.id),
  ]);
  return (
    <RecipeLibrary {...data} view={view} importRemaining={importRemaining} />
  );
}

export default function MealsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<LibrarySkeleton />}>
      <LibraryContent searchParams={searchParams} />
    </Suspense>
  );
}
