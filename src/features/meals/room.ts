// Logic thuần cho Phòng Nấu cùng nhau (Story 5.12, FR-48; AD-6): không chạm DB, không gọi giờ hệ thống, có Vitest.

import { compareDayCalories, type DayCalorieVerdict } from "./calories";

export const ROOM_MAX_MEMBERS = 8;
export const ROOM_NAME_MAX = 60;
export const ROOM_INVITE_DAYS = 7;
export const ROOM_INVITE_LENGTH = 8;
export const ROOM_INVITE_MAX_FAILS_PER_HOUR = 15;

/** Bảng chữ mã mời: bỏ 0/O và 1/I để tránh đọc nhầm. */
const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const INVITE_ALLOWED = new Set(INVITE_ALPHABET.split(""));

/** Chuẩn hóa mã mời người dùng nhập: chữ hoa, bỏ khoảng trắng/dấu gạch và ký tự không hợp lệ. */
export function normalizeInviteCode(text: string): string {
  const upper = text.trim().toUpperCase();
  let out = "";
  for (const ch of upper) {
    if (INVITE_ALLOWED.has(ch)) out += ch;
  }
  return out;
}

/** Sinh mã mời 8 ký tự từ bảng chữ không có 0/O/1/I. */
export function generateInviteCode(rng: () => number = Math.random): string {
  let code = "";
  for (let i = 0; i < ROOM_INVITE_LENGTH; i += 1) {
    const idx = Math.floor(rng() * INVITE_ALPHABET.length) % INVITE_ALPHABET.length;
    code += INVITE_ALPHABET[idx];
  }
  return code;
}

/** Định dạng hiển thị mã mời dạng "XXXX XXXX". */
export function formatInviteCode(code: string): string {
  const clean = normalizeInviteCode(code);
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, 4)} ${clean.slice(4)}`;
}

/** Kiểm tra mã mời còn hạn tại thời điểm `now`. */
export function isInviteValid(
  expiresAt: Date | string | null,
  now: Date,
): boolean {
  if (!expiresAt) return false;
  const ts = expiresAt instanceof Date ? expiresAt.getTime() : Date.parse(expiresAt);
  if (!Number.isFinite(ts)) return false;
  return ts > now.getTime();
}

/** Một mục trong Danh sách đi chợ của Phòng chỉ nhận mua được khi chưa có ai nhận. */
export function canClaimItem(claimedBy: string | null): boolean {
  return claimedBy === null;
}

/** Trong Danh sách đi chợ của Phòng, chỉ người đang nhận mua mới được tick Đã mua. */
export function canToggleBought(
  claimedBy: string | null,
  userId: string,
  _isOwner = false,
): boolean {
  void _isOwner;
  return claimedBy !== null && claimedBy === userId;
}

/** Người đang nhận hoặc chủ phòng có thể bỏ nhận mua một mục. */
export function canReleaseClaim(
  claimedBy: string | null,
  userId: string,
  isOwner: boolean,
): boolean {
  return claimedBy !== null && (claimedBy === userId || isOwner);
}

export type RoomMemberKcalInput = {
  userId: string;
  name: string;
  targetKcal: number | null;
};

export type RoomMemberKcalCard = {
  userId: string;
  name: string;
  targetKcal: number | null;
  verdict: DayCalorieVerdict;
};

/** Dựng thẻ calo từng thành viên trong Phòng: chỉ gồm tên và `targetKcal`, so với calo ngày (80% ± 10%). */
export function roomKcalCards(
  members: readonly RoomMemberKcalInput[],
  dayKcal: number | null,
): RoomMemberKcalCard[] {
  return members.map((m) => ({
    userId: m.userId,
    name: m.name,
    targetKcal: m.targetKcal,
    verdict:
      m.targetKcal === null || dayKcal === null
        ? "unknown"
        : compareDayCalories([dayKcal], m.targetKcal),
  }));
}
