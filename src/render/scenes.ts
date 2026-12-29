import { CHARS, H } from '../game/data.ts'
import { SHELTER } from '../game/maps.ts'
import { living, mood, spriteOf } from '../game/state.ts'
import type { Night, Npc } from '../game/night.ts'
import type { CharId, DoorDef, G, MapDef, SpotDef, Station } from '../game/types.ts'
import { backdrop, bubble, loadedCount, doll, floorY, icon, img, npcDoll, person, personDoll, room, shell, snowfall, station, vignette, walls, worldH, type Cam, type Ctx } from './draw.ts'

export const toWorld = (cam: Cam, W: number, HH: number, sx: number, sy: number) => ({ x: (sx - W / 2) / cam.z + cam.x, y: (sy - HH / 2) / cam.z + cam.y })
export const toScreen = (cam: Cam, W: number, HH: number, x: number, y: number) => ({ x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + HH / 2 })
export const fitCam = (m: MapDef, W: number, HH: number): Cam => { const z = Math.min((W - 24) / (m.w + 60), (HH - 150) / (worldH(m) + 30)); return { x: m.w / 2, y: worldH(m) / 2 - 8 + 16 / z, z: Math.max(z, HH / 900) } }
const enter = (c: Ctx, cam: Cam, W: number, HH: number, dpr: number) => { c.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (W / 2 - cam.x * cam.z), dpr * (HH / 2 - cam.y * cam.z)) }
const flat = (c: Ctx, dpr: number) => c.setTransform(dpr, 0, 0, dpr, 0, 0)

/** Biểu tượng nổi trên mỗi chỗ làm việc: [biểu tượng, độ cao]. */
const MARK: Record<string, [string, number]> = { door: ['door', 196], stash: ['stash', 150], piano: ['play', 142], easel: ['play', 146], hoop: ['play', 58], bench: ['bench', 100], sink: ['sink', 52], mat: ['mat', 46], stove: ['stove', 88], chair: ['chair', 104], radio: ['radio', 128], cot: ['cot', 78], rubble: ['dig', 176] }
const stX = (s: Station) => s.type === 'rubble' ? s.x + (s.id === 'small' ? -34 : 44) : s.x
/** Ghép sẵn cả ngôi nhà (tường, phòng, sàn) thành một ảnh theo đơn vị thế giới, chỉ vẽ lại khi có gì đổi. */
interface Layer { key: string; cv: HTMLCanvasElement }
const layers: Record<string, Layer> = {}
const PAD = 60, PT = 40
function layer(id: string, key: string, m: MapDef, scale: number, paint: (c: Ctx) => void) {
  const l = layers[id] ??= { key: '', cv: document.createElement('canvas') }, k = key + '|' + scale.toFixed(2) + loadedCount()
  if (l.key !== k) {
    l.key = k; l.cv.width = Math.ceil((m.w + PAD * 2) * scale); l.cv.height = Math.ceil((worldH(m) + PT * 2) * scale)
    const c = l.cv.getContext('2d')!; c.setTransform(scale, 0, 0, scale, PAD * scale, PT * scale); paint(c)
  }
  return l.cv
}
const blit = (c: Ctx, cv: HTMLCanvasElement, m: MapDef, ground?: string) => { if (ground) { c.fillStyle = ground; c.fillRect(-2000, worldH(m) - 3, m.w + 4000, 1800) } c.drawImage(cv, -PAD, -PT, m.w + PAD * 2, worldH(m) + PT * 2) }
const sky = { key: '', cv: null as HTMLCanvasElement | null }
/** Trời và thành phố trôi rất chậm nên vẽ ở nửa độ phân giải, theo nấc camera. */
function skyline(c: Ctx, m: MapDef, W: number, HH: number, cam: Cam, night: number) {
  const x = Math.round(cam.x / 12) * 12, k = [x, cam.z.toFixed(2), W, HH, night].join()
  if (sky.key !== k) { sky.key = k; const cv = sky.cv ??= document.createElement('canvas'); cv.width = W / 2; cv.height = HH / 2; const q = cv.getContext('2d')!; q.setTransform(.5, 0, 0, .5, 0, 0); backdrop(q, m, W, HH, { ...cam, x }, night, false, 0) }
  c.drawImage(sky.cv!, 0, 0, W, HH)
}
const res = (cam: Cam, dpr: number) => Math.min(1.6, Math.ceil(cam.z * dpr * 5) / 5)

// ================= Ban ngày ===================================================
export function drawShelter(c: Ctx, g: G, cam: Cam, W: number, HH: number, dpr: number, t: number, sel: CharId | null) {
  const m = SHELTER[g.scenario].map, snow = g.day >= 45, dusk = g.phase !== 'day' ? 1 : Math.max(0, (g.hour - 16.5) / 3.5)
  const nt = g.phase === 'day' ? 0 : 1, rub = g.stations.filter(s => s.type === 'rubble').map(s => s.id).join()
  flat(c, dpr); skyline(c, m, W, HH, cam, nt); if (snow) snowfall(c, W, HH, t, 90, .5)
  enter(c, cam, W, HH, dpr)
  blit(c, layer('day', [g.scenario, nt, snow, rub].join(), m, res(cam, dpr), c => {
  shell(c, m, nt, snow)
  for (const r of m.rooms) {
    if (g.stations.some(s => s.type === 'rubble' && s.id === r.id)) { room(c, m, r, r.day!, .3); c.fillStyle = 'rgba(10,10,14,.55)'; c.fillRect(r.x, floorY(m, r.f) - H, r.w, H) } else room(c, m, r, r.day!)
  }
  const mr = m.rooms.find(r => r.id === 'main')!; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = .7; c.fillStyle = '#777'; c.fillRect(mr.x, floorY(m, mr.f) - H, mr.w, H); c.restore()
  walls(c, m, '#1b1a19')
  }), m, nt ? '#060609' : '#141312')
  for (const s of g.stations) {
    if (s.type === 'cot') { doll(c, { ...personDoll('zb'), sprite: g.flags.zb === 2 ? 'zb_captive' : 'zb_dying', x: s.x, y: floorY(m, s.f) - 2, dir: 1, pose: g.flags.zb === 2 ? 'sit' : 'sleep', t }); continue }
    station(c, s.type, stX(s), floorY(m, s.f) - 3, t, { door: g.door, empty: s.data <= 0, on: s.type === 'heater' ? g.day >= 45 : living(g).some(p => p.job?.st === s.id && p.job.started) })
  }
  for (const p of [...living(g)].sort((a, b) => +(a.pose === 'sleep') - +(b.pose === 'sleep') || a.x - b.x)) person(c, p, spriteOf(g, p), floorY(m, p.f) - (p.pose === 'sleep' ? 12 : 4), t, sel === p.id)
  if (dusk > 0) { c.fillStyle = `rgba(20,18,44,${dusk * .5})`; for (const r of m.rooms) c.fillRect(r.x, floorY(m, r.f) - H, r.w, H) }
  if (snow) { c.save(); c.beginPath(); const r = m.rooms.find(r => r.id === 'main')!; c.rect(r.x, 0, r.w, H); c.clip(); c.translate(r.x, 0); snowfall(c, r.w, H, t, 26, .55); c.restore() }
  if (g.phase === 'day') for (const s of g.stations) { const k = MARK[s.type]; if (k && !(s.type === 'sink' && s.data <= 0)) { c.globalAlpha = sel ? 1 : .62; icon(c, k[0], stX(s), floorY(m, s.f) - k[1], { r: 13 }); c.globalAlpha = 1 } }
  for (const p of living(g)) {
    const y = floorY(m, p.f) - 176 * CHARS[p.id].size * (1.04 - CHARS[p.id].head[1] * .62) - (p.pose === 'sleep' ? -120 : 8)
    if (p.job?.started) icon(c, p.job.kind === 'talk' ? 'talk' : p.job.kind === 'sleep' ? 'hide' : 'fist', p.x, y - 8, { r: 11, prog: 1 - p.job.left / p.job.total })
    else if (p.bubble) bubble(c, p.x, y, p.bubble.t)
    else if (mood(g, p) === 'mad' || p.food < 20 || p.wound > 1 || p.sick > 1) { c.fillStyle = '#d0463e'; c.beginPath(); c.arc(p.x, y, 4 + Math.sin(t * 5), 0, 7); c.fill() }
  }
}
export function hitShelter(g: G, x: number, y: number): { p?: CharId; s?: Station; at?: [number, number] } {
  const m = SHELTER[g.scenario].map
  const mk = g.stations.find(s => { const k = MARK[s.type]; return k && Math.hypot(x - stX(s), y - floorY(m, s.f) + k[1]) < 21 })
  if (mk) return { s: mk }
  const ps = living(g).filter(p => { const fy = floorY(m, p.f), h = p.pose === 'sleep' ? 50 : 165 * CHARS[p.id].size * (1 - CHARS[p.id].head[1] * .55), w = p.pose === 'sleep' ? 70 : 26; return Math.abs(x - p.x) < w && y < fy + 6 && y > fy - h }).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
  const st = g.stations.filter(s => { const fy = floorY(m, s.f), w = { mat: 58, bench: 46, rubble: 60, door: 34, cot: 60 }[s.type] ?? 34, sx = stX(s); return Math.abs(x - sx) < w && y < fy + 8 && y > fy - ({ mat: 30, trap: 34, hoop: 40, cot: 70 }[s.type] ?? 130) }).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]
  for (const r of m.rooms) { const fy = floorY(m, r.f); if (x >= r.x && x < r.x + r.w && y < fy + 14 && y > fy - H) return { p: ps[0]?.id, s: st, at: [x, r.f] } }
  return { p: ps[0]?.id, s: st }
}

// ================= Ban đêm ====================================================
let mask: HTMLCanvasElement | null = null
const known = new WeakMap<Night, Set<string>>()
export function drawNight(c: Ctx, n: Night, cam: Cam, W: number, HH: number, dpr: number, t: number) {
  const m = n.loc.map, vis = n.visible(), kn = known.get(n) ?? new Set<string>(); known.set(n, kn); vis.forEach(v => kn.add(v))
  const lit = (x: number, f: number) => { const r = m.rooms.find(r => r.f === Math.round(f) && x >= r.x && x < r.x + r.w); return !!r && vis.has(r.id) }
  const snow = n.g.day >= 45, rs = res(cam, dpr)
  flat(c, dpr); skyline(c, m, W, HH, cam, 1); if (snow) snowfall(c, W, HH, t, 90, .5)
  enter(c, cam, W, HH, dpr)
  blit(c, layer('night', [n.loc.id, snow, [...vis].join(), [...kn].join()].join('/'), m, rs, c => {
  shell(c, m, 1, snow)
  for (const r of m.rooms) {
    const y = floorY(m, r.f); c.fillStyle = '#0b0b11'; c.fillRect(r.x, y - H, r.w, H)
    if (vis.has(r.id)) room(c, m, r, r.bg + '_d', .8); else if (kn.has(r.id)) { room(c, m, r, r.bg + '_d', .3) }
  }
  c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = .45; c.fillStyle = '#777'; for (const r of m.rooms) if (kn.has(r.id)) c.fillRect(r.x, floorY(m, r.f) - H, r.w, H); c.restore()
  }), m, '#060609')
  const litCv = layer('lit', n.loc.id + [...vis].join(), m, rs / 1.5, q => { for (const r of m.rooms) if (vis.has(r.id)) room(q, m, r, r.bg + '_l') })
  // Đèn pin: bản có đèn chỉ hiện trong quầng sáng quanh người chơi
  mask ??= document.createElement('canvas'); const px = Math.ceil(W * dpr / 2), py = Math.ceil(HH * dpr / 2)
  if (mask.width !== px || mask.height !== py) { mask.width = px; mask.height = py }
  const k = mask.getContext('2d')!; k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, px, py); enter(k, cam, W, HH, dpr); k.setTransform(k.getTransform().scale(1, 1)); { const d = dpr / 2; k.setTransform(d * cam.z, 0, 0, d * cam.z, d * (W / 2 - cam.x * cam.z), d * (HH / 2 - cam.y * cam.z)) }
  blit(k, litCv, m)
  k.globalCompositeOperation = 'destination-in'
  const ly = floorY(m, n.me.f) - 80, lx = n.me.x + n.me.dir * 56, rad = n.hidden ? 90 : 250, gr = k.createRadialGradient(lx, ly, 10, lx, ly, rad); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.62)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
  k.fillStyle = gr; k.fillRect(cam.x - W / cam.z, cam.y - HH / cam.z, 2 * W / cam.z, 2 * HH / cam.z)
  c.save(); flat(c, dpr); c.drawImage(mask, 0, 0, W, HH); c.restore()
  walls(c, m, '#08080c', '#3d3b3c')
  for (const d of m.doors) drawDoor(c, n, d, m)
  for (const s of n.loc.spots) if (s.kind === 'camera' && lit(s.x, s.f)) {
    const y = floorY(m, s.f), on = n.camOn(s)
    if (on) { const g = c.createLinearGradient(0, y - H, 0, y); g.addColorStop(0, 'rgba(208,50,44,.34)'); g.addColorStop(1, 'rgba(208,50,44,.05)'); c.fillStyle = g; c.beginPath(); c.moveTo(s.x, y - H + 24); c.lineTo(s.x + 105, y); c.lineTo(s.x - 105, y); c.fill() }
    icon(c, 'cam', s.x, y - H + 20, { r: 12, col: on ? '#e0544b' : '#6d6a66', prog: n.g.flags.cam || n.who.id === 'lp' ? n.camNext(s) / (on ? 9 : 7) : undefined })
  }
  for (const b of n.bodies) if (lit(b.x, b.f)) { const d = n.loc.npcs.find(q => 'body_' + q.id === b.id); if (d) doll(c, { ...npcDoll(d.sprite), sprite: d.sprite, x: b.x, y: floorY(m, b.f) + 4, dir: 1, pose: 'sleep', t: 0, dark: .4 }) }
  for (const q of n.npcs) {
    if (q.state === 'dead') continue
    if (!lit(q.x, q.f)) { if (q.path.length && Math.abs(q.x - n.me.x) + Math.abs(q.f - n.me.f) * 260 < 760) ripple(c, q.x, floorY(m, q.f) - 60, (t * .9 + q.x * .01) % 1, 46, '200,90,80'); continue }
    drawNpc(c, n, q, m, t)
  }
  for (const s of n.spots()) {
    if (s.kind === 'camera' || !kn.has(m.rooms.find(r => r.f === s.f && s.x >= r.x && s.x < r.x + r.w)!.id)) continue
    const y = floorY(m, s.f) - 34, done = s.kind === 'box' && n.st.seen[s.id], empty = done && !Object.values(n.boxOf(s)).some(v => v)
    if (s.kind === 'box' && empty) { c.fillStyle = 'rgba(180,175,165,.3)'; c.beginPath(); c.arc(s.x, y, 3, 0, 7); c.fill(); continue }
    const act = n.act?.spot === s ? 1 - n.act.left / n.act.total : undefined, col = s.kind === 'exit' ? '#9ec4a4' : s.kind === 'event' ? '#e2bd45' : s.kind === 'hide' ? '#8f92c4' : s.owner ? '#d98a5a' : '#e8e2d4'
    icon(c, s.kind === 'box' && done ? 'search' : s.kind, s.x, s.kind === 'hide' ? y + 6 : y, { col, r: s.kind === 'hide' ? 11 : 15, prog: act })
    if (Math.abs(n.me.x - s.x) < 74 && Math.abs(n.me.f - s.f) < .3) { c.font = '600 13px "Alegreya Sans", sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(10,10,14,.7)'; const w = c.measureText(s.name).width; c.fillRect(s.x - w / 2 - 5, y + 37, w + 10, 19); c.fillStyle = col; c.fillText(s.name, s.x, y + 51) }
  }
  doll(c, { ...personDoll(n.who.id), sprite: spriteOf(n.g, n.who), x: n.me.x, y: floorY(m, n.me.f) - 4, dir: n.me.dir, pose: n.act ? 'work' : n.swing > .45 ? 'hit' : n.me.path.length || n.me.climb ? n.run ? 'run' : 'walk' : 'idle', t, alpha: n.hidden ? .32 : 1, flash: n.hurt > .85 ? 1 : 0 })
  if (n.camHeat > .08) icon(c, 'cam', n.me.x, floorY(m, n.me.f) - 206, { r: 13, col: '#e0544b', prog: Math.min(1, n.camHeat / 1.2) })
  if (n.act?.door) icon(c, n.act.kind === 'dig' ? 'dig' : 'lock', n.me.x, floorY(m, n.me.f) - 178, { r: 12, prog: 1 - n.act.left / n.act.total })
  for (const r of n.ripples) ripple(c, r.x, floorY(m, r.f) - 40, r.t, r.r, r.red ? '224,84,75' : '216,209,193')
  flat(c, dpr); if (n.hurt > 0) vignette(c, W, HH, n.hurt * .7, '140,20,16')
}
function ripple(c: Ctx, x: number, y: number, t: number, r: number, col: string) { c.strokeStyle = `rgba(${col},${(1 - t) * .32})`; c.lineWidth = 2; for (const k of [1, .66]) { c.beginPath(); c.ellipse(x, y, Math.min(r, 420) * t * k + 4, (Math.min(r, 420) * t * k + 4) * .5, 0, 0, 7); c.stroke() } }
function drawDoor(c: Ctx, n: Night, d: DoorDef, m: MapDef) {
  if (d.kind === 'open') return
  const y = floorY(m, d.f), s = n.doorState(d)
  if (s === 'rubble') { station(c, 'rubble', d.x, y - 3, 0); icon(c, 'dig', d.x, y - 70, { col: '#d98a5a' }) }
  else if (s === 'open') { c.fillStyle = 'rgba(70,60,52,.55)'; c.fillRect(d.x - 5, y - 170, 4, 166) }
  else { c.fillStyle = s === 'locked' ? '#4a3a31' : '#37332f'; c.fillRect(d.x - 7, y - 172, 14, 168); c.strokeStyle = 'rgba(200,190,170,.45)'; c.lineWidth = 1; c.strokeRect(d.x - 7, y - 172, 14, 168); if (s === 'locked') icon(c, 'lock', d.x, y - 84, { col: '#d98a5a' }) }
}
function drawNpc(c: Ctx, n: Night, q: Npc, m: MapDef, t: number) {
  const y = floorY(m, q.f) - 4, hot = n.hostile(q), guard = q.d.kind === 'guard'
  if (hot && q.state !== 'chase') { const len = guard ? 330 : 240, g = c.createLinearGradient(q.x, 0, q.x + q.dir * len, 0), a = .1 + q.alert * .3; g.addColorStop(0, guard ? `rgba(224,84,75,${a})` : `rgba(210,190,140,${a * .7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(q.x + q.dir * 12, y - 118); c.lineTo(q.x + q.dir * len, y - 170); c.lineTo(q.x + q.dir * len, y); c.fill() }
  const moving = q.path.length > 0
  doll(c, { ...npcDoll(q.d.sprite), sprite: q.d.sprite, x: q.x, y, dir: q.dir, pose: q.hit > .8 ? 'hit' : moving ? q.state === 'chase' ? 'run' : 'walk' : 'idle', t: t + q.x * .01, flash: q.flash, ...(q.d.sprite === 'npc_mob' ? {} : {}) })
  const top = y - 186
  if (hot && (q.alert > .05 || q.state === 'chase' || q.state === 'search')) icon(c, 'eye', q.x, top, { r: 12, col: q.state === 'chase' ? '#e0544b' : '#e2bd45', prog: q.alert })
  else if (!hot && q.d.talk) { const done = n.talked.has(q.d.id) && q.d.talk !== 'n_trade', col = done ? '#8b8a86' : '#9ec4a4', nm = q.d.name; icon(c, 'talk', q.x, top - 6, { r: done ? 11 : 15, col }); c.font = '600 13px "Alegreya Sans", sans-serif'; c.textAlign = 'center'; const w = c.measureText(nm).width; c.fillStyle = 'rgba(10,10,14,.7)'; c.fillRect(q.x - w / 2 - 5, top - 45, w + 10, 19); c.fillStyle = col; c.fillText(nm, q.x, top - 31) }
  if (q.hp < (q.d.hp ?? 60)) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(q.x - 22, top + 18, 44, 4); c.fillStyle = '#c0413b'; c.fillRect(q.x - 22, top + 18, 44 * q.hp / (q.d.hp ?? 60), 4) }
}
export function hitNight(n: Night, x: number, y: number): { npc?: Npc; spot?: SpotDef; door?: DoorDef; at?: [number, number] } {
  const m = n.loc.map, vis = n.visible(), kn = known.get(n)!
  const rm = m.rooms.find(r => x >= r.x && x < r.x + r.w && y < floorY(m, r.f) + 14 && y > floorY(m, r.f) - H)
  const door = m.doors.find(d => (n.doorState(d) === 'locked' || n.doorState(d) === 'rubble') && Math.abs(d.x - x) < 26 && Math.abs(y - (floorY(m, d.f) - 80)) < 90 && m.rooms.some(r => r.f === d.f && (r.x === d.x || r.x + r.w === d.x) && kn.has(r.id)))
  if (!rm) return { door }
  const spot = n.spots().filter(s => s.kind !== 'camera' && s.f === rm.f && kn.has(rm.id) && Math.abs(s.x - x) < 26 && y > floorY(m, s.f) - 74).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]
  const npc = n.npcs.find(q => q.state !== 'dead' && vis.has(rm.id) && Math.round(q.f) === rm.f && Math.abs(q.x - x) < 30)
  return { npc, spot, door, at: [x, rm.f] }
}
export const preload = (g: G) => { for (const r of SHELTER[g.scenario].map.rooms) img('bg/' + r.day); for (const p of living(g)) { img('doll/' + spriteOf(g, p)); img('who/' + spriteOf(g, p)) } }
export { worldH }
