"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/i18n/vi";

type Props = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  autoComplete: "current-password" | "new-password";
  placeholder?: string;
  error?: string;
  /** Gợi ý dưới ô; khi `hintOk` là true đổi sang màu thành công. */
  hint?: string;
  hintOk?: boolean;
};

/** Ô mật khẩu có nút hiện/ẩn (vùng chạm 48px) và lỗi/gợi ý liên kết bằng aria-describedby. */
export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  autoComplete,
  placeholder,
  error,
  hint,
  hintOk,
}: Props) {
  const [visible, setVisible] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="pr-10 sm:pr-12"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={
            visible ? t("common.hidePassword") : t("common.showPassword")
          }
          aria-pressed={visible}
          className="absolute top-0 right-0 flex h-control-lg w-control-lg items-center justify-center rounded-lg text-ink-secondary outline-none hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
        >
          {visible ? (
            <EyeOff aria-hidden="true" className="size-[18px] sm:size-5" strokeWidth={1.75} />
          ) : (
            <Eye aria-hidden="true" className="size-[18px] sm:size-5" strokeWidth={1.75} />
          )}
        </button>
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          className="text-[0.8125rem] leading-snug text-danger"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className={
            hintOk
              ? "text-[0.8125rem] leading-snug font-medium text-accent"
              : "text-[0.8125rem] leading-snug text-ink-secondary"
          }
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
