// Chỉ dùng khi chạy dev: công cụ chơi thử từ bảng điều khiển của trình duyệt.
import { S, frame, sync } from './store.ts'
const w = (ms: number) => new Promise(r => setTimeout(r, ms))
const B = (t: string) => [...document.querySelectorAll('button')].find(b => b.textContent!.includes(t))
const tap = (x: number, y: number) => { for (const t of ['pointerdown', 'pointerup']) document.querySelector('canvas')!.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true })) }
const clearEv = async () => { for (let i = 0; i < 60 && S.g?.event; i++) { ((document.querySelector('.choice') ?? B('Đọc tiếp') ?? B('Tiếp tục')) as HTMLElement).click(); await w(50) } }
const run = (sec: number) => { for (let i = 0; i < sec * 20 && !S.g?.event; i++) frame(.05); sync() }
const toNight = async () => { for (let i = 0; i < 40 && S.g?.phase === 'day'; i++) { S.ff = true; run(3); await clearEv() } }
Object.assign(window, { w, B, tap, clearEv, run, toNight })
