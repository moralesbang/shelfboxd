import type { Game, GameConsole } from '#/games/game'

export const CASES_PER_ROW = 56
export const SHELF_ROWS = 4
export const SHELF_CAPACITY = CASES_PER_ROW * SHELF_ROWS

export type ShelfGame = {
  id: string
  name: string
  platform: GameConsole
  spineColor: string
  game?: Game
}

export type Shelf = { selected: number; taken: boolean }

export type ShelfView = Shelf & { games: ReadonlyArray<ShelfGame> }

export const START_SHELF: Shelf = { selected: 0, taken: false }

export type ShelfMove = 'left' | 'right' | 'up' | 'down'

const STEPS: Record<ShelfMove, number> = {
  left: -1,
  right: 1,
  up: -CASES_PER_ROW,
  down: CASES_PER_ROW,
}

export function moveSelection(
  shelf: Shelf,
  move: ShelfMove,
  count: number,
): Shelf {
  if (shelf.taken || count === 0) return shelf
  const last = count - 1
  const selected = Math.min(Math.max(shelf.selected + STEPS[move], 0), last)
  if (selected === shelf.selected) return shelf
  return { selected, taken: false }
}

export function takeOut(shelf: Shelf, count: number): Shelf {
  if (shelf.taken || shelf.selected >= count) return shelf
  return { selected: shelf.selected, taken: true }
}

export function putBack(shelf: Shelf): Shelf {
  if (!shelf.taken) return shelf
  return { selected: shelf.selected, taken: false }
}

export function slotOf(index: number) {
  return {
    row: Math.floor(index / CASES_PER_ROW),
    column: index % CASES_PER_ROW,
  }
}
