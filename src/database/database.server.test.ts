import { afterEach, beforeEach, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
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

test('a migration that rebuilds a table keeps the rows that refer to it', () => {
  const path = join(folder, 'shelfboxd.db')
  const createTables = `
    CREATE TABLE person (id integer PRIMARY KEY);
    CREATE TABLE log (
      person_id integer REFERENCES person (id) ON DELETE CASCADE
    );
    INSERT INTO person VALUES (1);
    INSERT INTO log VALUES (1);`
  const rebuildPerson = `
    CREATE TABLE new_person (id integer PRIMARY KEY, name text);
    INSERT INTO new_person (id) SELECT id FROM person;
    DROP TABLE person;
    ALTER TABLE new_person RENAME TO person;`

  openDatabase(path, writeMigrations(createTables)).$client.close()
  const database = openDatabase(
    path,
    writeMigrations(createTables, rebuildPerson),
  )

  expect(database.$client.query('SELECT * FROM person').all()).toEqual([
    { id: 1, name: null },
  ])
  expect(database.$client.query('SELECT * FROM log').all()).toEqual([
    { person_id: 1 },
  ])
  database.$client.close()
})

function writeMigrations(...migrations: Array<string>) {
  const migrationsFolder = join(folder, 'migrations')
  mkdirSync(join(migrationsFolder, 'meta'), { recursive: true })
  const journal = migrations.map((statements, idx) => {
    const tag = `migration_${idx}`
    const separated = statements.replaceAll(
      ';\n',
      ';--> statement-breakpoint\n',
    )
    writeFileSync(join(migrationsFolder, `${tag}.sql`), separated)
    return { idx, tag, version: '6', when: idx + 1, breakpoints: true }
  })
  writeFileSync(
    join(migrationsFolder, 'meta', '_journal.json'),
    JSON.stringify({ version: '7', dialect: 'sqlite', entries: journal }),
  )
  return migrationsFolder
}
