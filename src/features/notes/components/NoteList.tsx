"use client";

import { NotebookPen, Pin, Plus, SearchX, WifiOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { useOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyUndo } from "@/lib/notify";
import {
  deleteNoteAction,
  restoreNoteAction,
  setNotePinnedAction,
} from "../actions";
import {
  extractNoteExcerpt,
  formatNoteUpdatedAt,
  groupPinnedNotes,
  type NoteRecord,
  type NoteView,
  type QuoteRecord,
} from "../logic";
import { NoteFilters } from "./NoteFilters";
import { NoteRowMenu } from "./NoteRowMenu";
import { NotesTabs } from "./NotesTabs";
import { RandomQuoteCard } from "./RandomQuoteCard";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";
import {
  flashRow,
  runRowRemoval,
  useRowFeedbackStates,
} from "@/lib/row-feedback-store";

type SerializedNote = {
  id: string;
  title: string;
  contentMd: string;
  pinned: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

type Props = {
  initialNotes: readonly SerializedNote[];
  nowIso: string;
  view: NoteView;
  /** Thẻ đang dùng, cho hàng chip lọc. */
  tags: readonly string[];
  /** Số ghi chú chưa tính điều kiện xem. */
  total: number;
  /** Câu nói hay cho thẻ ngẫu nhiên; null khi không đọc được thì ẩn thẻ. */
  quotes: readonly QuoteRecord[] | null;
  /** Câu máy chủ chọn cho lần mở trang này. */
  initialQuoteId: string | null;
};

const revive = (list: readonly SerializedNote[]): NoteRecord[] =>
  list.map((n) => ({
    ...n,
    createdAt: new Date(n.createdAt),
    updatedAt: new Date(n.updatedAt),
  }));

/** Số thẻ hiện trên card dưới 1024px và từ 1024px. */
const CARD_TAGS = 3;
const CARD_TAGS_WIDE = 2;

// Ghép bằng chuỗi: cn() coi text-meta và text-ink-secondary là cùng nhóm nên bỏ cỡ chữ.
const tagChip =
  "max-w-full truncate rounded-pill bg-surface-subtle px-2.5 py-0.5 text-meta text-ink-secondary";

function CardTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null;
  const more = (shown: number) =>
    t("notes.moreTags").replace("{n}", String(tags.length - shown));
  return (
    <ul
      aria-label={t("notes.cardTagsLabel")}
      className="flex flex-wrap gap-1.5"
    >
      {tags.slice(0, CARD_TAGS).map((tag, index) => (
        <li
          key={tag}
          className={`${tagChip}${index >= CARD_TAGS_WIDE ? " lg:hidden" : ""}`}
        >
          {tag}
        </li>
      ))}
      {tags.length > CARD_TAGS ? (
        <li className={`${tagChip} lg:hidden`}>{more(CARD_TAGS)}</li>
      ) : null}
      {tags.length > CARD_TAGS_WIDE ? (
        <li className={`${tagChip} hidden lg:list-item`}>
          {more(CARD_TAGS_WIDE)}
        </li>
      ) : null}
    </ul>
  );
}

/** Danh sách ghi chú: tìm, lọc thẻ, nhóm "Đã ghim" lên đầu; thẻ có đoạn trích, thẻ gắn, menu ghim và xóa kèm Hoàn tác 6 giây. */
export function NoteList({
  initialNotes,
  nowIso,
  view,
  tags,
  total,
  quotes,
  initialQuoteId,
}: Props) {
  const router = useRouter();
  const online = useOnline();
  const [items, setItems] = useState(() => revive(initialNotes));
  const rowStates = useRowFeedbackStates();
  // Máy chủ gửi danh sách mới (đổi điều kiện xem, sau khi ghim hoặc xóa) thì thay bản đang giữ.
  const [seen, setSeen] = useState(initialNotes);
  if (initialNotes !== seen) {
    setSeen(initialNotes);
    setItems(revive(initialNotes));
  }
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const groups = groupPinnedNotes(items);
  const filtered = Boolean(view.q || view.tag);

  async function handleTogglePin(target: NoteRecord) {
    const setPinned = (pinned: boolean) =>
      setItems((prev) =>
        prev.map((n) => (n.id === target.id ? { ...n, pinned } : n)),
      );
    setPinned(!target.pinned);
    try {
      const res = await setNotePinnedAction({
        id: target.id,
        pinned: !target.pinned,
      });
      if (res.ok) return;
      setPinned(target.pinned);
      notifyError(res.error.message || t("notes.toasts.pinFailed"));
    } catch {
      setPinned(target.pinned);
      notifyError(t("notes.toasts.pinFailed"));
    }
  }

  async function handleDelete(target: NoteRecord) {
    // Thu gọn thẻ trong lúc chờ máy chủ, xong mới gỡ khỏi lưới; lỗi thì hiện lại.
    const res = await runRowRemoval(target.id, () =>
      deleteNoteAction(target.id),
    );
    if (!res?.ok) {
      notifyError(res?.error.message || t("notes.toasts.deleteFailed"));
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== target.id));

    notifyUndo(t("notes.toasts.deleted"), async () => {
      const restored = await restoreNoteAction(target.id);
      if (!restored.ok) {
        notifyError(restored.error.message || t("notes.toasts.restoreFailed"));
        return;
      }
      setItems((prev) => {
        if (prev.some((n) => n.id === target.id)) return prev;
        return [...prev, target];
      });
      flashRow(target.id, "added");
      router.refresh();
    });
  }

  function renderGrid(list: readonly NoteRecord[], label: string) {
    return (
      <ul
        aria-label={label}
        className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3"
      >
        {list.map((note) => {
          const excerpt = extractNoteExcerpt(note.contentMd);
          return (
            <li
              key={note.id}
              data-row-state={rowStates[note.id] ?? "idle"}
              inert={rowStates[note.id] === "removing" || undefined}
              className="min-w-0 rounded-card"
            >
              <article
                className={cn(
                  "relative flex h-full flex-col justify-between gap-3 rounded-card border bg-surface-base p-4 transition-colors duration-150 hover:border-ink-pink",
                  note.pinned ? "border-ink-pink/40" : "border-hairline",
                )}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/notes/${note.id}`}
                      className={cn(
                        "flex min-w-0 flex-1 flex-col items-start gap-1.5 rounded-control after:absolute after:inset-0 after:rounded-card",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      {note.pinned ? (
                        <span className="inline-flex items-center gap-1 rounded-pill bg-card-pink px-2.5 py-0.5 text-meta font-medium text-ink-pink">
                          <Pin
                            aria-hidden="true"
                            className="size-3.5"
                            strokeWidth={1.75}
                          />
                          {t("notes.pinnedBadge")}
                        </span>
                      ) : null}
                      <h3 className="line-clamp-3 max-w-full text-title text-balance break-words text-ink-primary">
                        {note.title}
                      </h3>
                    </Link>
                    <NoteRowMenu
                      pinned={note.pinned}
                      onTogglePin={() => void handleTogglePin(note)}
                      onDelete={() => handleDelete(note)}
                      triggerClassName="relative z-10 -mt-1 -mr-1.5"
                    />
                  </div>

                  {excerpt ? (
                    <p className="line-clamp-2 text-sm text-pretty break-words text-ink-secondary md:line-clamp-3">
                      {excerpt}
                    </p>
                  ) : null}

                  <CardTags tags={note.tags} />
                </div>

                <span className="text-meta text-ink-secondary tabular-nums">
                  {formatNoteUpdatedAt(note.updatedAt, now)}
                </span>
              </article>
            </li>
          );
        })}
      </ul>
    );
  }

  const isEmpty = items.length === 0 && (!filtered || total === 0);

  return (
    <div className="NoteList mx-auto flex w-full max-w-[1040px] flex-col gap-5 md:gap-6">
      {!online ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-card border border-hairline bg-surface-subtle px-4 py-3 text-sm text-ink-primary"
        >
          <WifiOff
            aria-hidden="true"
            className="size-4 shrink-0"
            strokeWidth={1.75}
          />
          {t("notes.offlineLocked")}
        </p>
      ) : null}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-card-pink text-ink-pink md:size-11"
          >
            <NotebookPen className="size-5 md:size-6" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-display text-ink-primary">
              {t("notes.title")}
            </h1>
            <p className="text-sm text-ink-secondary">{t("notes.subtitle")}</p>
            <FeedbackSlot className="mt-1" />
          </div>
        </div>

        <Button asChild className="shrink-0">
          <Link href="/notes/new">
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("notes.newButton")}</span>
          </Link>
        </Button>
      </header>

      <NotesTabs activeTab="notes" />

      {quotes && !filtered ? (
        <RandomQuoteCard quotes={quotes} initialId={initialQuoteId} />
      ) : null}

      {isEmpty ? (
        <div className="mx-auto w-full max-w-[520px] pt-2">
          <EmptyState
            icon={NotebookPen}
            title={t("notes.emptyTitle")}
            message={t("notes.emptyMessage")}
            titleAs="h2"
            action={
              <Button asChild>
                <Link href="/notes/new">
                  <Plus aria-hidden="true" strokeWidth={2} />
                  <span>{t("notes.emptyAction")}</span>
                </Link>
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <NoteFilters view={view} tags={tags} />

          {items.length === 0 ? (
            <div className="mx-auto w-full max-w-[520px] pt-2">
              <EmptyState
                icon={SearchX}
                title={t("notes.search.noResultsTitle")}
                message={t("notes.search.noResultsMessage")}
                titleAs="h2"
                action={
                  <Button asChild variant="outline">
                    <Link href="/notes" replace scroll={false}>
                      {t("notes.search.reset")}
                    </Link>
                  </Button>
                }
              />
            </div>
          ) : groups.pinned.length === 0 ? (
            <section aria-label={t("notes.listLabel")}>
              <h2 className="sr-only">{t("notes.listLabel")}</h2>
              {renderGrid(groups.others, t("notes.listLabel"))}
            </section>
          ) : (
            <div className="flex flex-col gap-6">
              <section className="flex flex-col gap-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-pink">
                  <Pin
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.75}
                  />
                  {t("notes.pinnedGroup")}
                </h2>
                {renderGrid(groups.pinned, t("notes.pinnedGroup"))}
              </section>
              {groups.others.length > 0 ? (
                <section className="flex flex-col gap-3">
                  <h2 className="text-sm font-semibold text-ink-secondary">
                    {t("notes.otherGroup")}
                  </h2>
                  {renderGrid(groups.others, t("notes.otherGroup"))}
                </section>
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  );
}
