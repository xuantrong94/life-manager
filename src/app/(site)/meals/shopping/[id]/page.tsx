import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { getMyRoom } from "@/features/meals/access";
import { ShoppingListView } from "@/features/meals/components/ShoppingListView";
import {
  getShoppingList,
  listApprovedPlanItemsInRange,
} from "@/features/meals/queries";
import { buildShoppingItems } from "@/features/meals/shopping";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

type Params = Promise<{ id: string }>;

function ShoppingDetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="ShoppingDetailSkeleton mx-auto flex w-full max-w-[640px] flex-col gap-3"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <Skeleton className="h-6 w-24 rounded-md" />
      <Skeleton className="h-9 w-2/3 rounded-md" />
      <Skeleton className="h-4 w-28 rounded-md" />
      <Skeleton className="h-2 w-full rounded-full" />
      <Skeleton className="h-40 w-full rounded-card" />
      <Skeleton className="h-40 w-full rounded-card" />
    </div>
  );
}

async function ShoppingDetailContent({ params }: { params: Params }) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const list = await getShoppingList(user.id, id);
  if (!list) notFound();

  const listScope = list.roomId ? "room" : "private";
  const [{ planItems, recipesById, unapprovedMealCount }, room] =
    await Promise.all([
      listApprovedPlanItemsInRange(user.id, list.dateFrom, list.dateTo, listScope),
      list.roomId ? getMyRoom(user.id) : Promise.resolve(null),
    ]);
  const { deletedMealCount } = buildShoppingItems(planItems, recipesById);

  return (
    <ShoppingListView
      list={list}
      initialDeletedMealCount={deletedMealCount}
      initialUnapprovedMealCount={unapprovedMealCount}
      currentUserId={user.id}
      room={room}
    />
  );
}

export default function ShoppingDetailPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<ShoppingDetailSkeleton />}>
      <ShoppingDetailContent params={params} />
    </Suspense>
  );
}
