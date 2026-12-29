import type { EventDef, G } from '../types.ts'
import type { Plan } from './index.ts'
import { all, alive, chance, clamp, die, gain, human, living, mod, threat } from '../state.ts'
import { crateNews, fight, metronome } from './music.ts'

export const BLOCKC: EventDef[] = [
  { id: 'c1', title: 'Sáu mươi - không', bg: 'gym_l', lines: () => ['Bảng điểm đang ở 60 - 0 thì đèn tắt. Đội trưởng Đại Hùng đỡ một đứa vừa ngã dậy. Đó là lần cuối cùng hắn làm thế.', ['loa', 'Chào các em học sinh ưu tú. Kể từ hôm nay, ngôi trường này thuộc về Mặt Trời Đen.'], ['dh', 'Khối C ở lại đây. Khóa hết cửa. Từ giờ ai nghe tao thì sống.'], 'Trí Ba bẻ khớp tay. Bảo Quân cười to nhất, để không ai thấy cậu ta run.'],
    choices: () => [{ t: 'Gom hết đồ trong máy bán hàng trước khi người khác kịp nghĩ ra.', do: g => { gain(g, { sweet: 3, water: 3, can: 2 }); human(g, -3) ; return ['Nhanh tay thì no. Đó là bài học đầu tiên.'] } }, { t: 'Mở cửa cho đám lớp dưới vào.', do: g => { human(g, 6); gain(g, { can: -1 }); all(g, { bond: 5 }); return [['zb', 'Mày mềm lòng từ bao giờ thế?'], ['dh', 'Từ lúc tao là đội trưởng.']] } }] },
  { id: 'c5', title: 'Thuế', bg: 'hall2_day', lines: () => ['Trí Ba có ý tưởng. Hắn luôn có ý tưởng.', ['zb', 'Mấy phòng câu lạc bộ kia có đồ mà không có nắm đấm. Mình có nắm đấm. Gọi là thuế.']],
    choices: () => [{ t: 'Đi thu thuế.', do: g => { gain(g, { can: 2, raw: 3 }); human(g, -8); threat(g, 6); g.flags.tax = 1; return ['Câu lạc bộ Cờ vua đưa ra bốn hộp, xếp rất ngay ngắn.', 'Quân cười. Đêm ấy cậu ta nôn.'] } }, { t: '"Mình canh gác cho họ. Đổi lại họ góp đồ ăn."', do: g => { gain(g, { raw: 3 }); human(g, 5); threat(g, -8); return ['Nghe cũng giống thuế. Nhưng có người nói cảm ơn.'] } }] },
  { id: 'c10', title: 'Hộp bị thiếu', bg: 'gym_day', lines: () => ['Thiếu một hộp. Quân đứng ở góc phòng, tay giấu sau lưng.', ['dh', 'Luật là luật.'], ['qn', 'Em… em để dành cho em gái em. Nó học lớp bốn. Ở dãy bên kia.']],
    choices: () => [
      { t: 'Đánh cậu ta, cho mọi người xem.', do: g => { mod(g, 'qn', { hp: -20, san: -14, bond: -14 }); human(g, -8); threat(g, -8); return ['Từ đó không thiếu hộp nào nữa. Cũng không ai kể với ai điều gì nữa.'] } },
      { t: 'Đưa thêm một hộp. "Mang sang cho nó."', hint: '1 thịt hộp', if: g => g.items.can > 0, do: g => { gain(g, { can: -1 }); mod(g, 'qn', { san: 16, bond: 22 }); human(g, 8); return ['Quân đi, rồi quay lại. Cậu ta vẫn cầm hai hộp. Cậu ta không nói gì suốt ba ngày.'] } }] },
  { id: 'c15', title: 'Khán giả', bg: 'gym_l', bgm: 'tension', lines: () => ['Bọn đeo mặt nạ mượn sàn đấu. Chúng dẫn đến một anh to lớn của phòng nhạc, và một đứa lớp sáu.', 'Khối C được mời ngồi khán đài. Vé miễn phí.'],
    choices: () => [
      { t: 'Ngồi xem. Không chớp mắt.', do: g => { all(g, { san: -7 }); human(g, -5); return ['Khi xong, không ai vỗ tay. Bảng điểm vẫn 60 - 0.'] } },
      { t: 'Hùng đứng dậy: "Sân này của tôi. Không ai đánh trẻ con trên sân này."', do: g => { mod(g, 'dh', { hp: -26, wound: 1, san: 8 }); human(g, 10); g.flags.stood = 1; return ['Chúng đánh hắn thay cho đứa bé. Hắn đếm từng cái, như đếm ném phạt.', 'Lúc được dẫn đi, đứa bé cúi chào hắn, đúng kiểu chào đội trưởng.'] } }] },
  { id: 'c23', title: 'Thằng con lao công', bg: 'hall2_l', lines: () => ['Thái của phòng nhạc đi ngang qua, ôm một cái túi. Ba năm nay, mỗi khi Trí Ba thấy khó chịu trong người, hắn tìm Thái.', ['zb', 'Hôm nay tao đang rất khó chịu trong người.']],
    choices: () => [
      { t: 'Giật túi.', do: g => { gain(g, { can: 1, water: 2 }); human(g, -5); g.flags.az = 1; mod(g, 'zb', { san: 4 }); return ['Thái không chống cự. Cậu ta chỉ lau kính và nhìn. Cái nhìn ấy theo Trí Ba về tận chỗ ngủ.'] } },
      { t: 'Để cậu ta đi.', do: g => { human(g, 4); mod(g, 'zb', { san: -3 }); g.flags.az = 2; return [['zb', 'Biến.'], 'Đi được mười bước, Thái đặt một gói bánh quy xuống sàn. Không ai hiểu vì sao. Trí Ba thì hiểu, và hắn ghét điều đó.'] } }] },
  { id: 'c31', title: 'Thử nghiệm: Sự khan hiếm', bg: 'gym_day', sfx: 'static', lines: () => [['ht', 'NGÀY THỨ 31. BẮT ĐẦU GIAI ĐOẠN THỬ NGHIỆM: "SỰ KHAN HIẾM".'], ['qn', 'Hết xe đẩy rồi à? Thế… mình ăn gì?'], ['zb', 'Phòng nhạc có thịt. Tao ngửi thấy mùi.'], 'Đại Hùng nhìn bảng điểm. Hắn đã nhìn nó rất nhiều.'] },
  { id: 'c32', title: 'Nhát búa', bg: 'hall2_d', bgm: 'tension', sfx: 'bang', lines: () => ['Trước cửa phòng nhạc. Năm người, một cây búa. Bên trong không có tiếng động nào.', ['zb', 'Chúng nó sợ đến câm rồi.'], 'Quân nhìn thấy một sợi dây đàn căng ngang khe cửa. Cậu ta mở miệng.'],
    choices: g => [
      { t: 'Đập.', do: g => { human(g, -7); if (chance(.5)) { mod(g, 'zb', { hp: -40, wound: 2, san: -14 }); gain(g, { can: 2 }); return ['Cửa đổ. Dây đàn. Mũi thép. Trí Ba ngã.', 'Đàn em bỏ chạy, không một ai ngoái lại. Trừ Đại Hùng. Hắn quay lại, vác Trí Ba lên vai.', 'Trước kia hắn vẫn là người đầu tiên đỡ đồng đội dậy.'] } die(g, 'zb', 'Bị giữ lại trong phòng nhạc', 'lost'); g.flags.zbTaken = 1; return ['Cửa đổ. Dây đàn. Mũi thép. Tất cả bỏ chạy.', 'Đến hành lang mới đếm lại: thiếu một.', ['qn', 'Em nghe anh ấy gọi. Em nghe rõ lắm. Anh ấy gọi tên em.']] } },
      { t: 'Hạ búa xuống. "Về."', do: g => { mod(g, 'zb', { san: -8, bond: -6 }); human(g, 8); threat(g, 6); g.flags.spared = 1; return [['zb', 'Mày sợ à?'], ['dh', 'Ừ. Nghe đi. Yên lặng thế này không phải là sợ. Là chờ.']] } },
      { t: 'Gõ cửa. Đề nghị đổi đồ.', hint: '3 linh kiện, 2 gỗ', if: g => g.items.parts >= 3 && g.items.wood >= 2, do: g => { gain(g, { parts: -3, wood: -2, can: 2 }); human(g, 6); g.flags.spared = 1; return ['Rất lâu. Rồi khe cửa đẩy ra hai hộp thịt.', 'Một giọng nói vô cùng lịch sự: "Lần sau xin gõ nhẹ hơn. Có người đang ngủ."'] } }] },
  { id: 'c38', title: 'Lớp bốn', bg: 'class_d', lines: g => alive(g, 'qn') ? ['Dãy lớp bốn. Quân đứng trước một cánh cửa đã mở sẵn. Trên bàn có một hộp thịt chưa khui.', ['qn', 'Em mang đến từ hôm nảo hôm nào. Nó không mở được nắp.']] : ['Dãy lớp bốn không còn ai. Trên bàn có một hộp thịt chưa khui.'],
    choices: () => [{ t: 'Ngồi xuống cạnh.', do: g => { mod(g, 'qn', { san: 8, bond: 12 }); all(g, { san: -4 }); human(g, 3); return ['Không ai cười to nữa. Từ hôm ấy, Quân nói bằng giọng thật của mình. Nó nhỏ hơn mọi người tưởng.'] } }, { t: 'Lấy hộp thịt.', do: g => { gain(g, { can: 1 }); human(g, -8); mod(g, 'qn', { san: -16, bond: -10 }); return ['Phí thì cũng phí.'] } }] },
  { id: 'c42', title: 'Càn quét', bg: 'corridor_l', bgm: 'tension', lines: () => ['Đói. Mười mấy đứa Khối C đứng thành hàng, chờ một câu nói.', ['dh', 'Đi từng phòng. Lấy hết.'], 'Hắn nghe thấy giọng mình, và không nhận ra nó.'],
    choices: () => [
      { t: 'Đi. Không chừa phòng nào.', do: g => { gain(g, { can: 4, raw: 4, bandage: 1 }); human(g, -16); all(g, { san: -5 }); g.flags.sweep = 1; return ['Có những cánh cửa mở ra rồi không còn ai để đóng lại.', 'Đèn đỏ trên góc trần sáng suốt đêm.'] } },
      { t: 'Chỉ lấy một nửa mỗi phòng.', do: g => { gain(g, { can: 2, raw: 2 }); human(g, -5); return [['zb', 'Cướp mà cũng có phép tắc.'], ['dh', 'Để tháng sau họ còn sống mà cướp.'], 'Không ai chắc đó có phải là một câu đùa.'] } },
      { t: '"Quay về. Không phải thế này."', do: g => { human(g, 12); all(g, { bond: 6, san: 4 }); threat(g, 10); return ['Một nửa bỏ đi, tự lập nhóm khác. Một nửa ở lại, và ngủ được.'] } }] },
  { id: 'c45', title: 'Tuyết đầu mùa', bg: 'gym_l', bgm: 'snow', lines: () => ['Tuyết lọt qua mái, rơi đúng vào vòng rổ.', ['qn', 'Ba điểm.'], 'Lần đầu tiên sau nhiều tuần, có người cười mà không phải vì sợ. Nhưng trời đang lạnh dần. Cần có thứ để đốt.'], done: g => all(g, { san: 6 }) },
  { id: 'c48', title: 'Không một tiếng động', bg: 'gym_d', bgm: 'tension', sfx: 'siren', lines: () => [['loa', 'Đêm nay là bài kiểm tra im lặng. Mọi tiếng động từ 0 giờ đến 3 giờ sẽ bị xử lý tại chỗ.'], 'Một quả bóng nằm trên vành rổ. Nó đã ở đó từ ngày đầu tiên. Gió bắt đầu lay nó.'],
    choices: () => [{ t: 'Công kênh nhau lên lấy xuống.', do: g => { g.flags.quiet = 1; all(g, { rest: -10, bond: 6 }); return ['Ba tầng người, không một tiếng thở. Đó là pha phối hợp đẹp nhất mùa giải.'] } }, { t: 'Đứng dưới, chờ bắt.', do: g => { if (chance(.6)) { g.flags.quiet = 1; return ['Nó rơi vào ngực Hùng, êm như một đứa trẻ.'] } return ['Nó nảy một lần.'] } }] },
  metronome('c48b', 'gym_d'),
  crateNews('c53'),
  { id: 'c57', title: 'Đêm trước', bg: 'gym_l', lines: g => ['Bốn suất. Mười mấy cái miệng.', alive(g, 'zb') ? ['zb', 'Phòng nhạc cũng sẽ ra. Thằng Thái cũng sẽ ra.'] : ['qn', 'Phòng nhạc cũng sẽ ra. Trí Ba… có khi cũng ở bên ấy.'], ['dh', 'Tao đã bắt chúng mày gọi tao là đội trưởng suốt sáu mươi ngày. Có ai nhớ vì sao không?']],
    choices: () => [{ t: '"Vì cậu là người đỡ bọn này dậy."', do: g => { human(g, 6); all(g, { bond: 8, san: 6 }); return ['Hắn quay mặt vào tường rất lâu. Trên tường, bảng điểm vẫn sáng.'] } }, { t: '"Vì cậu đánh đau nhất."', do: g => { human(g, -4); gain(g, { pipe: 1 }); return [['dh', 'Ừ. Thế thì ngày mai tao đánh cho xem.']] } }] },
  { id: 'c58', title: 'Bữa tiệc của những bóng ma', bg: 'yard2_l', bgm: 'tension', sfx: 'siren', lines: () => ['Sân trường trắng và đỏ. Cái thùng đen ở giữa. Bên kia là phòng nhạc. Gần hơn, họ chỉ là mấy đứa nhóc đói. Chắc họ cũng đang nghĩ đúng như thế.', 'Người đeo kính vỡ hạ cây kèn xuống, bước ra một mình.', '"Trong thùng chỉ có bốn suất. Đánh nhau xong thì sẽ còn đúng bốn. Chúng tính cả rồi. Vậy thì chia làm hai mươi."', 'Cả Khối C nhìn Đại Hùng.'],
    choices: g => [
      { t: 'Thả thanh sắt xuống tuyết.', do: g => { g.flags.yard = 1; human(g, 14); all(g, { san: 12 }); return ['Nó rơi không một tiếng động.', 'Hùng đi qua sân, chìa tay, và đỡ dậy một đứa phòng nhạc vừa trượt ngã trên băng.'] } },
      { t: 'Đánh.', do: g => { human(g, -10); return fight(g, alive(g, 'zb') ? 2 : 1, 8) } }] },
  { id: 'c58b', title: 'Bốn ống tiêm', bg: 'yard2_l', bgm: 'snow', lines: g => ['Nắp thùng bật mở. Bốn ống tiêm màu tím. Không có thức ăn. Chưa bao giờ có.', ['ht', '"Lương thực chỉ dành cho cá thể đủ điều kiện TIẾN HÓA."'], g.flags.yard === 1 ? 'Ai đó ngồi phịch xuống tuyết và cười. Rồi tất cả cùng ngồi xuống.' : 'Không ai còn sức để thất vọng.'],
    choices: () => [{ t: 'Giẫm nát.', do: g => { human(g, 8); all(g, { san: 6 }) } }, { t: 'Giữ lại cho mình.', do: g => { g.flags.serum = 1; human(g, -10); all(g, { hp: 20, food: 15 }); return ['Màu tím chạy trong máu như tiếng còi khai cuộc.'] } }],
    done: g => { for (const p of living(g)) { p.hp = clamp(p.hp + 12); p.food = clamp(p.food + 30) } } },
  { id: 'c60', title: 'Bình minh', bg: 'yard2_l', bgm: 'snow', sfx: 'heli', lines: () => [['sol', 'Có người sống! Các cháu… các cháu là lớp nào?'], 'Lớp nào. Đã sáu mươi ngày không ai hỏi câu đó.'],
    choices: g => [
      { t: '"Khối C. Và còn người ở phòng nhạc, phòng vẽ, thư viện."', if: g => g.humanity >= 48 || g.flags.yard === 1, do: g => { g.ending = 'zbname' } },
      { t: '"Chỉ có bọn cháu thôi."', do: g => { human(g, -10); g.ending = 'king' } }] },
]
const later = (g: G) => alive(g, 'dh') || alive(g, 'zb')
export const BLOCKC_PLAN: Plan[] = [
  { day: 1, at: 'm', id: 'c1' }, { day: 5, at: 'm', id: 'c5', if: g => alive(g, 'zb', 'qn') }, { day: 10, at: 'm', id: 'c10', if: g => alive(g, 'qn', 'dh') }, { day: 15, at: 'm', id: 'c15', if: g => alive(g, 'dh') }, { day: 23, at: 'm', id: 'c23', if: g => alive(g, 'zb') },
  { day: 31, at: 'm', id: 'c31', if: g => alive(g, 'zb', 'qn') }, { day: 32, at: 'n', id: 'c32', if: g => alive(g, 'zb', 'dh', 'qn') }, { day: 38, at: 'm', id: 'c38' }, { day: 42, at: 'n', id: 'c42', if: g => alive(g, 'dh', 'zb') }, { day: 45, at: 'm', id: 'c45', if: g => alive(g, 'qn') },
  { day: 48, at: 'n', id: 'c48', if: g => alive(g, 'dh') }, { day: 48, at: 'n', id: 'c48b' }, { day: 53, at: 'n', id: 'c53' }, { day: 57, at: 'm', id: 'c57', if: g => alive(g, 'dh', 'qn') }, { day: 58, at: 'n', id: 'c58', if: later }, { day: 58, at: 'n', id: 'c58b', if: later }, { day: 60, at: 'm', id: 'c60' },
]
