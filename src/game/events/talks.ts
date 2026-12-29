import type { CharId, EventDef, G, Line } from '../types.ts'
import { alive, fx, human, mod } from '../state.ts'

export const IDLE: Partial<Record<CharId, string[]>> = {
  az: ['Mình vẫn ổn. Còn cậu?', 'Để mình canh cho. Ngủ đi.', 'Cha mình bảo người ta không nhìn xuống sàn đâu.'],
  lp: ['Cậu gầy đi bốn ký. Tớ chỉ đếm thôi.', 'Tớ thà đói cùng cậu còn hơn no cùng người khác.', '(gõ nhịp 4/4 lên đầu gối bạn)'],
  fl: ['Lưng thẳng lên. Đói không phải là lý do để gù.', 'Nhìn móng tay chị đi. Kỹ nữa.', 'Đến ô nhịp bốn mươi thì có ai đó khóc. Không phải chị.'],
  cc: ['Tôi nhấc được cả cái đàn Piano! …Thôi. Mệt.', 'Ngồi đây một lát được không? Chỉ ngồi thôi.', 'Dây La nghe như đang cố nhịn khóc ấy.'],
  mm: ['Em kéo đàn cho nghe nhé?', 'Có ai gọi tên em không?', 'Hôm nay em không cào tường. Thật đấy.'], td: ['Cậu ăn chưa? Phần tớ còn này.', 'Bụng rỗng thì sáo mới vang.', 'Nồi này nấu được cho cả phòng đấy.'],
  hk: ['Hỏi làm gì.', '…Tớ ăn rồi. Cảm ơn đã hỏi.', 'Dây số ba chùng. Như mọi thứ.'], zb: ['Nhìn gì.', 'Chân tao hết đau rồi. Đừng có hỏi nữa.', 'Mày… ngủ được không?'],
  ch: ['Em canh được mà.', 'Đừng bảo Sáp là em khóc.', 'Bút chì sắp hết rồi.'], sa: ['Mặt trời màu vàng cơ!', 'Em vẽ anh đang cười đấy.', 'Tuyết có mùi gì hả anh?'],
  ha: ['Tôi tên là Hân. Đúng không?', 'Có mùi bánh mì. Không à?', 'Cảm ơn vì đã gọi tên tôi.'], dh: ['Còn đứng được thì còn trong sân.', 'Đừng gọi tao là đội trưởng. …Thôi, gọi đi.', '60 - 0. Tao vẫn chưa hiểu.'], qn: ['Em cười đấy à? Quen miệng thôi.', 'Em nghe thấy tiếng nó gọi.', 'Lần sau cho em đi nhé. Em chạy nhanh.'],
}
const T = (id: string, bg: string, title: string, lines: Line[], extra: Partial<EventDef> = {}): EventDef => ({ id, title, bg, lines: () => lines, ...extra })
type C = [string, (g: G) => Line[]]
const two = (a: C, b: C): Partial<EventDef> => ({ choices: () => [{ t: a[0], do: a[1] }, { t: b[0], do: b[1] }] })

export const TALKS: EventDef[] = [
  T('t_lp1', 'music_noon', 'Không bao giờ nói dối', [['lp', 'Ở lớp, chúng nó bảo tớ đần. Vì cô hỏi ai làm vỡ kính thì tớ trả lời đúng người.'], ['lp', 'Hồi mẫu giáo tớ ăn vụng bánh quy, cô hỏi, tớ khai luôn. Cô bảo tớ là thiên thần. Tớ đã tin cô.'], 'Đáng lẽ cậu nên im.', ['lp', 'Im cũng là nói dối mà. Chỉ là nói dối nhỏ tiếng hơn.']], { cg: 'phi_memory' }),
  T('t_lp2', 'music_eve', 'Nhiễu', [['lp', 'Có thằng nói xấu mẹ tớ. Tớ đánh nó. Bố tát tớ trước mặt cả phòng giáo viên.'], ['lp', 'Bố là người phân tích dữ liệu. Bố nói phản ứng của tớ là "nhiễu".'], 'Từ đó Phi học cách đếm trước khi đánh.']),
  T('t_lp3', 'corridor_d', 'Bảy giây', [['lp', 'Camera ngoài hành lang. Đèn đỏ tắt bảy giây mỗi khi nó quay về giữa. Tớ đếm ba đêm rồi.'], ['lp', 'Và từ hai giờ bốn mươi đến ba giờ sáng thì tắt hẳn. Chắc chúng đổi ca.']], { done: g => { g.flags.cam = 1; fx.push('Manh mối: nhịp camera') } }),
  T('t_lp4', 'music_d', 'Một cái thôi', [['lp', 'Kha không bỏ trốn đâu.'], 'Cậu ấy nói nhẹ bẫng, như đọc giờ trên đồng hồ.', ['lp', 'Cậu ấy định bán chỗ này lấy bánh mì. Tớ đánh vào thái dương. Một cái thôi. Cái làm tớ sợ là… tớ thấy thích.']], two(['"Cậu đã cứu bọn mình."', g => { human(g, -4); mod(g, 'lp', { san: 8, bond: 8 }); return [['lp', 'Ừ. Nghĩ thế thì dễ ngủ hơn.']] }], ['"Đừng bao giờ quên cảm giác sợ đó."', g => { human(g, 6); mod(g, 'lp', { san: 2, bond: 10 }); return [['lp', '…Được. Tớ sẽ giữ nó. Như giữ nhịp.']] }])),
  T('t_fl1', 'music_noon', 'Bàn tay không run', [['fl', 'Cha chị mổ não người ta. Ông nói một bàn tay run là một bàn tay vô đạo đức.'], ['fl', 'Nên chị chưa bao giờ run. Em thấy không?'], 'Linh giơ tay ra. Mười đầu ngón rách toạc. Hoàn toàn đứng yên. Chị chờ được khen, như chờ khen nét chữ.'], { cg: 'linh_hands' }),
  T('t_fl2', 'bath_l', 'Sau mỗi buổi diễn', [['fl', 'Sau mỗi buổi diễn, chị vào nhà vệ sinh và nôn. Rồi rửa mặt, chải lại tóc, ra chụp ảnh.'], 'Không ai biết ạ?', ['fl', 'Mỹ Mỹ biết. Nó đứng canh cửa cho chị.']]),
  T('t_fl3', 'music_d', 'Đúng từng chữ', [['fl', 'Mỹ Mỹ nhảy xuống. Tuần thứ hai. Nó đói đến mức cào tường, rồi nó nhảy. Ai cũng biết thế.'], 'Chị nói đúng từng chữ như lần trước. Và lần trước nữa.', 'Một câu chuyện thật thì mỗi lần kể phải khác đi một chút chứ.']),
  T('t_fl4', 'music_d', 'Đặt tay lên lưng', [['fl', 'Cửa sổ vỡ sẵn rồi. Chị chỉ… đặt tay lên lưng nó. Như khi chị chỉnh tư thế cho nó trước giờ diễn.'], ['fl', 'Nó la hét, nó cắn. Chị muốn nó được sạch sẽ trở lại.'], 'Tay Linh bắt đầu run. Lần đầu tiên.'], two(['Nắm lấy tay chị, để yên cho nó run.', g => { human(g, 6); mod(g, 'fl', { san: 10, bond: 10 }); return [['fl', 'Thật vô giáo dục.'], 'Nhưng chị không rút tay lại.'] }], ['"Mỹ Mỹ nhảy xuống. Ai cũng biết thế."', g => { human(g, -5); mod(g, 'fl', { san: 6, bond: 8 }); return [['fl', 'Phải. Cảm ơn em. Em diễn tốt lắm.']] }])),
  T('t_fl5', 'music_eve', 'Hai bàn tay', [['fl', 'Đêm ấy, chị đã đẩy. Một giây thôi. Rồi chị mới kéo lại. Em có biết giây đó dài thế nào không?'], 'Ở góc phòng, Mỹ Mỹ đang ngủ, tay vẫn nắm vạt áo khoác của chị.', ['fl', 'Nó biết. Nó vẫn đứng canh cửa cho chị. Thật vô lý.']]),
  T('t_cc1', 'music_noon', 'Hai mùa', [['cc', 'Bác sĩ bảo tôi có hai mùa trong đầu. Mười lăm tuổi thì phát hiện.'], ['cc', 'Mùa hè thì tôi làm được mọi thứ. Mùa đông thì tôi không nhấc nổi cái thìa. Em đừng sợ tôi nhé.']]),
  T('t_cc2', 'gym_d', 'Huy chương', [['cc', 'Huy chương vàng toàn thành phố. Tôi mang về, bố hỏi sao đối thủ còn đứng dậy được.'], ['cc', 'Đêm đó ông lấy chính cái huy chương đánh tôi. Dây của nó màu đỏ, nên không thấy máu.']]),
  T('t_cc3', 'gym_d', 'Nó gọi tôi là anh', [['cc', 'Ngày thứ mười lăm. Bọn đeo mặt nạ đưa tôi một thanh sắt. Và một đứa lớp sáu.'], 'Cường nhìn hai bàn tay mình như nhìn đồ vật ai đó bỏ quên.', ['cc', 'Nó gọi tôi là anh.']]),
  T('t_cc4', 'music_d', 'Dưới sân', [['cc', 'Mỹ Mỹ… lúc tôi xuống sân thì con bé còn thở. Linh đứng trên cửa sổ nhìn xuống, lắc đầu.'], ['cc', 'Tôi làm nốt. Tôi đã nghĩ như thế là tốt bụng.']], two(['"Từ giờ anh không phải làm thế nữa. Em hứa."', g => { human(g, 6); mod(g, 'cc', { san: 12, bond: 10 }); return [['cc', 'Hứa rồi đấy nhé. Tôi nhớ lời hứa lâu lắm.']] }], ['"Em cần anh làm được thế thêm lần nữa."', g => { human(g, -8); mod(g, 'cc', { san: -6, bond: 6 }); g.flags.ccReady = 1; return [['cc', '…Ừ. Cứ chỉ cho tôi ai.']] }])),
  T('t_mm1', 'music_noon', 'Người canh cửa', [['mm', 'Em hay đứng canh cửa nhà vệ sinh cho chị Linh. Chị ấy bảo chị ấy rửa tay. Rửa lâu lắm.'], ['mm', 'Em chưa bao giờ nói với chị ấy là em nghe thấy. Em sợ chị ấy sẽ không cho em canh nữa.']]),
  T('t_mm2', 'music_eve', 'Tuyết', [['mm', 'Đêm ấy trong đầu em ồn lắm. Rồi có hai bàn tay. Một bàn tay đẩy, một bàn tay giữ.'], ['mm', 'Em quyết định nhớ bàn tay thứ hai.']]),
  T('t_td1', 'kitchen_l', 'Để dành', [['td', 'Nhà tớ sáu anh em. Tớ là anh cả. Ăn sau cùng quen rồi.'], ['td', 'Người ta hay quên tên tớ. Không sao. Người thổi sáo thì nghe tiếng sáo là được.'], 'Tô Diệp. Có người vừa nhắc thầm lại một lần, cho chắc.']),
  T('t_td2', 'music_noon', 'Gói bánh', [['td', 'Hồi đó tớ định nhường hết cho mọi người. Tớ nghĩ thế là đẹp.'], ['td', 'Rồi tớ nhìn Phi khắc vạch lên tường. Tớ không muốn làm một cái vạch.']]),
  T('t_hk1', 'salon_d', 'Quay mặt vào tường', [['hk', 'Bố mẹ tớ ở tầng ba mươi. Đêm đầu tiên, tớ thấy tòa nhà ấy tắt đèn từ trên xuống dưới.'], ['hk', 'Tớ quay mặt vào tường vì ở phía tường không có cửa sổ.']]),
  T('t_hk2', 'salon_d', 'Tờ giấy', [['hk', 'Bánh mì của chúng còn nóng. Cậu có biết bánh mì nóng có mùi gì không? Mùi của mọi thứ trước kia.'], ['hk', 'Tớ vẫn mơ thấy nó. Nhưng trong mơ, tớ không mở được cửa phòng này nữa. Tớ đứng ngoài.']]),
  T('t_zb1', 'locker_d', 'Làm ơn', [['zb', 'Biết sao tao ghét mày không? Mày bị đánh mà vẫn đi học. Hôm sau vẫn đến. Hôm sau nữa.'], ['zb', 'Tao mà bị thế thì tao nghỉ luôn rồi. Bố tao toàn bảo tao thế.']]),
  T('t_zb2', 'gym_d', 'Lịch tuần', [['zb', 'Thằng Hùng không xấu. Nó sợ. Người to mà sợ thì trông giống như ác.'], ['zb', 'Lũ mặt nạ đổi ca lúc hai giờ bốn mươi. Hai mươi phút. Tao từng định trốn một mình. May mà chưa.']], { done: g => { g.flags.cam = 1; fx.push('Manh mối: nhịp camera') } }),
  T('t_ha1', 'pool2_l', 'Tên', [['ha', 'Tôi từng là lớp trưởng. Tôi thuộc tên bốn mươi hai người. Bây giờ mỗi sáng tôi mất một cái.'], ['ha', 'Tên cuối cùng còn lại chắc là tên tôi. Hoặc tên bạn.']]),
  T('t_sa1', 'art_l', 'Màu vàng', [['sa', 'Cô bảo mặt trời thật ra màu trắng. Nhưng nếu vẽ trắng thì ai mà thấy.'], ['sa', 'Nên em vẽ vàng. Cho người ta thấy.']]),
  T('t_ch1', 'art_d', 'Tẩy được', [['ch', 'Em vẽ bố mẹ rồi tẩy. Vẽ rồi tẩy. Giấy thủng rồi.'], ['ch', 'Anh lớn thì không được khóc trước mặt em. Ai đặt ra luật đó vậy?']]),
  T('t_dh1', 'gym_l', 'Đội trưởng', [['dh', 'Tao đỡ người ta dậy vì huấn luyện viên bảo thế. Rồi thành quen. Rồi thành tao.'], ['dh', 'Giờ tao không biết cái nào là tao. Cái tay đỡ, hay cái tay đánh.']]),
  T('t_qn1', 'gym_d', 'Tiếng cười', [['qn', 'Anh biết không, cười to thì tim đập to, thì không nghe thấy gì khác.'], ['qn', 'Em gái em bảo em cười xấu lắm.']]),
]
/** Tầng ký ức mở theo gắn kết và ngày. Ở phòng nhạc, người ta chỉ kể cho An Thái nghe (trừ khi cậu không còn). */
export function talkTier(g: G, by: CharId, to: CharId): string | null {
  if (g.scenario === 'music' && by !== 'az' && alive(g, 'az')) return null
  const t = g.people[to]!.talk, b = g.people[to]!.bond, d = g.day, L = (id: string, bond: number, day: number, ok = true) => ok && b >= bond && d >= day ? id : null
  switch (to) {
    case 'lp': return [() => L('t_lp1', 0, 2), () => L('t_lp2', 42, 8), () => L('t_lp3', 54, 14), () => L('t_lp4', 62, 35, !g.flags.hkSaved && !alive(g, 'hk'))][t]?.() ?? null
    case 'fl': return [() => L('t_fl1', 0, 3), () => L('t_fl2', 38, 9), () => L(g.flags.mmSaved ? 't_fl5' : 't_fl3', 50, 16, !!g.flags.mmPushed || !!g.flags.mmSaved), () => L('t_fl4', 60, 33, !!g.flags.mmPushed)][t]?.() ?? null
    case 'cc': return [() => L('t_cc1', 0, 2), () => L('t_cc2', 38, 9), () => L('t_cc3', 50, 17, g.flags.six === 9 || !!g.flags.late), () => L('t_cc4', 60, 30, !!g.flags.mmPushed)][t]?.() ?? null
    case 'mm': return [() => L('t_mm1', 0, 4), () => L('t_mm2', 40, 15)][t]?.() ?? null
    case 'td': return [() => L('t_td1', 0, 4), () => L('t_td2', 40, 24)][t]?.() ?? null
    case 'hk': return [() => L('t_hk1', 14, 5), () => L('t_hk2', 36, 35)][t]?.() ?? null
    case 'zb': return g.scenario === 'music' ? [() => L('t_zb1', 0, 1), () => L('t_zb2', 42, 44)][t]?.() ?? null : null
    case 'ha': return t ? null : L('t_ha1', 20, 1)
    case 'sa': return t ? null : L('t_sa1', 0, 4)
    case 'ch': return t ? null : L('t_ch1', 0, 8)
    case 'dh': return t ? null : L('t_dh1', 30, 6)
    case 'qn': return t ? null : L('t_qn1', 34, 9)
  }
  return null
}
