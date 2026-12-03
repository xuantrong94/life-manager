import { describe, expect, it } from "vitest";
import {
  canonicalSpoonUnit,
  findRecipeJsonLd,
  parseIngredientLine,
  robotsAllows,
  SPOON_SIZE_SPELLINGS,
} from "./logic";

const AGENT = "LifeManagerRecipeBot/1.0";
const page = (data: unknown) =>
  `<html><head><script>var a=1</script><script type="application/ld+json">${JSON.stringify(data)}</script></head></html>`;

describe("parseIngredientLine", () => {
  const ok = (line: string, qty: number, unit: string, name: string) =>
    expect(parseIngredientLine(line), line).toEqual({
      name,
      qty,
      unit,
      toTaste: false,
      unparsed: false,
    });
  it("tách các dạng rõ ràng", () => {
    ok("600g thịt ba chỉ", 600, "g", "thịt ba chỉ");
    ok("- 2 muỗng canh nước mắm", 2, "muỗng canh", "nước mắm");
    ok("1/2 quả chanh", 0.5, "quả", "chanh");
    ok("1 1/2 Kg xương", 1.5, "kg", "xương");
    ok("1,5 lít nước dừa", 1.5, "lít", "nước dừa");
    ok("1.000 ml nước", 1000, "ml", "nước");
    ok("Thịt ba chỉ: 600 g", 600, "g", "Thịt ba chỉ");
    ok("Trứng cút 20 quả", 20, "quả", "Trứng cút");
    ok("2 lá chanh", 2, "lá", "chanh");
  });
  it("nhận đủ cách viết thìa/muỗng cà phê và canh, ghi về dạng chuẩn", () => {
    for (const prefix of ["thìa", "muỗng"] as const) {
      for (const spelling of SPOON_SIZE_SPELLINGS["cà phê"]) {
        ok(`2 ${prefix} ${spelling} đường`, 2, `${prefix} cà phê`, "đường");
        ok(
          `Đường 2 ${prefix} ${spelling.toUpperCase()}`,
          2,
          `${prefix} cà phê`,
          "Đường",
        );
      }
      for (const spelling of SPOON_SIZE_SPELLINGS.canh) {
        ok(`1 ${prefix} ${spelling} dầu ăn`, 1, `${prefix} canh`, "dầu ăn");
        ok(
          `Dầu ăn: 1 ${prefix} ${spelling.toUpperCase()}`,
          1,
          `${prefix} canh`,
          "Dầu ăn",
        );
      }
    }
    // Dòng đứng một mình không có tên sau cụm đơn vị vẫn tách như cũ
    ok("1 muỗng cafe", 1, "muỗng", "cafe");
    // "muỗng", "thìa" đứng một mình và "thìa cfx" không thành thìa cà phê
    ok("2 muỗng đường", 2, "muỗng", "đường");
    ok("2 thìa đường", 2, "thìa", "đường");
    ok("2 thìa cfx đường", 2, "thìa", "cfx đường");
    expect(canonicalSpoonUnit("muỗng")).toBeNull();
    expect(canonicalSpoonUnit("thìa")).toBeNull();
    expect(canonicalSpoonUnit("thìa cfx")).toBeNull();
    expect(canonicalSpoonUnit("g")).toBeNull();
  });
  it("vừa đủ và 1 ít", () => {
    for (const line of [
      "Muối: vừa đủ",
      "Tiêu vừa ăn",
      "Dầu ăn (vừa đủ)",
      "Dầu ăn 1 ít",
      "Bột thì là: 1 ít",
      "Tiêu (một ít)",
    ]) {
      expect(parseIngredientLine(line), line).toMatchObject({
        toTaste: true,
        unparsed: false,
        qty: null,
      });
    }
    expect(parseIngredientLine("Muối: vừa đủ").name).toBe("Muối");
    expect(parseIngredientLine("Dầu ăn 1 ít").name).toBe("Dầu ăn");
  });
  it("dòng cực dài trả về nhanh", () => {
    const start = performance.now();
    for (const line of ["a ".repeat(200_000) + "1 g", "x:".repeat(200_000)]) {
      expect(parseIngredientLine(line).unparsed).toBe(true);
    }
    expect(performance.now() - start).toBeLessThan(1500);
  });
  it("không chắc thì giữ cả dòng, để trống", () => {
    for (const line of [
      "Một ít hành lá và ớt",
      "20 trứng cút",
      "2-3 quả ớt",
      "2 - 3 kg thịt",
      "Ớt 2-3 quả",
      "600 giá đỗ",
      "0 g muối",
      "Gia vị",
    ]) {
      expect(parseIngredientLine(line), line).toEqual({
        name: line,
        qty: null,
        unit: "",
        toTaste: false,
        unparsed: true,
      });
    }
  });
});

describe("findRecipeJsonLd", () => {
  const recipe = {
    "@type": ["Recipe"],
    name: "Th&#7883;t kho &amp; tr&#7913;ng",
    image: ["https://cdn.example.com/thumb.jpg"],
    recipeYield: "4 người",
    recipeIngredient: ["600g <b>thịt</b>", "Muối vừa đủ", "Dầu ăn 1 ít", ""],
    recipeInstructions: [
      {
        "@type": "HowToSection",
        itemListElement: [
          {
            "@type": "HowToStep",
            name: "Bước 1: Sơ chế & ướp thịt",
            text: "<p>Rửa sạch thịt.</p><p>Ướp thịt 20 phút.</p>",
            image: [
              { "@type": "ImageObject", url: "https://cdn.example.com/s1-1.jpg" },
              "https://cdn.example.com/s1-2.jpg",
            ],
          },
        ],
      },
      { "@type": "HowToStep", text: "Kho nhỏ lửa" },
      {
        "@type": "HowToStep",
        name: "Bước 3: Thành phẩm",
        text: "",
        image: ["https://cdn.example.com/s3-1.jpg"],
      },
    ],
    prepTime: "PT20M",
    cookTime: "PT1H",
  };
  it("đọc trong @graph, giữ tên bước, tách đoạn, ảnh bước và ảnh đại diện", () => {
    expect(
      findRecipeJsonLd(page({ "@graph": [{ "@type": "WebPage" }, recipe] })),
    ).toEqual({
      name: "Thịt kho & trứng",
      servings: 4,
      ingredients: [
        { name: "thịt", qty: 600, unit: "g", toTaste: false, unparsed: false },
        { name: "Muối", qty: null, unit: "", toTaste: true, unparsed: false },
        { name: "Dầu ăn", qty: null, unit: "", toTaste: true, unparsed: false },
      ],
      thumbnailUrl: "https://cdn.example.com/thumb.jpg",
      steps: [
        {
          title: "Sơ chế & ướp thịt",
          text: "Rửa sạch thịt.\nƯớp thịt 20 phút.",
          imageUrls: [
            "https://cdn.example.com/s1-1.jpg",
            "https://cdn.example.com/s1-2.jpg",
          ],
        },
        { title: "", text: "Kho nhỏ lửa", imageUrls: [] },
        {
          title: "Thành phẩm",
          text: "",
          imageUrls: ["https://cdn.example.com/s3-1.jpg"],
        },
      ],
      totalMinutes: 80,
      truncated: false,
    });
  });
  it("thiếu dữ liệu thì để trống; số suất mơ hồ không đoán", () => {
    const draft = findRecipeJsonLd(
      page({
        "@type": "Recipe",
        name: "A",
        recipeYield: "4-6 người",
        recipeIngredient: ["x"],
        totalTime: "mãi",
      }),
    );
    expect(draft).toMatchObject({
      servings: null,
      totalMinutes: null,
      thumbnailUrl: null,
      steps: [],
    });
  });
  it("không có công thức thì null; JSON hỏng, thẻ dở dang không làm lỗi", () => {
    for (const html of [
      "<html></html>",
      page({ "@type": "Article", name: "A" }),
      page({ "@type": "Recipe", name: "A", recipeIngredient: [] }),
      '<script type="application/ld+json">{oops</script>',
      '<script type="application/ld+json">{"@type":"Recipe"}',
    ]) {
      expect(findRecipeJsonLd(html), html).toBeNull();
    }
  });
  it("cắt theo giới hạn bước/ảnh và báo đã cắt", () => {
    const draft = findRecipeJsonLd(
      page({
        "@type": "Recipe",
        name: "a".repeat(200),
        image: "https://cdn.example.com/thumb.jpg",
        recipeIngredient: Array(60).fill("1 g muối"),
        recipeInstructions: [
          {
            "@type": "HowToStep",
            name: "Bước 1",
            text: "b".repeat(2500),
            image: Array.from(
              { length: 45 },
              (_, i) => `https://cdn.example.com/img-${i}.jpg`,
            ),
          },
        ],
      }),
    )!;
    expect(draft.name).toHaveLength(80);
    expect(draft.ingredients).toHaveLength(50);
    expect(draft.steps).toHaveLength(1);
    expect(draft.steps[0].text).toHaveLength(2000);
    // 1 ảnh đại diện + 39 ảnh bước = 40 ảnh tối đa
    expect(draft.steps[0].imageUrls).toHaveLength(39);
    expect(draft.truncated).toBe(true);
  });
  it("trang nhiều thẻ dở dang vẫn xong nhanh", () => {
    const hostile = "<script ".repeat(200_000) + "<".repeat(200_000);
    const start = performance.now();
    expect(findRecipeJsonLd(hostile)).toBeNull();
    expect(performance.now() - start).toBeLessThan(1500);
  });
});

describe("robotsAllows", () => {
  const txt = [
    "User-agent: ClaudeBot",
    "Disallow: /",
    "",
    "User-agent: *",
    "Disallow: /private",
    "Allow: /private/ok",
    "Disallow: /*.pdf$",
    "Disallow:",
  ].join("\n");
  it("nhóm * khi bot không được nêu tên; luật dài nhất thắng", () => {
    expect(robotsAllows(txt, "/cong-thuc/a", AGENT)).toBe(true);
    expect(robotsAllows(txt, "/private/x", AGENT)).toBe(false);
    expect(robotsAllows(txt, "/private/ok/1", AGENT)).toBe(true);
    expect(robotsAllows(txt, "/a.pdf", AGENT)).toBe(false);
    expect(robotsAllows(txt, "/a.pdf?x=1", AGENT)).toBe(true);
  });
  it("nhóm nêu tên bot thắng nhóm *", () => {
    const named = `User-agent: *\nDisallow: /\n\nUser-agent: lifemanagerrecipebot\nUser-agent: other\nAllow: /`;
    expect(robotsAllows(named, "/a", AGENT)).toBe(true);
    expect(
      robotsAllows(
        "User-agent: LifeManagerRecipeBot\nDisallow: /",
        "/a",
        AGENT,
      ),
    ).toBe(false);
  });
  it("rỗng là cho phép; nhiều dấu * không làm chậm", () => {
    expect(robotsAllows("", "/a", AGENT)).toBe(true);
    const heavy = `User-agent: *\nDisallow: /${"*a".repeat(2000)}b`;
    expect(robotsAllows(heavy, "/" + "a".repeat(5000), AGENT)).toBe(true);
  });
});
