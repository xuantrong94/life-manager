import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { RoomView } from "@/features/meals/components/RoomView";
import { getRoomOverview } from "@/features/meals/queries";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

function RoomSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="RoomSkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-28 rounded-md" />
          <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
            {t("meals.room.pageTitle")}
          </h1>
          <Skeleton className="h-4 w-72 max-w-full rounded-md" />
          <div aria-hidden="true" className="h-9" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-control w-40 rounded-pill" />
          <Skeleton className="h-control w-40 rounded-pill" />
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Skeleton className="h-44 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
        </div>
        <Skeleton className="h-64 w-full rounded-card lg:col-span-7" />
      </div>
    </div>
  );
}

async function RoomContent() {
  const user = await requireUser();
  const overview = await getRoomOverview(user.id);
  return <RoomView overview={overview} />;
}

export default function MealRoomPage() {
  return (
    <Suspense fallback={<RoomSkeleton />}>
      <RoomContent />
    </Suspense>
  );
}
