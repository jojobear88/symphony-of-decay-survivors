export type CharId = 'az' | 'lp' | 'fl' | 'cc' | 'mm' | 'td' | 'hk' | 'zb' | 'ch' | 'sa' | 'ha' | 'dh' | 'qn'
export type ItemId = 'can' | 'raw' | 'meal' | 'water' | 'wood' | 'parts' | 'cloth' | 'bandage' | 'pill' | 'calm'
  | 'tea' | 'sweet' | 'book' | 'pick' | 'crowbar' | 'knife' | 'pipe' | 'horn'
export type ScenarioId = 'music' | 'art' | 'blockc'
export type LocId = 'canteen' | 'homeec' | 'infirmary' | 'gym' | 'teachers' | 'library' | 'lab' | 'artroom' | 'pool' | 'blockb' | 'council' | 'principal' | 'auditorium' | 'music'
export type Bag = Partial<Record<ItemId, number>>

export interface Person {
  id: CharId
  hp: number; food: number; rest: number; san: number; bond: number
  sick: number; wound: number            // 0-3
  alive: boolean; fate?: string; fateDay?: number
  talk: number                           // tầng ký ức đã mở
  order: 'sleep' | 'guard' | 'scav' | 'none'
  x: number; f: number; dir: 1 | -1; path: [number, number][]; climb: boolean
  job?: Job; pose: 'idle' | 'walk' | 'work' | 'sit' | 'sleep' | 'play'
  idle: number; bubble?: { t: string; until: number }
}
export interface Job { kind: string; st: string; arg?: string; left: number; total: number; started: boolean; partner?: CharId }
export interface Station { id: string; type: string; x: number; f: number; built: boolean; lv: number; data: number }

export interface RoomDef { id: string; name: string; bg: string; x: number; w: number; f: number; day?: string }
export interface DoorDef { id: string; x: number; f: number; kind: 'open' | 'door' | 'locked' | 'rubble' }
export interface StairDef { x: number; f: number }      // nối tầng f và f+1
export interface MapDef { w: number; floors: number; rooms: RoomDef[]; doors: DoorDef[]; stairs: StairDef[] }

export type SpotKind = 'box' | 'hide' | 'event' | 'exit' | 'camera'
export interface SpotDef { id: string; kind: SpotKind; x: number; f: number; name: string; loot?: Bag; owner?: string; lock?: boolean; ev?: string; auto?: boolean; from?: number; look?: string }
export type NpcKind = 'guard' | 'hostile' | 'neutral' | 'friend'
export interface NpcDef { id: string; kind: NpcKind; sprite: string; name: string; x: number; f: number; patrol?: [number, number]; from?: number; to?: number; talk?: string; hp?: number; str?: number; flag?: string; not?: string }
export interface LocDef { id: LocId; name: string; blurb: string; danger: 0 | 1 | 2 | 3; from: number; to?: number; map: MapDef; entry: [number, number]; spots: SpotDef[]; npcs: NpcDef[]; hint: string }
export interface LocState { visits: number; boxes: Record<string, Bag>; opened: Record<string, boolean>; dead: string[]; seen: Record<string, boolean>; done: Record<string, boolean> }

export type Line = string | [string, string]            // lời dẫn | [người nói, lời thoại]
export interface Choice { t: string; if?: (g: G) => boolean; hint?: string; do: (g: G) => Line[] | void }
export interface EventDef { id: string; title?: string; bg?: string; cg?: string; sfx?: string; bgm?: string; lines: (g: G) => Line[]; choices?: (g: G) => Choice[]; done?: (g: G) => void }
export interface Shown { id: string; title?: string; bg?: string; cg?: string; lines: Line[]; stage: 'intro' | 'after'; choices: { t: string; hint?: string; i: number }[]; fx: string[] }

export interface G {
  v: number; scenario: ScenarioId; day: number
  phase: 'day' | 'plan' | 'night' | 'report' | 'end'
  hour: number; people: Partial<Record<CharId, Person>>; order: CharId[]; items: Record<ItemId, number>
  stations: Station[]; door: number; threat: number; noise: number; humanity: number; cold: number
  flags: Record<string, number>; seen: string[]; loc: Partial<Record<LocId, LocState>>; maxBag: number
  queue: string[]; event?: Shown; log: string[]; report: string[]; ending?: string; fatigueMusic: number
  talker?: CharId; target?: LocId; scav?: CharId; carry: Bag; lastCause: string; marks: { day: number; t: string }[]; ate: Partial<Record<CharId, number>>
}
