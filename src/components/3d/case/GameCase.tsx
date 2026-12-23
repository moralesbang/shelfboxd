import { useGLTF, useTexture } from '@react-three/drei'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  CanvasTexture,
  CustomBlending,
  DoubleSide,
  ImageLoader,
  MathUtils,
  Mesh,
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
const SPINE_RADIUS = 1.5 / MM_PER_UNIT

const CASE_SIZE = {
  width: CASE_WIDTH,
  depth: CASE_DEPTH,
  spineCornerRadius: SPINE_RADIUS,
}

const PLASTIC_COLOR = '#0f5cff'
const PLASTIC_OPACITY_PER_SURFACE = 1 - Math.sqrt(1 - 0.4)
const UNLIT_PAPER_COLOR = '#a8a8a8'
const STREAKS_WITHOUT_GLARE = { ior: 2.333, specularIntensity: 0.15 }

export const RENDER_ORDER = { floorShadow: 0, plastic: 1, sleeve: 2 }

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
      <CaseModel />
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

function CaseModel() {
  const { nodes } = useGLTF('/models/ps5-case.glb', false, false)
  const { Shell, Disc, Hub, Tray } = nodes
  if (
    !(
      Shell instanceof Mesh &&
      Disc instanceof Mesh &&
      Hub instanceof Mesh &&
      Tray instanceof Mesh
    )
  ) {
    throw new Error('Invalid PS5 case model')
  }

  return (
    <>
      <mesh geometry={Disc.geometry}>
        <meshStandardMaterial
          color="#bcc3cd"
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>
      <mesh geometry={Hub.geometry} material={Hub.material} />
      <mesh geometry={Tray.geometry} material={Tray.material} />
      <mesh geometry={Shell.geometry} renderOrder={RENDER_ORDER.plastic}>
        <meshPhysicalMaterial
          color={PLASTIC_COLOR}
          roughness={0.3}
          clearcoat={1}
          transparent
          opacity={PLASTIC_OPACITY_PER_SURFACE}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </>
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
