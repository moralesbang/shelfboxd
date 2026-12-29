import { afterEach, beforeEach, expect, test, vi } from 'bun:test'
import type { Mock } from 'bun:test'

import type { Game } from '#/games/game'

import { caseFor } from './caseModels'
import { paintPaper } from './casePaper'

const WIDTH_OF_A_LETTER = 50

const GAME: Game = {
  externalId: '1',
  slug: 'ember-hollow',
  name: 'Ember Hollow',
  summary: 'Short summary.',
  thumbnailUrl: 'https://example.com/thumbnail.jpg',
  coverUrl: 'https://example.com/cover.jpg',
  creditUrl: 'https://example.com',
  supportedConsoles: ['ps5'],
}

type FakeContext = {
  rotate: Mock<(angle: number) => void>
  canvas: { width: number; height: number }
  drawImage: Mock<
    (
      image: unknown,
      x: number,
      y: number,
      width: number,
      height: number,
    ) => void
  >
  fillRect: Mock<(x: number, y: number, width: number, height: number) => void>
  fillText: Mock<
    (text: string, x: number, y: number, maxWidth?: number) => void
  >
}

const contexts = new WeakMap<object, FakeContext>()

beforeEach(() => {
  vi.stubGlobal('document', { createElement: createFakeCanvas })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test.each([
  ['tall', { width: 600, height: 900 }],
  ['wide', { width: 1600, height: 900 }],
])('a %s cover fills the front without being stretched', (_, cover) => {
  const { front } = paint(GAME, cover)
  const [, x, y, width, height] = callOf(front.drawImage, 0)

  expect(width / height).toBeCloseTo(cover.width / cover.height)
  expect(Math.round(x)).toBeLessThanOrEqual(0)
  expect(x + width).toBeGreaterThanOrEqual(front.canvas.width - 1)
  expect(y + height).toBeGreaterThanOrEqual(front.canvas.height - 1)
})

test('a tall cover loses more at the bottom than at the top', () => {
  const { front } = paint(GAME, { width: 600, height: 900 })
  const [, , y, , height] = callOf(front.drawImage, 0)
  const [, lineTop, , lineHeight] = callOf(front.fillRect, -1)

  const lostAtTheTop = lineTop + lineHeight - y
  const lostAtTheBottom = y + height - front.canvas.height
  expect(lostAtTheTop).toBeGreaterThan(0)
  expect(lostAtTheBottom).toBeGreaterThan(lostAtTheTop)
})

test('the back keeps every word of a summary that fits', () => {
  const summary = 'one two three '.repeat(20).trim()
  const { back } = paint({ ...GAME, summary })

  expect(textOf(back)).toEqual(`Ember Hollow ${summary}`)
})

test('a summary that does not fit ends with an ellipsis', () => {
  const { back } = paint({ ...GAME, summary: 'word '.repeat(2000) })

  expect(textOf(back)).toEndWith('word…')
  const [, , lastLineY] = callOf(back.fillText, -1)
  expect(lastLineY).toBeLessThan(back.canvas.height)
})

test('the title of the spine is squeezed into the spine', () => {
  const name = 'A very long made-up title '.repeat(10)
  const { spine } = paint({ ...GAME, name })
  const [text, , , maxWidth] = callOf(spine.fillText, -1)

  expect(text).toBe(name)
  expect(maxWidth).toBeLessThan(spine.canvas.height)
})

function createFakeCanvas() {
  const canvas = { width: 0, height: 0, getContext: () => context }
  const context = {
    canvas,
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
    translate: vi.fn(),
    rotate: vi.fn(),
    measureText: (text: string) => ({ width: text.length * WIDTH_OF_A_LETTER }),
  }
  contexts.set(canvas, context)
  return canvas
}

function paint(game: Game, size = { width: 600, height: 900 }) {
  const cover: HTMLImageElement = Object.assign(Object.create(null), size)
  const { front, spine, back } = paintPaper(
    game,
    cover,
    caseFor(game.supportedConsoles),
  )
  return {
    front: contextOf(front),
    spine: contextOf(spine),
    back: contextOf(back),
  }
}

function contextOf(canvas: object) {
  const context = contexts.get(canvas)
  if (!context) throw new Error('The paper did not come from the fake document')
  return context
}

function callOf<Call>(
  { mock }: { mock: { calls: Array<Call> } },
  position: number,
) {
  const call = mock.calls.at(position)
  if (!call) throw new Error('Nothing was drawn')
  return call
}

function textOf({ fillText }: FakeContext) {
  return fillText.mock.calls.map(([line]) => line).join(' ')
}

test('Bloodborne says PS4 on the front and spine', () => {
  const { front, spine } = paint({
    ...GAME,
    name: 'Bloodborne',
    supportedConsoles: ['ps4'],
  })
  expect(textOf(front)).toBe('PS4')
  expect(textOf(spine)).toBe('PS4 Bloodborne')
})

test('The Last of Us has a short insert and a clockwise PS3 spine', () => {
  const { front, spine, back } = paint({
    ...GAME,
    name: 'The Last of Us',
    supportedConsoles: ['ps3'],
  })
  expect(textOf(front)).toBe('PS3')
  expect(textOf(spine)).toBe('PS3 The Last of Us')
  for (const { canvas } of [front, spine, back])
    expect(canvas.height).toBe(149 * 15)
  expect(callOf(front.fillRect, -1).slice(1)).toEqual([
    12.5 * 15,
    132.9 * 15,
    0.7 * 15,
  ])
  expect(callOf(spine.fillRect, -1).slice(1)).toEqual([
    23 * 15,
    13.7 * 15,
    0.7 * 15,
  ])
  expect(spine.rotate).toHaveBeenNthCalledWith(1, Math.PI / 2)
  expect(spine.rotate).toHaveBeenCalledTimes(2)
  expect(front.rotate).not.toHaveBeenCalled()
  expect(caseFor(['ps3']).strip).toMatchObject({
    background: '#171619',
    line: '#b62130',
    ink: 'white',
  })
})
