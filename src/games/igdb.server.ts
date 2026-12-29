import { z } from 'zod'

import { GAME_CONSOLES, MIN_SEARCH_LENGTH } from './game'
import type { Game, GameConsole, GameMatch } from './game'

const TOKEN_URL = 'https://id.twitch.tv/oauth2/token'
const API_URL = 'https://api.igdb.com/v4'
const IMAGE_URL = 'https://images.igdb.com/igdb/image/upload'

const PLATFORM_IDS: Record<GameConsole, number> = {
  ps1: 7,
  ps2: 8,
  ps3: 9,
  ps4: 48,
  ps5: 167,
}
const SEARCHED_GAME_TYPES = {
  mainGame: 0,
  bundle: 3,
  standaloneExpansion: 4,
  remake: 8,
  remaster: 9,
  expandedGame: 10,
  port: 11,
}
const MAX_MATCHES = 8
export const MAX_POPULAR_GAMES = 100
const UNAUTHORIZED_STATUS = 401

const TOKEN_MARGIN_MS = 60 * 60 * 1000

const credentialsSchema = z.object({
  IGDB_CLIENT_ID: z.string().min(1),
  IGDB_CLIENT_SECRET: z.string().min(1),
})

const tokenSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
})

const matchSchema = z.object({
  slug: z.string(),
  name: z.string(),
  first_release_date: z.number().optional(),
  cover: z.object({ image_id: z.string() }),
})

const gameSchema = matchSchema.extend({
  id: z.number(),
  summary: z.string().default(''),
  url: z.url(),
  platforms: z.array(z.number()).default([]),
})

type Token = { value: string; expiresAt: number }

let cachedToken: Promise<Token> | undefined

export async function findGameBySlug(slug: string): Promise<Game | undefined> {
  const [game] = z.array(gameSchema).parse(
    await query(
      'games',
      `fields id, slug, name, summary, url, first_release_date, platforms,
         cover.image_id;
       where slug = "${slug}" & cover != null; limit 1;`,
    ),
  )
  return game && toGame(game)
}

export async function searchGamesByName(
  text: string,
): Promise<Array<GameMatch>> {
  const name = text
    .replace(/[’‘]/g, "'")
    .replace(/["\\*]/g, '')
    .trim()
  const slug = toIgdbSlug(name)
  if (slug.length < MIN_SEARCH_LENGTH) return []

  const matches = z.array(matchSchema).parse(
    await query(
      'games',
      `fields slug, name, first_release_date, cover.image_id;
       where (name ~ *"${name}"* | slug ~ *"${slug}"*
         | alternative_names.name ~ *"${name}"*)
         & platforms = (${Object.values(PLATFORM_IDS).join(', ')}) & game_type = (${Object.values(SEARCHED_GAME_TYPES).join(', ')})
         & version_parent = null & cover != null;
       sort total_rating_count desc; limit ${MAX_MATCHES};`,
    ),
  )

  return matches.map(toMatch)
}

export async function findPopularGames(): Promise<Array<Game>> {
  const games = z.array(gameSchema).parse(
    await query(
      'games',
      `fields id, slug, name, summary, url, first_release_date, platforms,
         cover.image_id;
       where platforms = (${Object.values(PLATFORM_IDS).join(', ')}) & game_type = ${SEARCHED_GAME_TYPES.mainGame}
         & version_parent = null & cover != null;
       sort total_rating_count desc; limit ${MAX_POPULAR_GAMES};`,
    ),
  )
  return games.map(toGame)
}

function toGame(game: z.infer<typeof gameSchema>): Game {
  return {
    ...toMatch(game),
    externalId: String(game.id),
    summary: game.summary,
    coverUrl: `${IMAGE_URL}/t_1080p/${game.cover.image_id}.jpg`,
    creditUrl: game.url,
    supportedConsoles: supportedConsoles(game.platforms),
  }
}

function supportedConsoles(platforms: ReadonlyArray<number>) {
  return GAME_CONSOLES.filter((console) =>
    platforms.includes(PLATFORM_IDS[console]),
  )
}

function toMatch(match: z.infer<typeof matchSchema>): GameMatch {
  return {
    slug: match.slug,
    name: match.name,
    releaseYear:
      match.first_release_date === undefined
        ? undefined
        : new Date(match.first_release_date * 1000).getUTCFullYear(),
    thumbnailUrl: `${IMAGE_URL}/t_cover_small/${match.cover.image_id}.jpg`,
  }
}

function toIgdbSlug(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\p{M}']/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

async function query(endpoint: string, body: string): Promise<unknown> {
  const { IGDB_CLIENT_ID } = credentialsSchema.parse(process.env)
  const response = await fetch(`${API_URL}/${endpoint}`, {
    method: 'POST',
    headers: {
      'Client-ID': IGDB_CLIENT_ID,
      Authorization: `Bearer ${await getToken()}`,
    },
    body,
  })
  if (response.status === UNAUTHORIZED_STATUS) cachedToken = undefined
  if (!response.ok) {
    throw new Error(`IGDB answered ${response.status} on /${endpoint}`)
  }
  return response.json()
}

async function getToken(): Promise<string> {
  const pending = (cachedToken ??= requestToken())
  try {
    const token = await pending
    if (token.expiresAt > Date.now()) return token.value
  } catch (error) {
    if (cachedToken === pending) cachedToken = undefined
    throw error
  }
  if (cachedToken === pending) cachedToken = undefined
  return getToken()
}

async function requestToken(): Promise<Token> {
  const credentials = credentialsSchema.parse(process.env)
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      client_id: credentials.IGDB_CLIENT_ID,
      client_secret: credentials.IGDB_CLIENT_SECRET,
      grant_type: 'client_credentials',
    }),
  })
  if (!response.ok) {
    throw new Error(`Twitch answered ${response.status} to the token request`)
  }
  const token = tokenSchema.parse(await response.json())
  return {
    value: token.access_token,
    expiresAt: Date.now() + token.expires_in * 1000 - TOKEN_MARGIN_MS,
  }
}
