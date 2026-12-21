import { z } from 'zod'

/** What the interface knows about the visitor. It leaves out the Google data. */
export type Account =
  /** The server has no credentials for sign-in. */
  | { kind: 'unavailable' }
  | { kind: 'signedOut' }
  /** The username is null until the person chooses it. */
  | { kind: 'signedIn'; username: string | null }

export const usernameSchema = z
  .string()
  .min(3, 'Use at least 3 characters.')
  .max(20, 'Use 20 characters or fewer.')
  .regex(/^[A-Za-z0-9_]+$/, 'Use only letters, numbers and underscores.')
