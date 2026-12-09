"use client";

import { useId, useRef, useState, useTransition } from "react";
import { DiscardDialog } from "@/components/shared/DiscardDialog";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { saveQuoteAction } from "../actions";
import { QUOTE_SOURCE_MAX, QUOTE_TEXT_MAX } from "../constants";
import type { QuoteRecord } from "../logic";
import { saveQuoteSchema } from "../schema";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Bỏ trống khi thêm câu mới. */
  quote?: QuoteRecord | null;
  onSaved?: (saved: QuoteRecord) => void;
  /** Nơi nhận tiêu điểm khi nút mở không còn trên trang. */
  fallbackFocus?: () => HTMLElement | null;
};

type Errors = { text?: string; source?: string };

function FieldHead({
  htmlFor,
  label,
  length,
  max,
}: {
  htmlFor: string;
  label: string;
  length: number;
  max: number;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      <span className="text-meta text-ink-secondary tabular-nums">
        {length}/{max}
      </span>
    </div>
  );
}

/** Sheet (hộp thoại từ 768px) thêm hoặc sửa một câu nói hay; có nút Lưu, đóng dở thì hỏi "Bỏ thay đổi?". */
export function QuoteSheet({
  open,
  onOpenChange,
  quote,
  onSaved,
  fallbackFocus,
}: Props) {
  const baseId = useId();
  const textId = `${baseId}-text`;
  const sourceId = `${baseId}-source`;
  const [text, setText] = useState(quote?.text ?? "");
  const [source, setSource] = useState(quote?.source ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  /** Giữ một id cho câu mới để bấm Lưu lại sau lỗi không tạo hai dòng. */
  const newIdRef = useRef<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const reset = () => {
    setText(quote?.text ?? "");
    setSource(quote?.source ?? "");
    setErrors({});
  };

  // Mỗi lần mở (hoặc đổi câu đang sửa) bắt đầu lại từ dữ liệu đã lưu.
  const openKey = open ? (quote?.id ?? "new") : null;
  const [seenKey, setSeenKey] = useState(openKey);
  if (openKey !== seenKey) {
    setSeenKey(openKey);
    if (openKey !== null) reset();
  }

  const dirty =
    text !== (quote?.text ?? "") || source !== (quote?.source ?? "");

  const discard = () => {
    newIdRef.current = null;
    reset();
  };

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (!quote) newIdRef.current ??= crypto.randomUUID();
    const input = { id: quote?.id ?? newIdRef.current, text, source };
    const parsed = saveQuoteSchema.safeParse(input);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] === "source" ? "source" : "text";
        next[field] ??= t(issue.message as ViKey);
      }
      setErrors(next);
      if (next.text) textRef.current?.focus();
      return;
    }
    setErrors({});
    startTransition(async () => {
      try {
        const res = await saveQuoteAction(input);
        if (!res.ok) {
          notifyError(res.error.message || t("notes.quotes.toasts.saveFailed"));
          return;
        }
        newIdRef.current = null;
        notifyInfo(
          t(
            quote ? "notes.quotes.toasts.updated" : "notes.quotes.toasts.added",
          ),
          { kind: quote ? "updated" : "added" },
        );
        onSaved?.(res.data);
        onOpenChange(false);
      } catch {
        notifyError(t("notes.quotes.toasts.saveFailed"));
      }
    });
  }

  return (
    <>
      <Sheet
        className="QuoteSheet"
        open={open}
        onOpenChange={onOpenChange}
        title={t(
          quote
            ? "notes.quotes.sheet.editTitle"
            : "notes.quotes.sheet.addTitle",
        )}
        dirty={dirty}
        onDiscard={discard}
        fallbackFocus={fallbackFocus}
        footer={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-[1_0_auto]"
              disabled={pending}
              onClick={() =>
                dirty ? setConfirming(true) : onOpenChange(false)
              }
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              form={`${baseId}-form`}
              requiresOnline
              disabled={pending}
              className="flex-[1_0_auto]"
            >
              {pending ? t("notes.quotes.sheet.saving") : t("common.save")}
            </Button>
          </div>
        }
      >
        <form
          id={`${baseId}-form`}
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-3 px-4 py-2"
        >
          <div className="flex flex-col gap-1.5">
            <FieldHead
              htmlFor={textId}
              label={t("notes.quotes.sheet.textLabel")}
              length={text.length}
              max={QUOTE_TEXT_MAX}
            />
            <Textarea
              ref={textRef}
              id={textId}
              data-autofocus
              rows={4}
              maxLength={QUOTE_TEXT_MAX}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (errors.text) setErrors((x) => ({ ...x, text: undefined }));
              }}
              placeholder={t("notes.quotes.sheet.textPlaceholder")}
              aria-invalid={Boolean(errors.text) || undefined}
              aria-describedby={errors.text ? `${textId}-error` : undefined}
              className="max-h-60"
            />
            {errors.text ? (
              <p
                id={`${textId}-error`}
                role="alert"
                className="text-meta text-danger"
              >
                {errors.text}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <FieldHead
              htmlFor={sourceId}
              label={t("notes.quotes.sheet.sourceLabel")}
              length={source.length}
              max={QUOTE_SOURCE_MAX}
            />
            <Input
              id={sourceId}
              maxLength={QUOTE_SOURCE_MAX}
              value={source}
              onChange={(e) => {
                setSource(e.target.value);
                if (errors.source) {
                  setErrors((x) => ({ ...x, source: undefined }));
                }
              }}
              placeholder={t("notes.quotes.sheet.sourcePlaceholder")}
              aria-invalid={Boolean(errors.source) || undefined}
              aria-describedby={errors.source ? `${sourceId}-error` : undefined}
            />
            {errors.source ? (
              <p
                id={`${sourceId}-error`}
                role="alert"
                className="text-meta text-danger"
              >
                {errors.source}
              </p>
            ) : null}
          </div>
        </form>
      </Sheet>
      <DiscardDialog
        open={confirming}
        onOpenChange={setConfirming}
        onDiscard={() => {
          discard();
          onOpenChange(false);
        }}
      />
    </>
  );
}
