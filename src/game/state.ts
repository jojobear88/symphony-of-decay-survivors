import { CHARS, ITEMS, ITEM_IDS, RECIPES } from './data.ts'
import { SHELTER, startStations, LOCS } from './maps.ts'
import type { Bag, CharId, G, ItemId, LocId, Person, ScenarioId } from './types.ts'

export const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v))
export const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
export const chance = (p: number) => Math.random() < p
export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

export const START: Record<ScenarioId, CharId[]> = { music: ['az', 'lp', 'fl', 'cc', 'mm', 'td', 'hk'], art: ['ch', 'sa'], blockc: ['zb', 'dh', 'qn'] }

export function newPerson(id: CharId): Person {
  const [hp, food, rest, san, bond] = CHARS[id].base
  return { id, hp, food, rest, san, bond, sick: 0, wound: 0, alive: true, talk: 0, order: 'none', x: 760 + rnd(0, 340), f: 1, dir: 1, path: [], climb: false, pose: 'idle', idle: Math.random() * 3 }
}

export function newGame(scenario: ScenarioId, late = false): G {
  const items = Object.fromEntries(ITEM_IDS.map(i => [i, 0])) as Record<ItemId, number>
  const g: G = {
    v: 1, scenario, day: 1, phase: 'day', hour: 8, people: {}, order: [], items, stations: startStations(scenario), door: 1, threat: 6, noise: 0, humanity: 50, cold: 0,
    flags: {}, seen: [], loc: {}, maxBag: 0, queue: [], log: [], report: [], fatigueMusic: 0, carry: {}, lastCause: 'starve', marks: [], ate: {},
  }
  for (const id of START[scenario]) join(g, id, false)
  Object.assign(items, { can: 3, raw: 4, water: 4, wood: 3, parts: 4, cloth: 2, bandage: 1, calm: scenario === 'music' ? 2 : 0, tea: 1, sweet: 1 })
  if (late) startLate(g)
  return g
}

/** Bắt đầu từ ngày 31, đúng tình thế mở đầu của trò chơi gốc. */
function startLate(g: G) {
  g.day = 31; g.door = 3; g.threat = 18; g.flags.late = 1
  const gone: [CharId, string, number][] = g.scenario === 'music' ? [['mm', 'Rơi xuống từ cửa sổ tầng hai', 13], ['td', 'Chết đói', 21]] : []
  for (const [id, fate, d] of gone) { const p = g.people[id]!; p.alive = false; p.fate = fate; p.fateDay = d; g.marks.push({ day: d, t: `${CHARS[id].short}: ${fate.toLowerCase()}` }) }
  if (g.scenario === 'music') g.flags.mmPushed = 1
  if (g.scenario === 'art') join(g, 'ha', false)
  for (const p of living(g)) { p.food = 60; p.san = clamp(p.san - 8); p.hp = clamp(p.hp - 5); p.talk = p.id === leadId(g) ? 0 : 1; p.bond = clamp(p.bond + 12) }
  const big = g.scenario === 'music'
  Object.assign(g.items, { can: big ? 16 : 9, raw: big ? 22 : 12, water: 10, wood: 10, parts: 12, cloth: 6, bandage: 3, pill: 2, calm: 1, tea: 1, sweet: 1, pick: 1 })
  g.stations.push({ id: 'stove640', type: 'stove', x: 860, f: 0, built: true, lv: 1, data: 0 })
  g.stations.push({ id: 'trap960', type: 'trap', x: 960, f: 0, built: true, lv: 1, data: 0 })
}

export function join(g: G, id: CharId, announce = true) {
  g.people[id] = newPerson(id)
  if (!g.order.includes(id)) g.order.push(id)
  if (announce) { g.people[id]!.x = SHELTER[g.scenario].doorX - 40; g.people[id]!.f = 0; mark(g, `${CHARS[id].short} gia nhập`) }
}
export const mark = (g: G, t: string) => { g.marks.push({ day: g.day, t }) }

export const living = (g: G): Person[] => g.order.map(i => g.people[i]!).filter(p => p.alive)
export const alive = (g: G, ...ids: CharId[]) => ids.every(i => g.people[i]?.alive)
export const leadId = (g: G): CharId => (living(g)[0]?.id ?? g.order[0])
export const lead = (g: G) => CHARS[leadId(g)].short
export const short = (id: CharId) => CHARS[id].short

// ---- Ghi lại thay đổi để hiện thành nhãn sau mỗi lựa chọn ----------------------
export const fx: string[] = []
const sign = (n: number) => (n > 0 ? '+' : '−') + Math.abs(Math.round(n))
type Mod = Partial<Pick<Person, 'hp' | 'food' | 'rest' | 'san' | 'bond' | 'sick' | 'wound'>>
const LABEL: Record<keyof Mod, string> = { hp: 'sức khỏe', food: 'no bụng', rest: 'sức lực', san: 'tinh thần', bond: 'gắn kết', sick: 'bệnh', wound: 'vết thương' }

export function mod(g: G, id: CharId, m: Mod, quiet = false) {
  const p = g.people[id]
  if (!p?.alive) return
  for (const k of Object.keys(m) as (keyof Mod)[]) {
    let v = m[k]!
    if (k === 'san' && v > 0 && g.day >= 45) v *= .8          // nửa sau: khó lấy lại sự tỉnh táo hơn
    p[k] = clamp(p[k] + v, 0, k === 'sick' || k === 'wound' ? 3 : 100)
    if (!quiet && v) fx.push(`${short(id)} ${sign(v)} ${LABEL[k]}`)
  }
}
export function all(g: G, m: Mod, quiet = false) {
  for (const p of living(g)) mod(g, p.id, m, true)
  if (!quiet) for (const k of Object.keys(m) as (keyof Mod)[]) fx.push(`Cả nhóm ${sign(m[k]!)} ${LABEL[k]}`)
}
export function gain(g: G, b: Bag, quiet = false) {
  for (const k of Object.keys(b) as ItemId[]) {
    const before = g.items[k]; g.items[k] = Math.max(0, before + b[k]!)
    const d = g.items[k] - before
    if (d && !quiet) fx.push(`${ITEMS[k].name} ${sign(d)}`)
  }
}
export const has = (g: G, b: Bag) => (Object.keys(b) as ItemId[]).every(k => g.items[k] >= b[k]!)
export const pay = (g: G, b: Bag) => { for (const k of Object.keys(b) as ItemId[]) g.items[k] -= b[k]! }
export const foodUnits = (g: G) => g.items.can + g.items.meal + g.items.raw * .5

/** Nhân tính. Điều ác làm cả nhóm tổn thương, mỗi người một mức. */
export function human(g: G, n: number) {
  g.humanity = clamp(g.humanity + n)
  fx.push(`Nhân tính ${sign(n)}`)
  if (n < -4) for (const p of living(g)) mod(g, p.id, { san: n * .35 * CHARS[p.id].heart }, true)
}
export const door = (g: G, n: number) => { g.door = clamp(g.door + n, 0, 6); fx.push(`Cửa ${sign(n)}`) }
export const threat = (g: G, n: number) => { g.threat = clamp(g.threat + n, 2, 90); fx.push(n > 0 ? 'Nguy cơ đêm nay tăng' : 'Nguy cơ đêm nay giảm') }

// ---- Trạng thái, tranh vẽ ------------------------------------------------------
export type Mood = 'normal' | 'tired' | 'starved' | 'mad' | 'serum' | 'cry'
export function mood(g: G, p: Person): Mood {
  if (g.flags.serum && ['az', 'lp', 'fl', 'cc'].includes(p.id)) return 'serum'
  if (p.san < 24) return 'mad'
  if (p.food < 20 || p.hp < 30) return 'starved'
  if (p.food < 42 || p.hp < 58 || p.san < 42 || p.rest < 25 || g.day >= 45) return 'tired'
  return 'normal'
}
const ALT: Partial<Record<CharId, (m: Mood, g: G) => string>> = { zb: (m, g) => g.flags.zb && g.flags.zb < 4 ? 'zb_captive' : m === 'starved' || m === 'mad' ? 'zb_captive' : 'zb_normal', dh: () => 'dh_normal' }
export const spriteOf = (g: G, p: Person) => ALT[p.id]?.(mood(g, p), g) ?? `${p.id}_${mood(g, p)}`

export function statusWords(g: G, p: Person): { t: string; bad: number }[] {
  const o: { t: string; bad: number }[] = []
  const lv = (v: number, w: [number, string, number][]) => { for (const [n, t, b] of w) if (v < n) { o.push({ t, bad: b }); return } }
  lv(p.food, [[12, 'Sắp chết đói', 3], [28, 'Rất đói', 2], [48, 'Đói', 1]])
  lv(p.rest, [[12, 'Kiệt sức', 3], [28, 'Rất mệt', 2], [45, 'Mệt', 1]])
  if (p.wound) o.push({ t: ['', 'Trầy xước', 'Bị thương', 'Thương nặng'][Math.ceil(p.wound)], bad: Math.ceil(p.wound) })
  if (p.sick) o.push({ t: ['', 'Hơi ốm', 'Ốm', 'Nguy kịch'][Math.ceil(p.sick)], bad: Math.ceil(p.sick) })
  lv(p.san, [[16, 'Vỡ vụn', 3], [30, 'Tuyệt vọng', 2], [46, 'Buồn', 1]])
  if (g.cold >= 2) o.push({ t: 'Lạnh cóng', bad: 2 })
  if (!o.length) o.push({ t: p.san > 70 ? 'Vững vàng' : 'Ổn', bad: 0 })
  return o
}

// ---- Chết, vỡ ------------------------------------------------------------------
export function die(g: G, id: CharId, fate: string, cause: string) {
  const p = g.people[id]
  if (!p?.alive) return
  p.alive = false; p.fate = fate; p.fateDay = g.day; p.job = undefined; p.path = []
  g.lastCause = cause; mark(g, `${short(id)}: ${fate.toLowerCase()}`)
  for (const q of living(g)) mod(g, q.id, { san: -9 * CHARS[q.id].heart }, true)
}
/** Ai không trụ được nữa thì rời khỏi câu chuyện, kèm một cảnh riêng. */
export function checkFalls(g: G) {
  for (const p of living(g)) {
    if (p.hp <= 0) { die(g, p.id, p.food < 15 ? 'Chết đói' : p.sick >= 1 ? 'Chết vì bệnh' : p.wound ? 'Chết vì vết thương' : 'Chết vì kiệt sức', 'starve'); g.queue.unshift('fall_hp_' + p.id) }
    else if (p.san <= 0) { die(g, p.id, 'Bước vào hành lang tối', 'mad'); g.queue.unshift('fall_san_' + p.id) }
  }
}

// ---- Tiếp tế của Mặt Trời Đen (ngày 1-30), ít dần --------------------------------
function delivery(g: G) {
  if (g.day > 30) return
  const f = g.flags, rate = .45 - g.day * .008
  const cut = f.camDay === g.day - 1 ? .5 : 1
  f.dl = (f.dl ?? 0) + living(g).length * 23 * rate * cut * { music: 1, art: .85, blockc: .7 }[g.scenario]
  const got: Bag = { water: g.day % 2 ? 2 : 1 }
  while (f.dl >= 36) { const c = f.dl >= 42 && f.dlt! % 3 === 0; if (c) { got.can = (got.can ?? 0) + 1; f.dl -= 42 } else { got.raw = (got.raw ?? 0) + 2; f.dl -= 36 } f.dlt = (f.dlt ?? 0) + 1 }
  if (g.day % 6 === 0) got.wood = 2
  gain(g, got, true)
  g.report.push(`Xe đẩy tiếp tế: ${bagText(got)}.${cut < 1 ? ' Chỉ có một nửa, kèm tờ giấy: "Đêm qua có người ra khỏi phòng."' : ''}`)
}
export const bagText = (b: Bag) => (Object.keys(b) as ItemId[]).filter(k => b[k]).map(k => `${ITEMS[k].name.toLowerCase()} ×${b[k]}`).join(', ') || 'trống rỗng'

// ---- Đột nhập ban đêm ------------------------------------------------------------
export const raidChance = (g: G) => g.day < 3 ? 0 : clamp(Math.round((g.threat + g.noise) * (g.day < 31 ? .7 : 1) * (g.scenario === 'art' ? .6 : 1)), 0, 92)
export function guardPower(g: G) {
  const gs = living(g).filter(p => p.order === 'guard')
  const arms = [g.items.horn && 1.6, g.items.pipe && 1.3, g.items.knife && 1, g.items.crowbar && .7].filter(Boolean) as number[]
  return gs.reduce((s, p, i) => s + .7 * CHARS[p.id].str + (arms[i] ?? 0) + (p.rest > 30 ? .2 : -.3), 0)
}
function raid(g: G) {
  const guards = living(g).filter(p => p.order === 'guard'), home = living(g).filter(p => p.order !== 'scav')
  if (!chance(raidChance(g) / 100)) { g.threat = Math.min(80, g.threat + (g.day < 31 ? 4 : 4.5) + g.day / 20 - (guards.length ? 1.5 : 0)); g.report.push('Đêm yên ắng. Không ai thử mở cửa.'); return }
  const power = (1 + g.day / 14 + Math.random() * 1.7) * (.62 + .055 * Math.min(7, living(g).length)), def = g.door * .85 + guardPower(g)
  g.threat = 8; g.flags.raids = (g.flags.raids ?? 0) + 1
  if (def >= power) {
    g.report.push(guards.length ? `Có kẻ phá cửa. ${guards.map(p => short(p.id)).join(', ')} đã đẩy chúng ra.` : 'Có kẻ phá cửa. Tấm chắn rên lên nhưng không gãy.')
    if (chance(.6)) g.door = Math.max(0, g.door - 1)
    if (guards.length && chance(.35)) { const v = pick(guards); mod(g, v.id, { wound: 1, hp: -6 }, true); g.report.push(`${short(v.id)} bị thương.`) }
    all(g, { san: -1 }, true); return
  }
  const lost: Bag = {}, gap = power - def
  for (let i = 0; i < 2 + Math.round(gap * 1.3); i++) { const c = ITEM_IDS.filter(k => g.items[k] > 0); if (!c.length) break; const k = pick(c.filter(k => ITEMS[k].cat !== 'mat').length ? c.filter(k => ITEMS[k].cat !== 'mat') : c); g.items[k]--; lost[k] = (lost[k] ?? 0) + 1 }
  g.door = Math.max(0, g.door - 2)
  g.report.push(`Bản lề bật tung. Chúng lấy đi: ${bagText(lost)}.`)
  const hurt = [...(guards.length ? guards : home)].sort(() => Math.random() - .5).slice(0, gap > 2 ? 2 : 1)
  for (const v of hurt) { const w = gap > 2.4 ? 2 : 1; mod(g, v.id, { wound: w, hp: -8 * w }, true); g.report.push(`${short(v.id)} bị thương khi cố ngăn chúng.`); if (v.hp <= 0) g.lastCause = 'door' }
  all(g, { san: -5 }, true)
}

/** Hết đêm: ngủ, canh, đói, lạnh, bệnh, đột nhập. Rồi sang ngày mới. */
export function endNight(g: G, quiet = false) {
  g.report = []
  const beds = g.stations.filter(s => s.type === 'mat').length
  let bed = 0; const crowd = living(g).length             // phòng càng đông càng khó giữ bình tĩnh
  if (!quiet) raid(g)
  const heater = g.stations.some(s => s.type === 'heater')
  if (g.day >= 45) {
    if (heater && g.items.wood > 0) { g.items.wood--; g.cold = Math.max(0, g.cold - 1.5); g.report.push('Lò sưởi cháy đến gần sáng. Hết 1 gỗ.') }
    else if (heater && g.items.book > 0) { g.items.book--; g.cold = Math.max(0, g.cold - 1); g.report.push('Đốt một cuốn sách để sưởi.') }
    else { g.cold = Math.min(3, g.cold + .7); if (g.cold >= 2) g.report.push('Trong phòng lạnh đến mức hơi thở đóng thành sương.') }
  }
  for (const p of living(g)) {
    if (p.order === 'sleep' || p.order === 'none') { const b = bed++ < beds; mod(g, p.id, { rest: b ? 74 : 52, hp: p.food > 45 && !p.sick && !p.wound ? 6 : p.food > 30 ? 2 : 0, san: b ? 1 : 0 }, true) }
    else if (p.order === 'guard') mod(g, p.id, { rest: -12, san: -1 }, true)
    else mod(g, p.id, { rest: -22, food: -3 }, true)
    mod(g, p.id, { food: -11, san: -(g.day < 31 ? 9 : 8.5) * (.55 + .07 * crowd) * (g.scenario === 'blockc' ? .85 : 1) * (p.id === 'mm' ? 1.35 : 1) }, true)
    if (p.id === 'cc' && g.scenario === 'music') { const calm = (g.flags.calm ?? 0) > 0; mod(g, 'cc', { san: calm ? 1.5 : (g.day % 7 < 3 ? 3 : -5) }, true) }
    if (p.food < 28) mod(g, p.id, { hp: -6, san: -2 }, true)
    if (p.food < 8) mod(g, p.id, { hp: -9 }, true)
    if (p.rest < 14) mod(g, p.id, { hp: -3, san: -2 }, true)
    if (p.food > 60) mod(g, p.id, { hp: 3 }, true)
    if (p.wound) { mod(g, p.id, { hp: -2.6 * p.wound }, true); if (chance(.055 * p.wound)) { mod(g, p.id, { sick: 1 }, true); g.report.push(`Vết thương của ${short(p.id)} nhiễm trùng.`) } else if (chance(p.wound <= 1 ? .4 : .2)) p.wound = Math.max(0, p.wound - 1) }
    if (p.sick) { mod(g, p.id, { hp: -3.4 * p.sick }, true); if (chance(p.food > 50 && p.rest > 50 ? .05 : .16)) mod(g, p.id, { sick: 1 }, true); else if (p.food > 50 && p.rest > 45 && chance(.35)) mod(g, p.id, { sick: -1 }, true) }
    else if (chance(.018 + g.cold * .05 + (p.food < 30 ? .05 : 0) + (p.id === 'td' ? .02 : 0))) { p.sick = 1; g.report.push(`${short(p.id)} bắt đầu sốt.`) }
    if (g.cold >= 2) mod(g, p.id, { hp: -3, san: -1 }, true)
    p.order = 'none'; p.job = undefined; p.path = []; p.climb = false; p.pose = 'idle'; p.f = Math.round(p.f)
  }
  if ((g.flags.calm ?? 0) > 0) g.flags.calm--
  for (const s of g.stations) {
    if (s.type === 'sink') s.data = g.day < 31 ? 2 : 1
    if (s.type === 'filter') gain(g, { water: 2 }, true)
    if (s.type === 'trap' && chance(.1 + .022 * crowd)) { gain(g, { raw: 2 }, true); g.report.push('Bẫy kẹp được một con chuột. Đủ cho một nồi.') }
  }
  g.fatigueMusic = Math.max(0, g.fatigueMusic - 1); g.noise = 0; g.ate = {}
  if (g.day % 5 === 0) g.door = Math.max(0, g.door - 1)
  if (g.day >= 30 && g.flags.camDay === g.day) g.report.push('Camera đã thấy có người ra ngoài. Đêm tới chúng sẽ để ý cánh cửa này.')
  g.day++; g.hour = 8; g.phase = 'report'; g.target = undefined; g.scav = undefined; g.carry = {}
  delivery(g)
  checkFalls(g)
}

export function locState(g: G, id: LocId) {
  return g.loc[id] ??= { visits: 0, boxes: Object.fromEntries(LOCS.find(l => l.id === id)!.spots.filter(s => s.loot).map(s => [s.id, jitter(s.loot!, { music: .7, art: .65, blockc: .4 }[g.scenario])])), opened: {}, dead: [], seen: {}, done: {} }
}
/** Nhóm ít người thì trường cũng ít đồ ăn hơn (k). */
const jitter = (b: Bag, k0: number): Bag => Object.fromEntries((Object.keys(b) as ItemId[]).map(k => [k, ITEMS[k].cat === 'tool' ? b[k]! : k === 'can' || k === 'raw' ? Math.floor(b[k]! * k0 + Math.random()) : Math.max(1, b[k]! + (chance(.3) ? pick([-1, 1]) : 0))]))
export const recipeCost = (g: G, id: string, cost: Bag): Bag => {
  if (!alive(g, 'hk') || id === 'pick') return cost
  return Object.fromEntries((Object.keys(cost) as ItemId[]).map(k => [k, k === 'parts' ? Math.max(1, cost[k]! - 1) : cost[k]!]))
}
export const recipe = (id: string) => RECIPES.find(r => r.id === id)!
export const bestWeapon = (b: Bag): ItemId | undefined => (['horn', 'pipe', 'knife', 'crowbar'] as ItemId[]).find(k => (b[k] ?? 0) > 0)
export const slots = (b: Bag) => (Object.keys(b) as ItemId[]).reduce((s, k) => s + Math.ceil((b[k] ?? 0) / ITEMS[k].stack), 0)
