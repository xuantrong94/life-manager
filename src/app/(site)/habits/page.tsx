import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { HabitList } from "@/features/habits/components/HabitList";
import { listHabits } from "@/features/habits/queries";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

function HabitsPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="HabitsPageSkeleton mx-auto w-full max-w-[640px]"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("habits.title")}
        </h1>
        <Skeleton className="h-12 w-[12.375rem] rounded-pill" />
      </div>
      <div className="flex flex-col gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex flex-wrap items-center gap-3 rounded-card border border-hairline bg-surface-base p-3.5"
          >
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="min-w-[8rem] flex-1">
              <Skeleton className="h-4 w-3/5 rounded-md" />
              <Skeleton className="mt-2 h-3 w-2/5 rounded-md" />
            </div>
            <Skeleton className="h-5 w-20 rounded-pill" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function HabitsContent() {
  const user = await requireUser();
  const habits = await listHabits(user.id);
  return <HabitList habits={habits} />;
}

export default function HabitsPage() {
  return (
    <Suspense fallback={<HabitsPageSkeleton />}>
      <HabitsContent />
    </Suspense>
  );
}
