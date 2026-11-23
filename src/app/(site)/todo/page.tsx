import { Suspense } from "react";
import { Skeleton, SkeletonRow } from "@/components/shared/Skeleton";
import { TodoList } from "@/features/todo/components/TodoList";
import { listTodosForView } from "@/features/todo/queries";
import { parseTodoView } from "@/features/todo/schema";
import { requireUser } from "@/lib/auth";
import { formatLongDate, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParamsPromise = Promise<
  Record<string, string | string[] | undefined>
>;

function TodoPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="max-w-[640px]"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("todo.titleToday")}
      </h1>
      <div className="mt-3 flex gap-2">
        <Skeleton className="size-11 rounded-pill" />
        <Skeleton className="h-11 w-24 rounded-pill" />
        <Skeleton className="size-11 rounded-pill" />
      </div>
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-8 w-20 rounded-pill" />
        <Skeleton className="h-8 w-20 rounded-pill" />
        <Skeleton className="h-8 w-20 rounded-pill" />
        <Skeleton className="h-8 w-20 rounded-pill" />
      </div>
      <div className="mt-4 overflow-hidden rounded-card border border-hairline px-4">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </div>
    </div>
  );
}

async function TodoPageContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const [user, rawSearchParams] = await Promise.all([
    requireUser(),
    searchParams,
  ]);
  const today = toLocalDate(new Date());
  const view = parseTodoView(rawSearchParams, today);
  const formattedDate = formatLongDate(view.date);
  const items = await listTodosForView(user.id, view, today);
  return (
    <TodoList
      todos={items}
      today={today}
      view={view}
      formattedDate={formattedDate}
    />
  );
}

export default function TodoPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense fallback={<TodoPageSkeleton />}>
      <TodoPageContent searchParams={searchParams} />
    </Suspense>
  );
}
