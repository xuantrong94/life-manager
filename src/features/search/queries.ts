import { unstable_rethrow } from "next/navigation";
import { searchEvents } from "@/features/calendar/queries";
import { searchTransactions } from "@/features/finance/queries";
import { searchRecipes } from "@/features/meals/queries";
import { searchNotes } from "@/features/notes/queries";
import { searchTodos } from "@/features/todo/queries";
import type { SearchHit } from "@/lib/aggregate-types";
import { findSearchMatch } from "@/lib/search-key";
import {
  SEARCH_SOURCES,
  type SearchGroup,
  type SearchSource,
  type SearchView,
} from "./logic";

const GROUP_PREVIEW = 5;
const GROUP_MAX = 50;
const SNIPPET_RADIUS = 30;

/** Chỉ gửi đoạn quanh chỗ khớp xuống trình duyệt, tính sau khi đã cắt số mục. */
function excerpt(hit: SearchHit, query: string): SearchHit {
  if (!hit.snippet) return hit;
  const found = findSearchMatch(hit.snippet, query, SNIPPET_RADIUS);
  return {
    ...hit,
    snippet: found ? `${found.before}${found.match}${found.after}` : null,
  };
}

/**
 * Gọi hàm tìm của từng khu vực và gộp theo nhóm (FR-41). Một nguồn lỗi chỉ đánh dấu nhóm của nó;
 * nhóm không có mục nào và không lỗi thì bỏ. Nơi gọi truyền `userId` lấy từ requireUser().
 */
export async function searchAll(
  userId: string,
  view: SearchView,
  today: string,
): Promise<SearchGroup[]> {
  if (!view.ready) return [];
  const run: Record<SearchSource, () => Promise<SearchHit[]>> = {
    notes: () => searchNotes(view.q),
    todo: () => searchTodos(userId, view.q, today),
    calendar: () => searchEvents(userId, view.q, today),
    finance: () => searchTransactions(userId, view.q),
    meals: () => searchRecipes(view.q),
  };
  const sources = view.source ? [view.source] : SEARCH_SOURCES;
  const limit = view.source ? GROUP_MAX : GROUP_PREVIEW;
  const results = await Promise.allSettled(sources.map((x) => run[x]()));
  const groups = results.map((result, index): SearchGroup => {
    const source = sources[index];
    if (result.status === "rejected") {
      unstable_rethrow(result.reason);
      console.error(result.reason);
      return { source, hits: [], total: 0, failed: true };
    }
    return {
      source,
      hits: result.value.slice(0, limit).map((hit) => excerpt(hit, view.q)),
      total: result.value.length,
      failed: false,
    };
  });
  return groups.filter((group) => group.failed || group.total > 0);
}
