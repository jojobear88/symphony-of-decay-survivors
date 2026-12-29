/** Nhạc nền có chuyển tiếp mờ dần, và hiệu ứng một lần. */
const KEY = 'sod-survivors-vol'
const ONCE = new Set(['bang', 'chord', 'heart', 'heli', 'hit', 'siren', 'snap', 'static', 'step'])
let vol = +(localStorage.getItem(KEY) ?? .7), cur = '', el: HTMLAudioElement | null = null, ready = false
const fading = new Set<HTMLAudioElement>()
export const volume = () => vol
export function setVolume(v: number) { vol = v; localStorage.setItem(KEY, String(v)); if (el) el.volume = v * .55 }
const start = () => { if (el && ready && vol >= 0) void el.play().catch(() => {}) }
export function unlockAudio() { if (ready) return; ready = true; start() }
export function bgm(name: string) {
  if (name === cur) return
  cur = name
  if (el) { const old = el; fading.add(old); const id = setInterval(() => { old.volume = Math.max(0, old.volume - .05); if (old.volume <= 0) { old.pause(); old.src = ''; clearInterval(id); fading.delete(old) } }, 60) }
  el = null
  if (!name) return
  el = new Audio(`./audio/${name}.mp3`); el.loop = true; el.volume = vol * .55; start()
}
export function sfx(name?: string, v = 1) {
  if (!name || !ready || !vol || !ONCE.has(name)) return
  const a = new Audio(`./audio/${name}.mp3`); a.volume = Math.min(1, vol * v); void a.play().catch(() => {})
  if (name === 'siren' || name === 'static' || name === 'heli' || name === 'heart') setTimeout(() => a.pause(), 6000)
}
document.addEventListener('visibilitychange', () => { if (document.hidden) el?.pause(); else start() })
