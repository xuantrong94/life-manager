"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { PasswordField } from "@/components/shared/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/i18n/vi";
import { loginAction, registerAction } from "../actions";
import { toFieldErrors } from "../logic";
import { loginSchema, registerSchema } from "../schema";

type Values = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const FIELD_ORDER = ["name", "email", "password", "confirmPassword"] as const;

export function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "register";
  next: string;
}) {
  const isLogin = mode === "login";
  const k = isLogin ? "auth.login" : "auth.register";
  const [state, formAction, pending] = useActionState(
    isLogin ? loginAction : registerAction,
    undefined,
  );
  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  // Lỗi hiện ra khi rời ô (touched) hoặc khi gửi; lỗi từ server ghi đè theo trường.
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [focusTick, setFocusTick] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);

  const clientErrors = (() => {
    const parsed = (isLogin ? loginSchema : registerSchema).safeParse(values);
    return parsed.success ? {} : toFieldErrors(parsed.error);
  })();
  const serverErrors =
    state?.kind === "validation" ? (state.fieldErrors ?? {}) : {};
  const visible = (f: string) =>
    submitted || touched[f]
      ? (clientErrors[f] ?? serverErrors[f])
      : serverErrors[f];
  const fieldErrors: Record<string, string> = {};
  for (const f of FIELD_ORDER) {
    const e = visible(f);
    if (e) fieldErrors[f] = e;
  }

  // Sau khi gửi lỗi (server) chuyển focus vào khối tóm tắt; mật khẩu sai thì xóa ô mật khẩu.
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    // Mẫu "điều chỉnh state khi render" của React: chạy một lần cho mỗi kết quả mới từ server.
    setHandledState(state);
    if (state?.kind === "credentials") {
      // Xóa mật khẩu sai nhưng không báo "nhập mật khẩu": giữ lỗi chung của server.
      setValues((v) => ({ ...v, password: "" }));
      setTouched((t0) => ({ ...t0, password: false }));
    }
    setSubmitted(false);
    setFocusTick((n) => n + 1);
  }
  useEffect(() => {
    if (focusTick > 0) summaryRef.current?.focus();
  }, [focusTick]);

  const set = (f: keyof Values) => (value: string) =>
    setValues((v) => ({ ...v, [f]: value }));
  const blur = (f: string) => () => setTouched((t0) => ({ ...t0, [f]: true }));

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    setSubmitted(true);
    if (Object.keys(clientErrors).length > 0) {
      e.preventDefault(); // không gọi server khi dữ liệu chưa hợp lệ
      setFocusTick((n) => n + 1);
    }
  }

  const items = FIELD_ORDER.filter((f) => fieldErrors[f]).map((f) => ({
    id: f,
    message: fieldErrors[f],
  }));

  let summary: React.ReactNode = null;
  if (items.length > 0 && (submitted || state?.kind === "validation")) {
    summary = (
      <FormErrorSummary
        ref={summaryRef}
        title={t("auth.errors.summaryTitle").replace(
          "{n}",
          String(items.length),
        )}
        items={items}
      />
    );
  } else if (state?.kind === "credentials") {
    summary = (
      <FormErrorSummary
        ref={summaryRef}
        title={t("auth.errors.credentialsTitle")}
        message={t("auth.errors.invalidCredentials")}
      />
    );
  } else if (state?.kind === "failed") {
    summary = (
      <FormErrorSummary
        ref={summaryRef}
        title={t("auth.errors.registerFailedTitle")}
        message={t("auth.errors.registerFailed")}
      />
    );
  } else if (state?.kind === "network") {
    summary = (
      <FormErrorSummary
        ref={summaryRef}
        title={t("auth.errors.networkTitle")}
        message={t("auth.errors.network")}
      >
        <Button
          type="submit"
          variant="outline"
          requiresOnline
          className="mt-2 min-h-control px-4 text-sm"
        >
          {t("auth.errors.retry")}
        </Button>
      </FormErrorSummary>
    );
  }

  const switchHref = `${isLogin ? "/register" : "/login"}${
    next !== "/" ? `?next=${encodeURIComponent(next)}` : ""
  }`;
  const passwordOk = values.password.length >= 8;

  return (
    <form
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-3.5"
    >
      <div className="text-xs font-semibold tracking-wider text-accent uppercase">
        {t("app.name")}
      </div>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t(`${k}.title` as "auth.login.title")}
      </h1>
      <p className="text-base leading-normal text-ink-secondary">
        {t(`${k}.subtitle` as "auth.login.subtitle")}
      </p>
      <input type="hidden" name="next" value={next} />
      {summary}
      {!isLogin && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">{t("auth.fields.name")}</Label>
          <Input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={(e) => set("name")(e.target.value)}
            onBlur={blur("name")}
            autoComplete="name"
            placeholder={t("auth.placeholders.name")}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? "name-error" : undefined}
          />
          {fieldErrors.name && (
            <p
              id="name-error"
              className="text-[0.8125rem] leading-snug text-danger"
            >
              {fieldErrors.name}
            </p>
          )}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">{t("auth.fields.email")}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          value={values.email}
          onChange={(e) => set("email")(e.target.value)}
          onBlur={blur("email")}
          autoComplete="email"
          placeholder={t("auth.placeholders.email")}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
        />
        {fieldErrors.email && (
          <p
            id="email-error"
            className="text-[0.8125rem] leading-snug text-danger"
          >
            {fieldErrors.email}
          </p>
        )}
      </div>
      <PasswordField
        id="password"
        name="password"
        label={t("auth.fields.password")}
        value={values.password}
        onChange={set("password")}
        onBlur={blur("password")}
        autoComplete={isLogin ? "current-password" : "new-password"}
        placeholder={
          isLogin
            ? t("auth.placeholders.passwordLogin")
            : t("auth.placeholders.passwordNew")
        }
        error={fieldErrors.password}
        hint={
          isLogin
            ? undefined
            : passwordOk
              ? t("auth.hints.passwordOk")
              : t("auth.hints.passwordMin")
        }
        hintOk={passwordOk}
      />
      {!isLogin && (
        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          label={t("auth.fields.confirmPassword")}
          value={values.confirmPassword}
          onChange={set("confirmPassword")}
          onBlur={blur("confirmPassword")}
          autoComplete="new-password"
          placeholder={t("auth.placeholders.confirmPassword")}
          error={fieldErrors.confirmPassword}
        />
      )}
      <Button
        type="submit"
        disabled={pending}
        requiresOnline
        className="mt-1.5 w-full"
      >
        {pending && (
          <LoaderCircle
            aria-hidden="true"
            className="animate-spin"
            strokeWidth={1.75}
          />
        )}
        {pending
          ? t(`${k}.pending` as "auth.login.pending")
          : t(`${k}.submit` as "auth.login.submit")}
      </Button>
      <p className="text-center text-sm text-ink-secondary">
        {t(`${k}.switchPrompt` as "auth.login.switchPrompt")}{" "}
        <Link
          href={switchHref}
          className="inline-block py-2 font-semibold text-accent underline underline-offset-2"
        >
          {t(`${k}.switchLink` as "auth.login.switchLink")}
        </Link>
      </p>
    </form>
  );
}
