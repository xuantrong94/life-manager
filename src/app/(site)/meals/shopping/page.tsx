import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { ShoppingListsView } from "@/features/meals/components/ShoppingListsView";
import {
  listApprovedPlanItemsInRange,
  listShoppingLists,
} from "@/features/meals/queries";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

function ShoppingListsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="ShoppingListsSkeleton mx-auto flex w-full max-w-[640px] flex-col gap-3"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <Skeleton className="h-6 w-24 rounded-md" />
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("meals.shopping.title")}
      </h1>
      <Skeleton className="h-24 w-full rounded-card" />
      <Skeleton className="h-24 w-full rounded-card" />
      <Skeleton className="h-12 w-full rounded-pill" />
    </div>
  );
}

async function ShoppingListsContent() {
  const user = await requireUser();
  const today = toLocalDate(new Date());
  const [lists, rangeInfo] = await Promise.all([
    listShoppingLists(user.id),
    listApprovedPlanItemsInRange(user.id, today, today),
  ]);
  return (
    <ShoppingListsView
      lists={lists}
      hasAnyApprovedPlan={rangeInfo.hasAnyApprovedPlan}
      today={today}
    />
  );
}

export default function ShoppingListsPage() {
  return (
    <Suspense fallback={<ShoppingListsSkeleton />}>
      <ShoppingListsContent />
    </Suspense>
  );
}
