import { useEffect, useState } from 'react'
import { CHARS, ITEMS, ITEM_IDS } from '../game/data.ts'
import { LOC, LOCS, locsFor } from '../game/maps.ts'
import { lockedNight } from '../game/events/index.ts'
import { bestWeapon, foodUnits, guardPower, living, short, slots } from '../game/state.ts'
import { fair, rate, shop, swap, worth } from '../game/trade.ts'
import type { Bag, G, ItemId, LocId } from '../game/types.ts'
import { dropBag, emit, endTrip, goNight, newDay, order, set, useStore } from '../store.ts'
import { Face, Ico, ItemBtn, keys, Score, Sheet, Status } from './bits.tsx'
import { clock, Popup, riskWord } from './Day.tsx'

// Mặt bằng trường, đơn vị theo khung 100 × 62
const PLAN: Record<LocId, [number, number, number, number]> = {
  auditorium: [1, 1, 24, 17], council: [25, 1, 15, 12], teachers: [40, 1, 15, 12], principal: [55, 1, 14, 12], library: [69, 1, 30, 15], music: [1, 18, 18, 14], artroom: [1, 32, 18, 14], homeec: [1, 46, 18, 15],
  blockb: [69, 16, 14, 30], lab: [83, 16, 16, 15], infirmary: [83, 31, 16, 15], canteen: [19, 48, 24, 13], gym: [43, 48, 26, 13], pool: [69, 46, 30, 15],
}
const HOME = { music: 'music', art: 'artroom', blockc: 'gym' } as const
const DANGER = ['Yên tĩnh', 'Có thể gặp người', 'Nguy hiểm', 'Rất nguy hiểm']
const left = (g: G, id: LocId) => { const st = g.loc[id]; if (!st) return 'Chưa ai tới'; const b = LOC[id].spots.filter(s => s.kind === 'box'), r = b.filter(s => !st.seen[s.id] || Object.values(st.boxes[s.id] ?? {}).some(v => v)).length / b.length; return r > .6 ? 'Còn nhiều chỗ chưa lục' : r > .2 ? 'Còn vài chỗ' : 'Gần cạn' }

export function PlanScreen() {
  const s = useStore(), g = s.g!, lock = lockedNight(g), ps = living(g), who = g.scav && g.people[g.scav], here = locsFor(g.scenario), t = g.target && LOC[g.target]
  const cap = who ? CHARS[who.id].bag : 0, guards = ps.filter(p => p.order === 'guard'), gp = guardPower(g)
  const pick = (id: LocId) => { g.target = g.target === id ? undefined : id; emit() }
  const put = (k: ItemId, d: 1 | -1) => { const c = g.carry; if (d > 0) { if (!g.items[k] || slots({ ...c, [k]: (c[k] ?? 0) + 1 }) > cap) return; g.items[k]--; c[k] = (c[k] ?? 0) + 1 } else { c[k]!--; g.items[k]++; if (!c[k]) delete c[k] } emit() }
  const ready = !!t && !!who, go = () => { if (!ready) { g.target = undefined; if (g.scav) { g.people[g.scav]!.order = 'sleep'; g.scav = undefined } dropBag() } goNight() }
  return <div className="full plan"><header><h1>Đêm thứ {g.day}</h1><p>{lock ? 'Đêm nay không ai ra ngoài được.' : 'Ai ngủ, ai canh cửa, ai ra ngoài?'}</p></header>
    <div className="cols">
      <section><h2>Phân công</h2>
        {ps.map(p => <div key={p.id} className="duty"><Face g={g} id={p.id} size={46} /><div className="nm"><b>{short(p.id)}</b><Status g={g} p={p} /></div>
          <div className="seg">{(['sleep', 'guard', 'scav'] as const).map(o => <button key={o} disabled={o === 'scav' && lock} className={(p.order === 'none' ? 'sleep' : p.order) === o ? 'on' : ''} onClick={() => order(p.id, o)}>{{ sleep: 'Ngủ', guard: 'Canh', scav: 'Ra ngoài' }[o]}</button>)}</div></div>)}
        <p className="dim">Nguy cơ bị phá cửa: <b>{riskWord(g)}</b>. Cửa {g.door}/6. {guards.length ? `${guards.length} người canh${gp > 2.5 ? ', khá vững' : gp > 1 ? '' : ', hơi yếu'}.` : 'Không ai canh.'} Nệm: {g.stations.filter(q => q.type === 'mat').length} chỗ. Còn {Math.floor(foodUnits(g))} khẩu phần.</p>
        <button onClick={() => set({ modal: 'stash' })}>Mở tủ đồ, chia bữa</button>
      </section>
      {!lock && <section className="where"><h2>Đi đâu</h2>
        <div className="school">
          <span className="yard">Sân trường</span>
          {LOCS.map(l => { const [x, y, w, h] = PLAN[l.id], home = HOME[g.scenario] === l.id, ok = here.includes(l) && l.from <= g.day && !home
            return <button key={l.id} disabled={!ok} className={(home ? 'home ' : '') + (g.target === l.id ? 'on ' : '') + 'd' + l.danger} style={{ left: x + '%', top: y / .62 + '%', width: w + '%', height: h / .62 + '%' }} onClick={() => pick(l.id)}><b>{home ? 'Nơi trú ẩn' : l.name.replace('Phòng ', '').replace(/^./, c => c.toUpperCase())}</b>{ok ? <i>{'●'.repeat(l.danger)}</i> : !home && <small>{l.from > g.day ? 'ngày ' + l.from : ''}</small>}</button> })}
        </div>
        {t ? <div className="about"><h3>{t.name}</h3><p>{t.hint}. {DANGER[t.danger]}. {left(g, t.id)}.</p></div> : <p className="dim">Chạm vào một nơi trên mặt bằng. Chấm đỏ là mức nguy hiểm.</p>}
        {who && <div className="pack"><h3>Túi của {short(who.id)} <small>{slots(g.carry)}/{cap} ngăn</small></h3><div className="items">{keys(g.carry).map(k => <ItemBtn key={k} k={k} n={g.carry[k]!} onClick={() => put(k, -1)} title="Bỏ lại" />)}</div>
          <p className="dim">Chạm để mang theo dụng cụ hoặc đồ để đổi:</p><div className="items small">{ITEM_IDS.filter(k => g.items[k] > 0).sort((a, b) => +(ITEMS[b].cat === 'tool') - +(ITEMS[a].cat === 'tool')).map(k => <ItemBtn key={k} k={k} n={g.items[k]} onClick={() => put(k, 1)} />)}</div></div>}
      </section>}
    </div>
    <footer><button className="go" onClick={go}>{ready ? `Cho ${short(who!.id)} đi: ${t!.name}` : lock ? 'Đêm xuống' : 'Tắt đèn, không ai ra ngoài'}</button>{!ready && !lock && <span className="dim">{t ? 'Chọn ai ra ngoài.' : who ? 'Chọn nơi đến.' : ''}</span>}</footer>
  </div>
}

export function NightHud() {
  const s = useStore(), n = s.night!, g = s.g!, w = bestWeapon(g.carry), chase = n.npcs.some(x => x.state === 'chase'), hid = n.loc.spots.filter(q => q.kind === 'hide' && Math.abs(q.f - n.me.f) < .3).sort((a, b) => Math.abs(a.x - n.me.x) - Math.abs(b.x - n.me.x))[0]
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (g.event || s.modal) return; const d = { a: -1, ArrowLeft: -1, d: 1, ArrowRight: 1 }[e.key]; if (d) { n.moveTo(n.me.x + d * 130, Math.round(n.me.f), e.shiftKey || s.run) } if (e.key === 'Shift' && !e.repeat) set({ run: !s.run }); if (e.key === 'h' && hid) n.use(hid, true); if (e.key === 'Escape') { n.open = null; set({ pop: null }) } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })
  if (n.over) return <div className="scrim"><section className="sheet"><header><h2>{{ home: 'Về đến nơi', late: 'Trời sáng mất rồi', caught: 'Bị bắt', dead: 'Không trở về' }[n.over]}</h2></header><div className="body"><p>{n.over === 'home' ? `${short(n.who.id)} lách qua khe cửa, trải mọi thứ ra sàn.` : n.over === 'late' ? 'Phải chạy. Một nửa đồ rơi lại dọc hành lang.' : n.over === 'caught' ? n.note : `Hành lang nuốt mất ${short(n.who.id)}.`}</p><div className="items">{keys(g.carry).map(k => <ItemBtn key={k} k={k} n={g.carry[k]!} />)}</div></div><footer><button className="go" onClick={endTrip}>Chờ trời sáng</button></footer></section></div>
  return <>
    <div className="top"><div className="date"><strong>{clock(n.hour)}</strong><span>{n.loc.name}</span><i className={'sun' + (n.hour > 27.5 ? ' late' : '')}><i style={{ width: (n.hour - 22) / 7 * 100 + '%' }} /></i></div>
      <div className="stock"><span>{short(n.who.id)}</span><i className={'meter' + (n.who.hp < 35 ? ' low' : '')}><i style={{ width: n.who.hp + '%' }} /></i><span>Túi <b>{slots(g.carry)}/{n.def.bag}</b></span>{w && <span title={ITEMS[w].name}><Ico k={w} /></span>}{n.hidden && <em>Đang nấp</em>}{chase ? <em className="red">Bị đuổi</em> : n.siren > 0 ? <em className="red">Lính gác đang tới</em> : n.camHeat > .1 && <em className="red">Camera đang quét</em>}</div>
      <div className="ctl"><button className={s.run ? 'on' : ''} onClick={() => set({ run: !s.run })}>{s.run ? 'Đang chạy' : 'Đi khẽ'}</button>{hid && <button onClick={() => { n.use(hid, true); emit() }}>Nấp</button>}<button onClick={() => { n.use(n.spots().at(-1)!, s.run); emit() }}>Về</button><button onClick={() => set({ modal: 'menu' })} aria-label="Trình đơn">☰</button></div></div>
    <div className="notes night">{n.noteT > 0 && <p>{n.note}</p>}{n.hour > 27.6 && n.noteT <= 0 && <p>Gần 5 giờ sáng. Phải về trước khi trời sáng.</p>}{(n.st.visits < 2 && g.day < 4 && n.t < 26 && n.noteT <= 0) && <p className="hint">Chạm để đi khẽ, chạm hai lần để chạy. Chạm biểu tượng để lục đồ. Vòng tròn là tiếng động.</p>}</div>
    {n.open && <Loot />}{s.pop && <NightPopup />}{s.modal === 'trade' && <Trade />}
  </>
}
function Loot() {
  const s = useStore(), n = s.night!, g = s.g!, b = n.boxOf(n.open!), ks = keys(b), own = n.open!.owner && n.npcs.some(q => q.d.id === n.open!.owner && q.state !== 'dead')
  return <div className="loot"><section><h3>{n.open!.name}</h3>{own && <p className="red">Đồ này có chủ.</p>}<div className="items">{ks.map(k => <ItemBtn key={k} k={k} n={b[k]!} onClick={() => { n.take(k); emit() }} />)}{!ks.length && <em>Trống rỗng.</em>}</div></section>
    <section><h3>Túi <small>{slots(g.carry)}/{n.def.bag} ngăn</small></h3><div className="items">{keys(g.carry).map(k => <ItemBtn key={k} k={k} n={g.carry[k]!} onClick={() => { n.put(k); emit() }} title="Bỏ lại" />)}{!keys(g.carry).length && <em>Chưa có gì.</em>}</div></section>
    <footer>{ks.length > 0 && <button className="go" onClick={() => { n.takeAll(); if (!keys(n.boxOf(n.open!)).length) n.open = null; emit() }}>Lấy hết</button>}<button onClick={() => { n.open = null; emit() }}>Xong</button></footer></div>
}
function NightPopup() {
  const s = useStore(), n = s.night!, p = s.pop!
  if (p.kind === 'door') { const d = n.loc.map.doors.find(d => d.id === p.id)!; return <Popup x={p.x} y={p.y} title={n.doorState(d) === 'rubble' ? 'Lối đi bị vùi' : 'Cửa khóa'} desc={n.doorState(d) === 'rubble' && n.kid ? 'Người nhỏ có thể chui qua khe.' : undefined} acts={n.doorActions(d).map(a => ({ id: a.how, label: a.label, sub: a.sub, ok: a.ok, run: () => n.useDoor(d, a.how) }))} /> }
  const q = n.npcs.find(q => q.d.id === p.id); if (!q || q.state === 'dead') return null
  const w = bestWeapon(s.g!.carry)
  return <Popup x={p.x} y={p.y} title={q.d.name} acts={[...(!n.hostile(q) && q.d.talk ? [{ id: 't', label: 'Bắt chuyện', ok: true, run: () => n.useNpc(q, 'talk') }] : []), ...(q.d.kind !== 'friend' ? [{ id: 'a', label: 'Tấn công', sub: `${w ? ITEMS[w].name.toLowerCase() : 'tay không'}. Đánh từ sau lưng mạnh gấp ba.`, ok: true, run: () => n.useNpc(q, 'attack') }] : [])]} />
}
function Trade() {
  const s = useStore(), g = s.g!, n = s.night!, stock = shop(g), [give, sg] = useState<Bag>({}), [get, st] = useState<Bag>({})
  const mv = (b: Bag, f: (b: Bag) => void, k: ItemId, d: number, max: number) => { const v = Math.max(0, Math.min(max, (b[k] ?? 0) + d)); f({ ...b, [k]: v }) }
  const after: Bag = { ...g.carry }; for (const k of ITEM_IDS) after[k] = (after[k] ?? 0) - (give[k] ?? 0) + (get[k] ?? 0)
  const full = slots(after) > n.def.bag, ok = fair(g, give, get) && !full && worth(get) > 0
  const side = (t: string, b: Bag, sel: Bag, f: (b: Bag) => void) => <section><h4>{t}</h4><div className="items">{keys(b).map(k => <ItemBtn key={k} k={k} n={b[k]! - (sel[k] ?? 0)} off={b[k]! <= (sel[k] ?? 0)} onClick={() => mv(sel, f, k, 1, b[k]!)} />)}{!keys(b).length && <em>Túi rỗng. Lần sau hãy mang đồ theo từ tủ chung.</em>}</div><h4>{t === 'Túi của bạn' ? 'Đưa' : 'Nhận'}</h4><div className="items deal">{keys(sel).map(k => <ItemBtn key={k} k={k} n={sel[k]!} onClick={() => mv(sel, f, k, -1, 99)} title="Rút lại" />)}</div></section>
  return <Sheet title="Hạ Vy" wide onClose={() => set({ modal: '' })} foot={<><button className="go" disabled={!ok} onClick={() => { swap(g, give, get); sg({}); st({}); emit() }}>Đổi</button><span className="dim">{full ? 'Túi không đủ chỗ.' : !worth(get) ? '"Bạn cần gì?"' : ok ? '"Được."' : worth(give) * rate(g) > worth(get) * .7 ? '"Thêm chút nữa."' : '"Không đủ."'}</span></>}><div className="trade">{side('Túi của bạn', g.carry, give, sg)}{side('Quầy của Hội', stock, get, st)}</div></Sheet>
}

export function Report() {
  const s = useStore(), g = s.g!
  return <div className="full report"><header><h1>Sáng ngày {g.day}</h1></header><div className="cols"><section>{g.report.map((r, i) => <p key={i}>{r}</p>)}
    <div className="faces">{living(g).map(p => <span key={p.id}><Face g={g} id={p.id} size={58} /><b>{short(p.id)}</b><Status g={g} p={p} /></span>)}</div></section>
    <section><h2>Tổng phổ</h2><Score g={g} /><p className="dim">{g.day < 31 ? `Xe đẩy tiếp tế còn đến hết ngày 30.` : g.day < 45 ? 'Không còn xe đẩy. Tuyết sẽ rơi vào ngày 45.' : 'Tuyết đang rơi. Lò sưởi cần 1 gỗ mỗi đêm.'} Còn {61 - g.day} ngày.</p></section></div>
    <footer><button className="go" onClick={newDay}>{g.day > 60 ? 'Tiếp tục' : 'Bắt đầu ngày mới'}</button></footer></div>
}
