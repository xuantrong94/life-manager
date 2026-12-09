"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getCommandServerSnapshot,
  getCommandSnapshot,
  openCommandSheet,
  sendCommand,
  setCommandText,
  subscribeCommand,
  undoCommandRow,
} from "@/features/assistant/components/command-store";
import { CommandSummary } from "@/features/assistant/components/CommandSummary";
import { SmartInput } from "@/features/assistant/components/SmartInput";
import { EventSheet } from "@/features/calendar/components/EventSheet";
import {
  readLastUsedWalletId,
  TransactionSheet,
} from "@/features/finance/components/TransactionSheet";
import { HabitPickerSheet } from "@/features/habits/components/HabitPickerSheet";
import { TodoSheet } from "@/features/todo/components/TodoSheet";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { QUICK_ADD_ITEMS, resolveQuickAddDate } from "@/lib/quick-add";
import { useRequireOnline } from "./OnlineProvider";
import { useQuickAddData } from "./QuickAddData";
import { Sheet } from "./Sheet";

function defaultDateAtClick(): string {
  const { pathname, search } = window.location;
  return resolveQuickAddDate(pathname, search, toLocalDate(new Date()));
}

/** Nút "+" đang hiện (nút nổi hoặc nút trên thanh) để nhận lại tiêu điểm. */
function visibleQuickAddButton(): HTMLElement | null {
  return (
    [...document.querySelectorAll<HTMLElement>("button.QuickAddButton")].find(
      (el) => el.getClientRects().length > 0,
    ) ?? null
  );
}

/**
 * Menu thêm nhanh "+" (UX-DR11, FR-40, FR-49): ô nhập thông minh ở trên cùng; Việc, Sự kiện, Giao dịch mở biểu mẫu tại chỗ;
 * Ghi nhận thói quen mở sheet chọn; Ghi chú chuyển sang trang soạn.
 */
export function QuickAddSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { status, wallets, categories, whenSettled } = useQuickAddData();
  const router = useRouter();
  const { blocked, guard } = useRequireOnline();
  // Đọc đường dẫn lúc bấm: sheet nằm trong layout, usePathname làm hỏng prerender của route động.
  const [todoOpen, setTodoOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [habitOpen, setHabitOpen] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [defaultDate, setDefaultDate] = useState("");
  // Nút "+" mở sheet từ bên ngoài: mỗi lần mở lại thì bỏ cờ chuyển trang của lần trước.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setNavigating(false);
  }
  const session = useSyncExternalStore(
    subscribeCommand,
    getCommandSnapshot,
    getCommandServerSnapshot,
  );
  const hasSummary = session.saved.length > 0 || session.skipped.length > 0;

  useEffect(() => {
    if (!open) return;
    return openCommandSheet();
  }, [open]);

  /** Từ tóm tắt sang khu vực của mục: đóng sheet và thay mục lịch sử của sheet bằng trang đích. */
  function openSaved(href: string) {
    setNavigating(true);
    onOpenChange(false);
    router.replace(href);
  }

  /** Biểu mẫu Giao dịch cần Ví và Danh mục: chưa có thì báo, có rồi tự mở nếu người dùng chưa làm việc khác. */
  function openTransaction() {
    if (status === "ready") {
      setTransactionOpen(true);
      return;
    }
    if (status === "error") {
      notifyError(t("quickAdd.dataFailed"));
      return;
    }
    const path = window.location.pathname;
    notifyInfo(t("quickAdd.dataLoading"));
    void whenSettled().then((result) => {
      if (result === "error") {
        notifyError(t("quickAdd.dataFailed"));
        return;
      }
      // Đã sang trang khác hoặc đang mở sheet khác thì không chen ngang.
      const busy = document.querySelector(
        '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]',
      );
      if (window.location.pathname === path && !busy) setTransactionOpen(true);
    });
  }

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        title={t("nav.quickAdd")}
        className="QuickAddSheet"
        suppressHistoryBack={navigating}
      >
        <SmartInput
          session={session}
          onTextChange={setCommandText}
          onSend={() =>
            void sendCommand({
              defaultDate: defaultDateAtClick(),
              lastWalletId: readLastUsedWalletId(),
            })
          }
        />
        {hasSummary ? (
          <CommandSummary
            saved={session.saved}
            skipped={session.skipped}
            onUndo={(row) => void undoCommandRow(row)}
            onOpen={openSaved}
          />
        ) : session.sending ? null : (
          <ul className="mx-4 my-2 overflow-hidden rounded-card border border-hairline">
            {QUICK_ADD_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.key}
                  className="border-t border-hairline first:border-t-0"
                >
                  <button
                    type="button"
                    // Giữ tiêu điểm đầu ở menu để điện thoại không bật bàn phím khi mở.
                    data-autofocus={item.key === "todo" || undefined}
                    aria-disabled={blocked || undefined}
                    onClick={guard(() => {
                      const isNote = item.key === "note";
                      setNavigating(isNote);
                      onOpenChange(false);
                      if (isNote) {
                        router.replace("/notes/new");
                        return;
                      }
                      if (item.key === "habit") {
                        setHabitOpen(true);
                        return;
                      }
                      setDefaultDate(defaultDateAtClick());
                      if (item.key === "todo") setTodoOpen(true);
                      if (item.key === "event") setEventOpen(true);
                      if (item.key === "transaction") openTransaction();
                    })}
                    className="flex min-h-control sm:min-h-14 w-full cursor-pointer items-center gap-3 sm:gap-3.5 px-4 text-left text-sm sm:text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-70"
                  >
                    <Icon
                      aria-hidden="true"
                      className="size-[18px] sm:size-[22px] text-ink-secondary"
                      strokeWidth={1.75}
                    />
                    <span className="flex-1">{t(item.label)}</span>
                    <ChevronRight
                      aria-hidden="true"
                      className="size-[18px] text-ink-secondary"
                      strokeWidth={1.75}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Sheet>
      <HabitPickerSheet
        open={habitOpen}
        onOpenChange={setHabitOpen}
        fallbackFocus={visibleQuickAddButton}
      />
      <TodoSheet
        open={todoOpen}
        onOpenChange={setTodoOpen}
        defaultDate={defaultDate}
      />
      <EventSheet
        open={eventOpen}
        onOpenChange={setEventOpen}
        defaultDate={defaultDate}
      />
      <TransactionSheet
        open={transactionOpen}
        onOpenChange={setTransactionOpen}
        defaultDate={defaultDate}
        wallets={wallets}
        categories={categories}
      />
    </>
  );
}
