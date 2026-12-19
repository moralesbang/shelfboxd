import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { findGameBySlug, searchGamesByName } from './igdb.server'

// The app asks for game data only through this file, whatever the provider.

/** Only these characters, so a slug can't change the provider query. */
export const gameSlugSchema = z.string().regex(/^[a-z0-9-]+$/)

export const getGame = createServerFn({ method: 'GET' })
  .validator(z.object({ slug: gameSlugSchema }))
  .handler(async ({ data }) => {
    const game = await findGameBySlug(data.slug)
    if (!game) throw notFound()
    return game
  })

export const searchGames = createServerFn({ method: 'GET' })
  .validator(z.object({ text: z.string().max(100) }))
  .handler(({ data }) => searchGamesByName(data.text))
