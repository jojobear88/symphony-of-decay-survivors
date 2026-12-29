import type { Bag, DoorDef, LocDef, LocId, MapDef, NpcDef, RoomDef, ScenarioId, SpotDef, Station } from './types.ts'

type R = [id: string, name: string, bg: string, w: number, day?: string]
const row = (f: number, x: number, rs: R[]): RoomDef[] => rs.map(([id, name, bg, w, day]) => { const r = { id, name, bg, x, w, f, day }; x += w; return r })
const map = (rooms: RoomDef[], stairs: [number, number][], doors: DoorDef[] = []): MapDef => ({
  rooms, doors, stairs: stairs.map(([x, f]) => ({ x, f })), floors: Math.max(...rooms.map(r => r.f)) + 1, w: Math.max(...rooms.map(r => r.x + r.w)),
})
const D = (id: string, x: number, f: number, kind: DoorDef['kind']): DoorDef => ({ id, x, f, kind })

// ================= NƠI TRÚ ẨN ================================================
const shelter = (main: R, store: R, small: R, hall: R): MapDef => map([
  ...row(1, 0, [['bath', 'Nhà vệ sinh', 'bath', 300, 'bath_day'], ['st1', 'Cầu thang', 'stairs', 260, 'stairs_day'], main, store]),
  ...row(0, 0, [small, ['st0', 'Cầu thang', 'stairs', 260, 'stairs_day'], ['locker', 'Phòng thay đồ', 'locker', 420, 'locker_day'], hall]),
], [[430, 0]], [D('small', 300, 0, 'rubble'), D('store', 1180, 1, 'rubble')])

export const SHELTER: Record<ScenarioId, { name: string; map: MapDef; play: string; doorX: number }> = {
  music: { name: 'Phòng nhạc', play: 'piano', doorX: 1490, map: shelter(['main', 'Phòng nhạc', 'music', 620, 'music_day'], ['store', 'Kho nhạc cụ', 'salon', 360, 'salon_day'], ['small', 'Phòng tập nhỏ', 'class', 300, 'class_day'], ['hall', 'Sảnh khối A', 'hall2', 560, 'hall2_day']) },
  art: { name: 'Phòng vẽ', play: 'easel', doorX: 1490, map: shelter(['main', 'Phòng vẽ', 'art', 620, 'art_day'], ['store', 'Kho màu', 'council', 360, 'council_day'], ['small', 'Góc đất sét', 'class', 300, 'class_day'], ['hall', 'Hành lang tranh', 'hall2', 560, 'hall2_day']) },
  blockc: { name: 'Nhà thể chất', play: 'hoop', doorX: 1490, map: shelter(['main', 'Sàn đấu', 'gym', 620, 'gym_day'], ['store', 'Phòng dụng cụ', 'infirm', 360, 'infirm_day'], ['small', 'Phòng trọng tài', 'class', 300, 'class_day'], ['hall', 'Hành lang khối C', 'hall2', 560, 'hall2_day']) },
}
/** Vị trí trống để dựng đồ. need: chỉ dùng được sau khi dọn cửa đó. */
export const SLOTS: { x: number; f: number; need?: string }[] = [
  { x: 640, f: 0 }, { x: 750, f: 0 }, { x: 860, f: 0 }, { x: 960, f: 0 }, { x: 640, f: 1 }, { x: 1120, f: 1 }, { x: 1070, f: 0 }, { x: 1190, f: 0 },
  { x: 60, f: 0, need: 'small' }, { x: 160, f: 0, need: 'small' }, { x: 250, f: 0, need: 'small' }, { x: 1240, f: 1, need: 'store' }, { x: 1340, f: 1, need: 'store' }, { x: 1450, f: 1, need: 'store' },
]
export const startStations = (s: ScenarioId): Station[] => {
  const S = (type: string, x: number, f: number, data = 0): Station => ({ id: type + x + f, type, x, f, built: true, lv: 1, data })
  return [S('door', 1490, 0), S('stash', 1030, 1), S(SHELTER[s].play, 880, 1), S('bench', 730, 1), S('sink', 215, 1, 2),
    { ...S('rubble', 322, 0), id: 'small' }, { ...S('rubble', 1150, 1), id: 'store' }, S('mat', 640, 0), S('mat', 750, 0)]
}

// ================= CÁC KHU TRONG TRƯỜNG ======================================
const box = (id: string, x: number, f: number, name: string, loot: Bag, o: Partial<SpotDef> = {}): SpotDef => ({ id, kind: 'box', x, f, name, loot, ...o })
const hide = (x: number, f: number, name = 'Chỗ nấp'): SpotDef => ({ id: `h${x}_${f}`, kind: 'hide', x, f, name })
const ev = (id: string, x: number, f: number, name: string, o: Partial<SpotDef> = {}): SpotDef => ({ id, kind: 'event', x, f, name, ev: id, ...o })
const cam = (x: number, f: number): SpotDef => ({ id: `c${x}_${f}`, kind: 'camera', x, f, name: 'Camera' })
const guard = (id: string, f: number, a: number, b: number, o: Partial<NpcDef> = {}): NpcDef => ({ id, kind: 'guard', sprite: 'npc_guard', name: 'Kẻ đeo mặt nạ', x: a, f, patrol: [a, b], hp: 110, str: 1.5, ...o })
const thug = (id: string, f: number, a: number, b: number, o: Partial<NpcDef> = {}): NpcDef => ({ id, kind: 'hostile', sprite: 'npc_mob', name: 'Bọn Khối C', x: a, f, patrol: [a, b], hp: 70, str: 1, ...o })
const soul = (id: string, x: number, f: number, name: string, o: Partial<NpcDef> = {}): NpcDef => ({ id, kind: 'neutral', sprite: 'npc_kid2', name, x, f, hp: 50, str: .6, ...o })

export const LOCS: LocDef[] = [
  { id: 'canteen', name: 'Căng tin', danger: 1, from: 1, entry: [40, 0], hint: 'Nhiều thức ăn', blurb: 'Bàn ghế đổ ngổn ngang. Trong góc có người đang quay thứ gì đó nhỏ và có đuôi trên lửa.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'corridor', 420], ['s', 'Cầu thang', 'stairs', 260], ['m', 'Căng tin', 'cafe', 640], ['k', 'Bếp', 'kitchen', 440]]), ...row(1, 420, [['s2', 'Cầu thang', 'stairs', 260], ['r', 'Phòng ăn giáo viên', 'refec', 480], ['w', 'Kho khô', 'locker', 320]])], [[550, 0]], [D('k', 1320, 0, 'door'), D('w', 1160, 1, 'locked')]),
    spots: [box('t1', 760, 0, 'Khay thức ăn thừa', { raw: 2, water: 1 }), box('t2', 980, 0, 'Máy bán hàng vỡ', { sweet: 2, parts: 2 }), box('f1', 1420, 0, 'Tủ lạnh chết', { can: 2, raw: 2 }), box('f2', 1560, 0, 'Nồi cơm công nghiệp', { raw: 4, water: 2 }), box('f3', 1700, 0, 'Ngăn kéo bếp', { cloth: 2, parts: 3, tea: 1 }),
      box('r1', 780, 1, 'Tủ ly tách', { tea: 2, wood: 2 }), box('r2', 1040, 1, 'Bàn giáo viên', { sweet: 1, book: 1, can: 1 }), box('w1', 1240, 1, 'Kệ đồ hộp', { can: 5 }), box('w2', 1400, 1, 'Bao gạo rách', { raw: 5 }),
      hide(300, 0, 'Tủ chổi'), hide(1130, 0, 'Gầm bàn'), hide(900, 1, 'Sau rèm'), cam(250, 0)],
    npcs: [soul('sen', 1060, 0, 'Anh Khải, lớp 12', { sprite: 'sen_normal', talk: 'n_senior', hp: 90, str: 1.4, to: 30 }), thug('t1', 1, 760, 1080, { from: 20 }), guard('g1', 0, 90, 1250, { from: 24 }), thug('t2', 0, 1380, 1660, { from: 31 })] },
  { id: 'blockb', name: 'Khu lớp học Khối B', danger: 1, from: 1, entry: [40, 0], hint: 'Gỗ, vải, vài thứ bị bỏ quên', blurb: 'Ba mươi mốt cánh cửa. Sau một vài cánh, vẫn còn người thở.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'corridor', 380], ['a', 'Lớp 7A', 'class', 480], ['s', 'Cầu thang', 'stairs', 260], ['b', 'Lớp 7B', 'salon', 480]]), ...row(1, 500, [['d', 'Lớp 9C', 'class', 360], ['s2', 'Cầu thang', 'stairs', 260], ['e', 'Lớp 10A', 'salon', 480]])], [[990, 0]], [D('a', 380, 0, 'door'), D('b', 1120, 0, 'door'), D('d', 860, 1, 'door')]),
    spots: [box('a1', 520, 0, 'Ngăn bàn', { sweet: 1, book: 1, cloth: 1 }), box('a2', 760, 0, 'Bàn gãy', { wood: 4 }), box('b1', 1250, 0, 'Tủ lớp', { cloth: 3, parts: 2 }), box('b2', 1480, 0, 'Cặp sách bỏ lại', { raw: 1, sweet: 2, water: 1 }), box('d1', 640, 1, 'Đống ghế', { wood: 5 }), box('e1', 1230, 1, 'Bàn giáo viên', { can: 1, tea: 1, pick: 1 }), box('e2', 1470, 1, 'Loa hỏng', { parts: 5 }),
      hide(230, 0, 'Hốc tường'), hide(1380, 0, 'Gầm bàn'), hide(1340, 1, 'Sau bảng'), ev('n_crying', 680, 0, 'Tiếng khóc', { from: 6 }), ev('n_vending', 860 + 230, 1, 'Máy bán hàng', { from: 3 }), cam(180, 0)],
    npcs: [soul('mai', 300, 0, 'Mai, lớp trưởng 9C', { sprite: 'mai_normal', talk: 'n_mai', to: 40 }), guard('g1', 1, 900, 1540, { from: 28 }), thug('t1', 0, 1180, 1500, { from: 34 })] },
  { id: 'homeec', name: 'Phòng Nữ công', danger: 0, from: 2, entry: [40, 0], hint: 'Thức ăn khô, vải', blurb: 'Những cuốn sách dạy nấu ăn vẫn mở sẵn. Có người đã xé ăn trang có hình bánh kem.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'corridor', 400], ['k', 'Phòng nấu ăn', 'kitchen', 560], ['w', 'Kho vải', 'locker', 360]])], [], [D('w', 960, 0, 'locked')]),
    spots: [box('k1', 520, 0, 'Tủ bếp trên', { raw: 3, tea: 1 }), box('k2', 680, 0, 'Lò nướng', { raw: 1, parts: 2 }), box('k3', 860, 0, 'Tủ lạnh của bé Na', { can: 2, water: 2 }, { owner: 'na' }), box('w1', 1060, 0, 'Cuộn vải', { cloth: 6 }), box('w2', 1210, 0, 'Hộp kim chỉ', { bandage: 1, parts: 2, sweet: 2, can: 1 }), hide(280, 0, 'Hốc tường'), hide(790, 0, 'Gầm bàn bếp')],
    npcs: [soul('na', 600, 0, 'Bé Na', { sprite: 'na_normal', talk: 'n_na', hp: 20, str: .3, to: 44 }), thug('t1', 0, 480, 900, { from: 26 })] },
  { id: 'infirmary', name: 'Phòng y tế', danger: 1, from: 4, entry: [40, 0], hint: 'Thuốc, băng gạc', blurb: 'Tủ thuốc bị cạy từ lâu. Trên giường, tấm ga phủ một hình người.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'hall', 400], ['i', 'Phòng y tế', 'infirm', 500], ['b', 'Nhà vệ sinh', 'bath', 320]]), ...row(1, 400, [['q', 'Phòng cách ly', 'infirm', 500], ['p', 'Tủ dược', 'locker', 320]])], [[430, 0]], [D('i', 400, 0, 'open'), D('p', 900, 1, 'locked')]),
    spots: [box('i1', 560, 0, 'Xe đẩy y tế', { bandage: 2, cloth: 1 }), box('i2', 760, 0, 'Tủ thuốc bị cạy', { pill: 1, calm: 1 }), box('b1', 1080, 0, 'Bồn rửa', { water: 3, cloth: 1 }), box('q1', 640, 1, 'Ngăn tủ đầu giường', { calm: 2, sweet: 1 }, { owner: 'pat' }), box('p1', 980, 1, 'Tủ dược khóa', { pill: 3, calm: 2 }), box('p2', 1130, 1, 'Thùng tiếp tế', { bandage: 3, can: 1 }), hide(240, 0, 'Sau xe lăn'), hide(870, 0, 'Sau rèm'), hide(560, 1, 'Gầm giường'), ev('n_sheet', 690, 0, 'Tấm ga trắng'), cam(330, 0)],
    npcs: [soul('pat', 780, 1, 'Người bệnh', { talk: 'n_patient', sprite: 'pat_normal' }), guard('g1', 0, 80, 860, { from: 15 })] },
  { id: 'library', name: 'Thư viện', danger: 0, from: 5, entry: [40, 0], hint: 'Sách, tài liệu của Mặt Trời Đen', blurb: 'Hàng kệ trống dần. Sách đã thành củi. Nhưng có những tờ giấy không ai dám đốt.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'hall', 380], ['l', 'Thư viện', 'library', 640], ['s', 'Cầu thang', 'stairs', 260]]), ...row(1, 480, [['r', 'Phòng đọc', 'council', 540], ['s2', 'Cầu thang', 'stairs', 260]])], [[1150, 0]], [D('r', 1020, 1, 'door')]),
    spots: [box('l1', 480, 0, 'Kệ văn học', { book: 3 }), box('l2', 660, 0, 'Bàn thủ thư', { tea: 1, pick: 1, parts: 1 }), box('l3', 920, 0, 'Kệ gãy', { wood: 5, book: 1 }), box('r1', 620, 1, 'Tủ báo', { book: 2, cloth: 2 }), box('r2', 900, 1, 'Ba lô giấu kỹ', { can: 1, raw: 2, sweet: 1 }), hide(790, 0, 'Khoảng trống sau kệ sinh học'), hide(740, 1, 'Gầm bàn'), ev('n_doc1', 570, 0, 'Tờ giấy đánh máy'), ev('n_doc2', 760, 1, 'Tập hồ sơ', { from: 18 }), ev('n_doc3', 990, 0, 'Phong bì đỏ', { from: 35 })],
    npcs: [soul('vinh', 720, 0, 'Vinh, trực thư viện', { sprite: 'vinh_normal', talk: 'n_vinh', to: 46 }), thug('t1', 0, 420, 980, { from: 38 })] },
  { id: 'gym', name: 'Nhà thể chất', danger: 3, from: 6, entry: [40, 0], hint: 'Lãnh địa Khối C. Vũ khí, gỗ, đồ cướp được', blurb: 'Bảng điểm vẫn sáng: 60 - 0. Không ai còn nhớ đó là trận nào.',
    map: map([...row(0, 0, [['c', 'Lối vào', 'hall2', 380], ['g', 'Sàn đấu', 'gym', 700], ['s', 'Cầu thang', 'stairs', 260], ['e', 'Phòng dụng cụ', 'locker', 380]]), ...row(1, 700, [['b', 'Khán đài', 'seats', 380], ['s2', 'Cầu thang', 'stairs', 260], ['o', 'Phòng đội trưởng', 'principal', 380]])], [[1210, 0]], [D('e', 1340, 0, 'locked'), D('o', 1340, 1, 'locked')]),
    spots: [box('g1', 520, 0, 'Xe bóng', { cloth: 2, parts: 2 }), box('g2', 960, 0, 'Bục gỗ', { wood: 6 }), box('e1', 1430, 0, 'Tủ dụng cụ', { crowbar: 1, parts: 6 }), box('e2', 1620, 0, 'Lồng sắt', { wood: 4, parts: 4 }), box('b1', 820, 1, 'Dưới ghế khán đài', { sweet: 2, water: 2 }), box('o1', 1450, 1, 'Kho cướp được', { can: 5, raw: 4 }, { owner: 't3' }), box('o2', 1620, 1, 'Ngăn kéo đội trưởng', { pill: 1, tea: 2, pipe: 1 }, { owner: 't3' }), hide(300, 0, 'Sau tủ kính'), hide(760, 0, 'Sau bảng rổ'), hide(960, 1, 'Giữa hàng ghế')],
    npcs: [thug('t1', 0, 440, 1020), thug('t2', 1, 760, 1060, { from: 14 }), thug('t3', 1, 1420, 1640, { hp: 100, str: 1.5, name: 'Lính gác Khối C' })] },
  { id: 'artroom', name: 'Phòng Mỹ thuật', danger: 0, from: 7, entry: [40, 0], hint: 'Hai đứa nhỏ sống ở đây', blurb: 'Tranh vẫn treo. Trong tranh nào mặt trời cũng màu vàng.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'corridor', 380], ['a', 'Phòng vẽ', 'art', 560], ['k', 'Kho màu', 'council', 360]])], [], [D('k', 940, 0, 'door')]),
    spots: [box('a1', 480, 0, 'Khung tranh vỡ', { wood: 4, cloth: 2 }), box('a2', 820, 0, 'Tủ họa cụ', { parts: 3, cloth: 2 }), box('k1', 1040, 0, 'Hộp giấy của tụi nhỏ', { raw: 2, sweet: 2, water: 1 }, { owner: 'kid1' }), box('k2', 1200, 0, 'Gói bọc trong tranh', { can: 2, book: 1 }, { owner: 'kid1' }), hide(260, 0, 'Hốc tường'), hide(660, 0, 'Sau giá vẽ')],
    npcs: [soul('kid1', 1000, 0, 'Chì', { sprite: 'ch_normal', talk: 'n_kids', not: 'kidsGone', hp: 25 }), soul('kid2', 1130, 0, 'Sáp', { sprite: 'sa_normal', talk: 'n_kids', not: 'kidsGone', hp: 20 })] },
  { id: 'council', name: 'Phòng Hội học sinh', danger: 0, from: 8, entry: [40, 0], hint: 'Nơi trao đổi. Đừng gây chuyện', blurb: 'Ở đây vẫn còn một nội quy: không ai đánh ai. Người giữ nội quy ấy ngồi sau bàn, và không bao giờ ngủ.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'hall', 380], ['h', 'Phòng Hội học sinh', 'council', 560], ['f', 'Phòng hồ sơ', 'teachers', 380]])], [], [D('f', 940, 0, 'locked')]),
    spots: [box('h1', 460, 0, 'Thùng rác giấy', { book: 1, parts: 1 }), box('f1', 1040, 0, 'Tủ hồ sơ', { book: 2, tea: 2, parts: 3 }, { owner: 'vy' }), box('f2', 1220, 0, 'Két của Hội', { can: 4, pill: 1, bandage: 1 }, { owner: 'vy' }), hide(260, 0, 'Hốc tường')],
    npcs: [soul('vy', 740, 0, 'Hạ Vy, hội trưởng', { sprite: 'vy_normal', talk: 'n_trade', hp: 90, str: 1.2, not: 'vyGone' }), soul('sec', 880, 0, 'Trực ban', { sprite: 'sec_normal', hp: 90, str: 1.4, not: 'vyGone' })] },
  { id: 'pool', name: 'Hồ bơi', danger: 1, from: 9, entry: [40, 0], hint: 'Nước, đồ bỏ lại', blurb: 'Mặt nước phẳng như gương. Có người ngồi ở mép hồ, nhai không khí.',
    map: map([...row(0, 0, [['c', 'Lối vào', 'locker', 380], ['p', 'Hồ bơi trong nhà', 'pool2', 700], ['m', 'Phòng máy', 'bath', 320]]), ...row(1, 0, [['o', 'Sân hồ ngoài trời', 'pool1', 380], ['v', 'Khán đài hồ', 'seats', 460]])], [[330, 0]], [D('m', 1080, 0, 'rubble')]),
    spots: [box('c1', 120, 0, 'Tủ khóa', { cloth: 3, sweet: 1 }), box('p1', 560, 0, 'Bình lọc', { water: 5 }), box('p2', 920, 0, 'Ghế cứu hộ', { bandage: 1, water: 2 }), box('m1', 1160, 0, 'Máy bơm hỏng', { parts: 8 }), box('m2', 1320, 0, 'Hộp đồ thợ', { can: 2, parts: 3, pick: 1 }), box('o1', 120, 1, 'Thùng tuyết', { water: 3 }), box('v1', 700, 1, 'Dưới ghế', { sweet: 1, can: 1, book: 1 }), hide(250, 0, 'Tủ đồ'), hide(800, 0, 'Sau bục nhảy'), hide(560, 1, 'Giữa hàng ghế')],
    npcs: [soul('han', 740, 0, 'Cô gái đang nhai', { sprite: 'ha_tired', talk: 'n_han', not: 'hanGone', hp: 60 }), thug('t1', 0, 480, 1040, { from: 29 })] },
  { id: 'auditorium', name: 'Hội trường', danger: 1, from: 10, entry: [40, 1], hint: 'Vải màn, gỗ. Có gì đó dưới sân khấu', blurb: 'Sân khấu vẫn sáng. Ở hàng ghế đầu, có người để sẵn một bó hoa khô cho thầy Bành.',
    map: map([...row(1, 0, [['c', 'Sảnh chính', 'hall', 380], ['e', 'Hàng ghế', 'seats', 500], ['t', 'Sân khấu', 'stage', 620]]), ...row(0, 880, [['u', 'Kho âm thanh', 'locker', 380], ['w', 'Dưới sân khấu', 'locker', 300]])], [[1130, 0]], [D('w', 1260, 0, 'locked')]),
    spots: [box('e1', 520, 1, 'Dưới hàng ghế', { sweet: 2, water: 1 }), box('e2', 780, 1, 'Áo khoác bỏ quên', { cloth: 3, tea: 1 }), box('t1', 1000, 1, 'Màn sân khấu', { cloth: 6 }), box('t2', 1380, 1, 'Phông gỗ', { wood: 7 }), box('u1', 950, 0, 'Loa thùng', { parts: 6 }), box('u2', 1060, 0, 'Hộp đạo cụ', { knife: 1, book: 1 }), box('w1', 1440, 0, 'Thùng của lao công', { can: 2, water: 2, tea: 1 }), hide(640, 1, 'Giữa hàng ghế'), hide(1270, 1, 'Cánh gà'), ev('n_flowers', 440, 1, 'Bó hoa khô'), ev('n_hatch', 1520, 0, 'Cánh cửa nhỏ'), cam(300, 1), cam(920, 1)],
    npcs: [guard('g1', 1, 90, 1400, { from: 22 })], },
  { id: 'teachers', name: 'Phòng giáo viên', danger: 2, from: 12, entry: [40, 0], hint: 'Thức ăn, giấy tờ, bản vẽ', blurb: 'Bàn thầy Bành vẫn còn ly trà đã mốc. Trên lịch, ngày 1 được khoanh đỏ: "Tổng duyệt".',
    map: map([...row(0, 0, [['c', 'Hành lang', 'corridor', 400], ['t', 'Phòng giáo viên', 'teachers', 560], ['s', 'Cầu thang', 'stairs', 260]]), ...row(1, 340, [['l', 'Phòng nghỉ', 'refec', 400], ['a', 'Lưu trữ', 'council', 220], ['s2', 'Cầu thang', 'stairs', 260]])], [[1090, 0]], [D('t', 400, 0, 'door'), D('a', 740, 1, 'locked')]),
    spots: [box('t1', 500, 0, 'Ngăn kéo tổ Văn', { tea: 2, book: 1, sweet: 1 }), box('t2', 700, 0, 'Bàn thầy Bành', { sweet: 2, calm: 1 }), box('t3', 890, 0, 'Tủ lạnh nhỏ', { can: 3, water: 2 }), box('l1', 440, 1, 'Tủ bếp', { raw: 4, tea: 1 }), box('l2', 640, 1, 'Vali chưa kịp mang', { can: 2, cloth: 3, pill: 1 }), box('a1', 800, 1, 'Kệ lưu trữ', { book: 2, parts: 3 }), hide(270, 0, 'Hốc tường'), hide(800, 0, 'Gầm bàn'), hide(560, 1, 'Sau rèm'), ev('n_map', 900, 1, 'Khung ảnh tập thể'), cam(200, 0), cam(620, 0)],
    npcs: [guard('g1', 0, 60, 920), guard('g2', 1, 400, 700, { from: 36 })] },
  { id: 'lab', name: 'Phòng thí nghiệm', danger: 2, from: 16, entry: [40, 0], hint: 'Linh kiện, thuốc. Thứ khác nữa', blurb: 'Những lọ mẫu vật xếp thành hàng. Một vài lọ mới hơn những lọ khác.',
    map: map([...row(0, 0, [['c', 'Hành lang', 'hall2', 380], ['l', 'Phòng thí nghiệm', 'lab', 600], ['s', 'Cầu thang', 'stairs', 260]]), ...row(1, 420, [['x', 'Phòng trắng', 'infirm', 340], ['k', 'Kho hóa chất', 'locker', 220], ['s2', 'Cầu thang', 'stairs', 260]])], [[1110, 0]], [D('l', 380, 0, 'locked'), D('x', 760, 1, 'locked')]),
    spots: [box('l1', 480, 0, 'Tủ kính', { parts: 5, pill: 1 }), box('l2', 700, 0, 'Bàn mổ ếch', { bandage: 2, parts: 2 }), box('l3', 900, 0, 'Lọ mẫu vật', { calm: 2, water: 2 }), box('k1', 860, 1, 'Cồn và bông', { bandage: 2, pill: 1 }), box('x1', 520, 1, 'Tủ lạnh có nhãn mặt trời', { pill: 3, can: 3 }), hide(280, 0, 'Sau tủ kính'), hide(800, 0, 'Gầm bàn'), hide(930, 1, 'Sau kệ'), ev('n_white', 660, 1, 'Tấm kính một chiều'), cam(200, 0), cam(850, 0)],
    npcs: [guard('g1', 0, 420, 960), guard('g2', 1, 450, 940, { from: 30 })] },
  { id: 'principal', name: 'Phòng Hiệu trưởng', danger: 3, from: 20, entry: [40, 0], hint: 'Trạm gác của Mặt Trời Đen', blurb: 'Bức chân dung hiệu trưởng bị lật úp vào tường. Màn hình trên bàn đang chiếu một căn phòng rất quen.',
    map: map([...row(0, 0, [['c', 'Sảnh chính', 'hall', 420], ['w', 'Phòng chờ', 'council', 460], ['s', 'Cầu thang', 'stairs', 260]]), ...row(1, 320, [['p', 'Phòng Hiệu trưởng', 'principal', 560], ['s2', 'Cầu thang', 'stairs', 260]])], [[1010, 0]], [D('w', 420, 0, 'door'), D('p', 880, 1, 'locked')]),
    spots: [box('w1', 520, 0, 'Tủ quà biếu', { tea: 3, sweet: 4 }), box('w2', 780, 0, 'Balô của lính gác', { can: 3, bandage: 2 }, { owner: 'g1' }), box('p1', 460, 1, 'Két sắt', { can: 6, pill: 2 }), box('p2', 780, 1, 'Tủ rượu', { tea: 2, water: 3, book: 2 }), hide(300, 0, 'Sau cột'), hide(650, 0, 'Gầm bàn'), hide(620, 1, 'Sau rèm'), ev('n_monitor', 700, 1, 'Màn hình giám sát'), cam(180, 0), cam(820, 1)],
    npcs: [guard('g1', 0, 60, 840), guard('g2', 1, 400, 850), guard('g3', 0, 460, 1080, { from: 32 })] },
  { id: 'music', name: 'Phòng nhạc', danger: 2, from: 10, entry: [40, 0], hint: 'Ban nhạc sống ở đây', blurb: 'Có tiếng Trumpet rất khẽ. Rồi nó dừng lại, vì chúng biết có người đang nghe.',
    map: map([...row(0, 0, [['c', 'Sảnh khối A', 'hall2', 420], ['s', 'Cầu thang', 'stairs', 260], ['l', 'Phòng thay đồ', 'locker', 380]]), ...row(1, 420, [['s2', 'Cầu thang', 'stairs', 260], ['m', 'Phòng nhạc', 'music', 640]])], [[550, 0]], [D('m', 680, 1, 'door')]),
    spots: [box('l1', 780, 0, 'Tủ quần áo', { cloth: 4, wood: 2 }), box('m1', 820, 1, 'Hộp đàn Violin', { can: 3, water: 2 }, { owner: 'cuong' }), box('m2', 1200, 1, 'Tủ nhạc cụ', { raw: 3, sweet: 2, parts: 3 }, { owner: 'cuong' }), hide(300, 0, 'Hốc tường'), hide(960, 0, 'Tủ đồ')],
    npcs: [soul('cuong', 1050, 1, 'Chu Cường', { sprite: 'cc_tired', hp: 120, str: 2, talk: 'n_band', not: 'bandGone' }), soul('linh', 900, 1, 'Phương Linh', { sprite: 'fl_tired', hp: 60, str: 1.2, talk: 'n_band', not: 'bandGone' })] },
]
export const LOC = Object.fromEntries(LOCS.map(l => [l.id, l])) as Record<LocId, LocDef>
export const locsFor = (s: ScenarioId) => LOCS.filter(l => s === 'music' ? l.id !== 'music' : s === 'art' ? l.id !== 'artroom' : l.id !== 'gym')
