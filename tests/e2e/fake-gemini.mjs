/**
 * Máy chủ Gemini giả cho e2e: trả JSON dựng sẵn theo câu gửi tới, câu "lỗi trợ lý" trả lỗi 500.
 * `GET /requests` cho biết các câu đã nhận, để test chắc chắn app không gọi Gemini thật.
 */
import { createServer } from "node:http";

const port = Number(process.argv[2]);
const received = [];

function itemsFor(sentence, today) {
  const next = new Date(`${today}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const tomorrow = next.toISOString().slice(0, 10);
  const spend = (source, amount, title) => ({
    kind: "transaction",
    source,
    direction: "expense",
    amount,
    title,
    category: "Ăn uống",
  });
  const call = {
    kind: "todo",
    source: "mai gọi mẹ",
    title: "Gọi mẹ",
    date: tomorrow,
  };
  const answers = {
    "cafe 30k": [spend("cafe 30k", 30000, "cafe")],
    "họp nhóm 3h chiều mai": [
      {
        kind: "event",
        source: "họp nhóm 3h chiều mai",
        title: "Họp nhóm",
        date: tomorrow,
        startTime: "15:00",
      },
    ],
    "mai gọi mẹ": [call],
    "tập thể dục xong": [
      { kind: "habit", source: "tập thể dục xong", habit: "Tập thể dục" },
    ],
    "ghi chú quà sinh nhật": [
      {
        kind: "note",
        source: "ghi chú quà sinh nhật",
        title: "Quà sinh nhật",
        content: "đồng hồ",
      },
    ],
    "cafe 30k và mai gọi mẹ": [spend("cafe 30k", 30000, "cafe"), call],
    // Số tiền không có trong câu nên app phải bỏ mục này.
    "ăn trưa và mai gọi mẹ": [spend("ăn trưa", 45000, "ăn trưa"), call],
  };
  return answers[sentence] ?? [];
}

createServer((req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.method === "GET") {
    send(200, { received });
    return;
  }
  let raw = "";
  req.on("data", (chunk) => (raw += chunk));
  req.on("end", () => {
    try {
      const input = JSON.parse(JSON.parse(raw).contents[0].parts[0].text);
      received.push(input.cau);
      if (input.cau === "lỗi trợ lý") {
        send(500, {
          error: { code: 500, message: "fake", status: "INTERNAL" },
        });
        return;
      }
      const items = itemsFor(input.cau, input.homNay);
      send(200, {
        candidates: [
          {
            content: {
              role: "model",
              parts: [{ text: JSON.stringify({ items }) }],
            },
            finishReason: "STOP",
          },
        ],
      });
    } catch {
      send(400, { error: { code: 400, message: "bad request" } });
    }
  });
}).listen(port, "127.0.0.1");
