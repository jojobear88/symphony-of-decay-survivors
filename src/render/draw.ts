import { CHARS, GAP, H } from '../game/data.ts'
import type { CharId, MapDef, Person, RoomDef } from '../game/types.ts'

let loaded = 0
export const loadedCount = () => loaded
const cache = new Map<string, HTMLImageElement>()
export function img(path: string): HTMLImageElement | null {
  let i = cache.get(path)
  if (!i) { i = new Image(); i.onload = () => { loaded++ }; i.src = `./${path}.webp`; cache.set(path, i) }
  return i.complete && i.naturalWidth ? i : null
}
export interface Cam { x: number; y: number; z: number }
export const floorY = (m: { floors: number }, f: number) => (m.floors - 1 - f) * (H + GAP) + H
export const worldH = (m: MapDef) => m.floors * (H + GAP)
export type Ctx = CanvasRenderingContext2D

/** Vẽ ảnh phòng kiểu "cover", neo theo mép dưới để sàn luôn khớp. */
export function room(c: Ctx, m: MapDef, r: RoomDef, key: string, alpha = 1) {
  const im = img('bg/' + key); if (!im) return
  const s = Math.max(r.w / im.naturalWidth, H / im.naturalHeight), sw = r.w / s, sh = H / s
  c.globalAlpha = alpha
  c.drawImage(im, (im.naturalWidth - sw) / 2, im.naturalHeight - sh, sw, sh, r.x, floorY(m, r.f) - H, r.w, H)
  c.globalAlpha = 1
}

const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
/** Trời, thành phố vẫn sáng đèn, khối bê tông bao quanh các phòng. */
export function backdrop(c: Ctx, m: MapDef, W: number, HH: number, cam: Cam, night: number, snow: boolean, t: number) {
  const g = c.createLinearGradient(0, 0, 0, HH)
  if (night > .5) { g.addColorStop(0, '#0a0a14'); g.addColorStop(1, '#15151f') } else { g.addColorStop(0, '#4b4a4a'); g.addColorStop(1, '#6d6963') }
  c.fillStyle = g; c.fillRect(0, 0, W, HH)
  const base = HH * .62
  for (let l = 0; l < 2; l++) {
    c.fillStyle = night > .5 ? ['#10101a', '#0c0c13'][l] : ['#57544f', '#403e3b'][l]
    for (let i = -1; i < 30; i++) {
      const w = 54 + noise(i + l * 50) * 60, x = i * 68 - ((cam.x * cam.z * (.05 + l * .05)) % 68), h = 60 + noise(i * 3 + l * 9) * (150 + l * 40)
      c.fillRect(x, base - h + l * 60, w, HH)
      if (l === 0) { c.save(); c.fillStyle = night > .5 ? 'rgba(226,186,110,.5)' : 'rgba(240,226,190,.22)'; for (let k = 0; k < 9; k++) if (noise(i * 17 + k) > .45) c.fillRect(x + 6 + noise(k + i) * (w - 14), base - h + 10 + k * 14, 3, 4); c.restore() }
    }
  }
  if (snow) snowfall(c, W, HH, t, 90, .5)
}
export function snowfall(c: Ctx, W: number, HH: number, t: number, n: number, a: number) {
  c.fillStyle = `rgba(235,235,240,${a})`
  for (let i = 0; i < n; i++) { const s = .5 + noise(i) * 1.6, y = (noise(i + 9) * HH + t * (18 + s * 26)) % HH, x = (noise(i + 33) * W + Math.sin(t * .5 + i) * 22 + W) % W; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill() }
}
export function shell(c: Ctx, m: MapDef, night: number, snow: boolean) {
  const lo = (f: number) => Math.min(...m.rooms.filter(r => r.f === f).map(r => r.x)), hi = (f: number) => Math.max(...m.rooms.filter(r => r.f === f).map(r => r.x + r.w))
  for (let f = 0; f < m.floors; f++) {
    const a = lo(f) - 22, b = hi(f) + 22, y = floorY(m, f)
    c.fillStyle = night > .5 ? '#08080c' : '#1b1a19'; c.beginPath(); c.moveTo(a, y - H - 16)
    for (let x = a; x < b; x += 24) c.lineTo(x, y - H - 16 - noise(x + f) * 5)
    c.lineTo(b, y - H - 16); for (let yy = y - H; yy < y + GAP; yy += 22) c.lineTo(b + noise(yy) * 6, yy)
    c.lineTo(b, y + GAP); c.lineTo(a, y + GAP); for (let yy = y + GAP; yy > y - H; yy -= 22) c.lineTo(a - noise(yy + 5) * 6, yy)
    c.fill()
    if (snow && f === m.floors - 1) { c.fillStyle = 'rgba(226,228,236,.8)'; c.beginPath(); c.moveTo(a, y - H - 14); for (let x = a; x <= b; x += 30) c.lineTo(x, y - H - 20 - noise(x) * 9); c.lineTo(b, y - H - 14); c.fill() }
  }
  c.fillStyle = night > .5 ? '#060609' : '#141312'; c.fillRect(-900, floorY(m, 0) + GAP - 2, m.w + 1800, 900)
}
/** Vách ngăn giữa các phòng, thang giữa các tầng. */
export function walls(c: Ctx, m: MapDef, dark: string, rung = '#6d6a66') {
  for (const r of m.rooms) {
    const y = floorY(m, r.f), n = m.rooms.find(q => q.f === r.f && q.x === r.x + r.w)
    c.fillStyle = dark
    if (n) { c.fillRect(r.x + r.w - 5, y - H, 10, H - 172); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(r.x + r.w - 5, y - 173, 10, 1.5) }
    c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(r.x, y - 7, r.w, 7)
  }
  for (const s of m.stairs) {
    const y0 = floorY(m, s.f), y1 = floorY(m, s.f + 1)
    c.fillStyle = 'rgba(6,6,9,.9)'; c.fillRect(s.x - 22, y1 - 6, 44, GAP + 12)
    c.strokeStyle = rung; c.lineWidth = 3; c.beginPath(); c.moveTo(s.x - 15, y0 - 4); c.lineTo(s.x - 15, y1 - 44); c.moveTo(s.x + 15, y0 - 4); c.lineTo(s.x + 15, y1 - 44); c.stroke()
    c.lineWidth = 2; c.beginPath(); for (let y = y0 - 16; y > y1 - 40; y -= 17) { c.moveTo(s.x - 15, y); c.lineTo(s.x + 15, y) } c.stroke()
  }
}

export interface DollOpt { sprite: string; x: number; y: number; dir: 1 | -1; pose: string; t: number; size?: number; hip?: number; split?: number; alpha?: number; sel?: string; flash?: number; dark?: number }
const HD = 176
/** Rối giấy: thân trên, hai chân cắt từ một sprite duy nhất. */
export function doll(c: Ctx, o: DollOpt) {
  const im = img('doll/' + o.sprite); if (!im) return
  const size = o.size ?? 1, h = HD * size, w = h * im.naturalWidth / im.naturalHeight, hip = (o.hip ?? .6), sp = o.split ?? .5
  const iw = im.naturalWidth, ih = im.naturalHeight, foot = .975 * h
  c.save(); c.translate(o.x, o.y)
  c.globalAlpha = (o.alpha ?? 1) * .4; c.fillStyle = '#000'; c.beginPath(); c.ellipse(0, -1, (o.pose === 'sleep' ? 62 : 26) * size, 5 * size, 0, 0, 7); c.fill()
  c.globalAlpha = o.alpha ?? 1
  if (o.sel) { c.strokeStyle = o.sel; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -1, 32 * size, 7 * size, 0, 0, 7); c.stroke() }
  if (o.dark) c.filter = `brightness(${1 - o.dark})`
  if (o.flash) c.filter = 'brightness(2.2)'
  c.scale(o.dir, 1)
  const ph = o.t * 9, walk = o.pose === 'walk' || o.pose === 'run', k = o.pose === 'run' ? 1.5 : 1
  if (o.pose === 'sleep') { c.translate(foot * .5, -20 * size + Math.sin(o.t * 1.6) * .8); c.rotate(-Math.PI / 2); c.drawImage(im, -w / 2, -foot * .5 + foot * .5 - foot, w, h) ; c.restore(); return }
  const part = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) => c.drawImage(im, sx * iw, sy * ih, sw * iw, sh * ih, dx, dy, dw, dh)
  if (o.pose === 'sit') {
    const low = (1 - hip) * h * .5
    part(0, hip, 1, 1 - hip, -w / 2, -(foot - hip * h) + low, w, (1 - hip) * h * .52); part(0, 0, 1, hip + .012, -w / 2, -foot + low + Math.sin(o.t * 1.7) * .7, w, (hip + .012) * h); c.restore(); return
  }
  const bob = walk ? Math.abs(Math.sin(ph * k)) * -3.2 * size : Math.sin(o.t * 2 + o.x) * .8, hy = -foot + hip * h
  if (walk) for (const s of [0, 1]) {
    c.save(); c.translate((sp - .5) * w + (s ? 5 : -5) * size, hy + bob); c.rotate(Math.sin(ph * k + s * Math.PI) * .2 * k)
    const x0 = s ? sp : 0, ww = s ? 1 - sp : sp
    part(x0, hip - .02, ww, 1 - hip + .02, s ? -5 * size : -sp * w + 5 * size, -.02 * h, ww * w, (1 - hip + .02) * h); c.restore()
  } else part(0, hip - .004, 1, 1 - hip + .004, -w / 2, hy - .004 * h, w, (1 - hip + .004) * h)
  c.save(); c.translate(0, hy + bob)
  if (o.pose === 'work') c.rotate(Math.sin(o.t * 7) * .035 + .05); else if (o.pose === 'play') c.rotate(Math.sin(o.t * 3) * .04); else if (o.pose === 'run') c.rotate(.12); else if (o.pose === 'hit') c.rotate(.2)
  part(0, 0, 1, hip + .006, -w / 2, -hip * h, w, (hip + .006) * h); c.restore(); c.restore()
}
export const personDoll = (id: CharId) => ({ size: CHARS[id].size, hip: CHARS[id].hip, split: CHARS[id].split })
/** Tham số cắt cho sprite của NPC, suy từ tên file. */
export function npcDoll(s: string) {
  const k = s.split('_')[0]
  if (k in CHARS) return personDoll(k as CharId)
  return { vy_normal: { size: 1, hip: .632, split: .46 }, npc_guard: { size: 1, hip: .598, split: .485 }, npc_soldier: { size: 1, hip: .613, split: .475 }, npc_mob: { size: 1, hip: .652, split: .475 }, npc_kid1: { size: 1, hip: .72, split: .5 }, npc_kid2: { size: 1, hip: .74, split: .5 }, sen_normal: { size: 1, hip: .632, split: .485 }, sec_normal: { size: 1, hip: .59, split: .49 }, mai_normal: { size: 1, hip: .682, split: .46 }, na_normal: { size: 1, hip: .873, split: .48 }, vinh_normal: { size: 1, hip: .65, split: .485 }, pat_normal: { size: 1, hip: .82, split: .46 }, stu_normal: { size: 1, hip: .665, split: .48 }, banh_normal: { size: 1, hip: .667, split: .47 } }[s] ?? { size: 1, hip: .6, split: .5 }
}
export function person(c: Ctx, p: Person, sprite: string, y: number, t: number, sel: boolean) {
  doll(c, { ...personDoll(p.id), sprite, x: p.x, y, dir: p.dir, pose: p.climb ? 'walk' : p.pose === 'play' ? 'play' : p.pose, t: t + p.id.charCodeAt(0), sel: sel ? '#e8e2d4' : undefined })
}
export function bubble(c: Ctx, x: number, y: number, text: string) {
  c.font = 'italic 15px "Alegreya", serif'; const w = Math.min(250, c.measureText(text).width + 18)
  c.fillStyle = 'rgba(16,15,19,.86)'; c.beginPath(); c.roundRect(x - w / 2, y - 26, w, 25, 3); c.moveTo(x - 5, y - 2); c.lineTo(x, y + 5); c.lineTo(x + 5, y - 2); c.fill()
  c.fillStyle = '#e8e2d4'; c.textAlign = 'center'; c.fillText(text, x, y - 9)
}

// ---- Đồ vật trong nơi trú ẩn ----------------------------------------------------
const INK = '#a59d8e', FILL = '#2b2825', WOOD = '#4a3c30'
export function station(c: Ctx, type: string, x: number, y: number, t: number, o: { door?: number; on?: boolean; empty?: boolean; flip?: boolean } = {}) {
  c.save(); c.translate(x, y); c.lineWidth = 1.6; c.strokeStyle = INK; c.fillStyle = FILL; c.lineJoin = 'round'
  const box = (a: number, b: number, w: number, h: number, f = FILL) => { c.fillStyle = f; c.fillRect(a, b, w, h); c.strokeRect(a, b, w, h) }
  const line = (...p: number[]) => { c.beginPath(); for (let i = 0; i < p.length; i += 4) { c.moveTo(p[i], p[i + 1]); c.lineTo(p[i + 2], p[i + 3]) } c.stroke() }
  const glow = (r: number, col: string, yy: number) => { const g = c.createRadialGradient(0, yy, 2, 0, yy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-r, yy - r, r * 2, r * 2); c.restore() }
  switch (type) {
    case 'door': {
      box(-6, -168, 26, 168, '#3a342f'); line(-6, -84, 20, -84)
      for (let i = 0; i < (o.door ?? 0); i++) { c.save(); c.translate(6, -24 - i * 25); c.rotate((noise(i + 3) - .5) * .5); box(-26, -7, 54, 13, WOOD); c.fillStyle = INK; c.fillRect(-20, -2, 2.5, 2.5); c.fillRect(20, -2, 2.5, 2.5); c.restore() }
      break }
    case 'stash': box(-28, -112, 56, 112, '#34383c'); line(0, -112, 0, 0, -20, -96, -8, -96, -20, -90, -8, -90, 8, -96, 20, -96, 8, -90, 20, -90); c.fillStyle = '#b98d3c'; c.fillRect(-20, -121, 14, 9); c.fillStyle = '#8b8378'; c.fillRect(-2, -124, 12, 12); break
    case 'piano': line(0, 0, 0, -78, -16, 0, 0, -14, 16, 0, 0, -14); c.save(); c.translate(0, -88); c.rotate(-.1); box(-26, -20, 52, 32, '#d8d1bf'); c.strokeStyle = '#4b463e'; c.lineWidth = .8; for (let i = 0; i < 5; i++) line(-21, -13 + i * 4.4, 21, -13 + i * 4.4); c.restore(); break
    case 'easel': line(-24, 0, -4, -118, 24, 0, 4, -118); box(-30, -104, 60, 48, '#d8d1bf'); c.fillStyle = '#d9b23c'; c.beginPath(); c.arc(6, -84, 9, 0, 7); c.fill(); break
    case 'hoop': c.fillStyle = '#9a5a34'; c.beginPath(); c.arc(0, -13, 13, 0, 7); c.fill(); c.stroke(); line(-13, -13, 13, -13, 0, -26, 0, 0); break
    case 'bench': box(-42, -58, 84, 9, WOOD); line(-36, -49, -36, 0, 36, -49, 36, 0, -36, -18, 36, -18); box(-30, -70, 18, 12); line(2, -60, 26, -72, 22, -76, 30, -68); break
    case 'sink': if (!o.empty) { c.fillStyle = 'rgba(150,170,180,.8)'; c.fillRect(-1, -62 + ((t * 40) % 40), 2, 6) } box(-16, -26, 32, 26, '#4c4a45'); line(-13, -20, 13, -20); break
    case 'mat': c.fillStyle = '#4b4650'; c.beginPath(); c.roundRect(-58, -13, 116, 13, 5); c.fill(); c.stroke(); c.fillStyle = '#8a8377'; c.beginPath(); c.roundRect(-56, -20, 28, 10, 5); c.fill(); c.stroke(); break
    case 'stove': box(-24, -44, 48, 44, '#33302e'); box(-13, -60, 26, 16, '#5a5650'); line(-18, -60, 18, -60); if (o.on) glow(70, 'rgba(230,140,50,.55)', -40); break
    case 'heater': box(-20, -66, 40, 66, '#3b2f2a'); line(-20, -46, 20, -46, -20, -22, 20, -22, 0, -66, 0, -150); c.fillStyle = '#e08a3c'; for (let i = -1; i < 2; i++) c.fillRect(i * 10 - 2, -40, 4, 11); if (o.on !== false) glow(150 + Math.sin(t * 7) * 8, 'rgba(226,120,40,.42)', -36); break
    case 'filter': box(-14, -88, 28, 34, '#56616a'); box(-10, -54, 20, 16, '#6c6455'); line(0, -38, 0, -28, -14, -88, -20, 0, 14, -88, 20, 0); box(-14, -24, 28, 24, '#46525a'); break
    case 'trap': box(-20, -14, 40, 14, '#3a342c'); line(-12, -14, -12, 0, -4, -14, -4, 0, 4, -14, 4, 0, 12, -14, 12, 0); break
    case 'chair': c.fillStyle = '#5a4640'; c.beginPath(); c.roundRect(-24, -44, 48, 34, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-26, -78, 16, 62, 7); c.fill(); c.stroke(); line(-18, -10, -18, 0, 18, -10, 18, 0); c.fillStyle = '#e9c46a'; c.fillRect(33, -28, 3, 8); box(30, -20, 9, 20); glow(60, 'rgba(230,180,90,.35)', -30); break
    case 'radio': box(-24, -40, 48, 9, WOOD); line(-20, -31, -20, 0, 20, -31, 20, 0, 10, -66, 26, -104); box(-19, -66, 38, 26, '#3f4448'); c.beginPath(); c.arc(-7, -53, 7, 0, 7); c.stroke(); c.fillStyle = Math.sin(t * 4) > 0 ? '#d0463e' : '#5a2522'; c.fillRect(9, -60, 4, 4); break
    case 'rubble': {                                       // bàn ghế, ván, gạch vụn chất đống
      const pal = ['#2a2623', '#3a3029', '#4a3c30', '#332f2e', '#53463a']
      c.lineWidth = 1.2; c.strokeStyle = '#6b6156'
      for (let i = 0; i < 26; i++) {
        const k = i / 26, w = 34 + noise(i) * 40, hh = 9 + noise(i + 4) * 17, px = (noise(i + 8) - .5) * 92 * (1 - k * .72), py = -6 - k * 122 - noise(i + 2) * 8
        c.save(); c.translate(px, py); c.rotate((noise(i + 12) - .5) * 1.5); c.fillStyle = pal[i % 5]; c.fillRect(-w / 2, -hh / 2, w, hh); c.strokeRect(-w / 2, -hh / 2, w, hh); c.restore()
      }
      c.strokeStyle = '#8b8073'; c.lineWidth = 3; line(-30, -92, -44, -138, -10, -100, -22, -146, -44, -138, -22, -146, 26, -70, 46, -104, 38, -44, 58, -76)
      c.fillStyle = '#26231f'; for (let i = 0; i < 16; i++) { const r = 4 + noise(i + 60) * 7; c.beginPath(); c.arc((noise(i + 40) - .5) * 124, -r * .6, r, 0, 7); c.fill() }
      break }
  }
  c.restore()
}

// ---- Biểu tượng ----------------------------------------------------------------------
const P: Record<string, string> = {
  box: 'M-7-3h14v9h-14zM-7-3l2-4h10l2 4M-2 0h4', hide: 'M-8 0q8-8 16 0q-8 8-16 0M-7 7l14-14', event: 'M0-8v9M0 5v2', exit: 'M-6-8h9v16h-9zM0 0h9M6-3l3 3l-3 3', lock: 'M-6-1h12v8h-12zM-4-1v-3a4 4 0 0 1 8 0v3', dig: 'M-7 7l9-9M0-5l5-3l4 4l-3 5z',
  door: 'M0-8l7 3c0 6-2 10-7 13c-5-3-7-7-7-13z', stash: 'M-7-7h14v14h-14zM0-7v14M-3-1v2M3-1v2', play: 'M-3 5v-11l8-2v11M-3 5a2.5 2 0 1 1-5 0a2.5 2 0 1 1 5 0M5 3a2.5 2 0 1 1-5 0a2.5 2 0 1 1 5 0', bench: 'M-7 7l8-8M-2-5l3-3l6 6l-3 3z', sink: 'M0-8c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10', mat: 'M-6-5h6l-6 7h6M2 0h5l-5 6h5', stove: 'M-7-1h14v3a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5zM-9-1h18M-3-4v-3M2-4v-3', chair: 'M0-4c-2-2-5-2-7-1v10c2-1 5-1 7 1c2-2 5-2 7-1v-10c-2-1-5-1-7 1v10', radio: 'M0 0v8M-4-4a6 6 0 0 0 0 7M4-4a6 6 0 0 1 0 7M-7-7a10 10 0 0 0 0 13M7-7a10 10 0 0 1 0 13', cot: 'M-7 5v-9M-7 2h14v3M-4 2v-3h11v3',
  talk: 'M-8-6h16v10h-9l-4 4v-4h-3z', fist: 'M-6 6v-9h3v-3h3v2h3v2h3v8z', eye: 'M-8 0q8-8 16 0q-8 8-16 0M-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0', cam: 'M-8-4h10v8h-10zM2-1l6-3v8l-6-3', search: 'M-2-2m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M2 2l5 5',
}
const paths: Record<string, Path2D> = {}
export function icon(c: Ctx, k: string, x: number, y: number, o: { col?: string; bg?: string; r?: number; prog?: number } = {}) {
  const r = o.r ?? 15; c.save(); c.translate(x, y)
  c.fillStyle = o.bg ?? 'rgba(14,13,17,.82)'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = o.col ?? '#d8d1c1'; c.lineWidth = 1.1; c.globalAlpha = .7; c.stroke(); c.globalAlpha = 1
  c.lineWidth = 1.7; c.lineCap = 'round'; c.lineJoin = 'round'; const s = r / 15; c.scale(s, s); c.stroke(paths[k] ??= new Path2D(P[k])); c.scale(1 / s, 1 / s)
  if (o.prog !== undefined) { c.lineWidth = 3.4; c.strokeStyle = '#e8e2d4'; c.beginPath(); c.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + o.prog * Math.PI * 2); c.stroke() }
  c.restore()
}
export function vignette(c: Ctx, W: number, HH: number, a: number, col = '0,0,0') { const g = c.createRadialGradient(W / 2, HH / 2, Math.min(W, HH) * .35, W / 2, HH / 2, Math.max(W, HH) * .68); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = g; c.fillRect(0, 0, W, HH) }
