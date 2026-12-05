"use client";

import { LoaderCircle, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { NOTE_QUERY_MAX } from "../constants";
import type { NoteView } from "../logic";
import { noteListHref, parseNoteView } from "../schema";

const SEARCH_DELAY_MS = 300;

type Props = {
  view: NoteView;
  tags: readonly string[];
};

/** Cùng cách chuẩn hóa từ khóa với máy chủ, để ô tìm không bị ghi lại. */
const normalize = (q: string) => parseNoteView({ q }).q;

const sameTag = (a: string, b: string) =>
  a.toLocaleLowerCase("vi-VN") === b.toLocaleLowerCase("vi-VN");

/** Ô tìm ghi chú và hàng chip lọc một thẻ; điều kiện giữ trên địa chỉ `?q=&tag=`. */
export function NoteFilters({ view, tags }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(view.q);
  /** Điều kiện vừa chọn, kể cả khi máy chủ chưa trả về. */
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

  function go(patch: Partial<NoteView>) {
    clearTimeout(timer.current);
    const target = { ...next, q: normalize(query), ...patch };
    setSentQ(target.q);
    startTransition(() => {
      setNext(target);
      router.replace(noteListHref(target), { scroll: false });
    });
  }

  function search(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => go({ q: normalize(value) }),
      SEARCH_DELAY_MS,
    );
  }

  return (
    <div className="NoteFilters flex flex-col gap-2">
      <form
        role="search"
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          go({});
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
          maxLength={NOTE_QUERY_MAX}
          value={query}
          aria-label={t("notes.search.label")}
          placeholder={t("notes.search.placeholder")}
          onChange={(e) => search(e.target.value)}
          className={cn(
            "min-h-11 w-full rounded-control border border-field bg-surface-base pr-20 pl-11 text-base text-ink-primary placeholder:text-ink-secondary [&::-webkit-search-cancel-button]:appearance-none",
            FOCUS_RING_OFFSET,
          )}
        />
        <div className="absolute inset-y-0 right-1 flex items-center gap-1">
          {pending ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin text-ink-secondary motion-reduce:animate-none"
              strokeWidth={1.75}
            />
          ) : null}
          {query ? (
            <button
              type="button"
              aria-label={t("notes.search.clear")}
              onClick={() => {
                setQuery("");
                go({ q: "" });
                inputRef.current?.focus();
              }}
              className={cn(
                "inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary",
                FOCUS_RING_OFFSET,
              )}
            >
              <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </button>
          ) : null}
        </div>
      </form>

      {tags.length > 0 ? (
        <ChipRow label={t("notes.search.tagFilterLabel")}>
          <Chip selected={!next.tag} onSelect={() => go({ tag: "" })}>
            {t("notes.search.all")}
          </Chip>
          {tags.map((tag) => (
            <Chip
              key={tag}
              selected={sameTag(next.tag, tag)}
              onSelect={() => go({ tag })}
              className="whitespace-nowrap"
            >
              {tag}
            </Chip>
          ))}
        </ChipRow>
      ) : null}
    </div>
  );
}
