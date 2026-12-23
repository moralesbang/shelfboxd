import { expect, test } from 'bun:test'

import { caseFor } from './caseModels'
import { createWrapGeometry } from './caseWrap'
import type { WrapSection } from './caseWrap'

const CASE = { width: 1.35, depth: 0.14, spineCornerRadius: 0.02 }

function endsSeenFromAbove(section: WrapSection) {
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
    shareOfImage: uv.getX(index),
  })).sort((a, b) => a.shareOfImage - b.shareOfImage)

  const start = points.at(0)
  const end = points.at(-1)
  if (!start || !end) throw new Error(`The ${section} has no points`)
  return { start, end }
}

test('the back, the spine and the front join without a gap', () => {
  const spine = endsSeenFromAbove('spine')

  expect(endsSeenFromAbove('back').end.place).toEqual(spine.start.place)
  expect(endsSeenFromAbove('front').start.place).toEqual(spine.end.place)
})

test.each(['back', 'spine', 'front'] as const)(
  'the %s shows its whole image, from one side to the other',
  (section) => {
    const { start, end } = endsSeenFromAbove(section)

    expect([start.shareOfImage, end.shareOfImage]).toEqual([0, 1])
  },
)

test('the clear case keeps the insert inside the sleeve around both folds', () => {
  const model = caseFor(['ps3'])
  const {
    height,
    paperHeight,
    paperTop,
    paperOpening,
    sleeveBottom,
    sleeveTop,
  } = model
  expect(sleeveTop).toBeLessThan(paperTop)
  expect(sleeveBottom).toBeLessThan(height - paperHeight - paperTop)
  for (const gap of [0.001, 0.004]) {
    const geometry = createWrapGeometry(model, {
      height: gap === 0.001 ? paperHeight : height - sleeveBottom - sleeveTop,
      uncoveredAtOpening: gap === 0.001 ? paperOpening : 0.012,
      distanceFromCase: gap,
      onlySection: 'spine',
    })
    const points = geometry.getAttribute('position')
    const radius = model.spineCornerRadius
    const radii = new Set<number>()
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i) + model.width / 2 - radius
      const z = Math.abs(points.getZ(i)) - model.depth / 2 + radius
      radii.add(Math.round(Math.hypot(x, z) * 1000))
    }
    expect(radii).toEqual(new Set([gap === 0.001 ? 21 : 24]))
    geometry.dispose()
  }
})
