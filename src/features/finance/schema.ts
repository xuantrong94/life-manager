import { z } from "zod";
import { idSchema } from "@/lib/ownership";
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  type CategoryColor,
  type CategoryIcon,
  type CategoryKind,
  normalizeFinanceName,
  type WalletKind,
} from "./logic";

const WALLET_KIND_VALUES: readonly WalletKind[] = ["cash", "bank", "other"];
const CATEGORY_KIND_VALUES: readonly CategoryKind[] = ["expense", "income"];

export type FinanceTab = "wallets" | "categories";

function firstParam(
  value: string | string[] | undefined | null,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return typeof value === "string" ? value : undefined;
}

/**
 * Đọc tham số URL `?tab=wallets|categories` trên trang `/finance`:
 * mặc định là `"wallets"`, giá trị lạ rơi về `"wallets"`.
 */
export function parseFinanceTab(
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | null
    | undefined,
): FinanceTab {
  let raw: string | undefined;
  if (searchParams instanceof URLSearchParams) {
    raw = searchParams.get("tab") ?? undefined;
  } else if (searchParams && typeof searchParams === "object") {
    raw = firstParam(searchParams.tab);
  }
  return raw === "categories" ? "categories" : "wallets";
}

const nameFieldSchema = z
  .string({ error: "finance.errors.nameLength" })
  .transform((v) => normalizeFinanceName(v))
  .refine((v) => v.length >= 1 && v.length <= 40, {
    message: "finance.errors.nameLength",
  });

const walletKindSchema = z
  .string({ error: "finance.errors.walletKindInvalid" })
  .trim()
  .refine(
    (v): v is WalletKind =>
      (WALLET_KIND_VALUES as readonly string[]).includes(v),
    { message: "finance.errors.walletKindInvalid" },
  );

const categoryKindSchema = z
  .string({ error: "finance.errors.categoryKindInvalid" })
  .trim()
  .refine(
    (v): v is CategoryKind =>
      (CATEGORY_KIND_VALUES as readonly string[]).includes(v),
    { message: "finance.errors.categoryKindInvalid" },
  );

const categoryIconSchema = z
  .string({ error: "finance.errors.categoryIconInvalid" })
  .trim()
  .refine(
    (v): v is CategoryIcon =>
      (CATEGORY_ICONS as readonly string[]).includes(v),
    { message: "finance.errors.categoryIconInvalid" },
  );

const categoryColorSchema = z
  .string({ error: "finance.errors.categoryColorInvalid" })
  .trim()
  .refine(
    (v): v is CategoryColor =>
      (CATEGORY_COLORS as readonly string[]).includes(v),
    { message: "finance.errors.categoryColorInvalid" },
  );

export const walletSchema = z.object({
  name: nameFieldSchema,
  kind: walletKindSchema,
});

export const updateWalletSchema = walletSchema.extend({
  id: idSchema,
});

export const categorySchema = z.object({
  name: nameFieldSchema,
  kind: categoryKindSchema,
  icon: categoryIconSchema,
  color: categoryColorSchema,
});

export const updateCategorySchema = z.object({
  id: idSchema,
  name: nameFieldSchema,
  icon: categoryIconSchema,
  color: categoryColorSchema,
});

export const archiveSchema = z.object({
  id: idSchema,
  archived: z.boolean({ error: "finance.toasts.saveFailed" }),
});

export type WalletInput = z.infer<typeof walletSchema>;
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ArchiveInput = z.infer<typeof archiveSchema>;
