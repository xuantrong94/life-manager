"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useState,
  useTransition,
} from "react";
import { undoBillPaymentAction } from "@/features/finance/actions";
import type {
  BillPaymentRow,
  BillRow,
  CategoryRecord,
  WalletRecord,
} from "@/features/finance/logic";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";
import { BillPaySheet } from "./BillPaySheet";

export type BillPayData = {
  bills: BillRow[];
  wallets: WalletRecord[];
  categories: CategoryRecord[];
};

type BillPayApi = { open: (billId: string) => void };

const BillPayContext = createContext<BillPayApi | null>(null);

/** Trả về `null` khi trang không bọc trong `BillPayProvider`. */
export function useBillPay(): BillPayApi | null {
  return useContext(BillPayContext);
}

type Props = {
  today: string;
  data: BillPayData | null;
  children: ReactNode;
};

/** Phần client của `BillPayProvider`: sheet trả Hóa đơn (Story 3.6), thông báo và toast Hoàn tác 6 giây. */
export function BillPayHost({ today, data, children }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [paying, setPaying] = useState<BillRow | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const api: BillPayApi = {
    open(billId) {
      const bill = data?.bills.find((item) => item.id === billId);
      if (!bill) {
        notifyError(t("todo.bill.loadFailed"));
        router.refresh();
        return;
      }
      setPaying(bill);
    },
  };

  function handlePaid(result: { bill: BillRow; payment: BillPaymentRow }) {
    const message = t("finance.bills.pay.paidToast").replace(
      "{name}",
      result.payment.billName,
    );
    setLiveMessage(message);
    router.refresh();

    notifyUndo(
      message,
      () => {
        if (!navigator.onLine) {
          notifyOffline();
          return;
        }
        startTransition(async () => {
          const undone = await undoBillPaymentAction({
            paymentId: result.payment.id,
          });
          if (!undone.ok) {
            notifyError(
              undone.error.message || t("finance.bills.pay.cannotUndoError"),
            );
            return;
          }
          router.refresh();
        });
      },
      { kind: "success" },
    );
  }

  return (
    <BillPayContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="sr-only">
        {liveMessage}
      </div>
      <BillPaySheet
        open={Boolean(paying)}
        onOpenChange={(next) => {
          if (!next) setPaying(null);
        }}
        bill={paying}
        today={today}
        wallets={data?.wallets ?? []}
        categories={data?.categories ?? []}
        onPaid={handlePaid}
      />
    </BillPayContext.Provider>
  );
}
