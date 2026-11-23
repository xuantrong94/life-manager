"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { t } from "@/lib/i18n/vi";
import { loginAction, registerAction } from "../actions";

const inputClass =
  "w-full rounded-xl border border-hairline bg-surface-base px-4 py-3 text-base text-ink-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

export function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "register";
  next: string;
}) {
  const isLogin = mode === "login";
  const [state, formAction, pending] = useActionState(
    isLogin ? loginAction : registerAction,
    undefined,
  );
  const [nameValue, setNameValue] = useState("");
  const [emailValue, setEmailValue] = useState("");
  const k = isLogin ? "auth.login" : "auth.register";

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-4">
      <h1 className="text-2xl font-semibold text-ink-primary">
        {t(`${k}.title` as "auth.login.title")}
      </h1>
      <p className="text-ink-secondary">
        {t(`${k}.subtitle` as "auth.login.subtitle")}
      </p>
      <input type="hidden" name="next" value={next} />
      {!isLogin && (
        <label className="flex flex-col gap-1 text-sm text-ink-secondary">
          {t("auth.fields.name")}
          <input
            name="name"
            type="text"
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            autoComplete="name"
            required
            className={inputClass}
          />
        </label>
      )}
      <label className="flex flex-col gap-1 text-sm text-ink-secondary">
        {t("auth.fields.email")}
        <input
          name="email"
          type="email"
          value={emailValue}
          onChange={(e) => setEmailValue(e.target.value)}
          autoComplete="email"
          inputMode="email"
          required
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-ink-secondary">
        {t("auth.fields.password")}
        <input
          name="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          minLength={isLogin ? undefined : 8}
          required
          className={inputClass}
        />
      </label>
      {!isLogin && (
        <p className="text-sm text-ink-secondary">
          {t("auth.register.passwordHint")}
        </p>
      )}
      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="sticky bottom-0 mt-auto flex flex-col gap-3 bg-surface-base pb-4 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-full bg-accent px-6 text-base font-medium text-white disabled:opacity-60"
        >
          {t(`${k}.submit` as "auth.login.submit")}
        </button>
        <p className="text-center text-sm text-ink-secondary">
          {t(`${k}.switchPrompt` as "auth.login.switchPrompt")}{" "}
          <Link
            href={`${isLogin ? "/register" : "/login"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-medium text-accent underline"
          >
            {t(`${k}.switchLink` as "auth.login.switchLink")}
          </Link>
        </p>
      </div>
    </form>
  );
}
