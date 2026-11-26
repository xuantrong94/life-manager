import type { ReactNode } from "react";
import {
  listBills,
  listCategories,
  listWallets,
} from "@/features/finance/queries";
import { BillPayHost, type BillPayData } from "./BillPayHost";

type Props = {
  userId: string;
  today: string;
  /** Chỉ đọc dữ liệu khi màn hình đang có Hóa đơn chưa trả. */
  enabled: boolean;
  children: ReactNode;
};

/**
 * Cho trang ngoài Thu chi mở luồng trả Hóa đơn (Story 3.8, AD-5): finance tự đọc dữ liệu của mình
 * và giữ sheet, toast Hoàn tác; bên gọi chỉ dùng `useBillPay().open(billId)`.
 */
export async function BillPayProvider({
  userId,
  today,
  enabled,
  children,
}: Props) {
  let data: BillPayData | null = null;
  if (enabled) {
    try {
      const [bills, wallets, categories] = await Promise.all([
        listBills(userId),
        listWallets(userId),
        listCategories(userId),
      ]);
      data = { bills, wallets, categories };
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <BillPayHost today={today} data={data}>
      {children}
    </BillPayHost>
  );
}
