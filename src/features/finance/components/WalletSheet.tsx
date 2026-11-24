"use client";

import { Check } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  createWalletAction,
  updateWalletAction,
} from "@/features/finance/actions";
import {
  isDuplicateName,
  type WalletKind,
  type WalletRecord,
} from "@/features/finance/logic";
import { walletSchema } from "@/features/finance/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chế độ sửa: truyền bản ghi cần sửa; không truyền là thêm mới. */
  wallet?: WalletRecord | null;
  /** Danh sách Ví hiện có của người dùng để kiểm tra trùng tên ngay trên client. */
  existingWallets?: readonly WalletRecord[];
  onSaved?: (saved: WalletRecord) => void;
};

type FieldErrors = Partial<Record<"name" | "kind", string>>;

const WALLET_KIND_OPTIONS: readonly {
  value: WalletKind;
  labelKey: ViKey;
}[] = [
  { value: "cash", labelKey: "finance.wallets.kinds.cash" },
  { value: "bank", labelKey: "finance.wallets.kinds.bank" },
  { value: "other", labelKey: "finance.wallets.kinds.other" },
];

function initialValues(wallet?: WalletRecord | null) {
  return {
    name: wallet?.name ?? "",
    kind: (wallet?.kind ?? "cash") as WalletKind,
  };
}

/**
 * Sheet thêm hoặc sửa Ví trên `/finance` (Story 3.1, FR-19, UX-DR3):
 * Tên (1..40 ký tự, không trùng trong cùng người dùng), Loại ví (`cash` | `bank` | `other`),
 * nút Lưu dính đáy `requiresOnline`, báo lỗi dưới trường và hỏi "Bỏ thay đổi?" khi đóng dở.
 */
export function WalletSheet({
  open,
  onOpenChange,
  wallet,
  existingWallets = [],
  onSaved,
}: Props) {
  const baseId = useId();
  const isEdit = Boolean(wallet?.id);
  const init = initialValues(wallet);

  const [name, setName] = useState(init.name);
  const [kind, setKind] = useState<WalletKind>(init.kind);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const resetKey = `${open ? "open" : "closed"}-${wallet?.id ?? "new"}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = initialValues(wallet);
    setName(next.name);
    setKind(next.kind);
    setErrors({});
  }

  const resetForm = () => {
    const next = initialValues(wallet);
    setName(next.name);
    setKind(next.kind);
    setErrors({});
  };

  const dirty = name !== init.name || kind !== init.kind;
  const nameId = `${baseId}-name`;
  const nameErrId = `${baseId}-name-error`;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = walletSchema.safeParse({ name, kind });
    const nextErrors: FieldErrors = {};

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors | undefined;
        const key = field ?? "name";
        if (!nextErrors[key]) {
          const msg = issue.message.startsWith("finance.errors.")
            ? t(issue.message as ViKey)
            : issue.message;
          nextErrors[key] = msg;
        }
      }
    } else if (
      isDuplicateName(
        existingWallets,
        parsed.data.name,
        isEdit ? wallet?.id : undefined,
      )
    ) {
      nextErrors.name = t("finance.errors.duplicateName");
    }

    if (!parsed.success || Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }

    setErrors({});
    startTransition(async () => {
      const res =
        isEdit && wallet
          ? await updateWalletAction({ id: wallet.id, ...parsed.data })
          : await createWalletAction(parsed.data);

      if (!res.ok) {
        if (res.error.message === t("finance.errors.duplicateName")) {
          setErrors({ name: res.error.message });
          setTimeout(() => summaryRef.current?.focus(), 0);
          return;
        }
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }

      notifyInfo(
        isEdit
          ? t("finance.toasts.walletSaved")
          : t("finance.toasts.walletAdded"),
      );
      onSaved?.(res.data);
      onOpenChange(false);
    });
  }

  const errorItems = errors.name ? [{ id: nameId, message: errors.name }] : [];

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={
        isEdit
          ? t("finance.wallets.sheet.editTitle")
          : t("finance.wallets.sheet.addTitle")
      }
      dirty={dirty}
      onDiscard={resetForm}
      footer={
        <Button
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          {pending ? t("finance.wallets.sheet.saving") : t("common.save")}
        </Button>
      }
    >
      <form
        id={`${baseId}-form`}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 px-4 py-2"
      >
        {errorItems.length > 0 ? (
          <FormErrorSummary
            ref={summaryRef}
            title={t("auth.errors.summaryTitle").replace(
              "{n}",
              String(errorItems.length),
            )}
            items={errorItems}
          />
        ) : null}

        <div>
          <label
            htmlFor={nameId}
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            {t("finance.wallets.fields.name")}
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            data-autofocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) {
                setErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            placeholder={t("finance.wallets.placeholders.name")}
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={errors.name ? nameErrId : undefined}
            className={`h-12 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.name ? "border-danger" : "border-field"
            }`}
          />
          {errors.name ? (
            <p
              id={nameErrId}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("finance.wallets.fields.kind")}
          </span>
          <div
            role="group"
            aria-label={t("finance.wallets.fields.kindGroupLabel")}
            className="flex flex-wrap gap-2"
          >
            {WALLET_KIND_OPTIONS.map((opt) => {
              const selected = kind === opt.value;
              return (
                <Chip
                  key={opt.value}
                  selected={selected}
                  onSelect={() => setKind(opt.value)}
                  className="h-11 px-4 text-[0.9375rem] before:inset-0"
                >
                  {selected ? (
                    <Check
                      aria-hidden="true"
                      className="size-4 text-accent"
                      strokeWidth={2.25}
                    />
                  ) : null}
                  <span>{t(opt.labelKey)}</span>
                </Chip>
              );
            })}
          </div>
        </div>
      </form>
    </Sheet>
  );
}
