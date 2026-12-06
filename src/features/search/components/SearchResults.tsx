"use client";

import {
  CalendarDays,
  FileText,
  type LucideIcon,
  Search,
  SquareCheckBig,
  Utensils,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/shared/Skeleton";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import type { SearchHit } from "@/lib/aggregate-types";
import { cn } from "@/lib/cn";
import { formatWeekdayShort } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { formatVnd } from "@/lib/money";
import { findSearchMatch } from "@/lib/search-key";
import {
  searchHref,
  type SearchGroup,
  type SearchSource,
  type SearchView,
} from "../logic";

const SOURCE_STYLE: Record<SearchSource, { icon: LucideIcon; bg: string }> = {
  notes: { icon: FileText, bg: "bg-card-yellow" },
  todo: { icon: SquareCheckBig, bg: "bg-card-blue" },
  calendar: { icon: CalendarDays, bg: "bg-card-green" },
  finance: { icon: Wallet, bg: "bg-card-pink" },
  meals: { icon: Utensils, bg: "bg-card-orange" },
};

const LINK_CLASS =
  "inline-flex min-h-11 cursor-pointer items-center rounded-control text-[0.9375rem] font-semibold text-accent underline-offset-4 hover:underline";

/** "06/12"; khác năm hiện tại thì kèm năm. */
function shortDate(date: string, today: string): string {
  const full = formatWeekdayShort(date).split(", ")[1];
  return date.slice(0, 4) === today.slice(0, 4) ? full.slice(0, 5) : full;
}

function metaParts(hit: SearchHit, today: string): string[] {
  const parts: string[] = [];
  if (hit.repeatLabel) parts.push(hit.repeatLabel);
  if (hit.date) {
    const date = shortDate(hit.date, today);
    const key = hit.repeatLabel
      ? hit.date >= today
        ? "search.next"
        : "search.last"
      : hit.source === "notes"
        ? "search.edited"
        : hit.source === "todo"
          ? "search.due"
          : null;
    const text = key ? t(key).replace("{date}", date) : date;
    parts.push(hit.time ? `${text}, ${hit.time.slice(0, 5)}` : text);
  }
  parts.push(...(hit.details ?? []));
  if (hit.done) parts.push(t("search.done"));
  return parts;
}

function Marked({ text, query }: { text: string; query: string }) {
  const found = findSearchMatch(text, query);
  if (!found) return text;
  return (
    <>
      {found.before}
      <mark className="rounded-[3px] bg-highlight text-inherit">
        {found.match}
      </mark>
      {found.after}
    </>
  );
}

function HitRow({
  hit,
  query,
  today,
}: {
  hit: SearchHit;
  query: string;
  today: string;
}) {
  const { icon: Icon, bg } = SOURCE_STYLE[hit.source];
  return (
    <li className="border-t border-hairline first:border-t-0">
      <Link
        href={hit.href}
        className="flex min-h-15 items-center gap-3 px-3.5 py-2.5 outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full text-ink-primary",
            bg,
          )}
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
        {/* Chữ phóng to thì số tiền xuống dòng, không ép mất tiêu đề. */}
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5">
          <span className="flex min-w-0 flex-[1_1_9rem] flex-col gap-0.5">
            <span
              className={cn(
                "line-clamp-2 text-base font-semibold break-words text-ink-primary",
                hit.done && "text-ink-secondary line-through",
              )}
            >
              <Marked text={hit.title} query={query} />
            </span>
            <span className="line-clamp-2 text-[0.8125rem] break-words text-ink-secondary">
              {metaParts(hit, today).join(" · ")}
              {hit.snippet ? (
                <>
                  {" · "}
                  <Marked text={hit.snippet} query={query} />
                </>
              ) : null}
            </span>
          </span>
          {hit.amountVnd != null ? (
            <span className="ml-auto text-[0.9375rem] font-semibold text-ink-primary tabular-nums">
              {hit.amountVnd < 0 ? "−" : "+"}
              {formatVnd(Math.abs(hit.amountVnd))}
            </span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}

/** Khung chờ kết quả tìm kiếm. */
export function SearchSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mt-2 overflow-hidden rounded-card border border-hairline"
    >
      <span className="sr-only">{t("common.loading")}</span>
      {["w-1/2", "w-2/5", "w-3/5", "w-1/2"].map((width, index) => (
        <div
          key={index}
          className="flex min-h-15 items-center gap-3 border-t border-hairline px-3.5 py-2.5 first:border-t-0"
        >
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3.5", width)} />
            <Skeleton className="h-2.5 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Kết quả tìm kiếm nhóm theo nguồn, gồm trạng thái chưa gõ, không thấy và nguồn bị lỗi. */
export function SearchResults({
  view,
  groups,
  today,
}: {
  view: SearchView;
  groups: SearchGroup[];
  today: string;
}) {
  const router = useRouter();
  const [retrying, startTransition] = useTransition();

  if (!view.ready || groups.length === 0) {
    return (
      <div className="mt-2">
        <EmptyState
          icon={Search}
          title={
            view.ready
              ? t("search.emptyTitle").replace("{query}", view.q)
              : t("search.hintTitle")
          }
          message={t(view.ready ? "search.emptyMessage" : "search.hintMessage")}
          titleAs="p"
        />
      </div>
    );
  }

  return (
    <div className="SearchResults flex flex-col gap-4">
      {groups.map((group) => {
        const noun = t(`search.nouns.${group.source}` as const);
        const rest = String(group.total - group.hits.length);
        const headingId = `search-group-${group.source}`;
        return (
          <section key={group.source} aria-labelledby={headingId}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
              <h2
                id={headingId}
                className="text-base font-semibold text-ink-primary"
              >
                {t(`search.sources.${group.source}` as const)}
              </h2>
              {group.failed ? null : (
                <p className="text-[0.8125rem] text-ink-secondary">
                  {t("search.count").replace("{count}", String(group.total))}
                </p>
              )}
            </div>
            {group.failed ? (
              <div className="flex flex-wrap items-center gap-x-3 rounded-card border border-hairline px-3.5 py-1">
                <p role="alert" className="text-[0.9375rem] text-ink-primary">
                  {t("search.failed")}
                </p>
                <button
                  type="button"
                  aria-disabled={retrying}
                  onClick={() => {
                    if (!retrying) startTransition(() => router.refresh());
                  }}
                  className={cn(LINK_CLASS, FOCUS_RING_OFFSET)}
                >
                  {t("search.retry")}
                </button>
              </div>
            ) : (
              <ul className="overflow-hidden rounded-card border border-hairline">
                {group.hits.map((hit) => (
                  <HitRow
                    key={hit.sourceId}
                    hit={hit}
                    query={view.q}
                    today={today}
                  />
                ))}
              </ul>
            )}
            {group.total > group.hits.length ? (
              view.source ? (
                <p className="mt-2 text-[0.8125rem] text-ink-secondary">
                  {t("search.truncated")
                    .replace("{count}", rest)
                    .replace("{noun}", noun)}
                </p>
              ) : (
                <Link
                  href={searchHref({ q: view.q, source: group.source })}
                  replace
                  className={cn(LINK_CLASS, FOCUS_RING_OFFSET, "mt-1")}
                >
                  {t("search.more")
                    .replace("{count}", rest)
                    .replace("{noun}", noun)}
                </Link>
              )
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
