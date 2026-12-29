import { useState } from 'react'
import { setVolume, volume } from '../audio.ts'
import { CHARS } from '../game/data.ts'
import { ENDING, ENDINGS, type Ending } from '../game/endings.ts'
import { endingsSeen } from '../game/meta.ts'
import { START } from '../game/state.ts'
import type { G, ScenarioId } from '../game/types.ts'
import { begin, closeEvent, pickAnswer, resume, saved, set, toTitle, useStore } from '../store.ts'
import { Face, Score, Sheet } from './bits.tsx'
import { DayHud, DayPopup, PersonSheet, Stash } from './Day.tsx'
import { NightHud, PlanScreen, Report } from './Night.tsx'
import { Story } from './Story.tsx'
import { World } from './World.tsx'
import { bgm } from '../audio.ts'

const VIEW: { id: ScenarioId; name: string; sub: string; bg: string; t: string }[] = [
  { id: 'music', name: 'Phòng nhạc', sub: 'Câu chuyện chính, bảy người', bg: 'music_day', t: 'Bảy nhạc công, một buổi hòa nhạc không bao giờ diễn ra. Trong câu chuyện cũ, chỉ bốn người đi đến cuối.' },
  { id: 'art', name: 'Phòng vẽ', sub: 'Khó, hai đứa trẻ', bg: 'art_l', t: 'Chì mười một tuổi, Sáp chín tuổi. Nhỏ, yếu, và chui lọt những nơi người lớn không qua được.' },
  { id: 'blockc', name: 'Nhà thể chất', sub: 'Phía bên kia, ba người', bg: 'gym_l', t: 'Trí Ba, Đại Hùng, Bảo Quân. Những kẻ xấu trong câu chuyện của người khác, và sáu mươi ngày của riêng họ.' },
]
const ORIGIN = 'https://buiquangduy.itch.io/symphony-of-decay'
export function App() {
  const s = useStore(), g = s.g
  if (s.screen === 'endings') return <Gallery />
  if (s.screen === 'title' || !g) return <><Title />{s.modal === 'help' && <Help />}</>
  if (g.phase === 'end') return <EndScreen g={g} />
  const e = g.event
  return <><World />
    {!e && s.night && <NightHud />}
    {!e && !s.night && g.phase === 'day' && <><DayHud /><DayPopup /></>}
    {!e && g.phase === 'plan' && <PlanScreen />}{!e && g.phase === 'report' && <Report />}
    {e && <Story g={g} k={e.id + e.stage + g.day} title={e.stage === 'intro' ? e.title : undefined} bg={e.bg} cg={e.cg} lines={e.lines.length ? e.lines : ['…']} fx={e.fx} choices={e.stage === 'intro' ? e.choices : []} onPick={pickAnswer} onEnd={closeEvent} />}
    {s.modal === 'stash' && !e && <Stash />}{s.modal === 'person' && !e && <PersonSheet />}{s.modal === 'menu' && <Menu />}{s.modal === 'help' && <Help />}{s.modal === 'log' && <Log g={g} />}
  </>
}
function Title() {
  const [v, setV] = useState<ScenarioId | null>(null), [late, setLate] = useState(false), sv = saved(), seen = endingsSeen(), c = VIEW.find(q => q.id === v)
  return <div className="title"><div className="scene" style={{ backgroundImage: `url(./bg/${c?.bg ?? 'stage_l'}.webp)` }} />
    {!c ? <main><h1><span>Symphony of Decay</span>Survivors</h1><p className="lead">Sáu mươi ngày bị nhốt trong trường học. Ban ngày giữ lấy nhau, ban đêm đi tìm thứ để sống.</p>
      <nav>{sv && <button className="go" onClick={resume}>Chơi tiếp: ngày {sv.day}, {VIEW.find(q => q.id === sv.scenario)!.name.toLowerCase()}</button>}
        {VIEW.map(q => <button key={q.id} onClick={() => setV(q.id)}><b>{q.name}</b><small>{q.sub}</small></button>)}
        <span className="row"><button onClick={() => set({ screen: 'endings' })}>Kết cục {seen.length}/{ENDINGS.length}</button><button onClick={() => set({ modal: 'help' })}>Cách chơi</button></span></nav><a className="origin" href={ORIGIN} target="_blank" rel="noopener">Chơi visual novel gốc: Symphony of Decay ↗</a></main>
      : <main><h1 className="sm">{c.name}</h1><p className="lead">{c.t}</p><div className="faces">{START[c.id].map(id => <span key={id}><Face id={id} size={64} /><b>{CHARS[id].short}</b></span>)}</div>
        <div className="seg start"><button className={late ? '' : 'on'} onClick={() => setLate(false)}>Từ ngày 1<small>Trọn vẹn 60 ngày</small></button><button className={late ? 'on' : ''} onClick={() => setLate(true)}>Từ ngày 31<small>{c.id === 'music' ? 'Như trò chơi gốc, hai người đã mất' : 'Tiếp tế đã bị cắt'}</small></button></div>
        <span className="row"><button className="go" onClick={() => begin(c.id, late)}>Bắt đầu</button><button onClick={() => setV(null)}>Quay lại</button></span>{sv && <p className="dim">Bắt đầu ván mới sẽ ghi đè bản lưu ngày {sv.day}.</p>}</main>}
  </div>
}
function Menu() {
  const [v, setV] = useState(volume()), g = useStore().g!
  return <Sheet title={`Ngày ${g.day} / 60`} wide onClose={() => set({ modal: '' })} foot={<><button className="go" onClick={() => set({ modal: '' })}>Chơi tiếp</button><button onClick={toTitle}>Lưu và về màn hình đầu</button></>}>
    <Score g={g} /><label className="vol">Âm lượng<input type="range" min="0" max="1" step=".05" value={v} onChange={e => { setV(+e.target.value); setVolume(+e.target.value) }} /></label>
    <span className="row"><button onClick={() => set({ modal: 'help' })}>Cách chơi</button><button onClick={() => set({ modal: 'log' })}>Nhật ký</button></span><p className="dim">Trò chơi tự lưu. Nếu thoát khi đang ở ngoài ban đêm, bạn sẽ quay lại lúc phân công.</p></Sheet>
}
const Log = ({ g }: { g: G }) => <Sheet title="Nhật ký" wide onClose={() => set({ modal: '' })}>{g.log.length ? g.log.map((l, i) => <p key={i} className="logl">{l}</p>) : <p>Chưa có gì được ghi lại.</p>}</Sheet>
const Help = () => <Sheet title="Cách chơi" wide onClose={() => set({ modal: '' })}><div className="help">
  <h3>Ban ngày</h3><p>Chạm một người để chọn, rồi chạm đồ vật để giao việc: hứng nước, dựng đồ ở bàn mộc, dọn đống đổ nát, gia cố cửa. Chạm người khác để trò chuyện, băng bó, cho thuốc. Kéo để di chuyển góc nhìn.</p>
  <p>Mở tủ đồ chung để chia bữa. Bữa nóng no hơn gạo sống nhiều. Đói, thương, bệnh ăn vào sức khỏe. Tuyệt vọng ăn vào tinh thần. Hết một trong hai là mất người ấy.</p>
  <h3>Ban đêm</h3><p>Mỗi đêm một người ra ngoài. Đi khẽ thì ít tiếng động, chạm hai lần để chạy. Tránh tầm nhìn, nấp sau đồ vật, đợi đèn đỏ camera tắt. Phải về trước 5 giờ sáng. Người ở lại có thể ngủ hoặc canh cửa.</p>
  <h3>Lựa chọn</h3><p>Cướp của người yếu dễ hơn, nhưng cả nhóm phải sống cùng điều đó. Ai còn lại, còn tin nhau, và đã làm gì sẽ quyết định kết cục.</p>
  <h3>Những mốc cần nhớ</h3><p>Ngày 31: hết tiếp tế. Ngày 45: tuyết rơi, cần lò sưởi. Ngày 60: bình minh.</p></div></Sheet>

function Pages({ e, g, onEnd }: { e: Ending; g: G; onEnd: () => void }) {
  const [i, setI] = useState(0), [ps] = useState(() => e.pages(g)), p = ps[i]
  if (p.bgm) bgm(p.bgm)
  return <Story g={g} k={e.id + i} title={i ? undefined : e.title} bg={p.bg} cg={p.cg} lines={p.lines} onEnd={() => i + 1 < ps.length ? setI(i + 1) : onEnd()} />
}
function EndScreen({ g }: { g: G }) {
  const [done, setDone] = useState(false), e = ENDING[g.ending!]
  if (!done) return <Pages e={e} g={g} onEnd={() => setDone(true)} />
  const live = g.order.filter(i => g.people[i]!.alive)
  return <div className="full report"><header><p>{KIND[e.kind]}</p><h1>{e.title}</h1></header><div className="cols"><section><Score g={g} upTo={Math.min(60, g.day)} /></section>
    <section><p>{live.length ? `Còn lại: ${live.map(i => CHARS[i].short).join(', ')}.` : 'Không còn ai.'}</p>{g.order.filter(i => !g.people[i]!.alive).map(i => <p key={i}><b>{CHARS[i].name}</b>. Ngày {g.people[i]!.fateDay}: {g.people[i]!.fate!.replace(/^./, c => c.toLowerCase())}.</p>)}
      <p className="dim">Nhân tính {Math.round(g.humanity)}/100. {g.flags.kills ? `${g.flags.kills} người đã chết dưới tay nhóm.` : 'Nhóm chưa giết ai trong đêm.'} Cửa bị phá {g.flags.raids ?? 0} lần.</p><p className="dim">Kết cục đã thấy: {endingsSeen().length}/{ENDINGS.length}.</p></section></div>
    <footer><button className="go" onClick={() => { localStorage.removeItem('sod-survivors-save'); toTitle() }}>Về màn hình đầu</button></footer></div>
}
const KIND: Record<Ending['kind'], string> = { true: 'Kết cục thật', possible: 'Kết cục', new: 'Kết cục mới', bad: 'Kết cục xấu', hidden: 'Kết cục ẩn' }
const WHERE: Record<Ending['s'], string> = { music: 'Phòng nhạc', art: 'Phòng vẽ', blockc: 'Nhà thể chất', all: 'Mọi góc nhìn' }
function Gallery() {
  const seen = endingsSeen()
  return <div className="full report"><header><h1>Những kết cục</h1><p>Đã thấy {seen.length}/{ENDINGS.length}</p></header><div className="ends">{(['music', 'art', 'blockc', 'all'] as const).map(w => <section key={w}><h2>{WHERE[w]}</h2>{ENDINGS.filter(e => e.s === w).map(e => { const ok = seen.includes(e.id); return <article key={e.id} className={ok ? 'ok' : ''}><b>{ok ? e.title : e.kind === 'hidden' ? '???' : 'Chưa thấy'}</b><p>{e.hint}</p></article> })}</section>)}</div>
    <footer><button className="go" onClick={() => set({ screen: 'title' })}>Quay lại</button></footer></div>
}
