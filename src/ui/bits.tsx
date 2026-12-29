import type { ReactNode } from 'react'
import { CHARS, ITEMS, ITEM_IDS } from '../game/data.ts'
import { spriteOf, statusWords } from '../game/state.ts'
import type { Bag, CharId, G, ItemId, Person } from '../game/types.ts'

const IC: Record<ItemId, string> = {
  can: 'M5 6v12c0 2 14 2 14 0V6M5 6c0-2 14-2 14 0s-14 2-14 0M5 11c0 2 14 2 14 0', raw: 'M7 8c-4 5-3 12 5 12s9-7 5-12M7 8c2 2 8 2 10 0M8 8l-1-4h10l-1 4M11 13v2M14 15v1',
  meal: 'M3 11h18c0 6-4 9-9 9s-9-3-9-9M9 7c-1-2 1-2 0-4M14 7c-1-2 1-2 0-4', water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11', wood: 'M3 15l13-9 5 4-13 9zM3 15l5 4M8 19v-1M8 12l4 4',
  parts: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3', cloth: 'M4 6h16v10c-3 0-3 3-6 3H4zM14 19c0-3 2-3 6-3M7 10h9M7 13h6',
  bandage: 'M4 9l5-5 11 11-5 5zM10 12h4M12 10v4', pill: 'M5 13l8-8a4 4 0 0 1 6 6l-8 8a4 4 0 0 1-6-6M9 9l6 6', calm: 'M8 3h8v4H8zM7 7h10v13H7zM7 12h10M10 16h4',
  tea: 'M4 9h13v5a6 6 0 0 1-13 0zM17 10c4 0 4 5 0 5M3 21h15M8 6V3M12 6V4', sweet: 'M12 4a8 8 0 1 0 8 8c-3 0-4-2-4-4-3 0-4-2-4-4M9 11v1M13 15v1M9 16v.5', book: 'M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1M12 6v13',
  pick: 'M4 20L16 8c1-3 4-4 5-3s0 4-3 5M8 16l2 2', crowbar: 'M5 21L16 7c2-3 5-3 4 0M16 7l-2-2M5 21l-1-2', knife: 'M4 20l6-6M9 13L19 3c1 5-2 10-7 13z', pipe: 'M4 20L18 6M18 6l3-4M6 16l3 3M15 7l3 3', horn: 'M3 12h11c4 0 5-3 7-6v12c-2-3-3-6-7-6M7 9v6M10 9v6',
}
export const Ico = ({ k, s = 22 }: { k: ItemId; s?: number }) => <svg className={'ico c-' + ITEMS[k].cat} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={IC[k]} /></svg>
export const keys = (b: Bag) => ITEM_IDS.filter(k => (b[k] ?? 0) > 0)

export function ItemBtn({ k, n, onClick, title, off }: { k: ItemId; n: number; onClick?: () => void; title?: string; off?: boolean }) {
  return <button className="item" disabled={off} onClick={onClick} title={title ?? ITEMS[k].desc}><Ico k={k} s={26} /><b>{n}</b><span>{ITEMS[k].name}</span></button>
}
/** Ảnh mặt cắt từ sprite đứng, theo vị trí đầu của từng người. */
export function Face({ g, id, size = 56, sprite }: { g?: G; id: CharId; size?: number; sprite?: string }) {
  const p = g?.people[id], [hx, hy] = CHARS[id].head, z = size * 5.2, w = z * 169 / 300
  const src = sprite ?? (p ? spriteOf(g!, p) : id + '_normal')
  return <span className={'face' + (p && !p.alive ? ' gone' : '')} style={{ width: size, height: size, backgroundImage: `url(./who/${src}.webp)`, backgroundSize: `${w}px ${z}px`, backgroundPosition: `${size / 2 - hx * w}px ${size * .56 - hy * z}px` }} />
}
export const Status = ({ g, p }: { g: G; p: Person }) => <span className="status">{statusWords(g, p).slice(0, 3).map(s => <i key={s.t} className={'b' + s.bad}>{s.t}</i>)}</span>
export function Bars({ p }: { p: Person }) {
  return <dl className="bars">{([['Sức khỏe', p.hp], ['No bụng', p.food], ['Sức lực', p.rest], ['Tinh thần', p.san]] as [string, number][]).map(([l, v]) =>
    <div key={l} className={v < 25 ? 'low' : ''}><dt>{l}</dt><dd><i style={{ width: v + '%' }} /></dd></div>)}</dl>
}
export function Sheet({ title, onClose, children, wide, foot }: { title: ReactNode; onClose?: () => void; children: ReactNode; wide?: boolean; foot?: ReactNode }) {
  return <div className="scrim" onPointerDown={e => { if (e.target === e.currentTarget) onClose?.() }}><section className={'sheet' + (wide ? ' wide' : '')} role="dialog" aria-modal="true">
    <header><h2>{title}</h2>{onClose && <button className="x" onClick={onClose} aria-label="Đóng">×</button>}</header><div className="body">{children}</div>{foot && <footer>{foot}</footer>}</section></div>
}

/** Tổng phổ: sáu mươi ô nhịp, mỗi người một dòng kẻ. Dòng kẻ dừng ở ngày họ rời đi. */
export function Score({ g, upTo = g.day }: { g: G; upTo?: number }) {
  const W = 720, L = 74, R = 14, dy = 22, top = 20, n = g.order.length, h = top + n * dy + 18, x = (d: number) => L + (d - 1) / 59 * (W - L - R)
  return <svg className="score" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={`Tổng phổ 60 ngày, đang ở ngày ${upTo}`}>
    {[1, 10, 20, 30, 40, 50, 60].map(d => <g key={d}><line x1={x(d)} x2={x(d)} y1={top} y2={top + (n - 1) * dy + 2} className="bar" /><text x={x(d)} y={h - 3} className="num">{d}</text></g>)}
    {g.order.map((id, i) => {
      const p = g.people[id]!, c = CHARS[id], y = top + i * dy, from = g.marks.find(m => m.t === c.short + ' gia nhập')?.day ?? 1, end = p.alive ? Math.min(upTo, 60) : p.fateDay ?? upTo
      return <g key={id}>
        <text x={L - 10} y={y + 4} className={'who' + (p.alive ? '' : ' dead')}>{c.short}</text>
        <line x1={x(1)} x2={x(60)} y1={y} y2={y} className="staff" /><line x1={x(from)} x2={x(end)} y1={y} y2={y} stroke={c.color} strokeWidth="2.4" />
        {p.alive ? <g fill={c.color} stroke={c.color}><ellipse cx={x(end)} cy={y} rx="5" ry="3.8" transform={`rotate(-20 ${x(end)} ${y})`} /><line x1={x(end) + 4.6} x2={x(end) + 4.6} y1={y - 1} y2={y - 17} strokeWidth="1.4" /></g>
          : <g><rect x={x(end) - 4} y={y - 4.5} width="8" height="4.5" fill="#c0413b" /><title>{`Ngày ${end}: ${p.fate}`}</title></g>}
      </g>
    })}
  </svg>
}
