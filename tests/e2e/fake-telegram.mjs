// Telegram giả cho e2e: ghi lại các tin sendMessage; GET /sent trả danh sách, DELETE /sent xóa.
import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 3198);
let sent = [];

createServer((req, res) => {
  if (req.method === "GET" && req.url === "/sent") {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(sent));
    return;
  }
  if (req.method === "DELETE" && req.url === "/sent") {
    sent = [];
    res.end("{}");
    return;
  }
  if (req.method === "POST" && /\/sendMessage$/.test(req.url ?? "")) {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try {
        sent.push(JSON.parse(body));
      } catch {}
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ ok: true, result: {} }));
    });
    return;
  }
  res.statusCode = 404;
  res.end("{}");
}).listen(port, "127.0.0.1");
