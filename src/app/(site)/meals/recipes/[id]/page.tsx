import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { RecipeDetail } from "@/features/meals/components/RecipeDetail";
import { getRecipe, listRecipes } from "@/features/meals/queries";
import { parseRecipeView } from "@/features/meals/schema";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

type Params = Promise<{ id: string }>;

function DetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="DetailSkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex min-h-control items-center justify-between gap-2">
        <Skeleton className="h-5 w-32 rounded-md" />
        <div className="hidden gap-2 sm:flex">
          <Skeleton className="h-control w-20 rounded-pill" />
          <Skeleton className="h-control w-28 rounded-pill" />
          <Skeleton className="h-control w-20 rounded-pill" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-3/4 max-w-md rounded-md" />
        <div aria-hidden="true" className="h-9" />
        <Skeleton className="h-4 w-2/3 max-w-sm rounded-md" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-6 w-24 rounded-pill" />
          <Skeleton className="h-6 w-20 rounded-pill" />
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Skeleton className="h-48 rounded-card" />
          <Skeleton className="h-64 rounded-card" />
        </div>
        <div className="lg:col-span-7">
          <Skeleton className="h-80 rounded-card" />
        </div>
      </div>
    </div>
  );
}

async function DetailContent({ params }: { params: Params }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const [recipe, library] = await Promise.all([
    getRecipe(user.id, id),
    listRecipes(user.id, parseRecipeView({})),
  ]);
  if (!recipe) notFound();
  return <RecipeDetail recipe={recipe} usedTags={library.tags} />;
}

export default function RecipePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <DetailContent params={params} />
    </Suspense>
  );
}
