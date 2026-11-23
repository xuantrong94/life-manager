export const vi = {
  app: {
    name: "Life Manager",
  },
  common: {
    save: "Lưu",
    cancel: "Hủy",
    delete: "Xóa",
    edit: "Sửa",
    today: "Hôm nay",
  },
} as const;

type Path<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Path<T[K], `${P}${K}.`>;
}[keyof T & string];

export type ViKey = Path<typeof vi>;

/** Lấy chuỗi giao diện theo khóa, ví dụ t("common.save"). Khóa sai lỗi lúc biên dịch. */
export function t(key: ViKey): string {
  let node: unknown = vi;
  for (const part of key.split(".")) {
    node = (node as Record<string, unknown>)[part];
  }
  return node as string;
}
