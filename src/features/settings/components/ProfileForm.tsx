"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Button } from "@/components/ui/button";
import { updateProfileAction } from "@/features/settings/actions";
import { profileSchema } from "@/features/settings/schema";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

type State = {
  fieldError?: string;
  serverError?: string;
  savedAt?: number;
};

type Props = {
  initialName: string;
  email: string;
};

/** Biểu mẫu đổi tên hiển thị trên trang /settings; email chỉ đọc, nút Lưu có requiresOnline. */
export function ProfileForm({ initialName, email }: Props) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [name, setName] = useState(initialName);
  const summaryRef = useRef<HTMLDivElement>(null);

  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => {
      const raw = formData.get("name");
      const current = typeof raw === "string" ? raw : name;
      const parsed = profileSchema.safeParse({ name: current });
      if (!parsed.success) {
        return { fieldError: t("settings.errors.nameLength") };
      }
      const res = await updateProfileAction(formData);
      if (!res.ok) {
        if (res.error.message === t("settings.errors.nameLength")) {
          return { fieldError: res.error.message };
        }
        notifyError(res.error.message);
        return { serverError: res.error.message };
      }
      setName(res.data.name);
      notifyInfo(t("settings.saved"), { kind: "success" });
      return { savedAt: Date.now() };
    },
    {},
  );

  useEffect(() => {
    if (state.fieldError || state.serverError) {
      summaryRef.current?.focus();
    }
  }, [state]);

  return (
    <form
      action={formAction}
      noValidate
      className="ProfileForm flex flex-col gap-3"
    >
      {state.fieldError ? (
        <FormErrorSummary
          ref={summaryRef}
          title={t("auth.errors.summaryTitle").replace("{n}", "1")}
          items={[{ id: inputId, message: state.fieldError }]}
        />
      ) : null}
      <div>
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-ink-primary"
        >
          {t("settings.nameLabel")}
        </label>
        <input
          id={inputId}
          name="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(state.fieldError) || undefined}
          aria-describedby={state.fieldError ? errorId : undefined}
          className={`h-control-lg w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            state.fieldError ? "border-danger" : "border-field"
          }`}
        />
        {state.fieldError ? (
          <p id={errorId} className="mt-1.5 text-[0.8125rem] text-danger">
            {state.fieldError}
          </p>
        ) : null}
      </div>
      <p className="text-sm wrap-anywhere text-ink-secondary">
        {t("settings.emailPrefix")}
        {email}
      </p>
      <div>
        <Button type="submit" requiresOnline disabled={pending}>
          {pending ? t("settings.saving") : t("common.save")}
        </Button>
      </div>
    </form>
  );
}
