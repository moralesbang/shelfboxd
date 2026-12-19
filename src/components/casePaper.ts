import type { Game } from '#/games/game'

// Printed size of each section, where 1 unit = 100 mm, like the case.
const PIXELS_PER_UNIT = 1500
const HEIGHT = 1.62 * PIXELS_PER_UNIT
const FLAT_WIDTH = 1.329 * PIXELS_PER_UNIT
const SPINE_WIDTH = 0.137 * PIXELS_PER_UNIT

const BAND_HEIGHT = HEIGHT * 0.095
const BAND_LINE = HEIGHT * 0.005
const ART_TOP = BAND_HEIGHT + BAND_LINE
const MARGIN = FLAT_WIDTH * 0.08

// Share of the cropped height taken from the top, where most titles are.
const CROP_FROM_TOP = 0.2

const FONT = '"Helvetica Neue", Arial, sans-serif'

/** Draws the three sections of the printed sheet from the data of a game. */
export function paintPaper(game: Game, cover: HTMLImageElement) {
  return {
    back: paintBack(game, cover),
    spine: paintSpine(game, cover),
    front: paintFront(cover),
  }
}

function paintFront(cover: HTMLImageElement) {
  const context = createContext(FLAT_WIDTH)
  const artHeight = HEIGHT - ART_TOP
  const scale = Math.max(FLAT_WIDTH / cover.width, artHeight / cover.height)
  const width = cover.width * scale
  const height = cover.height * scale
  context.drawImage(
    cover,
    (FLAT_WIDTH - width) / 2,
    ART_TOP + (artHeight - height) * CROP_FROM_TOP,
    width,
    height,
  )
  paintBand(context, FLAT_WIDTH)
  context.font = `700 ${BAND_HEIGHT * 0.6}px ${FONT}`
  context.fillText('PS5', MARGIN / 2, BAND_HEIGHT / 2)
  return context.canvas
}

function paintSpine(game: Game, cover: HTMLImageElement) {
  const context = createContext(SPINE_WIDTH)
  paintCoverColor(context, cover)
  paintBand(context, SPINE_WIDTH)
  context.textAlign = 'center'
  context.font = `700 ${SPINE_WIDTH * 0.38}px ${FONT}`
  context.fillText('PS5', SPINE_WIDTH / 2, BAND_HEIGHT / 2)

  // The title reads from top to bottom.
  context.translate(SPINE_WIDTH / 2, ART_TOP + MARGIN / 2)
  context.rotate(Math.PI / 2)
  context.textAlign = 'left'
  context.fillStyle = 'white'
  context.font = `700 ${SPINE_WIDTH * 0.5}px ${FONT}`
  // `maxWidth` squeezes long titles instead of cutting them.
  context.fillText(game.name, 0, 0, HEIGHT - ART_TOP - MARGIN)
  return context.canvas
}

function paintBack(game: Game, cover: HTMLImageElement) {
  const context = createContext(FLAT_WIDTH)
  paintCoverColor(context, cover)
  context.fillStyle = 'white'
  context.textBaseline = 'top'

  let y = MARGIN
  y = paintText(context, game.name, { y, size: 120, weight: 700, maxLines: 3 })
  paintText(context, game.summary, {
    y: y + MARGIN / 2,
    size: 62,
    weight: 400,
    maxLines: 20,
  })
  return context.canvas
}

function createContext(width: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(HEIGHT)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser has no 2D canvas')
  context.textBaseline = 'middle'
  context.imageSmoothingQuality = 'high'
  return context
}

/** The white strip of PS5 cases, with the thin blue line under it. */
function paintBand(context: CanvasRenderingContext2D, width: number) {
  context.fillStyle = 'white'
  context.fillRect(0, 0, width, BAND_HEIGHT)
  context.fillStyle = '#0a3f94'
  context.fillRect(0, BAND_HEIGHT, width, BAND_LINE)
  context.fillStyle = 'black'
}

/** Fills with the average color of the cover, dark enough for white text. */
function paintCoverColor(
  context: CanvasRenderingContext2D,
  cover: HTMLImageElement,
) {
  const { width, height } = context.canvas
  const pixel = document.createElement('canvas')
  pixel.width = 1
  pixel.height = 1
  pixel.getContext('2d')?.drawImage(cover, 0, 0, 1, 1)
  context.drawImage(pixel, 0, 0, width, height)
  context.fillStyle = 'rgb(0 0 0 / 0.5)'
  context.fillRect(0, 0, width, height)
}

type TextOptions = { y: number; size: number; weight: number; maxLines: number }

/** Writes a wrapped paragraph and returns where the next one can start. */
function paintText(
  context: CanvasRenderingContext2D,
  text: string,
  { y, size, weight, maxLines }: TextOptions,
) {
  context.font = `${weight} ${size}px ${FONT}`
  const maxWidth = FLAT_WIDTH - 2 * MARGIN
  const lines = wrapText(context, text, maxWidth)
  const visible = lines.slice(0, maxLines)
  if (lines.length > maxLines) visible[maxLines - 1] += '…'

  const lineHeight = size * 1.35
  visible.forEach((line, index) => {
    context.fillText(line, MARGIN, y + index * lineHeight, maxWidth)
  })
  return y + visible.length * lineHeight
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const lines: Array<string> = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && context.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  return line ? [...lines, line] : lines
}
