import { z } from 'zod'

import type { Game } from './game'

const TOKEN_URL = 'https://id.twitch.tv/oauth2/token'
const API_URL = 'https://api.igdb.com/v4'
const IMAGE_URL = 'https://images.igdb.com/igdb/image/upload'

const TOKEN_MARGIN_MS = 60 * 60 * 1000

const credentialsSchema = z.object({
  IGDB_CLIENT_ID: z.string().min(1),
  IGDB_CLIENT_SECRET: z.string().min(1),
})

const tokenSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
})

const gamesSchema = z.array(
  z.object({
    name: z.string(),
    summary: z.string().default(''),
    url: z.url(),
    cover: z.object({ image_id: z.string() }),
  }),
)

type Token = { value: string; expiresAt: number }

let cachedToken: Promise<Token> | undefined

/** Games without a cover are left out: the case has nothing to show for them. */
export async function findGameBySlug(slug: string): Promise<Game | undefined> {
  const [game] = gamesSchema.parse(
    await query(
      'games',
      `fields name, summary, url, cover.image_id;
       where slug = "${slug}" & cover != null; limit 1;`,
    ),
  )
  if (!game) return undefined

  return {
    name: game.name,
    summary: game.summary,
    coverUrl: `${IMAGE_URL}/t_original/${game.cover.image_id}.jpg`,
    sourceUrl: game.url,
  }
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
