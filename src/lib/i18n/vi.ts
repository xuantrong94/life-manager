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
  auth: {
    fields: { name: "Tên hiển thị", email: "Email", password: "Mật khẩu" },
    login: {
      title: "Chào bạn quay lại",
      subtitle: "Đăng nhập để xem không gian riêng của bạn.",
      submit: "Đăng nhập",
      switchPrompt: "Chưa có tài khoản?",
      switchLink: "Đăng ký",
    },
    register: {
      title: "Tạo tài khoản",
      subtitle: "Chỉ mất một phút để bắt đầu.",
      passwordHint: "Mật khẩu từ 8 ký tự trở lên.",
      submit: "Đăng ký",
      switchPrompt: "Đã có tài khoản?",
      switchLink: "Đăng nhập",
    },
    logout: "Đăng xuất",
    errors: {
      invalidCredentials:
        "Email hoặc mật khẩu chưa đúng. Bạn kiểm tra lại rồi thử lần nữa nhé.",
      invalidRegister:
        "Thông tin chưa hợp lệ. Bạn kiểm tra email và dùng mật khẩu từ 8 ký tự nhé.",
      registerFailed:
        "Chưa tạo được tài khoản. Bạn kiểm tra lại thông tin hoặc thử đăng nhập nhé.",
    },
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
