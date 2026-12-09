import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { getMyRoom } from "@/features/meals/access";
import { isAiEnabled } from "@/features/meals/ai";
import { MealPlanView } from "@/features/meals/components/MealPlanView";
import {
  getAiQuota,
  getPlanForWeek,
  getTargetKcal,
  listPlanRecipes,
  listRoomMemberKcal,
} from "@/features/meals/queries";
import { parsePlanView } from "@/features/meals/schema";
import { requireUser } from "@/lib/auth";
import { startOfWeek, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function PlanSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="PlanSkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-28 rounded-md" />
          <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
            {t("meals.plan.title")}
          </h1>
          <div aria-hidden="true" className="h-9" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-control w-36 rounded-pill" />
          <Skeleton className="h-control w-36 rounded-pill" />
        </div>
      </div>
      <Skeleton className="h-20 w-full rounded-card" />
      <div className="grid grid-cols-7 gap-2">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-16 rounded-card lg:h-64" />
        ))}
      </div>
      <Skeleton className="h-16 w-full rounded-card" />
    </div>
  );
}

async function PlanContent({ searchParams }: { searchParams: SearchParams }) {
  const [raw, user] = await Promise.all([searchParams, requireUser()]);
  const today = toLocalDate(new Date());
  const { week, view, scope: requestedScope } = parsePlanView(raw, today);
  const targetWeek = view === "today" ? startOfWeek(today) : week;

  const room = await getMyRoom(user.id);
  const requestedRoomMissing = requestedScope === "room" && room === null;
  const effectiveScope = requestedScope === "room" && room ? "room" : "private";

  const [plan, recipes, targetKcal, aiRemaining, memberKcal] =
    await Promise.all([
      getPlanForWeek(user.id, targetWeek, effectiveScope),
      listPlanRecipes(),
      getTargetKcal(user.id),
      getAiQuota(user.id),
      effectiveScope === "room" && room
        ? listRoomMemberKcal(user.id, room.roomId)
        : Promise.resolve([]),
    ]);

  return (
    <MealPlanView
      plan={plan}
      recipes={recipes}
      targetKcal={targetKcal}
      aiEnabled={isAiEnabled()}
      aiRemaining={aiRemaining}
      weekStart={targetWeek}
      today={today}
      view={view}
      scope={effectiveScope}
      room={room}
      requestedRoomMissing={requestedRoomMissing}
      memberKcal={memberKcal}
    />
  );
}

export default function MealPlanPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<PlanSkeleton />}>
      <PlanContent searchParams={searchParams} />
    </Suspense>
  );
}
