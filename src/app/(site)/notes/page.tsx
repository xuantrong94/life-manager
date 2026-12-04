import { NoteList } from "@/features/notes/components/NoteList";
import { listNotes } from "@/features/notes/queries";

export default async function NotesPage() {
  const rows = await listNotes();
  const nowIso = new Date().toISOString();

  return (
    <NoteList
      initialNotes={rows.map((row) => ({
        id: row.id,
        title: row.title,
        contentMd: row.contentMd,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      }))}
      nowIso={nowIso}
    />
  );
}
