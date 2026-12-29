import { useSyncExternalStore } from 'react'
import { bgm, sfx } from './audio.ts'
import { say, tickDay } from './game/day.ts'
import { EVENTS, choose as pickChoice } from './game/events/index.ts'
import { afterNight, confirmPlan, dismiss, resetPositions, startDay } from './game/flow.ts'
import { Night } from './game/night.ts'
import { living, newGame } from './game/state.ts'
import type { CharId, G, ItemId, ScenarioId } from './game/types.ts'
import { preload } from './render/scenes.ts'

export type Modal = '' | 'stash' | 'menu' | 'help' | 'log' | 'trade' | 'person'
export interface Pop { x: number; y: number; kind: 'station' | 'person' | 'door' | 'npc'; id: string }
const SAVE = 'sod-survivors-save'
export const S = {
  g: null as G | null, night: null as Night | null, screen: 'title' as 'title' | 'endings' | 'game',
  sel: null as CharId | null, modal: '' as Modal, pop: null as Pop | null, speed: 1, paused: false, ff: false, run: false, ver: 0,
}
const subs = new Set<() => void>()
export const emit = () => { S.ver++; subs.forEach(f => f()) }
export const useStore = () => { useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => S.ver); return S }
export const set = (p: Partial<typeof S>) => { Object.assign(S, p); emit() }

// ---- Lưu: mọi lúc trừ khi đang ở ngoài trong đêm (khi đó giữ bản lưu lúc phân công) ----
export function save() { const g = S.g; if (!g || S.night || g.phase === 'night') return; try { if (g.phase === 'end') localStorage.removeItem(SAVE); else localStorage.setItem(SAVE, JSON.stringify(g)) } catch { /* bộ nhớ đầy hoặc bị chặn */ } }
export const saved = (): G | null => { try { const g = JSON.parse(localStorage.getItem(SAVE) ?? 'null') as G | null; return g?.v === 1 ? g : null } catch { return null } }
addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => { if (document.hidden) save() })

let shown = ''
/** Nhạc nền, tiếng động và bản lưu đi theo trạng thái. */
export function sync() {
  const g = S.g
  if (S.screen !== 'game' || !g) { bgm('menu'); shown = ''; return emit() }
  const e = g.event && EVENTS[g.event.id], key = g.event ? g.event.id + g.day : ''
  if (key !== shown) { shown = key; if (e) { sfx(e.sfx); S.pop = null; S.ff = false } }
  if (g.phase !== 'end') bgm(e?.bgm ?? (S.night ? S.night.npcs.some(n => n.state === 'chase') ? 'tension' : 'night' : g.phase === 'day' ? g.day >= 45 ? 'snow' : 'day' : 'night'))
  emit()
}
export function begin(s: ScenarioId, late: boolean) {
  const g = newGame(s, late); Object.assign(S, { g, night: null, screen: 'game', sel: null, modal: '', pop: null, speed: 1, paused: false, ff: false })
  preload(g); resetPositions(g); startDay(g); save(); sync()
}
export function resume() {
  const g = saved(); if (!g) return
  Object.assign(S, { g, night: null, screen: 'game', sel: null, modal: '', pop: null, speed: 1, paused: false, ff: false }); preload(g); sync()
}
export function toTitle() { save(); Object.assign(S, { g: null, night: null, screen: 'title', modal: '', pop: null }); sync() }
export function pickAnswer(i: number) { pickChoice(S.g!, i); const e = S.g!.event; if (e && !e.lines.length && !e.fx.length) closeEvent(); else sync() }
export function closeEvent() {
  const g = S.g!; dismiss(g, S.night)
  if (S.night && g.flags.openTrade) { g.flags.openTrade = 0; S.modal = 'trade' }
  maybeNight(); save(); sync()
}
/** Khi mọi sự kiện đầu đêm đã khép lại và có người được cử đi, mở màn đêm. */
function maybeNight() { const g = S.g!; if (g.phase === 'night' && g.target && !g.event && !S.night) { S.night = new Night(g); S.run = false; S.pop = null } }
export function goNight() { save(); confirmPlan(S.g!); S.sel = null; maybeNight(); sync() }
export function endTrip() { const g = S.g!, n = S.night!; S.night = null; S.pop = null; S.modal = ''; afterNight(g, n); save(); sync() }
export function newDay() { const g = S.g!; resetPositions(g); preload(g); startDay(g); S.ff = false; save(); sync() }

let acc = 0, wasChase = false, wasHurt = 0, wasAlarm = 0
/** Một khung hình. Trả về true nếu thế giới đang chạy. */
export function frame(dt: number) {
  const g = S.g; if (!g || S.screen !== 'game') return
  const phase = g.phase, ev = g.event
  if (phase === 'day' && !ev && !S.paused && !S.modal) {
    const n = S.ff ? 24 : S.speed
    for (let left = dt * n; left > 0 && g.phase === 'day' && !g.event; left -= .1) tickDay(g, Math.min(.1, left))
    if (S.sel && !g.people[S.sel]?.alive) S.sel = null
  }
  const n = S.night
  if (n && !n.over && !ev && S.modal !== 'menu' && S.modal !== 'help' && S.modal !== 'trade') {
    n.tick(dt)
    if (n.alarms > wasAlarm) sfx('static'); wasAlarm = n.alarms
    const ch = n.npcs.some(x => x.state === 'chase')
    if (ch !== wasChase) { wasChase = ch; if (ch) sfx('chord', .7); sync() }
    if (n.hurt > .9 && wasHurt <= .9) sfx('hit'); wasHurt = n.hurt
  }
  acc += dt
  if (g.phase !== phase || g.event !== ev || (n && n.over)) { if (g.phase !== 'day') { S.pop = null; S.ff = false; if (S.modal !== 'menu') S.modal = '' } if (!g.event) save(); sync(); acc = 0 }
  else if (acc > .1) { acc = 0; emit() }
}
export const order = (id: CharId, o: 'sleep' | 'guard' | 'scav') => {
  const g = S.g!
  if (o === 'scav') { for (const p of living(g)) if (p.order === 'scav') p.order = 'sleep'; g.scav = id; if (!g.target) say('Chọn một nơi trên bản đồ.') } else if (g.scav === id) { g.scav = undefined; dropBag() }
  g.people[id]!.order = o; emit()
}
export function dropBag() { const g = S.g!; for (const k of Object.keys(g.carry) as ItemId[]) g.items[k] += g.carry[k] ?? 0; g.carry = {} }
if (import.meta.env.DEV) Object.assign(window, { S, frame, sync, emit, goNight, endTrip, newDay })
