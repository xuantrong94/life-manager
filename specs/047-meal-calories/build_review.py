import json, sys, collections
sys.path.insert(0, sys.argv[2])
from curation import FOODS, UNITS, DENSITY
rows = {r["stt"]: r for r in json.load(open(sys.argv[1]))}
missing = [s for s in FOODS if s not in rows]
assert not missing, missing
assert not [s for s in list(UNITS) + list(DENSITY) if s not in FOODS], "đơn vị cho mục chưa chọn"
seen = collections.defaultdict(list)
for s, names in FOODS.items():
    for n in names:
        seen[n.lstrip("~")].append(s)
dup = {k: v for k, v in seen.items() if len(v) > 1}
assert not dup, f"tên ghép trùng: {dup}"
out = ["# Bảng nguyên liệu đề xuất để bạn rà", "",
 "Nguồn kcal và tỷ lệ thải bỏ: Bảng thành phần thực phẩm Việt Nam (Bộ Y tế – Viện Dinh dưỡng, NXB Y học, 2007), do script lấy từ bản PDF.",
 "Cột **gam mỗi đơn vị** và khối lượng 1 ml là **ước lượng của người soạn, không có trong bảng gốc**. Gam là khối lượng lúc mua. Tên có dấu ~ là ghép gần đúng.",
 "", "| STT | Tên trong bảng | kcal/100 g | Thải bỏ % | Tên khớp trong công thức | Gam mỗi đơn vị (ước lượng) | g/ml (ước lượng) |", "|---|---|---|---|---|---|---|"]
for s in sorted(FOODS):
    r = rows[s]
    w = "không ghi" if r["waste"] is None else f'{r["waste"]:g}'
    u = ", ".join(f"{k} {v}" for k, v in UNITS.get(s, {}).items()) or "—"
    out.append(f'| {s} | {r["name"]} | {r["kcal"]:g} | {w} | {", ".join(FOODS[s])} | {u} | {DENSITY.get(s, "—")} |')
open(f"{sys.argv[2]}/review-table.md", "w").write("\n".join(out) + "\n")
print("mục:", len(FOODS), "| tên khớp:", len(seen), "| gần đúng:", sum(n.startswith("~") for v in FOODS.values() for n in v), "| cặp đơn vị ước lượng:", sum(len(v) for v in UNITS.values()), "| thiếu thải bỏ:", [s for s in FOODS if rows[s]["waste"] is None])
for s in (4, 74, 185, 266, 296, 331, 382, 412, 420, 426, 474, 501 if 501 in FOODS else 268):
    r = rows[s]; print(s, r["name"], r["kcal"], "kcal, thải", r["waste"])
