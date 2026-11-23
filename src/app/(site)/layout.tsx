import { AppShell } from "@/components/shared/AppShell";
import { OnlineProvider } from "@/components/shared/OnlineProvider";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OnlineProvider>
      <AppShell>{children}</AppShell>
    </OnlineProvider>
  );
}
