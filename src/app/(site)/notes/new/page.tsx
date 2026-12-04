import { NoteEditor } from "@/features/notes/components/NoteEditor";
import { requireUser } from "@/lib/auth";

export default async function NewNotePage() {
  await requireUser();
  return <NoteEditor initialNote={null} />;
}
