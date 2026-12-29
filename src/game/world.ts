import type { MapDef, RoomDef } from './types.ts'

export type Blocked = (doorId: string) => boolean
export const roomAt = (m: MapDef, x: number, f: number): RoomDef | undefined => m.rooms.find(r => r.f === Math.round(f) && x >= r.x && x < r.x + r.w)

/** Đi thẳng từ a đến b trên cùng tầng có bị chặn không? */
export function clear(m: MapDef, f: number, a: number, b: number, blocked: Blocked) {
  const lo = Math.min(a, b), hi = Math.max(a, b)
  if (m.doors.some(d => d.f === f && d.x > lo && d.x < hi && blocked(d.id))) return false
  let x = lo
  while (x < hi) { const r = roomAt(m, x, f); if (!r) return false; x = r.x + r.w }
  return true
}

/** Đường đi ngắn nhất qua cầu thang. Trả về các điểm [x, tầng], hoặc null nếu không tới được. */
export function findPath(m: MapDef, from: [number, number], to: [number, number], blocked: Blocked): [number, number][] | null {
  const nodes: [number, number][] = [from, to]
  for (const s of m.stairs) nodes.push([s.x, s.f], [s.x, s.f + 1])
  const dist = nodes.map(() => Infinity), prev = nodes.map(() => -1), done = nodes.map(() => false)
  dist[0] = 0
  for (;;) {
    let u = -1
    for (let i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i
    if (u < 0) return null
    if (u === 1) break
    done[u] = true
    for (let v = 1; v < nodes.length; v++) {
      if (done[v]) continue
      const [ax, af] = nodes[u], [bx, bf] = nodes[v]
      let d = Infinity
      if (af === bf && clear(m, af, ax, bx, blocked)) d = Math.abs(ax - bx)
      else if (ax === bx && Math.abs(af - bf) === 1 && u >= 2 && v >= 2 && (u >> 1) === (v >> 1)) d = 230
      if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; prev[v] = u }
    }
  }
  const out: [number, number][] = []
  for (let i = 1; i > 0; i = prev[i]) out.unshift(nodes[i])
  return out
}

export interface Mover { x: number; f: number; dir: 1 | -1; path: [number, number][]; climb: boolean }
/** Tiến theo path. Trả về true nếu còn đang đi. */
export function step(a: Mover, dist: number): boolean {
  while (dist > 0 && a.path.length) {
    const [tx, tf] = a.path[0]
    if (a.f !== tf) {
      a.climb = true; a.x = tx
      const df = tf - a.f, mv = dist / 230
      if (Math.abs(df) <= mv) { a.f = tf; dist -= Math.abs(df) * 230; a.climb = false } else { a.f += Math.sign(df) * mv; dist = 0 }
    } else {
      const dx = tx - a.x
      if (Math.abs(dx) > .5) a.dir = dx > 0 ? 1 : -1
      if (Math.abs(dx) <= dist) { a.x = tx; dist -= Math.abs(dx); a.path.shift() } else { a.x += Math.sign(dx) * dist; dist = 0 }
    }
  }
  if (!a.path.length) a.climb = false
  return a.path.length > 0
}
/** Đổi hướng giữa cầu thang: đi nốt tới tầng gần nhất trước. */
export function route(m: MapDef, a: Mover, to: [number, number], blocked: Blocked): boolean {
  let start: [number, number] = [a.x, a.f], pre: [number, number][] = []
  if (a.f % 1) { start = [a.x, Math.round(a.f)]; pre = [start] }
  const p = findPath(m, start, to, blocked)
  if (!p) return false
  a.path = [...pre, ...p]
  return true
}
