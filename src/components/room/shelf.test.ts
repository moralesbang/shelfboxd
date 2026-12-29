import { describe, expect, test } from 'bun:test'

import {
  CASES_PER_ROW,
  START_SHELF,
  moveSelection,
  putBack,
  slotOf,
  takeOut,
} from './shelf'

const FULL = CASES_PER_ROW * 2 + 10

describe('the shelf', () => {
  test('starts on the first case, still in its slot', () => {
    expect(START_SHELF).toEqual({ selected: 0, taken: false })
  })

  test('moves one case to each side and stops at both ends', () => {
    const second = moveSelection(START_SHELF, 'right', FULL)
    expect(second.selected).toBe(1)
    expect(moveSelection(START_SHELF, 'left', FULL)).toBe(START_SHELF)
    const last = { selected: FULL - 1, taken: false }
    expect(moveSelection(last, 'right', FULL)).toBe(last)
  })

  test('moves a whole row up or down, and stops at the last case of a short row', () => {
    const below = moveSelection(START_SHELF, 'down', FULL)
    expect(below.selected).toBe(CASES_PER_ROW)
    expect(moveSelection(below, 'up', FULL).selected).toBe(0)
    const third = moveSelection(
      { selected: CASES_PER_ROW + 20, taken: false },
      'down',
      FULL,
    )
    expect(third.selected).toBe(FULL - 1)
  })

  test('takes the selected case out and puts it back in the same slot', () => {
    const out = takeOut({ selected: 7, taken: false }, FULL)
    expect(out).toEqual({ selected: 7, taken: true })
    expect(putBack(out)).toEqual({ selected: 7, taken: false })
  })

  test('keeps the selection while a case is out', () => {
    const out = takeOut(START_SHELF, FULL)
    expect(moveSelection(out, 'right', FULL)).toBe(out)
  })

  test('does nothing on an empty shelf', () => {
    expect(moveSelection(START_SHELF, 'right', 0)).toBe(START_SHELF)
    expect(takeOut(START_SHELF, 0)).toBe(START_SHELF)
  })

  test('places cases row by row from the top left', () => {
    expect(slotOf(0)).toEqual({ row: 0, column: 0 })
    expect(slotOf(CASES_PER_ROW + 3)).toEqual({ row: 1, column: 3 })
  })
})
