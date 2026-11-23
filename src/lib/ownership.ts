import { and, eq, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { z } from "zod";

/** Bảng nghiệp vụ có chủ sở hữu (AD-1): luôn có `userId` (và `id` tùy chọn khi `userId` là khóa chính). */
type OwnedTable = { userId: PgColumn };
type OwnedIdTable = { userId: PgColumn; id: PgColumn };

/** Điều kiện lọc theo chủ sở hữu; dùng trong mọi `where` của query và action. */
export function ownedBy(table: OwnedTable, userId: string): SQL {
  return eq(table.userId, userId);
}

/** Điều kiện chọn đúng một bản ghi của chủ sở hữu: id của người khác cho kết quả rỗng như id không tồn tại. */
export function ownedById(table: OwnedIdTable, userId: string, id: string): SQL {
  return and(ownedBy(table, userId), eq(table.id, id)) as SQL;
}

/** id bản ghi từ client: kiểm UUID trước khi chạm DB; thông báo là khóa vi.ts (đổi sang chữ ở nơi hiển thị). */
export const idSchema = z.uuid("common.errors.invalidId");
