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
      className="PlanSkeleton mx-auto flex w-full max-w-[1200px] flex-col gap-3"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <Skeleton className="h-6 w-28 rounded-md" />
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("meals.plan.title")}
      </h1>
      <Skeleton className="h-14 w-full rounded-xl" />
      <div className="grid grid-cols-7 gap-1">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-32 w-full rounded-card" />
      <Skeleton className="h-32 w-full rounded-card" />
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

  const [plan, recipes, targetKcal, aiRemaining, memberKcal] = await Promise.all([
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
