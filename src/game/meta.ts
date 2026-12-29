/** Tiến trình chung giữa các lần chơi: các kết cục đã thấy. */
const KEY = 'sod-survivors-meta'
const store = typeof localStorage === 'undefined' ? null : localStorage
export const endingsSeen = (): string[] => { try { return JSON.parse(store?.getItem(KEY) ?? '[]') } catch { return [] } }
export const unlocked = (id: string) => endingsSeen().includes(id)
export const unlock = (id: string) => { const s = endingsSeen(); if (!s.includes(id)) store?.setItem(KEY, JSON.stringify([...s, id])) }
