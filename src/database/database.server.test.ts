import { afterEach, beforeEach, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { openDatabase } from './database.server'

let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'shelfboxd-'))
})

afterEach(() => {
  rmSync(folder, { recursive: true })
})

test('opening the database creates its folder', () => {
  const path = join(folder, 'new', 'folder', 'shelfboxd.db')

  openDatabase(path).$client.close()

  expect(existsSync(path)).toBe(true)
})
