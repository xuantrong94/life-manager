import { unstable_rethrow } from "next/navigation";
import { NoteList } from "@/features/notes/components/NoteList";
import { QuoteList } from "@/features/notes/components/QuoteList";
import { pickRandomQuote } from "@/features/notes/logic";
import { listNotes, listQuotes } from "@/features/notes/queries";
import { parseNotesTab, parseNoteView } from "@/features/notes/schema";

/** Đọc câu nói hay; lỗi dữ liệu trả null để phần còn lại của trang vẫn hiện. */
const loadQuotes = () =>
  listQuotes().catch((error: unknown) => {
    unstable_rethrow(error);
    console.error(error);
    return null;
  });

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  if (parseNotesTab(raw) === "quotes") {
    return <QuoteList initialQuotes={await loadQuotes()} />;
  }

  const view = parseNoteView(raw);
  const [{ notes, tags, total }, quotes] = await Promise.all([
    listNotes(view),
    loadQuotes(),
  ]);
  const nowIso = new Date().toISOString();

  return (
    <NoteList
      initialNotes={notes.map((note) => ({
        ...note,
        createdAt: note.createdAt.toISOString(),
        updatedAt: note.updatedAt.toISOString(),
      }))}
      nowIso={nowIso}
      view={view}
      tags={tags}
      total={total}
      quotes={quotes}
      initialQuoteId={pickRandomQuote(quotes ?? [])?.id ?? null}
    />
  );
}
