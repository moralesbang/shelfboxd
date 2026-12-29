import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  CanvasTexture,
  Color,
  InstancedBufferAttribute,
  Mesh,
  SRGBColorSpace,
} from 'three'
import type {
  BufferGeometry,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  Matrix4,
  WebGLProgramParametersWithUniforms,
} from 'three'

import type { ShelfGame } from '#/components/room/shelf'

import { caseFor } from '../case/caseModels'
import type { CaseModel } from '../case/caseModels'
import type { WrapSection } from '../case/caseWrap'
import { createWrapGeometry } from '../case/caseWrap'

const maxColumns = 48
const cellWidth = 64
const cellHeight = 704

function drawLabel(
  ctx: CanvasRenderingContext2D,
  game: ShelfGame,
  model: CaseModel,
) {
  const { strip } = model
  const band = (cellHeight * strip.spineHeight) / model.paperHeight
  const center = cellWidth / 2
  ctx.fillStyle = game.spineColor
  ctx.fillRect(0, 0, cellWidth, cellHeight)
  const gradient = ctx.createLinearGradient(0, 0, 0, band)
  gradient.addColorStop(0, strip.background)
  gradient.addColorStop(1, strip.gradientEnd ?? strip.background)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, cellWidth, band)
  ctx.fillStyle = strip.line
  ctx.fillRect(
    0,
    band,
    cellWidth,
    (strip.lineHeight * cellHeight) / model.paperHeight,
  )
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = strip.ink
  ctx.save()
  ctx.translate(center, band / 2)
  if (strip.vertical) ctx.rotate(Math.PI / 2)
  ctx.font = strip.vertical ? 'bold 42px Arial' : 'bold 25px Arial'
  ctx.fillText(strip.text, 0, 1, strip.vertical ? band - 16 : 54)
  ctx.restore()
  const { r, g, b } = new Color(game.spineColor)
  ctx.fillStyle =
    0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#080808' : 'white'
  ctx.save()
  ctx.translate(center, band + 18)
  ctx.rotate(Math.PI / 2)
  ctx.textAlign = 'left'
  ctx.font = 'bold 43px Arial'
  ctx.fillText(game.name, 0, 1, cellHeight - band - 36)
  ctx.restore()

  const sleeve = ctx.createLinearGradient(0, 0, cellWidth, 0)
  sleeve.addColorStop(0, 'rgba(0, 12, 40, 0.38)')
  sleeve.addColorStop(0.08, 'rgba(255, 255, 255, 0.28)')
  sleeve.addColorStop(0.17, 'rgba(255, 255, 255, 0)')
  sleeve.addColorStop(0.85, 'rgba(0, 12, 40, 0)')
  sleeve.addColorStop(1, 'rgba(0, 12, 40, 0.45)')
  ctx.fillStyle = sleeve
  ctx.fillRect(0, 0, cellWidth, cellHeight)
}

function shelfTexture(entry: ShelfGame, spine: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = spine ? cellWidth : 580
  canvas.height = cellHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Missing canvas context')
  const model = caseFor(entry.game?.supportedConsoles)
  if (spine) {
    drawLabel(ctx, entry, model)
  } else {
    const { strip } = model
    const band = (cellHeight * strip.frontHeight) / model.paperHeight
    ctx.fillStyle = entry.spineColor
    ctx.fillRect(0, 0, canvas.width, cellHeight)
    ctx.fillStyle = strip.background
    ctx.fillRect(0, 0, canvas.width, band)
    ctx.fillStyle = strip.ink
    ctx.textBaseline = 'middle'
    ctx.font = 'bold 42px Arial'
    ctx.fillText(strip.text, 24, band / 2)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.fillRect(0, band, canvas.width, cellHeight - band)
    ctx.fillStyle = 'white'
    ctx.textAlign = 'center'
    ctx.font = 'bold 48px Arial'
    ctx.fillText(
      entry.name,
      canvas.width / 2,
      cellHeight / 2,
      canvas.width - 48,
    )
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

type ShelfPaperProps = {
  entry: ShelfGame
  geometry: Record<WrapSection, BufferGeometry>
  motion: MediaQueryList
  children: ReactNode
}

export function ShelfPaper({
  entry,
  geometry,
  motion,
  children,
}: ShelfPaperProps) {
  const ready = useRef<Group>(null)
  const [showLabel, setShowLabel] = useState(true)
  const label = useRef<MeshBasicMaterial>(null)
  const face = useRef<MeshBasicMaterial>(null)
  const waited = useRef(false)
  const fadeStart = useRef<number | null>(null)
  const textures = useMemo(
    () => ({
      label: shelfTexture(entry, true),
      face: shelfTexture(entry, false),
    }),
    [entry],
  )
  useEffect(
    () => () => {
      textures.label.dispose()
      textures.face.dispose()
    },
    [textures],
  )

  useFrame(({ clock, invalidate }) => {
    if (!label.current || !face.current) return
    if (!ready.current) {
      waited.current = true
      return
    }
    fadeStart.current ??= clock.elapsedTime
    const elapsed = clock.elapsedTime - fadeStart.current
    const opacity =
      waited.current && !motion.matches ? Math.max(0, 1 - elapsed / 0.2) : 0
    label.current.opacity = opacity
    face.current.opacity = opacity
    if (opacity > 0) invalidate()
    else setShowLabel(false)
  })

  return (
    <>
      <Suspense fallback={null}>
        <group ref={ready}>{children}</group>
      </Suspense>
      {showLabel && (
        <>
          <mesh geometry={geometry.spine}>
            <meshBasicMaterial ref={label} map={textures.label} transparent />
          </mesh>
          <mesh geometry={geometry.front}>
            <meshBasicMaterial ref={face} map={textures.face} transparent />
          </mesh>
        </>
      )}
    </>
  )
}

type Batch = {
  model: CaseModel
  indices: number[]
  matrices: InstancedBufferAttribute
}

export function createShelfBatches(games: ReadonlyArray<ShelfGame>) {
  const groups = new Map<CaseModel, number[]>()
  games.forEach((game, index) => {
    const model = caseFor(game.game?.supportedConsoles ?? [game.platform])
    const indices = groups.get(model) ?? []
    indices.push(index)
    groups.set(model, indices)
  })
  const batches = Array.from(groups, ([model, indices]) => ({
    model,
    indices,
    matrices: new InstancedBufferAttribute(
      new Float32Array(indices.length * 16),
      16,
    ),
  }))
  const slots: Array<(matrix: Matrix4) => void> = []
  for (const { indices, matrices } of batches) {
    indices.forEach((index, local) => {
      slots[index] = (matrix) => {
        matrix.toArray(matrices.array, local * matrices.itemSize)
        matrices.needsUpdate = true
      }
    })
  }
  return { batches, slots }
}

function atlasFor(games: ReadonlyArray<ShelfGame>, batches: Batch[]) {
  const columns = Math.min(maxColumns, games.length)
  const canvas = document.createElement('canvas')
  canvas.width = columns * cellWidth
  canvas.height = Math.ceil(games.length / columns) * cellHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Missing canvas context')
  for (const { model, indices } of batches) {
    for (const index of indices) {
      const game = games[index]
      if (!game) continue
      ctx.save()
      ctx.translate(
        (index % columns) * cellWidth,
        Math.floor(index / columns) * cellHeight,
      )
      drawLabel(ctx, game, model)
      ctx.restore()
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.repeat.set(1 / columns, cellHeight / canvas.height)
  texture.anisotropy = 4
  return texture
}

function mapLabel(shader: WebGLProgramParametersWithUniforms) {
  shader.vertexShader =
    'attribute vec2 labelOffset;\n' +
    shader.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv += labelOffset;',
    )
}

function ModelBatch({ batch, atlas }: { batch: Batch; atlas: CanvasTexture }) {
  const { model, indices, matrices } = batch
  const { nodes } = useGLTF(model.url, false, false)
  const spine = useMemo(() => {
    const geometry = createWrapGeometry(model, {
      height: model.paperHeight,
      distanceFromCase: 0.002,
      uncoveredAtOpening: model.paperOpening,
      onlySection: 'spine',
    })
    geometry.translate(
      0,
      (model.height - model.paperHeight) / 2 - model.paperTop,
      0,
    )
    const columns = atlas.image.width / cellWidth
    const offsets = indices.flatMap((index) => [
      (index % columns) / columns,
      1 - (Math.floor(index / columns) + 1) * atlas.repeat.y,
    ])
    geometry.setAttribute(
      'labelOffset',
      new InstancedBufferAttribute(new Float32Array(offsets), 2),
    )
    return geometry
  }, [model, indices, atlas])
  useEffect(() => () => spine.dispose(), [spine])
  function shareMatrices(mesh: InstancedMesh | null) {
    if (mesh) mesh.instanceMatrix = matrices
  }
  return (
    <>
      {Object.values(nodes).map(
        (part) =>
          part instanceof Mesh && (
            <instancedMesh
              key={part.uuid}
              ref={shareMatrices}
              args={[part.geometry, undefined, indices.length]}
              frustumCulled={false}
            >
              <meshLambertMaterial
                color={part.name === 'Disc' ? '#bcc3cd' : model.plastic.color}
              />
            </instancedMesh>
          ),
      )}
      <instancedMesh
        ref={shareMatrices}
        args={[spine, undefined, indices.length]}
        frustumCulled={false}
      >
        <meshBasicMaterial map={atlas} onBeforeCompile={mapLabel} />
      </instancedMesh>
    </>
  )
}

export function ShelfModels({
  games,
  batches,
}: {
  games: ReadonlyArray<ShelfGame>
  batches: Batch[]
}) {
  const atlas = useMemo(() => atlasFor(games, batches), [games, batches])
  useEffect(() => () => atlas.dispose(), [atlas])
  return batches.map((batch) => (
    <ModelBatch key={batch.model.platform} batch={batch} atlas={atlas} />
  ))
}
