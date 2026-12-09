"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { DiscardDialog } from "./DiscardDialog";
import { FeedbackSlot } from "./FeedbackSlot";

function useDesktop(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(min-width: 768px)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 768px)").matches,
    () => false,
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Tên component dùng Sheet, gắn vào phần tử gốc để nhận diện (AD-10). */
  className?: string;
  description?: string;
  children: ReactNode;
  /** Vùng nút dính đáy (ví dụ Hủy, Lưu); có đệm safe-area. */
  footer?: ReactNode;
  /** Đã nhập dở: mọi cách đóng (Esc, vuốt, Hủy, Back, chạm nền) sẽ hỏi "Bỏ thay đổi?". */
  dirty?: boolean;
  /** Chạy khi người dùng chọn "Bỏ". */
  onDiscard?: () => void;
  /** Nơi nhận tiêu điểm khi nút mở không còn trên trang (ví dụ mục menu đã đóng). */
  fallbackFocus?: () => HTMLElement | null;
  /** Bỏ qua history.back() khi đóng để điều hướng thay thế mục lịch sử của sheet. */
  suppressHistoryBack?: boolean;
};

let activeSheetCount = 0;
let sheetHistoryPushed = false;
/** Sự kiện popstate do chính Sheet tạo ra khi tự lùi lịch sử. */
const ownPopEvents = new WeakSet<Event>();

/**
 * Lùi mục lịch sử của sheet vừa đóng và đánh dấu đúng sự kiện sinh ra, để sheet mở ngay sau đó bỏ qua nó.
 * Pha capture chạy trước trình nghe của sheet; đánh dấu theo sự kiện nên không còn gì sót lại cho lần Back sau.
 */
function popSheetEntry() {
  window.addEventListener("popstate", (e) => ownPopEvents.add(e), {
    capture: true,
    once: true,
  });
  window.history.back();
}

/**
 * Bottom sheet (dưới 768px) / hộp thoại giữa màn hình (từ 768px) cho thêm/sửa nhanh (UX-DR3).
 * Tiêu điểm vào ô đầu và giữ trong sheet, Esc đóng, trả tiêu điểm về nút mở, vuốt xuống hoặc nút Hủy đóng,
 * nút Back của trình duyệt đóng sheet thay vì rời trang, cao tối đa 90dvh, nội dung cuộn bên trong.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  className,
  description,
  children,
  footer,
  dirty = false,
  onDiscard,
  fallbackFocus,
  suppressHistoryBack = false,
}: Props) {
  const desktop = useDesktop();
  const [confirming, setConfirming] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const beforeConfirmRef = useRef<HTMLElement | null>(null);
  const suppressBackRef = useRef(suppressHistoryBack);
  useLayoutEffect(() => {
    suppressBackRef.current = suppressHistoryBack;
  }, [suppressHistoryBack]);
  const requestClose = () =>
    dirty ? setConfirming(true) : onOpenChange(false);
  // Giữ bản mới nhất cho trình nghe popstate mà không đăng ký lại mỗi lần render.
  const closeRef = useRef(requestClose);
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    closeRef.current = requestClose;
    dirtyRef.current = dirty;
  });

  // Nút Back của trình duyệt đóng sheet: đẩy một mục lịch sử khi mở sheet đầu tiên;
  // nếu một sheet khác mở ngay trong cùng tick khi sheet trước đóng thì tái sử dụng entry đó.
  useEffect(() => {
    if (!open) return;
    activeSheetCount += 1;
    if (!sheetHistoryPushed) {
      window.history.pushState({ ...window.history.state, sheet: true }, "");
      sheetHistoryPushed = true;
    }
    const onPop = (e: PopStateEvent) => {
      if (ownPopEvents.has(e)) return;
      sheetHistoryPushed = false;
      closeRef.current();
      if (dirtyRef.current) {
        window.history.pushState({ ...window.history.state, sheet: true }, "");
        sheetHistoryPushed = true;
      }
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      activeSheetCount = Math.max(0, activeSheetCount - 1);
      setTimeout(() => {
        if (activeSheetCount === 0 && sheetHistoryPushed) {
          sheetHistoryPushed = false;
          if (!suppressBackRef.current && window.history.state?.sheet) {
            popSheetEntry();
          }
        }
      }, 0);
    };
  }, [open]);

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}
        handleOnly={desktop}
      >
        <DrawerContent
          className={cn("Sheet", className)}
          aria-modal="true"
          onOpenAutoFocus={(e) => {
            // Ghi nút đang giữ tiêu điểm để trả lại khi đóng.
            openerRef.current = document.activeElement as HTMLElement | null;
            // Ô được đánh dấu thắng thứ tự trên trang (ví dụ khi có thanh tab đứng trước).
            const first =
              bodyRef.current?.querySelector<HTMLElement>("[data-autofocus]") ??
              bodyRef.current?.querySelector<HTMLElement>(
                "input,textarea,select,button,a[href]",
              );
            if (first) {
              e.preventDefault();
              first.focus();
            }
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (suppressBackRef.current) return;
            const opener = openerRef.current;
            const gone = !opener?.isConnected || opener === document.body;
            const target = gone ? (fallbackFocus?.() ?? opener) : opener;
            target?.focus();
          }}
        >
          <div className="flex items-center justify-between gap-2 px-4 pt-1 md:pt-4">
            <DrawerTitle>{title}</DrawerTitle>
            <button
              type="button"
              aria-label={t("common.close")}
              onClick={requestClose}
              className="-mr-2 flex size-control cursor-pointer items-center justify-center rounded-full text-ink-secondary outline-none hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X aria-hidden="true" className="size-[18px] sm:size-5" strokeWidth={1.75} />
            </button>
          </div>
          {description ? (
            <DrawerDescription className="px-4 text-[0.9375rem] text-ink-secondary">
              {description}
            </DrawerDescription>
          ) : (
            <DrawerDescription className="sr-only">{title}</DrawerDescription>
          )}
          <div
            ref={bodyRef}
            onFocus={(e) => {
              // Nhớ ô đang nhập để trả tiêu điểm khi đóng hộp hỏi lại.
              beforeConfirmRef.current = e.target as HTMLElement;
            }}
            className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${
              footer ? "" : "pb-[calc(1rem+env(safe-area-inset-bottom))]"
            }`}
          >
            {children}
          </div>
          {/* Phản hồi thao tác trong Sheet đang mở (ưu tiên hơn khe của trang); đóng Sheet thì trang hiện tiếp. */}
          {open ? (
            <FeedbackSlot priority="sheet" className="px-4 pt-2" />
          ) : null}
          {footer ? (
            <div className="border-t border-hairline bg-surface-base px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              {footer}
            </div>
          ) : null}
        </DrawerContent>
      </Drawer>
      <DiscardDialog
        open={confirming}
        onOpenChange={setConfirming}
        returnFocusTo={() => beforeConfirmRef.current}
        onDiscard={() => {
          onDiscard?.();
          onOpenChange(false);
        }}
      />
    </>
  );
}
