import { afterEach, beforeEach, expect, test } from 'bun:test'

import { eq } from 'drizzle-orm'
import { z } from 'zod'

import { openDatabase } from '../database/database.server'
import { usernameSchema } from './account'
import { account, user } from './auth.schema.server'
import { createAuth, findAccount, saveUsername } from './auth.server'

const APP_URL = 'http://localhost:3000'
const ACCESS_TOKEN = 'google-access-token'

const realFetch = globalThis.fetch

let database: ReturnType<typeof openDatabase>
let auth: ReturnType<typeof createAuth>

beforeEach(() => {
  database = openDatabase(':memory:')
  auth = createAuth(database, {
    GOOGLE_CLIENT_ID: 'client-id',
    GOOGLE_CLIENT_SECRET: 'client-secret',
    BETTER_AUTH_SECRET: 'a-secret-only-for-the-tests-1234567890',
    BETTER_AUTH_URL: APP_URL,
  })
})

afterEach(() => {
  globalThis.fetch = realFetch
})

test('someone who comes back from Google has a session and no username', async () => {
  const headers = await signIn('ana')

  expect(await findAccount(auth, headers)).toEqual({
    kind: 'signedIn',
    username: null,
  })
})

test('signing in again keeps the account and its username', async () => {
  await signIn('ana')
  saveUsername(database, idOf('ana'), 'Ana_1')

  const headers = await signIn('ana')

  expect(await findAccount(auth, headers)).toEqual({
    kind: 'signedIn',
    username: 'Ana_1',
  })
  expect(database.select().from(user).all()).toHaveLength(1)
})

test('the tokens of Google are not stored in plain text', async () => {
  await signIn('ana')

  const stored = database.select().from(account).get()
  expect(stored?.accessToken).toBeString()
  expect(stored?.accessToken).not.toContain(ACCESS_TOKEN)
})

test('someone who cancels at Google returns to the home page', async () => {
  const end = await returnFromGoogle({ error: 'access_denied' })

  expect(end.headers.get('location')).toStartWith('/?error=access_denied')
  expect(database.select().from(user).all()).toEqual([])
})

test('an answer from Google that matches no sign-in returns to the home page', async () => {
  const end = await auth.handler(
    new Request(`${APP_URL}/api/auth/callback/google?code=code&state=unknown`),
  )

  expect(end.headers.get('location')).toStartWith('/?error=')
  expect(database.select().from(user).all()).toEqual([])
})

test('signing out ends the session', async () => {
  const headers = await signIn('ana')

  await auth.api.signOut({ headers })

  expect(await findAccount(auth, headers)).toEqual({ kind: 'signedOut' })
})

test('without credentials there are no accounts', async () => {
  expect(await findAccount(undefined, new Headers())).toEqual({
    kind: 'signInUnavailable',
  })
})

test('the API of Better Auth can not write the username', async () => {
  const headers = await signIn('ana')
  headers.set('content-type', 'application/json')

  await auth.handler(
    new Request(`${APP_URL}/api/auth/update-user`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: 'Ana', username: 'not allowed!' }),
    }),
  )

  expect(await findAccount(auth, headers)).toEqual({
    kind: 'signedIn',
    username: null,
  })
})

test('a username that differs only in case is taken', async () => {
  await signIn('ana')
  await signIn('bruno')

  expect(saveUsername(database, idOf('ana'), 'Ana')).toBe('saved')
  expect(saveUsername(database, idOf('bruno'), 'ANA')).toBe('taken')
})

test('people can change the case of their own username', async () => {
  const headers = await signIn('ana')
  saveUsername(database, idOf('ana'), 'ana')

  expect(saveUsername(database, idOf('ana'), 'ANA')).toBe('saved')
  expect(await findAccount(auth, headers)).toEqual({
    kind: 'signedIn',
    username: 'ANA',
  })
})

test.each(['abc', 'Ana_1985', 'a'.repeat(20)])('%p is valid', (username) => {
  expect(usernameSchema.safeParse(username).success).toBe(true)
})

test.each(['', 'ab', 'a'.repeat(21), 'año', 'ana maria', 'ana-1', 'ana\n'])(
  '%p is not valid',
  (username) => {
    expect(usernameSchema.safeParse(username).success).toBe(false)
  },
)

function idOf(name: string) {
  const row = database
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, `${name}@example.com`))
    .get()
  if (!row) throw new Error(`${name} has no account`)
  return row.id
}

async function signIn(name: string) {
  answerAsGoogle(name)
  const end = await returnFromGoogle({ code: 'code' })
  expect(end.headers.get('location')).toBe('/')
  return new Headers({ cookie: cookiesOf(end), origin: APP_URL })
}

async function returnFromGoogle(answer: Record<string, string>) {
  const start = await auth.handler(
    new Request(`${APP_URL}/api/auth/sign-in/social`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: APP_URL },
      body: JSON.stringify({
        provider: 'google',
        callbackURL: '/',
        errorCallbackURL: '/',
      }),
    }),
  )
  const { url } = z.object({ url: z.url() }).parse(await start.json())
  const state = new URL(url).searchParams.get('state') ?? ''
  const query = new URLSearchParams({ ...answer, state })
  return auth.handler(
    new Request(`${APP_URL}/api/auth/callback/google?${query}`, {
      headers: { cookie: cookiesOf(start) },
    }),
  )
}

function answerAsGoogle(name: string) {
  const claims = {
    iss: 'https://accounts.google.com',
    aud: 'client-id',
    sub: `google-${name}`,
    name,
    email: `${name}@example.com`,
    email_verified: true,
    exp: Math.floor(Date.now() / 1000) + 3600,
  }
  const answer = {
    access_token: ACCESS_TOKEN,
    token_type: 'Bearer',
    expires_in: 3600,
    id_token: `${encode({ alg: 'RS256' })}.${encode(claims)}.signature`,
  }
  globalThis.fetch = Object.assign(async () => Response.json(answer), {
    preconnect: realFetch.preconnect,
  })
}

function encode(value: object) {
  return Buffer.from(JSON.stringify(value)).toString('base64url')
}

function cookiesOf(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ')
}
