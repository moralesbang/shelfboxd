import { BufferGeometry, Float32BufferAttribute } from 'three'

export type CaseSize = {
  width: number
  depth: number
  spineCornerRadius: number
}

export type WrapSection = 'back' | 'spine' | 'front'

type WrapOptions = {
  height: number
  distanceFromCase: number
  uncoveredAtOpening: number
  onlySection?: WrapSection
  reflectionRippleHeight?: number
}

type Normal = { normalX: number; normalZ: number }

type OutlinePoint = Normal & {
  x: number
  z: number
  distanceFromBackOpening: number
}

const FLAT_SEGMENTS = 96
const HALF_CORNER_SEGMENTS = 4
const CORNER_SEGMENTS = HALF_CORNER_SEGMENTS * 2
const ROWS = 120

const FIRST_SEAM = FLAT_SEGMENTS + HALF_CORNER_SEGMENTS
const SECOND_SEAM = FIRST_SEAM + CORNER_SEGMENTS + 1

const SECTION_RANGES: Record<WrapSection, [first: number, last: number]> = {
  back: [0, FIRST_SEAM],
  spine: [FIRST_SEAM, SECOND_SEAM],
  front: [SECOND_SEAM, SECOND_SEAM + FIRST_SEAM],
}

export function createWrapGeometry(size: CaseSize, options: WrapOptions) {
  const { height, onlySection, reflectionRippleHeight = 0 } = options
  const outline = createOutlineFromAbove(size, options)
  const [first, last] = onlySection
    ? SECTION_RANGES[onlySection]
    : [0, outline.length - 1]
  const points = outline.slice(first, last + 1)
  const distances = points.map((point) => point.distanceFromBackOpening)
  const start = Math.min(...distances)
  const totalLength = Math.max(...distances) - start

  const positions: Array<number> = []
  const normals: Array<number> = []
  const uvs: Array<number> = []
  const indices: Array<number> = []

  for (let row = 0; row <= ROWS; row++) {
    const v = row / ROWS
    const y = (v - 0.5) * height
    for (const point of points) {
      const looseness = Math.abs(point.normalZ)
      const strength = reflectionRippleHeight * looseness
      const [slopeAlong, slopeUp] = rippleSlope(
        point.distanceFromBackOpening,
        y,
      )
      const along = -slopeAlong * strength
      const up = -slopeUp * strength
      const direction = quarterTurn(point)
      const x = point.normalX + along * direction.x
      const z = point.normalZ + along * direction.z
      const magnitude = Math.hypot(x, up, z)

      positions.push(point.x, y, point.z)
      normals.push(x / magnitude, up / magnitude, z / magnitude)
      uvs.push((point.distanceFromBackOpening - start) / totalLength, v)
    }
  }

  const columns = points.length
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < columns - 1; column++) {
      const a = row * columns + column
      const b = a + 1
      const c = a + columns
      const d = c + 1
      indices.push(a, b, d, a, d, c)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

function createOutlineFromAbove(
  { width, depth, spineCornerRadius }: CaseSize,
  { distanceFromCase, uncoveredAtOpening }: WrapOptions,
) {
  const openingX = width / 2 - uncoveredAtOpening
  const cornerX = -width / 2 + spineCornerRadius
  const cornerZ = depth / 2 - spineCornerRadius
  const radius = spineCornerRadius + distanceFromCase
  const points: Array<OutlinePoint> = []

  const add = (x: number, z: number, { normalX, normalZ }: Normal) => {
    const previous = points.at(-1)
    const distanceFromBackOpening = previous
      ? previous.distanceFromBackOpening +
        Math.hypot(x - previous.x, z - previous.z)
      : 0
    points.push({ x, z, normalX, normalZ, distanceFromBackOpening })
  }

  for (let i = 0; i < FLAT_SEGMENTS; i++) {
    const x = openingX + (cornerX - openingX) * (i / FLAT_SEGMENTS)
    add(x, -depth / 2 - distanceFromCase, { normalX: 0, normalZ: -1 })
  }
  const addCorner = (centerZ: number, normalAt: (turn: number) => Normal) => {
    for (let i = 0; i <= CORNER_SEGMENTS; i++) {
      const normal = normalAt((i / CORNER_SEGMENTS) * (Math.PI / 2))
      add(
        cornerX + normal.normalX * radius,
        centerZ + normal.normalZ * radius,
        normal,
      )
    }
  }
  addCorner(-cornerZ, backCornerNormal)
  addCorner(cornerZ, frontCornerNormal)
  for (let i = 1; i <= FLAT_SEGMENTS; i++) {
    const x = cornerX + (openingX - cornerX) * (i / FLAT_SEGMENTS)
    add(x, depth / 2 + distanceFromCase, { normalX: 0, normalZ: 1 })
  }

  return points
}

function backCornerNormal(turn: number): Normal {
  return { normalX: -Math.sin(turn), normalZ: -Math.cos(turn) }
}

function frontCornerNormal(turn: number): Normal {
  return { normalX: -Math.cos(turn), normalZ: Math.sin(turn) }
}

function quarterTurn({ normalX, normalZ }: Normal) {
  return { x: normalZ, z: -normalX }
}

function rippleSlope(
  along: number,
  y: number,
): [slopeAlong: number, slopeUp: number] {
  const step = 0.001
  const height = rippleAt(along, y)
  return [
    (rippleAt(along + step, y) - height) / step,
    (rippleAt(along, y + step) - height) / step,
  ]
}

function rippleAt(along: number, y: number) {
  return (
    Math.sin(along * 7 + Math.sin(y * 3.1) * 1.4) +
    0.6 * Math.sin(y * 9 + along * 4 + 1.3) +
    0.25 * Math.sin(along * 23 - y * 11 + Math.sin(y * 7) * 2)
  )
}
