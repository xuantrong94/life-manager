import { describe, expect, it } from "vitest";
import { progressState } from "@/lib/progress";

describe("progressState", () => {
  it("tính phần trăm và không vượt", () => {
    expect(progressState(5, 13)).toEqual({
      value: 5,
      max: 13,
      percent: 38,
      over: false,
    });
    expect(progressState(13, 13)).toMatchObject({ percent: 100, over: false });
    expect(progressState(0, 13)).toMatchObject({ percent: 0, over: false });
  });
  it("vượt max: kẹp ở 100 và đánh dấu over", () => {
    expect(progressState(14.4, 12)).toEqual({
      value: 12,
      max: 12,
      percent: 100,
      over: true,
    });
  });
  it("giá trị âm hoặc không hợp lệ được kẹp về 0", () => {
    expect(progressState(-3, 10)).toMatchObject({
      value: 0,
      percent: 0,
      over: false,
    });
    expect(progressState(Number.NaN, 10)).toMatchObject({
      value: 0,
      percent: 0,
    });
  });
  it("max không dương: 0%, không vượt", () => {
    expect(progressState(5, 0)).toEqual({
      value: 0,
      max: 0,
      percent: 0,
      over: false,
    });
    expect(progressState(5, -2)).toMatchObject({ percent: 0, over: false });
    expect(progressState(1, Number.NaN)).toMatchObject({
      percent: 0,
      over: false,
    });
  });
});
