import { describe, expect, it } from "vitest";
import {
  buildShoppingItems,
  diffShoppingItems,
  formatShoppingQty,
  mergeShoppingItems,
  roundShoppingQty,
  SHOPPING_GROUPS,
  SHOPPING_MAX_DAYS,
  SHOPPING_MAX_LISTS,
  shoppingGroup,
  type ShoppingRecipeInput,
  shoppingToText,
} from "./shopping";

describe("shopping.ts — hằng số, làm tròn, định dạng và phân nhóm", () => {
  it("hằng số khớp đặc tả", () => {
    expect(SHOPPING_GROUPS).toEqual([
      "vegetable",
      "meat",
      "seafood",
      "egg_dairy",
      "staple",
      "other",
    ]);
    expect(SHOPPING_MAX_DAYS).toBe(14);
    expect(SHOPPING_MAX_LISTS).toBe(10);
  });

  it("roundShoppingQty: đơn vị đếm làm tròn lên nguyên, khối lượng/thể tích 1 chữ số thập phân", () => {
    expect(roundShoppingQty(1.2, "quả")).toBe(2);
    expect(roundShoppingQty(2.0, "củ")).toBe(2);
    expect(roundShoppingQty(0.25, "bó")).toBe(1);
    expect(roundShoppingQty(150.46, "g")).toBe(150.5);
    expect(roundShoppingQty(1.24, "kg")).toBe(1.2);
    expect(roundShoppingQty(250.04, "ml")).toBe(250);
  });

  it("formatShoppingQty: đổi g ≥ 1000 sang kg, ml ≥ 1000 sang lít, vừa đủ rỗng", () => {
    expect(formatShoppingQty(1200, "g")).toBe("1,2 kg");
    expect(formatShoppingQty(1000, "g")).toBe("1 kg");
    expect(formatShoppingQty(800, "g")).toBe("800 g");
    expect(formatShoppingQty(1500, "ml")).toBe("1,5 lít");
    expect(formatShoppingQty(6, "quả")).toBe("6 quả");
    expect(formatShoppingQty(null, "")).toBe("");
  });

  it("shoppingGroup phân đúng 6 nhóm thực phẩm", () => {
    expect(shoppingGroup("Rau muống")).toBe("vegetable");
    expect(shoppingGroup("Thịt ba chỉ")).toBe("meat");
    expect(shoppingGroup("Cá basa")).toBe("seafood");
    expect(shoppingGroup("Trứng gà")).toBe("egg_dairy");
    expect(shoppingGroup("Gạo trắng")).toBe("staple");
    expect(shoppingGroup("Nước mắm ngon")).toBe("other");
  });
});

describe("mergeShoppingItems", () => {
  it("gộp theo tên bỏ dấu + g↔kg + ml↔l; nuốt vừa đủ khi có số; đơn vị khác nhóm không gộp", () => {
    const merged = mergeShoppingItems([
      { name: "Thịt ba chỉ", qty: 500, unit: "g" },
      { name: "thit ba chi", qty: 0.7, unit: "kg" },
      { name: "Thịt ba chỉ", qty: null, unit: "" }, // bị nuốt
      { name: "Nước dừa", qty: 500, unit: "ml" },
      { name: "Nước dừa", qty: 1, unit: "lít" },
      { name: "Hành tây", qty: 1, unit: "củ" },
      { name: "Hành tây", qty: 200, unit: "g" }, // khác nhóm đơn vị → không gộp
      { name: "Hành lá", qty: null, unit: "" }, // chỉ có vừa đủ → giữ
      { name: "Hành lá", qty: null, unit: "" }, // gộp thành 1 dòng vừa đủ
    ]);

    const pork = merged.find((i) => i.nameKey === "thit ba chi");
    expect(pork).toMatchObject({ qty: 1200, unit: "g", group: "meat" });

    const coconut = merged.find((i) => i.nameKey === "nuoc dua");
    expect(coconut).toMatchObject({ qty: 1500, unit: "ml" });

    const onions = merged.filter((i) => i.nameKey === "hanh tay");
    expect(onions).toHaveLength(2);

    const scallion = merged.filter((i) => i.nameKey === "hanh la");
    expect(scallion).toHaveLength(1);
    expect(scallion[0].qty).toBeNull();
  });
});

describe("buildShoppingItems", () => {
  it("nhân theo suất, bỏ gia vị, tính 1 lần cho cặp cookGroup và đếm món đã xóa", () => {
    const recipes = new Map<string, ShoppingRecipeInput>([
      [
        "r1",
        {
          id: "r1",
          servings: 2,
          ingredients: [
            { name: "Thịt ba chỉ", qty: 300, unit: "g", toTaste: false, kind: "main" },
            { name: "Trứng gà", qty: 1.5, unit: "quả", toTaste: false, kind: "main" },
            { name: "Nước mắm", qty: 2, unit: "thìa canh", toTaste: false, kind: "seasoning" },
          ],
        },
      ],
      [
        "r-del",
        {
          id: "r-del",
          servings: 2,
          ingredients: [
            { name: "Cá hồi", qty: 200, unit: "g", toTaste: false, kind: "main" },
          ],
          deleted: true,
        },
      ],
    ]);

    const res = buildShoppingItems(
      [
        // Cặp dùng chung 4 suất → chỉ tính 1 lần (ratio = 4/2 = 2)
        { recipeId: "r1", servings: 4, cookGroup: "2026-11-30:dinner" },
        { recipeId: "r1", servings: 4, cookGroup: "2026-11-30:dinner" },
        // Món đã xóa mềm → bỏ và đếm
        { recipeId: "r-del", servings: 2, cookGroup: null },
      ],
      recipes,
    );

    expect(res.deletedMealCount).toBe(1);
    expect(res.items.find((i) => i.nameKey === "nuoc mam")).toBeUndefined();
    expect(res.items.find((i) => i.nameKey === "thit ba chi")?.qty).toBe(600);
    expect(res.items.find((i) => i.nameKey === "trung ga")?.qty).toBe(3);
  });
});

describe("diffShoppingItems và shoppingToText", () => {
  it("giữ mục tay và đã mua, tính phần còn thiếu, liệt kê dòng tự sinh không còn", () => {
    const diff = diffShoppingItems(
      [
        {
          id: "1",
          name: "Thịt ba chỉ",
          nameKey: "thit ba chi",
          qty: 1000,
          unit: "g",
          group: "meat",
          source: "auto",
          bought: true,
          boughtQty: null,
        },
        {
          id: "2",
          name: "Cá basa",
          nameKey: "ca basa",
          qty: 500,
          unit: "g",
          group: "seafood",
          source: "auto",
          bought: false,
          boughtQty: null,
        },
        {
          id: "3",
          name: "Nước mắm ngon",
          nameKey: "nuoc mam ngon",
          qty: 1,
          unit: "chai",
          group: "other",
          source: "manual",
          bought: false,
          boughtQty: null,
        },
      ],
      [
        {
          name: "Thịt ba chỉ",
          nameKey: "thit ba chi",
          qty: 1200,
          unit: "g",
          group: "meat",
        },
        {
          name: "Rau muống",
          nameKey: "rau muong",
          qty: 2,
          unit: "bó",
          group: "vegetable",
        },
      ],
    );

    expect(diff.toInsert).toHaveLength(1);
    expect(diff.toInsert[0].name).toBe("Rau muống");
    expect(diff.toUpdate).toEqual([
      { id: "1", qty: 1200, unit: "g", boughtQty: 1000 },
    ]);
    // Cá basa chưa mua không còn → staleItems; Nước mắm ngon là manual → giữ
    expect(diff.staleItems.map((i) => i.id)).toEqual(["2"]);
  });

  it("shoppingToText xuất đúng chữ thuần chỉ gồm mục chưa mua theo nhóm", () => {
    const text = shoppingToText(
      [
        { name: "Rau muống", qty: 2, unit: "bó", group: "vegetable", bought: false },
        { name: "Thịt ba chỉ", qty: 1200, unit: "g", group: "meat", bought: false },
        { name: "Trứng gà", qty: 6, unit: "quả", group: "egg_dairy", bought: true },
      ],
      {
        vegetable: "Rau củ",
        meat: "Thịt",
        seafood: "Cá và hải sản",
        egg_dairy: "Trứng và sữa",
        staple: "Gạo, bột, đậu",
        other: "Khác",
      },
    );
    expect(text).toContain("Rau củ:\n- Rau muống (2 bó)");
    expect(text).toContain("Thịt:\n- Thịt ba chỉ (1,2 kg)");
    expect(text).not.toContain("Trứng gà");
  });
});
