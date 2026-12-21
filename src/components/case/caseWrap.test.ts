import { expect, test } from 'bun:test'

import { createWrapGeometry } from './caseWrap'
import type { WrapSection } from './caseWrap'

const CASE = { width: 1.35, depth: 0.14, cornerRadius: 0.02 }

/** Where a section starts and ends, seen from above, and its image there. */
function endsOf(section: WrapSection) {
  const { position, uv } = createWrapGeometry(CASE, {
    height: 1.62,
    offset: 0.001,
    openingInset: 0.02,
    section,
  }).attributes

  const points = Array.from({ length: position.count }, (_, index) => ({
    place: [position.getX(index), position.getZ(index)],
    u: uv.getX(index),
  })).sort((a, b) => a.u - b.u)

  return { start: points[0], end: points[points.length - 1] }
}

test('the back, the spine and the front join without a gap', () => {
  const spine = endsOf('spine')

  expect(endsOf('back').end.place).toEqual(spine.start.place)
  expect(endsOf('front').start.place).toEqual(spine.end.place)
})

test.each(['back', 'spine', 'front'] as const)(
  'the %s shows its whole image, from one side to the other',
  (section) => {
    const { start, end } = endsOf(section)

    expect([start.u, end.u]).toEqual([0, 1])
  },
)
