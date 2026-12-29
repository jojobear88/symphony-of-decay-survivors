import type { CharId, ItemId, Bag } from './types.ts'

export interface ItemDef { name: string; stack: number; cat: 'food' | 'mat' | 'med' | 'joy' | 'tool'; desc: string; food?: number; value: number; dmg?: number }
export const ITEMS: Record<ItemId, ItemDef> = {
  can: { name: 'Thịt hộp', stack: 2, cat: 'food', desc: 'No 42. Không ai hỏi là thịt gì.', food: 42, value: 5 },
  raw: { name: 'Gạo, mì khô', stack: 3, cat: 'food', desc: 'Ăn sống chỉ no 14. Nấu lên mới đáng.', food: 14, value: 2.5 },
  meal: { name: 'Bữa nóng', stack: 1, cat: 'food', desc: 'No 48, ấm bụng, đỡ tuyệt vọng.', food: 48, value: 6 },
  water: { name: 'Nước sạch', stack: 3, cat: 'food', desc: 'Để nấu ăn và rửa vết thương.', value: 1 },
  wood: { name: 'Gỗ', stack: 3, cat: 'mat', desc: 'Chân bàn, nắp đàn. Để dựng đồ, chặn cửa, đốt sưởi.', value: 1 },
  parts: { name: 'Linh kiện', stack: 4, cat: 'mat', desc: 'Đinh, ốc, dây đàn, lò xo.', value: 1.2 },
  cloth: { name: 'Vải', stack: 4, cat: 'mat', desc: 'Màn sân khấu, đồng phục cũ.', value: 0.8 },
  bandage: { name: 'Băng gạc', stack: 2, cat: 'med', desc: 'Băng vết thương.', value: 4 },
  pill: { name: 'Thuốc', stack: 2, cat: 'med', desc: 'Chữa bệnh. Quý hơn mọi thứ trong trường.', value: 6 },
  calm: { name: 'Thuốc an thần', stack: 2, cat: 'med', desc: 'Giữ cho hai mùa trong đầu Cường thôi đổi chỗ.', value: 4 },
  tea: { name: 'Trà', stack: 2, cat: 'joy', desc: 'Một tách cho tỉnh táo. +12 tinh thần.', value: 3 },
  sweet: { name: 'Bánh quy', stack: 3, cat: 'joy', desc: 'No 10, +8 tinh thần. Có vị của ngày trước.', food: 10, value: 3 },
  book: { name: 'Sách', stack: 2, cat: 'joy', desc: 'Đọc để quên. Hoặc đốt để ấm.', value: 1.5 },
  pick: { name: 'Bộ phá khóa', stack: 2, cat: 'tool', desc: 'Dây đàn uốn cong. Mở khóa êm, dùng một lần.', value: 2 },
  crowbar: { name: 'Xà beng', stack: 1, cat: 'tool', desc: 'Cạy khóa, dọn đống đổ nát nhanh gấp đôi. Ồn.', value: 6, dmg: 18 },
  knife: { name: 'Dao gương', stack: 1, cat: 'tool', desc: 'Mảnh gương quấn vải. Im lặng.', value: 6, dmg: 24 },
  pipe: { name: 'Chân đế Cello', stack: 1, cat: 'tool', desc: 'Thép mài nhọn. Nặng tay.', value: 7, dmg: 30 },
  horn: { name: 'Kèn mài', stack: 1, cat: 'tool', desc: 'Miệng kèn đập dẹt thành lưỡi. Sẽ không bao giờ hát được nữa.', value: 9, dmg: 40 },
}
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[]

export interface CharDef {
  name: string; short: string; color: string; role: string; trait: string; bio: string
  bag: number; speed: number; str: number; quiet: number; size: number; heart: number
  base: [hp: number, food: number, rest: number, san: number, bond: number]; hip: number; split: number; head: [number, number]
}
// quiet: hệ số tiếng ồn. heart: cái ác làm người này suy sụp đến đâu. hip/split/head: chỗ cắt sprite (tỉ lệ)
export const CHARS: Record<CharId, CharDef> = {
  az: { name: 'An Thái', short: 'Thái', color: '#e08a3c', role: 'Trumpet. Con trai người lao công.', trait: 'Thuộc đường: mở khóa và dọn đường nhanh hơn. Biết dỗ người khác.', bio: 'Cha cậu lau sàn cho những người có con học ở đây. Cậu biết ngôi trường này từ dưới sàn nhìn lên.', bag: 10, speed: 1, str: 1, quiet: .85, size: 1, heart: 1, base: [80, 72, 80, 74, 100], hip: .65, split: .47, head: [.484, .319] },
  lp: { name: 'Lê Phi', short: 'Phi', color: '#d6b91e', role: 'Trống. Không bao giờ nói dối.', trait: 'Bước chân không tiếng động. Nhanh. Đọc được nhịp camera.', bio: 'Cậu đếm mọi thứ: ngày, bước chân, người đã chết. Hỏi gì cậu cũng trả lời thật.', bag: 8, speed: 1.18, str: 1, quiet: .45, size: 1, heart: .8, base: [82, 72, 82, 72, 30], hip: .626, split: .46, head: [.483, .307] },
  fl: { name: 'Phương Linh', short: 'Linh', color: '#ec7fae', role: 'Piano. Lưng luôn thẳng.', trait: 'Tinh mắt: lục đồ nhanh gấp rưỡi. Băng bó giỏi.', bio: 'Cha chị mổ não người ta. Ông nói một bàn tay run là một bàn tay vô đạo đức.', bag: 8, speed: 1, str: .8, quiet: .8, size: 1, heart: .5, base: [72, 70, 78, 66, 24], hip: .795, split: .46, head: [.499, .15] },
  cc: { name: 'Chu Cường', short: 'Cường', color: '#b9bcc4', role: 'Cello. Hai mùa trong đầu.', trait: 'Rất khỏe, túi lớn, canh cửa tốt. Tâm trí dao động nếu hết thuốc an thần.', bio: 'Huy chương vàng toàn thành phố. Anh nhớ lời hứa rất lâu.', bag: 14, speed: .84, str: 2, quiet: 1.25, size: 1, heart: 1.3, base: [95, 74, 84, 62, 24], hip: .569, split: .45, head: [.493, .127] },
  mm: { name: 'Mỹ Mỹ', short: 'Mỹ Mỹ', color: '#8fc3e0', role: 'Violin. Luôn đứng canh cửa cho người khác.', trait: 'Đàn hay: chơi nhạc hồi nhiều tinh thần hơn. Dễ vỡ.', bio: 'Trong câu chuyện cũ, em nhảy xuống ở tuần thứ hai. Ai cũng biết thế.', bag: 7, speed: 1.02, str: .7, quiet: .75, size: 1, heart: 1.6, base: [68, 66, 70, 48, 30], hip: .775, split: .46, head: [.492, .205] },
  td: { name: 'Tô Diệp', short: 'Diệp', color: '#9ec4a4', role: 'Sáo. Luôn để dành phần cho người khác.', trait: 'Nấu ăn giỏi: thêm một bữa mỗi lần nấu. Thể trạng yếu.', bio: 'Trong câu chuyện cũ, người ta chỉ gọi cậu là "bạn thổi Sáo". Dưới gối cậu có một gói bánh quy.', bag: 8, speed: 1, str: .7, quiet: .7, size: 1, heart: 1.5, base: [62, 64, 72, 70, 30], hip: .68, split: .49, head: [.502, .308] },
  hk: { name: 'Hứa Kha', short: 'Kha', color: '#c96a62', role: 'Guitar. Nằm quay mặt vào tường.', trait: 'Khéo tay: chế đồ đỡ tốn. Mặc cả tốt. Khó giữ lòng trung thành.', bio: 'Trong câu chuyện cũ, cậu khắc lên vách kho: XIN LỖI, TÔI ĐÓI.', bag: 10, speed: 1.05, str: 1, quiet: .8, size: 1, heart: .7, base: [78, 70, 78, 62, 12], hip: .592, split: .49, head: [.495, .196] },
  zb: { name: 'Trí Ba', short: 'Trí Ba', color: '#6d8fe8', role: 'Khối C. Kẻ bắt nạt.', trait: 'Khỏe, lì đòn. Bọn Khối C không động vào hắn.', bio: 'Ba năm học chung, hắn chưa bao giờ nói "làm ơn". Cho đến ngày thứ 35.', bag: 12, speed: .98, str: 1.7, quiet: 1.1, size: 1, heart: .6, base: [88, 72, 82, 66, 20], hip: .578, split: .46, head: [.457, .123] },
  ch: { name: 'Chì', short: 'Chì', color: '#6fb39c', role: 'Câu lạc bộ Vẽ. Người anh.', trait: 'Nhỏ người: khó bị phát hiện, chui được lối hẹp.', bio: 'Mười một tuổi. Cậu vẽ bằng bút chì vì bút chì tẩy được.', bag: 6, speed: 1.1, str: .5, quiet: .4, size: 1, heart: 1.2, base: [74, 72, 82, 72, 60], hip: .743, split: .48, head: [.515, .417] },
  sa: { name: 'Sáp', short: 'Sáp', color: '#e2bd45', role: 'Câu lạc bộ Vẽ. Đứa em.', trait: 'Nhỏ người. Tranh của em làm cả phòng dễ thở hơn.', bio: 'Chín tuổi. Mặt trời trong tranh em luôn màu vàng.', bag: 5, speed: 1.02, str: .4, quiet: .35, size: 1, heart: 1.4, base: [68, 70, 80, 82, 60], hip: .802, split: .47, head: [.493, .489] },
  ha: { name: 'Hân', short: 'Hân', color: '#a7b7c9', role: 'Lớp 11A. Sắp quên tên mình.', trait: 'Người lớn duy nhất trong phòng. Khỏe hơn vẻ ngoài. Hay đói.', bio: 'Miệng cô nhai không ngừng. Trong miệng không có gì.', bag: 10, speed: 1, str: 1.1, quiet: .75, size: 1, heart: 1, base: [80, 60, 76, 52, 15], hip: .775, split: .46, head: [.487, .142] },
  dh: { name: 'Đại Hùng', short: 'Hùng', color: '#c07a50', role: 'Đội trưởng bóng rổ. Đầu lĩnh Khối C.', trait: 'Khỏe nhất trường. Mọi người nghe hắn, vì sợ.', bio: 'Trước kia hắn là người đầu tiên đỡ đồng đội dậy sau mỗi pha ngã.', bag: 14, speed: .95, str: 2, quiet: 1.2, size: 1, heart: .6, base: [95, 74, 84, 70, 20], hip: .637, split: .475, head: [.522, .096] },
  qn: { name: 'Bảo Quân', short: 'Quân', color: '#7f9ec4', role: 'Khối C. Đàn em.', trait: 'Chạy nhanh, lục đồ khéo. Nhát.', bio: 'Cậu ta cười to nhất mỗi khi Trí Ba bắt nạt ai đó. Để không đến lượt mình.', bag: 9, speed: 1.12, str: .8, quiet: .7, size: 1, heart: 1.1, base: [76, 70, 80, 64, 25], hip: .642, split: .465, head: [.426, .269] },
}

// ---- Công trình trong nơi trú ẩn ---------------------------------------------
export interface StationDef { name: string; desc: string; cost?: Bag; time?: number; max?: number; w: number }
export const STATIONS: Record<string, StationDef> = {
  door: { name: 'Cửa chính', desc: 'Tấm chắn giữa chúng ta và phần còn lại của ngôi trường.', w: 40 },
  stash: { name: 'Tủ đồ chung', desc: 'Mọi thứ còn lại nằm ở đây. Chia bữa ở đây.', w: 60 },
  piano: { name: 'Nhạc cụ', desc: 'Chơi nhạc để giữ mình lại. Tiếng nhạc vọng rất xa.', w: 110 },
  easel: { name: 'Giá vẽ', desc: 'Vẽ để giữ mình lại.', w: 70 },
  hoop: { name: 'Bóng rổ', desc: 'Ném rổ để khỏi nghĩ. Tiếng bóng nảy vọng rất xa.', w: 60 },
  bench: { name: 'Bàn mộc', desc: 'Dựng đồ đạc và dụng cụ.', w: 80 },
  sink: { name: 'Vòi nước', desc: 'Nước màu nâu, mùi như đồng xu. Mỗi ngày hứng được một ít.', w: 40 },
  mat: { name: 'Nệm lót sàn', desc: 'Ngủ ở đây đỡ hơn nằm đất.', cost: { wood: 2, cloth: 3 }, time: 1.5, max: 6, w: 90 },
  stove: { name: 'Bếp cồn', desc: 'Nấu 3 gạo + 1 nước + 1 gỗ thành 2 bữa nóng.', cost: { wood: 1, parts: 5 }, time: 2, max: 1, w: 60 },
  heater: { name: 'Lò sưởi thùng sắt', desc: 'Đốt gỗ hoặc sách. Cần khi tuyết rơi, từ ngày 45.', cost: { wood: 2, parts: 6 }, time: 2, max: 1, w: 60 },
  filter: { name: 'Máy lọc nước', desc: 'Mỗi sáng thêm 2 nước sạch.', cost: { parts: 5, cloth: 2 }, time: 2, max: 1, w: 50 },
  trap: { name: 'Bẫy chuột', desc: 'Chuột ở đây béo hơn người. Hai, ba ngày được một con.', cost: { wood: 1, parts: 3 }, time: 1, max: 2, w: 40 },
  chair: { name: 'Góc đọc', desc: 'Một cái ghế, một tấm chăn, một ngọn nến.', cost: { wood: 2, cloth: 2 }, time: 1.5, max: 1, w: 60 },
  radio: { name: 'Máy thu sóng', desc: 'Lắp từ loa hỏng. Nghe xem bên ngoài còn ai.', cost: { parts: 8, wood: 1 }, time: 3, max: 1, w: 50 },
  rubble: { name: 'Đống đổ nát', desc: 'Dọn đi sẽ được ít gỗ và linh kiện, và thêm chỗ ở.', w: 70 },
  cot: { name: 'Người bị trói', desc: 'Dây Mi cứa vào cổ tay hắn mỗi khi hắn cử động.', w: 80 },
}
export const BUILDABLE = ['mat', 'stove', 'filter', 'trap', 'chair', 'heater', 'radio']

export interface Recipe { id: ItemId | 'door'; n: number; cost: Bag; time: number; from?: number }
export const RECIPES: Recipe[] = [
  { id: 'door', n: 1, cost: { wood: 2, parts: 1 }, time: 1.5 },
  { id: 'pick', n: 2, cost: { parts: 2 }, time: 1 },
  { id: 'bandage', n: 1, cost: { cloth: 3, water: 1 }, time: 1 },
  { id: 'pill', n: 1, cost: { tea: 1, water: 2, sweet: 1 }, time: 1.5 },
  { id: 'crowbar', n: 1, cost: { parts: 5, wood: 1 }, time: 2 },
  { id: 'knife', n: 1, cost: { parts: 2, cloth: 2 }, time: 1.5 },
  { id: 'pipe', n: 1, cost: { parts: 6 }, time: 2 },
  { id: 'horn', n: 1, cost: { parts: 9, wood: 1 }, time: 3, from: 31 },
]
export const DAY_START = 8, DAY_END = 20
/** Giây thực cho một giờ trong game. */
export const HOUR_DAY = 9, HOUR_NIGHT = 32
export const H = 270, GAP = 26        // chiều cao phòng, độ dày sàn
