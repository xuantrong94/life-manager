"use client";

import { EyeOff } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

type Props = {
  contentMd: string;
  className?: string;
};

const SAFE_URL_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/** Chặn giao thức nguy hiểm như javascript:, vbscript:, data:; chỉ cho phép đường dẫn an toàn. */
function safeUrlTransform(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("#") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (SAFE_URL_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
    return "";
  } catch {
    return "";
  }
}

/** Xem trước nội dung markdown an toàn (không bật HTML thô, chặn liên kết javascript:). */
export function NotePreview({ contentMd, className }: Props) {
  if (!contentMd.trim()) {
    return (
      <div
        className={cn(
          "NotePreview flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center text-ink-secondary",
          className,
        )}
      >
        <EyeOff aria-hidden="true" className="size-7" strokeWidth={1.75} />
        <p className="text-base">{t("notes.editor.previewEmpty")}</p>
      </div>
    );
  }

  return (
    <article
      className={cn(
        "NotePreview flex min-w-0 flex-col gap-3 text-base leading-relaxed text-ink-primary",
        className,
      )}
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        urlTransform={safeUrlTransform}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl leading-tight font-bold tracking-tight break-words text-ink-primary">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-1 text-title font-semibold break-words text-ink-primary">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-1 text-base font-semibold break-words text-ink-primary">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-pretty break-words text-ink-primary">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-ink-primary">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ className: listCls, children }) => {
            const isTaskList = listCls?.includes("contains-task-list");
            return (
              <ul
                className={cn(
                  "flex flex-col gap-1.5",
                  isTaskList ? "list-none pl-0" : "list-disc pl-5",
                )}
              >
                {children}
              </ul>
            );
          },
          ol: ({ children }) => (
            <ol className="flex list-decimal flex-col gap-1.5 pl-5">{children}</ol>
          ),
          li: ({ className: itemCls, children }) => {
            const isTaskItem = itemCls?.includes("task-list-item");
            return (
              <li
                className={cn(
                  "break-words text-ink-primary",
                  isTaskItem && "flex items-start gap-2",
                )}
              >
                {children}
              </li>
            );
          },
          input: ({ type, checked }) => {
            if (type !== "checkbox") return null;
            return (
              <input
                type="checkbox"
                checked={Boolean(checked)}
                readOnly
                tabIndex={-1}
                aria-hidden="true"
                className="pointer-events-none mt-1.5 size-4 shrink-0 accent-accent"
              />
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="rounded-r-control border-l-4 border-ink-pink bg-card-pink/40 py-1.5 pl-3 text-ink-secondary italic">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="w-full max-w-full overflow-x-auto rounded-control border border-hairline">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-surface-subtle">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-hairline px-3 py-2 font-semibold whitespace-nowrap text-ink-primary">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-t border-hairline px-3 py-2 align-top text-ink-primary tabular-nums">
              {children}
            </td>
          ),
          pre: ({ children }) => (
            <pre className="w-full max-w-full overflow-x-auto rounded-control border border-hairline bg-surface-subtle p-3 font-mono text-sm leading-relaxed text-ink-primary">
              {children}
            </pre>
          ),
          code: ({ className: codeCls, children }) => {
            const isBlock = Boolean(codeCls);
            if (isBlock) {
              return <code className="font-mono text-sm">{children}</code>;
            }
            return (
              <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-sm break-words text-ink-primary">
                {children}
              </code>
            );
          },
          a: ({ href, children }) => {
            if (!href) {
              return <span className="text-ink-secondary">{children}</span>;
            }
            const external =
              href.startsWith("http://") || href.startsWith("https://");
            return (
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className="font-medium break-words text-ink-pink underline underline-offset-2 hover:opacity-80"
              >
                {children}
              </a>
            );
          },
          hr: () => <hr className="my-2 border-t border-hairline" />,
        }}
      >
        {contentMd}
      </Markdown>
    </article>
  );
}
