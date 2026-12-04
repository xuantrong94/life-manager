"use client";

import { NotebookPen, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyUndo } from "@/lib/notify";
import { deleteNoteAction, restoreNoteAction } from "../actions";
import {
  extractNoteExcerpt,
  formatNoteUpdatedAt,
  type NoteRecord,
} from "../logic";
import { NoteRowMenu } from "./NoteRowMenu";

type SerializedNote = {
  id: string;
  title: string;
  contentMd: string;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  initialNotes: readonly SerializedNote[];
  nowIso: string;
};

function sortNewestFirst(list: NoteRecord[]): NoteRecord[] {
  return [...list].sort(
    (a, b) =>
      b.updatedAt.getTime() - a.updatedAt.getTime() ||
      b.createdAt.getTime() - a.createdAt.getTime(),
  );
}

/** Danh sách ghi chú markdown: thẻ có đoạn trích, thời điểm sửa gần nhất, menu xóa kèm Hoàn tác 6 giây. */
export function NoteList({ initialNotes, nowIso }: Props) {
  const router = useRouter();
  const [items, setItems] = useState<NoteRecord[]>(() =>
    initialNotes.map((n) => ({
      ...n,
      createdAt: new Date(n.createdAt),
      updatedAt: new Date(n.updatedAt),
    })),
  );
  const now = useMemo(() => new Date(nowIso), [nowIso]);

  async function handleDelete(target: NoteRecord) {
    setItems((prev) => prev.filter((item) => item.id !== target.id));

    const res = await deleteNoteAction(target.id);
    if (!res.ok) {
      setItems((prev) => sortNewestFirst([...prev, target]));
      notifyError(res.error.message || t("notes.toasts.deleteFailed"));
      return;
    }

    notifyUndo(t("notes.toasts.deleted"), async () => {
      const restored = await restoreNoteAction(target.id);
      if (!restored.ok) {
        notifyError(restored.error.message || t("notes.toasts.restoreFailed"));
        return;
      }
      setItems((prev) => {
        if (prev.some((n) => n.id === target.id)) return prev;
        return sortNewestFirst([...prev, target]);
      });
      router.refresh();
    });
  }

  return (
    <div className="NoteList mx-auto flex w-full max-w-[1040px] flex-col gap-5 md:gap-6">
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
          </div>
        </div>

        <Button asChild className="shrink-0">
          <Link href="/notes/new">
            <Plus aria-hidden="true" strokeWidth={2} />
            <span>{t("notes.newButton")}</span>
          </Link>
        </Button>
      </header>

      {items.length === 0 ? (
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
        <section
          aria-label={t("notes.listLabel")}
          className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3"
        >
          {items.map((note) => {
            const excerpt = extractNoteExcerpt(note.contentMd);
            return (
              <article
                key={note.id}
                className="flex h-full flex-col justify-between gap-3 rounded-card border border-hairline bg-surface-base p-4 transition-colors duration-150 hover:border-ink-pink"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/notes/${note.id}`}
                      className={cn(
                        "min-w-0 flex-1 rounded-control",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <h2 className="line-clamp-3 text-title text-balance break-words text-ink-primary">
                        {note.title}
                      </h2>
                    </Link>
                    <NoteRowMenu
                      onDelete={() => handleDelete(note)}
                      triggerClassName="-mt-1 -mr-1.5"
                    />
                  </div>

                  {excerpt ? (
                    <Link
                      href={`/notes/${note.id}`}
                      tabIndex={-1}
                      className="line-clamp-2 text-sm text-pretty break-words text-ink-secondary md:line-clamp-3"
                    >
                      {excerpt}
                    </Link>
                  ) : null}
                </div>

                <span className="text-meta text-ink-secondary tabular-nums">
                  {formatNoteUpdatedAt(note.updatedAt, now)}
                </span>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
