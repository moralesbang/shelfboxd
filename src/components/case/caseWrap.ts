import { BufferGeometry, Float32BufferAttribute } from 'three'

/** A case centered at the origin: spine on the left (-x), front facing +z. */
export type CaseSize = {
  width: number
  depth: number
  /** Radius of the two vertical edges next to the spine. */
  cornerRadius: number
}

export type WrapSection = 'back' | 'spine' | 'front'

type WrapOptions = {
  height: number
  /** Distance from the case surface. */
  offset: number
  /** Uncovered strip next to the opening side. */
  openingInset: number
  /** Only build one section, with its own 0-1 texture coordinates. */
  section?: WrapSection
  /** Bends the normals like loose film. The surface itself stays flat. */
  rippleHeight?: number
}

type ProfilePoint = {
  x: number
  z: number
  normalX: number
  normalZ: number
  /** Distance along the profile, from the back opening to the front one. */
  length: number
}

const FLAT_SEGMENTS = 96
// Per quarter turn. It must be even: sections meet in the middle of a corner.
const CORNER_SEGMENTS = 8
const ROWS = 120

const FIRST_SEAM = FLAT_SEGMENTS + CORNER_SEGMENTS / 2
const SECOND_SEAM = FIRST_SEAM + CORNER_SEGMENTS + 1

const SECTION_RANGES: Record<WrapSection, [first: number, last: number]> = {
  back: [0, FIRST_SEAM],
  spine: [FIRST_SEAM, SECOND_SEAM],
  front: [SECOND_SEAM, SECOND_SEAM + FIRST_SEAM],
}

/**
 * A sheet that wraps the back, the spine and the front without a break, like
 * the printed insert of a real case and the clear film over it.
 */
export function createWrapGeometry(size: CaseSize, options: WrapOptions) {
  const { height, section, rippleHeight = 0 } = options
  const profile = createProfile(size, options)
  const [first, last] = section
    ? SECTION_RANGES[section]
    : [0, profile.length - 1]
  const points = profile.slice(first, last + 1)
  const lengths = points.map((point) => point.length)
  const start = Math.min(...lengths)
  const totalLength = Math.max(...lengths) - start

  const positions: Array<number> = []
  const normals: Array<number> = []
  const uvs: Array<number> = []
  const indices: Array<number> = []

  for (let row = 0; row <= ROWS; row++) {
    const v = row / ROWS
    const y = (v - 0.5) * height
    for (const point of points) {
      // The film is tight around the spine, where the normal has no z.
      const strength = rippleHeight * Math.abs(point.normalZ)
      const [slopeAlong, slopeUp] = rippleSlope(point.length, y)
      const along = -slopeAlong * strength
      const up = -slopeUp * strength
      // The direction along the profile is the normal turned 90 degrees.
      const x = point.normalX + along * point.normalZ
      const z = point.normalZ - along * point.normalX
      const magnitude = Math.hypot(x, up, z)

      positions.push(point.x, y, point.z)
      normals.push(x / magnitude, up / magnitude, z / magnitude)
      uvs.push((point.length - start) / totalLength, v)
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

/** The outline seen from above: back, corner, spine, corner, front. */
function createProfile(
  { width, depth, cornerRadius }: CaseSize,
  { offset, openingInset }: WrapOptions,
) {
  const openingX = width / 2 - openingInset
  const cornerX = -width / 2 + cornerRadius
  const cornerZ = depth / 2 - cornerRadius
  const radius = cornerRadius + offset
  const points: Array<ProfilePoint> = []

  const add = (x: number, z: number, normalX: number, normalZ: number) => {
    const previous = points.at(-1)
    const length = previous
      ? previous.length + Math.hypot(x - previous.x, z - previous.z)
      : 0
    points.push({ x, z, normalX, normalZ, length })
  }

  for (let i = 0; i < FLAT_SEGMENTS; i++) {
    const x = openingX + (cornerX - openingX) * (i / FLAT_SEGMENTS)
    add(x, -depth / 2 - offset, 0, -1)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= CORNER_SEGMENTS; i++) {
      // Back corner: from -z to -x. Front corner: from -x to +z.
      const turn = (i / CORNER_SEGMENTS) * (Math.PI / 2)
      const normalX = side < 0 ? -Math.sin(turn) : -Math.cos(turn)
      const normalZ = side < 0 ? -Math.cos(turn) : Math.sin(turn)
      add(
        cornerX + normalX * radius,
        side * cornerZ + normalZ * radius,
        normalX,
        normalZ,
      )
    }
  }
  for (let i = 1; i <= FLAT_SEGMENTS; i++) {
    const x = cornerX + (openingX - cornerX) * (i / FLAT_SEGMENTS)
    add(x, depth / 2 + offset, 0, 1)
  }

  return points
}

/** Slopes of a surface made of a few overlapping waves. */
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
