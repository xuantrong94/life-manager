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
