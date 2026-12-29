import { CHARS, HOUR_NIGHT, ITEMS } from './data.ts'
import { LOC } from './maps.ts'
import { bestWeapon, chance, clamp, die, gain, human, living, locState, mod, pick, rnd, slots, fx } from './state.ts'
import { openEvent } from './events/index.ts'
import { clear, roomAt, route, step, type Mover } from './world.ts'
import type { Bag, CharId, DoorDef, G, ItemId, LocDef, LocState, NpcDef, Person, SpotDef } from './types.ts'

export interface Npc extends Mover { d: NpcDef; hp: number; state: 'patrol' | 'look' | 'chase' | 'search' | 'dead' | 'still'; alert: number; wait: number; hit: number; angry: boolean; goal: number; flash: number }
export interface Act { kind: 'search' | 'pick' | 'pry' | 'force' | 'dig'; left: number; total: number; spot?: SpotDef; door?: DoorDef }
export type Goal = { kind: 'spot'; spot: SpotDef } | { kind: 'door'; door: DoorDef; how: Act['kind'] } | { kind: 'npc'; npc: Npc; how: 'talk' | 'attack' } | null
export interface Ripple { x: number; f: number; r: number; t: number; red: boolean }
const DIG = 13, WALK = 92, RUN = 190

export class Night {
  g: G; loc: LocDef; st: LocState; who: Person; me: Mover; npcs: Npc[] = []
  hour = 22; run = false; hidden = false; act: Act | null = null; goal: Goal = null; open: SpotDef | null = null
  ripples: Ripple[] = []; over: '' | 'home' | 'late' | 'dead' | 'caught' = ''; note = ''; noteT = 0; hurt = 0; swing = 0; t = 0
  camHeat = 0; camCool = 0; siren = 0; alarms = 0; talked = new Set<string>(); private camTip = false; stepT = 0; bodies: SpotDef[] = []

  constructor(g: G) {
    this.g = g; this.loc = LOC[g.target!]; this.st = locState(g, g.target!); this.who = g.people[g.scav!]!
    this.me = { x: this.loc.entry[0], f: this.loc.entry[1], dir: 1, path: [], climb: false }
    this.st.visits++
    if (this.st.visits > 1) {                              // nơi đã lục vẫn còn sót vài thứ, đủ để không bao giờ bế tắc
      const bs = this.loc.spots.filter(s => s.kind === 'box' && !s.owner && this.st.seen[s.id] && !Object.keys(this.st.boxes[s.id] ?? {}).length).sort(() => Math.random() - .5)
      for (const s of bs.slice(0, g.day > 24 ? 4 : 3)) { this.st.boxes[s.id] = chance(Math.min(.8, .05 + .012 * living(g).length ** 2 + (g.day > 24 ? g.scenario === 'art' ? .38 : .3 : 0))) ? pick<Bag>([{ raw: 2 }, { raw: 3 }, { can: 1 }, { sweet: 1 }]) : pick<Bag>([{ wood: rnd(1, 3) }, { wood: 2 }, { parts: rnd(1, 3) }, { cloth: 2 }, { water: 1 }]); delete this.st.seen[s.id] }
    }
    for (const d of this.loc.npcs) {
      if (this.st.dead.includes(d.id) || (d.from ?? 0) > g.day || (d.to ?? 99) < g.day || (d.not && g.flags[d.not]) || (d.flag && !g.flags[d.flag])) continue
      const pal = d.kind === 'hostile' && (g.scenario === 'blockc' || g.scav === 'zb')
      // bắt đầu tuần tra từ đầu xa lối vào, để người chơi có vài giây quan sát
      const far = d.patrol && (Math.abs(d.patrol[0] - this.me.x) > Math.abs(d.patrol[1] - this.me.x) ? d.patrol[0] : d.patrol[1])
      this.npcs.push({ d: pal ? { ...d, kind: 'friend' } : d, x: far ?? d.x, f: d.f, dir: chance(.5) ? 1 : -1, path: [], climb: false, hp: d.hp ?? 60, state: d.patrol ? 'patrol' : 'still', alert: 0, wait: rnd(0, 2), hit: 0, angry: false, goal: d.x, flash: 0 })
    }
    this.say(this.loc.blurb, 6)
    for (const id of this.st.dead) { const d = this.loc.npcs.find(n => n.id === id); if (d) this.bodies.push(this.body(d, d.x, d.f)) }
  }
  say(t: string, s = 3) { this.note = t; this.noteT = s }
  get def() { return CHARS[this.who.id] }
  get kid() { return this.who.id === 'ch' || this.who.id === 'sa' }
  body(d: NpcDef, x: number, f: number): SpotDef { return { id: 'body_' + d.id, kind: 'box', x, f, name: 'Thi thể', loot: {} } }

  // ---- Cửa ----
  doorState(d: DoorDef): 'open' | 'closed' | 'locked' | 'rubble' {
    if (d.kind === 'open' || ((d.kind === 'locked' || d.kind === 'rubble') && this.st.opened[d.id])) return 'open'
    if (d.kind === 'locked' || d.kind === 'rubble') return d.kind
    const near = [this.me, ...this.npcs.filter(n => n.state !== 'dead')].some(a => Math.abs(a.x - d.x) < 34 && Math.abs(a.f - d.f) < .2)
    return near ? 'open' : 'closed'
  }
  blocked = (id: string) => { const d = this.loc.map.doors.find(d => d.id === id)!, s = this.doorState(d); return s === 'locked' || (s === 'rubble' && !this.kid) }
  opaque = (id: string) => this.doorState(this.loc.map.doors.find(d => d.id === id)!) !== 'open'
  los(f: number, a: number, b: number) { return clear(this.loc.map, f, a, b, this.opaque) }
  /** Phòng đang nhìn thấy: phòng mình đứng và phòng kề bên không bị cửa che. */
  visible(): Set<string> {
    const m = this.loc.map, o = new Set<string>(), f = Math.round(this.me.f), r = roomAt(m, this.me.x, f)
    if (!r) return o
    o.add(r.id)
    for (const q of m.rooms) if (q.f === f && (q.x + q.w === r.x || q.x === r.x + r.w)) { const bx = q.x < r.x ? r.x : q.x; if (this.los(f, bx - 2, bx + 2)) o.add(q.id) }
    if (this.me.climb) for (const q of m.rooms) if ((q.f === Math.floor(this.me.f) || q.f === Math.ceil(this.me.f)) && this.me.x >= q.x && this.me.x < q.x + q.w) o.add(q.id)
    return o
  }
  spots(): SpotDef[] { return [...this.loc.spots.filter(s => (s.from ?? 0) <= this.g.day && !(s.kind === 'event' && this.st.done[s.id])), ...this.bodies, { id: 'exit', kind: 'exit', x: this.loc.entry[0], f: this.loc.entry[1], name: 'Về nơi trú ẩn' }] }
  boxOf(s: SpotDef): Bag { return this.st.boxes[s.id] ??= {} }

  // ---- Lệnh của người chơi ----
  private free() { if (this.act) this.act = null; if (this.open) this.open = null; this.hidden = false }
  moveTo(x: number, f: number, run: boolean) {
    if (this.over) return
    this.free(); this.goal = null; this.run = run
    const r = roomAt(this.loc.map, x, f); if (!r) return
    if (!route(this.loc.map, this.me, [clamp(x, 16, this.loc.map.w - 16), f], this.blocked)) this.say('Lối đó bị chặn.')
  }
  use(s: SpotDef, run = false) {
    this.free(); this.run = run; this.goal = { kind: 'spot', spot: s }
    if (!route(this.loc.map, this.me, [s.x, s.f], this.blocked)) { this.goal = null; this.say('Lối đó bị chặn.') }
  }
  useDoor(d: DoorDef, how: Act['kind']) {
    this.free(); this.run = false; this.goal = { kind: 'door', door: d, how }
    if (!route(this.loc.map, this.me, [d.x + (this.me.x < d.x ? -22 : 22), d.f], this.blocked) && !route(this.loc.map, this.me, [d.x + (this.me.x < d.x ? 22 : -22), d.f], this.blocked)) { this.goal = null; this.say('Lối đó bị chặn.') }
  }
  useNpc(n: Npc, how: 'talk' | 'attack') { this.free(); this.run = how === 'attack' && n.alert > .6; this.goal = { kind: 'npc', npc: n, how } }
  doorActions(d: DoorDef): { how: Act['kind']; label: string; ok: boolean; sub: string }[] {
    const s = this.doorState(d), c = this.g.carry
    if (s === 'locked') return [
      { how: 'pick', label: 'Phá khóa', ok: !!c.pick, sub: 'êm, mất 1 bộ phá khóa' }, { how: 'pry', label: 'Cạy bằng xà beng', ok: !!c.crowbar, sub: 'nhanh, ồn' },
      ...(this.def.str >= 1.6 ? [{ how: 'force' as const, label: 'Tông cửa', ok: true, sub: 'rất ồn' }] : [])]
    if (s === 'rubble') return [{ how: 'dig', label: 'Dọn lối đi', ok: true, sub: c.crowbar ? 'có xà beng, nhanh gấp đôi' : 'lâu và hơi ồn' }]
    return []
  }

  noise(x: number, f: number, r: number) {
    this.ripples.push({ x, f, r, t: 0, red: false })
    for (const n of this.npcs) {
      if (!this.hostile(n) || n.state === 'dead' || n.state === 'chase') continue
      if (Math.abs(n.x - x) + Math.abs(n.f - f) * 220 < r) { n.state = 'search'; n.goal = x; n.wait = 4; n.alert = Math.max(n.alert, .35); route(this.loc.map, n, [x, Math.round(f)], this.npcBlocked) }
    }
  }
  npcBlocked = (id: string) => { const s = this.doorState(this.loc.map.doors.find(d => d.id === id)!); return s === 'locked' || s === 'rubble' }
  hostile(n: Npc) { return n.angry || n.d.kind === 'guard' || n.d.kind === 'hostile' }

  /** Chuyển đồ giữa thùng và túi. */
  take(k: ItemId, n = 1) {
    if (!this.open) return
    const b = this.boxOf(this.open), c = this.g.carry
    for (; n > 0 && (b[k] ?? 0) > 0; n--) {
      const t = { ...c, [k]: (c[k] ?? 0) + 1 }
      if (slots(t) > this.def.bag) { this.say('Túi đã đầy.'); return }
      this.steal(this.open); c[k] = t[k]; b[k]!--; if (!b[k]) delete b[k]
    }
  }
  put(k: ItemId, n = 1) { if (!this.open) return; const b = this.boxOf(this.open), c = this.g.carry; for (; n > 0 && (c[k] ?? 0) > 0; n--) { b[k] = (b[k] ?? 0) + 1; c[k]!--; if (!c[k]) delete c[k] } }
  takeAll() { if (this.open) for (const k of Object.keys(this.boxOf(this.open)) as ItemId[]) this.take(k, 99) }
  private steal(s: SpotDef) {
    if (!s.owner || this.st.done['stole_' + s.owner]) return
    const n = this.npcs.find(n => n.d.id === s.owner && n.state !== 'dead')
    if (!n || n.d.kind === 'guard' || n.d.kind === 'hostile' || n.d.kind === 'friend') return
    this.st.done['stole_' + s.owner] = true; this.g.flags['stole_' + this.loc.id] = 1
    fx.length = 0; human(this.g, -7); mod(this.g, this.who.id, { san: -4 * this.def.heart }, true)
    const seen = Math.abs(n.f - this.me.f) < .3 && this.los(n.f, n.x, this.me.x)
    if (seen && (n.d.str ?? 0) >= 1) { for (const m of this.npcs) if (m.d.kind === 'neutral' && (m.d.str ?? 0) >= 1) { m.angry = true; m.state = 'chase'; m.alert = 1 } this.say(`${n.d.name}: "Bỏ xuống!"`) }
    else this.say(seen ? `${n.d.name} nhìn. Không nói gì. Chỉ nhìn.` : 'Thứ này của ai đó. Bạn biết là của ai.', 4)
  }

  sees(n: Npc) {
    if (this.hidden || Math.abs(n.f - this.me.f) > .3) return false
    const dx = this.me.x - n.x, ad = Math.abs(dx), range = (n.d.kind === 'guard' ? 330 : 240) * (this.kid ? .68 : 1)
    if (ad > range || (Math.sign(dx) !== n.dir && ad > 46)) return false
    return this.los(Math.round(n.f), n.x, this.me.x)
  }

  tick(dt: number) {
    if (this.over || this.g.event) return
    if (this.open) dt *= .4
    this.t += dt; this.hour += dt / HOUR_NIGHT; this.noteT -= dt; this.hurt = Math.max(0, this.hurt - dt * 2); this.swing -= dt
    for (const r of this.ripples) r.t += dt
    this.ripples = this.ripples.filter(r => r.t < 1)
    this.tickMe(dt); if (this.over || this.g.event) return
    this.tickCams(dt)
    for (const n of this.npcs) this.tickNpc(n, dt)
    if (this.hour >= 29 && !this.over) this.finish('late')
  }

  private tickMe(dt: number) {
    const m = this.me, p = this.who, slow = (p.rest < 18 ? .8 : 1) * (p.wound >= 2 ? .75 : 1)
    if (this.goal?.kind === 'npc') {                       // bám theo mục tiêu đang di chuyển
      const n = this.goal.npc
      if (n.state === 'dead') { this.goal = null; m.path = [] }
      else if (Math.abs(n.x - m.x) < 40 && Math.abs(n.f - m.f) < .2) { m.path = []; m.dir = n.x > m.x ? 1 : -1; this.meet(n, this.goal.how); }
      else if (!m.climb && !route(this.loc.map, m, [n.x, Math.round(n.f)], this.blocked)) { this.goal = null; this.say('Không tới được.') }
    }
    const moving = step(m, dt * (this.run ? RUN : WALK) * this.def.speed * slow)
    if (moving) {
      this.stepT -= dt
      if (this.stepT <= 0) { this.stepT = this.run ? .34 : .62; const q = this.def.quiet; if (this.run) this.noise(m.x, m.f, 260 * q + 40); else this.noise(m.x, m.f, 62 * q) }
      return
    }
    if (this.goal && !this.act && this.goal.kind !== 'npc') { const g = this.goal; this.goal = null; if (g.kind === 'spot') this.reach(g.spot); else this.start(g.door, g.how) }
    if (this.act) {
      const a = this.act; a.left -= dt
      if (a.kind === 'pry' || a.kind === 'force' || a.kind === 'dig') { this.stepT -= dt; if (this.stepT <= 0) { this.stepT = .8; this.noise(m.x, m.f, a.kind === 'force' ? 520 : a.kind === 'pry' ? 380 : 190) } }
      if (a.left <= 0) {
        this.act = null
        if (a.spot) { this.st.seen[a.spot.id] = true; this.open = a.spot }
        if (a.door) { this.st.opened[a.door.id] = true; if (a.kind === 'pick') { const c = this.g.carry; c.pick!--; if (!c.pick) delete c.pick } this.say(a.kind === 'dig' ? 'Đủ rộng để lách qua.' : 'Cửa mở.') }
      }
    }
  }
  private reach(s: SpotDef) {
    if (s.kind === 'exit') return this.finish('home')
    if (s.kind === 'hide') { if (this.npcs.some(n => n.state === 'chase' && this.sees(n))) return this.say('Chúng đang nhìn thấy bạn.'); this.hidden = true; return }
    if (s.kind === 'event') { this.st.done[s.id] = true; openEvent(this.g, s.ev!, this.who.id); return }
    if (s.kind === 'box') {
      if (this.st.seen[s.id]) { this.open = s; return }
      const total = 3 / (this.who.id === 'fl' || this.who.id === 'qn' ? 1.6 : 1); this.act = { kind: 'search', left: total, total, spot: s }
    }
  }
  private start(d: DoorDef, how: Act['kind']) {
    const base = { pick: 4.5, pry: 3, force: 3.5, dig: DIG, search: 3 }[how] / (this.who.id === 'az' && how !== 'force' ? 1.6 : 1) / (how === 'dig' && this.g.carry.crowbar ? 2 : 1)
    this.me.dir = d.x > this.me.x ? 1 : -1; this.act = { kind: how, left: base, total: base, door: d }
  }
  private meet(n: Npc, how: 'talk' | 'attack') {
    if (how === 'talk') { this.goal = null; if (n.angry || !n.d.talk) return this.say(n.d.kind === 'friend' ? '"Đi đi. Tao không thấy gì."' : 'Không còn gì để nói.'); if (this.talked.has(n.d.id) && n.d.talk !== 'n_trade') return this.say(`${n.d.name.split(',')[0]} đã nói hết những gì muốn nói đêm nay.`); this.talked.add(n.d.id); openEvent(this.g, n.d.talk, this.who.id); return }
    if (this.swing > 0) return
    this.swing = .75; n.flash = .2
    const w = bestWeapon(this.g.carry), base = w ? ITEMS[w].dmg! : 11, back = n.alert < .5 && (n.dir === this.me.dir || n.d.kind === 'neutral')
    n.hp -= (base * (.6 + .4 * this.def.str) + rnd(-2, 4)) * (back ? 3 : 1) * (this.who.rest < 15 ? .7 : 1)
    this.noise(this.me.x, this.me.f, back && w === 'knife' ? 70 : 330)
    if (n.d.kind === 'neutral' && !n.angry) { for (const m of this.npcs) if (m.d.kind === 'neutral' && m.state !== 'dead') { m.angry = (m.d.str ?? 0) >= 1; if (m.angry) { m.state = 'chase'; m.alert = 1 } } }
    else { n.state = 'chase'; n.alert = 1 }
    if (n.hp <= 0) this.kill(n)
  }
  private kill(n: Npc) {
    n.state = 'dead'; n.path = []; this.goal = null; this.st.dead.push(n.d.id); fx.length = 0
    const soulKill = n.d.kind === 'neutral' && !['cuong', 'linh'].includes(n.d.id)
    human(this.g, n.d.kind === 'guard' ? -2 : soulKill ? -16 : -6)
    mod(this.g, this.who.id, { san: (n.d.kind === 'guard' ? -4 : soulKill ? -16 : -8) * this.def.heart }, true)
    this.g.flags.kills = (this.g.flags.kills ?? 0) + 1; this.g.flags['dead_' + n.d.id] = 1
    if (n.d.id === 'kid1' || n.d.id === 'kid2') { this.g.flags.kids = 1; this.g.flags.kidsDead = 1 }
    const b = this.body(n.d, n.x, n.f); this.bodies.push(b)
    this.st.boxes[b.id] = n.d.kind === 'guard' ? { can: 1, bandage: 1, parts: 2 } : n.d.kind === 'hostile' ? (chance(.5) ? { can: 1, parts: 1 } : { raw: 1, sweet: 1 }) : { sweet: 1 }
    this.g.threat = clamp(this.g.threat + (n.d.kind === 'guard' ? 9 : 5), 0, 85)
    this.say(n.d.kind === 'guard' ? 'Dưới mặt nạ là một gương mặt bình thường.' : soulKill ? 'Không ai đuổi theo bạn. Không cần nữa.' : 'Xong rất nhanh. Tay bạn vẫn còn run.', 5)
  }

  /** Đèn đỏ tắt bảy giây mỗi khi camera quay về giữa. */
  camOn(s: SpotDef) { return (this.t + s.x * .013) % 16 < 9 }
  camNext(s: SpotDef) { const c = (this.t + s.x * .013) % 16; return c < 9 ? 9 - c : 16 - c }
  private tickCams(dt: number) {
    this.camCool -= dt
    if (this.siren > 0 && (this.siren -= dt) <= 0) this.patrolIn()
    if (!this.camTip && this.g.day < 12 && this.loc.spots.some(s => s.kind === 'camera' && s.f === Math.round(this.me.f) && Math.abs(s.x - this.me.x) < 230)) { this.camTip = true; this.say('Phía trước có camera. Đợi đèn đỏ tắt rồi hãy qua.', 5) }
    let hot = false
    if (!this.hidden && !this.me.climb) for (const s of this.loc.spots) if (s.kind === 'camera' && s.f === Math.round(this.me.f) && Math.abs(s.x - this.me.x) < 105 && this.camOn(s)) hot = true
    this.camHeat = clamp(this.camHeat + (hot ? dt * (this.kid ? .7 : 1) : -dt), 0, 1.3)
    if (this.camHeat >= 1.2 && this.camCool <= 0) {
      this.camHeat = 0; this.camCool = 12; this.alarms++; this.hurt = Math.max(this.hurt, .85); this.g.flags.camDay = this.g.day; this.g.threat = clamp(this.g.threat + 12, 0, 85)
      this.ripples.push({ x: this.me.x, f: this.me.f, r: 420, t: 0, red: true })
      const near = this.npcs.some(n => n.d.kind === 'guard' && n.state !== 'dead'); if (!near) this.siren = 5
      this.say(near ? 'Camera đã thấy bạn. Loa rít lên. Lính gác đang tới.' : 'Camera đã thấy bạn. Loa rít lên. Có tiếng giày ngoài hành lang. Nấp đi.', 6)
      this.noise(this.me.x, this.me.f, 900)
    }
  }

  /** Sau khi loa kêu, một kẻ đeo mặt nạ vào từ lối cửa và đi tới chỗ camera thấy bạn. */
  private patrolIn() {
    const [x, f] = this.loc.entry
    this.npcs.push({ d: { id: 'gx' + this.alarms, kind: 'guard', sprite: 'npc_guard', name: 'Kẻ đeo mặt nạ', x: 20, f, hp: 110, str: 1.5, patrol: [60, Math.min(700, this.loc.map.w - 60)] }, x: Math.min(x, 20), f, dir: 1, path: [], climb: false, hp: 110, state: 'search', alert: .3, wait: 5, hit: 0, angry: false, goal: this.me.x, flash: 0 })
    this.noise(this.me.x, this.me.f, 5000)
  }

  private tickNpc(n: Npc, dt: number) {
    if (n.state === 'dead') return
    n.flash = Math.max(0, n.flash - dt); n.hit -= dt
    const map = this.loc.map
    if (!this.hostile(n)) { if (n.d.patrol) this.patrol(n, dt); return }
    const sees = this.sees(n), ad = Math.abs(n.x - this.me.x)
    if (sees) n.alert = Math.min(1, n.alert + dt * (n.state === 'chase' ? 3 : 1.5 - ad / 330) * (this.run ? 1.6 : 1))
    else n.alert = Math.max(0, n.alert - dt * (n.state === 'chase' ? .28 : .3))
    if (n.alert >= 1 && n.state !== 'chase') { n.state = 'chase'; this.ripples.push({ x: n.x, f: n.f, r: 120, t: 0, red: true }) }
    if (n.state === 'chase') {
      if (n.alert <= 0 || this.hidden && !sees && n.alert < .55) { n.state = 'search'; n.wait = 4; n.goal = this.me.x + rnd(-120, 120); return }
      if (ad < 36 && Math.abs(n.f - this.me.f) < .2) {
        n.path = []; n.dir = this.me.x > n.x ? 1 : -1
        if (n.hit <= 0) {
          n.hit = 1.05; this.hurt = 1; const dmg = (n.d.kind === 'guard' ? 11 : 9) * (n.d.str ?? 1) + rnd(-2, 3)
          this.who.hp = Math.max(0, this.who.hp - dmg); if (chance(.3)) this.who.wound = Math.min(3, this.who.wound + 1)
          this.act = null; this.open = null; this.hidden = false
          if (n.d.kind === 'guard' && this.who.hp <= 18) return this.finish('caught')
          if (this.who.hp <= 0) return this.finish('dead')
        }
        return
      }
      if (!n.climb) route(map, n, [this.me.x, Math.round(this.me.f)], this.npcBlocked)
      step(n, dt * (n.d.kind === 'guard' ? 146 : 156)); return
    }
    if (n.state === 'search') {
      if (step(n, dt * 88)) return
      n.wait -= dt; if (Math.floor(n.wait * 1.2) % 2) n.dir = 1; else n.dir = -1
      if (n.wait <= 0) { n.state = 'patrol'; n.alert = 0 }
      return
    }
    if (n.alert > .25 && sees) { n.dir = this.me.x > n.x ? 1 : -1; return }          // dừng lại nhìn
    this.patrol(n, dt)
  }
  private patrol(n: Npc, dt: number) {
    if (step(n, dt * 52)) return
    n.wait -= dt
    if (n.wait > 0) return
    n.wait = rnd(2, 5)
    if (!n.d.patrol) { n.dir = n.dir === 1 ? -1 : 1; return }
    const [a, b] = n.d.patrol
    route(this.loc.map, n, [Math.abs(n.x - a) < Math.abs(n.x - b) ? b : a, n.d.f], this.npcBlocked)
  }

  finish(how: 'home' | 'late' | 'dead' | 'caught') {
    if (this.over) return
    this.over = how; this.open = null; this.act = null
    const g = this.g, id = this.who.id, name = CHARS[id].short
    if (how === 'dead') { die(g, id, `Không trở về từ ${this.loc.name.toLowerCase()}`, 'lost'); g.carry = {}; g.queue.push('lost_' + id); return }
    if (how === 'caught') {
      g.carry = {}; g.flags.caught = (g.flags.caught ?? 0) + 1; this.who.hp = Math.max(this.who.hp, 14); mod(g, id, { wound: 1, san: -10 }, true)
      this.say(`Chúng không giết ${name}. Chúng chỉ ghi chép.`); return
    }
    if (how === 'late') { for (const k of Object.keys(g.carry) as ItemId[]) if (ITEMS[k].cat !== 'tool') g.carry[k] = Math.floor(g.carry[k]! / 2); mod(g, id, { hp: -10, rest: -15, san: -4 }, true) }
    gain(g, g.carry, true)
  }
}
/** Lời kể lại chuyến đi, cho bản tin buổi sáng. */
export function tripReport(over: Night['over'], who: CharId, loc: string, b: string): string {
  const n = CHARS[who].short
  return over === 'home' ? `${n} trở về từ ${loc.toLowerCase()}: ${b}.` : over === 'late' ? `${n} về lúc trời đã sáng, đánh rơi một nửa dọc đường. Còn lại: ${b}.`
    : over === 'caught' ? `${n} bị kéo lê về trước cửa phòng lúc rạng sáng. Túi rỗng, và một con số viết bằng mực đỏ trên mu bàn tay.` : `${n} không trở về.`
}
