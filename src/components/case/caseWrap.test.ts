import { expect, test } from 'bun:test'

import { createWrapGeometry } from './caseWrap'
import type { WrapSection } from './caseWrap'

const CASE = { width: 1.35, depth: 0.14, spineCornerRadius: 0.02 }

/** Where a section starts and ends, seen from above, and its image there. */
function endsOf(section: WrapSection) {
  const geometry = createWrapGeometry(CASE, {
    height: 1.62,
    distanceFromCase: 0.001,
    uncoveredAtOpening: 0.02,
    onlySection: section,
  })
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')

  const points = Array.from({ length: position.count }, (_, index) => ({
    place: [position.getX(index), position.getZ(index)],
    u: uv.getX(index),
  })).sort((a, b) => a.u - b.u)

  const start = points.at(0)
  const end = points.at(-1)
  if (!start || !end) throw new Error(`The ${section} has no points`)
  return { start, end }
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
