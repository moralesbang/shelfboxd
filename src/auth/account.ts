import { z } from 'zod'

export type Account =
  | { kind: 'signInUnavailable' }
  | { kind: 'signedOut' }
  | { kind: 'signedIn'; username: string | null }

const MIN_USERNAME_LENGTH = 3
const MAX_USERNAME_LENGTH = 20

export const usernameSchema = z
  .string()
  .min(MIN_USERNAME_LENGTH, `Use at least ${MIN_USERNAME_LENGTH} characters.`)
  .max(MAX_USERNAME_LENGTH, `Use ${MAX_USERNAME_LENGTH} characters or fewer.`)
  .regex(/^[A-Za-z0-9_]+$/, 'Use only letters, numbers and underscores.')
