"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type ReactNode,
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { useOnline } from "@/components/shared/OnlineProvider";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyOffline } from "@/lib/notify";
import {
  parseSearchView,
  SEARCH_SOURCES,
  searchHref,
  type SearchSource,
  type SearchView,
} from "../logic";
import { SearchSkeleton } from "./SearchResults";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

const SEARCH_DELAY_MS = 300;

type Props = {
  view: SearchView;
  /** Câu tóm tắt kết quả cho trình đọc màn hình. */
  summary: string;
  children: ReactNode;
};

/** Cùng cách chuẩn hóa từ khóa với máy chủ, để ô tìm không bị ghi lại. */
const normalize = (q: string) => parseSearchView({ q }).q;

/** Ô tìm, hàng chip nguồn và vùng kết quả của `/search`; điều kiện giữ trên địa chỉ `?q=&type=`. */
export function SearchBox({ view, summary, children }: Props) {
  const router = useRouter();
  const online = useOnline();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(view.q);
  const [next, setNext] = useOptimistic(view);
  /** `?q` do chính ô này gửi đi và `?q` đã thấy: địa chỉ đổi từ nơi khác thì ô tìm đổi theo. */
  const [sentQ, setSentQ] = useState(view.q);
  const [seenQ, setSeenQ] = useState(view.q);
  if (view.q !== seenQ) {
    setSeenQ(view.q);
    if (view.q !== sentQ) {
      setSentQ(view.q);
      setQuery(view.q);
    }
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(q: string, source: SearchSource | null) {
    clearTimeout(timer.current);
    const href = searchHref({ q: normalize(q), source });
    if (href === searchHref(next)) return;
    if (!online) {
      notifyOffline();
      return;
    }
    setSentQ(normalize(q));
    startTransition(() => {
      setNext(parseSearchView({ q, type: source ?? undefined }));
      router.replace(href, { scroll: false });
    });
  }

  function type(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => go(value, next.source),
      SEARCH_DELAY_MS,
    );
  }

  return (
    <div className="SearchBox mx-auto flex w-full max-w-[47.5rem] flex-col gap-2">
      <h1 className="mb-1 text-[1.625rem] font-semibold text-ink-primary">
        {t("nav.search")}
      </h1>
      <FeedbackSlot />
      <form
        role="search"
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          go(query, next.source);
        }}
      >
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-secondary"
          strokeWidth={1.75}
        />
        <input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          autoFocus
          value={query}
          aria-label={t("search.inputLabel")}
          placeholder={t("search.placeholder")}
          onChange={(e) => type(e.target.value)}
          className={cn(
            "min-h-12 w-full rounded-control border border-field bg-surface-base pr-12 pl-11 text-base text-ink-primary placeholder:text-ink-secondary [&::-webkit-search-cancel-button]:appearance-none",
            FOCUS_RING_OFFSET,
          )}
        />
        {query ? (
          <button
            type="button"
            aria-label={t("search.clear")}
            onClick={() => {
              setQuery("");
              go("", next.source);
              inputRef.current?.focus();
            }}
            className={cn(
              "absolute top-1/2 right-0.5 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary",
              FOCUS_RING_OFFSET,
            )}
          >
            <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </button>
        ) : null}
      </form>

      <ChipRow label={t("search.filterLabel")}>
        {[null, ...SEARCH_SOURCES].map((source) => (
          <Chip
            key={source ?? "all"}
            selected={next.source === source}
            onSelect={() => go(query, source)}
            className="whitespace-nowrap"
          >
            {source ? t(`search.sources.${source}` as const) : t("search.all")}
          </Chip>
        ))}
      </ChipRow>

      <p role="status" className="sr-only">
        {pending ? "" : summary}
      </p>
      {pending && next.ready ? <SearchSkeleton /> : children}
    </div>
  );
}
