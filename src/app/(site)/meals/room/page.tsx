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
      className="RoomSkeleton mx-auto flex w-full max-w-[760px] flex-col gap-4"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <Skeleton className="h-6 w-24 rounded-md" />
      <h1 className="text-[1.625rem] leading-[1.35] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("meals.room.pageTitle")}
      </h1>
      <Skeleton className="h-28 w-full rounded-card" />
      <Skeleton className="h-44 w-full rounded-card" />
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
