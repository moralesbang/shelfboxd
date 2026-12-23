import type { Game } from '#/games/game'

import type { CaseModel, PrintedStrip } from './caseModels'

const PIXELS_PER_MM = 15
const UNIT = 100 * PIXELS_PER_MM
const FLAT_WIDTH = 132.9 * PIXELS_PER_MM
const SPINE_WIDTH = 13.7 * PIXELS_PER_MM

const MARGIN = FLAT_WIDTH * 0.08
const SUMMARY_SIZE = 62
const LINE_SPACING = 1.35

const CROP_SHARE_FROM_TOP = 0.2

const FONT = '"Helvetica Neue", Arial, sans-serif'

export function paintPaper(
  game: Game,
  cover: HTMLImageElement,
  model: CaseModel,
) {
  return {
    back: paintBack(game, cover, model.paperHeight),
    spine: paintSpine(game, cover, model),
    front: paintFront(cover, model),
  }
}

function paintFront(
  cover: HTMLImageElement,
  { strip, paperHeight }: CaseModel,
) {
  const context = createContext(FLAT_WIDTH, paperHeight)
  const bandHeight = strip.frontHeight * UNIT
  const artTop = bandHeight + strip.lineHeight * UNIT
  const artHeight = context.canvas.height - artTop
  const scale = Math.max(FLAT_WIDTH / cover.width, artHeight / cover.height)
  const width = cover.width * scale
  const height = cover.height * scale
  context.drawImage(
    cover,
    (FLAT_WIDTH - width) / 2,
    artTop + (artHeight - height) * CROP_SHARE_FROM_TOP,
    width,
    height,
  )
  paintBand(context, FLAT_WIDTH, bandHeight, strip)
  context.font = `700 ${bandHeight * 0.6}px ${FONT}`
  context.fillText(strip.text, MARGIN / 2, bandHeight / 2)
  return context.canvas
}

function paintSpine(
  game: Game,
  cover: HTMLImageElement,
  { strip, paperHeight }: CaseModel,
) {
  const context = createContext(SPINE_WIDTH, paperHeight)
  paintDarkenedAverageColor(context, cover)
  const bandHeight = strip.spineHeight * UNIT
  paintBand(context, SPINE_WIDTH, bandHeight, strip)
  context.textAlign = 'center'
  if (strip.vertical) {
    context.save()
    context.translate(SPINE_WIDTH / 2, bandHeight / 2)
    context.rotate(Math.PI / 2)
    context.font = `700 ${SPINE_WIDTH * 0.68}px ${FONT}`
    context.fillText(strip.text, 0, 0)
    context.restore()
  } else {
    context.font = `700 ${SPINE_WIDTH * 0.38}px ${FONT}`
    context.fillText(strip.text, SPINE_WIDTH / 2, bandHeight / 2)
  }
  paintTitleFromTopToBottom(
    context,
    game.name,
    bandHeight + strip.lineHeight * UNIT,
  )
  return context.canvas
}

function paintTitleFromTopToBottom(
  context: CanvasRenderingContext2D,
  title: string,
  artTop: number,
) {
  context.translate(SPINE_WIDTH / 2, artTop + MARGIN / 2)
  context.rotate(Math.PI / 2)
  context.textAlign = 'left'
  context.fillStyle = 'white'
  context.font = `700 ${SPINE_WIDTH * 0.5}px ${FONT}`
  const squeezeToWidth = context.canvas.height - artTop - MARGIN
  context.fillText(title, 0, 0, squeezeToWidth)
}

function paintBack(game: Game, cover: HTMLImageElement, paperHeight: number) {
  const context = createContext(FLAT_WIDTH, paperHeight)
  paintDarkenedAverageColor(context, cover)
  context.fillStyle = 'white'
  context.textBaseline = 'top'

  const { nextY } = paintParagraph(context, game.name, {
    y: MARGIN,
    size: 120,
    weight: 700,
    maxLines: 3,
  })
  const summaryTop = nextY + MARGIN / 2
  paintParagraph(context, game.summary, {
    y: summaryTop,
    size: SUMMARY_SIZE,
    weight: 400,
    maxLines: Math.min(
      20,
      Math.floor(
        (context.canvas.height - summaryTop) / (SUMMARY_SIZE * LINE_SPACING),
      ),
    ),
  })
  return context.canvas
}

function createContext(width: number, paperHeight: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(paperHeight * UNIT)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser has no 2D canvas')
  context.textBaseline = 'middle'
  context.imageSmoothingQuality = 'high'
  return context
}

function paintBand(
  context: CanvasRenderingContext2D,
  width: number,
  bandHeight: number,
  strip: PrintedStrip,
) {
  context.fillStyle = strip.background
  if (strip.gradientEnd && width === FLAT_WIDTH) {
    const gradient = context.createLinearGradient(0, 0, width, 0)
    gradient.addColorStop(0, strip.background)
    gradient.addColorStop(1, strip.gradientEnd)
    context.fillStyle = gradient
  }
  context.fillRect(0, 0, width, bandHeight)
  context.fillStyle = strip.line
  context.fillRect(0, bandHeight, width, strip.lineHeight * UNIT)
  context.fillStyle = strip.ink
}

function paintDarkenedAverageColor(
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

function paintParagraph(
  context: CanvasRenderingContext2D,
  text: string,
  { y, size, weight, maxLines }: TextOptions,
) {
  context.font = `${weight} ${size}px ${FONT}`
  const maxWidth = FLAT_WIDTH - 2 * MARGIN
  const lines = wrapText(context, text, maxWidth)
  const visible = lines.slice(0, maxLines)
  if (lines.length > maxLines) visible[maxLines - 1] += '…'

  const lineHeight = size * LINE_SPACING
  visible.forEach((line, index) => {
    context.fillText(line, MARGIN, y + index * lineHeight, maxWidth)
  })
  return { nextY: y + visible.length * lineHeight }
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
