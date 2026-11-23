import { notFound } from "next/navigation";
import { Gallery } from "./gallery";

/** Trang thư viện thành phần: chỉ chạy ở môi trường dev (production trả 404). */
export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Gallery />;
}
