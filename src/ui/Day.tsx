import { useEffect } from 'react'
import { cancel, eat, jobLabel, personActions, share, stationActions, toasts, type Action } from '../game/day.ts'
import { CHARS, ITEMS, STATIONS } from '../game/data.ts'
import { foodUnits, living, raidChance, short } from '../game/state.ts'
import type { CharId, G, ItemId } from '../game/types.ts'
import { emit, set, useStore } from '../store.ts'
import { Bars, Face, Ico, ItemBtn, Sheet, Status } from './bits.tsx'

export const clock = (h: number) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`
export const riskWord = (g: G) => { const r = raidChance(g); return r < 12 ? 'thấp' : r < 30 ? 'vừa' : r < 55 ? 'cao' : 'rất cao' }
const hint = (g: G, sel: CharId | null) => g.day > 2 && g.day !== 31 ? '' : !sel ? 'Chạm vào một người để chọn. Chạm vào đồ vật hoặc người khác để giao việc.' : g.hour > 17 ? 'Trời sắp tối. Mở tủ đồ chung để chia bữa trước khi phân công ban đêm.' : `${short(sel)} đang chờ việc: hứng nước, dựng bếp ở bàn mộc, dọn đống đổ nát, hoặc trò chuyện.`

export function DayHud() {
  const s = useStore(), g = s.g!, sel = s.sel && g.people[s.sel]
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (g.event || s.modal) return; if (e.key === ' ') { e.preventDefault(); set({ paused: !s.paused }) } if (e.key === '1' || e.key === '2') set({ speed: e.key === '1' ? 1 : 3, paused: false }); if (e.key === 'Escape') set({ sel: null, pop: null }) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })
  const now = Date.now(), notes = toasts.filter(t => now - t.at < 5000)
  return <>
    <div className="top">
      <div className="date"><strong>Ngày {g.day}</strong><span>{clock(g.hour)}</span><i className="sun"><i style={{ width: (g.hour - 8) / 12 * 100 + '%' }} /></i></div>
      <button className="stock" onClick={() => set({ modal: 'stash' })} title="Mở tủ đồ chung">
        <span title="Khẩu phần còn lại"><Ico k="can" /><b className={foodUnits(g) < living(g).length ? 'low' : ''}>{Math.floor(foodUnits(g))}</b></span>
        {(['water', 'wood', 'parts', 'cloth', 'bandage', 'pill'] as ItemId[]).map(k => <span key={k} title={ITEMS[k].name}><Ico k={k} /><b className={g.items[k] ? '' : 'nil'}>{g.items[k]}</b></span>)}
      </button>
      <div className="ctl">
        <button className={s.paused ? 'on' : ''} onClick={() => set({ paused: !s.paused })} aria-label="Tạm dừng">❚❚</button>
        <button className={!s.paused && s.speed === 1 && !s.ff ? 'on' : ''} onClick={() => set({ paused: false, speed: 1, ff: false })}>1×</button>
        <button className={!s.paused && s.speed === 3 && !s.ff ? 'on' : ''} onClick={() => set({ paused: false, speed: 3, ff: false })}>3×</button>
        <button className={s.ff ? 'on' : ''} onClick={() => set({ paused: false, ff: !s.ff, pop: null })}>Đến tối</button>
        <button onClick={() => set({ modal: 'menu' })} aria-label="Trình đơn">☰</button>
      </div>
    </div>
    <div className="notes" aria-live="polite">{notes.map(t => <p key={t.at + t.t}>{t.t}</p>)}{!notes.length && hint(g, s.sel) && <p className="hint">{hint(g, s.sel)}</p>}{s.paused && <p>Đang tạm dừng</p>}</div>
    <div className="crew">
      {living(g).map(p => <button key={p.id} className={'card' + (s.sel === p.id ? ' sel' : '')} style={{ '--c': CHARS[p.id].color } as object} onClick={() => set(s.sel === p.id ? { modal: 'person' } : { sel: p.id, pop: null })}>
        <Face g={g} id={p.id} size={54} /><span className="nm">{CHARS[p.id].short}</span><Status g={g} p={p} />
        <span className="job">{p.job ? <><i style={{ width: (p.job.started ? 1 - p.job.left / p.job.total : 0) * 100 + '%' }} />{jobLabel(p.job)}</> : 'Rảnh'}</span></button>)}
    </div>
    {sel && <aside className="who"><b>{CHARS[sel.id].name}</b><Bars p={sel} />
      <div className="row"><button onClick={() => set({ modal: 'person' })}>Hồ sơ</button>{sel.job && <button onClick={() => { cancel(g, sel); sel.path = []; emit() }}>Dừng việc</button>}<button onClick={() => set({ sel: null })}>Bỏ chọn</button></div></aside>}
  </>
}
export function Popup({ x, y, title, desc, acts }: { x: number; y: number; title: string; desc?: string; acts: (Omit<Action, 'id'> & { id: string })[] }) {
  const w = 290, left = Math.max(10, Math.min(innerWidth - w - 10, x - w / 2)), up = y > innerHeight * .5
  return <div className="pop" style={{ left, width: w, ...(up ? { bottom: innerHeight - y + 14, maxHeight: y - 24 } : { top: y + 14, maxHeight: innerHeight - y - 24 }) }}>
    <h3>{title}</h3>{desc && <p>{desc}</p>}
    {acts.map(a => <button key={a.id} disabled={!a.ok} onClick={() => { set({ pop: null }); a.run(); emit() }}><span>{a.label}</span>{a.sub && <small>{a.sub}</small>}</button>)}
  </div>
}
export function DayPopup() {
  const s = useStore(), g = s.g!, p = s.pop
  if (!p) return null
  if (p.kind === 'station') {
    const st = g.stations.find(q => q.id === p.id); if (!st) return null
    const d = STATIONS[st.type], sel = s.sel
    return <Popup x={p.x} y={p.y} title={d.name} desc={sel ? d.desc : d.desc + ' Hãy chọn một người trước.'} acts={sel ? stationActions(g, sel, st).map(a => ({ ...a, sub: a.sub })) : living(g).filter(q => !q.job).slice(0, 7).map(q => ({ id: q.id, label: 'Chọn ' + short(q.id), ok: true, run: () => set({ sel: q.id, pop: p }) }))} />
  }
  if (p.kind === 'person') {
    const to = p.id as CharId, me = s.sel!, self = me === to
    return <Popup x={p.x} y={p.y} title={self ? CHARS[to].name : `${short(me)} và ${short(to)}`} acts={[...(self ? [] : [{ id: 'sel', label: 'Chuyển sang điều khiển ' + short(to), ok: true, run: () => set({ sel: to }) }]), ...personActions(g, me, to),
      { id: 'info', label: 'Xem hồ sơ', ok: true, run: () => set({ sel: to, modal: 'person' }) }]} />
  }
  return null
}
const FOOD: ItemId[] = ['meal', 'can', 'raw', 'sweet']
export function Stash({ night }: { night?: boolean }) {
  const s = useStore(), g = s.g!, close = () => set({ modal: '' })
  const cats: [string, ItemId[]][] = [['Đồ ăn, nước', ['meal', 'can', 'raw', 'water', 'sweet', 'tea']], ['Vật liệu', ['wood', 'parts', 'cloth', 'book']], ['Thuốc', ['bandage', 'pill', 'calm']], ['Dụng cụ', ['pick', 'crowbar', 'knife', 'pipe', 'horn']]]
  return <Sheet title="Tủ đồ chung" wide onClose={close} foot={!night && <><button className="go" onClick={() => { share(g, 45); emit() }}>Chia cho ai đang đói</button><button onClick={() => { share(g, 70); emit() }}>Cho tất cả ăn no</button></>}>
    <div className="stash"><div>{cats.map(([t, ks]) => <section key={t}><h4>{t}</h4><div className="items">{ks.filter(k => g.items[k] > 0).map(k => <ItemBtn key={k} k={k} n={g.items[k]} />)}{!ks.some(k => g.items[k] > 0) && <em>Không còn gì.</em>}</div></section>)}</div>
      <div className="feed"><h4>Chia bữa</h4>{living(g).map(p => <div key={p.id} className="eater"><Face g={g} id={p.id} size={40} /><div><b>{short(p.id)}</b><i className={'meter' + (p.food < 28 ? ' low' : '')}><i style={{ width: p.food + '%' }} /></i></div>
        <span className="row">{FOOD.map(k => <button key={k} disabled={!g.items[k] || p.food > 96} onClick={() => { eat(g, p.id, k); emit() }} title={`${ITEMS[k].name}: ${ITEMS[k].desc}`} aria-label={`${short(p.id)} ăn ${ITEMS[k].name}`}><Ico k={k} s={20} /></button>)}</span></div>)}</div></div>
  </Sheet>
}
export function PersonSheet() {
  const s = useStore(), g = s.g!, id = s.sel; if (!id) return null
  const p = g.people[id]!, c = CHARS[id]
  return <Sheet title={c.name} wide onClose={() => set({ modal: '' })}><div className="bio"><Face g={g} id={id} size={148} /><div><p className="role">{c.role}</p><p>{c.bio}</p><p className="trait">{c.trait}</p><Bars p={p} />
    <p className="dim">Túi {c.bag} ngăn. Gắn kết: {p.bond > 70 ? 'như người nhà' : p.bond > 45 ? 'tin tưởng' : p.bond > 22 ? 'quen biết' : 'xa cách'}. <Status g={g} p={p} /></p></div></div></Sheet>
}
