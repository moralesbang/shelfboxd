import { useFrame, useLoader, useThree } from '@react-three/fiber'
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { BackSide, ImageLoader, MathUtils, Matrix4, Vector3 } from 'three'
import type { Group, Mesh } from 'three'

import { CASES_PER_ROW, SHELF_ROWS, slotOf } from '#/components/room/shelf'
import type { ShelfView } from '#/components/room/shelf'

import { caseFor } from '../case/caseModels'
import { GameCase } from '../case/GameCase'
import { createShelfBatches, ShelfModels, ShelfPaper } from './ShelfModels'

export const SHELF_ORIGIN = new Vector3(-13.7, 0, -12.2)
export const SHELF_ANGLE = 0.86
export const ROW_HEIGHT = 2.4
const { width, height, depth } = caseFor()
const rest = 0.1
const peek = 0.16
const held = 0.65
const hidden = new Matrix4().makeScale(0, 0, 0)

function slotPosition(index: number) {
  const { row, column } = slotOf(index)
  return new Vector3(
    (column - (CASES_PER_ROW - 1) / 2) * (depth + 0.005),
    (SHELF_ROWS - 1 - row) * ROW_HEIGHT + 0.4 + height / 2,
    rest,
  )
}

function worldPosition(point: Vector3) {
  return point
    .applyAxisAngle(new Vector3(0, 1, 0), SHELF_ANGLE)
    .add(SHELF_ORIGIN)
}

export function shelfShot({ games, selected }: ShelfView) {
  const empty = !games[selected]
  const center = empty ? new Vector3(0, 5, 0) : slotPosition(selected)
  const offset = empty ? new Vector3(0, 0, 10) : new Vector3(0.55, 0.22, 6.3)
  return {
    position: worldPosition(center.clone().add(offset)),
    target: worldPosition(
      empty ? center : center.add(new Vector3(0, -0.04, 1.2)),
    ),
    fov: 38,
    minAspect: empty ? 1.45 : 0.9,
  }
}

type Props = { shelf: ShelfView; open: boolean; motion: MediaQueryList }

export function ShelfCases({
  shelf: { games, selected, taken },
  open,
  motion,
}: Props) {
  const invalidate = useThree((state) => state.invalidate)
  const [returningIndex, setReturningIndex] = useState<number | null>(null)
  const detailedIndex = open && taken ? selected : returningIndex
  const entry = detailedIndex === null ? undefined : games[detailedIndex]
  const game = entry?.game
  const detailed = useRef<Group>(null)
  const { slots, batches } = useMemo(() => createShelfBatches(games), [games])
  const outline = useRef<Mesh>(null)
  const [placement] = useState(() => new Matrix4())
  const times = useRef<number[]>([])

  useEffect(() => {
    if (!open || !games[selected]?.game) return undefined
    const timer = window.setTimeout(() => {
      for (const index of [selected, selected - 1, selected + 1]) {
        const neighbor = games[index]?.game
        if (neighbor) useLoader.preload(ImageLoader, neighbor.coverUrl)
      }
    }, 150)
    return () => window.clearTimeout(timer)
  }, [games, open, selected])

  useLayoutEffect(() => {
    times.current = slots.map((place, index) => {
      place(
        placement.makeRotationY(Math.PI / 2).setPosition(slotPosition(index)),
      )
      return 0
    })
  }, [slots, placement])

  useFrame((_, delta) => {
    const edge = outline.current
    if (!edge) return
    if (taken && game && selected !== returningIndex)
      setReturningIndex(selected)
    const step = Math.min(delta, 0.05)
    let moving = false
    times.current.forEach((time, index) => {
      const active = open && index === selected
      const goal = active ? (taken ? held : peek) : 0
      if (time === goal && index !== detailedIndex) return
      const next =
        motion.matches || Math.abs(goal - time) <= step
          ? goal
          : time + Math.sign(goal - time) * step
      times.current[index] = next
      if (next !== goal) moving = true
      const position = slotPosition(index)
      position.z +=
        (width / 4) * MathUtils.smoothstep(next, 0, peek) +
        1.85 * MathUtils.smoothstep(next, peek, held)
      const turn = (-Math.PI / 2) * MathUtils.smoothstep(next, 0.49, held)
      placement.makeRotationY(turn + Math.PI / 2).setPosition(position)
      const model = index === detailedIndex ? detailed.current : null
      const showModel = model && next > peek
      if (model) {
        model.visible = next > peek
        model.position.copy(position)
        model.rotation.y = turn + Math.PI / 2
      }
      if (index === detailedIndex && !taken && next <= peek) {
        setReturningIndex(null)
      }
      slots[index]?.(showModel ? hidden : placement)
      if (active) {
        edge.visible = !showModel
        edge.position.copy(position)
        edge.rotation.y = turn
      }
    })
    if (moving) invalidate()
  })

  return (
    <>
      {game && (
        <Suspense key={detailedIndex} fallback={null}>
          <group ref={detailed}>
            <GameCase
              model={caseFor(game.supportedConsoles)}
              paper={{ kind: 'drawn', game }}
              renderPaper={(paper, geometry) => (
                <ShelfPaper entry={entry} geometry={geometry} motion={motion}>
                  {paper}
                </ShelfPaper>
              )}
              skipMotion
              onLoad={invalidate}
            />
          </group>
        </Suspense>
      )}
      {games.length > 0 && (
        <Suspense fallback={null}>
          <ShelfModels games={games} batches={batches} />
        </Suspense>
      )}
      <mesh ref={outline} visible={open && !!games[selected]}>
        <boxGeometry args={[depth + 0.036, height + 0.036, width + 0.036]} />
        <meshBasicMaterial color="#fde047" side={BackSide} />
      </mesh>
    </>
  )
}
