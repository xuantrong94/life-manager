import { describe, expect, it } from "vitest";
import {
  detectImageMime,
  fetchPublicImage,
  fetchPublicPage,
  isPublicAddress,
} from "./safe-fetch";

const signal = () => AbortSignal.timeout(3000);
type Options = Parameters<typeof fetchPublicPage>[1];
type Transport = NonNullable<Options["transport"]>;

const reply = (patch: Partial<Awaited<ReturnType<Transport>>> = {}) => ({
  status: 200,
  contentType: "text/html; charset=utf-8",
  contentEncoding: "",
  body: Buffer.from("<p>ok</p>"),
  tooLarge: false,
  ...patch,
});

describe("isPublicAddress", () => {
  it("từ chối mọi dải nội bộ và đặc biệt", () => {
    for (const ip of [
      "127.0.0.1",
      "10.1.2.3",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.1.1",
      "169.254.169.254",
      "100.64.0.1",
      "0.0.0.0",
      "224.0.0.1",
      "255.255.255.255",
      "::1",
      "::",
      "fe80::1",
      "fc00::1",
      "fd12::1",
      "::ffff:127.0.0.1",
      "::ffff:8.8.8.8",
      "64:ff9b::7f00:1",
      "2002:7f00:1::",
      "2001::1",
      "2001:db8::1",
      "abc",
    ]) {
      expect(isPublicAddress(ip), ip).toBe(false);
    }
  });
  it("nhận địa chỉ công khai", () => {
    for (const ip of ["8.8.8.8", "172.32.0.1", "2606:4700:4700::1111"]) {
      expect(isPublicAddress(ip), ip).toBe(true);
    }
  });
});

describe("fetchPublicPage", () => {
  const never: Transport = () => {
    throw new Error("không được gọi mạng");
  };

  it("chặn trước khi nối: giao thức, cổng, tài khoản, IP và tên nội bộ", async () => {
    for (const url of [
      "ftp://example.com/",
      "file:///etc/passwd",
      "http://example.com:8080/",
      "http://u:p@example.com/",
      "http://127.0.0.1/",
      "http://2130706433/",
      "http://0x7f.1/",
      "http://[::1]/",
      "http://[::ffff:7f00:1]/",
      "http://169.254.169.254/latest/meta-data",
      "http://localhost/",
      "http://db/",
      "http://a.localhost/",
      "http://metadata.google.internal/",
      "không phải link",
    ]) {
      expect(
        await fetchPublicPage(url, { signal: signal(), transport: never }),
        url,
      ).toEqual({ ok: false, reason: "blocked" });
    }
  });

  it("tên miền phân giải ra địa chỉ nội bộ bị chặn ngay lúc kết nối", async () => {
    for (const addresses of [
      [{ address: "127.0.0.1", family: 4 }],
      [
        { address: "8.8.8.8", family: 4 },
        { address: "10.0.0.1", family: 4 },
      ],
      [{ address: "::1", family: 6 }],
    ]) {
      const asked: string[] = [];
      // Dùng đường tải thật: nếu địa chỉ lọt qua thì kết quả là "network", không phải "blocked".
      expect(
        await fetchPublicPage("http://noi-bo.example.com/", {
          signal: signal(),
          resolve: (name, done) => {
            asked.push(name);
            done(null, addresses);
          },
        }),
      ).toEqual({ ok: false, reason: "blocked" });
      expect(asked).toEqual(["noi-bo.example.com"]);
    }
  });

  it("kiểm lại từng chặng chuyển hướng", async () => {
    const seen: string[] = [];
    const to =
      (location: string): Transport =>
      async (url) => {
        seen.push(url.href);
        return reply({ status: 302, location });
      };
    expect(
      await fetchPublicPage("https://example.com/a", {
        signal: signal(),
        transport: to("http://127.0.0.1/admin"),
      }),
    ).toEqual({ ok: false, reason: "blocked" });
    expect(seen).toEqual(["https://example.com/a"]);
    seen.length = 0;
    expect(
      await fetchPublicPage("https://example.com/a", {
        signal: signal(),
        transport: to("/b"),
      }),
    ).toEqual({ ok: false, reason: "redirects" });
    expect(seen).toHaveLength(4);
  });

  it("allow được hỏi trước mỗi chặng", async () => {
    const asked: string[] = [];
    const result = await fetchPublicPage("https://example.com/a", {
      signal: signal(),
      transport: async () =>
        reply({ status: 301, location: "https://other.example.org/b" }),
      allow: async (url) => {
        asked.push(url.host);
        return url.host === "example.com";
      },
    });
    expect(result).toEqual({ ok: false, reason: "denied" });
    expect(asked).toEqual(["example.com", "other.example.org"]);
  });

  it("quá lớn, sai loại, bị nén, lỗi mạng", async () => {
    const run = (patch: Parameters<typeof reply>[0], maxBytes?: number) =>
      fetchPublicPage("https://example.com/", {
        signal: signal(),
        maxBytes,
        transport: async () => reply(patch),
      });
    expect(await run({ tooLarge: true })).toMatchObject({
      reason: "too_large",
    });
    expect(await run({}, 3)).toMatchObject({ reason: "too_large" });
    expect(await run({ contentType: "image/png" })).toMatchObject({
      reason: "type",
    });
    expect(await run({ contentEncoding: "gzip" })).toMatchObject({
      reason: "type",
    });
    expect(await run({ status: 404 })).toMatchObject({
      ok: true,
      status: 404,
      body: "",
    });
    expect(
      await run({ status: 204, contentType: "", body: Buffer.alloc(0) }),
    ).toMatchObject({
      ok: true,
      status: 204,
      body: "",
    });
    expect(await run({})).toMatchObject({ ok: true, body: "<p>ok</p>" });
    expect(
      await fetchPublicPage("https://example.com/", {
        signal: signal(),
        transport: async () => {
          throw new Error("ECONNRESET");
        },
      }),
    ).toEqual({ ok: false, reason: "network" });
  });

  it("hết thời gian thì dừng", async () => {
    const result = await fetchPublicPage("http://cham.example.com/", {
      signal: AbortSignal.timeout(100),
      resolve: () => {
        /* không bao giờ trả lời */
      },
    });
    expect(result).toEqual({ ok: false, reason: "network" });
  });
});

describe("detectImageMime & fetchPublicImage", () => {
  const JPEG = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  ]);
  const PNG = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  const WEBP = Buffer.from("RIFF\x24\x00\x00\x00WEBPVP8 ", "latin1");

  it("nhận đúng magic bytes JPEG, PNG, WebP và từ chối HTML/SVG/GIF", () => {
    expect(detectImageMime(JPEG)).toBe("image/jpeg");
    expect(detectImageMime(PNG)).toBe("image/png");
    expect(detectImageMime(WEBP)).toBe("image/webp");
    expect(detectImageMime(Buffer.from("<html><body>hi</body></html>"))).toBeNull();
    expect(detectImageMime(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    expect(detectImageMime(Buffer.from("GIF89a0123456789"))).toBeNull();
    expect(detectImageMime(Buffer.from([0xff, 0xd8]))).toBeNull();
  });

  it("tải ảnh hợp lệ, chặn SSRF, robots.txt, quá lớn và sai định dạng thực tế", async () => {
    const okRes = await fetchPublicImage("https://cdn.example.com/a.jpg", {
      signal: signal(),
      transport: async () =>
        reply({ contentType: "application/octet-stream", body: JPEG }),
    });
    expect(okRes).toMatchObject({ ok: true, mime: "image/jpeg", body: JPEG });

    // Giả mạo header image/jpeg nhưng nội dung là HTML -> bị từ chối
    const fakeRes = await fetchPublicImage("https://cdn.example.com/fake.jpg", {
      signal: signal(),
      transport: async () =>
        reply({
          contentType: "image/jpeg",
          body: Buffer.from("<html>not an image</html>"),
        }),
    });
    expect(fakeRes).toEqual({ ok: false, reason: "type" });

    // Địa chỉ nội bộ bị chặn trước khi gọi mạng
    expect(
      await fetchPublicImage("http://127.0.0.1/secret.png", {
        signal: signal(),
        transport: () => {
          throw new Error("không được gọi mạng");
        },
      }),
    ).toEqual({ ok: false, reason: "blocked" });

    // robots.txt từ chối
    expect(
      await fetchPublicImage("https://cdn.example.com/blocked.png", {
        signal: signal(),
        allow: async () => false,
        transport: async () => reply({ body: PNG }),
      }),
    ).toEqual({ ok: false, reason: "denied" });

    // Quá dung lượng
    expect(
      await fetchPublicImage("https://cdn.example.com/big.png", {
        signal: signal(),
        maxBytes: 8,
        transport: async () => reply({ body: PNG }),
      }),
    ).toEqual({ ok: false, reason: "too_large" });

    // 404 -> network
    expect(
      await fetchPublicImage("https://cdn.example.com/missing.png", {
        signal: signal(),
        transport: async () => reply({ status: 404, body: Buffer.alloc(0) }),
      }),
    ).toEqual({ ok: false, reason: "network" });
  });
});
