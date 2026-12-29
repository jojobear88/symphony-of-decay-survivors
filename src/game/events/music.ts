import type { EventDef, G } from '../types.ts'
import type { Plan } from './index.ts'
import { all, alive, bestWeapon, chance, clamp, die, door, foodUnits, gain, human, join, living, mark, mod, threat } from '../state.ts'
import { unlocked } from '../meta.ts'

const core = (g: G) => alive(g, 'az', 'lp', 'fl', 'cc')
/** flags.zb: 0 ở ngoài, 1 bị trói, 2 được chữa, 4 đồng minh, 5 thả đi, 9 đã chết */
const setZb = (g: G, n: number) => { g.flags.zb = n; g.stations = g.stations.filter(s => s.type !== 'cot'); if (n === 1 || n === 2) g.stations.push({ id: 'cot', type: 'cot', x: 1070, f: 0, built: true, lv: 1, data: 0 }) }
export const canPerform = (g: G) => core(g) && living(g).every(p => p.san >= 35 && (p.id === 'az' || p.bond >= 60))
const has4 = (g: G) => (g.flags.zb ?? 0) === 4

export const MUSIC: EventDef[] = [
  { id: 'm1', title: 'Tổng duyệt', bg: 'music_noon', cg: 'memory', lines: () => [
    'Buổi sáng hôm ấy phòng nhạc có nắng. Cường cười đến híp cả mắt. Phi đánh trống sai nhịp và tự khai ra. Linh viết tên bản nhạc lên bảng bằng phấn màu, và ai cũng thấy cái tên ấy thật buồn cười.',
    'Mười giờ, đèn tắt. Mười giờ năm, chúng bước vào từ hành lang, mặt nạ in hình mặt trời đỏ.',
    ['loa', 'Chào các em học sinh ưu tú. Kể từ hôm nay, ngôi trường này thuộc về Mặt Trời Đen. Xin hãy trở về phòng câu lạc bộ của mình.'],
    ['banh', 'Các em lùi lại. Đứng sau lưng thầy.'],
    'Thầy Bành dang hai tay ở cửa. Thầy là người đầu tiên đứng ra che. Cũng là người đầu tiên ngã xuống.',
    'Bảy đứa trẻ. Một cánh cửa. Chiếc gậy chỉ huy của thầy lăn đến chân Thái.'],
    choices: () => [
      { t: 'Nhặt chiếc gậy lên.', do: g => { g.flags.baton = 1; all(g, { bond: 5 }); return ['Nó nhẹ hơn {L} tưởng. Mọi người nhìn {L}. Từ hôm ấy, họ luôn nhìn {L}.'] } },
      { t: 'Đóng cửa lại. Ngay.', do: g => { door(g, 1); mod(g, 'az', { san: -5 }); return ['Cánh cửa khép lại trên bàn tay thầy. Không ai nói về chuyện đó nữa.'] } }] },
  { id: 'm3', title: 'Ngày thứ ba', bg: 'music_day', lines: () => [
    'Phi đã khắc ba vạch lên tường. Linh lau phím đàn, lau đi lau lại, đến khi khăn có màu hồng.',
    ['lp', 'Mỗi ngày xe đẩy đến một lần. Hôm nay ít hơn hôm qua hai lạng. Tớ cân bằng tay.'],
    ['fl', 'Đừng làm ầm lên thế, Phi. Thật vô giáo dục.'],
    ['td', 'Phần tớ còn nhiều lắm. Ai đói thì lấy đi.'],
    'Ban đêm, cửa hành lang không khóa. Có lẽ là sơ suất. Có lẽ chúng muốn xem ai sẽ bước ra.'],
    choices: () => [
      { t: 'Lập luật: chia đều, không ai được nhường.', do: g => { all(g, { bond: 3 }); mod(g, 'td', { san: -2 }); g.flags.rule = 1; return ['Diệp gật đầu. Cậu ấy gật đầu với mọi thứ.'] } },
      { t: 'Ai khỏe thì ăn nhiều hơn. Người đó sẽ phải ra ngoài.', do: g => { mod(g, 'cc', { food: 10, bond: 3 }); mod(g, 'mm', { san: -6 }); human(g, -2); return [['mm', 'Vâng. Em hiểu mà.'], 'Em ấy cười khi nói thế. Linh nhìn thấy, và quay đi.'] } }] },
  { id: 'm7', title: 'Câu lạc bộ Vẽ', bg: 'corridor_d', sfx: 'step', lines: () => [
    'Chúng đến lúc trưa. Tiếng ủng dừng ở phòng bên cạnh, phòng của câu lạc bộ Vẽ. Tiếng ghế đổ. Tiếng một đứa trẻ gọi chị nó.',
    ['hk', 'Đừng mở cửa. Nếu mở thì đến lượt mình.'],
    'Qua khe cửa, {L} thấy một dãy những đôi giày nhỏ bước đi rất đều. Hai đứa bé nhất đứng nấp sau thùng rác, tay bịt miệng nhau.'],
    choices: () => [
      { t: 'Ho thật to để đánh lạc hướng.', do: g => { human(g, 6); mod(g, 'az', { hp: -14 }); g.flags.kidsHelped = 1; return ['Cửa bật mở. Một báng súng. Khi {L} ngẩng lên, sau thùng rác không còn ai.', 'Chúng đã chạy thoát.'] } },
      { t: 'Giữ im lặng.', do: g => { human(g, -3); all(g, { san: -3 }); return ['Đến tối, vẫn còn một chiếc giày nằm giữa hành lang.'] } }] },
  { id: 'm9', title: 'Viên cuối cùng', bg: 'music_day', lines: () => [
    ['cc', 'Hết thuốc rồi. Sáng nay là viên cuối.'],
    'Cường xoay cái lọ rỗng trong bàn tay to như cái đĩa. Nó kêu lách cách dù bên trong không còn gì.',
    ['cc', 'Bác sĩ bảo tôi có hai mùa trong đầu. Mùa nào đến thì tôi cũng không chọn được. Các em đừng sợ tôi nhé.']],
    choices: () => [
      { t: '"Em sẽ tìm thuốc cho anh. Em hứa."', do: g => { mod(g, 'cc', { san: 8, bond: 12 }); g.flags.promise = 1; return [['cc', 'Hứa rồi đấy nhé. Tôi nhớ lời hứa lâu lắm.'], 'Phòng y tế có tủ thuốc an thần. Phòng thí nghiệm có lẽ cũng có.'] } },
      { t: '"Nếu anh mất kiểm soát, bọn em phải trói anh."', do: g => { mod(g, 'cc', { san: -8, bond: -5 }); door(g, 1); return [['cc', 'Ừ. Phải thế chứ.'], 'Anh tự tay bện sợi dây.'] } }],
    done: g => { g.flags.calm = 0 } },
  { id: 'm11', title: 'Tiếng cào', bg: 'music_eve', lines: () => [
    'Ba đêm nay có tiếng cào tường. Đều như máy đập nhịp. Là Mỹ Mỹ.',
    ['mm', 'Em nghe thấy mẹ em ở phía bên kia. Mẹ bảo ở ngoài có cơm. Chỉ cần đi thẳng ra thôi.'],
    'Phía ấy là cửa sổ.',
    ['fl', 'Nó làm bẩn hết tường rồi.'], 'Linh nói rất nhỏ. Mắt chị không rời khỏi hai bàn tay của em ấy.'],
    choices: () => [
      { t: 'Ngồi với Mỹ Mỹ cả ngày, để em kéo đàn.', do: g => { mod(g, 'mm', { san: 20, bond: 12 }); mod(g, 'az', { rest: -20 }); return ['Em kéo một bài ru. Dây Mi hơi non. Đến câu cuối em mỉm cười, và trong một giây em là em của ngày trước.'] } },
      { t: 'Nhờ Linh trông em.', do: g => { mod(g, 'mm', { san: 6 }); mod(g, 'fl', { san: -10, bond: 4 }); return [['fl', 'Tất nhiên. Lúc nào chẳng là chị.']] } },
      { t: 'Đóng đinh cửa sổ lại.', hint: '2 gỗ', if: g => g.items.wood >= 2, do: g => { gain(g, { wood: -2 }); g.flags.window = 1; mod(g, 'mm', { san: -4 }); return ['Căn phòng tối đi. Tiếng cào vẫn tiếp tục, giờ là trên gỗ.'] } }] },
  { id: 'm13', title: 'Cửa sổ', bg: 'music_d', bgm: 'tension', lines: g => [
    'Hai giờ sáng. Mỹ Mỹ đứng bên cửa sổ, chân trần. Linh đứng ngay phía sau, tay đặt lên lưng em, như khi chỉnh tư thế cho em trước giờ diễn.',
    g.people.mm!.san >= 45 ? ['mm', 'Chị Linh… em không muốn nhảy. Em chỉ muốn xem tuyết đã rơi chưa.'] : ['mm', 'Chị ơi, mẹ gọi em kìa. Chị đẩy giúp em với, em hơi sợ.'],
    ['fl', 'Nó không còn là nó nữa. Chị chỉ muốn nó được sạch sẽ trở lại.']],
    choices: g => [
      { t: 'Gọi tên Linh. Thật khẽ.', hint: 'cần Linh tin bạn, hoặc Mỹ Mỹ còn tỉnh', do: g => {
        if (g.people.fl!.bond >= 40 || g.people.mm!.san >= 45 || g.flags.window) { g.flags.mmSaved = 1; mod(g, 'fl', { san: 8, bond: 12 }); mod(g, 'mm', { san: 22, bond: 10 }); human(g, 8); mark(g, 'Mỹ Mỹ ở lại'); return ['Bàn tay trên lưng em ấy khựng lại. Rồi nó nắm lấy vạt áo, kéo mạnh về phía trong.', 'Hai người ngã chồng lên nhau trên sàn. Linh ôm Mỹ Mỹ chặt đến mức cả hai cùng đau.', ['fl', 'Đi ngủ đi. Muộn rồi. Con gái không được thức khuya.'], 'Câu chuyện đáng lẽ đã rẽ sang hướng khác. Đêm nay, nó không rẽ.'] }
        return push(g) } },
      { t: 'Lao tới.', do: g => {
        if (chance(.35 + g.people.az!.hp / 300 + (g.flags.window ? .3 : 0))) { g.flags.mmSaved = 1; mod(g, 'az', { hp: -12, wound: 1 }); mod(g, 'mm', { san: 10, bond: 14 }); mod(g, 'fl', { san: -10, bond: -8 }); human(g, 6); mark(g, 'Mỹ Mỹ ở lại'); return ['Kính cứa vào cánh tay, nhưng tay {L} đã nắm được cổ chân em ấy.', ['fl', 'Chị chỉ định kéo nó vào thôi. Em thấy mà. Phải không?'], '{L} không trả lời. Đó là câu trả lời.'] }
        mod(g, 'az', { hp: -8 }); return push(g) } },
      { t: 'Nhắm mắt, giả vờ đang ngủ.', do: g => { human(g, -10); return push(g) } }] },
  { id: 'm15', title: 'Lớp sáu', bg: 'gym_l', bgm: 'tension', lines: () => [
    'Chúng gọi tên Chu Cường qua loa. Cả phòng nhạc được dẫn đến nhà thể chất để xem.',
    'Giữa sàn đấu là một thanh sắt. Và một đứa lớp sáu.',
    ['mask', 'Hoặc là nó, hoặc là cả phòng nhạc.'],
    ['cc', 'Nó gọi tôi là anh. Các em nghe không? Nó vừa gọi tôi là anh.']],
    choices: g => [
      { t: 'Không ai nói gì. Cường cúi xuống nhặt thanh sắt.', do: g => { human(g, -9); mod(g, 'cc', { san: -20 }); g.flags.six = 9; return ['Chuyện đó không lâu.', 'Đêm ấy Cường ngồi nhìn hai bàn tay mình như nhìn đồ vật ai đó bỏ quên.'] } },
      { t: 'Bước vào sàn, đứng chắn giữa hai người.', do: g => { mod(g, 'az', { hp: -24, wound: 2 }); mod(g, 'cc', { san: 4, bond: 16 }); human(g, 10); g.flags.six = 1; return ['Chúng cười sau mặt nạ. Rồi chúng cho {L} xem vì sao không nên làm người hùng.', 'Nhưng khi đã chán, chúng dắt đứa bé đi. Còn sống. Nó ngoái lại nhìn suốt dọc hành lang.', 'Thầy Bành cũng đã đứng đúng như thế.'] } },
      { t: 'Cả bảy người cùng ngồi xuống sàn.', if: g => living(g).length >= 5, do: g => { all(g, { hp: -13, bond: 8 }); gain(g, { can: -2, raw: -2 }); human(g, 9); g.flags.six = 1; return ['Không ai đánh. Không ai chạy. Bảy đứa trẻ khoanh chân như đang chờ giờ tập.', ['mask', 'Ghi lại: độ gắn kết bất thường.'], 'Chúng đánh từng người một, theo thứ tự chỗ ngồi. Rồi trừ khẩu phần. Đứa bé thì được dẫn đi, còn sống.'] } }] },
  { id: 'm18', title: 'Phần của Diệp', bg: 'music_noon', lines: () => [
    'Phi đếm thìa. Cậu ấy đếm mọi thứ.',
    ['lp', 'Diệp không ăn. Bốn ngày rồi. Cậu ấy đổ phần của mình sang bát người khác khi chúng ta quay đi.'],
    ['td', 'Tớ không đói mà. Thật đấy. Thổi sáo thì bụng rỗng mới có hơi.']],
    choices: g => [
      { t: 'Ngồi trước mặt cậu ấy cho đến khi cậu ấy ăn hết.', hint: '1 thịt hộp', if: g => g.items.can > 0, do: g => { gain(g, { can: -1 }); mod(g, 'td', { food: 42, bond: 10 }); return ['Cậu ấy ăn, nước mắt rơi vào hộp.', ['td', 'Ngon quá. Ngon thế này mà tớ định không ăn.']] } },
      { t: '"Cảm ơn cậu." Rồi ăn phần được nhường.', do: g => { all(g, { food: 5 }); mod(g, 'td', { food: -22, hp: -8 }); human(g, -5); return ['Diệp cười, thật sự vui. Đó là điều tệ nhất.'] } },
      { t: 'Giao cho cậu ấy giữ bếp.', do: g => { mod(g, 'td', { food: 10, san: 8, bond: 6 }); g.flags.tdCook = 1; return ['Người nấu thì phải nếm. Diệp hiểu cái bẫy ấy. Cậu ấy bước vào nó, và thở phào.'] } }] },
  { id: 'm20', title: 'Dưới gối', bg: 'music_day', lines: () => [
    'Diệp đang ngủ. Hơi thở có tiếng rít rất nhỏ, như sáo bị nghẹt một lỗ.',
    'Dưới gối cậu ấy là một gói bánh quy còn nguyên, buộc bằng dây đàn. Trên giấy gói có một chữ, viết nắn nót: "Để dành".',
    'Không ai khác nhìn thấy. Dạ dày của {L} thì đã nhìn thấy.'],
    choices: () => [
      { t: 'Ăn. Chỉ một cái. Rồi thêm một cái.', do: g => { mod(g, 'az', { food: 26, san: -8 }); mod(g, 'td', { food: -14, hp: -14 }); human(g, -8); g.flags.ateCookie = 1; return ['Vị ngọt ở lại trong miệng rất lâu. Lâu hơn cả ngôi trường này.'] } },
      { t: 'Đặt lại dưới gối. Kéo chăn lên cho cậu ấy.', do: g => { mod(g, 'td', { san: 6, bond: 6, rest: 10 }); human(g, 4); return ['Diệp mở mắt.', ['td', 'Gói đó là để cho cậu đấy, Thái. Sinh nhật cậu là ngày ba mươi. Tớ sợ lúc ấy không còn gì.']] } },
      { t: 'Gọi cả phòng dậy. Bẻ đều cho mọi người.', do: g => { all(g, { food: 5, san: 5, bond: 4 }); human(g, 3); return ['Mỗi người một mẩu bằng móng tay. Linh dùng khăn ăn. Phi báo số vụn rơi: bốn.', 'Diệp được mẩu to nhất, vì mọi người bỏ phiếu.'] } }] },
  { id: 'm21', title: 'Khoảng lặng', bg: 'music_d', lines: g => tdLives(g) ? [
    'Nửa đêm, Diệp ngừng thở trong đúng một ô nhịp.', 'Rồi cậu ấy hít vào. Một hơi dài, xấu xí, tuyệt vời.', ['td', 'Tớ mơ thấy mình bị quên tên. Các cậu gọi tớ là "bạn thổi Sáo".'], ['lp', 'Tô Diệp. Tô Diệp. Tô Diệp. Rồi, tớ đếm cho cậu ba lần.']] : [
    'Không có tiếng động nào cả. Chính vì thế mà mọi người tỉnh dậy.', 'Diệp nằm nghiêng, hai tay đặt như đang giữ cây sáo. Cậu ấy đã nhường xong thứ cuối cùng.', ['lp', 'Tuần thứ ba. Cậu ấy nặng ba mươi mốt ký.'], 'Bên cạnh gối có một mẩu giấy gói bánh, gấp phẳng phiu.'],
    done: g => { if (!tdLives(g)) { die(g, 'td', 'Chết đói', 'starve') } else { mod(g, 'td', { hp: 10, san: 10 }); g.flags.tdSaved = 1; mark(g, 'Diệp qua được đêm') } } },
  { id: 'm23', title: 'Trí Ba', bg: 'hall2_l', lines: () => [
    ['zb', 'Ồ, lũ chuột nhắt câu lạc bộ Âm nhạc. Thằng Thái, bố mày dọn rác thì chắc mày giỏi bới rác lắm nhỉ?'],
    'Hắn chặn ở sảnh cùng ba đứa Khối C. Hắn đã bắt nạt Thái ba năm. Ba năm, và một tháng.',
    ['zb', 'Đóng thuế đi. Mỗi tuần hai hộp. Đổi lại, tao không kể cho ai biết chúng mày có thuốc.']],
    choices: () => [
      { t: 'Đưa hai hộp.', if: g => g.items.can >= 2, do: g => { gain(g, { can: -2 }); threat(g, -12); mod(g, 'az', { san: -6 }); return ['Hắn nhổ nước bọt vào kính của Thái rồi bỏ đi.', 'Thái lau kính. Rất kỹ. Nhớ từng chi tiết.'] } },
      { t: 'Để Cường bước ra đứng phía sau.', if: g => alive(g, 'cc'), do: g => { mod(g, 'cc', { san: -4 }); threat(g, 8); return ['Cường không nói gì. Anh chỉ đứng, và che hết ánh đèn.', ['zb', 'Được lắm. Tao đếm đủ ngày mà.']] } },
      { t: '"Cậu cũng đói mà. Vào ăn cùng đi."', hint: '1 bữa nóng', if: g => g.items.meal > 0, do: g => { gain(g, { meal: -1 }); human(g, 6); g.flags.zbSoft = 1; return ['Đám đàn em cười. Trí Ba thì không.', 'Đêm ấy có ai đó để lại trước cửa một cái bát, đã rửa sạch.'] } }] },
  { id: 'm26', title: 'Từng người một', bg: 'corridor_l', bgm: 'tension', sfx: 'siren', lines: () => [
    ['loa', 'Kiểm tra sĩ số. Phòng nhạc: xin cử một đại diện tham gia chương trình nghiên cứu.'],
    'Ai cũng biết không có người đại diện nào từng quay về.'],
    choices: g => [
      { t: 'Chặn cửa. Không ai đi hết.', do: g => { if (g.door >= 3) { door(g, -2); all(g, { san: 4, bond: 5 }); return ['Cửa rung ba mươi phút. Rồi chúng sang phòng khác.', 'Không ai reo mừng. Phòng bên cạnh không có ai chặn cửa.'] } all(g, { hp: -14, san: -5 }); gain(g, { can: -2, raw: -2 }); door(g, -1); return ['Cửa không trụ nổi. Chúng đánh từng người, ghi chép, rồi bỏ đi, như thể chỉ đến để xem điều đó.'] } },
      { t: 'Hối lộ bằng thuốc.', hint: '2 thuốc', if: g => g.items.pill >= 2, do: g => { gain(g, { pill: -2 }); return ['Kẻ đeo mặt nạ đút hai viên vào túi áo. Tay hắn cũng gầy.'] } },
      { t: 'Báo số phòng của Khối C.', do: g => { human(g, -10); threat(g, 10); return ['Tiếng ủng đổi hướng. Kha nhìn {L} rất lâu.', ['hk', 'Ra là làm thế được à.']] } }] },
  { id: 'm29', title: 'Buổi tập cuối cùng', bg: 'music_noon', lines: g => [
    'Hôm nay không ai bảo ai, nhưng tất cả ngồi vào đúng chỗ cũ.',
    `${living(g).length} người. Trên bảng vẫn còn dòng chữ phấn của ngày đầu tiên: Bản giao hưởng của sự mục rữa.`,
    ['lp', 'Tớ sẽ không đánh sai nữa. Tớ nói trước là tớ nói dối đấy.'],
    'Đó là lần đầu tiên Phi thử nói dối. Cậu ấy làm rất tệ. Ai cũng cười.'],
    choices: () => [
      { t: 'Chơi. Trọn bản. Thật to.', do: g => { all(g, { san: 16, bond: 8 }); threat(g, 18); return ['Bảy phút. Cả ba dãy nhà im lặng lắng nghe. Có người khóc ở Khối B.', 'Trên góc trần, đèn đỏ sáng suốt từ đầu đến cuối.'] } },
      { t: 'Chơi không thành tiếng. Chỉ có ngón tay.', do: g => { all(g, { san: 8, bond: 10 }); return ['Bảy phút im lặng, và không ai vào sai nhịp.'] } }] },
  // ---- 31: cốt truyện gốc bắt đầu -------------------------------------------
  { id: 'm31', title: 'Thử nghiệm: Sự khan hiếm', bg: 'music_day', sfx: 'static', lines: g => [
    ['ht', 'NGÀY THỨ 31. BẮT ĐẦU GIAI ĐOẠN THỬ NGHIỆM: "SỰ KHAN HIẾM". Kể từ hôm nay, nguồn cung cấp lương thực định kỳ sẽ bị CẮT vô thời hạn.'],
    'Tiếng xe đẩy không vang lên ngoài hành lang nữa.',
    ['lp', 'Tớ đã kiểm tra khe cửa rồi. Trống rỗng. Không có lấy một mẩu bánh vụn.'],
    ['fl', 'Cha chị nói, trong mọi nghịch cảnh, người có học thức phải giữ được sự điềm tĩnh.'],
    ...(alive(g, 'cc') ? [['cc', 'Chúng ta sẽ chết đói… Tôi không muốn chết! Tôi muốn về nhà!'] as [string, string]] : [])],
    choices: g => [
      { t: 'An ủi Cường.', if: g => alive(g, 'cc'), do: g => { mod(g, 'cc', { san: 12, bond: 8 }); human(g, 3); return [['cc', 'Thật không? Em không lừa anh chứ?'], 'Không lừa. Chỉ là chưa đúng thôi.'] } },
      { t: 'Bắt mọi người im. Kiểm kê từng hộp.', do: g => { all(g, { san: -3 }); mod(g, 'cc', { bond: -4 }); threat(g, -5); return [`Phi đếm to: đủ ăn chừng ${Math.max(1, Math.round(foodUnits(g) * 42 / (living(g).length * 24)))} ngày. Cậu ấy không làm tròn lên.`] } },
      { t: 'Chia ra một phần cho phòng bên cạnh.', hint: '1 thịt hộp', if: g => g.items.can > 0, do: g => { gain(g, { can: -1 }); human(g, 7); threat(g, -8); return ['Một bàn tay thò ra nhận. Không có lời cảm ơn, chỉ có tiếng khóc.'] } }] },
  { id: 'm32', title: 'Mùi thịt', bg: 'hall2_day', sfx: 'bang', lines: () => [
    ['zb', 'MỞ CỬA! Tao biết chúng mày có đồ ăn! Tao ngửi thấy mùi thịt!'],
    'Năm kẻ đứng ngoài. Trí Ba đập cửa bằng thứ gì đó bằng kim loại.', ['zb', 'Đêm nay bọn tao quay lại. Với búa.'],
    'Đêm nay phải có người canh cửa.'] },
  { id: 'n32', title: 'Buổi biểu diễn', bg: 'music_d', bgm: 'tension', sfx: 'bang', lines: g => {
    const w = g.door + living(g).filter(p => p.order === 'guard').length * 1.5 + (bestWeapon(g.items) ? 1.5 : 0); g.flags.n32 = w >= 4 ? 1 : 0
    return ['Nhát búa thứ ba xuyên qua cánh cửa. Nhát thứ tư, bản lề bay ra.', ['zb', 'Chào buổi tối, ban nhạc.'],
      g.flags.n32 ? 'Mọi người đã đợi sẵn, mỗi người một góc, như chờ vào nhịp. Tiếng thép, tiếng vải rách, một tiếng hét. Đàn em của hắn bỏ chạy, không một ai ngoái lại.' : 'Không ai kịp chuẩn bị. Họ đánh trả bằng nhạc cụ, bằng răng. Rồi Trí Ba vấp dây đàn và ngã lên chính chiếc búa của mình. Đám còn lại vơ đồ bỏ chạy.',
      ['zb', 'Đừng… đừng giết tao…']] },
    choices: g => [
      { t: 'Trói hắn lại. Bằng dây đàn Violin.', do: g => { cost32(g); setZb(g, 1); human(g, -3); return ['Dây Mi cứa vào cổ tay hắn mỗi khi hắn cử động. Hắn học cách nằm im rất nhanh.'] } },
      { t: 'Ném hắn ra hành lang.', do: g => { cost32(g); setZb(g, 5); human(g, 2); gain(g, { can: 1, crowbar: 1 }); return [['zb', 'Mày sẽ hối hận… Mày lúc nào cũng không có gan…'], 'Hắn lê đi. Cái túi và cây xà beng ở lại.'] } },
      { t: 'Băng vết thương cho hắn. Ngay bây giờ.', hint: '1 băng gạc', if: g => g.items.bandage > 0, do: g => { cost32(g); gain(g, { bandage: -1 }); setZb(g, 2); human(g, 8); mod(g, 'fl', { bond: -5 }); return [['fl', 'Lãng phí. Em thương cả rác à?'], ['zb', '…Tại sao?'], 'Không ai trả lời hắn. Vì không ai biết.'] } }] },
  { id: 'm34', title: 'Cây đàn còn lại', bg: 'salon_day', lines: g => hkStays(g) ? [
    'Kha đứng giữa phòng, tay cầm một mẩu giấy có hình mặt trời đỏ.', ['hk', 'Bọn chúng đổi bánh mì lấy số phòng. Tớ đã viết xong rồi. Phòng nhạc, tầng hai.'],
    ['hk', 'Rồi tớ nghĩ, mấy cậu là những người duy nhất còn hỏi hôm nay tớ ăn chưa.'], 'Cậu ấy nhai nát tờ giấy và nuốt.', ['lp', 'Tớ đã đứng sau cửa kho từ nửa đêm.'], 'Phi nói, rồi đặt đôi dùi trống xuống. Rất nhẹ.'] : [
    'Chỗ nằm của Kha trống không. Cây Guitar vẫn còn đó.', 'Trên vách kho có một dòng chữ khắc vội: XIN LỖI, TÔI ĐÓI.', 'Phi ngồi lau đôi dùi trống. Lau rất kỹ. Khăn lau không còn màu trắng.'],
    choices: g => hkStays(g) ? [{ t: 'Đưa cho Kha phần ăn hôm nay.', do: g => { mod(g, 'hk', { bond: 25, san: 15, food: 15 }); human(g, 6); g.flags.hkSaved = 1; mark(g, 'Kha ở lại'); return [['hk', 'Đừng tốt với tớ thế. Tớ không quen.']] } }] : [
      { t: '"Phi, chuyện gì đã xảy ra?"', if: g => alive(g, 'lp'), do: g => { mod(g, 'lp', { bond: 10, san: 3 }); mod(g, 'az', { san: -6 }); g.flags.knowsHk = 1; return [['lp', 'Cậu ấy định báo vị trí của mình để đổi bánh mì. Nên tớ không cho cậu ấy đi.'], ['lp', 'Cậu có muốn tớ kể nốt không?'], 'Không. Không ai muốn.'] } },
      { t: 'Không hỏi.', do: g => { human(g, -2); mod(g, 'lp', { bond: -3 }); return ['Phi nhìn {L}, chờ. Rồi cúi xuống lau tiếp.'] } }],
    done: g => { if (!g.flags.hkSaved && alive(g, 'hk')) die(g, 'hk', 'Biến mất trong đêm', 'lost') } },
  { id: 'm35', title: 'Những phím đàn vỡ nát', bg: 'music_day', lines: g => [
    'Dưới đáy một nồi cơm công nghiệp còn một lớp cơm đã lên men chua. Chia ra vẫn được mỗi người một nắm.',
    ...(zbHere(g) ? [['zb', 'Cho tao… một miếng thôi… Làm ơn.'] as [string, string], 'Ba năm học chung, đây là lần đầu tiên hắn nói "làm ơn".'] : []),
    ...(alive(g, 'cc') && g.flags.mmPushed ? [['cc', 'Chúng ta giết Mỹ Mỹ…'] as [string, string], 'Anh nói ra giữa bữa ăn, như vừa nhớ ra hôm nay là thứ mấy. Không ai nhai nữa.'] : []),
    'Từ giờ trở đi, câu hỏi không còn là ai sẽ sống. Mà là ai sẽ vẫn còn là người.'],
    choices: g => zbHere(g) ? [
      { t: 'Nghiêng tay, để nắm cơm rơi xuống sàn.', do: g => { human(g, -7); mod(g, 'az', { san: 4 }); return ['"Ăn đi. Mày vẫn bảo tao ăn từ sàn nhà mà."', 'Hắn ăn. Không ai cười. {L} đã tưởng mình sẽ thấy vui hơn thế này.'] } },
      { t: 'Đút cho hắn ăn.', do: g => { human(g, 7); g.flags.zbFed = (g.flags.zbFed ?? 0) + 2; mod(g, 'az', { san: -2 }); return ['Hắn vừa nhai vừa khóc. {L} quay mặt đi, sợ mình sẽ ghét hắn ít hơn.'] } },
      { t: 'Ăn luôn phần của hắn.', do: g => { human(g, -5); mod(g, 'az', { food: 12, san: -2 }); return ['Vị chua, vị sắt. Hắn nhìn từng lần nuốt.'] } }] : [{ t: 'Ăn. Chậm thôi.', do: () => {} }],
    done: g => all(g, { food: 9 }) },
  { id: 'm38', title: 'Mùi trái cây', bg: 'locker_day', lines: () => ['Đùi của Trí Ba sưng lên, bóng và tím. Phòng bắt đầu có mùi ngọt. Mùi ngọt của trái cây để quá lâu.', ['zb', 'Lạnh quá… Mày có thấy lạnh không?'], 'Hắn đang chết dần. Ai cũng biết. Không ai nói.'],
    choices: g => [
      { t: 'Dùng thuốc cho hắn.', hint: '1 thuốc', if: g => g.items.pill > 0, do: g => { gain(g, { pill: -1 }); setZb(g, 2); human(g, 12); mod(g, 'fl', { bond: -5 }); return [['zb', '…Tại sao?'], '"Vì nếu mày chết ở đây thì tao sẽ phải nhớ mày cả đời."'] } },
      { t: 'Rửa vết thương bằng nước sôi.', hint: '2 nước', if: g => g.items.water >= 2, do: g => { gain(g, { water: -2 }); human(g, 3); if (chance(.35)) { setZb(g, 2); return ['Hắn cắn vào dây đeo kèn để không hét. Sáng hôm sau, cơn sốt lui. Không ai ngạc nhiên hơn hắn.'] } return ['Hắn cắn vào dây đeo kèn để không hét. Đến tối, cơn sốt lại lên.'] } },
      { t: 'Chuyển hắn ra góc xa hơn.', do: g => { human(g, -5); return ['Họ phủ lên hắn tấm màn sân khấu. Như thế dễ thở hơn. Cho họ.'] } }] },
  { id: 'm42', title: 'Khúc hòa tấu của sự điên loạn', bg: 'music_day', lines: g => [
    g.flags.zb === 1 ? 'Trí Ba đã im lặng hai ngày. Chỉ có nụ cười cũ còn mắc lại trên mặt hắn, như thứ ai đó quên tháo xuống.' : g.flags.zb === 2 ? 'Vết thương của Trí Ba đã se miệng. Hắn không hỏi bao giờ được thả.' : 'Cả buổi sáng không ai nói câu nào.',
    ...(alive(g, 'fl') ? [['fl', 'Trông chị có hồng hào không? Người ta sẽ không nghi ngờ một cô gái hồng hào.'] as [string, string]] : []),
    ...(alive(g, 'cc') ? [['cc', 'Bốn mươi hai! Bốn mươi hai là số chẵn! Số chẵn là may!'] as [string, string]] : []),
    ...(alive(g, 'az') ? ['Thái tháo rời cây Trumpet, rồi lắp lại. Tháo. Lắp. Ba van. Một linh hồn. Lần nào cũng thừa ra một thứ.'] : [])],
    choices: g => alive(g, 'az') && unlocked('true') ? [
      { t: 'Nhìn kỹ thứ bị thừa ra.', do: g => { g.flags.extra = 1; return ['Nó nhỏ bằng một đốt ngón tay, có một cái lỗ tròn như con ngươi. Khi Thái khum tay lại, trong cái lỗ ấy có một chấm đỏ. Rất nhỏ. Rất đều.', 'Thái nhét nó lại vào ống kèn, chỗ uốn cong thứ hai. Tay cậu biết chính xác chỗ đó.', 'Lạ thật. Cậu chưa bao giờ phải nghĩ xem nó nằm ở đâu.'] } },
      { t: 'Lắp lại. Đừng nghĩ.', do: () => ['Cậu vứt nó vào hộp đựng kèn. Sáng hôm sau, nó lại nằm trong ống kèn.'] }] : [{ t: 'Chờ đêm xuống.', do: () => {} }] },
  { id: 'n42', title: 'Hai phòng nữa', bg: 'music_d', bgm: 'tension', sfx: 'step', lines: g => [
    'Tiếng bước chân. Nhiều. Khối C. Chúng đi từng phòng, mở cửa, rồi có tiếng hét, rồi lại đi tiếp. Đèn đỏ trên góc trần sáng lên. Có người đang xem.',
    g.flags.zb === 1 ? 'Đúng lúc ấy, trong cơn mê sảng, Trí Ba bắt đầu rên.' : g.flags.zb === 2 ? 'Trí Ba ngẩng đầu. Hắn chỉ cần hét một tiếng là trả được mọi món nợ.' : 'Chúng dừng trước cửa phòng nhạc.'],
    choices: g => zbHere(g) ? [
      { t: 'Giơ kèn lên.', do: g => { setZb(g, 9); human(g, -14); all(g, { bond: 3 }); return ['Một nốt. Trầm. Ngắn. Không ngân.', 'Tiếng bước chân đi qua. Phi khắc thêm một vạch lên tường. Cậu ấy không hỏi tên. Cậu ấy biết tên.'] } },
      { t: 'Bịt miệng hắn, ôm chặt, và chờ.', do: g => { if (g.flags.zb === 2) { setZb(g, 4); human(g, 10); join(g, 'zb'); g.people.zb!.x = 1070; mod(g, 'zb', { bond: 15 }, true); return ['Hắn không giãy. Một lúc sau mới nhận ra hắn cũng đang nín thở cùng mọi người. Tiếng bước chân đi qua.', ['zb', 'Tao biết chỗ bọn Khối C ngủ. Biết cả lịch tuần của lũ đeo mặt nạ. Mày cần gì thì cứ hỏi.'], '{L} tháo dây đàn khỏi cổ tay hắn. Tay {L} run hơn tay hắn.'] } setZb(g, 9); human(g, 4); mod(g, 'az', { san: -7 }); return ['{L} ôm hắn như ôm một đứa trẻ. Tiếng rên nhỏ dần trong lòng bàn tay.', 'Lúc buông tay ra, hắn đã nguội. Không biết là từ lúc nào.'] } },
      { t: 'Mở cửa sau, đẩy hắn ra làm mồi.', do: g => { setZb(g, 9); human(g, -16); gain(g, { can: 1 }); return ['Họ nghe hết. Không ai bịt tai, vì ai cũng muốn chắc chắn rằng chúng đã no.'] } }] : [
      { t: 'Nín thở. Không một tiếng động.', do: g => { if (g.door >= 3) { all(g, { san: -4 }); return ['Nắm cửa xoay. Dừng. Xoay ngược lại. Chúng đi.'] } all(g, { hp: -13, san: -5 }); gain(g, { can: -1, raw: -1 }); door(g, -1); return ['Cửa quá yếu. Chúng vào. Phòng nhạc đánh trả bằng nhạc cụ, bằng răng.'] } },
      { t: 'Đẩy một hộp thịt qua khe cửa.', if: g => g.items.can > 0, do: g => { gain(g, { can: -1 }); human(g, 2); return ['Im lặng. Rồi tiếng nắp hộp bật mở. Rồi tiếng bước chân đi xa.'] } }] },
  { id: 'm45', title: 'Tuyết đầu mùa', cg: 'decay', bg: 'music_day', bgm: 'snow', lines: g => [
    'Tuyết. Nó rơi qua ô kính vỡ, đậu lên phím đàn và không tan.',
    `${living(g).length} người nhìn nhau và lần đầu tiên thấy rõ: gò má nhô ra, mắt trũng xuống, quần áo rộng thùng thình. Không ai dám tìm gương.`,
    ...(alive(g, 'cc') ? [['cc', 'Tuyết ăn được không nhỉ?'] as [string, string]] : []), ...(alive(g, 'lp') ? [['lp', 'Ăn được. Nhưng tốn nhiệt hơn là được lợi. Với lại chỗ đó có màu hồng.'] as [string, string]] : []),
    'Từ hôm nay, căn phòng cần được sưởi.'],
    choices: () => [
      { t: 'Hứng tuyết, đắp một người tuyết bé xíu.', do: g => { human(g, 4); all(g, { san: 10, hp: -2 }); return ['Nó cao bằng bàn tay, đội cái nắp van kèn. Trong năm phút, họ lại đúng tuổi của mình.'] } },
      { t: 'Đun tuyết lấy nước.', do: g => { gain(g, { water: 6 }); return ['Nước có màu hồng nhạt. Không ai hỏi vì sao.'] } },
      { t: 'Đốt nhạc cụ để sưởi.', do: g => { gain(g, { wood: 7 }); all(g, { san: -7 }); return ['Cây Violin cháy trước. Nó phát ra một nốt La hoàn hảo rồi tắt.'] } }] },
  { id: 'm48', title: 'Không một tiếng động', bg: 'music_day', cg: 'loa', sfx: 'siren', lines: g => [
    ['loa', 'Thông báo. Đêm nay là bài kiểm tra im lặng. Mọi tiếng động từ 0 giờ đến 3 giờ sẽ bị xử lý tại chỗ. Chúc các em ngủ ngon.'],
    'Cái loa ở phòng bên đã rơi khỏi giá, treo lủng lẳng trên một sợi dây điện. Nó vẫn nói, như thể ở đây chưa có gì sụp đổ.',
    ...(alive(g, 'cc') ? [['cc', 'Tôi hay la hét khi ngủ. Các em biết mà. Tôi không kiểm soát được.'] as [string, string]] : [])] },
  { id: 'n48', title: 'Không giờ', bg: 'music_d', cg: 'cuong', bgm: 'tension', lines: g => alive(g, 'cc') ? [
    'Không giờ. Những đôi ủng dàn hàng ngoài hành lang. Không ai nói gì.', 'Một giờ. Cường nghiến răng trong giấc ngủ. Rồi anh ngồi bật dậy, hai tay bấu chặt lấy đầu, như cố giữ một mùa nào đó đừng tràn ra ngoài.', 'Anh ấy sắp hét.'] : ['Không giờ. Những đôi ủng dàn hàng ngoài hành lang.', 'Một giờ. Nghe thấy cả máu chạy trong tai. Không biết bên ngoài có nghe thấy không.'],
    choices: g => alive(g, 'cc') ? [
      { t: 'Áp trán vào trán anh, đập nhịp lên ngực anh.', hint: 'cần gắn kết hoặc tỉnh táo', do: g => { const c = g.people.cc!; if (c.bond >= 50 || c.san >= 50 || chance(.4)) { g.flags.quiet = 1; mod(g, 'cc', { san: 6, bond: 8 }); return ['Bốn phần tư. Chậm. Chậm hơn nữa. Hơi thở của anh vấp một nhịp, rồi theo kịp.'] } mod(g, 'az', { hp: -14 }); return ['Anh mở mắt, và không nhận ra ai.'] } },
      { t: 'Nhét giẻ vào miệng anh, đè xuống.', do: g => { g.flags.quiet = 1; human(g, -3); mod(g, 'cc', { san: -12, bond: -8 }); return ['Tất cả đè lên anh. Mắt anh mở to suốt hai tiếng đồng hồ, nhìn từng người.'] } },
      { t: 'Cho anh uống thuốc an thần.', hint: '1 thuốc an thần', if: g => g.items.calm > 0, do: g => { g.flags.quiet = 1; gain(g, { calm: -1 }); g.flags.calm = 5; return ['Anh mềm ra, như một cây đàn vừa được nới dây.'] } }] : [{ t: 'Nắm tay nhau trong bóng tối.', do: g => { g.flags.quiet = 1; all(g, { bond: 3 }) } }] },
  metronome('n48b', 'music_d'),
  { id: 'm53', title: 'Những con chuột trong mê cung', bg: 'corridor_l', lines: () => ['Không còn ai đến phá cửa phòng nhạc nữa. Mất một lúc mới hiểu tại sao.', 'Vì bây giờ, trong bóng tối của Khối B, chính họ mới là thứ người ta sợ.', 'Đêm nay, tất cả cùng đi.'] },
  { id: 'n53', title: 'Khối B', bg: 'class_d', bgm: 'tension', sfx: 'step', lines: g => g.flags.kidsDead ? ['Khối B trống không. Cạnh máy bán hàng vỡ có một cây bút sáp màu vàng.', 'Ai cũng biết vì sao nó nằm đó. Không ai nhặt.'] : [
    'Họ đi cùng nhau, không cần ra hiệu. Như một cơ thể có nhiều tay. Cạnh máy bán hàng vỡ, hai đứa nhỏ câu lạc bộ Vẽ đang cạo đường dính trên khay.',
    ['ch', g.flags.kidsHelped || g.flags.kids === 3 ? 'Là các anh chị phòng nhạc… Các anh đã giúp bọn em rồi mà. Phải không ạ?' : 'Các anh chị… là phòng nhạc ạ? Đừng… chúng em chỉ có từng này thôi.'],
    ...(alive(g, 'fl') ? [['fl', 'Khát không em? Chị có nước này. Lại đây.'] as [string, string], 'Giọng Linh ngọt như bánh. Sau lưng chị, mảnh kính lóe lên.'] : []), 'Mọi người nhìn {L}. Họ luôn nhìn {L}.'],
    choices: g => g.flags.kidsDead ? [{ t: 'Đi về.', do: g => { all(g, { san: -5 }) } }] : [
      { t: 'Quay mặt đi.', do: g => { g.flags.kids = 1; g.flags.kidsDead = 1; g.flags.kidsGone = 1; human(g, -18); gain(g, { can: 2, sweet: 2 }); return ['{L} nhìn vào bức tường và đếm nhịp. Đến ô nhịp thứ mười sáu thì yên tĩnh trở lại.', 'Trên tường có một bức tranh sáp màu: hai người nhỏ xíu nắm tay nhau dưới một mặt trời màu vàng. Màu vàng, không phải đen.'] } },
      { t: '"Chạy đi. Trước khi bọn anh đổi ý."', do: g => { g.flags.kids = 2; human(g, 5); mod(g, 'fl', { bond: -5 }); return ['Chúng chạy, để rơi lại một cây bút sáp. Không ai nói câu nào suốt đường về.'] } },
      { t: 'Đưa cho chúng thức ăn, chỉ chỗ trốn sau kệ sách sinh học.', hint: '1 thịt hộp', if: g => g.items.can > 0, do: g => { gain(g, { can: -1 }); g.flags.kids = 3; human(g, 14); all(g, { san: 3 }); return [['ch', 'Em biết một chỗ còn tốt hơn. Dưới sân khấu có cái cửa nhỏ. Bọn em chui vừa, mà các anh chắc cũng vừa, vì ai cũng gầy rồi.'], ['sa', 'Em vẽ cho các anh chị này. Có cả mặt trời.']] } }] },
  crateNews('m53b'),
  { id: 'm54', title: 'Còn bốn ngày', bg: 'music_day', lines: g => ['Cả trường đang chờ. Sự im lặng giờ có răng.', ...hintTunnel(g)],
    choices: g => [
      { t: 'Chuẩn bị cho trận đánh.', do: g => { gain(g, { parts: 5, wood: 2 }); human(g, -3); return ['Chân ghế, dây đàn, mảnh gương. Phòng nhạc không còn chơi được bản nào nữa.'] } },
      { t: 'Tìm một lối khác.', do: g => { human(g, 4); return ['{L} vẽ lại ngôi trường từ dưới sàn nhìn lên. Vẫn còn vài chỗ trống trên bản vẽ.'] } }] },
  { id: 'm57', title: 'Ngã rẽ', bg: 'music_noon', lines: g => ['Ngày mai, thùng hàng mở khóa. Mọi người ngồi thành vòng tròn, như hồi còn tập hòa tấu. Không ai lên dây đàn.',
    ...(has4(g) && alive(g, 'zb') ? [['zb', 'Khối C có mười mấy đứa. Có gậy sắt. Thằng Hùng cầm đầu. Trước kia nó không như thế.'] as [string, string]] : []),
    ...(alive(g, 'fl') ? [['fl', 'Nếu còn có ngày sau đó, chúng ta sẽ phải diễn. Ai tâm trí đã vỡ, hay không còn tin người bên cạnh, sẽ làm hỏng cả vở.'] as [string, string]] : [])], done: g => all(g, { bond: 3 }) },
  { id: 'n57', title: 'Cánh cửa nhỏ', bg: 'stage_l', lines: () => ['Bản vẽ. Hai mươi phút camera tắt. Và có người dẫn đường.', 'Hai giờ ba mươi sáng. Có một cánh cửa nhỏ dưới sân khấu.'],
    choices: () => [
      { t: 'Đi. Ngay bây giờ. Tất cả cùng đi.', do: g => { g.ending = 'dawn' } },
      { t: 'Ở lại. Chúng ta cần thùng hàng đó.', do: g => { human(g, -6); return ['{L} gấp bản vẽ lại. Có những cánh cửa chỉ mở một lần.'] } }] },
  { id: 'n58', title: 'Bữa tiệc của những bóng ma', bg: 'yard2_l', bgm: 'tension', sfx: 'siren', lines: g => [
    'Sân trường trắng và đỏ. Những người đến sớm hơn đã nằm lại dưới tuyết. Ở chính giữa, cái thùng đen. Đèn trên nắp chuyển từ đỏ sang xanh.',
    ['mob', 'Phòng nhạc. Nghe nói bọn mày là quỷ. Nhìn gần thì chỉ là mấy đứa nhóc đói.'],
    ...(g.flags.zb === 5 ? [['zb', 'Tao đã bảo mày sẽ hối hận mà, Thái.'] as [string, string]] : []), 'Sau lưng hắn là mười mấy cái bóng, gậy sắt kéo lê trên băng. Không ai muốn là người đầu tiên.'],
    choices: g => [
      { t: 'Hạ vũ khí. Bước ra một mình.', hint: 'cần nhân tính cao', if: g => g.humanity >= 55, do: g => { if (chance(Math.min(.92, g.humanity / 100 + .15 + (has4(g) ? .15 : 0)))) { g.flags.yard = 1; human(g, 10); all(g, { san: 12 }); return ['"Trong thùng chỉ có bốn suất. Chúng ta có gần hai mươi người. Đánh nhau xong thì sẽ còn đúng bốn. Chúng tính cả rồi. Vậy thì chia làm hai mươi."', 'Gió. Tuyết. Một thanh sắt rơi xuống.', ['mob', '…Mở ra đi. Rồi tính.']] } mod(g, 'az', { hp: -20 }); return [['mob', 'Nói hay lắm. Con trai lao công.'], ...fight(g, 0)] } },
      { t: 'Để Cường mở màn.', if: g => alive(g, 'cc'), do: g => { human(g, -7); mod(g, 'cc', { san: -10 }); return [['cc', 'Bố ơi, nhìn con này.'], ...fight(g, 2)] } },
      { t: 'Nhắm vào tên đội trưởng trước.', do: g => { human(g, -6); return ['Cắt đầu thì thân sẽ ngã. Ai đó đã đọc điều ấy trong sách lịch sử.', ...fight(g, 1)] } }] },
  { id: 'n58b', title: 'Bốn ống tiêm', bg: 'yard2_l', bgm: 'snow', lines: g => [
    'Nắp thùng bật mở. Không có mùi thức ăn. Bốn ống tiêm. Chất lỏng màu tím. Và một tờ giấy.',
    ['ht', '"Lương thực chỉ dành cho cá thể đủ điều kiện TIẾN HÓA. Những cá thể còn lại: xin hãy chết đói trong trật tự."'],
    ...(g.flags.yard === 1 ? [['mob', 'Ha… Vậy là suýt nữa bọn mình giết nhau vì cái này.'] as [string, string]] : []),
    ...(alive(g, 'lp') ? [['lp', 'Chưa bao giờ là sống sót. Tất cả chỉ là thí nghiệm.'] as [string, string]] : [])],
    choices: g => [
      { t: 'Tiêm. {L} trước, rồi đến những người khác.', hint: 'bốn người đầu tiên', do: g => { g.flags.serum = 1; human(g, -8); for (const id of ['az', 'lp', 'fl', 'cc'] as const) mod(g, id, { hp: 25, food: 20 }, true); return ['Nó không đau. Nó giống như có ai đó, rất lâu rồi, cuối cùng cũng lên đúng dây cho mình.', 'Từng người một chìa cánh tay ra. Trên cột đèn, chiếc camera cúi xuống. Đèn đỏ tắt.'] } },
      { t: 'Giẫm nát tất cả.', do: g => { human(g, 12); all(g, { san: 8, hp: -5 }); return ['Màu tím loang ra trong tuyết như một vết bầm.', '"Bọn mày đã có đủ dữ liệu rồi."', 'Chiếc camera nhìn rất lâu. Rồi đèn đỏ tắt.'] } }],
    done: g => { for (const p of living(g)) { p.hp = clamp(p.hp + 15); p.food = clamp(p.food + 35) } } },
  { id: 'm59', title: 'Những mảnh kính trong ký ức', bg: 'hall_l', bgm: 'snow', lines: g => [g.flags.serum ? 'Thuốc chạy trong máu như một giai điệu. Thế giới có thêm một màu không ai biết tên.' : 'Cơn sốt và cơn đói hòa vào nhau. Căn phòng thở. Những bức tường nhớ lại.',
    'Hai tháng trước. Sảnh tập đoàn Henei. Một người lao công đang quỳ.', ['dad', 'Xin ông. Cho cháu nó vào trường. Nó thổi kèn hay lắm. Nó sẽ không làm phiền ai đâu.'],
    g.flags.ateCookie ? 'Rồi đến gói bánh quy. Miệng {L} vẫn còn vị ngọt ấy.' : 'Rồi đến những gương mặt đã không thể mang theo.'],
    choices: g => [
      { t: g.flags.ateCookie ? '"Mình đã ăn bánh của Diệp. Mình đã nhìn cậu ấy yếu đi."' : '"Mình đã sống, vì có người khác không sống."', do: g => { g.flags.faced = 1; human(g, 6); return ['Nói ra được thì cổ họng bớt nghẹn. Chỉ một chút.'] } },
      { t: '"Không ai còn sống để biết điều đó."', do: g => { human(g, -5); return ['{L} nhặt mảnh kính vỡ, và tập khóc. {L} khóc rất giỏi.'] } }] },
  vision('m59p', 'lp', 'class_l', ['Trong mắt Phi, cả lớp 7 đang cười.', ['lp', 'Nếu người ta hỏi, tớ phải trả lời thế nào? Tớ chỉ biết nói thật thôi.']], ['"Vậy thì cứ nói thật."', [['lp', 'Sẽ đau lắm đấy.']]], ['"Nói rằng chúng ép bọn mình."', ['Phi suy nghĩ rất lâu. Rồi tự tay bóp cổ mình, đến khi hằn lên những vết bầm hình ngón tay.', ['lp', 'Thế này trông có thật không?']]]),
  vision('m59l', 'fl', 'stage_l', g => g.flags.mmSaved ? ['Linh ngồi trước cây đàn không có phím. Hàng ghế đầu có Mỹ Mỹ, thật, đang ngủ gục.', ['fl', 'Đêm ấy chị đã đẩy. Em biết không? Tay chị đã đẩy, rồi chị mới kéo lại.']] : ['Linh ngồi trước cây đàn không có phím. Hàng ghế đầu chỉ có một khán giả.', ['fl', 'Mỹ Mỹ đang vỗ tay. Tay nó gãy rồi, nhưng nó vẫn vỗ.']], ['"Chị nhớ nó. Cả hai điều đó đều là thật."', ['Linh mở miệng, và một âm thanh rất xấu xí phát ra. Đó là lần đầu tiên có người nghe chị khóc thật.']], ['"Chị là nạn nhân hoàn hảo."', [['fl', 'Hoàn hảo. Phải. Đưa chị chút màu đỏ. Lên trán, ở đây. Lệch sang trái một chút.']]]),
  vision('m59c', 'cc', 'gym_l', ['Cường đứng trên sàn đấu. Ở góc đài, bố anh đang gào.', ['cc', 'Ông ấy bảo đánh tiếp. Đối thủ của tôi là một đứa lớp sáu.']], ['"Bỏ xuống đi anh. Trận đấu kết thúc rồi."', ['Thanh sắt rơi xuống, vang rất lâu. Anh quỳ xuống, ôm lấy khoảng không có hình một đứa trẻ.']], ['"Giấu nó dưới áo khoác. Lát nữa anh là người hùng."', ['Anh cười. Rồi khóc. Rồi lại cười.']]),
  { id: 'm60', title: 'Bình minh', bg: 'yard2_l', bgm: 'snow', sfx: 'heli', lines: g => [
    'Mặt Trời Đen đã biến mất trong đêm, như dọn một sân khấu. Dây thừng thả xuống từ bầu trời màu hồng nhạt. Những đôi ủng. Lần này, không có mặt nạ.',
    ['sol', 'Có người sống! Ở đây có trẻ con còn sống! Gọi quân y!'], ['sol', living(g).length === 1 ? 'Cháu bé… Chỉ có mình cháu thôi à? Chuyện gì đã xảy ra ở đây?' : 'Các cháu… Chuyện gì đã xảy ra ở đây?'],
    '{L} ngẩng đầu lên. Cả thế giới đang chờ câu trả lời. Câu nói đầu tiên sẽ trở thành sự thật.'],
    choices: g => [
      { t: 'Khóc. Run rẩy. Trở thành nạn nhân hoàn hảo.', do: g => { g.ending = cryEnding(g) } },
      { t: 'Nói sự thật. Toàn bộ.', if: g => (g.flags.faced ?? 0) >= 2 || g.humanity >= 45, do: g => { g.ending = 'requiem' } },
      { t: 'Không cần diễn. Bảy người nắm tay nhau, bước ra.', if: g => alive(g, 'az', 'lp', 'fl', 'cc', 'mm', 'td', 'hk') && !g.flags.serum, do: g => { g.ending = 'seven' } },
      { t: 'Chỉ tay về phía nhà thể chất. "Ở đó còn người."', if: g => g.flags.yard === 1 && g.flags.kids === 3 && !g.flags.serum && g.humanity >= 65, do: g => { g.ending = 'twenty' } },
      { t: 'Không khóc. Không nói. Nhìn thẳng vào chấm đỏ.', if: g => !!g.flags.extra && !!g.flags.serum && core(g), do: g => { g.ending = 'conductor' } }] },
]

function cryEnding(g: G) {
  const core4 = core(g), extra = living(g).some(p => !['az', 'lp', 'fl', 'cc'].includes(p.id)), s = g.flags.serum
  if (!alive(g, 'az')) return 'other'
  if (s && g.people.az!.san < 22) return 'specimen'
  if (living(g).length === 1) return 'solo'
  if (!core4) return 'broken'
  if (s && extra) return 'audience'
  return s && g.humanity <= 35 && canPerform(g) ? 'true' : 'dumbshow'
}
function push(g: G) {
  g.flags.mmPushed = 1; die(g, 'mm', 'Rơi xuống từ cửa sổ tầng hai', 'lost'); mod(g, 'fl', { san: -10 }); mod(g, 'cc', { san: -8 })
  return ['Không có tiếng hét. Chỉ có tiếng gió đổi hướng.', 'Cường chạy xuống sân. Lúc anh quay lên, tay áo anh ướt. Anh không nói em ấy còn thở hay không.', ['fl', 'Mỹ Mỹ nhảy xuống. Nó đói đến mức cào tường, rồi nó nhảy. Ai cũng biết thế.'] as [string, string], 'Từ hôm ấy, ai cũng biết thế.']
}
const zbHere = (g: G) => g.flags.zb === 1 || g.flags.zb === 2
const tdLives = (g: G) => !!g.flags.tdSaved || (alive(g, 'td') && g.people.td!.food >= 32 && g.people.td!.hp >= 34 && !g.flags.ateCookie)
const hkStays = (g: G) => !!g.flags.hkSaved || (alive(g, 'hk') && g.people.hk!.bond >= 36 && g.people.hk!.food >= 30)
function cost32(g: G) { if (g.flags.n32) { all(g, { hp: -4 }); door(g, -1) } else { all(g, { hp: -11, san: -4 }); door(g, -2); gain(g, { can: -1, raw: -2 }) } }

export function metronome(id: string, bg: string): EventDef {
  return { id, title: 'Hai giờ rưỡi', bg, bgm: 'tension', lines: () => ['Hai giờ rưỡi. Trên kệ, có thứ gì đó khẽ rung vì tiếng ủng. Nó nghiêng dần. Nó sắp rơi.'],
    choices: () => [
      { t: 'Lao tới đỡ.', do: g => { const p = living(g)[0]; return silence(g, chance(.35 + p.hp / 180), 'Bắt được bằng đầu ngón tay. Tim đập trong lòng bàn tay.', 'Chân yếu vì đói, khuỵu xuống.') } },
      { t: 'Dùng thân mình làm đệm.', do: g => { mod(g, living(g)[0].id, { hp: -10 }); return silence(g, true, 'Góc gỗ đập vào xương sườn. {L} cắn vào tay cho đến khi có vị mặn.', '') } }] }
}
function silence(g: G, ok: boolean, a: string, b: string) {
  const n = (g.flags.quiet ?? 0) + (ok ? 1 : 0)
  if (n >= 2) { all(g, { san: 4 }); return [a, 'Ba giờ. Tiếng ủng rút đi. Không ai thở mạnh cho đến khi trời sáng.', 'Phòng bên cạnh không còn ai ngáy nữa.'] }
  if (n === 1) { all(g, { hp: -12, san: -8 }); return [ok ? a : b, 'Cửa mở. Ánh đèn. Những báng súng.', ['mask', 'Cảnh cáo lần một. Nhóm này đáng để giữ lại.'] as [string, string]] }
  g.lastCause = 'silence'; g.ending = 'bad_silence'; return [b, 'Tách.', 'Cửa mở ra mà không ai phải phá.']
}
export function crateNews(id: string): EventDef {
  return { id, title: 'Thanh trừng', bg: 'yard2_d', sfx: 'siren', lines: g => [['loa', 'Chúc mừng các đối tượng còn lại. Giai đoạn cuối bắt đầu: THANH TRỪNG. Lương thực cho bảy ngày đã được thả xuống sân giữa. Nhưng chỉ có bốn suất.'], ['loa', 'Thùng hàng sẽ mở khóa vào ngày thứ 58. Hẹn gặp các em.'], 'Ngoài cửa sổ, một chiếc drone thả xuống một cái thùng đen. Tuyết phủ lên nó như phủ lên một ngôi mộ.', living(g).length === 4 ? 'Bốn suất. Họ nhìn nhau. Một, hai, ba, bốn. Chưa bao giờ phép đếm lại dịu dàng đến thế.' : 'Bốn suất. Không ai nhìn ai.'] }
}
function hintTunnel(g: G): string[] {
  const o: string[] = []
  if (!g.flags.map) o.push('Người lao công từng kể về đường hầm dưới trường. Bản vẽ chắc vẫn nằm đâu đó trong phòng giáo viên.')
  if (!g.flags.cam) o.push('Camera thì sao? Phi hay ngồi đếm gì đó vào ban đêm.')
  if (g.flags.kids !== 3 && g.flags.zb !== 4 && !g.flags.hatch) o.push('Và cần một người thuộc đường trong bóng tối.')
  return o.length ? o : ['Bản vẽ. Nhịp camera. Người dẫn đường. Đã có đủ cả. Chỉ còn thiếu một đêm không trăng.']
}
/** Trận sân giữa. Sức mạnh cả nhóm so với Khối C. */
export function fight(g: G, bonus: number, need = 9): (string | [string, string])[] {
  g.flags.yard = 2
  const arms = Math.min(4, g.items.horn * 2 + g.items.pipe * 1.5 + g.items.knife + g.items.crowbar * .7)
  const pow = bonus + arms + (g.flags.zb === 5 ? -1 : 0) + living(g).reduce((s, p) => s + (p.hp >= 50 ? 1.8 : 1) * (p.id === 'cc' || p.id === 'zb' || p.id === 'dh' ? 1.5 : 1), 0) + Math.random() * 2.5
  if (pow >= need + 4) { all(g, { hp: -8, san: -5 }); return ['Ba mươi phút. Dài bằng một bản giao hưởng ngắn. Rồi chỉ còn tiếng thở.'] }
  if (pow >= need - 1) {
    all(g, { hp: -14, san: -6 }); const w = [...living(g)].sort((a, b) => a.hp - b.hp)[0]
    mod(g, w.id, { hp: -22, wound: 2 }); return ['Họ thắng. Từ đó không có nghĩa như người ta từng nghĩ.']
  }
  g.lastCause = 'courtyard'; g.ending = 'bad_courtyard'; return ['Tuyết ấm hơn tưởng tượng.']
}
type L = EventDef['lines']
function vision(id: string, who: 'lp' | 'fl' | 'cc', bg: string, lines: ReturnType<L> | L, yes: [string, ReturnType<L>], no: [string, ReturnType<L>]): EventDef {
  return { id, title: 'Những mảnh kính trong ký ức', bg, lines: typeof lines === 'function' ? lines : () => lines, choices: () => [
    { t: yes[0], do: g => { g.flags.faced = (g.flags.faced ?? 0) + 1; human(g, 4); mod(g, who, { san: 8 }); return yes[1] } },
    { t: no[0], do: g => { human(g, -4); return no[1] } }] }
}
export const canEscape = (g: G) => !!g.flags.map && !!g.flags.cam && (g.flags.kids === 3 || g.flags.zb === 4 || !!g.flags.hatch) && g.humanity >= 55

export const MUSIC_PLAN: Plan[] = [
  { day: 1, at: 'm', id: 'm1' }, { day: 3, at: 'm', id: 'm3' }, { day: 7, at: 'm', id: 'm7' }, { day: 9, at: 'm', id: 'm9', if: g => alive(g, 'cc') }, { day: 11, at: 'm', id: 'm11', if: g => alive(g, 'mm') },
  { day: 13, at: 'n', id: 'm13', if: g => alive(g, 'mm', 'fl', 'az') }, { day: 15, at: 'm', id: 'm15', if: g => alive(g, 'cc', 'az') }, { day: 18, at: 'm', id: 'm18', if: g => alive(g, 'td', 'lp') },
  { day: 20, at: 'm', id: 'm20', if: g => alive(g, 'td', 'az') }, { day: 21, at: 'n', id: 'm21', if: g => alive(g, 'td') }, { day: 23, at: 'm', id: 'm23' }, { day: 26, at: 'm', id: 'm26' }, { day: 29, at: 'm', id: 'm29', if: g => alive(g, 'lp') },
  { day: 31, at: 'm', id: 'm31' }, { day: 32, at: 'm', id: 'm32' }, { day: 32, at: 'n', id: 'n32' }, { day: 34, at: 'm', id: 'm34', if: g => alive(g, 'hk', 'lp') }, { day: 35, at: 'm', id: 'm35' },
  { day: 38, at: 'm', id: 'm38', if: g => g.flags.zb === 1 }, { day: 42, at: 'm', id: 'm42' }, { day: 42, at: 'n', id: 'n42' }, { day: 45, at: 'm', id: 'm45' }, { day: 48, at: 'm', id: 'm48' }, { day: 48, at: 'n', id: 'n48' }, { day: 48, at: 'n', id: 'n48b' },
  { day: 53, at: 'm', id: 'm53' }, { day: 53, at: 'n', id: 'n53' }, { day: 53, at: 'n', id: 'm53b' }, { day: 54, at: 'm', id: 'm54' }, { day: 57, at: 'm', id: 'm57' }, { day: 57, at: 'n', id: 'n57', if: canEscape },
  { day: 58, at: 'n', id: 'n58' }, { day: 58, at: 'n', id: 'n58b' }, { day: 59, at: 'm', id: 'm59' }, { day: 59, at: 'm', id: 'm59p', if: g => alive(g, 'lp') }, { day: 59, at: 'm', id: 'm59l', if: g => alive(g, 'fl') }, { day: 59, at: 'm', id: 'm59c', if: g => alive(g, 'cc') },
  { day: 60, at: 'm', id: 'm60' },
]
