import { CHARS } from '../data.ts'
import { alive, chance, fx, lead, living, mod, pick, short } from '../state.ts'
import type { CharId, EventDef, G, Line, Person, ScenarioId } from '../types.ts'
import { COMMON, RANDOM } from './common.ts'
import { MUSIC, MUSIC_PLAN } from './music.ts'
import { ART, ART_PLAN } from './art.ts'
import { BLOCKC, BLOCKC_PLAN } from './blockc.ts'
import { NIGHT } from './night.ts'
import { TALKS, IDLE, talkTier } from './talks.ts'

export interface Plan { day: number; at: 'm' | 'n'; id: string; if?: (g: G) => boolean }
const LIST = [...COMMON, ...MUSIC, ...ART, ...BLOCKC, ...NIGHT, ...TALKS]
export const EVENTS: Record<string, EventDef> = Object.fromEntries(LIST.map(e => [e.id, e]))
export const PLANS: Record<ScenarioId, Plan[]> = { music: MUSIC_PLAN, art: ART_PLAN, blockc: BLOCKC_PLAN }

export const SPEAKERS: Record<string, { name: string; color: string; sprite?: string }> = {
  loa: { name: 'Loa phát thanh', color: '#d0463e' }, ht: { name: 'Hệ thống', color: '#d0463e' }, unk: { name: '???', color: '#9a9a9a' },
  dad: { name: 'Cha', color: '#c9b48f' }, sol: { name: 'Lính cứu hộ', color: '#8fb4c9', sprite: 'npc_soldier' }, mask: { name: 'Kẻ đeo mặt nạ', color: '#d0463e', sprite: 'npc_guard' },
  mob: { name: 'Đại Hùng', color: '#c07a50', sprite: 'dh_normal' }, sen: { name: 'Anh Khải', color: '#c9a27a', sprite: 'sen_normal' }, mai: { name: 'Mai', color: '#d79ab0', sprite: 'mai_normal' }, na: { name: 'Bé Na', color: '#e6c26a', sprite: 'na_normal' }, vinh: { name: 'Vinh', color: '#93b8c9', sprite: 'vinh_normal' }, pat: { name: 'Người bệnh', color: '#a9a2b8', sprite: 'pat_normal' }, vy: { name: 'Hạ Vy', color: '#a7b7c9', sprite: 'vy_normal' }, banh: { name: 'Thầy Bành', color: '#cbbf9f', sprite: 'banh_normal' }, stu: { name: 'Học sinh lạ', color: '#a9a2b8', sprite: 'stu_normal' },
}
const fmt = (g: G, s: string) => s.replace(/\{L\}/g, lead(g)).replace(/\{W\}/g, short(g.talker ?? living(g)[0]?.id ?? g.order[0]))
const fmtL = (g: G, l: Line): Line => typeof l === 'string' ? fmt(g, l) : [l[0], fmt(g, l[1])]

export function openEvent(g: G, id: string, talker?: CharId) {
  const e = EVENTS[id]
  if (!e) throw new Error('Thiếu sự kiện: ' + id)
  g.talker = talker; fx.length = 0
  const lines = e.lines(g).map(l => fmtL(g, l)), cs = e.choices?.(g) ?? []
  g.event = { id, title: e.title, bg: e.bg, cg: e.cg, lines, stage: 'intro', choices: cs.map((c, i) => ({ t: fmt(g, c.t), hint: c.hint, i, ok: !c.if || c.if(g) })).filter(c => c.ok).map(({ t, hint, i }) => ({ t, hint, i })), fx: [] }
  if (!cs.length) { e.done?.(g); g.event.fx = [...fx] }
  if (!g.seen.includes(id)) g.seen.push(id)
}
export function choose(g: G, i: number) {
  const s = g.event; if (!s) return
  const e = EVENTS[s.id], c = e.choices!(g)[i]
  fx.length = 0
  const out = c.do(g) ?? []; e.done?.(g)
  g.log.unshift(`Ngày ${g.day}. ${fmt(g, c.t)}${fx.length ? ' → ' + fx.join(', ') : ''}`); g.log.length = Math.min(g.log.length, 40)
  s.stage = 'after'; s.lines = out.map(l => fmtL(g, l)); s.fx = [...fx]; s.choices = []
}
export const closeEvent = (g: G) => { g.event = undefined }

export function talkEvent(g: G, p: Person, q: Person) {
  const t = talkTier(g, p.id, q.id)
  if (t) { q.talk++; mod(g, q.id, { san: 7, bond: 9 }, true); mod(g, p.id, { san: 4 }, true); openEvent(g, t, p.id); return }
  const again = g.flags['talk_' + q.id] === g.day, k = (p.id === 'az' ? 1.4 : 1) * (again ? .25 : 1); g.flags['talk_' + q.id] = g.day
  mod(g, q.id, { san: 2.8 * k, bond: 2.4 * k }, true); mod(g, p.id, { san: 1 * k, bond: 1.2 * k }, true)
  const lines = IDLE[q.id] ?? ['Ừ.']
  q.bubble = { t: pick(lines), until: g.hour + 1.4 }
}

/** Sự kiện buổi sáng: cốt truyện theo ngày, nếu không có thì rút một sự kiện ngẫu nhiên. */
export function morningQueue(g: G): string[] {
  const o = PLANS[g.scenario].filter(p => p.day === g.day && p.at === 'm' && (!p.if || p.if(g))).map(p => p.id)
  if (!o.length && g.day > 2 && chance(g.day < 31 ? .5 : .72)) {
    const pool = RANDOM.filter(r => !g.seen.includes(r.id) && (!r.who || alive(g, ...r.who)) && (!r.s || r.s.includes(g.scenario)) && (r.min ?? 0) <= g.day && (r.max ?? 99) >= g.day && (!r.if || r.if(g)))
    if (pool.length) o.push(pick(pool).id)
  }
  return o
}
export const nightQueue = (g: G) => PLANS[g.scenario].filter(p => p.day === g.day && p.at === 'n' && (!p.if || p.if(g))).map(p => p.id)
/** Đêm cốt truyện: không ai ra ngoài được. */
export const lockedNight = (g: G) => [48, 58, 59].includes(g.day) || (g.day === 13 && g.scenario === 'music' && alive(g, 'mm')) || (g.day === 53 && g.scenario !== 'blockc')
export const charName = (k: string) => CHARS[k as CharId]?.name ?? SPEAKERS[k]?.name ?? k
