import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { E2E_DATABASE_URL } from "./env";

/** Tạo database e2e sạch rồi chạy migration thật. Từ chối máy chủ ở xa vì bước này xóa database. */
export default async function setup() {
  const url = new URL(E2E_DATABASE_URL);
  const name = url.pathname.slice(1);
  if (
    !["localhost", "127.0.0.1"].includes(url.hostname) ||
    !/_e2e$/.test(name)
  ) {
    throw new Error(
      "E2E_DATABASE_URL phải trỏ tới Postgres trên máy và tên database kết thúc bằng _e2e.",
    );
  }
  const admin = new URL(url);
  admin.pathname = "/postgres";
  const root = postgres(admin.toString(), {
    max: 1,
    connect_timeout: 5,
    onnotice: () => {},
  });
  try {
    await root.unsafe(`drop database if exists ${name} with (force)`);
    await root.unsafe(`create database ${name}`);
  } catch (e) {
    throw new Error(
      "Không tạo được database e2e. Bật Docker rồi chạy: docker compose up -d --wait\n" +
        `Chi tiết: ${(e as Error).message}`,
    );
  } finally {
    await root.end({ timeout: 5 });
  }

  const client = postgres(E2E_DATABASE_URL, { max: 1, onnotice: () => {} });
  try {
    await migrate(drizzle(client), { migrationsFolder: "src/db/migrations" });
  } finally {
    await client.end({ timeout: 5 });
  }
}
