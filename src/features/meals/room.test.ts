import { describe, expect, it } from "vitest";
import {
  canClaimItem,
  canReleaseClaim,
  canToggleBought,
  formatInviteCode,
  generateInviteCode,
  isInviteValid,
  normalizeInviteCode,
  ROOM_INVITE_DAYS,
  ROOM_INVITE_LENGTH,
  ROOM_MAX_MEMBERS,
  ROOM_NAME_MAX,
  roomKcalCards,
} from "./room";

describe("room.ts — hằng số, mã mời, quyền nhận mua và thẻ calo", () => {
  it("hằng số khớp đặc tả", () => {
    expect(ROOM_MAX_MEMBERS).toBe(8);
    expect(ROOM_NAME_MAX).toBe(60);
    expect(ROOM_INVITE_DAYS).toBe(7);
    expect(ROOM_INVITE_LENGTH).toBe(8);
  });

  it("normalizeInviteCode và generateInviteCode không có 0/O/1/I", () => {
    expect(normalizeInviteCode(" k7m2-9qxd ")).toBe("K7M29QXD");
    expect(normalizeInviteCode("0O1Iab")).toBe("AB");
    expect(formatInviteCode("K7M29QXD")).toBe("K7M2 9QXD");

    let step = 0;
    const code = generateInviteCode(() => {
      step += 0.13;
      return step % 1;
    });
    expect(code).toHaveLength(8);
    expect(code).not.toMatch(/[0O1I]/);
  });

  it("isInviteValid kiểm hạn theo thời điểm now", () => {
    const now = new Date("2026-12-02T10:00:00Z");
    expect(isInviteValid(new Date("2026-12-09T10:00:00Z"), now)).toBe(true);
    expect(isInviteValid(new Date("2026-12-02T10:00:00Z"), now)).toBe(false);
    expect(isInviteValid(new Date("2026-12-01T10:00:00Z"), now)).toBe(false);
    expect(isInviteValid(null, now)).toBe(false);
  });

  it("canClaimItem, canToggleBought và canReleaseClaim đúng luật vai trò", () => {
    expect(canClaimItem(null)).toBe(true);
    expect(canClaimItem("u1")).toBe(false);

    expect(canToggleBought(null, "u1", true)).toBe(false);
    expect(canToggleBought("u1", "u1", false)).toBe(true);
    expect(canToggleBought("u1", "u2", true)).toBe(false);

    expect(canReleaseClaim(null, "u1", true)).toBe(false);
    expect(canReleaseClaim("u1", "u1", false)).toBe(true);
    expect(canReleaseClaim("u1", "u2", false)).toBe(false);
    expect(canReleaseClaim("u1", "u2", true)).toBe(true);
  });

  it("roomKcalCards chỉ trả tên, targetKcal và đánh giá so với calo ngày", () => {
    const cards = roomKcalCards(
      [
        { userId: "u1", name: "Lan", targetKcal: 1800 }, // 80% = 1440 → 1420 ok
        { userId: "u2", name: "Minh", targetKcal: 2500 }, // 80% = 2000 → 1420 under
        { userId: "u3", name: "Hà", targetKcal: null },
      ],
      1420,
    );
    expect(cards).toEqual([
      { userId: "u1", name: "Lan", targetKcal: 1800, verdict: "ok" },
      { userId: "u2", name: "Minh", targetKcal: 2500, verdict: "under" },
      { userId: "u3", name: "Hà", targetKcal: null, verdict: "unknown" },
    ]);
  });
});
