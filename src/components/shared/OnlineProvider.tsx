"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";
import type { MouseEvent, ReactNode } from "react";
import { notifyOffline } from "@/lib/notify";

const OnlineContext = createContext(true);

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** Theo dõi trạng thái mạng của trình duyệt; phía server luôn coi là có mạng. */
export function OnlineProvider({ children }: { children: ReactNode }) {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  return (
    <OnlineContext.Provider value={online}>{children}</OnlineContext.Provider>
  );
}

/** true khi có mạng. Story sau dùng để chặn ghi khi mất mạng (v1 không ngoại tuyến). */
export function useOnline(): boolean {
  return useContext(OnlineContext);
}

/**
 * Chặn thao tác ghi khi mất mạng (UX-DR10): `blocked` để đặt aria-disabled (vẫn focus được),
 * `guard(handler)` chặn sự kiện, hiện toast lý do rồi không chạy `handler`.
 */
export function useRequireOnline(requiresOnline = true) {
  const online = useOnline();
  const blocked = requiresOnline && !online;
  const guard = useCallback(
    <E extends MouseEvent>(handler?: (e: E) => void) =>
      (e: E) => {
        if (blocked) {
          e.preventDefault();
          notifyOffline();
          return;
        }
        handler?.(e);
      },
    [blocked],
  );
  return { blocked, guard };
}
