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
    showPassword: "Hiện mật khẩu",
    hidePassword: "Ẩn mật khẩu",
    comingSoon: "Khu vực này đang được chuẩn bị. Bạn quay lại sau nhé.",
    noData: "Chưa có dữ liệu",
    loading: "Đang tải…",
    undo: "Hoàn tác",
    close: "Đóng",
    comingSoonToast: "Phần này đang được chuẩn bị.",
    offlineToast: "Không có kết nối, chưa lưu được.",
    offlineTitle: "Không có kết nối.",
    offlineDetail: "Bạn xem được dữ liệu cũ nhưng chưa lưu được thay đổi.",
    errors: {
      sessionExpired: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.",
      notFound: "Không tìm thấy mục này.",
      invalidId: "Mục này không hợp lệ.",
      generic: "Có lỗi xảy ra, bạn thử lại nhé.",
    },
  },
  quickAdd: {
    todo: "Việc",
    event: "Sự kiện",
    transaction: "Giao dịch",
    habit: "Ghi nhận thói quen",
    note: "Ghi chú",
  },
  sheet: {
    discardTitle: "Bỏ thay đổi?",
    discardBody: "Bạn đã nhập dở. Bỏ đi thì không khôi phục được.",
    keepEditing: "Tiếp tục chỉnh sửa",
    discard: "Bỏ",
  },
  nav: {
    skipToContent: "Bỏ qua tới nội dung",
    mainLabel: "Điều hướng chính",
    home: "Trang chủ",
    calendar: "Lịch",
    todo: "To-do",
    finance: "Thu chi",
    more: "Thêm",
    habits: "Thói quen",
    meals: "Thực đơn",
    notes: "Ghi chú",
    search: "Tìm kiếm",
    settings: "Cài đặt",
    quickAdd: "Thêm nhanh",
    add: "Thêm",
    moreSubtitle: "Các khu vực còn lại.",
  },
  auth: {
    bannerAlt:
      "Bàn lập kế hoạch: lịch, danh sách việc, ví, chậu cây và tách trà",
    fields: {
      name: "Tên hiển thị",
      email: "Email",
      password: "Mật khẩu",
      confirmPassword: "Nhập lại mật khẩu",
    },
    placeholders: {
      name: "Ví dụ: An Nhiên",
      email: "ten@email.com",
      passwordNew: "Nhập ít nhất 8 ký tự",
      passwordLogin: "Mật khẩu của bạn",
      confirmPassword: "Nhập lại chính xác mật khẩu",
    },
    hints: {
      passwordMin: "Từ 8 ký tự trở lên.",
      passwordOk: "✓ Đủ 8 ký tự",
    },
    login: {
      title: "Chào bạn quay lại",
      subtitle: "Đăng nhập để xem không gian riêng của bạn.",
      submit: "Đăng nhập",
      pending: "Đang đăng nhập…",
      switchPrompt: "Chưa có tài khoản?",
      switchLink: "Đăng ký",
    },
    register: {
      title: "Tạo tài khoản",
      subtitle: "Chỉ mất một phút để bắt đầu.",
      submit: "Đăng ký",
      pending: "Đang tạo tài khoản…",
      switchPrompt: "Đã có tài khoản?",
      switchLink: "Đăng nhập",
    },
    logout: "Đăng xuất",
    errors: {
      summaryTitle: "Có {n} chỗ cần sửa",
      credentialsTitle: "Chưa đăng nhập được",
      invalidCredentials:
        "Email hoặc mật khẩu chưa đúng. Bạn kiểm tra lại rồi thử lần nữa nhé.",
      registerFailedTitle: "Chưa tạo được tài khoản",
      registerFailed:
        "Chưa tạo được tài khoản. Bạn kiểm tra lại thông tin hoặc thử đăng nhập nhé.",
      networkTitle: "Chưa kết nối được",
      network: "Chưa kết nối được, bạn thử lại nhé.",
      retry: "Thử lại",
      nameRequired: "Bạn cho mình biết tên hiển thị nhé.",
      nameTooLong: "Tên hiển thị tối đa 80 ký tự.",
      emailInvalid: "Email chưa đúng định dạng, ví dụ ten@email.com.",
      passwordRequired: "Bạn nhập mật khẩu giúp mình nhé.",
      passwordShort: "Mật khẩu cần từ 8 ký tự.",
      passwordLong: "Mật khẩu tối đa 128 ký tự.",
      confirmMismatch: "Mật khẩu nhập lại chưa khớp. Bạn gõ lại giúp mình nhé.",
    },
  },
  settings: {
    title: "Cài đặt",
    subtitle: "Hồ sơ và giao diện của bạn",
    profileTitle: "Hồ sơ",
    nameLabel: "Tên hiển thị",
    emailPrefix: "Email: ",
    saving: "Đang lưu…",
    saved: "Đã lưu",
    appearanceTitle: "Giao diện",
    themes: {
      light: "Sáng",
      dark: "Tối",
      system: "Hệ thống",
    },
    systemHint: "Hệ thống: theo cài đặt của thiết bị.",
    errors: {
      nameLength: "Tên cần từ 1 đến 80 ký tự",
      saveFailed: "Không lưu được, thử lại",
    },
  },
  todo: {
    eyebrow: "Kế hoạch ngày",
    titleToday: "Việc hôm nay",
    titleOtherDate: "Việc ngày này",
    addButton: "Thêm việc",
    emptyToday: "Chưa có việc nào hôm nay — thêm việc đầu tiên nhé",
    emptyDate: "Chưa có việc nào trong ngày này — thêm việc đầu tiên nhé",
    viewTodayButton: "Xem việc hôm nay",
    resultCount: "{n} việc",
    dateNav: {
      prevDay: "Ngày trước",
      nextDay: "Ngày sau",
      today: "Hôm nay",
    },
    filters: {
      groupLabel: "Bộ lọc",
      today: "Hôm nay",
      upcoming: "Sắp tới",
      overdue: "Quá hạn",
      done: "Đã xong",
      titles: {
        today: "Việc hôm nay",
        upcoming: "Việc sắp tới",
        overdue: "Việc quá hạn",
        done: "Việc đã xong",
      },
      empty: {
        today: "Chưa có việc nào hôm nay — thêm việc đầu tiên nhé",
        upcoming: "Chưa có việc sắp tới",
        overdue: "Chưa có việc quá hạn",
        done: "Chưa có việc nào xong",
      },
    },
    sheet: {
      addTitle: "Thêm việc",
      editTitle: "Sửa việc",
      saving: "Đang lưu…",
    },
    fields: {
      title: "Tiêu đề",
      dueDate: "Ngày",
      startDate: "Ngày bắt đầu",
      dueTime: "Giờ (tùy chọn)",
      durationMin: "Thời lượng (phút)",
      tag: "Thẻ",
    },
    repeat: {
      label: "Lặp lại",
      none: "Không",
      daily: "Hằng ngày",
      weekly: "Hằng tuần",
      weekdaysLabel: "Các thứ trong tuần",
      untilLabel: "Đến ngày (tùy chọn)",
      untilPlaceholder: "Không giới hạn",
      seriesNote:
        "Thay đổi áp dụng cho tất cả các ngày lặp. Lịch sử đã tick được giữ nguyên.",
      weekdays: {
        d1: "T2",
        d2: "T3",
        d3: "T4",
        d4: "T5",
        d5: "T6",
        d6: "T7",
        d7: "CN",
      },
    },
    placeholders: {
      title: "Ví dụ: Họp nhóm sản phẩm",
      durationMin: "Ví dụ: 60",
      tag: "Ví dụ: Công việc",
    },
    chips: {
      routine: "Routine",
    },
    meta: {
      minutesSuffix: " phút",
    },
    progress: {
      doneOfTotal: "{x}/{y} việc đã xong",
    },
    checkbox: {
      markDoneFor: "Đánh dấu xong: {title}",
    },
    menu: {
      optionsFor: "Tùy chọn cho {title}",
      edit: "Sửa",
      delete: "Xóa",
    },
    toasts: {
      added: "Đã thêm việc",
      saved: "Đã lưu",
      deleted: "Đã xóa",
      deletedSeries: "Đã xóa toàn bộ chuỗi lặp",
      saveFailed: "Không lưu được, thử lại",
      restoreFailed: "Không hoàn tác được",
    },
    errors: {
      titleLength: "Nhập tiêu đề (tối đa 120 ký tự)",
      dueDateInvalid: "Chọn ngày hợp lệ (YYYY-MM-DD)",
      dueTimeInvalid: "Chọn giờ hợp lệ (HH:MM)",
      durationRange: "Thời lượng từ 1 đến 1440 phút",
      tagLength: "Thẻ tối đa 30 ký tự",
      repeatInvalid: "Chọn kiểu lặp hợp lệ",
      repeatDaysRequired: "Chọn ít nhất một thứ trong tuần",
      repeatUntilInvalid: "Chọn ngày kết thúc hợp lệ (YYYY-MM-DD)",
      repeatUntilBeforeStart: "Ngày kết thúc phải từ ngày bắt đầu trở đi",
    },
  },
  calendar: {
    title: "Lịch",
    addButton: "Thêm sự kiện",
    emptyTitle: "Chưa có sự kiện",
    emptyMessage: "Chưa có sự kiện nào trong ngày này — thêm sự kiện đầu tiên nhé",
    dayNav: {
      prevDay: "Ngày trước",
      nextDay: "Ngày sau",
      today: "Hôm nay",
    },
    sheet: {
      addTitle: "Thêm sự kiện",
      editTitle: "Sửa sự kiện",
      saving: "Đang lưu…",
    },
    fields: {
      title: "Tiêu đề",
      allDay: "Cả ngày",
      startDate: "Bắt đầu",
      startTime: "Giờ bắt đầu (tùy chọn)",
      endDate: "Kết thúc",
      endTime: "Giờ kết thúc (tùy chọn)",
      color: "Màu",
      colorGroupLabel: "Màu sự kiện",
      note: "Ghi chú",
    },
    placeholders: {
      title: "Ví dụ: Họp nhóm sản phẩm",
      note: "Ví dụ: Phòng họp tầng 3",
    },
    colors: {
      blue: "Xanh dương",
      green: "Xanh lá",
      purple: "Tím",
      pink: "Hồng",
      orange: "Cam",
      yellow: "Vàng",
    },
    meta: {
      allDay: "Cả ngày",
      dayOfTotal: "Ngày {k}/{n}",
      fromTime: "từ {time}",
      untilTime: "đến {time}",
    },
    menu: {
      optionsFor: "Tùy chọn cho {title}",
      edit: "Sửa",
      delete: "Xóa",
    },
    toasts: {
      added: "Đã thêm sự kiện",
      saved: "Đã lưu",
      deleted: "Đã xóa sự kiện",
      saveFailed: "Không lưu được, thử lại",
      restoreFailed: "Không hoàn tác được",
    },
    errors: {
      titleLength: "Nhập tiêu đề (tối đa 120 ký tự)",
      startDateInvalid: "Chọn ngày bắt đầu hợp lệ (YYYY-MM-DD)",
      endDateInvalid: "Chọn ngày kết thúc hợp lệ (YYYY-MM-DD)",
      endDateBeforeStart: "Ngày kết thúc phải từ ngày bắt đầu trở đi",
      endDateTooFar: "Sự kiện kéo dài tối đa 366 ngày",
      startTimeInvalid: "Chọn giờ bắt đầu hợp lệ (HH:MM)",
      endTimeInvalid: "Chọn giờ kết thúc hợp lệ (HH:MM)",
      endTimeRequiresStart: "Nhập giờ bắt đầu trước khi nhập giờ kết thúc",
      endTimeBeforeStart: "Giờ kết thúc phải sau giờ bắt đầu",
      colorInvalid: "Chọn màu hợp lệ",
      noteLength: "Ghi chú tối đa 1000 ký tự",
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
