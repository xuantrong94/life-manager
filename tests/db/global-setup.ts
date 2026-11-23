import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const TEST_DB = "life_manager_test";

function adminUrl(): string {
  const url = process.env.ADMIN_DATABASE_URL;
  if (!url)
    throw new Error(
      "Thiếu ADMIN_DATABASE_URL (đặt trong vitest.db.config.mts).",
    );
  return url;
}

function testUrl(): string {
  const u = new URL(adminUrl());
  u.pathname = `/${TEST_DB}`;
  return u.toString();
}

/** Tạo database thử sạch, chạy migration thật; test:db không đụng database phát triển. */
export async function setup() {
  const admin = postgres(adminUrl(), {
    max: 1,
    connect_timeout: 5,
    onnotice: () => {},
  });
  try {
    await admin.unsafe(`drop database if exists ${TEST_DB} with (force)`);
    await admin.unsafe(`create database ${TEST_DB}`);
  } catch (e) {
    await admin.end({ timeout: 1 }).catch(() => {});
    throw new Error(
      "Không kết nối được Postgres để tạo database thử. Bật Docker rồi chạy: docker compose up -d --wait\n" +
        `Chi tiết: ${(e as Error).message}`,
    );
  }
  await admin.end({ timeout: 5 });

  const client = postgres(testUrl(), { max: 1 });
  try {
    await migrate(drizzle(client), { migrationsFolder: "src/db/migrations" });
  } finally {
    await client.end({ timeout: 5 });
  }
}

export async function teardown() {
  const admin = postgres(adminUrl(), { max: 1 });
  try {
    await admin.unsafe(`drop database if exists ${TEST_DB} with (force)`);
  } finally {
    await admin.end({ timeout: 5 });
  }
}
