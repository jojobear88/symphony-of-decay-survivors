// Bot tự chơi để tìm lỗi và đo độ khó. node tools/sim.ts [số ván] [music|art|blockc] [late]
import { CHARS, ITEMS } from '../src/game/data.ts'
import { LOC, locsFor } from '../src/game/maps.ts'
import { assign, count, freeSlot, share, stationActions, tickDay } from '../src/game/day.ts'
import { afterNight, confirmPlan, dismiss, startDay } from '../src/game/flow.ts'
import { Night } from '../src/game/night.ts'
import { bagText, foodUnits, living, locState, newGame, slots } from '../src/game/state.ts'
import { choose, lockedNight } from '../src/game/events/index.ts'
import type { G, ItemId, LocId, ScenarioId } from '../src/game/types.ts'

const N = +(process.argv[2] ?? 40), S = (process.argv[3] ?? 'music') as ScenarioId, late = process.argv[4] === 'late', V = process.env.V
function events(g: G, n?: Night) { let k = 0
  while (g.event && k++ < 60) { const c = g.event.choices; if (c.length && g.event.stage === 'intro') choose(g, c[Math.floor(Math.random() * c.length)].i); if (g.event) dismiss(g, n) }
  if (k >= 60) throw new Error('kẹt sự kiện ' + g.event?.id) }
function day(g: G) {
  const has = (t: string) => count(g, t) > 0
  let plan = 0
  for (let t = 0; g.phase === 'day' && t < 900; t++) {
    tickDay(g, .25); events(g); if (g.phase !== 'day') break
    if (t % 8) continue
    const st = (t: string) => g.stations.find(s => s.type === t), idle = living(g).filter(p => !p.job && p.rest > 22)
    const doing = (k: string, a?: string) => living(g).some(p => p.job?.kind === k && (!a || p.job.arg === a))
    const go = (type: string, id: string) => { const s = st(type), p = idle.shift(); if (!s || !p) return; const a = stationActions(g, p.id, s).find(a => a.id === id); if (a?.ok) a.run(); else idle.unshift(p) }
    for (const p of living(g)) { const h = idle[0]; if (h && p.wound && g.items.bandage) assign(g, h.id, 'bandage', '', 1, undefined, p.id); else if (h && p.sick && g.items.pill) assign(g, h.id, 'pill', '', .5, undefined, p.id) }
    if (idle.length && !doing('sink')) go('sink', 'sink')
    if (idle.length && has('stove') && !doing('cook')) go('stove', 'cook')
    for (const b of ['stove', 'filter', 'trap', 'mat', 'heater']) if (idle.length && !doing('build') && freeSlot(g) && (b !== 'heater' || g.day > 38) && (b !== 'mat' || count(g, 'mat') < Math.min(4, living(g).length - 2))) go('bench', 'build' + b)
    if (g.door < 2 + g.day / 20 && idle.length && !doing('fortify')) go('door', 'fortify')
    if (idle.length && g.items.bandage < 2 && !doing('craft')) go('bench', 'craftbandage')
    if (idle.length && g.items.pick < 1 && !doing('craft')) go('bench', 'craftpick')
    if (idle.length && g.items.parts > 7 && !g.items.pipe && !doing('craft')) go('bench', 'craftpipe')
    if (idle.length && !doing('clear') && st('rubble')) go('rubble', 'clear')
    if (idle.length && g.fatigueMusic < 1 && !doing('play') && plan++ < 3) go(S === 'music' ? 'piano' : S === 'art' ? 'easel' : 'hoop', 'play')
    const cc = g.people.cc; if (cc?.alive && !(g.flags.calm > 0) && g.items.calm && idle.length) assign(g, idle.shift()!.id, 'calm', '', .5, undefined, 'cc')
    const low = living(g).sort((a, b) => a.san - b.san)[0]; const h = idle.find(p => p.id !== low?.id && p.rest > 40); if (h && low && !low.job) assign(g, h.id, 'talk', '', 1, undefined, low.id)
    if (t % 80 === 40) share(g, foodUnits(g) > living(g).length * 1.5 ? 52 : 38)
  }
}
export function nightBot(g: G) {
  const n = new Night(g); let k = 0
  while (!n.over && k++ < 6000) {
    n.tick(.1); events(g, n); if (n.over) break
    if (n.open) { for (const it of (Object.keys(n.boxOf(n.open)) as ItemId[]).sort((a, b) => ITEMS[b].value - ITEMS[a].value)) n.take(it, 99); n.open = null }
    if (!n.npcs.some(x => x.state === 'chase') && !n.act && n.loc.spots.some(s => { const d = Math.abs(s.x - n.me.x); return s.kind === 'camera' && s.f === Math.round(n.me.f) && d > 105 && d < 135 && (n.camOn(s) || n.camNext(s) < 3) })) { n.me.path = []; n.goal = null; n.hidden = false; continue }
    const eye = n.npcs.find(x => n.hostile(x) && x.state !== 'dead' && x.state !== 'chase' && Math.abs(x.f - n.me.f) < .3 && Math.abs(x.x - n.me.x) < 400 && (x.dir > 0) === (n.me.x > x.x) && n.los(Math.round(x.f), x.x, n.me.x))
    if (n.hidden) { if (eye || n.npcs.some(x => x.state === 'chase' || x.state === 'search')) continue; n.hidden = false }
    else if (eye && !n.me.climb && n.goal?.kind !== 'spot' || eye && n.goal?.kind === 'spot' && n.goal.spot.kind !== 'hide') { const h = n.loc.spots.filter(s => s.kind === 'hide' && s.f === Math.round(n.me.f) && Math.abs(s.x - n.me.x) < 300 && Math.abs(s.x - n.me.x) < Math.abs(s.x - eye!.x)).sort((a, b) => Math.abs(a.x - n.me.x) - Math.abs(b.x - n.me.x))[0]; if (h) { n.use(h); continue } }
    if (n.act || n.goal || n.me.path.length) { if (n.npcs.some(x => x.state === 'chase') && k % 20 === 0) n.use(n.spots().at(-1)!, true); continue }
    const pal = n.npcs.find(x => x.d.kind === 'neutral' && x.d.talk && x.d.talk !== 'n_trade' && !x.angry && x.state !== 'dead' && !n.talked.has(x.d.id) && Math.abs(x.f - n.me.f) < .3 && Math.abs(x.x - n.me.x) < 260 && n.los(Math.round(x.f), x.x, n.me.x)); if (pal) { n.useNpc(pal, 'talk'); continue }
    const full = slots(g.carry) >= n.def.bag, exit = n.spots().at(-1)!
    if (full || n.hour > 27.8 || n.who.hp < 35) { n.use(exit); continue }
    const c = n.spots().filter(s => (s.kind === 'box' && !n.st.seen[s.id] && !s.owner) || (s.kind === 'event')).sort((a, b) => Math.abs(a.x - n.me.x) + 300 * Math.abs(a.f - n.me.f) - Math.abs(b.x - n.me.x) - 300 * Math.abs(b.f - n.me.f))
    let went = false; for (const s of c) { n.use(s); if (n.goal) { went = true; break } }
    if (!went) { const d = n.loc.map.doors.find(d => n.doorActions(d).some(a => a.ok)); if (d) { n.useDoor(d, n.doorActions(d).find(a => a.ok)!.how); if (n.goal) continue } n.use(exit) }
  }
  if (!n.over) throw new Error('đêm không kết thúc ' + g.target)
  return n
}
const wins: Record<string, number> = {}, fell: Record<string, number> = {}, trip: Record<string, number> = {}; let cams = 0; const at: Record<number, number[]> = {}; let days = 0, alive60 = 0, n60 = 0
for (let i = 0; i < N; i++) {
  const g = newGame(S, late); startDay(g); events(g); let k = 0
  while (g.phase !== 'end' && k++ < 200) {
    if (g.phase === 'day') day(g)
    else if (g.phase === 'plan') {
      if ([5, 10, 15, 20, 30, 40, 50].includes(g.day)) { const q = living(g), a = at[g.day] ??= [0, 0, 0, 0, 0]; a[0]++; a[1] += foodUnits(g) / Math.max(1, q.length); a[2] += q.reduce((s, p) => s + p.food, 0) / q.length; a[3] += q.reduce((s, p) => s + p.san, 0) / q.length; a[4] += q.length }
      if (V) console.log(g.day, 'food', foodUnits(g).toFixed(1), 'door', g.door, 'hum', g.humanity | 0, living(g).map(p => `${p.id}:${p.hp | 0}/${p.food | 0}/${p.rest | 0}/${p.san | 0}/${p.bond | 0}${p.wound ? 'w' : ''}${p.sick ? 's' : ''}`).join(' '))
      const ps = living(g).sort((a, b) => b.rest - a.rest)
      const sc = ps.filter(p => p.hp > 45 && p.rest > 35 && !p.wound).sort((a, b) => CHARS[b.id].bag * CHARS[b.id].speed - CHARS[a.id].bag * CHARS[a.id].speed)[0]
      if (sc && !lockedNight(g)) {
        const left = (id: LocId) => { const st = locState(g, id); return LOC[id].spots.filter(s => s.kind === 'box' && !s.owner && !st.seen[s.id]).length }
        const l = locsFor(S).filter(l => l.from <= g.day).map(l => ({ l, v: left(l.id) - l.danger * 1.6 - (g.flags['bad_' + l.id] ?? 0) * 2.2 - (g.loc[l.id]?.visits ?? 0) * .3 })).sort((a, b) => b.v - a.v)[0]
        if (l && (left(l.l.id) > 0 || g.items.wood < 6)) { g.target = l.l.id; g.scav = sc.id; sc.order = 'scav'; for (const t of ['pick', 'crowbar'] as ItemId[]) if (g.items[t]) { g.items[t]--; g.carry[t] = 1 } }
      }
      if (g.day > 6) for (const p of ps.filter(p => p.order === 'none' && p.rest > 45).slice(0, g.day > 30 ? 2 : 1)) p.order = 'guard'
      confirmPlan(g); events(g)
      if (g.target && (g.phase as string) === 'night') { const n = nightBot(g); cams += n.alarms; trip[n.over] = (trip[n.over] ?? 0) + 1; if (n.over !== 'home' || slots(g.carry) < 4) g.flags['bad_' + g.target] = (g.flags['bad_' + g.target] ?? 0) + 1; if (V) console.log('   ', g.target, n.who.id, n.over, bagText(g.carry), n.hour.toFixed(1)); afterNight(g, n) }
    } else if (g.phase === 'report') { if (V) console.log('   ', g.report.join(' ')); startDay(g); events(g) }
   
  }
  if (g.phase !== 'end') throw new Error('ván không kết thúc, ngày ' + g.day)
  wins[g.ending!] = (wins[g.ending!] ?? 0) + 1; days += g.day; if (g.day >= 57 && !g.ending!.startsWith('bad')) { n60++; alive60 += living(g).length }
  for (const m of g.order) if (!g.people[m]!.alive) { const f = `${m} ${g.people[m]!.fate}`; fell[f] = (fell[f] ?? 0) + 1 }
}
console.log(S, late ? 'từ ngày 31' : '', { ngayTB: +(days / N).toFixed(1), toiCuoi: `${n60}/${N}`, songTB: +(alive60 / Math.max(1, n60)).toFixed(1) }); console.log(wins); console.log(trip, 'camera', cams); for (const d in at) console.log('  ngày', d, 'khẩu phần/người', (at[d][1] / at[d][0]).toFixed(1), 'no', (at[d][2] / at[d][0]) | 0, 'tinh thần', (at[d][3] / at[d][0]) | 0, 'còn', (at[d][4] / at[d][0]).toFixed(1)); console.log(Object.fromEntries(Object.entries(fell).sort((a, b) => b[1] - a[1]).slice(0, 14)))
