"use client";

import {
  CircleAlert,
  Heart,
  MoreHorizontal,
  Pencil,
  Plus,
  Quote,
  Trash2,
  WifiOff,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useOnline,
  useRequireOnline,
} from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";
import {
  deleteQuoteAction,
  restoreQuoteAction,
  setQuoteFavoriteAction,
} from "../actions";
import type { QuoteRecord } from "../logic";
import { NotesTabs } from "./NotesTabs";
import { QuoteSheet } from "./QuoteSheet";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type Props = {
  /** null khi máy chủ không đọc được danh sách. */
  initialQuotes: readonly QuoteRecord[] | null;
};

const iconButton = `inline-flex size-control cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink-primary ${FOCUS_RING_OFFSET}`;

const newestFirst = (list: QuoteRecord[]) =>
  list.sort(
    (a, b) =>
      b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id),
  );

/** Tab "Câu nói hay": danh sách mới thêm trước, yêu thích, sửa, xóa kèm Hoàn tác và nút "Thêm câu". */
export function QuoteList({ initialQuotes }: Props) {
  const router = useRouter();
  const online = useOnline();
  const { blocked, guard } = useRequireOnline();
  const [items, setItems] = useState<QuoteRecord[]>(() => [
    ...(initialQuotes ?? []),
  ]);
  // Máy chủ gửi danh sách mới (sau khi lưu, xóa, thử lại) thì thay bản đang giữ.
  const [seen, setSeen] = useState(initialQuotes);
  if (initialQuotes !== seen) {
    setSeen(initialQuotes);
    setItems([...(initialQuotes ?? [])]);
  }
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<QuoteRecord | null>(null);
  const addRef = useRef<HTMLButtonElement>(null);

  const openSheet = (quote: QuoteRecord | null) => {
    setEditing(quote);
    setSheetOpen(true);
  };

  const patch = (id: string, change: Partial<QuoteRecord>) =>
    setItems((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...change } : q)),
    );

  const putBack = (quote: QuoteRecord) =>
    setItems((prev) =>
      prev.some((q) => q.id === quote.id)
        ? prev
        : newestFirst([...prev, quote]),
    );

  async function toggleFavorite(target: QuoteRecord) {
    if (blocked) {
      notifyOffline();
      return;
    }
    const favorite = !target.favorite;
    patch(target.id, { favorite });
    try {
      const res = await setQuoteFavoriteAction({ id: target.id, favorite });
      if (res.ok) return;
    } catch {
      // Rơi xuống hoàn lại bên dưới.
    }
    patch(target.id, { favorite: target.favorite });
    notifyError(t("notes.quotes.toasts.favoriteFailed"));
  }

  async function remove(target: QuoteRecord) {
    if (blocked) {
      notifyOffline();
      return;
    }
    setItems((prev) => prev.filter((q) => q.id !== target.id));
    try {
      const res = await deleteQuoteAction(target.id);
      if (!res.ok) throw new Error(res.error.message);
    } catch {
      putBack(target);
      notifyError(t("notes.quotes.toasts.deleteFailed"));
      return;
    }
    notifyUndo(t("notes.quotes.toasts.deleted"), async () => {
      try {
        const restored = await restoreQuoteAction(target.id);
        if (!restored.ok) throw new Error(restored.error.message);
      } catch {
        notifyError(t("notes.quotes.toasts.restoreFailed"));
        return;
      }
      putBack(target);
      router.refresh();
    });
  }

  return (
    <div className="QuoteList mx-auto flex w-full max-w-[1040px] flex-col gap-5 md:gap-6">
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
          {t("notes.quotes.offlineLocked")}
        </p>
      ) : null}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-card-pink text-ink-pink md:size-11"
          >
            <Quote className="size-5 md:size-6" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-display text-ink-primary">
              {t("notes.title")}
            </h1>
            <p className="text-sm text-ink-secondary">
              {t("notes.quotes.subtitle")}
            </p>
            <FeedbackSlot className="mt-1" />
          </div>
        </div>

        <Button
          ref={addRef}
          type="button"
          requiresOnline
          className="shrink-0"
          onClick={() => openSheet(null)}
        >
          <Plus aria-hidden="true" strokeWidth={2} />
          <span>{t("notes.quotes.add")}</span>
        </Button>
      </header>

      <NotesTabs activeTab="quotes" />

      {initialQuotes === null ? (
        <section
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-card border border-danger/30 bg-card-pink p-5 md:flex-row md:items-center"
        >
          <div className="flex items-start gap-3">
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-danger"
              strokeWidth={1.75}
            />
            <div className="flex flex-col gap-1">
              <h2 className="text-title text-ink-primary">
                {t("notes.quotes.errorTitle")}
              </h2>
              <p className="text-sm text-ink-secondary sm:text-base">
                {t("notes.quotes.errorMessage")}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.refresh()}
            className="shrink-0 bg-surface-base"
          >
            {t("notes.retry")}
          </Button>
        </section>
      ) : items.length === 0 ? (
        <div className="mx-auto w-full max-w-[520px] pt-2">
          <EmptyState
            icon={Quote}
            title={t("notes.quotes.emptyTitle")}
            message={t("notes.quotes.emptyMessage")}
            titleAs="h2"
            action={
              <Button
                type="button"
                variant="outline"
                onClick={guard(() => openSheet(null))}
              >
                {t("notes.quotes.addFirst")}
              </Button>
            }
          />
        </div>
      ) : (
        <ul
          aria-label={t("notes.quotes.listLabel")}
          className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 md:gap-4"
        >
          {items.map((quote) => (
            <li key={quote.id} className="min-w-0">
              <article className="flex h-full flex-col gap-2 rounded-card border border-hairline bg-surface-base p-4">
                <div className="flex items-start justify-between gap-2">
                  <blockquote className="min-w-0 flex-1 text-base break-words whitespace-pre-line text-ink-primary">
                    {quote.text}
                  </blockquote>
                  <div className="-mt-1 -mr-1.5 flex shrink-0 items-center">
                    <button
                      type="button"
                      aria-label={t("notes.quotes.favorite")}
                      aria-pressed={quote.favorite}
                      aria-disabled={blocked || undefined}
                      onClick={() => void toggleFavorite(quote)}
                      className={cn(
                        iconButton,
                        quote.favorite && "text-ink-pink hover:text-ink-pink",
                      )}
                    >
                      <Heart
                        aria-hidden="true"
                        className={cn(
                          "size-5",
                          quote.favorite && "fill-current",
                        )}
                        strokeWidth={1.75}
                      />
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          id={`quote-menu-${quote.id}`}
                          aria-label={t("notes.quotes.menuLabel")}
                          className={iconButton}
                        >
                          <MoreHorizontal
                            aria-hidden="true"
                            className="size-5"
                            strokeWidth={1.75}
                          />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          disabled={blocked}
                          onSelect={() => openSheet(quote)}
                        >
                          <Pencil
                            aria-hidden="true"
                            className="size-[18px]"
                            strokeWidth={1.75}
                          />
                          <span>{t("notes.quotes.edit")}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="danger"
                          disabled={blocked}
                          onSelect={() => void remove(quote)}
                        >
                          <Trash2
                            aria-hidden="true"
                            className="size-[18px]"
                            strokeWidth={1.75}
                          />
                          <span>{t("notes.quotes.remove")}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                {quote.source ? (
                  <p className="text-meta break-words text-ink-secondary">
                    — {quote.source}
                  </p>
                ) : null}
              </article>
            </li>
          ))}
        </ul>
      )}

      <QuoteSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        quote={editing}
        onSaved={(saved) =>
          setItems((prev) =>
            newestFirst([...prev.filter((q) => q.id !== saved.id), saved]),
          )
        }
        fallbackFocus={() =>
          editing
            ? document.getElementById(`quote-menu-${editing.id}`)
            : addRef.current
        }
      />
    </div>
  );
}
