import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

import { getDatabase } from '../database/database.server'
import type { AppDatabase } from '../database/database.server'
import type { Account } from './account'
import { account, session, user, verification } from './auth.schema.server'

const settingsSchema = z.object({
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
})

type Auth = ReturnType<typeof createAuth>

let appAuth: Auth | undefined

/** Undefined without credentials: the app then works without accounts. */
export function getAuth(): Auth | undefined {
  if (appAuth) return appAuth
  const settings = settingsSchema.safeParse(process.env)
  if (!settings.success) return undefined
  appAuth = createAuth(getDatabase(), settings.data)
  return appAuth
}

export function createAuth(
  database: AppDatabase,
  settings: z.infer<typeof settingsSchema>,
) {
  return betterAuth({
    baseURL: settings.BETTER_AUTH_URL,
    secret: settings.BETTER_AUTH_SECRET,
    database: drizzleAdapter(database, {
      provider: 'sqlite',
      schema: { user, session, account, verification },
    }),
    socialProviders: {
      google: {
        clientId: settings.GOOGLE_CLIENT_ID,
        clientSecret: settings.GOOGLE_CLIENT_SECRET,
        prompt: 'select_account',
      },
    },
    account: { encryptOAuthTokens: true },
    user: {
      additionalFields: {
        // Only `saveUsername` writes it, because it checks the rules.
        username: { type: 'string', required: false, input: false },
      },
    },
    // The home page reads the `error` that Better Auth adds to the address.
    onAPIError: { errorURL: '/' },
    // Sets the cookies of the calls made from server functions. It goes last.
    plugins: [tanstackStartCookies()],
  })
}

export async function findAccount(
  auth: Auth | undefined,
  headers: Headers,
): Promise<Account> {
  if (!auth) return { kind: 'signInUnavailable' }
  const current = await auth.api.getSession({ headers })
  if (!current) return { kind: 'signedOut' }
  return { kind: 'signedIn', username: current.user.username ?? null }
}

/** The unique index decides if the name is free, so two people can't get it. */
export function saveUsername(
  database: AppDatabase,
  userId: string,
  username: string,
): 'saved' | 'taken' {
  try {
    database.update(user).set({ username }).where(eq(user.id, userId)).run()
    return 'saved'
  } catch (error) {
    if (isUniqueError(error)) return 'taken'
    throw error
  }
}

function isUniqueError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  if ('code' in error && error.code === 'SQLITE_CONSTRAINT_UNIQUE') return true
  return isUniqueError(error.cause)
}
