import { useEffect, useRef } from 'react'
import { walkTo } from '../game/day.ts'
import { SHELTER } from '../game/maps.ts'
import { GAP, H } from '../game/data.ts'
import type { SpotDef } from '../game/types.ts'
import { drawNight, drawShelter, fitCam, hitNight, hitShelter, toScreen, toWorld } from '../render/scenes.ts'
import { floorY, worldH, type Cam } from '../render/draw.ts'
import { S, emit, frame, set } from '../store.ts'

const clamp = (v: number, a: number, b: number) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v))
export function World() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext('2d')!
    let W = 0, HH = 0, dpr = 1, raf = 0, last = performance.now(), t = 0, cam: Cam | null = null, nightOf: unknown = null, zoom = 1, look = { x: 0, y: 0 }
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; HH = innerHeight; cv.width = W * dpr; cv.height = HH * dpr; cam = null }
    size(); addEventListener('resize', size)
    const bound = () => { const m = SHELTER[S.g!.scenario].map, k = cam!; k.x = clamp(k.x, W / 2 / k.z - 60, m.w + 60 - W / 2 / k.z); k.y = clamp(k.y, HH / 2 / k.z - 130 / k.z, worldH(m) + 200 / k.z - HH / 2 / k.z) }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt
      frame(dt)
      const g = S.g; if (!g) return
      const n = S.night
      if (n) {
        const m = n.loc.map, z = clamp(HH / 720, .66, 1.45), ty = floorY(m, n.me.f) - H / 2 + 6
        if (nightOf !== n) { nightOf = n; cam = { x: n.me.x, y: ty, z }; look = { x: 0, y: 0 } }
        if (n.me.path.length || n.act) look = { x: look.x * .93, y: look.y * .93 }
        const k = cam ??= { x: n.me.x, y: ty, z }, e = 1 - Math.exp(-dt * 4); k.z = z
        const gx = clamp(n.me.x + n.me.dir * 50 + look.x, W / 2 / z - 90, m.w + 90 - W / 2 / z), top = floorY(m, m.floors - 1) - H, bot = floorY(m, 0) + GAP
        k.x += (gx - k.x) * e; k.y += (clamp(ty + look.y, top + HH / 2 / z - 110 / z, bot - HH / 2 / z + 120 / z) - k.y) * e
        drawNight(c, n, k, W, HH, dpr, t)
      } else {
        if (nightOf || !cam) { nightOf = null; cam = fitCam(SHELTER[g.scenario].map, W, HH); if (W < HH) cam.x = 900; cam.z *= zoom; bound() }
        drawShelter(c, g, cam, W, HH, dpr, t, S.sel)
      }
    }
    raf = requestAnimationFrame(loop)

    const pts = new Map<number, { x: number; y: number }>(); let moved = 0, pinch = 0, tap = { t: 0, x: 0 }
    const down = (e: PointerEvent) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = 0; pinch = 0 }
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId); if (!p || !cam) return
      const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY
      if (moved < 9) return
      if (S.pop) set({ pop: null })
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch && !S.night) scale(d / pinch); pinch = d; return }
      if (S.night) { look.x = clamp(look.x - dx / cam.z, -700, 700); look.y = clamp(look.y - dy / cam.z, -320, 320) } else { cam.x -= dx / cam.z; cam.y -= dy / cam.z; bound() }
    }
    const scale = (k: number) => { const base = fitCam(SHELTER[S.g!.scenario].map, W, HH).z, nz = clamp(cam!.z * k, base * .8, base * 2.6); zoom = nz / base; cam!.z = nz; bound() }
    const up = (e: PointerEvent) => { const one = pts.size === 1; pts.delete(e.pointerId); if (one && moved < 9 && cam) click(e.clientX, e.clientY) }
    const click = (sx: number, sy: number) => {
      const g = S.g!, w = toWorld(cam!, W, HH, sx, sy), n = S.night
      if (S.pop) { set({ pop: null }); return }
      if (g.event) return
      if (n) {
        if (n.over || S.modal) return
        const now = performance.now(), dbl = now - tap.t < 330 && Math.abs(tap.x - sx) < 40; tap = { t: now, x: sx }
        const run = S.run || dbl, h = hitNight(n, w.x, w.y)
        if (h.npc && h.npc.d.kind !== 'friend' || h.npc?.d.talk) return set({ pop: { x: sx, y: sy, kind: 'npc', id: h.npc!.d.id } })
        if (h.door) return set({ pop: { x: sx, y: sy, kind: 'door', id: h.door.id } })
        if (h.spot) n.use(h.spot as SpotDef, run); else if (h.at) n.moveTo(h.at[0], h.at[1], run)
        return emit()
      }
      if (g.phase !== 'day') return
      const h = hitShelter(g, w.x, w.y)
      if (!S.sel) { if (h.p) set({ sel: h.p }); else if (h.s?.type === 'stash') set({ modal: 'stash' }); else if (h.s) set({ pop: { x: sx, y: sy, kind: 'station', id: h.s.id } }); return }
      if (h.p && h.p !== S.sel) return set({ pop: { x: sx, y: sy, kind: 'person', id: h.p } })
      if (h.s?.type === 'stash') return set({ modal: 'stash' })
      if (h.s) return set({ pop: { x: sx, y: sy, kind: 'station', id: h.s.id } })
      if (h.p) return set({ pop: { x: sx, y: sy, kind: 'person', id: h.p } })
      if (h.at) { walkTo(g, S.sel, h.at[0], h.at[1]); emit() }
    }
    const wheel = (e: WheelEvent) => { if (!S.night && cam) scale(e.deltaY < 0 ? 1.1 : .9) }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => pts.delete(e.pointerId)); cv.addEventListener('wheel', wheel, { passive: true })
    if (import.meta.env.DEV) Object.assign(window, { at: (x: number, f: number, up = 40) => { const m = S.night ? S.night.loc.map : SHELTER[S.g!.scenario].map; return toScreen(cam!, W, HH, x, floorY(m, f) - up) } })
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])
  return <><canvas ref={ref} className="world" /><div className={'vig' + (S.night ? ' n' : '')} /></>
}
