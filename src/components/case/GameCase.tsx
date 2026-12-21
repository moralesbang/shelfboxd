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

// PS5 case proportions (135 x 170 x 14 mm), where 1 scene unit = 100 mm.
const CASE_WIDTH = 1.35
export const CASE_HEIGHT = 1.7
const CASE_DEPTH = 0.14
const CORNER_RADIUS = 0.01
const SPINE_WIDTH = 0.03
const SHELL_WIDTH = CASE_WIDTH - SPINE_WIDTH

const CASE_SIZE = {
  width: CASE_WIDTH,
  depth: CASE_DEPTH,
  spineCornerRadius: CORNER_RADIUS,
}

const PLASTIC_COLOR = '#0f5cff'

// The plastic writes no depth, so the order matters: the floor shadow (0) must
// not darken it, and the shine of the sleeve goes on top.
const RENDER_ORDER = { plastic: 1, sleeve: 2 }

const PAPER = {
  height: 1.62,
  distanceFromCase: 0.001,
  uncoveredAtOpening: 0.02,
}
const PAPER_GEOMETRIES = {
  back: createWrapGeometry(CASE_SIZE, { ...PAPER, section: 'back' }),
  spine: createWrapGeometry(CASE_SIZE, { ...PAPER, section: 'spine' }),
  front: createWrapGeometry(CASE_SIZE, { ...PAPER, section: 'front' }),
}

const PAPER_INSIDE_GEOMETRY = createWrapGeometry(CASE_SIZE, PAPER)

const SLEEVE_GEOMETRY = createWrapGeometry(CASE_SIZE, {
  height: 1.68,
  distanceFromCase: 0.004,
  uncoveredAtOpening: 0.012,
  rippleHeight: 0.0035,
})

const INTRO_SCALE = 0.6
const INTRO_TURN = -Math.PI

export type CasePaper =
  /** A folder with `front.jpg`, `spine.jpg` and `back.jpg`. */
  | { kind: 'scanned'; coverDir: string }
  /** Drawn in the browser, for games that only have a cover. */
  | { kind: 'drawn'; game: Game }

type GameCaseProps = {
  paper: CasePaper
  skipMotion: boolean
}

export function GameCase({ paper, skipMotion }: GameCaseProps) {
  const root = useRef<Group>(null)
  const intro = useRef(skipMotion ? 1 : 0)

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
      {/* Lid and tray: the rounded edges leave a visible seam between them. */}
      {[1, -1].map((side) => (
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
      <PaperInside />
      <PlasticSleeve />
    </group>
  )
}

type Vector3Tuple = [x: number, y: number, z: number]

/**
 * Translucent shell. It uses alpha because `transmission` can't see the page
 * background behind the transparent canvas, which makes the blue look dull.
 */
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
        // Low, because each wall you look through adds its own layer of blue.
        opacity={0.4}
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

/** The printed sheet: matte, because all the shine comes from the sleeve. */
function PaperInsert({ textures }: { textures: Record<WrapSection, Texture> }) {
  const maxAnisotropy = useThree(({ gl }) => gl.capabilities.getMaxAnisotropy())

  return (['back', 'spine', 'front'] as const).map((section) => (
    <mesh key={section} geometry={PAPER_GEOMETRIES[section]}>
      <meshStandardMaterial
        map={textures[section]}
        map-colorSpace={SRGBColorSpace}
        // Keeps the print sharp when the case is seen from the side.
        map-anisotropy={maxAnisotropy}
        roughness={1}
        envMapIntensity={0.6}
      />
    </mesh>
  ))
}

/** The unprinted side of the sheet, seen through the plastic. */
function PaperInside() {
  return (
    <mesh geometry={PAPER_INSIDE_GEOMETRY}>
      {/* Grey instead of white: little light gets inside a closed case. */}
      <meshStandardMaterial color="#a8a8a8" roughness={1} side={BackSide} />
    </mesh>
  )
}

/**
 * Clear film over the paper. A black surface added on top draws only its
 * reflections; alpha stays untouched because the canvas is transparent.
 */
function PlasticSleeve() {
  return (
    <mesh geometry={SLEEVE_GEOMETRY} renderOrder={RENDER_ORDER.sleeve}>
      <meshPhysicalMaterial
        color="black"
        roughness={0.06}
        // A high `ior` keeps the front streaks, while a low `specularIntensity`
        // caps the glare that would hide the cover at grazing angles.
        ior={2.333}
        specularIntensity={0.15}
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
