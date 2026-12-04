"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EventSheet } from "@/features/calendar/components/EventSheet";
import { parseCalendarDate } from "@/features/calendar/schema";
import { TransactionSheet } from "@/features/finance/components/TransactionSheet";
import type { CategoryRecord, WalletRecord } from "@/features/finance/logic";
import { TodoSheet } from "@/features/todo/components/TodoSheet";
import { parseTodoView } from "@/features/todo/schema";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyInfo } from "@/lib/notify";
import { QUICK_ADD_ITEMS } from "@/lib/quick-add";
import { useRequireOnline } from "./OnlineProvider";
import { Sheet } from "./Sheet";

function resolveTodoDefaultDate(pathname: string): string {
  const today = toLocalDate(new Date());
  if (typeof window === "undefined") {
    return today;
  }
  if (pathname === "/todo") {
    const view = parseTodoView(
      new URLSearchParams(window.location.search),
      today,
    );
    return view.filter ? today : view.date;
  }
  if (pathname === "/calendar") {
    return parseCalendarDate(
      new URLSearchParams(window.location.search),
      today,
    );
  }
  return today;
}

function resolveEventDefaultDate(pathname: string): string {
  const today = toLocalDate(new Date());
  if (typeof window === "undefined") {
    return today;
  }
  if (pathname === "/calendar") {
    return parseCalendarDate(
      new URLSearchParams(window.location.search),
      today,
    );
  }
  if (pathname === "/todo") {
    const view = parseTodoView(
      new URLSearchParams(window.location.search),
      today,
    );
    return view.filter ? today : view.date;
  }
  return today;
}

/**
 * Menu thêm nhanh "+" (UX-DR11, Story 2.1 + 2.5 + 3.2): 5 lựa chọn.
 * - Mục "Việc" (`todo`) mở `TodoSheet`
 * - Mục "Sự kiện" (`event`) mở `EventSheet`
 * - Mục "Giao dịch" (`transaction`) mở `TransactionSheet` (bàn phím số tự focus, ≤ 3 thao tác)
 * Các mục còn lại thuộc các story sau nên hiện toast "đang được chuẩn bị".
 */
export function QuickAddSheet({
  open,
  onOpenChange,
  wallets = [],
  categories = [],
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wallets?: readonly WalletRecord[];
  categories?: readonly CategoryRecord[];
}) {
  const router = useRouter();
  const { blocked, guard } = useRequireOnline();
  // Đọc đường dẫn lúc bấm: sheet nằm trong layout, usePathname làm hỏng prerender của route động.
  const [todoOpen, setTodoOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [defaultDate, setDefaultDate] = useState("");

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(next) => {
          if (next) setNavigating(false);
          onOpenChange(next);
        }}
        title={t("nav.quickAdd")}
        className="QuickAddSheet"
        suppressHistoryBack={navigating}
      >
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
                  aria-disabled={blocked || undefined}
                  onClick={guard(() => {
                    const isNote = item.key === "note";
                    setNavigating(isNote);
                    onOpenChange(false);
                    if (isNote) {
                      router.replace("/notes/new");
                      return;
                    }
                    if (item.key === "todo") {
                      setDefaultDate(
                        resolveTodoDefaultDate(window.location.pathname),
                      );
                      setTodoOpen(true);
                      return;
                    }
                    if (item.key === "event") {
                      setDefaultDate(
                        resolveEventDefaultDate(window.location.pathname),
                      );
                      setEventOpen(true);
                      return;
                    }
                    if (item.key === "transaction") {
                      setDefaultDate(
                        resolveTodoDefaultDate(window.location.pathname),
                      );
                      setTransactionOpen(true);
                      return;
                    }
                    notifyInfo(t("common.comingSoonToast"));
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
      </Sheet>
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
