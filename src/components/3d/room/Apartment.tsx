import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Matrix4, SRGBColorSpace } from 'three'
import type { CanvasTexture, Group, InstancedMesh } from 'three'

import { SHELF_ROWS } from '#/components/room/shelf'
import type { Stereo } from '#/components/room/Stereo'

import { ROW_HEIGHT, SHELF_ANGLE, SHELF_ORIGIN } from './ShelfCases'

type Point = [number, number, number]
type Shape = { at: Point; color: string; tilt?: number }

function Block({ at, size, color, tilt = 0 }: Shape & { size: Point }) {
  return (
    <mesh position={at} rotation-x={tilt}>
      <boxGeometry args={size} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

function Disc({ at, radius, color, tilt = 0 }: Shape & { radius: number }) {
  return (
    <mesh position={at} rotation-x={tilt}>
      <cylinderGeometry args={[radius, radius, 0.15, 32]} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

const sides = [-1, 1]

function Sofa() {
  return (
    <group>
      <Block at={[0, 1.7, 0]} size={[16.5, 3, 7]} color="#535353" />
      {sides.map((side) => (
        <group key={side}>
          <Block
            at={[side * 3.5, 3.6, -0.8]}
            size={[6.95, 0.8, 5.4]}
            color="#858585"
          />
          <Block
            at={[side * 3.5, 5.1, 2.8]}
            size={[6.95, 4, 1.8]}
            tilt={0.14}
            color="#707070"
          />
          <Block
            at={[side * 7.625, 4.5, 0]}
            size={[1.25, 3, 7]}
            color="#626262"
          />
        </group>
      ))}
    </group>
  )
}

function Player() {
  return (
    <group rotation-y={0.32}>
      <Block
        at={[0, 6.5, 0]}
        size={[3.1, 4.8, 1.9]}
        tilt={0.16}
        color="#393939"
      />
      <Block at={[0, 9, 0.3]} size={[1.35, 1, 1.2]} color="#aaaaaa" />
      <mesh position={[0, 10.45, 0.25]} scale={[1.21, 1.4, 1.3]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshLambertMaterial color="#252525" />
      </mesh>
      {sides.map((side) => (
        <group key={side}>
          <Block
            at={[side * 1.86, 7.4, -0.5]}
            size={[1.1, 2.8, 1.35]}
            tilt={0.38}
            color="#444444"
          />
          <Block
            at={[side * 1.86, 6.8, -2.35]}
            size={[0.83, 0.9, 3.2]}
            tilt={0.44}
            color="#bbbbbb"
          />
          <Block
            at={[side * 1.45, 7.5, -3.8]}
            size={[1.1, 1, 1]}
            color="#bbbbbb"
          />
          <Block
            at={[side, 5, -2.1]}
            size={[1.85, 1.9, 5]}
            tilt={0.12}
            color="#616161"
          />
          <Block
            at={[side, 5.05, -6.55]}
            size={[1.35, 1.35, 4.7]}
            tilt={-0.21}
            color="#505050"
          />
          <Block
            at={[side, 4.9, -8.9]}
            size={[1, 2.45, 1.2]}
            tilt={-0.25}
            color="#eeeeee"
          />
        </group>
      ))}
      <Block at={[0, 7.6, -3.8]} size={[2.6, 0.8, 1.1]} color="#202020" />
    </group>
  )
}

function Table({
  width,
  depth,
  height,
}: {
  width: number
  depth: number
  height: number
}) {
  return (
    <>
      <Block
        at={[0, height - 0.2, 0]}
        size={[width, 0.4, depth]}
        color="#888888"
      />
      {sides.map((x) =>
        sides.map((z) => (
          <Block
            key={x + ',' + z}
            at={[
              x * (width / 2 - 0.5),
              (height - 0.4) / 2,
              z * (depth / 2 - 0.5),
            ]}
            size={[0.45, height - 0.4, 0.45]}
            color="#555555"
          />
        )),
      )}
    </>
  )
}

function CoffeeTable() {
  return (
    <group position={[0.6, 0, -9.25]}>
      <Table width={10} depth={5.5} height={3.6} />
      <group position={[3.15, 3.6, 0]} rotation-y={-0.23}>
        <Block at={[0, 0.2, 0]} size={[3.2, 0.4, 3.2]} color="#eeeeee" />
        <Block
          at={[0, 1.86, -2.15]}
          size={[3.2, 3.2, 0.14]}
          tilt={-0.36}
          color="#dddddd"
        />
        <Disc at={[0, 0.47, 0]} radius={1.42} color="#858585" />
      </group>
    </group>
  )
}

const rows = Array.from({ length: SHELF_ROWS }, (_, row) => row)

function Shelf({ children }: { children: ReactNode }) {
  return (
    <group position={SHELF_ORIGIN} rotation-y={SHELF_ANGLE}>
      <Block at={[0, 5, -1]} size={[9, 10, 0.2]} color="#333333" />
      {sides.map((side) => (
        <Block
          key={side}
          at={[side * 4.3, 5, 0]}
          size={[0.4, 10, 2]}
          color="#555555"
        />
      ))}
      <Block at={[0, 9.8, 0]} size={[8.2, 0.4, 2]} color="#555555" />
      {rows.map((row) => (
        <Block
          key={row}
          at={[0, row * ROW_HEIGHT + 0.2, 0]}
          size={[8.2, 0.4, 2]}
          color="#555555"
        />
      ))}
      {children}
    </group>
  )
}

function Television() {
  return (
    <group position={[-7.3, 0, -20.8]} rotation-y={0.16}>
      <Block at={[0, 2, -2]} size={[8, 4, 5]} color="#696969" />
      <Block at={[0, 2, 0.5]} size={[7.2, 2.9, 0.1]} color="#333333" />
      <Block at={[0, 6.25, -2]} size={[5.5, 4.5, 4]} color="#aaaaaa" />
      <Block at={[0, 6.5, 0]} size={[4.8, 3.6, 0.2]} color="#292929" />
      <Block at={[0, 6.5, 0.12]} size={[4.5, 3.3, 0.1]} color="#eeeeee" />
    </group>
  )
}

type Display = Stereo['display']

const SEGMENTS = 12

function RadioDisplay({
  display,
  reduced,
}: {
  display: Display
  reduced: boolean
}) {
  const texture = useRef<CanvasTexture>(null)
  const [canvas] = useState(() => {
    const surface = document.createElement('canvas')
    surface.width = 768
    surface.height = 288
    return surface
  })
  const invalidate = useThree((state) => state.invalidate)
  const { channel, track, clock, status } = display

  useLayoutEffect(() => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    const off = status === 'off'
    const ink = off ? '#60849c' : '#c4f6ff'
    const accent = off ? '#46617a' : '#56d7ff'
    ctx.fillStyle = off ? '#0d1823' : '#032e72'
    ctx.fillRect(0, 0, 768, 288)
    ctx.fillStyle = ink
    ctx.font = 'bold 55px monospace'
    ctx.fillText(channel, 26, 68, 510)
    ctx.textAlign = 'right'
    ctx.fillText(clock, 742, 68, 186)
    ctx.textAlign = 'left'
    ctx.fillStyle = accent
    ctx.fillRect(26, 91, 716, 3)
    ctx.font = 'bold 52px sans-serif'
    if (ctx.measureText(track).width > 960) {
      const middle = Math.floor(track.length / 2)
      const space = track.lastIndexOf(' ', middle)
      const split = space > middle / 2 ? space : middle
      ctx.font = 'bold 42px sans-serif'
      ctx.fillText(track.slice(0, split), 26, 136, 716)
      ctx.fillText(track.slice(split).trimStart(), 26, 182, 716)
    } else {
      ctx.fillText(track, 26, 162, 716)
    }
    ctx.font = 'bold 48px monospace'
    let visible = true
    const paintStatus = () => {
      ctx.fillStyle = off ? '#0d1823' : '#032e72'
      ctx.fillRect(0, 190, 340, 98)
      ctx.fillStyle = visible ? ink : '#4385b9'
      ctx.fillText(
        {
          playing: 'ON AIR',
          tuning: 'TUNING',
          failed: 'NO SIGNAL',
          off: 'PAUSE',
        }[status],
        26,
        252,
      )
      if (texture.current) texture.current.needsUpdate = true
      invalidate()
      visible = !visible
    }
    paintStatus()
    if (status !== 'tuning' || reduced) return undefined
    const timer = setInterval(paintStatus, 550)
    return () => clearInterval(timer)
  }, [channel, track, clock, status, canvas, invalidate, reduced])
  return (
    <mesh position={[0, 6.42, 1.33]}>
      <planeGeometry args={[2.48, 0.93]} />
      <meshBasicMaterial>
        <canvasTexture
          attach="map"
          ref={texture}
          args={[canvas]}
          colorSpace={SRGBColorSpace}
        />
      </meshBasicMaterial>
    </mesh>
  )
}

export function StereoSystem({
  display,
  reduced,
  focused,
  onMusic,
}: {
  display: Display
  reduced: boolean
  focused: boolean
  onMusic: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const cones = useRef<Group>(null)
  const meter = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const bars = meter.current
    if (!bars) return
    const transform = new Matrix4()
    for (let index = 0; index < SEGMENTS; index++) {
      bars.setMatrixAt(index, transform.makeTranslation(index * 0.1, 0, 0))
    }
    bars.instanceMatrix.needsUpdate = true
  }, [])
  const playing = display.status === 'playing'
  useFrame(({ clock, invalidate }) => {
    if (!cones.current || !meter.current) return
    const animate = playing && !reduced
    const t = clock.elapsedTime
    const beat = animate ? Math.pow((1 + Math.sin(t * 11)) / 2, 3) : 0
    cones.current.position.z = beat * 0.055
    const level = animate ? 6 + beat * 4 + Math.sin(t * 17) * 2 : 8
    meter.current.count = Math.ceil(level)
    if (animate) invalidate()
  })
  const trim = hovered || focused ? '#ffe055' : '#b6bbc1'
  return (
    <group position={[12, 0, -12]} rotation-y={-0.4}>
      <Table width={8} depth={4} height={4.5} />
      <mesh
        position={[0, 6, 0.17]}
        visible={false}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={onMusic}
      >
        <boxGeometry args={[6.5, 3, 2.9]} />
      </mesh>
      <Block at={[0, 6, 0]} size={[2.7, 3, 2.5]} color={trim} />
      <Block at={[0, 6.42, 1.25]} size={[2.64, 1.13, 0.14]} color="#151b22" />
      <RadioDisplay display={display} reduced={reduced} />
      <instancedMesh
        ref={meter}
        args={[undefined, undefined, SEGMENTS]}
        position={[-0.05, 6.14, 1.335]}
        visible={playing}
      >
        <planeGeometry args={[0.075, 0.105]} />
        <meshBasicMaterial color="#73eeff" />
      </instancedMesh>
      <Block at={[0, 7.23, 1.26]} size={[2.32, 0.22, 0.04]} color="#676c74" />
      <Block at={[0, 7.25, 1.29]} size={[2.15, 0.075, 0.04]} color="#16191e" />
      <Disc
        at={[0, 5.2, 1.27]}
        radius={0.51}
        tilt={Math.PI / 2}
        color="#353941"
      />
      <Disc
        at={[0, 5.2, 1.38]}
        radius={0.42}
        tilt={Math.PI / 2}
        color="#dadde0"
      />
      <Block
        at={[-0.14, 5.47, 1.46]}
        size={[0.045, 0.14, 0.02]}
        color="#33383e"
      />
      {sides.map((side) => (
        <group key={side}>
          <Block
            at={[side * 0.94, 5.35, 1.28]}
            size={[0.49, 0.21, 0.11]}
            color="#383d45"
          />
          <Block
            at={[side * 0.94, 5.02, 1.28]}
            size={[0.49, 0.21, 0.11]}
            color="#646971"
          />
          <group position-x={side * 2.35}>
            <Block at={[0, 6, 0]} size={[1.8, 3, 2.5]} color="#454950" />
            <Disc
              at={[0, 6.85, 1.25]}
              radius={0.41}
              tilt={Math.PI / 2}
              color={trim}
            />
            <Disc
              at={[0, 6.85, 1.29]}
              radius={0.32}
              tilt={Math.PI / 2}
              color="#15191f"
            />
            <Disc
              at={[0, 6.85, 1.35]}
              radius={0.14}
              tilt={Math.PI / 2}
              color="#969ca4"
            />
            <Disc
              at={[0, 5.48, 1.25]}
              radius={0.78}
              tilt={Math.PI / 2}
              color={trim}
            />
            <Disc
              at={[0, 5.48, 1.29]}
              radius={0.71}
              tilt={Math.PI / 2}
              color="#11151a"
            />
          </group>
        </group>
      ))}
      <group ref={cones}>
        {sides.map((side) => (
          <group key={side} position={[side * 2.35, 5.48, 1.34]}>
            <Disc
              at={[0, 0, 0]}
              radius={0.59}
              tilt={Math.PI / 2}
              color="#383b42"
            />
            <Disc
              at={[0, 0, 0.06]}
              radius={0.26}
              tilt={Math.PI / 2}
              color="#161a21"
            />
          </group>
        ))}
      </group>
    </group>
  )
}

function Loft() {
  return (
    <>
      <Block at={[0, -0.25, -10]} size={[80, 0.5, 80]} color="#bcbcbc" />
      <Block at={[-13, 25, -27]} size={[30, 50, 1]} color="#dddddd" />
      <Block at={[30, 25, -10]} size={[1, 50, 70]} color="#999999" />
      <Block at={[-19, 15, -4]} size={[1, 30, 46]} color="#bcbcbc" />
      <Block at={[1.5, 25, -36.25]} size={[1, 50, 17.5]} color="#999999" />
      <Block at={[21, 25, -45]} size={[40, 50, 1]} color="#aaaaaa" />
      <Block at={[21, 3, -34]} size={[38, 6, 22]} color="#cfcfcf" />
      {[1, 2, 3].map((step) => (
        <Block
          key={step}
          at={[21, step * 0.75, -14.25 - step * 2.5]}
          size={[38, step * 1.5, 2.5]}
          color="#cccccc"
        />
      ))}
      <Block at={[18, 17, -44.4]} size={[23, 13, 0.2]} color="#fafafa" />
      <Block at={[18, 17, -44.2]} size={[0.4, 13, 0.2]} color="#666666" />
      <Block at={[21, 7, -34]} size={[12, 2, 19]} color="#565656" />
      <Block at={[21, 9, -34]} size={[12, 2, 19]} color="#eeeeee" />
      <Block at={[21, 10.6, -41]} size={[7, 1.2, 3]} color="#ffffff" />
      <Block at={[21, 10.25, -31]} size={[12.4, 0.5, 13.5]} color="#999999" />
    </>
  )
}

export function Apartment({ children }: { children: ReactNode }) {
  return (
    <>
      <Loft />
      <Shelf>{children}</Shelf>
      <Television />
      <CoffeeTable />
      <Sofa />
      <Player />
    </>
  )
}
