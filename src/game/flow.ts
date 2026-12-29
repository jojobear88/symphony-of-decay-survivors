import { LOC } from './maps.ts'
import { wipeEnding } from './endings.ts'
import { unlock } from './meta.ts'
import { bagText, checkFalls, clamp, endNight, living } from './state.ts'
import { closeEvent, lockedNight, morningQueue, nightQueue, openEvent } from './events/index.ts'
import { Night, tripReport } from './night.ts'
import type { G } from './types.ts'

/** Điều phối các pha: báo cáo sáng → ngày → phân công → đêm → báo cáo. */
export function finishGame(g: G, id: string) { g.ending = id; g.phase = 'end'; g.event = undefined; g.queue = []; unlock(id) }
function check(g: G): boolean {
  if (g.phase === 'end') return true
  if (g.ending) { finishGame(g, g.ending); return true }
  if (!living(g).length && !g.queue.length) { finishGame(g, wipeEnding(g)); return true }
  return false
}
export function startDay(g: G) {
  if (check(g)) return
  g.phase = 'day'; g.hour = 8
  if (living(g).length) g.queue.push(...morningQueue(g))
  next(g)
}
/** Mở sự kiện kế tiếp trong hàng đợi. Trả về false nếu hết. */
export function next(g: G): boolean {
  if (g.event) return true
  const id = g.queue.shift()
  if (id) { openEvent(g, id); return true }
  return false
}
/** Sau khi đóng một sự kiện. night: phiên lục lọi đang mở (nếu có). */
export function dismiss(g: G, night?: Night | null) {
  closeEvent(g)
  if (g.ending) return void check(g)
  if (night && !night.over) return
  checkFalls(g)
  if (next(g)) return
  if (check(g)) return
  if (g.target && !g.people[g.scav!]?.alive) { g.target = undefined; g.scav = undefined }
  if (g.phase === 'night' && !night) { if (!g.target) endNight(g) }
}
export function confirmPlan(g: G) {
  g.phase = 'night'
  if (lockedNight(g)) { g.target = undefined; g.scav = undefined }
  for (const p of living(g)) if (p.order === 'none') p.order = 'sleep'
  g.queue.push(...nightQueue(g))
  if (!next(g) && !g.target) endNight(g)
}
/** Khép lại chuyến lục lọi, rồi trôi qua phần đêm còn lại. */
export function afterNight(g: G, n: Night) {
  const text = n.over === 'home' || n.over === 'late' ? tripReport(n.over, n.who.id, LOC[g.target!].name, bagText(g.carry)) : tripReport(n.over, n.who.id, '', '')
  const pend = [...g.queue]; g.queue = []
  endNight(g); g.report.unshift(text); g.queue.unshift(...pend)
}
export function resetPositions(g: G) {
  living(g).forEach((p, i) => { p.path = []; p.climb = false; p.f = i % 3 === 2 ? 0 : 1; p.x = clamp(p.f ? 720 + i * 62 : 660 + i * 60, 40, 1450); p.pose = 'idle'; p.idle = 1 + i })
}
