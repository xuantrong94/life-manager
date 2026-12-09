import { Suspense } from "react";
import { SearchBox } from "@/features/search/components/SearchBox";
import {
  SearchResults,
  SearchSkeleton,
} from "@/features/search/components/SearchResults";
import { parseSearchView } from "@/features/search/logic";
import { searchAll } from "@/features/search/queries";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function SearchContent({ searchParams }: { searchParams: SearchParams }) {
  const [user, raw] = await Promise.all([requireUser(), searchParams]);
  const view = parseSearchView(raw);
  const today = toLocalDate(new Date());
  const groups = await searchAll(user.id, view, today);

  const total = groups.reduce((sum, group) => sum + group.total, 0);
  const summary = !view.ready
    ? ""
    : [
        total > 0
          ? t("search.summary")
              .replace("{count}", String(total))
              .replace("{query}", view.q)
          : groups.length === 0
            ? t("search.emptyTitle").replace("{query}", view.q)
            : "",
        groups.some((group) => group.failed) ? t("search.summaryFailed") : "",
      ]
        .filter(Boolean)
        .join(". ");

  return (
    <SearchBox view={view} summary={summary}>
      <SearchResults view={view} groups={groups} today={today} />
    </SearchBox>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[47.5rem]">
          <h1 className="mb-1 text-[1.625rem] font-semibold text-ink-primary">
            {t("nav.search")}
          </h1>
          <div aria-hidden="true" className="h-9" />
          <SearchSkeleton />
        </div>
      }
    >
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}
