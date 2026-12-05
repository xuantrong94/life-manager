"use client";

import { Tag, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { NOTE_TAG_MAX, NOTE_TAGS_MAX } from "../constants";
import { normalizeNoteTags } from "../logic";

type Props = {
  tags: readonly string[];
  /** Thẻ đang dùng ở các ghi chú, để gợi ý. */
  suggestions: readonly string[];
  onChange: (tags: string[]) => void;
};

const key = (tag: string) => tag.toLocaleLowerCase("vi-VN");

/** Khu gắn thẻ của trình soạn: gõ tự do (Enter hoặc nút Thêm), gợi ý thẻ đã dùng, chip gỡ được; tối đa 10 thẻ. */
export function NoteTagEditor({ tags, suggestions, onChange }: Props) {
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  /** Trả true khi thẻ được gắn. */
  function add(raw: string): boolean {
    const [tag] = normalizeNoteTags([raw]);
    if (!tag) return false;
    if (tags.some((x) => key(x) === key(tag))) {
      setFeedback(t("notes.tags.duplicate"));
      return false;
    }
    if (tags.length >= NOTE_TAGS_MAX) {
      setFeedback(t("notes.errors.tagsMax"));
      return false;
    }
    if (tag.length > NOTE_TAG_MAX) {
      setFeedback(t("notes.errors.tagMax"));
      return false;
    }
    setFeedback("");
    onChange([...tags, tag]);
    return true;
  }

  function submit() {
    if (add(value)) setValue("");
    inputRef.current?.focus();
  }

  const offered = suggestions.filter(
    (s) => !tags.some((x) => key(x) === key(s)),
  );

  return (
    <section
      aria-labelledby="note-tags-title"
      className="NoteTagEditor flex flex-col gap-3 rounded-card border border-hairline bg-surface-subtle p-3 md:p-4"
    >
      <div className="flex items-center gap-2">
        <Tag
          aria-hidden="true"
          className="size-4 text-ink-pink"
          strokeWidth={1.75}
        />
        <h2
          id="note-tags-title"
          className="text-sm font-semibold text-ink-primary"
        >
          {t("notes.tags.title")}
        </h2>
        <span className="font-mono text-meta text-ink-secondary tabular-nums">
          {tags.length}/{NOTE_TAGS_MAX}
        </span>
      </div>

      {tags.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex min-h-9 max-w-full items-center gap-1 rounded-pill border border-hairline bg-surface-base pr-0.5 pl-3 text-sm text-ink-primary"
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                aria-label={t("notes.tags.remove").replace("{tag}", tag)}
                onClick={() => {
                  setFeedback("");
                  onChange(tags.filter((x) => x !== tag));
                  inputRef.current?.focus();
                }}
                className={cn(
                  "relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-secondary before:absolute before:-inset-0.5 before:content-[''] hover:bg-surface-subtle hover:text-ink-primary sm:before:-inset-1.5",
                  FOCUS_RING_OFFSET,
                )}
              >
                <X aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          maxLength={NOTE_TAG_MAX}
          value={value}
          aria-label={t("notes.tags.inputLabel")}
          aria-describedby="note-tags-feedback"
          placeholder={t("notes.tags.placeholder")}
          enterKeyHint="done"
          onChange={(e) => {
            setValue(e.target.value);
            setFeedback("");
          }}
          onKeyDown={(e) => {
            // Bỏ qua Enter đang chốt chữ của bộ gõ tiếng Việt.
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            submit();
          }}
          className={cn(
            "min-h-control min-w-0 flex-1 rounded-control border border-field bg-surface-base px-3 text-base text-ink-primary placeholder:text-ink-secondary sm:max-w-64",
            FOCUS_RING_OFFSET,
          )}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!value.trim()}
          onClick={submit}
          className="min-h-control bg-surface-base"
        >
          {t("notes.tags.add")}
        </Button>
      </div>

      <p
        id="note-tags-feedback"
        role="status"
        aria-live="polite"
        className={cn(
          "text-sm font-medium text-danger",
          !feedback && "sr-only",
        )}
      >
        {feedback}
      </p>

      {offered.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-secondary">
            {t("notes.tags.suggestions")}
          </span>
          {offered.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => add(tag)}
              className={cn(
                "relative inline-flex h-8 max-w-full cursor-pointer items-center rounded-pill border border-dashed border-field bg-surface-base px-3 text-sm text-ink-primary before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] hover:bg-surface-subtle sm:before:-inset-y-1.5",
                FOCUS_RING_OFFSET,
              )}
            >
              <span className="truncate">+ {tag}</span>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
