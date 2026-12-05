"use client";

import {
  ArrowLeft,
  CloudCheck,
  CloudOff,
  LoaderCircle,
  Pin,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DiscardDialog } from "@/components/shared/DiscardDialog";
import { useOnline } from "@/components/shared/OnlineProvider";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FOCUS_RING_OFFSET, segmentStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyUndo } from "@/lib/notify";
import {
  deleteNoteAction,
  restoreNoteAction,
  saveNoteAction,
  setNotePinnedAction,
} from "../actions";
import {
  NOTE_AUTOSAVE_MS,
  NOTE_CONTENT_MAX,
  NOTE_TITLE_MAX,
} from "../constants";
import {
  decideNoteLeave,
  evaluateNoteDraft,
  noteCounterState,
  shouldWarnBeforeUnload,
  type NoteSaveState,
} from "../logic";
import { NotePreview } from "./NotePreview";
import { NoteRowMenu } from "./NoteRowMenu";
import { NoteTagEditor } from "./NoteTagEditor";

type InitialNote = {
  id: string;
  title: string;
  contentMd: string;
  pinned: boolean;
  tags: string[];
};

type Props = {
  initialNote: InitialNote | null;
  /** Thẻ đang dùng ở các ghi chú, để gợi ý. */
  tagSuggestions: readonly string[];
};

type DraftState = {
  title: string;
  contentMd: string;
  tags: string[];
  lastSaved: {
    title: string | null;
    contentMd: string | null;
    tags: string[];
  };
  isPersisted: boolean;
};

/** Đầu vào chung cho các hàm đánh giá bản nháp. */
const draftInput = (s: DraftState) => ({
  title: s.title,
  contentMd: s.contentMd,
  tags: s.tags,
  lastSavedTitle: s.lastSaved.title,
  lastSavedContentMd: s.lastSaved.contentMd,
  lastSavedTags: s.lastSaved.tags,
  isPersisted: s.isPersisted,
});

type PendingNav = { type: "back" } | { type: "href"; href: string };

/** Trình soạn ghi chú markdown: tự lưu 800ms, xem trước trực tiếp (tab < 1024px, 2 cột ≥ 1024px) và chặn rời khi chưa lưu. */
export function NoteEditor({ initialNote, tagSuggestions }: Props) {
  const router = useRouter();
  const online = useOnline();

  const [noteId] = useState<string>(
    () => initialNote?.id ?? crypto.randomUUID(),
  );
  const [isPersisted, setIsPersisted] = useState<boolean>(Boolean(initialNote));
  const [title, setTitle] = useState<string>(initialNote?.title ?? "");
  const [contentMd, setContentMd] = useState<string>(
    initialNote?.contentMd ?? "",
  );
  const [tags, setTags] = useState<string[]>(initialNote?.tags ?? []);
  const [pinned, setPinned] = useState<boolean>(initialNote?.pinned ?? false);
  const [lastSaved, setLastSaved] = useState<DraftState["lastSaved"]>({
    title: initialNote?.title ?? null,
    contentMd: initialNote?.contentMd ?? null,
    tags: initialNote?.tags ?? [],
  });
  const [saveStatus, setSaveStatus] = useState<NoteSaveState>(
    initialNote ? "saved" : "idle",
  );
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [discardOpen, setDiscardOpen] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef<Promise<boolean> | null>(null);
  const queuedRef = useRef(false);
  const leavingRef = useRef(false);
  const pendingNavRef = useRef<PendingNav | null>(null);
  const guardPushedRef = useRef(false);
  const suppressPopRef = useRef(false);

  // Ref luôn giữ bản mới nhất cho timer, online listener và navigation guards.
  const stateRef = useRef({
    title,
    contentMd,
    tags,
    pinned,
    lastSaved,
    isPersisted,
    saveStatus,
    online,
  });
  useEffect(() => {
    stateRef.current = {
      title,
      contentMd,
      tags,
      pinned,
      lastSaved,
      isPersisted,
      saveStatus,
      online,
    };
  });

  // Tự lấy tiêu điểm ô tiêu đề khi tạo ghi chú mới (/notes/new).
  useEffect(() => {
    if (!initialNote) {
      const id = requestAnimationFrame(() => {
        titleInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
  }, [initialNote]);

  /** Gửi trạng thái ghim của ghi chú đã lưu; lỗi thì trả lại như cũ. */
  const applyPin = useCallback(
    async (next: boolean) => {
      const revert = (message: string) => {
        setPinned(!next);
        stateRef.current = { ...stateRef.current, pinned: !next };
        notifyError(message);
      };
      try {
        const res = await setNotePinnedAction({ id: noteId, pinned: next });
        if (!res.ok) {
          revert(res.error.message || t("notes.toasts.pinFailed"));
        }
      } catch {
        revert(t("notes.toasts.pinFailed"));
      }
    },
    [noteId],
  );

  function togglePin() {
    const next = !stateRef.current.pinned;
    setPinned(next);
    stateRef.current = { ...stateRef.current, pinned: next };
    // Chưa lưu: giữ ở trình soạn, gửi cùng lần tự lưu đầu.
    if (stateRef.current.isPersisted) void applyPin(next);
  }

  const flushSave = useCallback(async (): Promise<boolean> => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const current = stateRef.current;
    const draft = evaluateNoteDraft(draftInput(current));

    if (!draft.hasTitle) {
      setSaveStatus(
        !draft.isEmpty || current.isPersisted ? "missing-title" : "idle",
      );
      return false;
    }

    if (!draft.isDirty && current.isPersisted) {
      setSaveStatus("saved");
      return true;
    }

    if (!current.online) {
      setSaveStatus("offline");
      return false;
    }

    // Nếu đang có yêu cầu lưu đang chạy, xếp hàng gửi bản mới nhất sau khi xong.
    if (inFlightRef.current) {
      queuedRef.current = true;
      return inFlightRef.current;
    }

    const run = (async () => {
      let lastOk = true;
      while (true) {
        queuedRef.current = false;
        const snap = stateRef.current;
        const snapDraft = evaluateNoteDraft(draftInput(snap));

        if (!snapDraft.hasTitle) {
          setSaveStatus(
            !snapDraft.isEmpty || snap.isPersisted ? "missing-title" : "idle",
          );
          lastOk = false;
          break;
        }
        if (!snapDraft.isDirty && snap.isPersisted) {
          setSaveStatus("saved");
          lastOk = true;
          break;
        }
        if (!snap.online) {
          setSaveStatus("offline");
          lastOk = false;
          break;
        }

        setSaveStatus("saving");
        try {
          const res = await saveNoteAction({
            id: noteId,
            title: snapDraft.trimmedTitle,
            contentMd: snap.contentMd,
            tags: snap.tags,
            // Ghim chỉ gửi khi tạo; ghi chú đã có đổi ghim bằng thao tác riêng.
            ...(snap.isPersisted ? {} : { pinned: snap.pinned }),
          });
          if (!res.ok) {
            setSaveStatus(stateRef.current.online ? "error" : "offline");
            lastOk = false;
            break;
          }

          const saved = {
            title: res.data.title,
            contentMd: res.data.contentMd,
            tags: res.data.tags,
          };
          setLastSaved(saved);
          setIsPersisted(true);
          stateRef.current = {
            ...stateRef.current,
            lastSaved: saved,
            isPersisted: true,
          };

          // Người dùng đổi ghim trong lúc lần tạo đang gửi đi.
          const wantedPin = stateRef.current.pinned;
          if (!snap.isPersisted && wantedPin !== res.data.pinned) {
            void applyPin(wantedPin);
          }

          // Đổi URL từ /notes/new sang /notes/[id] bằng replaceState để không dựng lại trình soạn.
          if (
            typeof window !== "undefined" &&
            window.location.pathname === "/notes/new"
          ) {
            window.history.replaceState(
              window.history.state,
              "",
              `/notes/${noteId}`,
            );
          }

          // Kiểm tra xem người dùng có gõ thêm trong lúc đang lưu không.
          const after = stateRef.current;
          const stillDirty = evaluateNoteDraft(draftInput(after)).isDirty;
          if (!stillDirty && !queuedRef.current) {
            setSaveStatus("saved");
            lastOk = true;
            break;
          }
        } catch {
          setSaveStatus(stateRef.current.online ? "error" : "offline");
          lastOk = false;
          break;
        }
      }
      return lastOk;
    })();

    inFlightRef.current = run;
    try {
      return await run;
    } finally {
      inFlightRef.current = null;
    }
  }, [noteId, applyPin]);

  const scheduleAutosave = useCallback(
    (nextTitle: string, nextContent: string, nextTags: string[]) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const current = stateRef.current;
      const draft = evaluateNoteDraft(
        draftInput({
          ...current,
          title: nextTitle,
          contentMd: nextContent,
          tags: nextTags,
        }),
      );

      if (draft.isEmpty && !current.isPersisted) {
        setSaveStatus("idle");
        return;
      }
      if (!draft.hasTitle) {
        setSaveStatus("missing-title");
        return;
      }
      if (!current.online) {
        setSaveStatus("offline");
        return;
      }
      if (!draft.isDirty && current.isPersisted) {
        setSaveStatus("saved");
        return;
      }

      timerRef.current = setTimeout(() => {
        void flushSave();
      }, NOTE_AUTOSAVE_MS);
    },
    [flushSave],
  );

  // Hủy timer khi unmount.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Tự lưu lại khi có mạng trở lại.
  useEffect(() => {
    if (!online) {
      const s = stateRef.current;
      const draft = evaluateNoteDraft(draftInput(s));
      if (draft.isDirty && draft.hasTitle) {
        setSaveStatus("offline");
      }
      return;
    }

    const s = stateRef.current;
    const draft = evaluateNoteDraft(draftInput(s));
    if (
      draft.canSave &&
      (s.saveStatus === "offline" || s.saveStatus === "error")
    ) {
      void flushSave();
    }
  }, [online, flushSave]);

  const performNavigation = useCallback(
    (nav: PendingNav) => {
      leavingRef.current = true;
      if (nav.type === "href") {
        router.push(nav.href);
        return;
      }
      if (guardPushedRef.current) {
        guardPushedRef.current = false;
        suppressPopRef.current = true;
        if (typeof window !== "undefined" && window.history.length > 2) {
          window.history.go(-2);
        } else {
          router.push("/notes");
        }
        return;
      }
      if (typeof window !== "undefined" && window.history.length > 1) {
        router.back();
      } else {
        router.push("/notes");
      }
    },
    [router],
  );

  const attemptLeave = useCallback(
    async (nav: PendingNav) => {
      const s = stateRef.current;
      const decision = decideNoteLeave({
        ...draftInput(s),
        saveStatus: s.saveStatus,
        online: s.online,
      });

      if (decision === "leave") {
        performNavigation(nav);
        return;
      }

      if (decision === "flush-and-leave") {
        const savedOk = await flushSave();
        if (savedOk) {
          performNavigation(nav);
          return;
        }
      }

      pendingNavRef.current = nav;
      setDiscardOpen(true);
    },
    [flushSave, performNavigation],
  );

  const shouldWarn = shouldWarnBeforeUnload({
    ...draftInput({ title, contentMd, tags, lastSaved, isPersisted }),
    saveStatus,
    online,
  });

  // 1. Cảnh báo khi đóng tab / tải lại trang (beforeunload).
  useEffect(() => {
    if (!shouldWarn) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (leavingRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [shouldWarn]);

  // 2. Chặn liên kết nội bộ trên thanh bên / thanh trên khi còn thay đổi.
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (leavingRef.current) return;
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const hrefAttr = anchor.getAttribute("href");
      if (!hrefAttr || hrefAttr.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      const s = stateRef.current;
      const decision = decideNoteLeave({
        ...draftInput(s),
        saveStatus: s.saveStatus,
        online: s.online,
      });

      if (decision === "leave") return;

      e.preventDefault();
      e.stopPropagation();
      void attemptLeave({
        type: "href",
        href: `${url.pathname}${url.search}${url.hash}`,
      });
    };

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [attemptLeave]);

  // 3. Chặn nút Back của trình duyệt (popstate) khi còn thay đổi chưa lưu; dọn guard khi đã lưu sạch.
  useEffect(() => {
    if (shouldWarn && !guardPushedRef.current) {
      window.history.pushState(
        { ...window.history.state, noteGuard: true },
        "",
      );
      guardPushedRef.current = true;
    } else if (!shouldWarn && guardPushedRef.current && !leavingRef.current) {
      guardPushedRef.current = false;
      suppressPopRef.current = true;
      window.history.back();
    }

    const onPopState = () => {
      if (suppressPopRef.current) {
        suppressPopRef.current = false;
        if (
          stateRef.current.isPersisted &&
          window.location.pathname === "/notes/new"
        ) {
          window.history.replaceState(
            window.history.state,
            "",
            `/notes/${noteId}`,
          );
        }
        return;
      }
      if (leavingRef.current) return;

      const s = stateRef.current;
      const decision = decideNoteLeave({
        ...draftInput(s),
        saveStatus: s.saveStatus,
        online: s.online,
      });

      if (decision === "leave") {
        guardPushedRef.current = false;
        return;
      }

      // Giữ lại trang hiện tại rồi hỏi hoặc lưu nốt.
      window.history.pushState(
        { ...window.history.state, noteGuard: true },
        "",
      );
      guardPushedRef.current = true;
      void attemptLeave({ type: "back" });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [shouldWarn, attemptLeave, noteId]);

  async function handleDelete() {
    if (!isPersisted) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    const res = await deleteNoteAction(noteId);
    if (!res.ok) {
      notifyError(res.error.message || t("notes.toasts.deleteFailed"));
      return;
    }

    leavingRef.current = true;
    notifyUndo(t("notes.toasts.deleted"), async () => {
      const restored = await restoreNoteAction(noteId);
      if (!restored.ok) {
        notifyError(restored.error.message || t("notes.toasts.restoreFailed"));
        return;
      }
      router.refresh();
    });
    router.push("/notes");
  }

  const titleCountState = noteCounterState(title.length, NOTE_TITLE_MAX);
  const contentCountState = noteCounterState(
    contentMd.length,
    NOTE_CONTENT_MAX,
  );
  const showMissingTitleHint = saveStatus === "missing-title";
  const showErrorBar = saveStatus === "error" || saveStatus === "offline";

  const statusBadge = (() => {
    if (saveStatus === "saving") {
      return (
        <div
          role="status"
          aria-live="polite"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-surface-subtle px-3 text-sm font-medium text-ink-secondary"
        >
          <LoaderCircle
            aria-hidden="true"
            className="size-4 animate-spin motion-reduce:animate-none"
            strokeWidth={1.75}
          />
          <span>{t("notes.editor.statusSaving")}</span>
        </div>
      );
    }

    if (saveStatus === "saved") {
      return (
        <div
          role="status"
          aria-live="polite"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-card-green px-3 text-sm font-medium text-ink-green"
        >
          <CloudCheck
            aria-hidden="true"
            className="size-4"
            strokeWidth={1.75}
          />
          <span>{t("notes.editor.statusSaved")}</span>
        </div>
      );
    }

    if (saveStatus === "error" || saveStatus === "offline") {
      return (
        <div role="status" aria-live="polite">
          <button
            type="button"
            onClick={() => void flushSave()}
            className={cn(
              "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-pill bg-card-pink px-3 text-sm font-medium text-danger transition-opacity hover:opacity-85",
              FOCUS_RING_OFFSET,
            )}
          >
            <CloudOff
              aria-hidden="true"
              className="size-4"
              strokeWidth={1.75}
            />
            <span>{t("notes.editor.statusRetryInline")}</span>
          </button>
        </div>
      );
    }

    if (saveStatus === "missing-title") {
      return (
        <div
          role="status"
          aria-live="polite"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-card-pink px-3 text-sm font-medium text-danger"
        >
          <CloudOff aria-hidden="true" className="size-4" strokeWidth={1.75} />
          <span>{t("notes.editor.statusUnsaved")}</span>
        </div>
      );
    }

    return <div role="status" aria-live="polite" className="sr-only" />;
  })();

  const writePane = (
    <div className="flex flex-1 flex-col gap-2">
      <div className="hidden items-center justify-between lg:flex">
        <span className="text-sm font-semibold text-ink-secondary">
          {t("notes.editor.writeColumn")}
        </span>
        <span
          className={cn(
            "font-mono text-meta tabular-nums",
            contentCountState === "limit"
              ? "font-semibold text-danger"
              : contentCountState === "near"
                ? "text-ink-orange"
                : "text-ink-secondary",
          )}
        >
          {contentMd.length.toLocaleString("vi-VN")}/
          {NOTE_CONTENT_MAX.toLocaleString("vi-VN")}
        </span>
      </div>

      <label htmlFor="note-body" className="sr-only">
        {t("notes.editor.bodyLabel")}
      </label>
      <textarea
        id="note-body"
        rows={14}
        maxLength={NOTE_CONTENT_MAX}
        value={contentMd}
        placeholder={t("notes.editor.bodyPlaceholder")}
        onFocus={(e) => {
          lastFocusedRef.current = e.currentTarget;
        }}
        onChange={(e) => {
          const next = e.target.value;
          setContentMd(next);
          scheduleAutosave(title, next, tags);
        }}
        className={cn(
          "min-h-[300px] w-full flex-1 resize-y rounded-card border border-field bg-surface-base p-4 text-base leading-relaxed text-ink-primary placeholder:text-ink-secondary lg:min-h-[440px]",
          FOCUS_RING_OFFSET,
        )}
      />

      <div className="flex items-center justify-between gap-2 lg:hidden">
        <span className="text-meta text-ink-secondary">
          {t("notes.editor.bodyHint")}
        </span>
        <span
          className={cn(
            "shrink-0 font-mono text-meta tabular-nums",
            contentCountState === "limit"
              ? "font-semibold text-danger"
              : contentCountState === "near"
                ? "text-ink-orange"
                : "text-ink-secondary",
          )}
        >
          {contentMd.length.toLocaleString("vi-VN")}/
          {NOTE_CONTENT_MAX.toLocaleString("vi-VN")}
        </span>
      </div>
    </div>
  );

  const previewPane = (
    <div className="flex flex-1 flex-col gap-2">
      <span className="hidden text-sm font-semibold text-ink-secondary lg:block">
        {t("notes.editor.previewColumn")}
      </span>
      <div className="flex min-h-[300px] flex-1 flex-col rounded-card border border-hairline bg-surface-base p-4 md:p-5 lg:min-h-[440px]">
        <NotePreview contentMd={contentMd} />
      </div>
    </div>
  );

  return (
    <div className="NoteEditor -mx-4 -mt-5 flex min-h-[calc(100dvh-2rem)] flex-col md:mx-0 md:mt-0 md:min-h-0">
      {/* Thanh đầu trình soạn: dính mép trên trên điện thoại, đầy đủ trên desktop */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-surface-base px-3 py-2 md:-mx-6 md:px-6 md:py-3 lg:-mx-8 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={() => void attemptLeave({ type: "back" })}
            className={cn(
              "inline-flex min-h-control shrink-0 cursor-pointer items-center gap-1.5 rounded-control px-2 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-subtle sm:text-[0.9375rem]",
              FOCUS_RING_OFFSET,
            )}
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-5"
              strokeWidth={1.75}
            />
            <span className="md:hidden">{t("notes.editor.back")}</span>
            <span className="hidden whitespace-nowrap md:inline">
              {t("notes.editor.backToNotes")}
            </span>
          </button>

          <span className="hidden truncate text-title text-ink-primary md:inline">
            {t("notes.editor.headerTitle")}
          </span>
        </div>

        <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-1.5 md:gap-2">
          {pinned ? (
            <span className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-card-pink px-2 text-sm font-medium text-ink-pink sm:px-3">
              <Pin aria-hidden="true" className="size-4" strokeWidth={1.75} />
              <span className="sr-only sm:not-sr-only">
                {t("notes.pinnedBadge")}
              </span>
            </span>
          ) : null}
          {statusBadge}
          <div className="md:hidden">
            <ThemeToggle variant="icon" />
          </div>
          <NoteRowMenu
            pinned={pinned}
            onTogglePin={togglePin}
            onDelete={isPersisted ? () => void handleDelete() : undefined}
          />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col gap-4 px-4 pt-4 pb-8 md:px-0 md:pt-5">
        {showErrorBar ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger/30 bg-card-pink px-4 py-3 text-ink-primary"
          >
            <span className="text-sm font-medium text-danger sm:text-base">
              {saveStatus === "offline"
                ? t("notes.editor.offlineBanner")
                : t("notes.editor.errorBanner")}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={() => void flushSave()}
              className="min-h-control bg-surface-base"
            >
              {t("notes.retry")}
            </Button>
          </div>
        ) : null}

        {/* Ô tiêu đề (bắt buộc) */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="note-title" className="sr-only">
            {t("notes.editor.titleLabel")}
          </label>
          <input
            ref={titleInputRef}
            id="note-title"
            type="text"
            maxLength={NOTE_TITLE_MAX}
            value={title}
            placeholder={t("notes.editor.titlePlaceholder")}
            aria-invalid={showMissingTitleHint || undefined}
            aria-describedby={
              showMissingTitleHint ? "note-title-hint" : undefined
            }
            onFocus={(e) => {
              lastFocusedRef.current = e.currentTarget;
            }}
            onChange={(e) => {
              const next = e.target.value;
              setTitle(next);
              scheduleAutosave(next, contentMd, tags);
            }}
            className={cn(
              "min-h-12 w-full rounded-control border bg-surface-base px-4 text-title text-ink-primary placeholder:text-ink-secondary md:min-h-[52px] md:text-xl",
              showMissingTitleHint ? "border-danger" : "border-field",
              FOCUS_RING_OFFSET,
            )}
          />
          <div className="flex min-h-5 items-center justify-between gap-2">
            {showMissingTitleHint ? (
              <p
                id="note-title-hint"
                className="text-sm font-medium text-danger"
              >
                {t("notes.editor.titleHint")}
              </p>
            ) : (
              <span />
            )}
            <span
              className={cn(
                "ml-auto font-mono text-meta tabular-nums",
                titleCountState === "limit"
                  ? "font-semibold text-danger"
                  : titleCountState === "near"
                    ? "text-ink-orange"
                    : "text-ink-secondary",
              )}
            >
              {title.length}/{NOTE_TITLE_MAX}
            </span>
          </div>
        </div>

        <NoteTagEditor
          tags={tags}
          suggestions={tagSuggestions}
          onChange={(next) => {
            setTags(next);
            stateRef.current = { ...stateRef.current, tags: next };
            scheduleAutosave(title, contentMd, next);
          }}
        />

        {/* Dưới 1024px: thanh tab Soạn / Xem trước */}
        <div className="lg:hidden">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as "write" | "preview")}
          >
            <TabsList
              aria-label={t("notes.editor.modeLabel")}
              className="grid w-full grid-cols-2"
            >
              <TabsTrigger
                value="write"
                className={segmentStateClass(activeTab === "write")}
              >
                {t("notes.editor.tabWrite")}
              </TabsTrigger>
              <TabsTrigger
                value="preview"
                className={segmentStateClass(activeTab === "preview")}
              >
                {t("notes.editor.tabPreview")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Một cặp khung duy nhất: < 1024px ẩn/hiện theo tab, ≥ 1024px hiện 2 cột cạnh nhau */}
        <div className="grid flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
          <div
            className={cn(
              "min-w-0 flex-1 flex-col",
              activeTab === "write" ? "flex" : "hidden lg:flex",
            )}
          >
            {writePane}
          </div>
          <div
            className={cn(
              "min-w-0 flex-1 flex-col",
              activeTab === "preview" ? "flex" : "hidden lg:flex",
            )}
          >
            {previewPane}
          </div>
        </div>
      </div>

      <DiscardDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        description={t("notes.editor.discardBody")}
        returnFocusTo={() => lastFocusedRef.current ?? titleInputRef.current}
        onDiscard={() => {
          const pending = pendingNavRef.current;
          pendingNavRef.current = null;
          performNavigation(pending ?? { type: "back" });
        }}
      />
    </div>
  );
}
