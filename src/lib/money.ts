const MAX_VND = 10_000_000_000_000;
const ZERO_BIG = BigInt(0);
const TEN_BIG = BigInt(10);
const MAX_VND_BIG = BigInt("10000000000000");
const THOUSAND_BIG = BigInt(1_000);
const MILLION_BIG = BigInt(1_000_000);
const BILLION_BIG = BigInt(1_000_000_000);

function toIntegerBigInt(n: number | bigint): bigint {
  if (typeof n === "bigint") return n;
  if (!Number.isFinite(n)) return ZERO_BIG;
  return BigInt(Math.trunc(n));
}

function addThousandDots(digits: string): string {
  const parts: string[] = [];
  for (let i = digits.length; i > 0; i -= 3) {
    const start = Math.max(0, i - 3);
    parts.unshift(digits.slice(start, i));
  }
  return parts.join(".");
}

function formatScaledUnit(
  abs: bigint,
  unit: bigint,
  suffix: string,
): string {
  const tenths = (abs * TEN_BIG) / unit;
  const whole = tenths / TEN_BIG;
  const frac = tenths % TEN_BIG;
  const wholeText = addThousandDots(whole.toString());
  if (frac === ZERO_BIG) {
    return `${wholeText}${suffix}`;
  }
  return `${wholeText},${frac.toString()}${suffix}`;
}

/**
 * Định dạng số nguyên VND đầy đủ kèm phân cách chấm nghìn và hậu tố `"đ"` (AD-3, FR-25):
 * - `formatVnd(17600000)` → `"17.600.000đ"`
 * - `formatVnd(0)` → `"0đ"`
 * - `formatVnd(-45000)` → `"-45.000đ"`
 * Chỉ dùng số học nguyên (`BigInt` + chuỗi), không dùng `Intl` hay số thực.
 */
export function formatVnd(n: number | bigint): string {
  const v = toIntegerBigInt(n);
  const neg = v < ZERO_BIG;
  const abs = neg ? -v : v;
  const grouped = addThousandDots(abs.toString());
  return `${neg ? "-" : ""}${grouped}đ`;
}

/**
 * Định dạng tiền VND rút gọn dùng số học nguyên (làm tròn xuống 1 chữ số thập phân, bỏ `",0"`, AD-3, FR-25):
 * - `|n| >= 10^9` → `"1,2 tỷ"` / `"2 tỷ"`
 * - `|n| >= 10^6` → `"17,6tr"` / `"5tr"`
 * - `|n| >= 10^3` → `"45k"` / `"1,5k"`
 * - `|n| < 10^3` → `"950đ"` / `"0đ"`
 * Số âm giữ dấu `"-"` ở đầu (ví dụ `"-45k"`, `"-17,6tr"`).
 */
export function formatVndShort(n: number | bigint): string {
  const v = toIntegerBigInt(n);
  const neg = v < ZERO_BIG;
  const abs = neg ? -v : v;
  const sign = neg ? "-" : "";

  if (abs >= BILLION_BIG) {
    return `${sign}${formatScaledUnit(abs, BILLION_BIG, " tỷ")}`;
  }
  if (abs >= MILLION_BIG) {
    return `${sign}${formatScaledUnit(abs, MILLION_BIG, "tr")}`;
  }
  if (abs >= THOUSAND_BIG) {
    return `${sign}${formatScaledUnit(abs, THOUSAND_BIG, "k")}`;
  }
  return `${sign}${abs.toString()}đ`;
}

/**
 * Định dạng tiền VND đầy đủ khi nhỏ hơn 1 tỷ, rút gọn qua `formatVndShort` khi `|n| >= 10^9` để tránh tràn thẻ số liệu:
 * - `formatVndFit(18_500_000)` → `"18.500.000đ"`
 * - `formatVndFit(1_250_000_000)` → `"1,2 tỷ"`
 * - `formatVndFit(-1_000_000_000)` → `"-1 tỷ"`
 */
export function formatVndFit(n: number | bigint): string {
  const v = toIntegerBigInt(n);
  const abs = v < ZERO_BIG ? -v : v;
  if (abs >= BILLION_BIG) {
    return formatVndShort(v);
  }
  return formatVnd(v);
}

const SUFFIX_POWERS: readonly [readonly string[], number][] = [
  [["tỷ", "ty", "tỉ", "ti"], 9],
  [["triệu", "trieu", "tr", "m"], 6],
  [["nghìn", "nghin", "ngàn", "ngan", "k"], 3],
];

/**
 * Đọc chuỗi tiền người dùng nhập thành số nguyên VND không âm `0..10^13` (AD-3, FR-25):
 * - Hỗ trợ số nguyên có hoặc không có dấu chấm phân cách nghìn và hậu tố `"đ"` / `"vnd"` (`"17.600.000"`, `"17600000"`, `"17.600.000đ"`).
 * - Hỗ trợ hậu tố rút gọn (`"k"` / `"nghìn"` / `"ngàn"`, `"tr"` / `"triệu"`, `"tỷ"` / `"ty"`) kèm phần lẻ thập phân dấu phẩy hoặc dấu chấm (`"17,6tr"`, `"1,2 tỷ"`, `"45k"`).
 * - Trả về `null` khi chuỗi rỗng, số âm, có phần lẻ khi không có hậu tố rút gọn, quá nhiều chữ số lẻ so với hậu tố, ký tự lạ, hoặc vượt `10^13` (`MAX_VND`).
 * - Chỉ tính bằng `BigInt`, không nhân số thực để tránh sai số dấu phẩy động (`17.6 * 1e6`).
 */
export function parseVnd(text: string): number | null {
  if (typeof text !== "string") return null;
  let s = text.trim().toLowerCase();
  if (!s) return null;
  if (s.startsWith("-") || s.startsWith("+")) return null;

  // Bỏ hậu tố tiền tệ ở cuối nếu có
  if (s.endsWith("vnđ")) {
    s = s.slice(0, -3).trim();
  } else if (s.endsWith("vnd")) {
    s = s.slice(0, -3).trim();
  } else if (s.endsWith("đ") || s.endsWith("d")) {
    s = s.slice(0, -1).trim();
  }
  if (!s) return null;

  let power = 0;
  for (const [tokens, p] of SUFFIX_POWERS) {
    const matched = tokens.find((tk) => s.endsWith(tk));
    if (matched) {
      power = p;
      s = s.slice(0, -matched.length).trim();
      break;
    }
  }
  if (!s) return null;

  // Bỏ khoảng trắng bên trong phần số (nếu không nằm giữa chữ số hợp lệ thì kiểm regex bên dưới)
  if (/\s/.test(s)) return null;

  let intDigits = "";
  let fracDigits = "";

  if (power === 0) {
    // Không có hậu tố rút gọn: chỉ chấp nhận số nguyên thuần hoặc phân nhóm nghìn chuẩn bằng dấu chấm
    if (s.includes(",")) return null;
    if (s.includes(".")) {
      if (!/^\d{1,3}(\.\d{3})+$/.test(s)) return null;
      intDigits = s.replace(/\./g, "");
    } else {
      if (!/^\d+$/.test(s)) return null;
      intDigits = s;
    }
  } else {
    // Có hậu tố rút gọn (k / tr / tỷ): dấu phẩy là dấu thập phân; nếu không có dấu phẩy và chỉ có 1 dấu chấm (không phải nhóm .000 chuẩn nhiều chấm) thì dấu chấm là dấu thập phân
    if (s.includes(",")) {
      const parts = s.split(",");
      if (parts.length !== 2) return null;
      const [rawInt, rawFrac] = parts;
      if (!rawInt || !rawFrac || !/^\d+$/.test(rawFrac)) return null;
      if (rawInt.includes(".")) {
        if (!/^\d{1,3}(\.\d{3})+$/.test(rawInt)) return null;
        intDigits = rawInt.replace(/\./g, "");
      } else {
        if (!/^\d+$/.test(rawInt)) return null;
        intDigits = rawInt;
      }
      fracDigits = rawFrac;
    } else if (s.includes(".")) {
      const dotParts = s.split(".");
      if (dotParts.length === 2) {
        const [a, b] = dotParts;
        if (!/^\d+$/.test(a) || !/^\d+$/.test(b)) return null;
        intDigits = a;
        fracDigits = b;
      } else {
        return null;
      }
    } else {
      if (!/^\d+$/.test(s)) return null;
      intDigits = s;
    }
  }

  if (fracDigits.length > power) return null;
  const combinedDigits =
    intDigits + fracDigits + "0".repeat(power - fracDigits.length);
  if (combinedDigits.length > 16) {
    // Kiểm nhanh trước khi chuyển sang BigInt (trừ khi có nhiều số 0 ở đầu)
    const stripped = combinedDigits.replace(/^0+/, "") || "0";
    if (stripped.length > 14) return null;
  }

  const valueBig = BigInt(combinedDigits);
  if (valueBig < ZERO_BIG || valueBig > MAX_VND_BIG) return null;

  const result = Number(valueBig);
  if (!Number.isSafeInteger(result) || result > MAX_VND) return null;
  return result;
}
