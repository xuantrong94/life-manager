"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { InlineFeedback } from "@/components/shared/motion-icons";
import { cn } from "@/lib/cn";
import {
  allocateFeedbackSlotId,
  claimAnnouncement,
  getFeedbackElapsed,
  getFeedbackServerSnapshot,
  getFeedbackSnapshot,
  pauseFeedback,
  registerFeedbackSlot,
  resumeFeedback,
  subscribeFeedback,
} from "@/lib/feedback-store";

/** Ưu tiên khe: Sheet đang mở > khe dưới tiêu đề trang > khe dự phòng của khung. */
export const FEEDBACK_SLOT_PRIORITY = { shell: 0, page: 1, sheet: 2 } as const;

type Props = {
  priority?: keyof typeof FEEDBACK_SLOT_PRIORITY;
  /**
   * Giữ chỗ 36px kể cả khi trống (khe dưới tiêu đề trang) để bố cục không nhảy.
   * Khe trong Sheet và khe dự phòng chỉ chiếm chỗ khi đang hiện.
   */
  reserve?: boolean;
  className?: string;
};

/**
 * Khe hiện phản hồi thao tác (thay toast). Chỉ khe có ưu tiên cao nhất đang mount hiển thị;
 * phản hồi giữ nguyên khi khe đổi (Sheet đóng thì trang đích hiện tiếp, vòng đếm ngược nối tiếp).
 * Vùng live cố định đọc mỗi phản hồi một lần (lỗi dùng alert). Khe đã cuộn khuất thì phản hồi
 * nổi lên trên tab bar để vẫn thấy và bấm được Hoàn tác.
 */
export function FeedbackSlot({
  priority = "page",
  reserve = priority === "page",
  className,
}: Props) {
  const [slotId] = useState(allocateFeedbackSlotId);
  useEffect(
    () => registerFeedbackSlot(slotId, FEEDBACK_SLOT_PRIORITY[priority]),
    [slotId, priority],
  );

  const { item, phase, paused, slot } = useSyncExternalStore(
    subscribeFeedback,
    getFeedbackSnapshot,
    getFeedbackServerSnapshot,
  );
  const visible = item !== null && slot === slotId;

  // Nội dung đọc cho trình đọc màn hình: chỉ lần đầu mỗi phản hồi, ở khe đang hiện.
  const [spoken, setSpoken] = useState<{
    id: number;
    text: string;
    urgent: boolean;
  } | null>(null);
  // Thời gian đã trôi khi phản hồi xuất hiện ở khe này (vòng đếm ngược nối tiếp).
  const [elapsed, setElapsed] = useState(0);
  const [shownId, setShownId] = useState<number | null>(null);
  if (visible && item.id !== shownId) {
    setShownId(item.id);
    setElapsed(getFeedbackElapsed());
    if (claimAnnouncement(item.id)) {
      setSpoken({
        id: item.id,
        text: item.message,
        urgent: item.kind === "error" || item.kind === "offline",
      });
    }
  }

  // Khe đã cuộn khuất khỏi màn hình thì cho phản hồi nổi lên.
  const boxRef = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setOffscreen(!entry.isIntersecting),
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className={cn(
        "FeedbackSlot flex min-w-0 items-center",
        reserve && "min-h-9",
        // Khe không giữ chỗ chỉ nhận khoảng cách khi đang hiện.
        (reserve || visible) && className,
      )}
    >
      <span role="status" className="sr-only">
        {spoken && !spoken.urgent ? spoken.text : ""}
      </span>
      <span role="alert" className="sr-only">
        {spoken && spoken.urgent ? spoken.text : ""}
      </span>
      {visible ? (
        <InlineFeedback
          key={item.id}
          live={false}
          kind={item.kind}
          message={item.message}
          phase={phase}
          action={item.action}
          countdown={item.countdown ? item.duration : undefined}
          elapsed={elapsed}
          paused={paused}
          onPause={pauseFeedback}
          onResume={resumeFeedback}
          className={offscreen ? "lm-feedback-float" : undefined}
        />
      ) : null}
    </div>
  );
}
