"use client";

import { useRequireOnline } from "@/components/shared/OnlineProvider";
import type {
  CommandKind,
  SkippedCommandItem,
} from "@/features/assistant/schema";
import { CARD_COLORS } from "@/lib/card-colors";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { summaryHeading, type SavedRow } from "./command-store";

const TAG_COLORS: Record<CommandKind, string> = {
  transaction: CARD_COLORS.green,
  event: CARD_COLORS.orange,
  todo: CARD_COLORS.blue,
  habit: CARD_COLORS.purple,
  note: CARD_COLORS.yellow,
};

const LINK =
  "inline-flex min-h-control cursor-pointer items-center rounded-control px-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-70";

type Props = {
  saved: readonly SavedRow[];
  skipped: readonly SkippedCommandItem[];
  onUndo: (row: SavedRow) => void;
  onOpen: (href: string) => void;
};

/** Tóm tắt sau khi ghi (FR-51): từng mục đã ghi kèm Hoàn tác và liên kết, từng mục chưa ghi kèm lý do. */
export function CommandSummary({ saved, skipped, onUndo, onOpen }: Props) {
  const { blocked, guard } = useRequireOnline();
  const heading = summaryHeading(saved, skipped);

  return (
    <div className="CommandSummary px-4 py-2">
      <p
        tabIndex={-1}
        data-autofocus
        className="mt-1.5 font-semibold outline-none"
      >
        {heading}
      </p>
      <ul className="mt-2 divide-y divide-hairline rounded-card border border-hairline">
        {saved.map((row) => (
          <li key={`${row.kind}:${row.id}`} className="px-3 py-2">
            {row.undoState === "done" ? (
              <p className="text-sm break-words text-ink-secondary">
                {t("assistant.result.undone")} · {row.title}
              </p>
            ) : (
              <>
                <span
                  className={cn(
                    "inline-block rounded-pill px-2 text-xs",
                    TAG_COLORS[row.kind],
                  )}
                >
                  {row.tag}
                </span>
                <p className="mt-0.5 font-semibold break-words tabular-nums">
                  {row.title}
                </p>
                {row.details ? (
                  <p className="text-sm break-words text-ink-secondary">
                    {row.details}
                  </p>
                ) : null}
                {row.undoState === "failed" ? (
                  <p role="alert" className="text-sm text-danger">
                    {t("assistant.result.undoFailed")}
                  </p>
                ) : null}
                <div className="flex justify-end gap-4">
                  <button
                    type="button"
                    aria-disabled={
                      blocked || row.undoState === "busy" || undefined
                    }
                    aria-label={`${t(row.undoState === "failed" ? "common.retry" : "common.undo")}: ${row.title}`}
                    onClick={guard(() => {
                      if (row.undoState !== "busy") onUndo(row);
                    })}
                    className={cn(LINK, "text-ink-secondary")}
                  >
                    {t(
                      row.undoState === "failed"
                        ? "common.retry"
                        : "common.undo",
                    )}
                  </button>
                  <a
                    href={row.href}
                    onClick={(e) => {
                      // Mở ở tab mới thì để trình duyệt xử lý.
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                      e.preventDefault();
                      onOpen(row.href);
                    }}
                    className={cn(LINK, "font-semibold text-accent")}
                  >
                    {t(`assistant.result.view.${row.kind}`)}
                  </a>
                </div>
              </>
            )}
          </li>
        ))}
        {skipped.map((item, index) => (
          <li key={`skipped:${index}`} className="px-3 py-2">
            <p className="text-sm break-words text-danger">
              {t("assistant.result.skipped").replace("{source}", item.source)} —{" "}
              {item.reason}
            </p>
            {item.done ? null : (
              <p className="text-sm text-ink-secondary">
                {t("assistant.result.resend")}
              </p>
            )}
          </li>
        ))}
      </ul>
      <span role="status" className="sr-only">
        {heading}
      </span>
    </div>
  );
}
