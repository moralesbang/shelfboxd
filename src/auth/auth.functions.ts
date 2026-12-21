import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { z } from 'zod'

import { getDatabase } from '../database/database.server'
import { usernameSchema } from './account'
import { findAccount, getAuth, saveUsername } from './auth.server'

export const getAccount = createServerFn({ method: 'GET' }).handler(() =>
  findAccount(getAuth(), getRequestHeaders()),
)

/** Returns the address of the Google page where the person signs in. */
export const startGoogleSignIn = createServerFn({ method: 'POST' }).handler(
  async () => {
    const { url } = await requireAuth().api.signInSocial({
      body: { provider: 'google', callbackURL: '/', errorCallbackURL: '/' },
      headers: getRequestHeaders(),
    })
    if (!url) throw new Error('Better Auth returned no address for Google.')
    return url
  },
)

export const signOut = createServerFn({ method: 'POST' }).handler(async () => {
  await requireAuth().api.signOut({ headers: getRequestHeaders() })
})

export const chooseUsername = createServerFn({ method: 'POST' })
  .validator(z.object({ username: usernameSchema }))
  .handler(async ({ data }) => {
    const userId = await requireUserId()
    return saveUsername(getDatabase(), userId, data.username)
  })

/** The person who makes the request. Every private function starts with it. */
export const requireUserId = createServerOnlyFn(async () => {
  const current = await requireAuth().api.getSession({
    headers: getRequestHeaders(),
  })
  if (!current) throw new Error('This needs a session.')
  return current.user.id
})

/** Answers the requests to `/api/auth/*`, such as the return from Google. */
export const handleAuthRequest = createServerOnlyFn(
  (request: Request) =>
    getAuth()?.handler(request) ?? new Response(null, { status: 404 }),
)

const requireAuth = createServerOnlyFn(() => {
  const auth = getAuth()
  if (!auth) throw new Error('Sign-in is not configured.')
  return auth
})
