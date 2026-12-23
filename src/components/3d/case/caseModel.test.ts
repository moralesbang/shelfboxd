import { expect, test } from 'bun:test'

import { Box3, Matrix4, Mesh, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

import { caseFor, newestFirst } from './caseModels'

for (const { platform, url, width, height, depth } of newestFirst) {
  test(`the ${platform} case has four parts and one closed, connected shell`, async () => {
    const data = await Bun.file(`public${url}`).arrayBuffer()
    const { scene } = await new GLTFLoader().parseAsync(data, '')
    expect(scene.children.map(({ name }) => name).sort()).toEqual([
      'Disc',
      'Hub',
      'Shell',
      'Tray',
    ])
    expect(data.byteLength).toBeLessThan(1_000_000)
    let triangles = 0
    const materials = new Set()
    for (const part of scene.children) {
      if (!(part instanceof Mesh)) throw new Error('Expected a mesh')
      expect(part.matrix.equals(new Matrix4())).toBe(true)
      materials.add(part.material)
      triangles += part.geometry.getIndex().count / 3
    }
    expect(materials.size).toBe(4)
    expect(triangles).toBeLessThan(40_000)

    const disc = scene.getObjectByName('Disc')
    if (!(disc instanceof Mesh)) throw new Error('Missing disc')
    const discBox = new Box3().setFromObject(disc)
    const center = discBox.getCenter(new Vector3())
    expect(center.distanceTo(new Vector3(0.015, 0, -0.02))).toBeLessThan(
      0.00001,
    )
    expect(discBox.getSize(new Vector3()).z).toBeCloseTo(0.012, 5)
    const rim = disc.geometry.getAttribute('position')
    const profile = new Set<string>()
    for (let i = 0; i < rim.count; i++) {
      const { x, y, z } = new Vector3().fromBufferAttribute(rim, i).sub(center)
      profile.add(
        [Math.hypot(x, y).toFixed(4), Math.abs(z).toFixed(4)].join('/'),
      )
    }
    expect(profile).toEqual(
      new Set(['0.0750/0.0060', '0.5990/0.0060', '0.6000/0.0050']),
    )

    const shell = scene.getObjectByName('Shell')
    if (!(shell instanceof Mesh)) throw new Error('Missing shell')
    const bounds = new Box3().setFromObject(shell)
    expect(
      bounds
        .getSize(new Vector3())
        .distanceTo(new Vector3(width, height, depth)),
    ).toBeLessThan(0.00001)
    expect(bounds.getCenter(new Vector3()).length()).toBeLessThan(0.00001)

    const positions = shell.geometry.getAttribute('position')
    const indices = shell.geometry.getIndex()
    if (!indices) throw new Error('Expected indexed geometry')
    const vertex = (i: number) =>
      new Vector3()
        .fromBufferAttribute(positions, indices.getX(i))
        .toArray()
        .join(',')
    const neighbors = new Map<string, Set<string>>()
    const edges = new Map<string, number>()
    for (let i = 0; i < indices.count; i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = vertex(i + j)
        const b = vertex(i + ((j + 1) % 3))
        const key = [a, b].sort().join('/')
        edges.set(key, (edges.get(key) ?? 0) + 1)
        const adjacent = neighbors.get(a) ?? new Set<string>()
        adjacent.add(b)
        neighbors.set(a, adjacent)
      }
    }
    expect(new Set(edges.values())).toEqual(new Set([2]))
    const visited = new Set([vertex(0)])
    for (const point of visited) {
      for (const adjacent of neighbors.get(point) ?? []) visited.add(adjacent)
    }
    expect(visited.size).toBe(neighbors.size)
  })
}

test('the clear case has neutral materials and a stepped opening', async () => {
  const model = caseFor(['ps3'])
  const data = await Bun.file(`public${model.url}`).arrayBuffer()
  const { scene } = await new GLTFLoader().parseAsync(data, '')
  for (const part of scene.children) {
    if (!(part instanceof Mesh)) throw new Error('Expected mesh')
    const { r, g, b } = part.material.color
    expect(r).toBeCloseTo(g)
    expect(g).toBeCloseTo(b)
  }
  const shell = scene.getObjectByName('Shell')
  if (!(shell instanceof Mesh)) throw new Error('Missing shell')
  const points = shell.geometry.getAttribute('position')
  const openingAt = (y: number) => {
    let edge = -Infinity
    for (let i = 0; i < points.count; i++) {
      if (Math.abs(points.getY(i) - y) < 0.00001)
        edge = Math.max(edge, points.getX(i))
    }
    return edge
  }
  for (const side of [-1, 1]) {
    expect(openingAt(side * 0.51)).toBeCloseTo(model.width / 2 - 0.02, 5)
    expect(openingAt(side * 0.53)).toBeCloseTo(model.width / 2, 5)
  }
})
