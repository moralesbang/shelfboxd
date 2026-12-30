import { expect, test } from 'bun:test'

import { clockOf, formatClock } from './stereoClock'

test('shows minutes and two digits of seconds', () => {
  expect(formatClock(0)).toBe('0:00')
  expect(formatClock(65_400)).toBe('1:05')
  expect(formatClock(-3000)).toBe('0:00')
})

const SONG = {
  artist: 'Audioslave',
  title: 'Cochise',
  startedAt: 10_000,
  durationMs: 220_000,
}

test('counts the time of the song when the station names it', () => {
  expect(clockOf(SONG, 5000, 70_000)).toBe('1:00')
})

test('stops at the length of the song while the station has not moved on', () => {
  expect(clockOf(SONG, 5000, 500_000)).toBe('3:40')
})

test('counts the listening time when the station names no song', () => {
  expect(clockOf(null, 5000, 35_000)).toBe('0:30')
  expect(clockOf(null, null, 35_000)).toBe('0:00')
})
