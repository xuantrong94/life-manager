import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  smallint,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { RecipeIngredient, RecipeStep } from "../features/meals/logic";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  ...timestamps,
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  ...timestamps,
});

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", {
    withTimezone: true,
  }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
    withTimezone: true,
  }),
  scope: text("scope"),
  password: text("password"),
  ...timestamps,
});

export const verifications = pgTable("verifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ...timestamps,
});

export const userSettings = pgTable("user_settings", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  theme: text("theme").notNull().default("system"),
  ...timestamps,
});

export const todos = pgTable(
  "todos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    dueDate: date("due_date").notNull(),
    dueTime: time("due_time"),
    durationMin: integer("duration_min"),
    tag: text("tag"),
    repeat: text("repeat"),
    repeatDays: integer("repeat_days").array(),
    repeatUntil: date("repeat_until"),
    sortOrder: integer("sort_order"),
    done: boolean("done").notNull().default(false),
    doneAt: timestamp("done_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("todos_user_id_due_date_idx").on(table.userId, table.dueDate),
  ],
);

export const todoCompletions = pgTable(
  "todo_completions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    todoId: uuid("todo_id")
      .notNull()
      .references(() => todos.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("todo_completions_todo_id_date_unique").on(table.todoId, table.date),
    index("todo_completions_user_id_date_idx").on(table.userId, table.date),
  ],
);

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    startTime: time("start_time"),
    endTime: time("end_time"),
    allDay: boolean("all_day").notNull().default(false),
    color: text("color").notNull().default("green"),
    note: text("note"),
    repeat: text("repeat"),
    repeatDays: integer("repeat_days").array(),
    repeatUntil: date("repeat_until"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("events_user_id_start_date_idx").on(table.userId, table.startDate),
  ],
);

export const finAccounts = pgTable(
  "fin_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: text("kind").notNull(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [index("fin_accounts_user_id_idx").on(table.userId)],
);

export const finCategories = pgTable(
  "fin_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: text("kind").notNull(),
    icon: text("icon").notNull(),
    color: text("color").notNull(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [index("fin_categories_user_id_idx").on(table.userId)],
);

export const finTransactions = pgTable(
  "fin_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: uuid("account_id")
      .notNull()
      .references(() => finAccounts.id, { onDelete: "restrict" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => finCategories.id, { onDelete: "restrict" }),
    kind: text("kind").notNull(),
    amountVnd: bigint("amount_vnd", { mode: "number" }).notNull(),
    date: date("date").notNull(),
    time: time("time"),
    note: text("note"),
    billPaymentId: uuid("bill_payment_id").references(
      (): AnyPgColumn => finBillPayments.id,
      { onDelete: "set null" },
    ),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("fin_transactions_user_id_date_idx").on(table.userId, table.date),
    index("fin_transactions_user_id_category_id_date_idx").on(
      table.userId,
      table.categoryId,
      table.date,
    ),
  ],
);

export const finBudgets = pgTable(
  "fin_budgets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    month: date("month").notNull(),
    categoryId: uuid("category_id").references(() => finCategories.id, {
      onDelete: "restrict",
    }),
    limitVnd: bigint("limit_vnd", { mode: "number" }).notNull(),
    ...timestamps,
  },
  (table) => [
    index("fin_budgets_user_id_month_idx").on(table.userId, table.month),
    uniqueIndex("fin_budgets_user_id_month_total_unique")
      .on(table.userId, table.month)
      .where(sql`${table.categoryId} IS NULL`),
    uniqueIndex("fin_budgets_user_id_month_category_unique")
      .on(table.userId, table.month, table.categoryId)
      .where(sql`${table.categoryId} IS NOT NULL`),
  ],
);

export const finBills = pgTable(
  "fin_bills",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    amountVnd: bigint("amount_vnd", { mode: "number" }).notNull(),
    recurrence: text("recurrence").notNull(),
    nextDue: date("next_due").notNull(),
    note: text("note"),
    ...timestamps,
  },
  (table) => [
    index("fin_bills_user_id_next_due_idx").on(table.userId, table.nextDue),
  ],
);

export const finBillPayments = pgTable(
  "fin_bill_payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    billId: uuid("bill_id").references(() => finBills.id, {
      onDelete: "set null",
    }),
    billName: text("bill_name").notNull(),
    amountVnd: bigint("amount_vnd", { mode: "number" }).notNull(),
    dueDate: date("due_date").notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
    transactionId: uuid("transaction_id").references(
      (): AnyPgColumn => finTransactions.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("fin_bill_payments_user_id_paid_at_idx").on(
      table.userId,
      table.paidAt,
    ),
    uniqueIndex("fin_bill_payments_bill_id_due_date_unique")
      .on(table.billId, table.dueDate)
      .where(sql`${table.billId} IS NOT NULL`),
  ],
);

export const finSavingsGoals = pgTable(
  "fin_savings_goals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    targetVnd: bigint("target_vnd", { mode: "number" }).notNull(),
    currentVnd: bigint("current_vnd", { mode: "number" }).notNull().default(0),
    deadline: date("deadline"),
    ...timestamps,
  },
  (table) => [index("fin_savings_goals_user_id_idx").on(table.userId)],
);

/** Thói quen (Story 4.1, data-model mục 5). `target_value` của Kiểu `duration` tính bằng phút. */
export const habits = pgTable(
  "habits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: text("kind").notNull(),
    preset: text("preset").notNull().default("custom"),
    period: text("period").notNull(),
    targetValue: numeric("target_value", { mode: "number" }).notNull(),
    unit: text("unit").notNull(),
    color: text("color").notNull(),
    icon: text("icon").notNull(),
    showInTodo: boolean("show_in_todo").notNull().default(true),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [index("habits_user_id_idx").on(table.userId)],
);

/** Bản ghi: một lần thực hiện Thói quen trong một ngày (Story 4.2, FR-27). */
export const habitLogs = pgTable(
  "habit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    habitId: uuid("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    /** Số nguyên dương: phút với Kiểu `duration`, 1 với `check`. */
    value: integer("value").notNull(),
    note: text("note"),
    ...timestamps,
  },
  (table) => [
    index("habit_logs_user_habit_date_idx").on(
      table.userId,
      table.habitId,
      table.date,
    ),
    check("habit_logs_value_positive", sql`${table.value} > 0`),
    check(
      "habit_logs_note_length",
      sql`${table.note} is null or char_length(${table.note}) <= 200`,
    ),
  ],
);

/** Mục theo dõi của Thói quen: Bài tập (Story 4.5, FR-30). Cột của sách thêm ở Story 4.6. */
export const habitItems = pgTable(
  "habit_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    habitId: uuid("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    status: text("status").notNull().default("todo"),
    dueDate: date("due_date", { mode: "string" }),
    /** Xóa mềm để Hoàn tác khôi phục đúng `id`. */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("habit_items_user_habit_status_idx").on(
      table.userId,
      table.habitId,
      table.status,
    ),
    index("habit_items_user_due_idx").on(table.userId, table.dueDate),
    check(
      "habit_items_status_valid",
      sql`${table.status} in ('todo', 'doing', 'done')`,
    ),
    check(
      "habit_items_title_length",
      sql`char_length(${table.title}) between 1 and 120`,
    ),
  ],
);

/**
 * Công thức dùng chung (Story 5.1, FR-34; AD-1 loại dùng chung): ai đăng nhập cũng đọc được,
 * chỉ `userId` (người tạo) được ghi. Tài khoản bị xóa thì `userId` thành null: vẫn đọc được, không ai sửa.
 */
export const mealRecipes = pgTable(
  "meal_recipes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    /** Tên đã bỏ dấu, chữ thường, dùng để tìm. */
    searchName: text("search_name").notNull(),
    servings: integer("servings").notNull(),
    dishType: text("dish_type").notNull(),
    ingredients: jsonb("ingredients").$type<RecipeIngredient[]>().notNull(),
    steps: jsonb("steps").$type<RecipeStep[]>().notNull(),
    thumbnailImageId: uuid("thumbnail_image_id").references(
      (): AnyPgColumn => mealRecipeImages.id,
      { onDelete: "set null" },
    ),
    totalMinutes: integer("total_minutes"),
    activeMinutes: integer("active_minutes"),
    effort: text("effort").notNull(),
    keeps: text("keeps").notNull(),
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    sourceUrl: text("source_url"),
    /** Link đã chuẩn hóa để chống trùng. */
    sourceKey: text("source_key"),
    copiedFromId: uuid("copied_from_id").references(
      (): AnyPgColumn => mealRecipes.id,
      { onDelete: "set null" },
    ),
    /** Xóa mềm để Hoàn tác khôi phục đúng `id`. */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("meal_recipes_user_idx").on(table.userId),
    index("meal_recipes_created_idx").on(table.createdAt),
    uniqueIndex("meal_recipes_source_key_uq")
      .on(table.sourceKey)
      .where(sql`${table.deletedAt} is null`),
    check(
      "meal_recipes_name_length",
      sql`char_length(${table.name}) between 1 and 80`,
    ),
    check(
      "meal_recipes_servings_range",
      sql`${table.servings} between 1 and 100`,
    ),
    check(
      "meal_recipes_dish_type_valid",
      sql`${table.dishType} in ('starch', 'savory', 'soup', 'vegetable', 'one_bowl', 'snack')`,
    ),
    check(
      "meal_recipes_effort_valid",
      sql`${table.effort} in ('quick', 'medium', 'elaborate')`,
    ),
    check(
      "meal_recipes_keeps_valid",
      sql`${table.keeps} in ('keeps', 'eat_fresh')`,
    ),
  ],
);

/** Ảnh của công thức (ảnh đại diện và ảnh từng bước, Story 5.13). Lưu nhị phân trong Postgres; truy vấn danh sách không chọn cột bytea. */
export const mealRecipeImages = pgTable(
  "meal_recipe_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    recipeId: uuid("recipe_id")
      .notNull()
      .references(() => mealRecipes.id, { onDelete: "cascade" }),
    data: bytea("data").notNull(),
    thumb: bytea("thumb"),
    mime: text("mime").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    bytes: integer("bytes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("meal_recipe_images_recipe_idx").on(table.recipeId),
    check(
      "meal_recipe_images_mime_valid",
      sql`${table.mime} in ('image/jpeg', 'image/png', 'image/webp')`,
    ),
    check("meal_recipe_images_bytes_positive", sql`${table.bytes} > 0`),
  ],
);

/** Một lượt lấy công thức từ link (Story 5.7): chỉ để đếm hạn mức, không lưu link hay nội dung. */
export const mealImportAttempts = pgTable(
  "meal_import_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("meal_import_attempts_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
  ],
);

/** Một lượt hỏi AI khu vực Thực đơn (5.10 gợi ý món, 5.11 lập nháp): chỉ lưu loại và thời điểm để đếm hạn mức chung 10 lượt/24 giờ. */
export const mealAiAttempts = pgTable(
  "meal_ai_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("suggest"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("meal_ai_attempts_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
    check(
      "meal_ai_attempts_kind_valid",
      sql`${table.kind} in ('suggest', 'plan')`,
    ),
  ],
);

/** Hồ sơ sức khỏe riêng tư để tính hoặc lưu mức calo khuyến nghị mỗi ngày; mỗi người tối đa một dòng. */
export const mealHealthProfiles = pgTable(
  "meal_health_profiles",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    birthYear: integer("birth_year"),
    sex: text("sex"),
    heightCm: numeric("height_cm", { mode: "number" }),
    weightKg: numeric("weight_kg", { mode: "number" }),
    activityLevel: text("activity_level"),
    targetKcal: integer("target_kcal").notNull(),
    targetSource: text("target_source").notNull(),
    ...timestamps,
  },
  (table) => [
    check(
      "meal_health_profiles_source_valid",
      sql`${table.targetSource} in ('manual', 'computed')`,
    ),
    check(
      "meal_health_profiles_sex_valid",
      sql`${table.sex} is null or ${table.sex} in ('female', 'male')`,
    ),
    check(
      "meal_health_profiles_activity_valid",
      sql`${table.activityLevel} is null or ${table.activityLevel} in ('sedentary', 'light', 'moderate', 'very', 'extra')`,
    ),
    check(
      "meal_health_profiles_height_range",
      sql`${table.heightCm} is null or (${table.heightCm} >= 100 and ${table.heightCm} <= 250)`,
    ),
    check(
      "meal_health_profiles_weight_range",
      sql`${table.weightKg} is null or (${table.weightKg} >= 30 and ${table.weightKg} <= 300)`,
    ),
    check("meal_health_profiles_target_positive", sql`${table.targetKcal} > 0`),
    check(
      "meal_health_profiles_source_fields",
      sql`(${table.targetSource} = 'computed' and ${table.birthYear} is not null and ${table.sex} is not null and ${table.heightCm} is not null and ${table.weightKg} is not null and ${table.activityLevel} is not null) or (${table.targetSource} = 'manual' and ${table.birthYear} is null and ${table.sex} is null and ${table.heightCm} is null and ${table.weightKg} is null and ${table.activityLevel} is null and ${table.targetKcal} between 800 and 6000)`,
    ),
  ],
);

/** Phòng Nấu cùng nhau (Story 5.12, FR-48): tối đa 8 thành viên, mỗi người tối đa 1 Phòng, mã mời 7 ngày. */
export const mealRooms = pgTable(
  "meal_rooms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    inviteCode: text("invite_code").unique(),
    inviteExpiresAt: timestamp("invite_expires_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("meal_rooms_owner_idx").on(table.ownerId),
    check(
      "meal_rooms_name_length",
      sql`char_length(${table.name}) between 1 and 60`,
    ),
  ],
);

/** Thành viên Phòng Nấu cùng nhau; `userId` duy nhất để mỗi người thuộc tối đa một Phòng. */
export const mealRoomMembers = pgTable(
  "meal_room_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => mealRooms.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("meal_room_members_room_idx").on(table.roomId)],
);

/** Thực đơn tuần riêng tư (`roomId` null) hoặc của Phòng (`roomId` not null); mỗi tuần một thực đơn mỗi bên. */
export const mealPlans = pgTable(
  "meal_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roomId: uuid("room_id").references(() => mealRooms.id, {
      onDelete: "cascade",
    }),
    weekStart: date("week_start").notNull(),
    mode: text("mode").notNull(),
    weekendComplex: boolean("weekend_complex").notNull().default(true),
    people: smallint("people").notNull().default(2),
    busyDays: smallint("busy_days")
      .array()
      .notNull()
      .default(sql`'{1,2,3,4,5}'::smallint[]`),
    status: text("status").notNull().default("draft"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("meal_plans_user_week_uq")
      .on(table.userId, table.weekStart)
      .where(sql`${table.roomId} is null`),
    uniqueIndex("meal_plans_room_week_uq")
      .on(table.roomId, table.weekStart)
      .where(sql`${table.roomId} is not null`),
    check(
      "meal_plans_mode_valid",
      sql`${table.mode} in ('simple_dinner', 'simple_morning', 'complex')`,
    ),
    check(
      "meal_plans_status_valid",
      sql`${table.status} in ('draft', 'approved')`,
    ),
    check("meal_plans_people_range", sql`${table.people} between 1 and 20`),
    check(
      "meal_plans_week_start_monday",
      sql`extract(isodow from ${table.weekStart}) = 1`,
    ),
  ],
);

/** Từng món trong Thực đơn tuần; `cookGroup` nối cặp bữa dùng chung một lần nấu. */
export const mealPlanItems = pgTable(
  "meal_plan_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planId: uuid("plan_id")
      .notNull()
      .references(() => mealPlans.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    slot: text("slot").notNull(),
    recipeId: uuid("recipe_id")
      .notNull()
      .references(() => mealRecipes.id),
    servings: smallint("servings").notNull(),
    cookGroup: text("cook_group"),
    position: smallint("position").notNull().default(0),
  },
  (table) => [
    index("meal_plan_items_plan_date_slot_idx").on(
      table.planId,
      table.date,
      table.slot,
    ),
    index("meal_plan_items_user_idx").on(table.userId),
    check(
      "meal_plan_items_slot_valid",
      sql`${table.slot} in ('lunch', 'dinner', 'snack')`,
    ),
    check(
      "meal_plan_items_servings_range",
      sql`${table.servings} between 1 and 100`,
    ),
  ],
);

/** Danh sách đi chợ riêng tư (`roomId` null) hoặc của Phòng (`roomId` not null), tối đa 14 ngày, tối đa 10 danh sách. */
export const mealShoppingLists = pgTable(
  "meal_shopping_lists",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roomId: uuid("room_id").references(() => mealRooms.id, {
      onDelete: "cascade",
    }),
    name: text("name").notNull(),
    dateFrom: date("date_from").notNull(),
    dateTo: date("date_to").notNull(),
    ...timestamps,
  },
  (table) => [
    index("meal_shopping_lists_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
    index("meal_shopping_lists_room_created_idx").on(
      table.roomId,
      table.createdAt,
    ),
    check(
      "meal_shopping_lists_name_length",
      sql`char_length(${table.name}) between 1 and 80`,
    ),
    check(
      "meal_shopping_lists_date_range",
      sql`${table.dateTo} >= ${table.dateFrom} and (${table.dateTo} - ${table.dateFrom}) < 14`,
    ),
  ],
);

/** Từng mục cần mua trong Danh sách đi chợ; `claimedBy` lưu người nhận mua trong Phòng. */
export const mealShoppingItems = pgTable(
  "meal_shopping_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    listId: uuid("list_id")
      .notNull()
      .references(() => mealShoppingLists.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    nameKey: text("name_key").notNull(),
    qty: numeric("qty", { mode: "number" }),
    unit: text("unit").notNull().default(""),
    group: text("group").notNull().default("other"),
    source: text("source").notNull().default("auto"),
    bought: boolean("bought").notNull().default(false),
    boughtQty: numeric("bought_qty", { mode: "number" }),
    claimedBy: uuid("claimed_by").references(() => users.id, {
      onDelete: "set null",
    }),
    claimedAt: timestamp("claimed_at", { withTimezone: true }),
    position: smallint("position").notNull().default(0),
  },
  (table) => [
    index("meal_shopping_items_list_idx").on(table.listId, table.position),
    index("meal_shopping_items_user_idx").on(table.userId),
    check(
      "meal_shopping_items_group_valid",
      sql`${table.group} in ('vegetable', 'meat', 'seafood', 'egg_dairy', 'staple', 'other')`,
    ),
    check(
      "meal_shopping_items_source_valid",
      sql`${table.source} in ('auto', 'manual')`,
    ),
  ],
);

/** Ghi chú markdown riêng tư của người dùng; xóa mềm để Hoàn tác khôi phục đúng `id`. */
export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    contentMd: text("content_md").notNull().default(""),
    pinned: boolean("pinned").notNull().default(false),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("notes_user_updated_idx").on(table.userId, table.updatedAt),
    check(
      "notes_title_length",
      sql`char_length(${table.title}) between 1 and 200`,
    ),
    check(
      "notes_content_length",
      sql`char_length(${table.contentMd}) <= 20000`,
    ),
  ],
);

/** Câu nói hay của người dùng; xóa mềm để Hoàn tác. */
export const quotes = pgTable(
  "quotes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    source: text("source"),
    favorite: boolean("favorite").notNull().default(false),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("quotes_user_created_idx").on(table.userId, table.createdAt),
    check("quotes_text_length", sql`char_length(${table.text}) between 1 and 500`),
    check(
      "quotes_source_length",
      sql`${table.source} is null or char_length(${table.source}) between 1 and 100`,
    ),
  ],
);

/** Thẻ tự do gắn trên ghi chú; mỗi ghi chú không trùng thẻ (không phân biệt hoa thường). */
export const noteTags = pgTable(
  "note_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    noteId: uuid("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    tag: text("tag").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("note_tags_user_note_tag_uq").on(
      table.userId,
      table.noteId,
      sql`lower(${table.tag})`,
    ),
    index("note_tags_note_idx").on(table.noteId),
    check(
      "note_tags_tag_length",
      sql`char_length(${table.tag}) between 1 and 30`,
    ),
  ],
);

/** Một lượt gửi câu cho AI ở ô nhập thông minh (8.1): chỉ lưu thời điểm để đếm hạn mức 50 lượt/24 giờ, không lưu nội dung câu. */
export const assistantAiAttempts = pgTable(
  "assistant_ai_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("assistant_ai_attempts_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
  ],
);

/** Kênh nhận thông báo của người dùng (Story 9.1, FR-52): tối đa một dòng mỗi người, một chat chỉ gắn một người. */
export const notificationChannels = pgTable(
  "notification_channels",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("telegram"),
    chatId: text("chat_id"),
    /** SHA-256 của mã liên kết dùng một lần; mã thật chỉ nằm trong liên kết t.me. */
    linkCodeHash: text("link_code_hash"),
    linkExpiresAt: timestamp("link_expires_at", { withTimezone: true }),
    /** `pending` (chưa có chat), `active`, `blocked` (Telegram từ chối gửi). */
    status: text("status").notNull().default("pending"),
    disabledReason: text("disabled_reason"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("notification_channels_user_kind_unique").on(
      table.userId,
      table.kind,
    ),
    uniqueIndex("notification_channels_chat_unique").on(
      table.kind,
      table.chatId,
    ),
    index("notification_channels_code_idx").on(table.linkCodeHash),
  ],
);

/** Lựa chọn thông báo theo loại (mặc định tắt) và giờ yên lặng (`type = quiet_hours`) (Story 9.1). */
export const notificationPrefs = pgTable(
  "notification_prefs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    enabled: boolean("enabled").notNull().default(false),
    option: jsonb("option").$type<Record<string, string | number>>(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("notification_prefs_user_type_unique").on(
      table.userId,
      table.type,
    ),
  ],
);

/** Nhật ký đã gửi để không gửi trùng: một dòng duy nhất cho mỗi người, loại, nguồn và mốc (Story 9.1). */
export const notificationLog = pgTable(
  "notification_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    sourceId: text("source_id").notNull(),
    slot: text("slot").notNull(),
    /** `telegram` hoặc `webpush:<id thiết bị>`: mỗi kênh chống trùng và gửi lại riêng (Story 9.2). */
    channel: text("channel").notNull().default("telegram"),
    sentAt: timestamp("sent_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("notification_log_dedupe_unique").on(
      table.userId,
      table.type,
      table.sourceId,
      table.slot,
      table.channel,
    ),
  ],
);

/** Thiết bị đã đăng ký Web Push của người dùng (Story 9.2, FR-53); endpoint là dữ liệu nhạy cảm, không trả ra client. */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    label: text("label").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("push_subscriptions_endpoint_unique").on(table.endpoint),
    index("push_subscriptions_user_idx").on(table.userId),
  ],
);
