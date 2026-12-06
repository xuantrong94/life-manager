import type { SearchHit } from "@/lib/aggregate-types";
import { toSearchKey } from "@/lib/search-key";

export type SearchSource = SearchHit["source"];

/** Thứ tự nhóm kết quả và chip trên trang tìm kiếm. */
export const SEARCH_SOURCES: readonly SearchSource[] = [
  "notes",
  "todo",
  "calendar",
  "finance",
  "meals",
];

const SEARCH_MIN_CHARS = 2;
const SEARCH_QUERY_MAX = 100;

export type SearchView = {
  q: string;
  /** `null` là chip "Tất cả". */
  source: SearchSource | null;
  /** Từ khóa đủ dài để chạy tìm. */
  ready: boolean;
};

export type SearchGroup = {
  source: SearchSource;
  hits: SearchHit[];
  /** Số mục khớp trước khi cắt bớt. */
  total: number;
  failed: boolean;
};

type Raw = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

/** Đọc `?q=&type=` của `/search`; nguồn lạ rơi về "Tất cả". */
export function parseSearchView(raw: Raw): SearchView {
  const q = one(raw.q)
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, SEARCH_QUERY_MAX)
    .trim();
  const type = one(raw.type);
  return {
    q,
    source: SEARCH_SOURCES.find((x) => x === type) ?? null,
    ready: toSearchKey(q).length >= SEARCH_MIN_CHARS,
  };
}

/** Địa chỉ `/search` ứng với từ khóa và nguồn đang chọn. */
export function searchHref(view: {
  q: string;
  source: SearchSource | null;
}): string {
  const params = new URLSearchParams();
  if (view.q) params.set("q", view.q);
  if (view.source) params.set("type", view.source);
  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}
