"use client";

import { useState } from "react";
import { RefreshSpin } from "@/components/shared/motion-icons";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { t } from "@/lib/i18n/vi";
import { pickRandomQuote, type QuoteRecord } from "../logic";
import { QuoteSheet } from "./QuoteSheet";

type Props = {
  quotes: readonly QuoteRecord[];
  /** Câu máy chủ chọn cho lần mở trang này. */
  initialId: string | null;
};

const linkClass = `ml-auto inline-flex min-h-control cursor-pointer items-center gap-1.5 rounded-control text-sm font-semibold text-ink-pink hover:underline ${FOCUS_RING_OFFSET}`;

/** Thẻ một câu nói hay ngẫu nhiên trên tab Ghi chú, có "Câu khác"; chưa có câu thì mời thêm câu đầu tiên. */
export function RandomQuoteCard({ quotes, initialId }: Props) {
  const { guard } = useRequireOnline();
  const [adding, setAdding] = useState(false);
  // Giữ câu đang hiện qua các lần máy chủ vẽ lại (ghim, xóa ghi chú).
  const [currentId, setCurrentId] = useState(initialId);
  // Số lần bấm "Câu khác": mỗi lần icon xoay đúng một vòng.
  const [turns, setTurns] = useState(0);
  const current =
    quotes.find((q) => q.id === currentId) ??
    quotes.find((q) => q.id === initialId) ??
    quotes[0];

  return (
    <section
      aria-label={t("notes.quotes.randomLabel")}
      className="RandomQuoteCard flex flex-col gap-2 rounded-card bg-card-pink p-4"
    >
      {current ? (
        <>
          <blockquote
            aria-live="polite"
            className="text-base break-words whitespace-pre-line text-ink-primary"
          >
            {current.text}
          </blockquote>
          {current.source || quotes.length > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              {current.source ? (
                <p className="min-w-0 flex-1 text-meta break-words text-ink-secondary">
                  — {current.source}
                </p>
              ) : null}
              {quotes.length > 1 ? (
                <button
                  type="button"
                  className={linkClass}
                  onClick={() => {
                    setTurns((n) => n + 1);
                    setCurrentId(
                      pickRandomQuote(quotes, current.id)?.id ?? null,
                    );
                  }}
                >
                  <RefreshSpin turns={turns} className="size-4" />
                  {t("notes.quotes.another")}
                </button>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-sm text-ink-secondary">
            {t("notes.quotes.emptyTitle")}
          </p>
          <button
            type="button"
            className={linkClass}
            onClick={guard(() => setAdding(true))}
          >
            {t("notes.quotes.addFirst")}
          </button>
        </div>
      )}
      <QuoteSheet open={adding} onOpenChange={setAdding} />
    </section>
  );
}
