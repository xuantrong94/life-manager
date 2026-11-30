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
      className="DetailSkeleton mx-auto flex w-full max-w-[640px] flex-col gap-2.5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex h-11 items-center">
        <Skeleton className="h-4 w-24 rounded-md" />
      </div>
      <Skeleton className="my-1.5 h-7 w-4/5 rounded-md" />
      <Skeleton className="h-3 w-3/5 rounded-md" />
      <Skeleton className="h-5 w-32 rounded-pill" />
      <Skeleton className="mt-2 h-5 w-2/5 rounded-md" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="border-t border-hairline py-3">
          <Skeleton className="h-4 w-full rounded-md" />
        </div>
      ))}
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
