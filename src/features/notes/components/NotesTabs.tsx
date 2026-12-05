import { NotebookPen, Quote } from "lucide-react";
import { SegmentedNav } from "@/components/shared/Segmented";
import { t } from "@/lib/i18n/vi";
import type { NotesTab } from "../schema";

/** Hai tab Ghi chú / Câu nói hay của /notes theo `?tab=`. */
export function NotesTabs({ activeTab }: { activeTab: NotesTab }) {
  return (
    <SegmentedNav
      className="NotesTabs"
      label={t("notes.tabs.label")}
      activeKey={activeTab}
      items={[
        {
          key: "notes",
          label: t("notes.tabs.notes"),
          icon: <NotebookPen aria-hidden="true" strokeWidth={1.75} />,
          href: "/notes",
        },
        {
          key: "quotes",
          label: t("notes.tabs.quotes"),
          icon: <Quote aria-hidden="true" strokeWidth={1.75} />,
          href: "/notes?tab=quotes",
        },
      ]}
    />
  );
}
