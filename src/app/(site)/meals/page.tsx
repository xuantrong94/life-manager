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
      className="LibrarySkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
            {t("meals.title")}
          </h1>
          <Skeleton className="mt-1.5 h-4 w-72 max-w-full rounded-md" />
          <div aria-hidden="true" className="h-9" />
        </div>
        <Skeleton className="h-control-lg w-44 rounded-pill" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton
            key={i}
            className={`h-20 rounded-card lg:h-28 ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}
          />
        ))}
      </div>
      <Skeleton className="h-24 rounded-card lg:h-20" />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-4"
          >
            <Skeleton className="h-5 w-3/5 rounded-md" />
            <Skeleton className="h-4 w-4/5 rounded-md" />
            <div className="flex gap-1.5 pt-1">
              <Skeleton className="h-6 w-20 rounded-pill" />
              <Skeleton className="h-6 w-16 rounded-pill" />
            </div>
          </div>
        ))}
      </div>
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
