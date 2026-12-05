import { FileSearch } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { NoteEditor } from "@/features/notes/components/NoteEditor";
import { getNote, listNotes } from "@/features/notes/queries";
import { t } from "@/lib/i18n/vi";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [note, { tags }] = await Promise.all([getNote(id), listNotes()]);

  if (!note) {
    return (
      <div className="mx-auto w-full max-w-[480px] pt-6">
        <EmptyState
          icon={FileSearch}
          title={t("notes.notFoundTitle")}
          message={t("notes.notFoundMessage")}
          titleAs="h1"
          action={
            <Button asChild>
              <Link href="/notes">{t("notes.backToList")}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <NoteEditor
      initialNote={{
        id: note.id,
        title: note.title,
        contentMd: note.contentMd,
        pinned: note.pinned,
        tags: note.tags,
      }}
      tagSuggestions={tags}
    />
  );
}
