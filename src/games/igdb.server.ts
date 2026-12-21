import { z } from 'zod'

import { GAME_CONSOLES } from './game'
import type { Game, GameConsole, GameMatch } from './game'

const TOKEN_URL = 'https://id.twitch.tv/oauth2/token'
const API_URL = 'https://api.igdb.com/v4'
const IMAGE_URL = 'https://images.igdb.com/igdb/image/upload'

/** Identifier that IGDB gives to each console. */
const PLATFORM_IDS: Record<GameConsole, number> = {
  ps1: 7,
  ps2: 8,
  ps3: 9,
  ps4: 48,
  ps5: 167,
}
// Main games, bundles, standalone expansions, remakes, remasters, expanded
// games and ports. It leaves out downloadable content, mods and updates.
const GAME_TYPES = '0, 3, 4, 8, 9, 10, 11'
const MAX_MATCHES = 8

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

/** Games without a cover are left out: the case has nothing to show for them. */
export async function findGameBySlug(slug: string): Promise<Game | undefined> {
  const [game] = z.array(gameSchema).parse(
    await query(
      'games',
      `fields id, slug, name, summary, url, first_release_date, platforms,
         cover.image_id;
       where slug = "${slug}" & cover != null; limit 1;`,
    ),
  )
  if (!game) return undefined

  return {
    ...toMatch(game),
    externalId: String(game.id),
    summary: game.summary,
    coverUrl: `${IMAGE_URL}/t_original/${game.cover.image_id}.jpg`,
    sourceUrl: game.url,
    consoles: GAME_CONSOLES.filter((console) =>
      game.platforms.includes(PLATFORM_IDS[console]),
    ),
  }
}

/**
 * Finds PlayStation games, the best known first. It doesn't use the `search`
 * of IGDB because that one needs whole words, so it fails while you type.
 */
export async function searchGamesByName(
  text: string,
): Promise<Array<GameMatch>> {
  const name = text
    .replace(/[’‘]/g, "'")
    .replace(/["\\*]/g, '')
    .trim()
  const slug = toSlug(name)
  if (slug.length < 2) return []

  const matches = z.array(matchSchema).parse(
    await query(
      'games',
      // Slugs have no accents, so "ragnarok" also finds "Ragnarök".
      // Alternative names have the short ones, such as "GTA".
      `fields slug, name, first_release_date, cover.image_id;
       where (name ~ *"${name}"* | slug ~ *"${slug}"*
         | alternative_names.name ~ *"${name}"*)
         & platforms = (${Object.values(PLATFORM_IDS).join(', ')}) & game_type = (${GAME_TYPES})
         & version_parent = null & cover != null;
       sort total_rating_count desc; limit ${MAX_MATCHES};`,
    ),
  )

  return matches.map(toMatch)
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

/** Writes a name the way IGDB does in its addresses. */
function toSlug(name: string) {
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
  // Twitch can revoke a token early, so the next request asks for a new one.
  if (response.status === 401) cachedToken = undefined
  if (!response.ok) {
    throw new Error(`IGDB answered ${response.status} on /${endpoint}`)
  }
  return response.json()
}

async function getToken(): Promise<string> {
  // Caching the promise lets simultaneous requests share one token.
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
