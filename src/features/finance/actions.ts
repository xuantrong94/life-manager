"use server";

import { revalidatePath } from "next/cache";
import { finAccounts, finCategories } from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t, type ViKey } from "@/lib/i18n/vi";
import { ownedBy, ownedById } from "@/lib/ownership";
import {
  canArchiveWallet,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  type CategoryColor,
  type CategoryIcon,
  type CategoryKind,
  type CategoryRecord,
  isDuplicateName,
  type WalletKind,
  type WalletRecord,
} from "./logic";
import {
  archiveSchema,
  categorySchema,
  updateCategorySchema,
  updateWalletSchema,
  walletSchema,
} from "./schema";

const MAX_WALLETS_PER_USER = 30;
const MAX_CATEGORIES_PER_USER = 100;

async function revalidateFinancePage() {
  try {
    revalidatePath("/finance");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

function firstErrorMessage(issues: { message: string }[]): string {
  const key = issues[0]?.message;
  if (key && key.startsWith("finance.errors.")) {
    return t(key as ViKey);
  }
  if (key === "common.errors.invalidId") {
    return t("common.errors.invalidId");
  }
  return t("finance.toasts.saveFailed");
}

const walletReturning = {
  id: finAccounts.id,
  name: finAccounts.name,
  kind: finAccounts.kind,
  archivedAt: finAccounts.archivedAt,
  createdAt: finAccounts.createdAt,
};

const categoryReturning = {
  id: finCategories.id,
  name: finCategories.name,
  kind: finCategories.kind,
  icon: finCategories.icon,
  color: finCategories.color,
  archivedAt: finCategories.archivedAt,
  createdAt: finCategories.createdAt,
};

function normalizeWalletRow(row: {
  id: string;
  name: string;
  kind: string;
  archivedAt: Date | null;
  createdAt: Date;
}): WalletRecord {
  const kind: WalletKind =
    row.kind === "bank" || row.kind === "other" ? row.kind : "cash";
  return {
    id: row.id,
    name: row.name,
    kind,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
  };
}

function normalizeCategoryRow(row: {
  id: string;
  name: string;
  kind: string;
  icon: string;
  color: string;
  archivedAt: Date | null;
  createdAt: Date;
}): CategoryRecord {
  const kind: CategoryKind = row.kind === "income" ? "income" : "expense";
  const icon: CategoryIcon = (
    CATEGORY_ICONS as readonly string[]
  ).includes(row.icon)
    ? (row.icon as CategoryIcon)
    : "sparkles";
  const color: CategoryColor = (
    CATEGORY_COLORS as readonly string[]
  ).includes(row.color)
    ? (row.color as CategoryColor)
    : "green";
  return {
    id: row.id,
    name: row.name,
    kind,
    icon,
    color,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
  };
}

/**
 * Tạo một Ví mới cho người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2):
 * kiểm Zod `walletSchema`, giới hạn tối đa 30 Ví/người dùng và tên không trùng (kể cả Ví đã ẩn).
 */
export async function createWalletAction(
  input: unknown,
): Promise<ActionResult<WalletRecord>> {
  return safeAction(async (user) => {
    const parsed = walletSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({ id: finAccounts.id, name: finAccounts.name })
        .from(finAccounts)
        .where(ownedBy(finAccounts, user.id));

      if (existing.length >= MAX_WALLETS_PER_USER) {
        return fail(t("finance.errors.walletLimitReached"));
      }
      if (isDuplicateName(existing, parsed.data.name)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [created] = await db
        .insert(finAccounts)
        .values({
          userId: user.id,
          name: parsed.data.name,
          kind: parsed.data.kind,
        })
        .returning(walletReturning);

      if (!created) return fail(t("finance.toasts.saveFailed"));
      await revalidateFinancePage();
      return ok(normalizeWalletRow(created));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Cập nhật tên và loại của một Ví thuộc người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2).
 */
export async function updateWalletAction(
  input: unknown,
): Promise<ActionResult<WalletRecord>> {
  return safeAction(async (user) => {
    const parsed = updateWalletSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({ id: finAccounts.id, name: finAccounts.name })
        .from(finAccounts)
        .where(ownedBy(finAccounts, user.id));

      if (!existing.some((w) => w.id === parsed.data.id)) {
        return fail(t("common.errors.notFound"));
      }
      if (isDuplicateName(existing, parsed.data.name, parsed.data.id)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [updated] = await db
        .update(finAccounts)
        .set({
          name: parsed.data.name,
          kind: parsed.data.kind,
          updatedAt: new Date(),
        })
        .where(ownedById(finAccounts, user.id, parsed.data.id))
        .returning(walletReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeWalletRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Đặt trạng thái ẩn/hiện tuyệt đối (`archived_at`) cho một Ví thuộc người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2):
 * từ chối nếu người dùng cố ẩn Ví đang hoạt động cuối cùng.
 */
export async function setWalletArchivedAction(
  input: unknown,
): Promise<ActionResult<WalletRecord>> {
  return safeAction(async (user) => {
    const parsed = archiveSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select(walletReturning)
        .from(finAccounts)
        .where(ownedBy(finAccounts, user.id));

      const target = existing.find((w) => w.id === parsed.data.id);
      if (!target) {
        return fail(t("common.errors.notFound"));
      }
      if (
        parsed.data.archived &&
        !canArchiveWallet(existing, parsed.data.id)
      ) {
        return fail(t("finance.errors.cannotArchiveLastWallet"));
      }

      const nextArchivedAt = parsed.data.archived
        ? (target.archivedAt ?? new Date())
        : null;

      const [updated] = await db
        .update(finAccounts)
        .set({
          archivedAt: nextArchivedAt,
          updatedAt: new Date(),
        })
        .where(ownedById(finAccounts, user.id, parsed.data.id))
        .returning(walletReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeWalletRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Tạo một Danh mục thu/chi mới cho người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2):
 * kiểm Zod `categorySchema`, giới hạn tối đa 100 Danh mục/người dùng và tên không trùng trong cùng loại (`expense` / `income`).
 */
export async function createCategoryAction(
  input: unknown,
): Promise<ActionResult<CategoryRecord>> {
  return safeAction(async (user) => {
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({
          id: finCategories.id,
          name: finCategories.name,
          kind: finCategories.kind,
        })
        .from(finCategories)
        .where(ownedBy(finCategories, user.id));

      if (existing.length >= MAX_CATEGORIES_PER_USER) {
        return fail(t("finance.errors.categoryLimitReached"));
      }
      const sameKind = existing.filter((c) => c.kind === parsed.data.kind);
      if (isDuplicateName(sameKind, parsed.data.name)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [created] = await db
        .insert(finCategories)
        .values({
          userId: user.id,
          name: parsed.data.name,
          kind: parsed.data.kind,
          icon: parsed.data.icon,
          color: parsed.data.color,
        })
        .returning(categoryReturning);

      if (!created) return fail(t("finance.toasts.saveFailed"));
      await revalidateFinancePage();
      return ok(normalizeCategoryRow(created));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Cập nhật tên, biểu tượng và màu của một Danh mục thuộc người dùng đang đăng nhập (không đổi loại thu/chi) (Story 3.1, FR-19, AD-1, AD-2).
 */
export async function updateCategoryAction(
  input: unknown,
): Promise<ActionResult<CategoryRecord>> {
  return safeAction(async (user) => {
    const parsed = updateCategorySchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const existing = await db
        .select({
          id: finCategories.id,
          name: finCategories.name,
          kind: finCategories.kind,
        })
        .from(finCategories)
        .where(ownedBy(finCategories, user.id));

      const target = existing.find((c) => c.id === parsed.data.id);
      if (!target) {
        return fail(t("common.errors.notFound"));
      }

      const sameKind = existing.filter((c) => c.kind === target.kind);
      if (isDuplicateName(sameKind, parsed.data.name, parsed.data.id)) {
        return fail(t("finance.errors.duplicateName"));
      }

      const [updated] = await db
        .update(finCategories)
        .set({
          name: parsed.data.name,
          icon: parsed.data.icon,
          color: parsed.data.color,
          updatedAt: new Date(),
        })
        .where(ownedById(finCategories, user.id, parsed.data.id))
        .returning(categoryReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeCategoryRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}

/**
 * Đặt trạng thái ẩn/hiện tuyệt đối (`archived_at`) cho một Danh mục thuộc người dùng đang đăng nhập (Story 3.1, FR-19, AD-1, AD-2).
 */
export async function setCategoryArchivedAction(
  input: unknown,
): Promise<ActionResult<CategoryRecord>> {
  return safeAction(async (user) => {
    const parsed = archiveSchema.safeParse(input);
    if (!parsed.success) {
      return fail(firstErrorMessage(parsed.error.issues));
    }
    try {
      const [target] = await db
        .select(categoryReturning)
        .from(finCategories)
        .where(ownedById(finCategories, user.id, parsed.data.id));

      if (!target) {
        return fail(t("common.errors.notFound"));
      }

      const nextArchivedAt = parsed.data.archived
        ? (target.archivedAt ?? new Date())
        : null;

      const [updated] = await db
        .update(finCategories)
        .set({
          archivedAt: nextArchivedAt,
          updatedAt: new Date(),
        })
        .where(ownedById(finCategories, user.id, parsed.data.id))
        .returning(categoryReturning);

      if (!updated) return fail(t("common.errors.notFound"));
      await revalidateFinancePage();
      return ok(normalizeCategoryRow(updated));
    } catch {
      return fail(t("finance.toasts.saveFailed"));
    }
  });
}
