import { z } from 'zod'

export type Account =
  | { kind: 'signInUnavailable' }
  | { kind: 'signedOut' }
  | { kind: 'signedIn'; username: string | null }

export const usernameSchema = z
  .string()
  .min(3, 'Use at least 3 characters.')
  .max(20, 'Use 20 characters or fewer.')
  .regex(/^[A-Za-z0-9_]+$/, 'Use only letters, numbers and underscores.')
