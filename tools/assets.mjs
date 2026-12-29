// Chuyển tài nguyên từ game gốc (../game) sang public/. Chạy: npm run assets
import sharp from 'sharp'
import fs from 'node:fs'
import { Mp3Encoder } from '@breezystack/lamejs'

const SRC = new URL('../../game/', import.meta.url), OUT = new URL('../public/', import.meta.url), ART = decodeURIComponent(new URL('../art/', import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1')
const src = p => decodeURIComponent(new URL(encodeURI(p).replace(/'/g, '%27'), SRC).pathname).replace(/^\/([A-Z]:)/, '$1')
const out = p => decodeURIComponent(new URL(p, OUT).pathname).replace(/^\/([A-Z]:)/, '$1')
for (const d of ['bg', 'cg', 'who', 'doll', 'audio', 'font']) fs.mkdirSync(out(d), { recursive: true })

// ---- Phòng: bản tối (d), bản có đèn (l) ------------------------------------
const L = 'images/light/', N = 'images/no_light/'
const BG = {
  art: ['Arts Room Night'], stage: ['Auditorium1 Night'], seats: ['Auditorium2 Night'], bath: ['bg bathroom_4', 'bg bathroom_3'],
  cafe: ['bg cafeteria_3', 'bg cafeteria_2'], locker: ['bg changing_room_4', 'bg changing_room_3'], class: ['bg classroom_4', 'bg classroom_3'],
  gym: ['bg gym_4', 'bg gym_3'], hall2: ['bg pasillo_4', 'bg pasillo_2'], stairs: ['bg stairs_4', 'bg stairs_3'], corridor: ['Corridor Night'],
  yard1: ['Courtyard1 Night'], yard2: ['Courtyard2 Night'], gate: ['Gate Night', 'Gate Night Night Light'], hall: ['Hall Night'],
  kitchen: ['Home Economics Room Night'], infirm: ['Infirmary Night'], library: ['Library Night'], pool1: ['Pool1 Night'], pool2: ['Pool2 Night'],
  principal: ["Principal's Office Night"], refec: ['Refectory Night'], salon: ['Salon 3', 'Salon 2'], lab: ['Science Laboratory Room Night'],
  council: ['Student Council Room Night'], teachers: ["Teachers' Room Night"],
}
const bg = (f, o, fn = x => x) => fn(sharp(src(f)).resize(960, 540, { fit: 'cover' })).webp({ quality: 74 }).toFile(out(o))
// Chạy tất cả, hoặc một nhóm: node tools/assets.mjs bg | cg | who | audio
const only = process.argv[2], want = g => !only || only === g
const all = (list, fn) => Promise.all([...list].map(fn))

if (want('bg')) {
await all(Object.entries(BG), async ([k, [d, l]]) => {
  await bg(N + d + '.png', `bg/${k}_d.webp`)
  const lf = L + (l ?? d + ' Light') + '.png'
  await bg(lf, `bg/${k}_l.webp`)
})
// Ban ngày của nơi trú ẩn: khử sắc xanh đêm, nâng sáng
await all(['bath', 'stairs', 'class', 'locker', 'hall2', 'art', 'gym', 'council', 'infirm', 'salon'], k =>
  bg(L + (BG[k][1] ?? BG[k][0] + ' Light') + '.png', `bg/${k}_day.webp`, s => s.modulate({ brightness: 1.25, saturation: 0.3 }).tint({ r: 214, g: 208, b: 196 })))
await all([['morning', 'day'], ['noon', 'noon'], ['evening', 'eve'], ['night', 'd']], ([a, b]) => bg(`images/bg music_room_${a}.png`, `bg/music_${b}.webp`))
await bg('images/bg music_room_evening.png', 'bg/music_l.webp')
}

if (want('cg')) await all(Object.entries({ promo_before: 'memory', promo_after: 'decay', cg1: 'loa', cg2: 'linh_hands', cg3: 'cuong', cg4: 'phi_memory', cg5: 'heli', cg6: 'heli_purple', bonus: 'encore' }), ([a, b]) =>
  sharp(src(`images/cg/${a}.webp`)).resize(1440).webp({ quality: 76 }).toFile(out(`cg/${b}.webp`)))

// ---- Nhân vật ---------------------------------------------------------------
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2
  let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l] }
const rgb = (h, s, l) => { h = ((h % 360) + 360) % 360; s = Math.min(1, Math.max(0, s)); l = Math.min(1, Math.max(0, l)); const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255] }
const chroma = (s, l) => s * (1 - Math.abs(2 * l - 1))
const isFur = (h, s, l = .5) => h > 14 && h < 50 && s > .28 && chroma(s, l) > .2
const isShirt = (s, l, y) => y > 385 && y < 700 && l > .3 && chroma(s, l) <= .2
const isNavy = (h, s, l) => h > 195 && h < 260 && s > .08 && l < .55
// Biến thể: nhân vật mới được tô lại từ sprite gốc cho cùng một nét vẽ
const VAR = {
  mm: ['fl', (h, s, l, x, y) => y > 340 && (h < 25 || h > 340) && l > .3 && s > .2 ? [205, s * .42, l * .82] : isFur(h, s, l) ? [28, s * .28, l * 1.12] : l < .2 && y < 420 ? [22, .38, l * 1.7 + .07] : [h, s, l]],
  ha: ['fl', (h, s, l, x, y) => y > 340 && (h < 25 || h > 340) && l > .3 && s > .2 ? [100, s * .2, l * .55] : isFur(h, s, l) ? [215, s * .16, l * .95] : l < .2 && y < 420 ? [215, .1, l * 1.5 + .3] : [h, s, l]],
  vy: ['fl', (h, s, l, x, y) => y > 340 && (h < 25 || h > 340) && l > .3 && s > .2 ? [350, .1, l * .42] : isFur(h, s, l) ? [36, s * .2, Math.min(.92, l * 1.45)] : [h, s, l]],
  td: ['lp', (h, s, l, x, y) => isFur(h, s, l) ? [205, s * .22, Math.min(.86, l * 1.35)] : isNavy(h, s, l) ? [140, s * .7, l * 1.05] : [h, s, l]],
  sa: ['lp', (h, s, l, x, y) => isFur(h, s, l) ? [40, s * .8, Math.min(.85, l * 1.3)] : isNavy(h, s, l) ? [42, .62, l * 1.7 + .1] : [h, s, l]],
  hk: ['az', (h, s, l, x, y) => isFur(h, s, l) ? [230, s * .16, l * .52] : isNavy(h, s, l) ? [h, .04, l * .7] : isShirt(s, l, y) ? [0, .5, l * .42] : [h, s, l]],
  ch: ['az', (h, s, l, x, y) => isFur(h, s, l) ? [24, s * .5, l * .62] : isNavy(h, s, l) ? [165, .2, l * 1.1] : [h, s, l]],
  qn: ['az', (h, s, l, x, y) => isFur(h, s, l) ? [32, s * .32, l * .95] : isShirt(s, l, y) ? [212, .4, l * .55] : [h, s, l]],
  dh: ['zb', (h, s, l, x, y) => h > 185 && h < 235 && s > .25 && y > 190 ? [4, s * .95, l * .82] : y < 212 || (y > 480 && (x < 235 || x > 345) && !(h > 200 && h < 262 && chroma(s, l) > .045)) ? [24, .34, l * .62] : [h, s, l]],
}
async function recolor(file, fn) {
  const { data, info } = await sharp(src(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0, p = 0; i < data.length; i += 4, p++) { if (!data[i + 3]) continue
    const [r, g, b] = rgb(...fn(...hsl(data[i], data[i + 1], data[i + 2]), p % info.width, Math.floor(p / info.width)))
    data[i] = r; data[i + 1] = g; data[i + 2] = b }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
}
// Trò chơi coi mọi rối giấy (doll/) đều quay mặt sang PHẢI. Sprite nào vẽ quay trái thì lật ở đây; ảnh lớn (who/) giữ nguyên.
const RIGHT = new Set(['cc', 'guard', 'soldier', 'mm', 'ha', 'td', 'hk', 'ch', 'qn', 'vy', 'banh'])
const drawn = fs.existsSync(ART) ? Object.fromEntries(fs.readdirSync(ART).filter(f => /\.(png|webp)$/i.test(f)).map(f => [f.replace(/\.\w+$/, '').toLowerCase(), ART + f])) : {}
const box = async b => { const { info } = await sharp(b).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).toBuffer({ resolveWithObject: true }); return { x: -info.trimOffsetLeft, y: -info.trimOffsetTop, w: info.width, h: info.height } }
// Chiều cao của ảnh "normal" trong khung cao 400; trạng thái khác giữ cùng tỉ lệ, nên cụp tai không làm người to ra
const TALL = { az: 311, lp: 314, fl: 374, cc: 379, zb: 378, mm: 352, td: 308, hk: 345, ch: 264, sa: 230, ha: 372, qn: 322, dh: 388, vy: 368, sec: 376, sen: 372, mai: 340, na: 206, vinh: 318, pat: 320, stu: 318, banh: 368, npc_guard: 376, npc_mob: 348, npc_soldier: 376 }
const CW = 922, CH = 1640
/** Đặt ảnh mới vào khung chung: đúng chiều cao, hai bàn chân ở giữa (đuôi dài không làm lệch), nên ảnh gốc to nhỏ thế nào cũng được. */
async function fit(file, name) {
  const st = await sharp(file).ensureAlpha().stats(); if (st.isOpaque || st.channels[3].min > 8) throw new Error(file + ': ảnh chưa tách nền')
  const src = await sharp(file).ensureAlpha().png().toBuffer(), a = await box(src), id = name.startsWith('npc_') ? name : name.split('_')[0]
  const base = drawn[id + '_normal'], h = Math.round(TALL[id] / 400 * CH * (base ? a.h / (await box(base)).h : 1))
  const { data, info } = await sharp(src).extract({ left: a.x, top: a.y, width: a.w, height: a.h }).resize({ height: h }).png().toBuffer({ resolveWithObject: true })
  const low = await box(await sharp(data).extract({ left: 0, top: Math.floor(h * .94), width: info.width, height: h - Math.floor(h * .94) }).png().toBuffer())
  const left = Math.max(0, Math.min(CW - info.width, Math.round(CW / 2 - low.x - low.w / 2)))
  if (info.width > CW) throw new Error(file + ': ảnh quá rộng so với chiều cao')
  return sharp({ create: { width: CW, height: CH, channels: 4, background: '#0000' } }).composite([{ input: data, left, top: Math.round(CH * .98) - h }]).png().toBuffer()
}
const used = new Set()
const emit = async (im, name) => { let buf = await im.png().toBuffer(), left = !RIGHT.has(name.replace('npc_', '').split('_')[0])
  // Ảnh mới: đúng trạng thái nếu có, không thì tạm dùng ảnh "normal" mới của người đó
  const k = name.split('_')[0], own = drawn[name] ?? (name.endsWith('_cry') ? drawn[k + '_tired'] : undefined) ?? drawn[k + '_normal']; if (own) { buf = await fit(own, name); left = true; if (drawn[name]) used.add(name) }
  await sharp(buf).resize({ height: 820 }).webp({ quality: 82 }).toFile(out(`who/${name}.webp`))
  await sharp(buf).flop(left).resize({ height: 400 }).modulate({ saturation: .72 }).webp({ quality: 84 }).toFile(out(`doll/${name}.webp`)) }
const ST = ['normal', 'tired', 'starved', 'mad', 'serum', 'cry']
if (want('who')) {
const jobs = []
for (const k of ['az', 'lp', 'fl', 'cc']) for (const s of ST) jobs.push([emit, () => sharp(src(`images/states/${k}_${s}.webp`)), `${k}_${s}`])
for (const s of ['normal', 'captive', 'dying']) jobs.push([emit, () => sharp(src(`images/states/zb_${s}.webp`)), `zb_${s}`])
for (const [k, [b, fn]] of Object.entries(VAR)) for (const s of b === 'zb' || k === 'vy' ? ['normal'] : ['normal', 'tired', 'starved', 'mad', 'cry'])
  jobs.push([emit, async () => (await recolor(`images/states/${b}_${s}.webp`, fn)).flop(k !== 'dh' && k !== 'sa'), `${k}_${s}`])
for (const n of ['guard', 'kid1', 'kid2', 'mob', 'soldier']) jobs.push([emit, () => sharp(src(`images/states/npc_${n}.webp`)), `npc_${n}`])
// NPC chưa có hình riêng: bóng mờ dựng tạm từ dáng có sẵn
const shade = (h, s, l) => [228, .13, .2 + l * .3]
for (const [k, b] of Object.entries({ sen: 'zb', sec: 'zb', mai: 'fl', na: 'lp', vinh: 'az', pat: 'lp', stu: 'az', banh: 'cc' })) jobs.push([emit, () => recolor(`images/states/${b}_normal.webp`, shade), k + '_normal'])
await all(jobs, async ([f, im, name]) => f(await im(), name))
const odd = Object.keys(drawn).filter(k => !used.has(k)); if (used.size) console.log('Đã dùng ảnh mới:', [...used].join(', ')); if (odd.length) console.log('Tên không khớp danh sách:', odd.join(', '))
}

// ---- Âm thanh: wav -> mp3 ----------------------------------------------------
if (want('audio')) for (const f of fs.readdirSync(src('audio')).filter(f => f.endsWith('.wav'))) {
  const b = fs.readFileSync(src('audio/' + f)); let o = 12, fmt, pcm
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4)
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), rate: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }
    if (id === 'data') pcm = b.subarray(o + 8, o + 8 + n); o += 8 + n + (n & 1) }
  if (fmt.bits !== 16) throw new Error(f + ' không phải 16 bit')
  const all = new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~1)))
  const enc = new Mp3Encoder(fmt.ch, fmt.rate, 80), parts = []
  const chan = c => fmt.ch === 1 ? all : all.filter((_, i) => i % 2 === c); const l = chan(0), r = fmt.ch === 2 ? chan(1) : undefined
  for (let i = 0; i < l.length; i += 1152) parts.push(Buffer.from(enc.encodeBuffer(l.subarray(i, i + 1152), r?.subarray(i, i + 1152))))
  parts.push(Buffer.from(enc.flush())); fs.writeFileSync(out('audio/' + f.replace('.wav', '.mp3')), Buffer.concat(parts))
}
