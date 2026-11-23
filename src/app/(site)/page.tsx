import { logoutAction } from "@/features/auth/actions";
import { t } from "@/lib/i18n/vi";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">{t("app.name")}</h1>
      <form action={logoutAction}>
        <button
          type="submit"
          className="min-h-11 rounded-full border border-hairline px-6"
        >
          {t("auth.logout")}
        </button>
      </form>
    </main>
  );
}
