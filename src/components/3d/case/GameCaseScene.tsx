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

import { caseFor } from './caseModels'
import { GameCase, RENDER_ORDER } from './GameCase'
import type { CasePaper } from './GameCase'

const COVER_DIR = import.meta.env.VITE_COVER_DIR ?? '/covers/ember-hollow'

const IDLE_DELAY_MS = 3000

const STRIP_DISTANCE = 6
const SLEEVE_STRIPS = [
  { degreesFromFront: -48, width: 0.4 },
  { degreesFromFront: -27, width: 0.2 },
  { degreesFromFront: -8, width: 0.25 },
  { degreesFromFront: 14, width: 0.2 },
  { degreesFromFront: 30, width: 0.35 },
  { degreesFromFront: 52, width: 0.3 },
  { degreesFromFront: 140, width: 0.35 },
  { degreesFromFront: 165, width: 0.25 },
  { degreesFromFront: 190, width: 0.2 },
  { degreesFromFront: 215, width: 0.4 },
]

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const BACKGROUND = 'h-full bg-radial from-slate-500 to-slate-900'

export function GameCaseScene({ game }: { game?: Game }) {
  const [canDrawIn3d] = useState(hasWebGL)
  const label = game ? `${game.name} case` : 'Sample case'

  return canDrawIn3d ? (
    <Scene3d game={game} label={label} />
  ) : (
    <FlatCover
      coverUrl={game?.coverUrl ?? `${COVER_DIR}/front.jpg`}
      label={label}
    />
  )
}

function hasWebGL() {
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

function FlatCover({ coverUrl, label }: { coverUrl: string; label: string }) {
  return (
    <div className={`${BACKGROUND} flex items-center justify-center p-8`}>
      <img
        src={coverUrl}
        alt={label}
        className="max-h-3/5 max-w-full rounded shadow-2xl"
      />
    </div>
  )
}

function Scene3d({ game, label }: { game?: Game; label: string }) {
  const model = caseFor(game?.supportedConsoles)
  const paper: CasePaper = game
    ? { kind: 'drawn', game }
    : { kind: 'scanned', coverDir: COVER_DIR }
  const [loadedLabel, setLoadedLabel] = useState<string>()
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
    <div
      className={BACKGROUND}
      {...(loadedLabel === label && { role: 'img', 'aria-label': label })}
    >
      <Canvas flat camera={{ position: [-1.5, 0.6, 3.7], fov: 40 }}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[-2, 3, 5]} intensity={0.85} />
        <directionalLight position={[2, 3, -5]} intensity={0.85} />
        <Suspense fallback={null}>
          <GameCase
            key={game?.externalId}
            model={model}
            paper={paper}
            skipMotion={skipMotion}
            onLoad={() => setLoadedLabel(label)}
          />
        </Suspense>
        <ContactShadows
          position={[0, -model.height / 2 - 0.08, 0]}
          scale={6}
          far={2}
          blur={2.2}
          opacity={0.7}
          renderOrder={RENDER_ORDER.floorShadow}
        />
        <Environment resolution={512}>
          <StudioSoftboxes />
          <SleeveStreakLights />
        </Environment>
        <StartFromFront key={game?.externalId} controls={controls} />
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

function StudioSoftboxes() {
  return (
    <>
      <Lightformer position={[0, 5, 2]} scale={[6, 2, 1]} intensity={1.4} />
      <Lightformer position={[-5, 1, 2]} scale={[1.5, 5, 1]} intensity={2.1} />
      <Lightformer position={[5, 1, 1]} scale={[1, 5, 1]} intensity={1.4} />
      <Lightformer position={[0, 1, -5]} scale={[5, 3, 1]} intensity={1.05} />
    </>
  )
}

function SleeveStreakLights() {
  return SLEEVE_STRIPS.map(({ degreesFromFront, width }) => (
    <Lightformer
      key={degreesFromFront}
      position={[
        STRIP_DISTANCE * Math.sin(MathUtils.degToRad(degreesFromFront)),
        0,
        STRIP_DISTANCE * Math.cos(MathUtils.degToRad(degreesFromFront)),
      ]}
      scale={[width, 9, 1]}
      intensity={3.5}
    />
  ))
}
