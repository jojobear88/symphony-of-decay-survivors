import { BUILDABLE, CHARS, HOUR_DAY, ITEMS, RECIPES, STATIONS, DAY_END } from './data.ts'
import { SHELTER, SLOTS } from './maps.ts'
import { all, alive, bagText, chance, checkFalls, door, fx, gain, has, human, living, mod, mood, pay, pick, recipe, recipeCost, short } from './state.ts'
import { openEvent, talkEvent } from './events/index.ts'
import { route, step } from './world.ts'
import type { Bag, CharId, G, ItemId, Job, Person, Station } from './types.ts'

export interface Action { id: string; label: string; sub?: string; ok: boolean; run: () => void; time?: number }
export const isBlocked = (g: G) => (id: string) => g.stations.some(s => s.id === id && s.type === 'rubble')
export const cleared = (g: G, id?: string) => !id || !isBlocked(g)(id)
export const freeSlot = (g: G) => SLOTS.find(s => cleared(g, s.need) && !g.stations.some(t => t.x === s.x && t.f === s.f && t.type !== 'rubble'))
export const count = (g: G, t: string) => g.stations.filter(s => s.type === t).length
export const doorCost = (g: G): Bag => recipeCost(g, 'door', { wood: 2 + (g.door >= 3 ? 1 : 0), parts: 1 + (g.door >= 4 ? 1 : 0) })
const notes: { t: string; at: number }[] = []
export const toasts = notes
export const say = (t: string) => { notes.push({ t, at: Date.now() }); if (notes.length > 4) notes.shift() }

const JOBS: Record<string, { label: string; pose: Person['pose']; cost?: (g: G, j: Job) => Bag }> = {
  cook: { label: 'Nấu ăn', pose: 'work', cost: () => ({ raw: 3, water: 1, wood: 1 }) },
  build: { label: 'Dựng đồ', pose: 'work', cost: (g, j) => recipeCost(g, j.arg!, STATIONS[j.arg!].cost!) },
  craft: { label: 'Chế đồ', pose: 'work', cost: (g, j) => recipeCost(g, j.arg!, recipe(j.arg!).cost) },
  fortify: { label: 'Gia cố cửa', pose: 'work', cost: g => doorCost(g) },
  clear: { label: 'Dọn đổ nát', pose: 'work' }, play: { label: 'Giữ mình lại', pose: 'play' }, read: { label: 'Đọc sách', pose: 'sit' },
  sleep: { label: 'Ngủ', pose: 'sleep' }, sink: { label: 'Hứng nước', pose: 'work' }, radio: { label: 'Dò sóng', pose: 'work' }, talk: { label: 'Trò chuyện', pose: 'idle' },
  bandage: { label: 'Băng bó', pose: 'work', cost: () => ({ bandage: 1 }) }, pill: { label: 'Cho uống thuốc', pose: 'work', cost: () => ({ pill: 1 }) },
  calm: { label: 'Cho thuốc an thần', pose: 'work', cost: () => ({ calm: 1 }) }, tea: { label: 'Pha trà', pose: 'work', cost: () => ({ tea: 1 }) },
  feedcap: { label: 'Cho ăn', pose: 'work', cost: () => ({ raw: 1 }) }, comfort: { label: 'Ngồi cạnh', pose: 'sit' },
}
export const jobLabel = (j: Job) => j.kind === 'build' ? `Dựng ${STATIONS[j.arg!].name.toLowerCase()}` : j.kind === 'craft' ? `Làm ${ITEMS[j.arg as ItemId].name.toLowerCase()}` : JOBS[j.kind].label

export function assign(g: G, who: CharId, kind: string, st: string, hours: number, arg?: string, partner?: CharId): boolean {
  const p = g.people[who]!, j: Job = { kind, st, arg, left: hours, total: hours, started: false, partner }
  const cost = JOBS[kind].cost?.(g, j)
  if (cost && !has(g, cost)) { say('Không đủ: ' + bagText(cost)); return false }
  cancel(g, p)
  const s = g.stations.find(s => s.id === st), q = partner && g.people[partner]
  const to: [number, number] = s ? [s.x + (s.type === 'mat' ? 0 : s.type === 'rubble' ? (s.id === 'small' ? 34 : -34) : (p.id.charCodeAt(0) % 5) * 7 - 14), s.f] : [clampX(q!.x + (p.x < q!.x ? -46 : 46)), Math.round(q!.f)]
  if (q) { cancel(g, q); q.path = []; q.f = Math.round(q.f); q.idle = hours * HOUR_DAY + 6 }
  if (!route(SHELTER[g.scenario].map, p, to, isBlocked(g))) { say('Không tới được chỗ đó.'); return false }
  if (cost) pay(g, cost)
  p.job = j
  return true
}
const clampX = (x: number) => Math.max(20, Math.min(1520, x))
export function cancel(g: G, p: Person) {
  if (!p.job) return
  const c = JOBS[p.job.kind].cost?.(g, p.job); if (c) gain(g, c, true)
  p.job = undefined; p.pose = 'idle'
}
export function walkTo(g: G, who: CharId, x: number, f: number) { const p = g.people[who]!; cancel(g, p); route(SHELTER[g.scenario].map, p, [clampX(x), f], isBlocked(g)); p.idle = 12 }

const hrs = (n: number) => `${String(n).replace('.', ',')} giờ`
export function stationActions(g: G, who: CharId, s: Station): Action[] {
  const A: Action[] = [], p = g.people[who]!
  const job = (kind: string, label: string, h: number, ok = true, sub = '', arg?: string) => A.push({ id: kind + (arg ?? ''), label, sub: [sub, hrs(h)].filter(Boolean).join(' · '), ok, time: h, run: () => { assign(g, who, kind, s.id, h, arg) } })
  switch (s.type) {
    case 'bench':
      for (const b of BUILDABLE) { const d = STATIONS[b], c = recipeCost(g, b, d.cost!); if (count(g, b) >= d.max!) continue; job('build', d.name, d.time!, has(g, c) && !!freeSlot(g), freeSlot(g) ? bagText(c) : 'hết chỗ, cần dọn đổ nát', b) }
      for (const r of RECIPES) { if (r.id === 'door' || (r.from ?? 0) > g.day) continue; const c = recipeCost(g, r.id, r.cost); job('craft', `${ITEMS[r.id].name}${r.n > 1 ? ' ×' + r.n : ''}`, r.time, has(g, c), bagText(c), r.id) }
      break
    case 'door': job('fortify', `Gia cố cửa (${g.door}/6)`, 1.5, g.door < 6 && has(g, doorCost(g)), bagText(doorCost(g))); break
    case 'stove': job('cook', `Nấu ${alive(g, 'td') ? 3 : 2} bữa nóng`, 1, has(g, { raw: 3, water: 1, wood: 1 }), bagText({ raw: 3, water: 1, wood: 1 })); break
    case 'sink': job('sink', 'Hứng nước', .5, s.data > 0, s.data > 0 ? `còn ${s.data} nước hôm nay` : 'cạn đến ngày mai'); break
    case 'mat': job('sleep', 'Ngủ một giấc', 4, p.rest < 95, 'hồi sức lực'); break
    case 'chair': job('read', 'Ngồi đọc', 1.5, true, g.items.book ? 'có sách' : 'không có sách, chỉ ngồi'); break
    case 'piano': case 'easel': case 'hoop': job('play', { piano: 'Chơi nhạc, thật khẽ', easel: 'Vẽ một bức tranh', hoop: 'Ném rổ' }[s.type], 1.5, true, s.type === 'easel' ? 'cả nhóm dễ thở hơn' : 'cả nhóm dễ thở hơn, gây tiếng ồn'); break
    case 'rubble': job('clear', 'Dọn đống đổ nát', (who === 'az' ? 3 : 4) / (g.items.crowbar ? 2 : 1) / (CHARS[who].str > 1.5 ? 1.3 : 1), true, g.items.crowbar ? 'có xà beng' : 'bằng tay không'); break
    case 'radio': job('radio', 'Dò sóng', 1, true, 'nghe xem ngoài kia có gì'); break
    case 'cot': job('feedcap', 'Cho hắn ăn', .5, g.items.raw > 0, '1 gạo'); break
  }
  return A
}
export function personActions(g: G, who: CharId, to: CharId): Action[] {
  const A: Action[] = [], q = g.people[to]!, self = who === to, h = who === 'fl' ? .5 : 1
  const add = (kind: string, label: string, t: number, ok: boolean, sub: string) => A.push({ id: kind, label, ok, sub: `${sub} · ${hrs(t)}`, time: t, run: () => { assign(g, who, kind, '', t, undefined, to) } })
  if (!self) add('talk', `Trò chuyện với ${short(to)}`, 1, true, 'hồi tinh thần, thêm gắn kết')
  if (q.wound) add('bandage', self ? 'Tự băng bó' : 'Băng bó vết thương', h, g.items.bandage > 0, '1 băng gạc')
  if (q.sick) add('pill', self ? 'Uống thuốc' : 'Cho uống thuốc', .5, g.items.pill > 0, '1 thuốc')
  if (q.id === 'cc' || q.san < 30) add('calm', self ? 'Uống thuốc an thần' : 'Cho thuốc an thần', .5, g.items.calm > 0, q.id === 'cc' ? '1 liều, giữ được 5 ngày' : '1 liều')
  if (g.items.tea) add('tea', self ? 'Pha một tách trà' : 'Pha trà cho ' + short(to), .5, true, '1 trà')
  return A
}

/** Ăn ngay tại chỗ, không tốn giờ. */
export function eat(g: G, who: CharId, k: ItemId) {
  const p = g.people[who]!
  if (!p.alive || g.items[k] < 1 || !ITEMS[k].food) return
  g.items[k]--; g.ate[who] = (g.ate[who] ?? 0) + 1
  mod(g, who, { food: ITEMS[k].food!, san: k === 'meal' ? 2 : k === 'sweet' ? 8 : k === 'raw' ? -1 : 0 }, true)
  if (k === 'raw' && chance(.08)) mod(g, who, { sick: 1 }, true)
}
/** Chia bữa tự động: người đói nhất trước, dừng ở ngưỡng cho trước. */
export function share(g: G, upTo: number) {
  let n = 0
  for (;;) {
    const p = living(g).filter(p => p.food < upTo).sort((a, b) => a.food - b.food)[0]
    const k = (['meal', 'can', 'sweet', 'raw'] as ItemId[]).find(k => g.items[k] > 0)
    if (!p || !k) break
    eat(g, p.id, k); n++
  }
  return n
}

function finish(g: G, p: Person, j: Job) {
  const s = g.stations.find(s => s.id === j.st), q = j.partner && g.people[j.partner]
  fx.length = 0
  switch (j.kind) {
    case 'cook': { const n = alive(g, 'td') ? 3 : 2; gain(g, { meal: n }); say(`${short(p.id)} nấu xong ${n} bữa nóng.`); break }
    case 'build': { const at = freeSlot(g); if (!at) { gain(g, STATIONS[j.arg!].cost!, true); break } g.stations.push({ id: j.arg! + at.x + '_' + at.f, type: j.arg!, x: at.x, f: at.f, built: true, lv: 1, data: 0 }); all(g, { san: 1 }, true); say(`${STATIONS[j.arg!].name} đã xong.`); break }
    case 'craft': { const r = recipe(j.arg!); gain(g, { [r.id]: r.n }); if (r.id === 'horn') { mod(g, 'az', { san: -6 }); human(g, -2); say('Miệng kèn sáng lên như một nụ cười.') } else say(`Làm xong ${ITEMS[r.id as ItemId].name.toLowerCase()}.`); break }
    case 'fortify': door(g, 1); say('Xong. Muốn vào thì chúng phải trả giá.'); break
    case 'clear': if (s) { g.stations = g.stations.filter(t => t !== s); const b: Bag = { wood: 4, parts: 4, cloth: 1 }; gain(g, b); say(`Dọn xong: ${bagText(b)}. Có thêm chỗ.`) } break
    case 'play': {
      const v = Math.max(.5, 3.2 - 1.6 * g.fatigueMusic) * (s?.type === 'piano' && alive(g, 'mm') ? 1.35 : 1) * (p.id === 'sa' ? 1.6 : 1)
      all(g, { san: v, bond: .7 }); g.fatigueMusic += 1.5; if (s?.type !== 'easel') g.noise += 8
      say({ piano: 'Nhỏ đến mức gần như chỉ là hơi thở.', easel: 'Trong tranh, mặt trời vẫn màu vàng.', hoop: 'Bóng chạm lưới. Không ai ghi điểm.' }[s!.type as 'piano']); break
    }
    case 'read': { const b = g.items.book > 0; mod(g, p.id, { san: b ? 9 : 4, rest: 5 }); if (b && chance(.4)) { g.items.book--; say(`${short(p.id)} đọc xong một cuốn. Trang cuối bị xé.`) } break }
    case 'sleep': break
    case 'sink': if (s) { gain(g, { water: s.data }); say(`Hứng được ${s.data} nước.`); s.data = 0 } break
    case 'radio': openEvent(g, 'radio'); break
    case 'bandage': if (q) { mod(g, q.id, { wound: p.id === 'fl' ? -2 : -1, hp: 8, bond: 4 }); say(`${short(q.id)} đã được băng lại.`) } break
    case 'pill': if (q) { mod(g, q.id, { sick: -2, hp: 6, bond: 3 }); say(`${short(q.id)} hạ sốt.`) } break
    case 'calm': if (q) { mod(g, q.id, { san: 12 }); if (q.id === 'cc') g.flags.calm = 5; say(`${short(q.id)} mềm ra, như cây đàn vừa được nới dây.`) } break
    case 'tea': if (q) { mod(g, q.id, { san: 12, rest: 6, bond: p === q ? 0 : 3 }); say('Mùi trà. Một phút rất bình thường.') } break
    case 'feedcap': g.flags.zbFed = (g.flags.zbFed ?? 0) + 1; human(g, 2); say('Hắn ăn, không nhìn ai.'); break
    case 'talk': if (q) talkEvent(g, p, q); break
  }
  if (j.kind !== 'talk' && j.kind !== 'radio') g.log.unshift(...(fx.length ? [`Ngày ${g.day}. ${jobLabel(j)}: ${fx.join(', ')}`] : [])), g.log.length = Math.min(g.log.length, 40)
}

const THOUGHTS: Record<string, string[]> = {
  hungry: ['Dạ dày lại cào.', 'Mơ thấy bánh mì.', 'Ai đang nhai gì thế?', 'Đếm lại hộp lần nữa.'], tired: ['Nhắm mắt một phút thôi.', 'Chân nặng quá.'],
  sad: ['Mình không nghe thấy gì cả.', 'Cửa sổ kia mở ra được không?', 'Đáng lẽ là mình.'], ok: ['Hôm nay thứ mấy?', 'Ngoài kia vẫn sáng đèn.', 'Đèn đỏ lại nháy.', 'Bốn phần tư. Chậm thôi.', 'Nếu về được, mình sẽ ngủ.'],
  mad: ['Suỵt. Nó sắp vang lên.', 'Tiếng gõ trong tường.', 'Có thừa một người trong phòng.'],
}
export function tickDay(g: G, dt: number) {
  if (g.phase !== 'day' || g.event) return
  const h = dt / HOUR_DAY
  g.hour += h
  for (const p of living(g)) {
    const asleep = p.pose === 'sleep'
    p.food = Math.max(0, p.food - h * 1); p.rest = Math.min(100, Math.max(0, p.rest + (asleep ? 13 : -2.1) * h))
    if (p.bubble && p.bubble.until < g.hour) p.bubble = undefined
    if (step(p, dt * (p.rest < 15 || p.wound > 1 ? 70 : 105) * CHARS[p.id].speed)) { p.pose = 'walk'; continue }
    if (p.job) {
      const j = p.job; j.started = true; p.pose = JOBS[j.kind].pose
      if (j.partner && j.partner !== p.id) { const q = g.people[j.partner]!; p.dir = q.x > p.x ? 1 : -1; q.dir = p.x > q.x ? 1 : -1; if (!q.job && !q.path.length) q.pose = 'idle' }
      j.left -= h * (p.rest < 15 ? .7 : 1)
      if (j.left <= 0) { p.job = undefined; p.pose = 'idle'; p.idle = 3; finish(g, p, j); if (g.event) return }
      continue
    }
    p.pose = p.pose === 'sit' ? 'sit' : 'idle'; p.idle -= dt
    if (p.idle <= 0) {
      p.idle = 5 + Math.random() * 12
      const m = mood(g, p)
      if (chance(.4)) p.bubble = { t: pick(THOUGHTS[m === 'mad' ? 'mad' : p.food < 35 ? 'hungry' : p.rest < 30 ? 'tired' : p.san < 40 ? 'sad' : 'ok']), until: g.hour + .7 }
      else if (chance(.55)) { p.pose = 'idle'; route(SHELTER[g.scenario].map, p, chance(.75) ? [720 + Math.random() * 400, 1] : [600 + Math.random() * 850, 0], isBlocked(g)) }
      else p.pose = 'sit'
    }
  }
  checkFalls(g)
  if (g.queue.length && !g.event) openEvent(g, g.queue.shift()!)
  if (g.hour >= DAY_END && !g.event) { for (const p of living(g)) { cancel(g, p); p.path = [] ; p.f = Math.round(p.f); p.climb = false } g.phase = 'plan' }
}
