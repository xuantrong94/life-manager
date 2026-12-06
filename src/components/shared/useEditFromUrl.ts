"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { parseEditParam } from "@/lib/edit-param";
import { t } from "@/lib/i18n/vi";
import { notifyInfo } from "@/lib/notify";

/**
 * Mở sheet sửa của mục nêu ở `?edit=`. Tham số được bỏ khỏi địa chỉ trước khi sheet mở, nên đóng sheet
 * rồi Back sẽ về trang trước đó; mục không còn thì báo bằng toast.
 */
export function useEditFromUrl<T>(
  find: (id: string) => T | null | undefined,
  open: (item: T) => void,
) {
  const id = parseEditParam(useSearchParams().get("edit"));
  const latest = useRef({ find, open });
  useEffect(() => {
    latest.current = { find, open };
  });
  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      url.searchParams.delete("edit");
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
      const item = latest.current.find(id);
      if (item) latest.current.open(item);
      else notifyInfo(t("common.itemGone"));
    }, 0);
    return () => clearTimeout(timer);
  }, [id]);
}
