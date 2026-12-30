import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { MathUtils, Vector3 } from 'three'

import type { RoomShot } from '#/components/room/roomMenu'
import type { ShelfView } from '#/components/room/shelf'
import type { Stereo } from '#/components/room/Stereo'

import { Apartment, StereoSystem } from './Apartment'
import { ShelfCases, shelfShot } from './ShelfCases'

type Shot = {
  position: Vector3
  target: Vector3
  fov: number
  minAspect: number
}

const shots: Record<Exclude<RoomShot, 'collection-open'>, Shot> = {
  wide: {
    position: new Vector3(-1.6, 16.5, 20),
    target: new Vector3(-1.1, 5.1, -10),
    fov: 39,
    minAspect: 1.7,
  },
  collection: {
    position: new Vector3(-8, 12, 9),
    target: new Vector3(-12, 4, -12),
    fov: 41,
    minAspect: 0.95,
  },
  search: {
    position: new Vector3(-3.45, 12, 8),
    target: new Vector3(-7, 6.5, -21),
    fov: 29,
    minAspect: 1.7,
  },
  music: {
    position: new Vector3(8, 11, 5),
    target: new Vector3(12, 5, -12),
    fov: 33,
    minAspect: 0.95,
  },
  'search-open': {
    position: new Vector3(-6.2, 6.5, -14.4),
    target: new Vector3(-7.25, 6.5, -21),
    fov: 39,
    minAspect: 1.45,
  },
  'music-open': {
    position: new Vector3(8.5, 7.3, -3.71),
    target: new Vector3(12, 5.9, -12),
    fov: 35,
    minAspect: 1.45,
  },
}

function RoomCamera({ next, motion }: { next: Shot; motion: MediaQueryList }) {
  const [target] = useState(() => shots.wide.target.clone())
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    invalidate()
  })
  useFrame(({ camera }, delta) => {
    if (!('isPerspectiveCamera' in camera)) return
    const fov = MathUtils.radToDeg(
      2 *
        Math.atan(
          Math.tan(MathUtils.degToRad(next.fov / 2)) *
            Math.max(1, next.minAspect / camera.aspect),
        ),
    )
    const settled =
      camera.position.distanceToSquared(next.position) < 0.000001 &&
      target.distanceToSquared(next.target) < 0.000001 &&
      Math.abs(camera.fov - fov) < 0.001
    const cut = motion.matches || settled
    const amount = cut ? 1 : MathUtils.damp(0, 1, 7, Math.min(delta, 0.05))
    camera.position.lerp(next.position, amount)
    target.lerp(next.target, amount)
    const distance = Math.hypot(camera.position.x, camera.position.z)
    camera.position.y = Math.max(
      camera.position.y,
      13 - (distance * distance) / 4,
    )
    camera.lookAt(target)
    camera.fov = MathUtils.lerp(camera.fov, fov, amount)
    camera.updateProjectionMatrix()
    if (!cut) invalidate()
  })
  return null
}

export type RoomSceneProps = {
  shot: RoomShot
  shelf: ShelfView
  display: Stereo['display']
  onMusic: () => void
}

export function RoomScene({ shot, shelf, display, onMusic }: RoomSceneProps) {
  const [motion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)'),
  )
  const reduced = useSyncExternalStore(
    (notify) => {
      motion.addEventListener('change', notify)
      return () => motion.removeEventListener('change', notify)
    },
    () => motion.matches,
  )
  const open = shot === 'collection-open'
  const next = open ? shelfShot(shelf) : shots[shot]
  return (
    <Canvas
      flat
      frameloop="demand"
      camera={{ position: shots.wide.position.toArray(), fov: shots.wide.fov }}
    >
      <color attach="background" args={['#bcbcbc']} />
      <hemisphereLight
        position={[-4, 8, 5]}
        groundColor="#777777"
        intensity={3.5}
      />
      <RoomCamera next={next} motion={motion} />
      <StereoSystem
        display={display}
        reduced={reduced}
        focused={shot === 'music'}
        onMusic={onMusic}
      />
      <Apartment>
        <ShelfCases shelf={shelf} open={open} motion={motion} />
      </Apartment>
    </Canvas>
  )
}
