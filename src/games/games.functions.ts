import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { findGameBySlug } from './igdb.server'

/** Only these characters, so a slug can't change the provider query. */
export const gameSlugSchema = z.string().regex(/^[a-z0-9-]+$/)

/** The only way the app asks for game data; providers stay behind it. */
export const getGame = createServerFn({ method: 'GET' })
  .validator(z.object({ slug: gameSlugSchema }))
  .handler(async ({ data }) => {
    const game = await findGameBySlug(data.slug)
    if (!game) throw notFound()
    return game
  })
