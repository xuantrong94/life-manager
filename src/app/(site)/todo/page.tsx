import { Suspense } from "react";
import { SkeletonRow } from "@/components/shared/Skeleton";
import { BillPayProvider } from "@/features/finance/components/BillPayProvider";
import { listTodoItems as listBillTodoItems } from "@/features/finance/queries";
import { TodoDateNav } from "@/features/todo/components/TodoDateNav";
import { TodoDayHeader } from "@/features/todo/components/TodoDayHeader";
import { TodoFilterChips } from "@/features/todo/components/TodoFilterChips";
import { TodoList } from "@/features/todo/components/TodoList";
import { listTodosForView } from "@/features/todo/queries";
import { parseTodoView } from "@/features/todo/schema";
import type { TodoItem } from "@/lib/aggregate-types";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParamsPromise = Promise<
  Record<string, string | string[] | undefined>
>;

function TodoPageSkeleton() {
  const today = "2026-01-01";
  return (
    <div role="status" aria-busy="true" className="w-full">
      <span className="sr-only">{t("common.loading")}</span>
      <TodoDayHeader date={today} today={today} filter={null}>
        <TodoDateNav date={today} today={today} disabled />
      </TodoDayHeader>
      <TodoFilterChips date={today} today={today} filter={null} />
      <div className="overflow-hidden rounded-card border border-hairline px-4">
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
  const items = await listTodosForView(user.id, view, today);

  // Việc gộp chỉ có ở "hôm nay". Lỗi đọc không làm hỏng danh sách Việc thường.
  let billItems: TodoItem[] = [];
  let billsLoadFailed = false;
  if (view.date === today && view.filter === null) {
    try {
      billItems = await listBillTodoItems(user.id, today);
    } catch (error) {
      console.error(error);
      billsLoadFailed = true;
    }
  }

  return (
    <BillPayProvider
      userId={user.id}
      today={today}
      enabled={billItems.some((item) => !item.done)}
    >
      <TodoList
        todos={items}
        aggregatedItems={billItems}
        aggregatedLoadFailed={billsLoadFailed}
        today={today}
        view={view}
      />
    </BillPayProvider>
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
