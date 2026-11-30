# Chọn nguyên liệu hay gặp. Khóa là STT trong Bảng thành phần thực phẩm Việt Nam 2007.
# Giá trị: các tên thường dùng trong công thức. Tên bắt đầu bằng "~" là ghép gần đúng (khác loại một chút).
FOODS = {
 # Ngũ cốc, bún, bánh
 4:["gạo","gạo tẻ"], 1:["gạo nếp","nếp"], 5:["gạo lứt"], 7:["bắp","ngô","bắp ngô","ngô ngọt"], 13:["bánh phở","phở"], 20:["bún","bún tươi"], 12:["bánh mì","bánh mỳ"], 22:["mì sợi","mỳ sợi","~mì trứng"], 10:["bánh đa nem","bánh tráng"], 18:["bột mì","bột mỳ"], 17:["bột gạo"], 16:["bột nếp"], 19:["bột bắp","bột ngô"], 38:["miến","miến dong"], 41:["bột đao"], 43:["bột năng","~bột sắn"],
 # Khoai, củ
 37:["khoai tây"], 31:["khoai lang"], 33:["khoai môn"], 36:["khoai sọ"], 27:["sắn","khoai mì","củ sắn"], 30:["khoai từ","củ từ"],
 # Đậu, hạt
 74:["đậu phụ","đậu hũ","tàu hũ"], 59:["đậu xanh"], 53:["đậu đen"], 56:["đậu nành","đậu tương"], 66:["lạc","đậu phộng"], 69:["vừng","mè","mè rang"], 64:["hạt điều"], 50:["cùi dừa","dừa nạo","~cơm dừa"], 81:["sữa đậu nành"], 122:["hạt sen","hạt sen tươi"], 123:["hạt sen khô"],
 # Rau củ
 87:["cà chua"], 89:["cà rốt"], 121:["hành tây"], 119:["hành tím","hành củ","hành khô","~hành"], 120:["hành lá","hành hoa"], 185:["tỏi"], 490:["gừng"], 496:["riềng"], 494:["nghệ","nghệ tươi"], 143:["ớt","ớt sừng","ớt đỏ"], 145:["ớt xanh","~ớt chuông xanh"],
 92:["bắp cải","cải bắp"], 98:["cải xanh","cải bẹ xanh"], 97:["cải thìa"], 95:["cải cúc","tần ô"], 100:["cần tây"], 99:["cần ta","rau cần"], 103:["củ cải trắng","củ cải"], 105:["củ đậu","củ sắn nước"], 109:["dưa leo","dưa chuột"], 85:["bí đỏ","bí ngô"], 84:["bí xanh","bí đao"], 83:["bầu"], 136:["mướp"], 137:["khổ qua","mướp đắng"], 180:["su su"], 178:["su hào"], 181:["súp lơ trắng","bông cải trắng"], 182:["súp lơ xanh","bông cải xanh"], 91:["cà tím"], 111:["đậu cô ve","đậu que"], 112:["đậu đũa"], 113:["đậu hà lan"], 115:["đu đủ xanh"], 118:["giá","giá đỗ","giá đậu xanh"], 140:["ngô bao tử","bắp non"], 141:["ngó sen"],
 135:["măng","măng tươi"], 155:["rau dền đỏ","rau giền đỏ"], 154:["rau dền","rau giền"], 152:["rau đay"], 162:["mồng tơi","rau mồng tơi"], 165:["rau muống"], 168:["rau ngót"], 172:["xà lách","rau sà lách"], 158:["rau lang","rau khoai lang"], 163:["rau mùi","ngò rí","ngò"], 164:["mùi tàu","ngò gai"], 183:["thì là"], 184:["tía tô"], 157:["rau húng","húng lủi"], 170:["rau răm"], 176:["rau thơm","~húng quế"], 139:["ngải cứu"], 108:["dọc mùng","bạc hà (rau)"], 128:["lá lốt"], 147:["me","me chua","~me vắt"], 127:["khế"], 194:["dưa cải","dưa cải bẹ"],
 # Nấm
 203:["mộc nhĩ","nấm mèo"], 204:["nấm hương khô","nấm đông cô khô"], 205:["nấm hương","nấm đông cô"], 206:["nấm mỡ","nấm tây"], 207:["nấm rơm"], 208:["nấm","nấm tươi","~nấm kim châm","~nấm đùi gà","~nấm bào ngư"],
 # Quả
 211:["chanh","quả chanh"], 215:["chuối","chuối tiêu"], 214:["chuối tây","chuối sứ"], 101:["chuối xanh"], 223:["dứa","thơm","khóm"], 210:["cam"], 259:["táo","táo tây"], 263:["xoài","xoài chín"], 225:["đu đủ chín","đu đủ"], 250:["bơ trái","quả bơ"], 516:["nước dừa","nước dừa tươi"],
 # Dầu mỡ đường (gia vị vẫn tính calo)
 266:["dầu ăn","dầu thực vật","~dầu"], 275:["dầu lạc","dầu đậu phộng"], 276:["dầu mè","dầu vừng"], 278:["dầu ô liu","dầu oliu"], 274:["dầu đậu nành"], 268:["mỡ lợn","mỡ heo","~mỡ"], 265:["bơ","bơ lạt"], 269:["bơ thực vật","margarine"], 473:["đường cát","đường vàng","đường nâu","~đường thốt nốt","~đường phèn"], 474:["đường","đường trắng","đường kính"], 486:["mật ong"],
 # Thịt lợn
 295:["thịt nạc","thịt lợn nạc","thịt heo nạc","~thịt thăn","~nạc vai","thịt nạc băm","~thịt băm","~thịt xay"], 296:["~thịt ba chỉ","~thịt ba rọi","~ba chỉ","thịt lợn","thịt heo","~thịt nạc dăm"], 294:["thịt mỡ","thịt lợn mỡ"], 331:["sườn","sườn lợn","sườn heo","sườn non"], 310:["chân giò","giò heo"], 319:["gan lợn","gan heo"], 335:["tim lợn","tim heo"], 312:["dạ dày lợn","bao tử heo"], 309:["bì lợn","da heo"], 332:["tai heo","tai lợn"], 347:["giò lụa","chả lụa"], 342:["chả lợn","chả heo"], 349:["lạp xưởng","lạp xường"], 355:["xúc xích"], 352:["ruốc","chà bông","ruốc thịt lợn"],
 # Bò, gia cầm, khác
 281:["thịt bò","~thịt bò phi lê","~thăn bò"], 282:["~gầu bò","~nạm bò","~bắp bò"], 291:["thịt gà","gà","~ức gà","~đùi gà","~cánh gà","~má đùi gà"], 306:["thịt vịt","vịt"], 318:["gan gà"], 326:["mề gà"], 289:["thịt dê"], 358:["ếch","thịt ếch"],
 # Trứng, sữa
 420:["trứng gà","trứng"], 421:["lòng đỏ trứng gà","lòng đỏ trứng"], 422:["lòng trắng trứng gà","lòng trắng trứng"], 423:["trứng vịt"], 426:["trứng cút","trứng chim cút"], 429:["trứng vịt lộn"], 431:["sữa tươi","sữa bò tươi"], 434:["sữa chua"], 438:["sữa đặc"], 439:["phô mai","pho mát"], 510:["mayonnaise","sốt mayonnaise"],
 # Thủy sản
 382:["cá lóc","cá quả"], 363:["cá chép"], 384:["cá rô phi","~cá điêu hồng"], 383:["cá rô","cá rô đồng"], 386:["cá thu"], 380:["cá nục"], 379:["cá ngừ"], 371:["cá hồi"], 389:["cá trắm"], 390:["cá trê"], 391:["cá trích"], 361:["cá bống"], 374:["cá mè"], 378:["~cá phi lê","~cá basa","cá nạc"], 412:["tôm đồng","~tôm","~tôm tươi","~tôm sú","~tôm thẻ"], 411:["tôm biển"], 413:["tôm khô"], 400:["mực","mực tươi","mực ống"], 399:["mực khô"], 394:["cua đồng"], 393:["cua biển","cua bể"], 395:["ghẹ"], 397:["hến"], 408:["sò"], 398:["lươn"], 401:["ốc","ốc bươu"], 409:["tép"],
}
# Gam cho đơn vị đếm: ƯỚC LƯỢNG của người soạn, không có trong bảng gốc. Là khối lượng lúc mua (trước khi trừ thải bỏ).
UNITS = {
 420:{"quả":60}, 421:{"quả":18}, 422:{"quả":35}, 423:{"quả":70}, 426:{"quả":12}, 429:{"quả":65},
 74:{"bìa":150,"miếng":80,"cái":80}, 12:{"ổ":80,"cái":80}, 10:{"cái":8,"lá":8,"tờ":8,"gói":300}, 7:{"trái":250,"quả":250,"bắp":250},
 87:{"quả":100,"trái":100}, 89:{"củ":100}, 121:{"củ":150,"quả":150}, 119:{"củ":10,"tép":10}, 120:{"nhánh":10,"cây":10,"bó":100}, 185:{"tép":4,"nhánh":4,"củ":30}, 490:{"củ":30,"lát":3,"nhánh":15}, 496:{"củ":40,"lát":4}, 494:{"củ":20}, 143:{"quả":10,"trái":10}, 145:{"quả":100,"trái":100},
 37:{"củ":150}, 31:{"củ":200}, 33:{"củ":300}, 36:{"củ":50}, 103:{"củ":300}, 105:{"củ":300}, 109:{"quả":200,"trái":200}, 180:{"quả":250,"trái":250}, 178:{"củ":250}, 136:{"quả":300,"trái":300}, 137:{"quả":150,"trái":150}, 91:{"quả":200,"trái":200}, 83:{"quả":600,"trái":600},
 92:{"bắp":1000}, 165:{"bó":400,"mớ":400}, 168:{"bó":300,"mớ":300}, 162:{"bó":300,"mớ":300}, 98:{"bó":400,"cây":150}, 97:{"cây":100,"bó":400}, 100:{"cây":80,"nhánh":40}, 163:{"nhánh":5,"bó":50,"nắm":30}, 183:{"nhánh":5,"bó":50}, 184:{"nắm":30,"lá":1}, 128:{"lá":2,"bó":100}, 118:{"nắm":50}, 172:{"cây":150,"lá":10},
 211:{"quả":50,"trái":50}, 215:{"quả":120,"trái":120}, 214:{"quả":100,"trái":100}, 101:{"quả":150,"trái":150}, 223:{"quả":800,"trái":800}, 210:{"quả":200,"trái":200}, 259:{"quả":180,"trái":180}, 263:{"quả":350,"trái":350}, 250:{"quả":250,"trái":250}, 516:{"trái":300,"quả":300,"cốc":250,"ly":250,"chén":200,"bát":300},
 203:{"tai":2}, 204:{"cái":4,"tai":4}, 205:{"cái":15,"tai":15},
 347:{"cây":500,"lát":15}, 355:{"cây":40,"cái":40}, 349:{"cây":50,"cái":50},
 380:{"con":150}, 383:{"con":100}, 361:{"con":30}, 384:{"con":500}, 382:{"con":600}, 394:{"con":25}, 393:{"con":400}, 412:{"con":15}, 400:{"con":200}, 358:{"con":80},
 431:{"hộp":180,"ly":250,"cốc":250}, 434:{"hộp":100}, 438:{"lon":380}, 439:{"lát":20}, 81:{"hộp":200,"ly":250},
 4:{"chén":160,"bát":160,"lon":250}, 20:{"vắt":100},
}
# Khối lượng một ml (g); không ghi thì coi 1 ml = 1 g.
DENSITY = {266:0.92, 275:0.92, 276:0.92, 278:0.92, 274:0.92, 268:0.92, 486:1.4, 474:0.85, 473:0.85, 265:0.95, 269:0.95, 18:0.55, 17:0.6, 16:0.6, 19:0.55, 41:0.6, 43:0.6}
