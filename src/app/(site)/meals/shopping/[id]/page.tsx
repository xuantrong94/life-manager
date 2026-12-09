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
      className="ShoppingDetailSkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-32 rounded-md" />
          <Skeleton className="h-8 w-64 max-w-full rounded-md" />
          <div aria-hidden="true" className="h-9" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-control w-40 rounded-pill" />
          <Skeleton className="h-control w-32 rounded-pill" />
        </div>
      </div>
      <Skeleton className="h-20 w-full rounded-card" />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-7">
          <Skeleton className="h-44 w-full rounded-card" />
          <Skeleton className="h-44 w-full rounded-card" />
        </div>
        <Skeleton className="h-56 w-full rounded-card lg:col-span-5" />
      </div>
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
      listApprovedPlanItemsInRange(
        user.id,
        list.dateFrom,
        list.dateTo,
        listScope,
      ),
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
