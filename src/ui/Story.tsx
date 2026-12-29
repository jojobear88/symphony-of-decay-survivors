import { useEffect, useRef, useState } from 'react'
import { CHARS } from '../game/data.ts'
import { charName, SPEAKERS } from '../game/events/index.ts'
import { spriteOf } from '../game/state.ts'
import type { CharId, G, Line } from '../game/types.ts'

export interface StoryProps { g: G; k: string; title?: string; bg?: string; cg?: string; lines: Line[]; fx?: string[]; choices?: { t: string; hint?: string; i: number }[]; onPick?: (i: number) => void; onEnd: () => void; endLabel?: string }
const spriteFor = (g: G, k: string) => { if (k in CHARS) { const p = g.people[k as CharId]; return p?.alive ? spriteOf(g, p) : k === 'dh' ? 'dh_normal' : k + '_tired' } return SPEAKERS[k]?.sprite }

/** Khung kể chuyện: cảnh phía sau, người nói bên cạnh, lời hiện dần từng dòng. */
export function Story(p: StoryProps) {
  const [n, setN] = useState(1), box = useRef<HTMLDivElement>(null), all = n >= p.lines.length
  useEffect(() => setN(1), [p.k])
  useEffect(() => { box.current?.scrollTo({ top: 1e5, behavior: 'smooth' }) }, [n, p.k])
  const next = () => { if (!all) setN(n + 1); else if (!p.choices?.length) p.onEnd() }
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { if ((e.target as HTMLElement).tagName === 'BUTTON') return; e.preventDefault(); next() } else if (all && p.choices && +e.key >= 1 && +e.key <= p.choices.length) p.onPick?.(p.choices[+e.key - 1].i) }
    addEventListener('keydown', key); return () => removeEventListener('keydown', key)
  })
  const vis = p.lines.slice(0, n), last = [...vis].reverse().find(l => typeof l !== 'string') as [string, string] | undefined, sp = last && spriteFor(p.g, last[0])
  return <div className="story" onClick={next}>
    <div className="scene" key={(p.cg ?? p.bg) + ''} style={{ ...(p.cg === 'memory' ? { backgroundSize: '124%', backgroundPosition: '55% 8%' } : {}), backgroundImage: `url(./${p.cg ? 'cg/' + p.cg : 'bg/' + (p.bg ?? 'corridor_d')}.webp)` }} />
    {sp && !p.cg && <img className="speaker" key={sp} src={`./who/${sp}.webp`} alt="" />}
    <div className="page"><div className="scroll" ref={box}>
      {p.title && <h2>{p.title}</h2>}
      {vis.map((l, i) => typeof l === 'string' ? <p key={p.k + i}>{l}</p> : <p key={p.k + i} className={'say' + (l[0] === 'loa' || l[0] === 'ht' ? ' loud' : '')}><b style={{ color: l[0] in CHARS ? CHARS[l[0] as CharId].color : SPEAKERS[l[0]]?.color }}>{charName(l[0])}</b>{l[1]}</p>)}
      {all && !!p.fx?.length && <ul className="fx">{p.fx.map((f, i) => <li key={i} className={f.includes('−') || /tăng$/.test(f) ? 'neg' : ''}>{f}</li>)}</ul>}
    </div>
      <div className="picks" onClick={e => e.stopPropagation()}>
        {all && p.choices?.length ? p.choices.map(c => <button key={c.i} className="choice" onClick={() => p.onPick?.(c.i)}>{c.t}{c.hint && <small>{c.hint}</small>}</button>)
          : <button className="go" onClick={next}>{all ? p.endLabel ?? 'Tiếp tục' : 'Đọc tiếp'}</button>}
      </div></div>
  </div>
}
