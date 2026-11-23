"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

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
