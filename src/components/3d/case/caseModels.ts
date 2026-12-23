import type { GameConsole } from '#/games/game'

import type { CaseSize } from './caseWrap'

export type PrintedStrip = {
  text: string
  background: string
  gradientEnd?: string
  ink: string
  line: string
  lineHeight: number
  frontHeight: number
  spineHeight: number
  vertical: boolean
}

export type CaseModel = CaseSize & {
  platform: GameConsole
  url: string
  height: number
  plastic: { color: string; opacity: number; roughness: number }
  paperTop: number
  paperOpening: number
  strip: PrintedStrip
}

const blueCase = {
  url: '/models/blue-case.glb',
  width: 1.35,
  height: 1.7,
  depth: 0.14,
  spineCornerRadius: 0.015,
  plastic: {
    color: '#0f5cff',
    opacity: 1 - Math.sqrt(1 - 0.4),
    roughness: 0.3,
  },
}

export const PAPER_HEIGHT = 1.62

const sample: CaseModel = {
  ...blueCase,
  platform: 'ps5',
  paperTop: 0.04,
  paperOpening: 0.02,
  strip: {
    text: 'PS5',
    background: 'white',
    ink: 'black',
    line: '#0a3f94',
    lineHeight: PAPER_HEIGHT * 0.005,
    frontHeight: PAPER_HEIGHT * 0.095,
    spineHeight: PAPER_HEIGHT * 0.095,
    vertical: false,
  },
}

export const newestFirst: Array<CaseModel> = [
  sample,
  {
    ...blueCase,
    platform: 'ps4',
    paperTop: 0.05,
    paperOpening: 0.04,
    strip: {
      text: 'PS4',
      background: '#092467',
      gradientEnd: '#007bc6',
      ink: 'white',
      line: 'white',
      lineHeight: 0.007,
      frontHeight: 0.17,
      spineHeight: 0.36,
      vertical: true,
    },
  },
]

export function caseFor(consoles: ReadonlyArray<GameConsole> = []) {
  return (
    newestFirst.find(({ platform }) => consoles.includes(platform)) ?? sample
  )
}
