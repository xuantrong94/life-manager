// Tải một trang do người dùng đưa link, chỉ tới địa chỉ công khai (AD-11, chống SSRF). Chỉ chạy ở máy chủ.
import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

/** Tên app tự xưng khi tải trang và khi đọc robots.txt; không giả làm trình duyệt. */
export const RECIPE_BOT_AGENT = "LifeManagerRecipeBot/1.0";

const MAX_REDIRECTS = 3;
const DEFAULT_MAX_BYTES = 2 * 1024 * 1024;

const blockedV4 = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blockedV4.addSubnet(net, prefix, "ipv4");
}

// IPv6 chỉ nhận dải unicast toàn cục; loại tiếp các dải đặc biệt có thể bọc địa chỉ nội bộ.
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
const blockedV6 = new BlockList();
for (const [net, prefix] of [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20],
] as const) {
  blockedV6.addSubnet(net, prefix, "ipv6");
}

/** true khi địa chỉ IP là địa chỉ công khai trên Internet. */
export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blockedV4.check(address, "ipv4");
  if (family === 6) {
    return globalV6.check(address, "ipv6") && !blockedV6.check(address, "ipv6");
  }
  return false;
}

type Resolve = (
  hostname: string,
  done: (error: Error | null, addresses: LookupAddress[]) => void,
) => void;

const resolveAll: Resolve = (hostname, done) =>
  dnsLookup(hostname, { all: true }, done);

class BlockedAddressError extends Error {}

/**
 * Phân giải tên ngay lúc kết nối và kiểm mọi địa chỉ trả về, nên tên miền không thể
 * trả địa chỉ công khai lúc kiểm rồi đổi sang địa chỉ nội bộ lúc nối.
 */
function guardedLookup(resolve: Resolve): LookupFunction {
  return (hostname, options, callback) => {
    resolve(hostname, (error, addresses) => {
      if (
        error ||
        addresses.length === 0 ||
        !addresses.every((a) => isPublicAddress(a.address))
      ) {
        callback(error ?? new BlockedAddressError(), "", 4);
        return;
      }
      if (options.all) callback(null, addresses);
      else callback(null, addresses[0].address, addresses[0].family);
    });
  };
}

/** Chỉ http/https, cổng mặc định, không kèm tài khoản, host không phải tên nội bộ. */
function allowedUrl(url: URL): boolean {
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.port !== "" || url.username || url.password) return false;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  // Host là IP thì không qua bước phân giải tên nên phải kiểm ở đây.
  if (isIP(host)) return isPublicAddress(host);
  const name = host.replace(/\.$/, "").toLowerCase();
  return (
    name.includes(".") && !/\.(localhost|local|internal|home\.arpa)$/.test(name)
  );
}

type RawResponse = {
  status: number;
  location?: string;
  contentType: string;
  contentEncoding: string;
  body: Buffer;
  tooLarge: boolean;
};

type Transport = (
  url: URL,
  options: { signal: AbortSignal; maxBytes: number; lookup: LookupFunction },
) => Promise<RawResponse>;

const nodeTransport: Transport = (url, { signal, maxBytes, lookup }) =>
  new Promise((resolve, reject) => {
    const send = url.protocol === "https:" ? httpsRequest : httpRequest;
    const req = send(
      url,
      {
        lookup,
        signal,
        // Không dùng lại kết nối cũ: mỗi lần nối đều phải đi qua bước kiểm địa chỉ.
        agent: false,
        headers: {
          "user-agent": RECIPE_BOT_AGENT,
          accept: "text/html,application/xhtml+xml,text/plain;q=0.8",
          "accept-encoding": "identity",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const head = {
          status,
          location: res.headers.location,
          contentType: res.headers["content-type"] ?? "",
          contentEncoding: res.headers["content-encoding"] ?? "",
        };
        const chunks: Buffer[] = [];
        let size = 0;
        // Chỉ đọc nội dung của phản hồi thành công.
        if (status < 200 || status >= 300) {
          resolve({ ...head, body: Buffer.alloc(0), tooLarge: false });
          req.destroy();
          return;
        }
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > maxBytes) {
            resolve({ ...head, body: Buffer.alloc(0), tooLarge: true });
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () =>
          resolve({ ...head, body: Buffer.concat(chunks), tooLarge: false }),
        );
        res.on("error", reject);
      },
    );
    req.on("error", reject);
    req.end();
  });

function decode(body: Buffer, contentType: string): string {
  const charset = /charset\s*=\s*"?([\w-]+)/i.exec(contentType)?.[1];
  try {
    return new TextDecoder(charset ?? "utf-8").decode(body);
  } catch {
    return new TextDecoder("utf-8").decode(body);
  }
}

export type PublicPageResult =
  | { ok: true; status: number; url: string; body: string }
  | {
      ok: false;
      reason:
        "blocked" | "denied" | "redirects" | "too_large" | "type" | "network";
    };

/**
 * Tải trang công khai: tự xử lý chuyển hướng và kiểm lại từng chặng. `allow` (ví dụ robots.txt)
 * được hỏi trước mỗi chặng. Mã khác 2xx vẫn trả `ok` với `body` rỗng để nơi gọi tự quyết.
 * `signal` giới hạn thời gian chung cho cả chuỗi.
 */
export async function fetchPublicPage(
  address: string,
  options: {
    signal: AbortSignal;
    maxBytes?: number;
    allow?: (url: URL) => Promise<boolean>;
    transport?: Transport;
    resolve?: Resolve;
  },
): Promise<PublicPageResult> {
  const transport = options.transport ?? nodeTransport;
  const lookup = guardedLookup(options.resolve ?? resolveAll);
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return { ok: false, reason: "blocked" };
  }
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (!allowedUrl(url)) return { ok: false, reason: "blocked" };
    if (options.allow && !(await options.allow(url))) {
      return { ok: false, reason: "denied" };
    }
    let res: RawResponse;
    try {
      res = await transport(url, { signal: options.signal, maxBytes, lookup });
    } catch (error) {
      return {
        ok: false,
        reason: error instanceof BlockedAddressError ? "blocked" : "network",
      };
    }
    if ([301, 302, 303, 307, 308].includes(res.status) && res.location) {
      try {
        url = new URL(res.location, url);
      } catch {
        return { ok: false, reason: "network" };
      }
      continue;
    }
    if (res.tooLarge || res.body.length > maxBytes) {
      return { ok: false, reason: "too_large" };
    }
    const success = res.status >= 200 && res.status < 300;
    if (
      success &&
      (!/^\s*(text\/html|application\/xhtml\+xml|text\/plain)/i.test(
        res.contentType,
      ) ||
        !["", "identity"].includes(res.contentEncoding.toLowerCase()))
    ) {
      return { ok: false, reason: "type" };
    }
    return {
      ok: true,
      status: res.status,
      url: url.href,
      body: success ? decode(res.body, res.contentType) : "",
    };
  }
  return { ok: false, reason: "redirects" };
}
