import { describe, expect, it } from "vitest";
import { formatVnd, formatVndFit, formatVndShort, parseVnd } from "@/lib/money";

describe("src/lib/money.ts — formatVnd, formatVndShort, parseVnd (Story 3.1, FR-25, AD-3)", () => {
  it("formatVnd định dạng số nguyên VND với dấu chấm phân cách nghìn và hậu tố đ (kể cả 0, số âm và biên 10^13)", () => {
    expect(formatVnd(0)).toBe("0đ");
    expect(formatVnd(950)).toBe("950đ");
    expect(formatVnd(45_000)).toBe("45.000đ");
    expect(formatVnd(17_600_000)).toBe("17.600.000đ");
    expect(formatVnd(1_200_000_000)).toBe("1.200.000.000đ");
    expect(formatVnd(10_000_000_000_000)).toBe("10.000.000.000.000đ");
    expect(formatVnd(-45_000)).toBe("-45.000đ");
    expect(formatVnd(-17_600_000)).toBe("-17.600.000đ");
  });

  it("formatVndShort rút gọn tỷ / tr / k / đ, làm tròn xuống 1 chữ số thập phân bằng số nguyên và bỏ ',0'", () => {
    expect(formatVndShort(0)).toBe("0đ");
    expect(formatVndShort(950)).toBe("950đ");
    expect(formatVndShort(1_000)).toBe("1k");
    expect(formatVndShort(1_500)).toBe("1,5k");
    expect(formatVndShort(45_000)).toBe("45k");
    expect(formatVndShort(1_000_000)).toBe("1tr");
    expect(formatVndShort(17_600_000)).toBe("17,6tr");
    expect(formatVndShort(17_690_000)).toBe("17,6tr"); // làm tròn xuống 1 chữ số thập phân
    expect(formatVndShort(1_000_000_000)).toBe("1 tỷ");
    expect(formatVndShort(1_200_000_000)).toBe("1,2 tỷ");
    expect(formatVndShort(-45_000)).toBe("-45k");
    expect(formatVndShort(-17_600_000)).toBe("-17,6tr");
  });

  it("parseVnd đọc chuỗi tiền đầy đủ và rút gọn về đúng số nguyên VND, không bị sai số thực", () => {
    expect(parseVnd("0")).toBe(0);
    expect(parseVnd("0đ")).toBe(0);
    expect(parseVnd("950đ")).toBe(950);
    expect(parseVnd("17.600.000")).toBe(17_600_000);
    expect(parseVnd("17600000")).toBe(17_600_000);
    expect(parseVnd("17.600.000đ")).toBe(17_600_000);
    expect(parseVnd("17,6tr")).toBe(17_600_000);
    expect(parseVnd("17.6tr")).toBe(17_600_000);
    expect(parseVnd("17,6 triệu")).toBe(17_600_000);
    expect(parseVnd("45k")).toBe(45_000);
    expect(parseVnd("45 nghìn")).toBe(45_000);
    expect(parseVnd("45 ngàn")).toBe(45_000);
    expect(parseVnd("1,2 tỷ")).toBe(1_200_000_000);
    expect(parseVnd("1,25 tỷ")).toBe(1_250_000_000);
    expect(parseVnd("10.000.000.000.000")).toBe(10_000_000_000_000);
    expect(parseVnd("10000 tỷ")).toBe(10_000_000_000_000);
  });

  it("parseVnd trả null cho chuỗi rỗng, số âm, phần lẻ không có hậu tố, định dạng chấm sai, ký tự lạ hoặc vượt 10^13", () => {
    expect(parseVnd("")).toBeNull();
    expect(parseVnd("   ")).toBeNull();
    expect(parseVnd("-45000")).toBeNull();
    expect(parseVnd("-45.000đ")).toBeNull();
    expect(parseVnd("-17,6tr")).toBeNull();
    expect(parseVnd("17,5")).toBeNull(); // phần lẻ không có hậu tố
    expect(parseVnd("17.5")).toBeNull(); // không phải nhóm .000 và không có hậu tố
    expect(parseVnd("1.23.456")).toBeNull(); // nhóm chấm nghìn sai
    expect(parseVnd("1,2345k")).toBeNull(); // quá 3 chữ số lẻ cho hậu tố k
    expect(parseVnd("abc")).toBeNull();
    expect(parseVnd("12abc")).toBeNull();
    expect(parseVnd("10.000.000.000.001")).toBeNull(); // vượt 10^13
    expect(parseVnd("10001 tỷ")).toBeNull(); // vượt 10^13
  });

  it("khứ hồi parseVnd(formatVnd(n)) === n cho các giá trị không âm tới 10^13 và parseVnd(formatVndShort(n)) === n cho số tròn bậc", () => {
    const samples = [
      0,
      1,
      950,
      1_000,
      45_000,
      250_000,
      1_000_000,
      17_600_000,
      1_200_000_000,
      10_000_000_000_000,
    ];
    for (const n of samples) {
      expect(parseVnd(formatVnd(n))).toBe(n);
    }

    const roundShortSamples = [
      0,
      950,
      1_000,
      1_500,
      45_000,
      1_000_000,
      17_600_000,
      1_200_000_000,
    ];
    for (const n of roundShortSamples) {
      expect(parseVnd(formatVndShort(n))).toBe(n);
    }
  });

  it("formatVndFit hiển thị đầy đủ dưới 1 tỷ và rút gọn từ 1 tỷ trở lên (gồm số âm và BigInt)", () => {
    expect(formatVndFit(0)).toBe("0đ");
    expect(formatVndFit(18_500_000)).toBe("18.500.000đ");
    expect(formatVndFit(999_999_999)).toBe("999.999.999đ");
    expect(formatVndFit(-999_999_999)).toBe("-999.999.999đ");
    expect(formatVndFit(1_000_000_000)).toBe("1 tỷ");
    expect(formatVndFit(1_250_000_000)).toBe("1,2 tỷ");
    expect(formatVndFit(-1_000_000_000)).toBe("-1 tỷ");
    expect(formatVndFit(BigInt(10_000_000_000))).toBe("10 tỷ");
  });
});
