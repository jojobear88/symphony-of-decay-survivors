// Mở mọi sự kiện, bấm mọi lựa chọn, đọc mọi kết cục, và đối chiếu tên ảnh/tiếng với public/. node tools/check.ts
import { existsSync } from 'node:fs'
import { CHARS } from '../src/game/data.ts'
import { ENDINGS } from '../src/game/endings.ts'
import { EVENTS, PLANS, SPEAKERS } from '../src/game/events/index.ts'
import { LOCS, SHELTER } from '../src/game/maps.ts'
import { join, newGame, spriteOf } from '../src/game/state.ts'
import type { CharId, G, Line, ScenarioId } from '../src/game/types.ts'

const bad = new Set<string>(), pub = new URL('../public/', import.meta.url), file = (p: string, by: string) => { if (!existsSync(new URL(p, pub))) bad.add(`thiếu ${p} (${by})`) }
const lines = (ls: Line[], by: string) => { for (const l of ls) { const t = typeof l === 'string' ? l : l[1]; if (!t || /undefined|NaN|\[object/.test(t)) bad.add(`${by}: "${t}"`); if (typeof l !== 'string' && !(l[0] in CHARS) && !SPEAKERS[l[0]]) bad.add(`${by}: người nói lạ ${l[0]}`) } }
const mk = (s: ScenarioId, dead: CharId[] = []): G => { const g = newGame(s); g.day = 40; for (const k of Object.keys(g.items)) g.items[k as 'can'] = 9; if (s === 'music') join(g, 'zb', false); if (s === 'art') join(g, 'ha', false); for (const d of dead) if (g.people[d]) g.people[d]!.alive = false; g.talker = g.order.find(i => g.people[i]!.alive); return g }
const own: Record<string, ScenarioId> = {}; for (const s of ['music', 'art', 'blockc'] as const) for (const p of PLANS[s]) own[p.id] = s
let n = 0
for (const e of Object.values(EVENTS)) for (const s of own[e.id] ? [own[e.id]] : (['music', 'art', 'blockc'] as const)) {
  if (e.bg) file(`bg/${e.bg}.webp`, e.id); if (e.cg) file(`cg/${e.cg}.webp`, e.id); if (e.sfx) file(`audio/${e.sfx}.mp3`, e.id); if (e.bgm) file(`audio/${e.bgm}.mp3`, e.id)
  for (let r = 0; r < 4; r++) try { const g = mk(s); lines(e.lines(g), e.id); const c = e.choices?.(g) ?? []; for (let i = 0; i < c.length; i++) { const h = mk(s); e.lines(h); const o = e.choices!(h)[i]; lines(o.do(h) ?? [], `${e.id}#${i}`); if (h.ending && !ENDINGS.some(x => x.id === h.ending)) bad.add(`${e.id}: kết cục lạ ${h.ending}`); n++ } e.done?.(g) } catch (x) { bad.add(`${e.id} [${s}]: ${(x as Error).message}`) }
}
for (const e of ENDINGS) for (const s of e.s === 'all' ? (['music', 'art', 'blockc'] as const) : [e.s]) try { for (const p of e.pages(mk(s))) { lines(p.lines, e.id); if (p.bg) file(`bg/${p.bg}.webp`, e.id); if (p.cg) file(`cg/${p.cg}.webp`, e.id); if (p.bgm) file(`audio/${p.bgm}.mp3`, e.id) } } catch (x) { bad.add(`kết cục ${e.id}: ${(x as Error).message}`) }
for (const l of LOCS) { for (const r of l.map.rooms) for (const k of ['d', 'l']) file(`bg/${r.bg}_${k}.webp`, l.id); for (const q of l.npcs) { file(`doll/${q.sprite}.webp`, l.id); if (q.talk && !EVENTS[q.talk]) bad.add(`${l.id}: thiếu ${q.talk}`) } for (const q of l.spots) if (q.ev && !EVENTS[q.ev]) bad.add(`${l.id}: thiếu ${q.ev}`) }
for (const s of ['music', 'art', 'blockc'] as const) for (const r of SHELTER[s].map.rooms) file(`bg/${r.day}.webp`, s)
for (const s of Object.values(SPEAKERS)) if (s.sprite) file(`who/${s.sprite}.webp`, s.name)
for (const s of ['music', 'art', 'blockc'] as const) for (const [san, food] of [[80, 80], [80, 35], [80, 10], [10, 80]]) { const g = mk(s); for (const id of g.order) { const p = g.people[id]!; p.san = san; p.food = food; for (const d of ['who', 'doll']) file(`${d}/${spriteOf(g, p)}.webp`, id) } }
console.log(`${Object.keys(EVENTS).length} sự kiện, ${n} lựa chọn, ${ENDINGS.length} kết cục.`, bad.size ? [...bad] : 'Không có lỗi.')
if (bad.size) process.exitCode = 1
