"use client";

import {
  ArrowDownCircle,
  ArrowUpCircle,
  type LucideIcon,
  Sparkles,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState, useTransition } from "react";
import { ChevronToggle } from "@/components/shared/motion-icons";
import { DatePicker } from "@/components/shared/DatePicker";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { SegmentedField } from "@/components/shared/Segmented";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  createTransactionAction,
  updateTransactionAction,
} from "@/features/finance/actions";
import {
  type CategoryRecord,
  formatAmountInput,
  pickDefaultWalletId,
  type TransactionKind,
  type TransactionRecord,
  type WalletRecord,
} from "@/features/finance/logic";
import { transactionSchema } from "@/features/finance/schema";
import { pillStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { toLocalDate } from "@/lib/dates";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyAction, notifyError, notifyInfo } from "@/lib/notify";
import { CATEGORY_ICON_COMPONENTS } from "./CategorySheet";
import { SaveButtonLabel } from "@/components/shared/SaveButtonLabel";
import { flashRow } from "@/lib/row-feedback-store";

const KIND_ICONS: Record<string, LucideIcon> = {
  expense: ArrowDownCircle,
  income: ArrowUpCircle,
};

const LAST_WALLET_STORAGE_KEY = "lm.finance.lastWallet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: TransactionRecord | null;
  defaultDate?: string;
  wallets?: readonly WalletRecord[];
  categories?: readonly CategoryRecord[];
  onSaved?: (saved: TransactionRecord) => void;
};

type FieldErrors = Partial<
  Record<
    "kind" | "amountVnd" | "categoryId" | "accountId" | "date" | "time" | "note",
    string
  >
>;

const KIND_OPTIONS: readonly {
  value: TransactionKind;
  labelKey: ViKey;
}[] = [
  { value: "expense", labelKey: "finance.transactions.kinds.expense" },
  { value: "income", labelKey: "finance.transactions.kinds.income" },
];

/** Ví dùng gần nhất trên thiết bị này; ô nhập thông minh dùng chung. */
export function readLastUsedWalletId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_WALLET_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveLastUsedWalletId(walletId: string) {
  if (typeof window === "undefined" || !walletId) return;
  try {
    window.localStorage.setItem(LAST_WALLET_STORAGE_KEY, walletId);
  } catch {
    // Bỏ qua lỗi localStorage ở chế độ ẩn danh.
  }
}

function currentLocalTime(): string {
  if (typeof window === "undefined") return "";
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function buildInitialState(
  transaction: TransactionRecord | null | undefined,
  defaultDate: string | undefined,
  wallets: readonly WalletRecord[],
) {
  const today =
    defaultDate ||
    (typeof window !== "undefined" ? toLocalDate(new Date()) : "");
  if (transaction) {
    return {
      kind: transaction.kind,
      amountText: formatAmountInput(String(transaction.amountVnd)),
      categoryId: transaction.categoryId,
      accountId: transaction.accountId,
      date: transaction.date,
      time: transaction.time ?? "",
      note: transaction.note ?? "",
    };
  }
  const lastWalletId = readLastUsedWalletId();
  return {
    kind: "expense" as TransactionKind,
    amountText: "",
    categoryId: "",
    accountId: pickDefaultWalletId(wallets, lastWalletId),
    date: today,
    time: currentLocalTime(),
    note: "",
  };
}

/**
 * Sheet thêm hoặc sửa Giao dịch thu chi trong <= 3 thao tác dựng trên shadcn Input, Label, RadioGroup và Button.
 * Giữ bàn phím số mở sẵn, hỏi bỏ thay đổi, lọc danh mục theo Chi/Thu và toast "Xem" khi lưu ngoài trang Thu chi.
 */
export function TransactionSheet({
  open,
  onOpenChange,
  transaction,
  defaultDate,
  wallets = [],
  categories = [],
  onSaved,
}: Props) {
  const baseId = useId();
  const router = useRouter();
  const isEdit = Boolean(transaction?.id);

  const init = buildInitialState(transaction, defaultDate, wallets);

  const [kind, setKind] = useState<TransactionKind>(init.kind);
  const [amountText, setAmountText] = useState(init.amountText);
  const [categoryId, setCategoryId] = useState(init.categoryId);
  const [accountId, setAccountId] = useState(init.accountId);
  const [date, setDate] = useState(init.date);
  const [time, setTime] = useState(init.time);
  const [note, setNote] = useState(init.note);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const resetKey = `${open ? "open" : "closed"}-${transaction?.id ?? "new"}-${defaultDate ?? ""}-${wallets.length}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = buildInitialState(transaction, defaultDate, wallets);
    setKind(next.kind);
    setAmountText(next.amountText);
    setCategoryId(next.categoryId);
    setAccountId(next.accountId);
    setDate(next.date);
    setTime(next.time);
    setNote(next.note);
    setDetailsOpen(Boolean(transaction?.note));
    setErrors({});
  }

  const resetForm = () => {
    const next = buildInitialState(transaction, defaultDate, wallets);
    setKind(next.kind);
    setAmountText(next.amountText);
    setCategoryId(next.categoryId);
    setAccountId(next.accountId);
    setDate(next.date);
    setTime(next.time);
    setNote(next.note);
    setDetailsOpen(false);
    setErrors({});
  };

  const visibleCategories = useMemo(() => {
    const active = categories.filter(
      (c) => c.archivedAt === null && c.kind === kind,
    );
    if (
      isEdit &&
      transaction &&
      transaction.categoryKind === kind &&
      !active.some((c) => c.id === transaction.categoryId)
    ) {
      const archivedFromList = categories.find(
        (c) => c.id === transaction.categoryId,
      );
      const archivedItem: CategoryRecord = archivedFromList ?? {
        id: transaction.categoryId,
        name: transaction.categoryName,
        kind: transaction.categoryKind,
        icon: transaction.categoryIcon,
        color: transaction.categoryColor,
        archivedAt: transaction.categoryArchivedAt ?? new Date(),
        createdAt: transaction.createdAt,
      };
      return [archivedItem, ...active];
    }
    return active;
  }, [categories, kind, isEdit, transaction]);

  const visibleWallets = useMemo(() => {
    const active = wallets.filter((w) => w.archivedAt === null);
    if (
      isEdit &&
      transaction &&
      !active.some((w) => w.id === transaction.accountId)
    ) {
      const archivedFromList = wallets.find(
        (w) => w.id === transaction.accountId,
      );
      const archivedWallet: WalletRecord = archivedFromList ?? {
        id: transaction.accountId,
        name: transaction.accountName,
        kind: transaction.accountKind,
        archivedAt: transaction.accountArchivedAt ?? new Date(),
        createdAt: transaction.createdAt,
      };
      return [archivedWallet, ...active];
    }
    return active;
  }, [wallets, isEdit, transaction]);

  const dirty =
    kind !== init.kind ||
    amountText !== init.amountText ||
    categoryId !== init.categoryId ||
    accountId !== init.accountId ||
    date !== init.date ||
    time !== init.time ||
    note !== init.note;

  const fieldId = (name: keyof FieldErrors) => `${baseId}-${name}`;
  const errId = (name: keyof FieldErrors) => `${baseId}-${name}-error`;

  const selectedWalletName =
    visibleWallets.find((w) => w.id === accountId)?.name ??
    t("finance.wallets.kinds.cash");

  function handleKindChange(nextKind: TransactionKind) {
    if (nextKind === kind) return;
    setKind(nextKind);
    const currentCat = visibleCategories.find((c) => c.id === categoryId);
    if (!currentCat || currentCat.kind !== nextKind) {
      setCategoryId("");
    }
    setErrors((prev) => ({ ...prev, categoryId: undefined }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const resolvedAccountId =
      accountId || pickDefaultWalletId(wallets, readLastUsedWalletId());

    const parsed = transactionSchema.safeParse({
      kind,
      amountVnd: amountText,
      categoryId,
      accountId: resolvedAccountId,
      date,
      time: time || null,
      note,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field =
          (issue.path[0] as keyof FieldErrors | undefined) ?? "amountVnd";
        if (!nextErrors[field]) {
          const msg = issue.message.startsWith("finance.errors.")
            ? t(issue.message as ViKey)
            : issue.message;
          nextErrors[field] = msg;
        }
      }
      if (
        nextErrors.accountId ||
        nextErrors.date ||
        nextErrors.time ||
        nextErrors.note
      ) {
        setDetailsOpen(true);
      }
      setErrors(nextErrors);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }

    setErrors({});
    const submitPath = window.location.pathname;
    startTransition(async () => {
      const res =
        isEdit && transaction
          ? await updateTransactionAction({
              id: transaction.id,
              ...parsed.data,
            })
          : await createTransactionAction(parsed.data);

      if (!res.ok) {
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }

      saveLastUsedWalletId(res.data.accountId);
      flashRow(res.data.id, isEdit ? "updated" : "added");
      onSaved?.(res.data);
      onOpenChange(false);

      if (submitPath === "/finance") {
        notifyInfo(t("finance.toasts.transactionSaved"), { kind: "success" });
        router.refresh();
      } else {
        notifyAction(
          t("finance.toasts.transactionSaved"),
          t("finance.toasts.transactionViewAction"),
          () => {
            router.push("/finance?tab=transactions");
          },
        );
      }
    });
  }

  const errorItems = (
    Object.entries(errors) as [keyof FieldErrors, string | undefined][]
  )
    .filter((entry): entry is [keyof FieldErrors, string] => Boolean(entry[1]))
    .map(([field, message]) => ({ id: fieldId(field), message }));

  return (
    <Sheet
      className="TransactionSheet"
      open={open}
      onOpenChange={onOpenChange}
      title={
        isEdit
          ? t("finance.transactions.sheet.editTitle")
          : t("finance.transactions.sheet.addTitle")
      }
      dirty={dirty}
      onDiscard={resetForm}
      footer={
        <Button
          aria-busy={pending}
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          <SaveButtonLabel
            pending={pending}
            pendingText={t("finance.transactions.sheet.saving")}
          />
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

        <SegmentedField
          id={fieldId("kind")}
          label={t("finance.transactions.fields.kindGroupLabel")}
          value={kind}
          onChange={handleKindChange}
          options={KIND_OPTIONS.map((opt) => {
            const Icon = KIND_ICONS[opt.value];
            return {
              value: opt.value,
              label: t(opt.labelKey),
              icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
            };
          })}
        />

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={fieldId("amountVnd")}>
            {t("finance.transactions.fields.amount")}
          </Label>
          <Input
            id={fieldId("amountVnd")}
            name="amountVnd"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            data-autofocus
            value={amountText}
            onChange={(e) => {
              const nextFormatted = formatAmountInput(e.target.value);
              setAmountText(nextFormatted);
              if (errors.amountVnd) {
                setErrors((prev) => ({ ...prev, amountVnd: undefined }));
              }
            }}
            placeholder={t("finance.transactions.placeholders.amount")}
            aria-invalid={Boolean(errors.amountVnd) || undefined}
            aria-describedby={errors.amountVnd ? errId("amountVnd") : undefined}
            className="h-16 rounded-xl px-4 text-right text-[1.75rem] font-semibold tabular-nums"
          />
          {errors.amountVnd ? (
            <p
              id={errId("amountVnd")}
              className="text-[0.8125rem] text-danger"
            >
              {errors.amountVnd}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>{t("finance.transactions.fields.category")}</Label>
          <RadioGroup
            id={fieldId("categoryId")}
            value={categoryId}
            onValueChange={(nextId) => {
              setCategoryId(nextId);
              if (errors.categoryId) {
                setErrors((prev) => ({ ...prev, categoryId: undefined }));
              }
            }}
            aria-label={t("finance.transactions.fields.categoryGroupLabel")}
            aria-describedby={
              errors.categoryId ? errId("categoryId") : undefined
            }
          >
            {visibleCategories.map((cat) => {
              const selected = categoryId === cat.id;
              const IconComp = CATEGORY_ICON_COMPONENTS[cat.icon] ?? Sparkles;
              const isArchived = cat.archivedAt !== null;
              return (
                <RadioGroupItem
                  key={cat.id}
                  value={cat.id}
                  className={cn(
                    "inline-flex h-auto min-h-control w-auto max-w-full items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-[0.9375rem] whitespace-normal",
                    pillStateClass(selected),
                  )}
                >
                  <IconComp
                    aria-hidden="true"
                    className={cn(
                      "size-[18px] shrink-0",
                      selected ? "" : "text-ink-secondary",
                    )}
                    strokeWidth={1.75}
                  />
                  <span className="min-w-0 break-words">{cat.name}</span>
                  {isArchived ? (
                    <span
                      className={cn(
                        "ml-1 rounded-pill border px-2 text-xs font-normal",
                        selected
                          ? "border-current"
                          : "border-field text-ink-secondary",
                      )}
                    >
                      {t("finance.transactions.archivedBadge")}
                    </span>
                  ) : null}
                </RadioGroupItem>
              );
            })}
          </RadioGroup>
          {errors.categoryId ? (
            <p
              id={errId("categoryId")}
              className="text-[0.8125rem] text-danger"
            >
              {errors.categoryId}
            </p>
          ) : null}
        </div>

        <div>
          <Button
            type="button"
            variant="ghost"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((prev) => !prev)}
            className="h-auto min-h-control w-full cursor-pointer justify-start gap-1.5 rounded-control px-1 text-left text-sm font-normal text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
          >
            <ChevronToggle open={detailsOpen} className="size-5 shrink-0" />
            <span className="truncate">
              {t("finance.transactions.fields.moreDetails")}:{" "}
              {selectedWalletName} · {date}
              {time ? ` ${time}` : ""}
              {note
                ? ` · ${note}`
                : ` · ${t("finance.transactions.fields.note")}`}
            </span>
          </Button>

          {detailsOpen ? (
            <div className="mt-2 flex flex-col gap-3 rounded-xl border border-hairline bg-surface-base p-3">
              <div className="flex flex-col gap-1.5">
                <Label>{t("finance.transactions.fields.wallet")}</Label>
                <RadioGroup
                  id={fieldId("accountId")}
                  value={accountId}
                  onValueChange={(nextId) => {
                    setAccountId(nextId);
                    if (errors.accountId) {
                      setErrors((prev) => ({
                        ...prev,
                        accountId: undefined,
                      }));
                    }
                  }}
                  aria-label={t("finance.transactions.fields.walletGroupLabel")}
                  aria-describedby={
                    errors.accountId ? errId("accountId") : undefined
                  }
                >
                  {visibleWallets.map((w) => {
                    const selected = accountId === w.id;
                    const isArchived = w.archivedAt !== null;
                    return (
                      <RadioGroupItem
                        key={w.id}
                        value={w.id}
                        className={cn(
                          "inline-flex h-auto min-h-control w-auto max-w-full items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-[0.9375rem] whitespace-normal",
                          pillStateClass(selected),
                        )}
                      >
                        <span className="min-w-0 break-words">{w.name}</span>
                        {isArchived ? (
                          <span
                            className={cn(
                              "ml-1 rounded-pill border px-2 text-xs font-normal",
                              selected
                                ? "border-current"
                                : "border-field text-ink-secondary",
                            )}
                          >
                            {t("finance.transactions.archivedBadge")}
                          </span>
                        ) : null}
                      </RadioGroupItem>
                    );
                  })}
                </RadioGroup>
                {errors.accountId ? (
                  <p
                    id={errId("accountId")}
                    className="text-[0.8125rem] text-danger"
                  >
                    {errors.accountId}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={fieldId("date")}>
                    {t("finance.transactions.fields.date")}
                  </Label>
                  <DatePicker
                    id={fieldId("date")}
                    name="date"
                    value={date}
                    onChange={(nextDate) => {
                      setDate(nextDate);
                      if (errors.date) {
                        setErrors((prev) => ({ ...prev, date: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.date) || undefined}
                    aria-describedby={errors.date ? errId("date") : undefined}
                  />
                  {errors.date ? (
                    <p
                      id={errId("date")}
                      className="text-[0.8125rem] text-danger"
                    >
                      {errors.date}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={fieldId("time")}>
                    {t("finance.transactions.fields.time")}
                  </Label>
                  <div className="relative flex items-center">
                    <Input
                      id={fieldId("time")}
                      name="time"
                      type="time"
                      data-transaction-time-input=""
                      value={time}
                      onChange={(e) => {
                        setTime(e.target.value);
                        if (errors.time) {
                          setErrors((prev) => ({ ...prev, time: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.time) || undefined}
                      aria-describedby={errors.time ? errId("time") : undefined}
                      className={cn(
                        "h-control-lg rounded-lg tabular-nums",
                        time && "pr-11",
                      )}
                    />
                    {time ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        data-transaction-time-clear=""
                        aria-label={t("finance.transactions.fields.clearTime")}
                        onClick={() => {
                          setTime("");
                          if (errors.time) {
                            setErrors((prev) => ({ ...prev, time: undefined }));
                          }
                        }}
                        className="absolute right-0.5 size-control cursor-pointer rounded-control text-ink-secondary hover:bg-transparent hover:text-ink-primary"
                      >
                        <X
                          aria-hidden="true"
                          className="size-4"
                          strokeWidth={2}
                        />
                      </Button>
                    ) : null}
                  </div>
                  {errors.time ? (
                    <p
                      id={errId("time")}
                      className="text-[0.8125rem] text-danger"
                    >
                      {errors.time}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor={fieldId("note")}>
                  {t("finance.transactions.fields.note")}
                </Label>
                <Input
                  id={fieldId("note")}
                  name="note"
                  type="text"
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (errors.note) {
                      setErrors((prev) => ({ ...prev, note: undefined }));
                    }
                  }}
                  placeholder={t("finance.transactions.placeholders.note")}
                  aria-invalid={Boolean(errors.note) || undefined}
                  aria-describedby={errors.note ? errId("note") : undefined}
                  className="h-control rounded-xl"
                />
                {errors.note ? (
                  <p
                    id={errId("note")}
                    className="text-[0.8125rem] text-danger"
                  >
                    {errors.note}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </form>
    </Sheet>
  );
}
