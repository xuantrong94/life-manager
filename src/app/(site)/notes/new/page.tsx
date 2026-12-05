import { NoteEditor } from "@/features/notes/components/NoteEditor";
import { listNotes } from "@/features/notes/queries";

export default async function NewNotePage() {
  const { tags } = await listNotes();
  return <NoteEditor initialNote={null} tagSuggestions={tags} />;
}
