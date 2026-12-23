import { expect, test } from 'bun:test'

import { caseFor } from './caseModels'

test('the newest available model wins regardless of platform order', () => {
  expect(caseFor(['ps3']).platform).toBe('ps3')
  expect(caseFor(['ps1', 'ps2', 'ps3']).platform).toBe('ps3')
  expect(caseFor(['ps4', 'ps3']).platform).toBe('ps4')
  expect(caseFor(['ps3', 'ps5']).platform).toBe('ps5')
  expect(caseFor(['ps4']).platform).toBe('ps4')
  expect(caseFor(['ps3', 'ps4']).platform).toBe('ps4')
  expect(caseFor(['ps4', 'ps5']).platform).toBe('ps5')
  expect(caseFor(['ps5', 'ps4']).platform).toBe('ps5')
  expect(caseFor(['ps5']).platform).toBe('ps5')
})

test('older games, unknown platforms and the sample use the PS5 case', () => {
  expect(caseFor(['ps1', 'ps2']).platform).toBe('ps5')
  expect(caseFor([]).platform).toBe('ps5')
  expect(caseFor().platform).toBe('ps5')
})
