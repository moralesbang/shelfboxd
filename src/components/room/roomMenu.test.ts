import { describe, expect, test } from 'bun:test'

import {
  START_MENU,
  closeDestination,
  focusOption,
  openOption,
  shotOf,
} from './roomMenu'

describe('the room menu', () => {
  test('opens on the wide shot with Collection focused', () => {
    expect(START_MENU.focused).toBe('collection')
    expect(shotOf(START_MENU)).toBe('wide')
  })

  test('keeps the wide shot when focus lands on the option it already has', () => {
    expect(focusOption(START_MENU, 'collection')).toBe(START_MENU)
  })

  test('frames an option as soon as focus moves to it', () => {
    const onMusic = focusOption(START_MENU, 'music')
    expect(shotOf(onMusic)).toBe('music')
    expect(shotOf(focusOption(onMusic, 'collection'))).toBe('collection')
  })

  test('moves closer when an option opens, even in the middle of a move', () => {
    const onSearch = focusOption(START_MENU, 'search')
    expect(shotOf(openOption('music'))).toBe('music-open')
    expect(shotOf(openOption('search'))).toBe('search-open')
    expect(onSearch.view).toBe('focused')
  })

  test('returns to the wide shot with the same option focused when a destination closes', () => {
    const closed = closeDestination(openOption('music'))
    expect(closed.focused).toBe('music')
    expect(shotOf(closed)).toBe('wide')
  })

  test('frames the option again when focus returns to it from an open destination', () => {
    expect(shotOf(focusOption(openOption('search'), 'search'))).toBe('search')
  })
})
