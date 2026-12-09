import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { getMyRoom } from "@/features/meals/access";
import { ShoppingListsView } from "@/features/meals/components/ShoppingListsView";
import {
  listApprovedPlanItemsInRange,
  listShoppingLists,
} from "@/features/meals/queries";
import { parseMealScope } from "@/features/meals/schema";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function ShoppingListsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="ShoppingListsSkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-28 rounded-md" />
          <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
            {t("meals.shopping.title")}
          </h1>
          <div aria-hidden="true" className="h-9" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-control w-36 rounded-pill" />
          <Skeleton className="h-control-lg w-44 rounded-pill" />
        </div>
      </div>
      <Skeleton className="h-control-lg w-64 max-w-full rounded-pill" />
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <Skeleton className="h-32 w-full rounded-card" />
        <Skeleton className="h-32 w-full rounded-card" />
      </div>
    </div>
  );
}

async function ShoppingListsContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [raw, user] = await Promise.all([searchParams, requireUser()]);
  const today = toLocalDate(new Date());
  const requestedScope = parseMealScope(raw);
  const room = await getMyRoom(user.id);
  const requestedRoomMissing = requestedScope === "room" && room === null;
  const effectiveScope = requestedScope === "room" && room ? "room" : "private";

  const [lists, rangeInfo] = await Promise.all([
    listShoppingLists(user.id, effectiveScope),
    listApprovedPlanItemsInRange(user.id, today, today, effectiveScope),
  ]);
  return (
    <ShoppingListsView
      lists={lists}
      hasAnyApprovedPlan={rangeInfo.hasAnyApprovedPlan}
      today={today}
      scope={effectiveScope}
      room={room}
      requestedRoomMissing={requestedRoomMissing}
    />
  );
}

export default function ShoppingListsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<ShoppingListsSkeleton />}>
      <ShoppingListsContent searchParams={searchParams} />
    </Suspense>
  );
}
