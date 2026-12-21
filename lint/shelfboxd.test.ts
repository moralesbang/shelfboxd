import { afterAll, beforeAll, expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let folder: string

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), 'shelfboxd-lint-'))
  await Bun.write(
    join(folder, '.oxlintrc.json'),
    JSON.stringify({
      jsPlugins: [join(import.meta.dir, 'shelfboxd.js')],
      rules: { 'shelfboxd/no-lint-skips': 'error', 'no-debugger': 'error' },
    }),
  )
})

afterAll(() => rm(folder, { recursive: true }))

async function lint(code: string) {
  const path = join(folder, 'code.ts')
  await Bun.write(path, code)
  const config = join(folder, '.oxlintrc.json')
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
  const { exitCode, output } = await lint(code)
  expect(output).toContain(`Line ${line} skips a lint rule`)
  expect(exitCode).toBe(1)
})

test('accepts code that only mentions a skip', async () => {
  const { exitCode } = await lint(
    "export const text = '// oxlint-disable-next-line'\n",
  )
  expect(exitCode).toBe(0)
})
