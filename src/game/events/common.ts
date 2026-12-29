import type { CharId, EventDef, G, ScenarioId } from '../types.ts'
import { CHARS } from '../data.ts'
import { all, alive, chance, door, foodUnits, gain, human, leadId, living, mod, pick, short, threat } from '../state.ts'
import { endingsSeen } from '../meta.ts'

type F = Partial<Record<CharId, [string[], string[]]>>
const FALL: F = {
  cc: [['Cường ngồi dựa vào cây Cello, đầu hơi cúi, như đang nghe ai lên dây.', 'Phải rất lâu sau mọi người mới nhận ra anh đã thôi nghe.'], ['"Ông ấy gọi tôi. Các em không nghe à? Bố gọi tôi ra sàn đấu."', 'Anh giật tung tấm chắn cửa bằng tay không, rồi đi thẳng vào hành lang tối. Không ai đuổi theo. Không ai dám.']],
  fl: [['Linh nằm ngay ngắn trên ghế đàn, hai tay đặt lên bụng, váy vuốt phẳng.', 'Đến lúc ngừng thở chị vẫn không cho phép mình luộm thuộm.'], ['"Có người để dành ghế cho chị ở hàng đầu. Chị không thể đến muộn."', 'Sáng ra, cửa mở hé. Đôi giày của chị được xếp thẳng hàng trước ngưỡng cửa.']],
  lp: [['"Tớ nói thật nhé. Tớ không ổn."', 'Đó là câu nói thật cuối cùng người ta được nghe trong căn phòng này.'], ['Phi gõ dùi lên sàn. Một nhịp. Một nhịp. Một nhịp. Cậu ấy không dừng khi có người gọi tên.', 'Đến nửa đêm, tiếng gõ chuyển ra ngoài hành lang. Rồi xa dần. Rồi tắt.']],
  az: [['Ai đó đang chơi Piano rất khẽ. Có người gọi: "Thái à. Tan ca rồi. Về thôi con."', 'Thái đứng dậy. Cơ thể cậu thì không.'], ['Có một nốt nhạc nằm giữa Si và Đô. Không ai khác nghe thấy.', 'Thái đi tìm nó trong kèn. Trong tường. Rồi ngoài hành lang.']],
  mm: [['Mỹ Mỹ ngủ quên với cây Violin trên ngực. Dây Mi vẫn còn rung.'], ['"Mẹ đến đón em rồi." Em ấy nói rất lễ phép, rồi mở cửa.', 'Ngoài cửa không có ai cả.']],
  td: [['Dưới gối Diệp có một mẩu giấy: "Phần của tớ, chia đều nhé."'], ['Diệp đưa cây sáo cho người ngồi cạnh. "Cầm hộ tớ một lát."', 'Một lát đã kéo dài đến sáng.']],
  hk: [['Kha nằm quay mặt vào tường, như mọi khi. Lần này cậu ấy không quay lại nữa.'], ['Kha đi. Cây Guitar thì ở lại. Trên vách có thêm một dòng: ĐỪNG TÌM.']],
  sa: [['Bàn tay nhỏ xíu vẫn nắm cây bút vàng.', 'Trong tranh, mặt trời mới tô được một nửa.'], ['"Em ra ngoài vẽ tuyết nhé." Dấu chân nhỏ dẫn đến giữa sân, rồi hết.']],
  ch: [['Chì ngồi canh ở cửa, tay cầm bút, mắt mở. Cậu đã canh cho đến phút cuối.'], ['Chì tẩy tên mình trên tường. Rồi cậu đi, nhẹ như một nét chì.']],
  ha: [['Hàm của Hân cuối cùng cũng ngừng nhai. Trông chị rất bình yên. Trông chị như nhớ ra điều gì đó.'], ['"Tôi tên là gì nhỉ?" Không ai kịp trả lời.']],
  zb: [['"Lạnh quá… Mày có thấy lạnh không?"', 'Lần đầu tiên trong đời, có người nắm tay Trí Ba. Hắn không biết phải làm gì với bàn tay ấy.'], ['Trí Ba cười. Nụ cười cũ. Hắn đấm vào tường cho đến khi tường thắng.']],
  dh: [['Đại Hùng ngã. Mọi người chờ hắn đứng dậy. Hắn luôn đứng dậy.'], ['"Hết giờ rồi. Trọng tài thổi còi rồi, không nghe à?" Hắn bước ra sân, vẫy tay chào khán giả.']],
  qn: [['Quân cười một cái, rất nhỏ. Lần này không phải để cho ai nghe.'], ['Quân chạy. Cậu ta luôn chạy nhanh. Không ai kịp hỏi chạy đi đâu.']],
}
const falls: EventDef[] = (Object.keys(CHARS) as CharId[]).flatMap(id => [0, 1].map(k => ({
  id: (k ? 'fall_san_' : 'fall_hp_') + id, title: 'Một chỗ ngồi bỏ trống', bg: 'corridor_d', sfx: 'chord', lines: () => FALL[id]![k],
  choices: (g: G) => living(g).length ? [
    { t: k ? 'Để cửa hé thêm một đêm.' : 'Đắp lại. Đọc tên.', do: (g: G) => { human(g, 2); all(g, { bond: 2 }); if (k) threat(g, 5); return k ? [`Không ai quay về. Nhưng không ai trách người đã để cửa.`] : [`${CHARS[id].name}. Có người đọc to, cả họ lẫn tên.`] } },
    { t: 'Kiểm kê đồ của người ấy.', do: (g: G) => { const p = pick([{ cloth: 2, sweet: 1 }, { parts: 2, water: 1 }, { cloth: 1, tea: 1 }]); gain(g, p); human(g, -3); return ['Chúng chẳng còn thuộc về ai nữa.'] } }] : [],
})))
const lost: EventDef[] = (Object.keys(CHARS) as CharId[]).map(id => ({ id: 'lost_' + id, title: 'Không trở về', bg: 'corridor_d', sfx: 'chord', lines: g => [`Trời sáng. Cửa vẫn để hé. ${short(id)} không trở về.`, living(g).length ? 'Đến trưa, có người khép cửa lại. Không ai nói đó là ai.' : 'Không còn ai để khép cửa.'] }))

export const COMMON: EventDef[] = [...falls, ...lost,
  { id: 'radio', title: 'Sóng', bg: 'council_d', sfx: 'static', lines: g => {
    const n = g.flags.radio = (g.flags.radio ?? 0) + 1
    return ([
      ['Tiếng rè. Rồi một giọng phát thanh viên rất vui vẻ: dự báo thời tiết, giá rau, kẹt xe ở cầu Đông.', 'Thành phố Henei vẫn sáng đèn. Xe vẫn chạy. Người ta vẫn đi làm.'],
      ['"…Bộ Giáo dục thông báo chương trình nội trú kéo dài sáu mươi ngày tại trường chuyên Henei đang diễn ra tốt đẹp. Phụ huynh vui lòng không gọi điện."', 'Sáu mươi ngày. Vậy là nó có điểm kết thúc.'],
      ['Một tần số khác. Tiếng ai đó huýt sáo, tiếng chổi quét. Rồi một giọng đàn ông, rất hiền: "Khu A, sạch. Khu B, sạch. Khu C, chờ."', g.scenario === 'music' && alive(g, 'az') ? 'Thái đứng dậy rời khỏi máy. Cậu nói là mình mệt. Giọng ấy nghe rất quen.' : 'Nghe như người lao công. Nhưng lao công thì báo cáo cho ai?'],
      ['"Đơn vị cứu hộ xác nhận: ngày thứ sáu mươi, bình minh, sân giữa. Không sớm hơn. Lệnh trên."', 'Họ biết. Họ biết từ đầu, và họ có lịch.'],
      endingsSeen().length > 3 ? ['Chỉ còn tiếng rè. Trong tiếng rè, rất nhỏ, có ai đó đang nghe lại. Như thể đầu bên kia cũng đang ngồi trước một màn hình, và chờ xem bạn chọn gì.'] : ['Chỉ còn tiếng rè, và một nhịp gõ đều, 60 nhịp một phút.'],
    ])[Math.min(n - 1, 4)] }, done: g => all(g, { san: (g.flags.radio ?? 0) === 2 || (g.flags.radio ?? 0) === 4 ? 8 : 1 }) },
  { id: 'r_song', title: 'Đồng dao', bg: 'hall2_day', sfx: 'static', lines: () => [['loa', 'Chào buổi sáng, các em học sinh ưu tú. Hôm nay chúng ta cùng hát một bài nhé.'], 'Loa phát một bài đồng dao mẫu giáo. Nó lặp lại. Nó lặp lại. Đến lần thứ ba mươi, ai cũng bịt tai.'], choices: () => [
    { t: 'Trèo lên, cắt dây loa.', do: g => { mod(g, leadId(g), { hp: -5 }); all(g, { san: 5 }); gain(g, { parts: 3 }); return ['Ngã từ trên nóc tủ xuống, tay nắm chặt một đoạn dây đồng. Im lặng chưa bao giờ đẹp thế.'] } },
    { t: 'Hát theo. Cho đến khi nó mất nghĩa.', do: g => { all(g, { san: -3, bond: 5 }); return ['Hát đến khàn giọng. Có một đoạn, ai cũng thề là nghe thấy thừa một giọng.'] } }] },
  { id: 'r_rat', title: 'Con chuột', bg: 'locker_day', lines: () => ['Một con chuột thò đầu ra từ hộp đàn cũ. Nó béo. Béo hơn bất kỳ ai ở đây. Chẳng ai hỏi nó đã ăn gì.'], choices: () => [
    { t: 'Bắt nó.', do: g => { gain(g, { raw: 2 }); all(g, { san: -3 }); return ['Chuột nướng trên lửa từ bản nhạc. Beethoven cháy rất đượm.'] } }, { t: 'Theo nó xem hang ở đâu.', do: g => { gain(g, { sweet: 2 }); return ['Hang dẫn ra sau tủ. Ở đó có một gói bánh ai đó giấu từ lâu.'] } }] },
  { id: 'r_missing', title: 'Thiếu một', bg: 'locker_day', lines: g => { const [a, b] = living(g).slice(1); return ['Đếm lại đồ ăn. Thiếu một phần.', [a.id, 'Đừng nhìn tôi như thế.'], [b?.id ?? a.id, 'Tôi thì không bao giờ ăn vụng.']] }, choices: g => { const [a, b] = living(g).slice(1); const o = b ?? a; return [
    { t: `Buộc tội ${short(a.id)}.`, do: g => { mod(g, a.id, { san: -10, bond: -10 }); mod(g, o.id, { bond: 4 }); return ['Người ấy không cãi nữa. Cái cách im lặng làm ai cũng lạnh người.'] } }, { t: '"Chắc là đếm nhầm."', do: g => { human(g, 3); all(g, { bond: 4 }); return ['Ai đó thở phào. Giữ bí mật ấy thay cho người khác nặng hơn cả một hộp thịt.'] } }] }, done: undefined },
  { id: 'r_mirror', title: 'Ô cửa sổ', bg: 'council_l', lines: () => ['Từ cửa sổ, thành phố Henei vẫn sáng đèn. Không lẽ không ai để ý? Hay là họ biết, và tắt ti vi?'], choices: () => [
    { t: 'Dùng mảnh gương bắt nắng làm tín hiệu.', do: g => { threat(g, 9); human(g, 2); all(g, { san: 6 }); return ['Rất xa, có một ô cửa sổ chớp lại. Hoặc chỉ là mặt trời. Mọi người quyết định tin vào vế đầu.'] } }, { t: 'Kéo rèm lại.', do: g => { all(g, { san: -2 }); return ['Nhìn thấy thế giới bình thường còn đau hơn nhìn thấy máu.'] } }] },
  { id: 'r_trade', title: 'Tiếng gõ cửa', bg: 'hall2_day', sfx: 'step', lines: () => [['stu', 'Này. Bọn tôi có gỗ. Có đinh. Đổi lấy một hộp thịt.'], 'Giọng nói bên kia cửa còn trẻ, và run.'], choices: () => [
    { t: 'Đổi.', hint: '1 thịt hộp', if: g => g.items.can > 0, do: g => { gain(g, { can: -1, wood: 5, parts: 4 }); human(g, 3); return [['stu', '…Cảm ơn. Đừng mở cửa cho ai tự xưng là giáo viên.']] } },
    { t: 'Lừa họ đẩy gỗ qua khe trước, rồi im lặng.', do: g => { gain(g, { wood: 4, parts: 3 }); human(g, -8); threat(g, 8); return ['Họ đứng đó rất lâu. Không chửi. Chỉ đứng. Rồi đi.'] } }, { t: 'Không trả lời.', do: g => { all(g, { san: -1 }); return ['Tiếng bước chân xa dần. Nghe như chỉ có một người.'] } }] },
  { id: 'r_medic', title: 'Xin thuốc', bg: 'hall2_day', sfx: 'step', lines: () => [['stu', 'Em trai tôi sốt ba ngày rồi. Có gì cũng được. Tôi sẽ nhớ ơn.'], 'Qua khe cửa: một bàn tay, và một bàn tay nhỏ hơn.'], choices: () => [
    { t: 'Cho thuốc.', hint: '1 thuốc', if: g => g.items.pill > 0, do: g => { gain(g, { pill: -1 }); human(g, 10); all(g, { san: 5 }); g.flags.debt = g.day + 3; return ['Bàn tay nhỏ vẫy một cái.'] } }, { t: 'Cho nước và vải.', hint: '2 nước, 2 vải', if: g => g.items.water > 1 && g.items.cloth > 1, do: g => { gain(g, { water: -2, cloth: -2 }); human(g, 4); return ['Chườm lạnh. Chờ. Đó cũng là một loại thuốc.'] } },
    { t: '"Ở đây không có gì."', do: g => { human(g, -5); return ['Họ xin lỗi vì đã làm phiền. Họ xin lỗi.'] } }] },
  { id: 'r_debt', title: 'Trước ngưỡng cửa', bg: 'hall2_day', lines: () => ['Sáng nay có một cái túi treo trên tay nắm cửa. Trong túi có một mẩu giấy, chữ trẻ con: "Em khỏi rồi."'], done: g => { gain(g, { can: 2, parts: 4, book: 1 }); all(g, { san: 6 }) } },
  { id: 'r_help', title: 'Khiêng hộ', bg: 'corridor_l', lines: () => [['stu', 'Bọn tôi đang chặn lại cửa lớp 9A. Có ai khỏe tay không? Một ngày thôi.']], choices: g => [
    { t: 'Cử một người sang giúp.', do: g => { const p = [...living(g)].sort((a, b) => CHARS[b.id].str - CHARS[a.id].str)[0]; mod(g, p.id, { rest: -30, food: -8, san: 5 }); human(g, 7); threat(g, -12); return [`${short(p.id)} về lúc tối mịt, tay đầy dằm. "Họ hỏi tên mình. Lâu rồi không ai hỏi."`] } }, { t: 'Từ chối.', do: g => { human(g, -2); return ['Đêm ấy có tiếng cửa đổ ở lớp 9A.'] } }] },
  { id: 'r_water', title: 'Nước nâu', bg: 'bath_day', lines: () => ['Nước từ vòi chảy ra màu nâu đậm hơn mọi khi, mùi như đồng xu.'], choices: () => [
    { t: 'Đun sôi.', hint: '1 gỗ', if: g => g.items.wood > 0, do: g => { gain(g, { wood: -1, water: 3 }); return ['Nước vẫn có vị sắt, nhưng không ai đau bụng.'] } }, { t: 'Uống luôn. Nước là nước.', do: g => { all(g, { hp: -5 }); const p = pick(living(g)); mod(g, p.id, { sick: 1 }); return [`Đến trưa, cả phòng ôm bụng. ${short(p.id)} không đứng dậy nổi.`] } }, { t: 'Đổ đi.', do: g => { all(g, { san: -3 }) } }] },
  { id: 'r_names', title: 'Bức tường tên', bg: 'stairs_l', lines: g => ['Trên tường cầu thang, ai đó viết kín những cái tên bằng phấn. Dòng cuối còn mới: tên căn phòng này, và mấy dấu chấm hỏi.'], choices: () => [
    { t: 'Viết tên thật của mọi người vào.', do: g => { human(g, 4); all(g, { bond: 4 }); threat(g, 4); return ['Nếu có ai đến đây sau này, ít nhất họ sẽ biết phải gọi mình là gì.'] } }, { t: 'Viết tên phòng khác thay vào.', do: g => { human(g, -6); threat(g, -18); return ['Nét chữ đẹp hơn mình tưởng.'] } }, { t: 'Xóa đi.', do: g => { mod(g, leadId(g), { san: 2 }); return ['Bụi phấn dính trên tay cả ngày, như tro.'] } }] },
  { id: 'r_plate', title: 'Bữa tiệc vô hình', bg: 'music_noon', lines: () => ['Linh bày những chiếc đĩa trống lên nắp đàn Piano. Dao bên phải. Nĩa bên trái.', ['fl', 'Mời ngồi. Món khai vị hôm nay là súp hành tây. Đừng húp thành tiếng.']], choices: () => [
    { t: 'Ngồi xuống và ăn.', do: g => { mod(g, 'fl', { san: 12, bond: 8 }); all(g, { san: 2 }); return ['Múc không khí lên miệng. Dạ dày tin thật, trong khoảng ba giây.'] } }, { t: '"Chị Linh. Đĩa trống mà."', do: g => { mod(g, 'fl', { san: -8, bond: -5 }); return [['fl', '…Thật vô giáo dục.']] } }] },
  { id: 'r_summer', title: 'Mùa hè trong đầu', bg: 'music_day', lines: () => [['cc', 'Dậy! Dậy hết đi! Tôi dọn phòng xong rồi này! Tôi còn lên dây hết đàn rồi! Ba giờ sáng! Đẹp không?'], 'Mắt Cường sáng rực.'], choices: () => [
    { t: 'Nhờ anh gia cố cửa.', do: g => { door(g, 1); mod(g, 'cc', { hp: -6, san: -4 }); return ['Anh đóng đinh bằng nắm đấm và một cục gạch. Cửa chắc hơn. Tay anh thì không.'] } }, { t: 'Dỗ anh ngồi xuống, thở cùng anh.', do: g => { mod(g, 'cc', { san: 12, bond: 8 }); return [['cc', 'Vào… ra… Em đếm hay lắm. Như máy đập nhịp ấy.']] } }] },
  { id: 'r_tally', title: 'Hai hàng vạch', bg: 'salon_day', lines: () => ['Phi đang khắc lên tường. Mỗi vạch là một ngày. Bên dưới có một hàng khác, ngắn hơn.', ['lp', 'Người. Người mà tớ biết tên.']], choices: () => [
    { t: 'Nhờ cậu ấy đọc tên từng người.', do: g => { human(g, 4); mod(g, 'lp', { bond: 10, san: 5 }); return ['Cậu ấy đọc hết. Không vấp một chữ nào. Phải có ai đó nhớ chứ.'] } }, { t: 'Bảo cậu ấy đừng đếm nữa.', do: g => { mod(g, 'lp', { bond: -4, san: -3 }); return [['lp', 'Dừng đếm thì họ cũng đâu có sống lại.']] } }] },
  { id: 'r_scrub', title: 'Vết bẩn', bg: 'music_day', lines: () => ['Linh cọ sàn. Cùng một chỗ, từ lúc trời chưa sáng. Giẻ đã đỏ.', ['fl', 'Nó không ra. Em thấy không? Nó không ra.'], 'Sàn nhà hoàn toàn sạch.'], choices: () => [
    { t: 'Lấy một miếng giẻ và cọ cùng chị.', do: g => { mod(g, 'fl', { san: 10, bond: 10 }); return ['Một lúc sau chị dừng lại, như thể chỉ cần có người thứ hai nhìn thấy vết bẩn ấy.'] } }, { t: 'Băng tay cho chị.', hint: '1 băng gạc', if: g => g.items.bandage > 0, do: g => { gain(g, { bandage: -1 }); mod(g, 'fl', { hp: 12, san: 8, bond: 8 }); return [['fl', 'Băng trắng. Đẹp quá. Giống găng tay biểu diễn.']] } }, { t: 'Để mặc chị.', do: g => { mod(g, 'fl', { san: -8 }); return ['Tiếng cọ sàn kéo dài đến trưa.'] } }] },
  { id: 'r_truth', title: 'Trò chơi nói thật', bg: 'music_noon', lines: () => [['lp', 'Chơi trò này không? Mỗi người nói một điều thật. Ai nói dối thì phải canh cửa.']], choices: () => [
    { t: '"Tớ sợ chính mình hơn sợ bọn đeo mặt nạ."', do: g => { human(g, 4); all(g, { bond: 6, san: 3 }); return [['lp', 'Thật. Không phải canh.']] } }, { t: '"Tất cả chúng ta sẽ ra khỏi đây."', do: g => { all(g, { san: 5 }); mod(g, 'lp', { bond: -2 }); return [['lp', 'Cậu canh cửa đi, {L}.']] } }] },
  { id: 'r_dream', title: 'Giấc mơ', bg: 'hall_l', lines: () => ['Thái mơ thấy cha lau sàn sảnh tập đoàn. Ông lau mãi một vệt. Đó là bóng của cậu.', ['dad', 'Thái à, người ta không nhìn xuống sàn đâu con. Muốn đi đâu cứ đi dưới chân họ.']], done: g => mod(g, 'az', { san: 7 }) },
  { id: 'r_quiet', title: 'Buổi sáng tốt lành', bg: 'council_l', lines: () => ['Ánh sáng xám bò qua sàn. Không ai chết trong đêm. Người ta gọi thế là một buổi sáng tốt lành.'], done: g => all(g, { san: 2 }) },
  { id: 'r_fever', title: 'Cơn sốt', bg: 'locker_day', lines: g => ['Có người ho suốt đêm. Đến sáng thì cả người nóng như bếp.'], done: g => { const p = pick(living(g)); mod(g, p.id, { sick: 1 }) } },
  { id: 'r_drawing', title: 'Tranh tường', bg: 'art_l', lines: () => ['Sáp vẽ mọi người lên tường. Ai cũng được vẽ to bằng nhau, và ai cũng đang cười.', ['sa', 'Em vẽ để hôm nào quên thì nhìn vào.']], done: g => all(g, { san: 8, bond: 3 }) },
  { id: 'r_scrim', title: 'Đấu tập', bg: 'gym_l', lines: () => ['Không ai bảo ai, ba người đứng vào sân. Một quả bóng xì hơi. Mười phút không ai nhớ mình đang đói.'], done: g => { all(g, { san: 9, rest: -8, bond: 4 }); threat(g, 6) } },
]
const poss = (g: G) => foodUnits(g) >= 1
export const RANDOM: { id: string; who?: CharId[]; s?: ScenarioId[]; min?: number; max?: number; if?: (g: G) => boolean }[] = [
  { id: 'r_song' }, { id: 'r_rat' }, { id: 'r_missing', if: g => living(g).length > 2 && poss(g) }, { id: 'r_mirror' }, { id: 'r_trade', min: 5 }, { id: 'r_medic', min: 10 }, { id: 'r_debt', if: g => !!g.flags.debt && g.day >= g.flags.debt }, { id: 'r_help', min: 8 }, { id: 'r_water' },
  { id: 'r_names', min: 14 }, { id: 'r_plate', who: ['fl', 'az'], min: 10 }, { id: 'r_summer', who: ['cc'], min: 10 }, { id: 'r_tally', who: ['lp', 'az'], min: 14 }, { id: 'r_scrub', who: ['fl'], min: 14 }, { id: 'r_truth', who: ['lp', 'az'], min: 4 }, { id: 'r_dream', who: ['az'], min: 6 },
  { id: 'r_quiet' }, { id: 'r_fever', min: 12, if: () => chance(.6) }, { id: 'r_drawing', who: ['sa'] }, { id: 'r_scrim', s: ['blockc'] },
]
