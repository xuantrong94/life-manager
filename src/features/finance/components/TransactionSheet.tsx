"use client";

import { Check, ChevronDown, Sparkles } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState, useTransition } from "react";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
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
import { toLocalDate } from "@/lib/dates";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyAction, notifyError, notifyInfo } from "@/lib/notify";
import { CATEGORY_ICON_COMPONENTS } from "./CategorySheet";

const LAST_WALLET_STORAGE_KEY = "lm.finance.lastWallet";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chế độ sửa: truyền bản ghi Giao dịch cần sửa; không truyền là thêm mới. */
  transaction?: TransactionRecord | null;
  /** Ngày mặc định khi thêm mới (`YYYY-MM-DD`). */
  defaultDate?: string;
  /** Danh sách Ví (nếu đã có từ Server Component); nếu rỗng/không truyền khi mở ở trang khác sẽ dùng `wallets` hiện có hoặc nạp. */
  wallets?: readonly WalletRecord[];
  /** Danh sách Danh mục (nếu đã có từ Server Component). */
  categories?: readonly CategoryRecord[];
  onSaved?: (saved: TransactionRecord) => void;
};

type FieldErrors = Partial<
  Record<
    "kind" | "amountVnd" | "categoryId" | "accountId" | "date" | "note",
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

function readLastUsedWalletId(): string | null {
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
    note: "",
  };
}

/**
 * Sheet thêm hoặc sửa Giao dịch thu chi trong ≤ 3 thao tác (Story 3.2, FR-18, UX-DR3, UX-DR8):
 * - Nhóm radio Chi / Thu (`role="radiogroup"`, mặc định Chi)
 * - Ô Số tiền lớn (`inputMode="numeric"`, `data-autofocus`, tự chèn dấu chấm phân cách nghìn khi gõ/dán)
 * - Nhóm radio chip Danh mục lọc theo Chi / Thu (khi sửa Giao dịch có Danh mục đã ẩn thì vẫn hiển thị chip đã ẩn kèm nhãn `"đã ẩn"`)
 * - Phần `"Thêm chi tiết"` (mở rộng để chọn Ví, Ngày, Ghi chú; mặc định lấy Ví dùng gần nhất còn hoạt động và hôm nay)
 * - Nút Lưu dính đáy `requiresOnline`; lưu ở trang khác `/finance` hiện toast `"Đã lưu giao dịch"` kèm nút `"Xem"` tới `/finance?tab=transactions`.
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
  const pathname = usePathname();
  const router = useRouter();
  const isEdit = Boolean(transaction?.id);

  const init = buildInitialState(transaction, defaultDate, wallets);

  const [kind, setKind] = useState<TransactionKind>(init.kind);
  const [amountText, setAmountText] = useState(init.amountText);
  const [categoryId, setCategoryId] = useState(init.categoryId);
  const [accountId, setAccountId] = useState(init.accountId);
  const [date, setDate] = useState(init.date);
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
    setNote(next.note);
    setDetailsOpen(false);
    setErrors({});
  };

  // Danh sách Danh mục hiển thị cho loại hiện tại:
  // gồm mọi Danh mục đang hoạt động cùng loại + Danh mục gốc đã ẩn của Giao dịch đang sửa (nếu cùng loại)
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

  // Danh sách Ví hiển thị:
  // gồm mọi Ví đang hoạt động + Ví gốc đã ẩn của Giao dịch đang sửa (nếu có)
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
      note,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = (issue.path[0] as keyof FieldErrors | undefined) ?? "amountVnd";
        if (!nextErrors[field]) {
          const msg = issue.message.startsWith("finance.errors.")
            ? t(issue.message as ViKey)
            : issue.message;
          nextErrors[field] = msg;
        }
      }
      if (nextErrors.accountId || nextErrors.date || nextErrors.note) {
        setDetailsOpen(true);
      }
      setErrors(nextErrors);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }

    setErrors({});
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
      onSaved?.(res.data);
      onOpenChange(false);

      if (pathname === "/finance") {
        notifyInfo(t("finance.toasts.transactionSaved"));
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
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          {pending
            ? t("finance.transactions.sheet.saving")
            : t("common.save")}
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

        <div
          id={fieldId("kind")}
          role="radiogroup"
          aria-label={t("finance.transactions.fields.kindGroupLabel")}
          className="flex gap-2"
        >
          {KIND_OPTIONS.map((opt) => {
            const selected = kind === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleKindChange(opt.value)}
                className={`inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-pill border px-4 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  selected
                    ? "border-accent bg-card-green font-semibold text-ink-primary"
                    : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
                }`}
              >
                {selected ? (
                  <Check
                    aria-hidden="true"
                    className="size-4 text-accent"
                    strokeWidth={2.25}
                  />
                ) : null}
                <span>{t(opt.labelKey)}</span>
              </button>
            );
          })}
        </div>

        <div>
          <label
            htmlFor={fieldId("amountVnd")}
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            {t("finance.transactions.fields.amount")}
          </label>
          <input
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
            aria-describedby={
              errors.amountVnd ? errId("amountVnd") : undefined
            }
            className={`h-16 w-full rounded-xl border bg-surface-subtle px-4 text-right text-[1.75rem] font-semibold tabular-nums text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.amountVnd ? "border-danger" : "border-field"
            }`}
          />
          {errors.amountVnd ? (
            <p
              id={errId("amountVnd")}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {errors.amountVnd}
            </p>
          ) : null}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("finance.transactions.fields.category")}
          </span>
          <div
            id={fieldId("categoryId")}
            role="radiogroup"
            aria-label={t("finance.transactions.fields.categoryGroupLabel")}
            aria-describedby={
              errors.categoryId ? errId("categoryId") : undefined
            }
            tabIndex={-1}
            className="flex flex-wrap gap-2"
          >
            {visibleCategories.map((cat) => {
              const selected = categoryId === cat.id;
              const IconComp = CATEGORY_ICON_COMPONENTS[cat.icon] ?? Sparkles;
              const isArchived = cat.archivedAt !== null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setCategoryId(cat.id);
                    if (errors.categoryId) {
                      setErrors((prev) => ({
                        ...prev,
                        categoryId: undefined,
                      }));
                    }
                  }}
                  className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-pill border px-3.5 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected
                      ? "border-accent bg-card-green font-semibold text-ink-primary"
                      : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
                  }`}
                >
                  <IconComp
                    aria-hidden="true"
                    className={`size-[18px] ${
                      selected ? "text-accent" : "text-ink-secondary"
                    }`}
                    strokeWidth={1.75}
                  />
                  <span>{cat.name}</span>
                  {isArchived ? (
                    <span className="ml-1 rounded-pill border border-field px-2 text-xs font-normal text-ink-secondary">
                      {t("finance.transactions.archivedBadge")}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          {errors.categoryId ? (
            <p
              id={errId("categoryId")}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {errors.categoryId}
            </p>
          ) : null}
        </div>

        <div>
          <button
            type="button"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((prev) => !prev)}
            className="inline-flex min-h-11 w-full cursor-pointer items-center gap-1.5 rounded-control text-left text-sm text-ink-secondary outline-none hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronDown
              aria-hidden="true"
              className={`size-5 shrink-0 transition-transform ${
                detailsOpen ? "rotate-180" : ""
              }`}
              strokeWidth={1.75}
            />
            <span className="truncate">
              {t("finance.transactions.fields.moreDetails")}:{" "}
              {selectedWalletName} · {date}
              {note ? ` · ${note}` : ` · ${t("finance.transactions.fields.note")}`}
            </span>
          </button>

          {detailsOpen ? (
            <div className="mt-2 flex flex-col gap-3 rounded-xl border border-hairline bg-surface-base p-3">
              <div>
                <span className="mb-1.5 block text-sm font-medium text-ink-primary">
                  {t("finance.transactions.fields.wallet")}
                </span>
                <div
                  id={fieldId("accountId")}
                  role="radiogroup"
                  aria-label={t("finance.transactions.fields.walletGroupLabel")}
                  aria-describedby={
                    errors.accountId ? errId("accountId") : undefined
                  }
                  tabIndex={-1}
                  className="flex flex-wrap gap-2"
                >
                  {visibleWallets.map((w) => {
                    const selected = accountId === w.id;
                    const isArchived = w.archivedAt !== null;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setAccountId(w.id);
                          if (errors.accountId) {
                            setErrors((prev) => ({
                              ...prev,
                              accountId: undefined,
                            }));
                          }
                        }}
                        className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-pill border px-3.5 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          selected
                            ? "border-accent bg-card-green font-semibold text-ink-primary"
                            : "border-field bg-surface-base font-normal text-ink-primary hover:bg-surface-subtle"
                        }`}
                      >
                        {selected ? (
                          <Check
                            aria-hidden="true"
                            className="size-4 text-accent"
                            strokeWidth={2.25}
                          />
                        ) : null}
                        <span>{w.name}</span>
                        {isArchived ? (
                          <span className="ml-1 rounded-pill border border-field px-2 text-xs font-normal text-ink-secondary">
                            {t("finance.transactions.archivedBadge")}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                {errors.accountId ? (
                  <p
                    id={errId("accountId")}
                    className="mt-1.5 text-[0.8125rem] text-danger"
                  >
                    {errors.accountId}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor={fieldId("date")}
                  className="mb-1.5 block text-sm font-medium text-ink-primary"
                >
                  {t("finance.transactions.fields.date")}
                </label>
                <input
                  id={fieldId("date")}
                  name="date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) {
                      setErrors((prev) => ({ ...prev, date: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.date) || undefined}
                  aria-describedby={errors.date ? errId("date") : undefined}
                  className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    errors.date ? "border-danger" : "border-field"
                  }`}
                />
                {errors.date ? (
                  <p
                    id={errId("date")}
                    className="mt-1.5 text-[0.8125rem] text-danger"
                  >
                    {errors.date}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor={fieldId("note")}
                  className="mb-1.5 block text-sm font-medium text-ink-primary"
                >
                  {t("finance.transactions.fields.note")}
                </label>
                <input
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
                  className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    errors.note ? "border-danger" : "border-field"
                  }`}
                />
                {errors.note ? (
                  <p
                    id={errId("note")}
                    className="mt-1.5 text-[0.8125rem] text-danger"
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
