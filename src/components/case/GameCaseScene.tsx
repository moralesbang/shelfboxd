import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import type { ComponentRef, RefObject } from 'react'
import { MathUtils } from 'three'

import type { Game } from '#/games/game'

import { CASE_HEIGHT, GameCase } from './GameCase'
import type { CasePaper } from './GameCase'

// Set VITE_COVER_DIR in .env.local to preview a cover that must not be committed.
const COVER_DIR = import.meta.env.VITE_COVER_DIR ?? '/covers/ember-hollow'

const IDLE_DELAY_MS = 3000

// Tall light strips around the case; angles in degrees, 0 is the front.
const STRIP_DISTANCE = 6
const SLEEVE_STRIPS = [
  { angle: -48, width: 0.4 },
  { angle: -27, width: 0.2 },
  { angle: -8, width: 0.25 },
  { angle: 14, width: 0.2 },
  { angle: 30, width: 0.35 },
  { angle: 52, width: 0.3 },
  { angle: 140, width: 0.35 },
  { angle: 165, width: 0.25 },
  { angle: 190, width: 0.2 },
  { angle: 215, width: 0.4 },
]

// Browser only: this component never renders on the server.
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function GameCaseScene({ game }: { game?: Game }) {
  const paper: CasePaper = game
    ? { kind: 'drawn', game }
    : { kind: 'scanned', coverDir: COVER_DIR }
  const [skipMotion] = useState(prefersReducedMotion)
  const [isIdle, setIsIdle] = useState(true)
  const idleTimer = useRef<number>(undefined)
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)

  useEffect(() => () => window.clearTimeout(idleTimer.current), [])

  const pauseIdle = () => {
    window.clearTimeout(idleTimer.current)
    setIsIdle(false)
  }

  const resumeIdleLater = () => {
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setIsIdle(true), IDLE_DELAY_MS)
  }

  return (
    <div className="h-full bg-radial from-slate-500 to-slate-900">
      {/* `flat` disables tone mapping, which would shift the cover colors. */}
      <Canvas flat camera={{ position: [-1.5, 0.6, 3.7], fov: 40 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[-2, 3, 5]} intensity={1.2} />
        <directionalLight position={[2, 3, -5]} intensity={1.2} />
        <Suspense fallback={null}>
          <GameCase
            // A new game gets a new case, which plays the intro again.
            key={game?.coverUrl}
            paper={paper}
            skipMotion={skipMotion}
          />
        </Suspense>
        <ContactShadows
          position={[0, -CASE_HEIGHT / 2 - 0.08, 0]}
          scale={6}
          far={2}
          blur={2.2}
          opacity={0.7}
        />
        {/* Studio softboxes, only seen as reflections on the plastic. */}
        <Environment resolution={512}>
          <Lightformer position={[0, 5, 2]} scale={[6, 2, 1]} intensity={2} />
          <Lightformer
            position={[-5, 1, 2]}
            scale={[1.5, 5, 1]}
            intensity={3}
          />
          <Lightformer position={[5, 1, 1]} scale={[1, 5, 1]} intensity={2} />
          <Lightformer
            position={[0, 1, -5]}
            scale={[5, 3, 1]}
            intensity={1.5}
          />
          {/* These draw the streaks on the sleeve, from any angle. */}
          {SLEEVE_STRIPS.map(({ angle, width }) => (
            <Lightformer
              key={angle}
              position={[
                STRIP_DISTANCE * Math.sin(MathUtils.degToRad(angle)),
                0,
                STRIP_DISTANCE * Math.cos(MathUtils.degToRad(angle)),
              ]}
              scale={[width, 9, 1]}
              intensity={5.5}
            />
          ))}
        </Environment>
        <StartFromFront key={game?.coverUrl} controls={controls} />
        <OrbitControls
          ref={controls}
          enablePan={false}
          minDistance={2.5}
          maxDistance={8}
          maxPolarAngle={Math.PI * 0.55}
          autoRotate={isIdle && !skipMotion}
          autoRotateSpeed={0.6}
          onStart={pauseIdle}
          onEnd={resumeIdleLater}
        />
      </Canvas>
    </div>
  )
}

type StartFromFrontProps = {
  controls: RefObject<ComponentRef<typeof OrbitControls> | null>
}

function StartFromFront({ controls }: StartFromFrontProps) {
  useEffect(() => controls.current?.reset(), [controls])
  return null
}
