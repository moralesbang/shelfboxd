import { expect, test } from 'bun:test'

import { Box3, Mesh, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

test('the PS5 case has four parts and one closed, connected shell', async () => {
  const data = await Bun.file('public/models/ps5-case.glb').arrayBuffer()
  const { scene } = await new GLTFLoader().parseAsync(data, '')
  expect(scene.children.map(({ name }) => name).sort()).toEqual([
    'Disc',
    'Hub',
    'Shell',
    'Tray',
  ])
  const shell = scene.getObjectByName('Shell')
  if (!(shell instanceof Mesh)) throw new Error('Missing shell')
  const bounds = new Box3().setFromObject(shell)
  expect(
    bounds.getSize(new Vector3()).distanceTo(new Vector3(1.35, 1.7, 0.14)),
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
