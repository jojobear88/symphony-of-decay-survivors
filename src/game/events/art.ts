import type { EventDef, G } from '../types.ts'
import type { Plan } from './index.ts'
import { all, alive, chance, clamp, door, gain, human, join, living, mod, threat } from '../state.ts'
import { crateNews, metronome } from './music.ts'

const kids = (g: G) => alive(g, 'ch', 'sa')
export const ART: EventDef[] = [
  { id: 'a1', title: 'Giờ vẽ', bg: 'art_l', lines: () => ['Cô giáo ra đề: vẽ mặt trời. Chì vẽ bằng bút chì, vì bút chì tẩy được. Sáp vẽ bằng sáp màu, vì sáp màu thì không.', 'Rồi những người đeo mặt trời đỏ trên mặt bước vào. Mặt trời của họ màu đen.', ['loa', 'Chào các em học sinh ưu tú. Xin hãy trở về phòng câu lạc bộ của mình.'], ['sa', 'Anh Chì ơi, họ tô sai màu rồi.']],
    choices: () => [{ t: 'Che mắt em.', do: g => { mod(g, 'sa', { san: 6, bond: 6 }); mod(g, 'ch', { san: -6 }); return ['Chì nhìn thay cho cả hai.'] } }, { t: 'Nắm tay em, chui xuống gầm bàn.', do: g => { all(g, { bond: 6 }); return ['Từ dưới gầm bàn, thế giới chỉ còn là những đôi giày.'] } }] },
  { id: 'a7', title: 'Bị gọi tên', bg: 'corridor_d', bgm: 'tension', sfx: 'step', lines: () => ['Chúng đến lúc trưa và gọi tên từng người trong câu lạc bộ. Mười một cái tên.', 'Khi chúng đọc đến tên thứ mười, hai anh em đã ở sau thùng rác ngoài hành lang, tay bịt miệng nhau.', 'Cửa phòng nhạc bên cạnh hé ra một khe. Có một con mắt sau cặp kính đang nhìn.'],
    choices: () => [{ t: 'Nhìn lại. Lắc đầu: đừng.', do: g => { mod(g, 'ch', { san: -4 }); human(g, 4); return ['Con mắt ấy chớp một cái. Rồi khe cửa khép lại, rất khẽ.', 'Mười cái tên bước đi thẳng hàng. Cái tên thứ mười một và mười hai thì ở lại.'] } }, { t: 'Đếm giày của các bạn, để nhớ.', do: g => { all(g, { san: -5 }); g.flags.shoes = 1; return ['Mười đôi. Một chiếc bị rơi lại. Sáp nhặt nó về, đặt lên kệ, và vẽ thêm chiếc còn lại.'] } }] },
  { id: 'a12', title: 'Cô gái đang nhai', bg: 'hall2_day', lines: () => ['Có người ngồi trước cửa. Một chị lớp 11, tóc màu tro, miệng nhai không ngừng. Trong miệng không có gì.', ['ha', 'Chị không vào đâu. Chị chỉ ngồi đây một lát. Có mùi màu nước. Chị từng thích mùi này.'], ['sa', 'Anh ơi, chị ấy lạnh.']],
    choices: () => [
      { t: 'Mở cửa.', do: g => { join(g, 'ha'); human(g, 6); return [['ha', 'Chị tên là Hân. Nhớ giúp chị nhé. Chị sắp quên rồi.'], 'Sáp viết tên chị lên tường bằng sáp vàng, chữ to bằng người.'] } },
      { t: 'Đẩy cho chị một mẩu bánh qua khe, nhưng không mở.', if: g => g.items.sweet > 0, do: g => { gain(g, { sweet: -1 }); human(g, 1); return ['Chị ăn, cảm ơn, rồi đứng dậy đi. Ở hồ bơi có tiếng nhai suốt đêm.'] } }] },
  { id: 'a15', title: 'Bạn cùng lớp', bg: 'gym_l', lines: () => ['Loa gọi một bạn lớp sáu lên nhà thể chất. Bạn ấy ngồi cạnh Chì từ năm lớp một.', 'Qua ô cửa thông gió chỉ nhìn thấy một thanh sắt, và một anh rất to đang khóc.'],
    choices: () => [{ t: 'Gọi tên bạn qua ô thông gió.', do: g => { human(g, 4); threat(g, 10); mod(g, 'ch', { san: -4 }); return ['Bạn ấy ngẩng lên. Biết có người nhớ tên mình. Chỉ thế thôi, nhưng là tất cả những gì hai anh em có.'] } }, { t: 'Dắt em đi chỗ khác.', do: g => { mod(g, 'ch', { san: -8 }); mod(g, 'sa', { san: 3 }); return [['sa', 'Sao anh hát to thế?'], 'Chì vẫn hát. Hát cho đến khi không còn nghe thấy gì nữa.'] } }] },
  { id: 'a22', title: 'Tranh gia đình', bg: 'art_l', lines: g => ['Sáp vẽ bố mẹ. Bố mẹ trong tranh không có mặt.', ['sa', 'Em quên mắt mẹ màu gì rồi.'], ...(alive(g, 'ha') ? [['ha', 'Chị cũng quên. Mình cùng bịa ra nhé?'] as [string, string]] : [])],
    choices: () => [{ t: '"Màu nâu. Giống em." (Chì không chắc.)', do: g => { mod(g, 'sa', { san: 12, bond: 6 }); mod(g, 'ch', { san: -3 }); return ['Sáp tô rất cẩn thận. Chì tự nhủ rằng nói dối bằng sáp màu thì không tẩy được.'] } }, { t: '"Anh cũng quên rồi."', do: g => { mod(g, 'sa', { san: -3 }); mod(g, 'ch', { san: 6 }); all(g, { bond: 6 }); return ['Hai anh em để trống khuôn mặt. Để dành. Khi nào gặp lại sẽ tô.'] } }] },
  { id: 'a31', title: 'Thử nghiệm: Sự khan hiếm', bg: 'art_day', sfx: 'static', lines: () => [['ht', 'NGÀY THỨ 31. BẮT ĐẦU GIAI ĐOẠN THỬ NGHIỆM: "SỰ KHAN HIẾM". Nguồn cung cấp lương thực định kỳ sẽ bị CẮT vô thời hạn.'], ['sa', 'Khan hiếm là gì hả anh?'], ['ch', 'Là khi phải vẽ nhỏ lại.']],
    choices: () => [{ t: 'Chơi trò ăn cỗ bằng tranh.', do: g => { all(g, { san: 9 }); return ['Bánh kem. Gà quay. Một bát phở có khói bằng bút chì. Sáp ăn no đến mức phải nằm.'] } }, { t: 'Dạy em cách liếm hồ dán bột.', do: g => { all(g, { food: 9, san: -4 }); return ['Hồ dán làm từ bột mì. Điều đó bây giờ quan trọng hơn mọi bảng cửu chương.'] } }] },
  { id: 'a36', title: 'Người hàng xóm', bg: 'corridor_l', lines: () => ['Có tiếng gõ ba nhịp vào vách. Phòng nhạc. Từ hôm có tiếng búa trong đêm, bên ấy im lặng đến đáng sợ.', ['fl', 'Các em có vải vẽ không? Chị đổi cho. Chị có đường.'], 'Giọng chị ngọt như bánh. Dưới khe cửa, có thứ gì đỏ sẫm dính trên mũi giày.'],
    choices: () => [
      { t: 'Đổi.', hint: '3 vải', if: g => g.items.cloth >= 3, do: g => { gain(g, { cloth: -3, sweet: 3, can: 1 }); g.flags.band = 1; return ['Một bàn tay có mười đầu ngón rách toạc đẩy gói đường vào. Nó hoàn toàn không run.', ['fl', 'Ngoan lắm. Đừng mở cửa cho ai nhé. Kể cả chị.']] } },
      { t: 'Không trả lời.', do: g => { all(g, { san: -3 }); return ['Chị đứng đó thêm hai mươi phút. Rồi hát một câu, rồi đi.'] } },
      { t: 'Sáp đẩy qua khe một bức tranh.', if: g => alive(g, 'sa'), do: g => { g.flags.band = 2; human(g, 5); mod(g, 'sa', { san: 5 }); return ['Trong tranh có bốn người cầm nhạc cụ, dưới một mặt trời vàng.', 'Bên kia im lặng rất lâu. Rồi có tiếng ai đó, một giọng con trai, nói: "Về thôi chị."'] } }] },
  { id: 'a42', title: 'Chúng đi từng phòng', bg: 'art_d', bgm: 'tension', sfx: 'step', lines: () => ['Khối C đi từng phòng. Mở cửa. Hét. Đi tiếp. Còn hai phòng nữa.'],
    choices: g => [
      { t: 'Chui vào ống thông gió.', if: g => alive(g, 'ch') || alive(g, 'sa'), do: g => { gain(g, { can: -1, raw: -2 }); if (alive(g, 'ha')) { mod(g, 'ha', { hp: -18, bond: 14 }); return ['Ống chỉ vừa trẻ con. Hân đẩy hai đứa vào, đậy nắp, rồi ngồi xuống giữa phòng, nhai.', 'Chúng đánh chị vài cái rồi chán. "Con này hỏng rồi."', ['ha', 'Diễn thôi mà. Chị diễn giỏi lắm.']] } return ['Từ trong ống, hai anh em nhìn thấy những cái đầu đi qua đi lại, lật tung tranh của mình.'] } },
      { t: 'Chặn cửa bằng tất cả giá vẽ.', do: g => { if (g.door >= 3) { door(g, -1); return ['Cửa cong vào. Rồi thôi.'] } all(g, { hp: -14, san: -6 }); gain(g, { can: -2, raw: -2 }); door(g, -2); return ['Giá vẽ gãy như tăm.'] } }] },
  { id: 'a45', title: 'Tuyết đầu mùa', bg: 'art_l', bgm: 'snow', lines: () => ['Tuyết rơi. Sáp dán mũi vào kính.', ['sa', 'Trang giấy to thế kia mà không ai vẽ gì cả.'], 'Căn phòng bắt đầu lạnh. Từ hôm nay cần có thứ để đốt.'],
    choices: () => [{ t: 'Đốt những bức tranh cũ.', do: g => { gain(g, { wood: 6 }); all(g, { san: -6 }); return ['Màu xanh lá cháy ra khói xanh lá. Bức mặt trời, Sáp giấu đi.'] } }, { t: 'Giữ lại tranh. Ngủ chụm vào nhau.', do: g => { all(g, { san: 5, bond: 6, hp: -3 }); return ['Ba lớp áo, một tấm bạt vẽ, và rất nhiều mặt trời trên tường.'] } }] },
  { id: 'a48', title: 'Không một tiếng động', bg: 'art_d', bgm: 'tension', sfx: 'siren', lines: () => [['loa', 'Đêm nay là bài kiểm tra im lặng. Mọi tiếng động từ 0 giờ đến 3 giờ sẽ bị xử lý tại chỗ.'], 'Một giờ sáng. Sáp sắp ho. Em bịt miệng bằng cả hai tay, vai rung lên.'],
    choices: () => [
      { t: 'Cho em uống nước, từng ngụm nhỏ.', hint: '1 nước', if: g => g.items.water > 0, do: g => { gain(g, { water: -1 }); g.flags.quiet = 1; return ['Mỗi ngụm một nhịp tim. Cơn ho chìm xuống.'] } },
      { t: 'Ép mặt em vào ngực mình.', do: g => { if (chance(.65)) { g.flags.quiet = 1; mod(g, 'sa', { san: -4 }); return ['Em ho vào trong áo, vào trong xương sườn. Chỉ một người nghe thấy.'] } return ['Áo không đủ dày.'] } }] },
  metronome('a48b', 'art_d'),
  { id: 'a53', title: 'Máy bán hàng', bg: 'class_d', bgm: 'tension', lines: () => ['Đêm nay hai anh em cạo đường dính trên khay máy bán hàng ở Khối B. Ngọt. Có cả vị sắt.', 'Rồi có tiếng bước chân. Nhiều người, mà đều như một.', 'Phòng nhạc. Bốn cái bóng. Không ai cầm nhạc cụ như người ta cầm nhạc cụ.', ['fl', 'Khát không em? Chị có nước này. Lại đây.'], 'Người đứng giữa đeo kính vỡ. Mọi người nhìn anh ấy. Chì cũng nhìn anh ấy.'],
    choices: g => [
      { t: 'Giơ bức tranh lên.', hint: 'nếu họ từng nhận tranh của Sáp', if: g => g.flags.band === 2, do: g => { g.flags.free = 1; human(g, 8); return ['Anh ấy cầm lấy. Bốn người cầm nhạc cụ. Mặt trời vàng.', '"Phía sau kệ sách sinh học có một khoảng trống. Trốn ở đó. Đừng tin ai. Kể cả bọn anh."', 'Anh ấy đặt một hộp thịt xuống sàn, rồi đi. Chị váy hồng ngoái lại nhìn lâu nhất.'] } },
      { t: 'Chạy. Lối hẹp sau máy.', do: g => { if (chance(.55 + (alive(g, 'ha') ? .2 : 0))) { all(g, { hp: -5, rest: -20 }); return ['Vừa một đứa trẻ. Không vừa một người lớn cầm dao.', 'Phía sau không có ai đuổi theo. Chỉ có tiếng ai đó đếm nhịp.'] } all(g, { hp: -24, wound: 1 }); return ['Mảnh kính sượt qua vai. Rồi một giọng nói: "Thôi. Để chúng đi."'] } },
      { t: 'Chì đứng chắn trước em.', if: g => kids(g), do: g => { mod(g, 'ch', { hp: -12, san: -6 }); mod(g, 'sa', { bond: 15 }); g.flags.free = 1; human(g, 6); return ['Cậu dang hai tay. Cậu không biết rằng đã có một người thầy từng đứng đúng như thế.', 'Người đeo kính thì biết. Anh ấy quay mặt đi trước.', '"Chạy đi. Trước khi bọn anh đổi ý."'] } }] },
  crateNews('a53b'),
  { id: 'a55', title: 'Dưới sân khấu', bg: 'locker_l', lines: () => ['Dưới sân khấu có một cái cửa nhỏ. Hai anh em tìm thấy nó từ tuần thứ hai, khi chơi trốn tìm. Bên trong là đường hầm có mùi nước lau sàn.', ['sa', 'Nó đi đâu hả anh?'], ['ch', 'Ra ngoài. Nhưng có mắt đỏ nhìn suốt. Phải biết lúc nào nó nhắm.']],
    choices: g => [
      { t: 'Ngồi trong bóng tối và đếm mắt đỏ.', hint: 'cả nhóm mất sức', do: g => { all(g, { rest: -30, hp: -4 }); g.flags.cam = 1; g.flags.exit = 1; return ['Đỏ. Đỏ. Tắt bảy nhịp. Và từ hai giờ bốn mươi đến ba giờ thì tắt hẳn.', 'Sáp vẽ lại tất cả bằng bút đỏ. Bản đồ đầu tiên của em.'] } },
      { t: 'Không. Chờ người lớn đến.', do: g => { mod(g, 'sa', { san: 3 }); return [['ch', 'Sẽ có người đến.'], 'Cậu nói bằng giọng của bố.'] } }] },
  { id: 'a57', title: 'Hai giờ bốn mươi', bg: 'stage_l', lines: g => ['Mắt đỏ nhắm lại. Hai mươi phút.', alive(g, 'ha') ? 'Cửa hầm vừa trẻ con. Hân nhìn nó, rồi nhìn vai mình.' : 'Cửa hầm mở ra không một tiếng kêu. Có người từng tra dầu cho nó rất cẩn thận.', ...(alive(g, 'ha') ? [['ha', 'Gầy thế này rồi, chắc là vừa.'] as [string, string]] : [])],
    choices: g => [
      { t: 'Đi.', do: g => { g.ending = kids(g) ? 'sun' : 'crayon' } },
      { t: 'Ở lại. Ngoài kia tuyết còn lạnh hơn.', do: () => ['Cánh cửa khép lại. Mắt đỏ mở ra.'] }] },
  { id: 'a58', title: 'Sân tuyết', bg: 'yard2_l', bgm: 'tension', sfx: 'siren', lines: () => ['Từ cửa sổ, hai phe đứng trên tuyết như quân cờ. Phòng nhạc. Khối C. Ở giữa là một cái hộp đen.', 'Không ai để ý rằng có người nhỏ hơn đang nhìn.'],
    choices: () => [
      { t: 'Kéo rèm. Bịt tai em lại.', do: g => { all(g, { bond: 6 }); return ['Ba mươi phút. Rồi tuyết lại rơi, rất đều, như thể trang giấy đang được tẩy.'] } },
      { t: 'Treo tất cả tranh mặt trời ra cửa sổ.', do: g => { human(g, 10); mod(g, 'sa', { san: 12 }); g.flags.sunwall = 1; return ['Bốn mươi bảy mặt trời vàng trên tường gạch. Có người dưới sân ngẩng lên. Rồi một người nữa.', 'Không biết có phải vì thế không. Nhưng đêm ấy, tiếng thép dừng lại sớm.'] } }],
    done: g => { for (const p of living(g)) { p.hp = clamp(p.hp + 12); p.food = clamp(p.food + 30) } } },
  { id: 'a60', title: 'Bình minh', bg: 'yard2_l', bgm: 'snow', sfx: 'heli', lines: g => ['Gió thổi tung tranh trên tường. Dây thừng thả xuống. Những đôi ủng, lần này không có mặt nạ.', ['sol', 'Ở đây còn trẻ con! Cháu… các cháu ở đây một mình à?'], alive(g, 'sa') ? 'Sáp đưa cho chú ấy một cây bút vàng.' : 'Chì đưa cho chú ấy một cây bút sáp vàng. Nó không phải của cậu.'],
    choices: g => [
      { t: 'Đọc to những cái tên trên tường.', do: g => { g.ending = alive(g, 'ch', 'sa', 'ha') ? 'names' : kids(g) ? 'sun' : 'crayon' } },
      { t: 'Im lặng, và vẽ lại mọi chuyện.', do: g => { g.ending = kids(g) ? 'sun' : 'crayon' } }] },
]
export const ART_PLAN: Plan[] = [
  { day: 1, at: 'm', id: 'a1' }, { day: 7, at: 'm', id: 'a7' }, { day: 12, at: 'm', id: 'a12' }, { day: 15, at: 'm', id: 'a15' }, { day: 22, at: 'm', id: 'a22', if: kids }, { day: 31, at: 'm', id: 'a31', if: kids }, { day: 36, at: 'm', id: 'a36' },
  { day: 42, at: 'n', id: 'a42' }, { day: 45, at: 'm', id: 'a45', if: g => alive(g, 'sa') }, { day: 48, at: 'n', id: 'a48', if: kids }, { day: 48, at: 'n', id: 'a48b' }, { day: 53, at: 'n', id: 'a53' }, { day: 53, at: 'n', id: 'a53b' },
  { day: 55, at: 'm', id: 'a55', if: kids }, { day: 57, at: 'n', id: 'a57', if: g => !!g.flags.exit || (!!g.flags.map && !!g.flags.cam) }, { day: 58, at: 'n', id: 'a58' }, { day: 60, at: 'm', id: 'a60' },
]
