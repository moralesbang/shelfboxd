import { afterAll, beforeAll, expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let folder: string

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), 'shelfboxd-lint-'))
})

afterAll(() => rm(folder, { recursive: true }))

const REJECT_SKIPS = {
  'shelfboxd/no-lint-skips': 'error',
  'no-debugger': 'error',
}
const REJECT_COMMENTS = { 'shelfboxd/no-comments': 'error' }
const REJECT_3D = { 'shelfboxd/no-3d-outside-its-folder': 'error' }

async function lint(code: string, rules: Record<string, unknown>) {
  const path = join(folder, 'code.tsx')
  await Bun.write(path, code)
  const config = join(folder, '.oxlintrc.json')
  await Bun.write(
    config,
    JSON.stringify({
      jsPlugins: [join(import.meta.dir, 'shelfboxd.js')],
      rules,
    }),
  )
  const run = await Bun.$`${process.execPath} lint -c ${config} ${path}`
    .nothrow()
    .quiet()
  return {
    exitCode: run.exitCode,
    output: run.stdout.toString() + run.stderr.toString(),
  }
}

test.each([
  ['the next line', '// oxlint-disable-next-line no-debugger\ndebugger\n', 1],
  ['its own line', 'debugger // oxlint-disable-line\n', 1],
  ['the whole file', '/* oxlint-disable */\ndebugger\n', 1],
  ['the rest of the file', 'let a\n/* oxlint-disable */\ndebugger\n', 2],
  ['the file with the ESLint name', '/* eslint-disable */\ndebugger\n', 1],
  [
    'this same rule',
    '/* oxlint-disable shelfboxd/no-lint-skips, no-debugger */\ndebugger\n',
    1,
  ],
])('rejects a comment that skips the rules on %s', async (_, code, line) => {
  const { exitCode, output } = await lint(code, REJECT_SKIPS)
  expect(output).toContain(`Line ${line} skips a lint rule`)
  expect(exitCode).toBe(1)
})

test('accepts code that only mentions a skip', async () => {
  const { exitCode } = await lint(
    "export const text = '// oxlint-disable-next-line'\n",
    REJECT_SKIPS,
  )
  expect(exitCode).toBe(0)
})

test.each([
  ['a line', 'export const a = 1 // one\n'],
  ['a block', '/* one */\nexport const a = 1\n'],
  ['documentation', '/** One. */\nexport const a = 1\n'],
  ['JSX', 'export const a = <p>{/* one */}</p>\n'],
])('rejects a comment in %s', async (_, code) => {
  const { exitCode, output } = await lint(code, REJECT_COMMENTS)
  expect(output).toContain('a name, a type, a test or `docs/`')
  expect(exitCode).toBe(1)
})

test('accepts code that only looks like a comment', async () => {
  const { exitCode } = await lint(
    "export const url = 'https://example.com/*'\n",
    REJECT_COMMENTS,
  )
  expect(exitCode).toBe(0)
})

test.each([
  ['Three.js', "export { Mesh } from 'three'\n"],
  ['a part of Three.js', "import 'three/addons/loaders/GLTFLoader.js'\n"],
  ['React Three Fiber', "import '@react-three/fiber'\n"],
  [
    'only the types',
    "import type { Mesh } from 'three'\nexport type A = Mesh\n",
  ],
  ['all of Drei', "export * from '@react-three/drei'\n"],
  ['Drei on demand', "export const drei = import('@react-three/drei')\n"],
])('rejects a file outside the 3D folder that uses %s', async (_, code) => {
  const { exitCode, output } = await lint(code, REJECT_3D)
  expect(output).toContain('Move the 3D code to a folder there')
  expect(exitCode).toBe(1)
})

test('accepts a package whose name only looks like Three.js', async () => {
  const { exitCode } = await lint("import 'three-letter-words'\n", REJECT_3D)
  expect(exitCode).toBe(0)
})
