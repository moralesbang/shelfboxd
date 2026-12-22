import { RoundedBox, useTexture } from '@react-three/drei'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  CanvasTexture,
  CustomBlending,
  DoubleSide,
  ImageLoader,
  MathUtils,
  OneFactor,
  SRGBColorSpace,
  ZeroFactor,
} from 'three'
import type { Group, Texture } from 'three'

import type { Game } from '#/games/game'

import { paintPaper } from './casePaper'
import { createWrapGeometry } from './caseWrap'
import type { WrapSection } from './caseWrap'

const MM_PER_UNIT = 100
const CASE_WIDTH = 135 / MM_PER_UNIT
export const CASE_HEIGHT = 170 / MM_PER_UNIT
const CASE_DEPTH = 14 / MM_PER_UNIT
const CORNER_RADIUS = 0.01
const SPINE_WIDTH = 0.03
const SHELL_WIDTH = CASE_WIDTH - SPINE_WIDTH

const CASE_SIZE = {
  width: CASE_WIDTH,
  depth: CASE_DEPTH,
  spineCornerRadius: CORNER_RADIUS,
}

const PLASTIC_COLOR = '#0f5cff'
const PLASTIC_OPACITY_PER_WALL = 0.4
const UNLIT_PAPER_COLOR = '#a8a8a8'
const STREAKS_WITHOUT_GLARE = { ior: 2.333, specularIntensity: 0.15 }

export const RENDER_ORDER = { floorShadow: 0, plastic: 1, sleeve: 2 }

const LID_SIDE = 1
const TRAY_SIDE = -1

const PAPER = {
  height: 1.62,
  distanceFromCase: 0.001,
  uncoveredAtOpening: 0.02,
}
const PAPER_GEOMETRIES = {
  back: createWrapGeometry(CASE_SIZE, { ...PAPER, onlySection: 'back' }),
  spine: createWrapGeometry(CASE_SIZE, { ...PAPER, onlySection: 'spine' }),
  front: createWrapGeometry(CASE_SIZE, { ...PAPER, onlySection: 'front' }),
}

const UNPRINTED_PAPER_GEOMETRY = createWrapGeometry(CASE_SIZE, PAPER)

const SLEEVE_GEOMETRY = createWrapGeometry(CASE_SIZE, {
  height: 1.68,
  distanceFromCase: 0.004,
  uncoveredAtOpening: 0.012,
  reflectionRippleHeight: 0.0035,
})

const INTRO_SCALE = 0.6
const INTRO_TURN = -Math.PI

export type CasePaper =
  | { kind: 'scanned'; coverDir: string }
  | { kind: 'drawn'; game: Game }

type GameCaseProps = {
  paper: CasePaper
  skipMotion: boolean
  onLoad: () => void
}

export function GameCase({ paper, skipMotion, onLoad }: GameCaseProps) {
  const root = useRef<Group>(null)
  const intro = useRef(skipMotion ? 1 : 0)

  useEffect(onLoad, [onLoad])

  useFrame((_, delta) => {
    if (!root.current) return
    intro.current = MathUtils.damp(intro.current, 1, 3, delta)
    root.current.rotation.y = INTRO_TURN * (1 - intro.current)
    root.current.scale.setScalar(MathUtils.lerp(INTRO_SCALE, 1, intro.current))
  })

  return (
    <group ref={root}>
      <Plastic
        size={[SPINE_WIDTH, CASE_HEIGHT, CASE_DEPTH]}
        position={[(SPINE_WIDTH - CASE_WIDTH) / 2, 0, 0]}
      />
      {[LID_SIDE, TRAY_SIDE].map((side) => (
        <Plastic
          key={side}
          size={[SHELL_WIDTH, CASE_HEIGHT, CASE_DEPTH / 2]}
          position={[SPINE_WIDTH / 2, 0, (side * CASE_DEPTH) / 4]}
        />
      ))}
      {paper.kind === 'scanned' ? (
        <ScannedPaper coverDir={paper.coverDir} />
      ) : (
        <DrawnPaper game={paper.game} />
      )}
      <UnprintedPaperSide />
      <PlasticSleeve />
    </group>
  )
}

type Vector3Tuple = [x: number, y: number, z: number]

function Plastic({
  size,
  position,
}: {
  size: Vector3Tuple
  position: Vector3Tuple
}) {
  return (
    <RoundedBox
      args={size}
      position={position}
      radius={CORNER_RADIUS}
      smoothness={4}
      renderOrder={RENDER_ORDER.plastic}
    >
      <meshPhysicalMaterial
        color={PLASTIC_COLOR}
        roughness={0.3}
        clearcoat={1}
        transparent
        opacity={PLASTIC_OPACITY_PER_WALL}
        side={DoubleSide}
        depthWrite={false}
      />
    </RoundedBox>
  )
}

function ScannedPaper({ coverDir }: { coverDir: string }) {
  const textures = useTexture({
    back: `${coverDir}/back.jpg`,
    spine: `${coverDir}/spine.jpg`,
    front: `${coverDir}/front.jpg`,
  })
  return <PaperInsert textures={textures} />
}

function DrawnPaper({ game }: { game: Game }) {
  const cover = useLoader(ImageLoader, game.coverUrl)
  const textures = useMemo(() => {
    const { back, spine, front } = paintPaper(game, cover)
    return {
      back: new CanvasTexture(back),
      spine: new CanvasTexture(spine),
      front: new CanvasTexture(front),
    }
  }, [game, cover])

  useEffect(
    () => () => Object.values(textures).forEach((texture) => texture.dispose()),
    [textures],
  )

  return <PaperInsert textures={textures} />
}

function PaperInsert({ textures }: { textures: Record<WrapSection, Texture> }) {
  const maxAnisotropy = useThree(({ gl }) => gl.capabilities.getMaxAnisotropy())

  return (['back', 'spine', 'front'] as const).map((section) => (
    <mesh key={section} geometry={PAPER_GEOMETRIES[section]}>
      <meshStandardMaterial
        map={textures[section]}
        map-colorSpace={SRGBColorSpace}
        map-anisotropy={maxAnisotropy}
        roughness={1}
        envMapIntensity={0.6}
      />
    </mesh>
  ))
}

function UnprintedPaperSide() {
  return (
    <mesh geometry={UNPRINTED_PAPER_GEOMETRY}>
      <meshStandardMaterial
        color={UNLIT_PAPER_COLOR}
        roughness={1}
        side={BackSide}
      />
    </mesh>
  )
}

function PlasticSleeve() {
  return (
    <mesh geometry={SLEEVE_GEOMETRY} renderOrder={RENDER_ORDER.sleeve}>
      <meshPhysicalMaterial
        color="black"
        roughness={0.06}
        {...STREAKS_WITHOUT_GLARE}
        blending={CustomBlending}
        blendSrc={OneFactor}
        blendDst={OneFactor}
        blendSrcAlpha={ZeroFactor}
        blendDstAlpha={OneFactor}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
