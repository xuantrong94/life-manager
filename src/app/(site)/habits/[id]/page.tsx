import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { HabitBackLink } from "@/features/habits/components/HabitBackLink";
import { HabitDetail } from "@/features/habits/components/HabitDetail";
import { HabitItems } from "@/features/habits/components/HabitItems";
import {
  getHabitDetail,
  listHabitItems,
  listHabits,
} from "@/features/habits/queries";
import { type HabitTab, parseHabitTab } from "@/features/habits/schema";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ from?: string | string[] }>;

const SURFACE = "rounded-card border border-hairline bg-surface-base p-3.5";

/** Khung chờ của biểu đồ 12 tuần: tiêu đề, hàng thứ, 12 hàng ô, dòng chi tiết, chú giải. */
function HeatmapSkeleton() {
  return (
    <div className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-[clamp(0.25rem,calc(30px-1rem),0.875rem)]">
      <div className="flex h-7 items-center">
        <Skeleton className="h-4 w-2/5 rounded-md" />
      </div>
      <div className="flex flex-col gap-1">
        <Skeleton className="my-1 h-3 rounded-md" />
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 84 }, (_, i) => (
            <Skeleton key={i} className="h-control rounded-control" />
          ))}
        </div>
      </div>
      <div className="flex h-[1.45rem] items-center">
        <Skeleton className="h-3.5 w-3/5 rounded-md" />
      </div>
      <Skeleton className="h-6 w-4/5 rounded-md" />
    </div>
  );
}

/** Khung chờ của thẻ Bài tập: tiêu đề kèm nút, ba hàng điển hình. */
function HabitItemsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className={`HabitItemsSkeleton ${SURFACE} flex flex-col gap-2.5`}
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex min-h-control-lg items-center justify-between gap-2">
        <Skeleton className="h-4 w-1/4 rounded-md" />
        <Skeleton className="h-control-lg w-40 rounded-pill" />
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex flex-col gap-1.5 border-t border-hairline pt-2.5"
        >
          <Skeleton className="my-1 h-4 w-3/5 rounded-md" />
          <Skeleton className="my-0.5 h-3 w-1/4 rounded-md" />
          <Skeleton className="h-control w-28 rounded-pill" />
        </div>
      ))}
    </div>
  );
}

async function HabitItemsSection({
  userId,
  habitId,
  today,
}: {
  userId: string;
  habitId: string;
  today: string;
}) {
  const items = await listHabitItems(userId, habitId);
  return <HabitItems habitId={habitId} items={items} today={today} />;
}

/** `from` rỗng: chưa đọc được `?from` nên liên kết quay lại cũng là khung chờ. */
function HabitDetailSkeleton({ from }: { from?: HabitTab }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="HabitDetailSkeleton mx-auto flex w-full max-w-[640px] flex-col gap-2.5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      {from ? (
        <HabitBackLink tab={from} />
      ) : (
        <div className="flex h-control items-center">
          <Skeleton className="h-4 w-24 rounded-md" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <Skeleton className="size-control shrink-0 rounded-full" />
        <div className="flex-1">
          <div className="flex h-[2.275rem] items-center">
            <Skeleton className="h-6 w-3/5 rounded-md" />
          </div>
          <div className="flex h-[1.26rem] items-center">
            <Skeleton className="h-3 w-2/5 rounded-md" />
          </div>
          <div aria-hidden="true" className="mt-1 h-9" />
        </div>
      </div>
      <Skeleton className="h-control w-[4.5rem] rounded-pill" />
      <div className={`${SURFACE} flex flex-col gap-2.5`}>
        <div className="flex h-7 items-center">
          <Skeleton className="h-4 w-1/4 rounded-md" />
        </div>
        <div className="flex flex-col gap-1">
          <Skeleton className="h-1.5 rounded-pill" />
          <Skeleton className="my-0.5 h-[0.9375rem] w-2/5 rounded-md" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {[0, 1].map((i) => (
          <div key={i} className={`${SURFACE} min-w-[9rem] flex-1`}>
            <div className="flex h-[1.26rem] items-center">
              <Skeleton className="h-3 w-3/4 rounded-md" />
            </div>
            <div className="flex h-[2.275rem] items-center">
              <Skeleton className="h-6 w-1/2 rounded-md" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex h-[1.26rem] items-center">
        <Skeleton className="h-3 w-3/5 rounded-md" />
      </div>
      <HeatmapSkeleton />
    </div>
  );
}

async function HabitDetailContent({
  params,
  from,
}: {
  params: Params;
  from: HabitTab;
}) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const today = toLocalDate(new Date());
  const [detail, habits] = await Promise.all([
    getHabitDetail(user.id, id, today),
    listHabits(user.id),
  ]);
  if (!detail) notFound();
  return (
    <HabitDetail
      detail={detail}
      habits={habits}
      from={from}
      itemsSlot={
        detail.habit.preset === "study" ? (
          <Suspense fallback={<HabitItemsSkeleton />}>
            <HabitItemsSection userId={user.id} habitId={id} today={today} />
          </Suspense>
        ) : null
      }
    />
  );
}

async function HabitDetailRoute({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const from = parseHabitTab((await searchParams).from);
  return (
    <Suspense fallback={<HabitDetailSkeleton from={from} />}>
      <HabitDetailContent params={params} from={from} />
    </Suspense>
  );
}

export default function HabitDetailPage(props: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<HabitDetailSkeleton />}>
      <HabitDetailRoute {...props} />
    </Suspense>
  );
}
