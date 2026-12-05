import { NoteList } from "@/features/notes/components/NoteList";
import { listNotes } from "@/features/notes/queries";
import { parseNoteView } from "@/features/notes/schema";

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const view = parseNoteView(await searchParams);
  const { notes, tags, total } = await listNotes(view);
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
    />
  );
}
