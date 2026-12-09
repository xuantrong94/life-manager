import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { HabitList } from "@/features/habits/components/HabitList";
import { HabitTabs } from "@/features/habits/components/HabitTabs";
import { HabitToday } from "@/features/habits/components/HabitToday";
import { listHabits, listHabitsToday } from "@/features/habits/queries";
import { type HabitTab, parseHabitTab } from "@/features/habits/schema";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParams = Promise<{ tab?: string | string[] }>;

const CARD = "flex rounded-card border border-hairline bg-surface-base p-3.5";

function TodaySkeletonRows() {
  return (
    <>
      <Skeleton className="mb-4 h-3 w-28 rounded-md" />
      <div className="flex flex-col gap-2.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${CARD} flex-col gap-2.5`}>
            <div className="flex items-center gap-3">
              <Skeleton className="size-control shrink-0 rounded-full" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
              <Skeleton className="ml-auto size-5 shrink-0 rounded-md" />
            </div>
            <div className="flex flex-col gap-1">
              <Skeleton className="h-1.5 rounded-pill" />
              <Skeleton className="my-0.5 h-[0.9375rem] w-2/5 rounded-md" />
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              {/* Nút ghi nhận chính có vòng tiến độ 20px nên rộng hơn nút Ghi chú. */}
              <Skeleton className="h-control w-32 rounded-pill" />
              <Skeleton className="h-control w-24 rounded-pill" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function ListSkeletonRows() {
  return (
    <div className="ListSkeletonRows flex flex-col gap-2.5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`${CARD} flex-wrap items-center gap-3`}>
          <Skeleton className="size-control shrink-0 rounded-full" />
          <div className="min-w-[8rem] flex-1">
            <Skeleton className="h-4 w-3/5 rounded-md" />
            <Skeleton className="mt-2 h-3 w-2/5 rounded-md" />
          </div>
          <Skeleton className="h-5 w-20 rounded-pill" />
          <Skeleton className="size-5 shrink-0 rounded-md" />
        </div>
      ))}
    </div>
  );
}

/** `tab` rỗng: chưa đọc được `?tab` nên không tô tab nào và không đoán bố cục riêng. */
function HabitsPageSkeleton({ tab }: { tab?: HabitTab }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="HabitsPageSkeleton mx-auto w-full max-w-[640px]"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="mb-3 flex min-h-control-lg flex-wrap items-center justify-between gap-2">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("habits.title")}
        </h1>
        {tab === "list" ? (
          <Skeleton className="h-control-lg w-[12.375rem] rounded-pill" />
        ) : null}
      </div>
      <div aria-hidden="true" className="h-9" />
      {tab ? (
        <HabitTabs activeTab={tab} />
      ) : (
        <Skeleton className="mb-3 h-[3.375rem] w-[13.5rem] max-w-full rounded-pill" />
      )}
      {tab === "today" ? <TodaySkeletonRows /> : <ListSkeletonRows />}
    </div>
  );
}

async function HabitsContent({ tab }: { tab: HabitTab }) {
  const user = await requireUser();
  if (tab === "list") {
    return <HabitList habits={await listHabits(user.id)} />;
  }
  const today = toLocalDate(new Date());
  return (
    <HabitToday habits={await listHabitsToday(user.id, today)} today={today} />
  );
}

async function HabitsTab({ searchParams }: { searchParams: SearchParams }) {
  const tab = parseHabitTab((await searchParams).tab);
  return (
    <Suspense key={tab} fallback={<HabitsPageSkeleton tab={tab} />}>
      <HabitsContent tab={tab} />
    </Suspense>
  );
}

export default function HabitsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Chỉ đọc `?tab` bên trong Suspense; trước khi biết tab thì hiện khung trung tính.
  return (
    <Suspense fallback={<HabitsPageSkeleton />}>
      <HabitsTab searchParams={searchParams} />
    </Suspense>
  );
}
