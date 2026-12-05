"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CategoryRecord, WalletRecord } from "@/features/finance/logic";

export type QuickAddPayload = {
  wallets: readonly WalletRecord[];
  categories: readonly CategoryRecord[];
};

type Status = "loading" | "ready" | "error";
type State = QuickAddPayload & { status: Status };
type Settled = Exclude<Status, "loading">;

const EMPTY: State = { status: "loading", wallets: [], categories: [] };

type Value = State & {
  /** Chờ tới khi dữ liệu có kết quả; đã có thì trả ngay. */
  whenSettled: () => Promise<Settled>;
};

const DataContext = createContext<Value>({
  ...EMPTY,
  whenSettled: () => new Promise<Settled>(() => {}),
});
const PublishContext = createContext<(data: QuickAddPayload | null) => void>(
  () => {},
);

/**
 * Giữ Ví và Danh mục của menu "+". Nút "+" được dựng một lần, không nằm sau Suspense của truy vấn,
 * nên bấm được ngay và sheet đã mở không bị mất khi dữ liệu tới.
 */
export function QuickAddDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const statusRef = useRef<Status>("loading");
  const waiters = useRef<((status: Settled) => void)[]>([]);

  // Báo cho nơi đang chờ sau khi dữ liệu mới đã được vẽ xong.
  useEffect(() => {
    statusRef.current = state.status;
    if (state.status === "loading") return;
    for (const resolve of waiters.current.splice(0)) resolve(state.status);
  }, [state]);

  const publish = useCallback((data: QuickAddPayload | null) => {
    setState((prev) => {
      if (data) return { status: "ready", ...data };
      // Làm mới bị lỗi thì giữ dữ liệu đang có.
      return prev.status === "ready" ? prev : { ...EMPTY, status: "error" };
    });
  }, []);

  const whenSettled = useCallback(
    () =>
      new Promise<Settled>((resolve) => {
        const status = statusRef.current;
        if (status === "loading") waiters.current.push(resolve);
        else resolve(status);
      }),
    [],
  );

  const value = useMemo(
    () => ({ ...state, whenSettled }),
    [state, whenSettled],
  );

  return (
    <PublishContext.Provider value={publish}>
      <DataContext.Provider value={value}>{children}</DataContext.Provider>
    </PublishContext.Provider>
  );
}

/** Đưa kết quả truy vấn từ Server Component vào provider; `data = null` nghĩa là truy vấn lỗi. */
export function QuickAddDataSync({ data }: { data: QuickAddPayload | null }) {
  const publish = useContext(PublishContext);
  useEffect(() => {
    publish(data);
  }, [data, publish]);
  return null;
}

export function useQuickAddData() {
  return useContext(DataContext);
}
