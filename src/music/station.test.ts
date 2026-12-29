import { expect, test } from 'bun:test'

import { STATIONS, stationIndexAfter } from './station'

test('the next station after the last one is the first', () => {
  expect(stationIndexAfter(STATIONS.length - 1, 1)).toBe(0)
})

test('the previous station before the first one is the last', () => {
  expect(stationIndexAfter(0, -1)).toBe(STATIONS.length - 1)
})

test('every station streams over https', () => {
  for (const station of STATIONS) {
    expect(station.streamUrl).toStartWith('https://')
  }
})
