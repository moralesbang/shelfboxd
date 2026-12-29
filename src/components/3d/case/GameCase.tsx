import { useGLTF, useTexture } from '@react-three/drei'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import type { ReactNode } from 'react'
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

import type { CaseModel } from './caseModels'
import { paintPaper } from './casePaper'
import { createWrapGeometry } from './caseWrap'
import type { WrapSection } from './caseWrap'

const UNLIT_PAPER_COLOR = '#a8a8a8'
const STREAKS_WITHOUT_GLARE = { ior: 2.333, specularIntensity: 0.15 }

export const RENDER_ORDER = { floorShadow: 0, plastic: 1, sleeve: 2 }

function createWrap(model: CaseModel) {
  const paper = {
    height: model.paperHeight,
    distanceFromCase: 0.001,
    uncoveredAtOpening: model.paperOpening,
  }
  return {
    print: {
      back: createWrapGeometry(model, { ...paper, onlySection: 'back' }),
      spine: createWrapGeometry(model, { ...paper, onlySection: 'spine' }),
      front: createWrapGeometry(model, { ...paper, onlySection: 'front' }),
    },
    inside: createWrapGeometry(model, paper),
    sleeve: createWrapGeometry(model, {
      height: model.height - (model.sleeveTop + model.sleeveBottom),
      distanceFromCase: 0.004,
      uncoveredAtOpening: 0.012,
      reflectionRippleHeight: 0.0035,
    }),
  }
}

type Wrap = ReturnType<typeof createWrap>
const wraps = new WeakMap<CaseModel, Wrap>()

function wrapFor(model: CaseModel) {
  const cached = wraps.get(model)
  if (cached) return cached
  const wrap = createWrap(model)
  wraps.set(model, wrap)
  return wrap
}

const INTRO_SCALE = 0.6
const INTRO_TURN = -Math.PI

export type CasePaper =
  | { kind: 'scanned'; coverDir: string }
  | { kind: 'drawn'; game: Game }

type GameCaseProps = {
  model: CaseModel
  paper: CasePaper
  skipMotion: boolean
  onLoad: () => void
  renderPaper?: (paper: ReactNode, geometry: Wrap['print']) => ReactNode
}

export function GameCase({
  model,
  paper,
  skipMotion,
  onLoad,
  renderPaper,
}: GameCaseProps) {
  const wrap = wrapFor(model)
  const print =
    paper.kind === 'scanned' ? (
      <ScannedPaper wrap={wrap} coverDir={paper.coverDir} />
    ) : (
      <DrawnPaper wrap={wrap} model={model} game={paper.game} />
    )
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
      <CaseBody model={model} />
      <group
        position-y={model.height / 2 - model.paperTop - model.paperHeight / 2}
      >
        {renderPaper ? renderPaper(print, wrap.print) : print}
        <UnprintedPaperSide wrap={wrap} />
      </group>
      <group position-y={(model.sleeveBottom - model.sleeveTop) / 2}>
        <PlasticSleeve wrap={wrap} />
      </group>
    </group>
  )
}

function CaseBody({ model }: { model: CaseModel }) {
  const { nodes } = useGLTF(model.url, false, false)
  const { Shell, Disc, Hub, Tray } = nodes
  if (
    !(
      Shell instanceof Mesh &&
      Disc instanceof Mesh &&
      Hub instanceof Mesh &&
      Tray instanceof Mesh
    )
  ) {
    throw new Error('Invalid case model')
  }

  return (
    <>
      <mesh geometry={Disc.geometry}>
        <meshStandardMaterial
          color={model.discColor}
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>
      <mesh geometry={Hub.geometry} material={Hub.material} />
      <mesh geometry={Tray.geometry} material={Tray.material} />
      <mesh geometry={Shell.geometry} renderOrder={RENDER_ORDER.plastic}>
        <meshPhysicalMaterial
          {...model.plastic}
          clearcoat={1}
          transparent
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </>
  )
}

function ScannedPaper({ wrap, coverDir }: { wrap: Wrap; coverDir: string }) {
  const textures = useTexture({
    back: `${coverDir}/back.jpg`,
    spine: `${coverDir}/spine.jpg`,
    front: `${coverDir}/front.jpg`,
  })
  return <PaperInsert wrap={wrap} textures={textures} />
}

function DrawnPaper({
  wrap,
  model,
  game,
}: {
  wrap: Wrap
  model: CaseModel
  game: Game
}) {
  const cover = useLoader(ImageLoader, game.coverUrl)
  const textures = useMemo(() => {
    const { back, spine, front } = paintPaper(game, cover, model)
    return {
      back: new CanvasTexture(back),
      spine: new CanvasTexture(spine),
      front: new CanvasTexture(front),
    }
  }, [game, cover, model])

  useEffect(
    () => () => Object.values(textures).forEach((texture) => texture.dispose()),
    [textures],
  )

  return <PaperInsert wrap={wrap} textures={textures} />
}

function PaperInsert({
  wrap,
  textures,
}: {
  wrap: Wrap
  textures: Record<WrapSection, Texture>
}) {
  const maxAnisotropy = useThree(({ gl }) => gl.capabilities.getMaxAnisotropy())

  return (['back', 'spine', 'front'] as const).map((section) => (
    <mesh key={section} geometry={wrap.print[section]}>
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

function UnprintedPaperSide({ wrap }: { wrap: Wrap }) {
  return (
    <mesh geometry={wrap.inside}>
      <meshStandardMaterial
        color={UNLIT_PAPER_COLOR}
        roughness={1}
        side={BackSide}
      />
    </mesh>
  )
}

function PlasticSleeve({ wrap }: { wrap: Wrap }) {
  return (
    <mesh geometry={wrap.sleeve} renderOrder={RENDER_ORDER.sleeve}>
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
