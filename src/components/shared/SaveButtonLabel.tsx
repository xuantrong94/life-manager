"use client";

import { useState, useSyncExternalStore } from "react";
import { FeedbackLabel } from "@/components/shared/motion-icons";
import {
  getFeedbackServerSnapshot,
  getFeedbackSnapshot,
  latestFeedbackId,
  saveLabelState,
  subscribeFeedback,
} from "@/lib/feedback-store";
import { t } from "@/lib/i18n/vi";

type Props = {
  pending: boolean;
  /** Chữ khi đang lưu (chuỗi "…saving" của từng khu vực). */
  pendingText: string;
  /** Chữ thường (mặc định "Lưu"). */
  idleText?: string;
};

/**
 * Nội dung nút Lưu của Sheet (feat-0092): Lưu → Đang lưu (Spinner) → "Thử lại" (!) khi lần lưu
 * này gặp lỗi hoặc mất mạng. Chỉ tính phản hồi lỗi phát ra sau khi lần lưu bắt đầu, nên lỗi
 * cũ của trang hay thao tác khác không làm nút đổi chữ. Bốn nhãn chồng trong một ô, bề rộng
 * nút không đổi. Lưu thành công thì Sheet đóng và trang đích hiện phản hồi.
 */
export function SaveButtonLabel({ pending, pendingText, idleText }: Props) {
  const snap = useSyncExternalStore(
    subscribeFeedback,
    getFeedbackSnapshot,
    getFeedbackServerSnapshot,
  );
  // Ghi mốc id phản hồi lúc bắt đầu mỗi lần lưu (đổi state trong lúc render theo prop trước đó).
  const [prevPending, setPrevPending] = useState(pending);
  const [attemptStartId, setAttemptStartId] = useState<number | null>(null);
  if (pending !== prevPending) {
    setPrevPending(pending);
    if (pending) setAttemptStartId(latestFeedbackId());
  }
  return (
    <FeedbackLabel
      className="SaveButtonLabel"
      state={saveLabelState(snap, pending, attemptStartId)}
      idle={idleText ?? t("common.save")}
      pending={pendingText}
      success={t("common.saved")}
      error={t("common.retry")}
    />
  );
}
