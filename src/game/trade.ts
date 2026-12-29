import { ITEMS, ITEM_IDS } from './data.ts'
import { alive, locState, pick, rnd } from './state.ts'
import type { Bag, G, ItemId } from './types.ts'

/** Quầy của Hạ Vy: hàng đổi hàng, bày lại sau ba ngày. */
export function shop(g: G): Bag {
  const st = locState(g, 'council'), f = g.flags
  if (!st.boxes._shop || g.day - (f.shopDay ?? -9) >= 3) {
    f.shopDay = g.day
    st.boxes._shop = { can: rnd(1, 3), raw: rnd(3, 6), pill: rnd(1, 2), bandage: rnd(1, 2), wood: rnd(2, 4), [pick<ItemId>(['calm', 'tea', 'sweet'])]: 2, [pick<ItemId>(['knife', 'crowbar', 'pick'])]: 1 }
  }
  return st.boxes._shop
}
/** Tỉ lệ người kia chấp nhận: Kha mặc cả giỏi, còn ăn trộm thì bị ép giá. */
export const rate = (g: G) => (g.flags.stole_council ? .6 : .8) + (alive(g, 'hk') ? .12 : 0)
export const worth = (b: Bag) => ITEM_IDS.reduce((s, k) => s + (b[k] ?? 0) * ITEMS[k].value, 0)
export const fair = (g: G, give: Bag, get: Bag) => worth(give) * rate(g) >= worth(get) - .01 && worth(give) > 0
export function swap(g: G, give: Bag, get: Bag) {
  const s = shop(g), move = (from: Bag, to: Bag, b: Bag) => { for (const k of Object.keys(b) as ItemId[]) { if (!b[k]) continue; from[k] = (from[k] ?? 0) - b[k]!; if (from[k]! <= 0) delete from[k]; to[k] = (to[k] ?? 0) + b[k]! } }
  move(g.carry, s, give); move(s, g.carry, get)
}
