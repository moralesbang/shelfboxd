import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { MAX_SEARCH_LENGTH } from './game'
import {
  findGameBySlug,
  findPopularGames,
  searchGamesByName,
} from './igdb.server'

export const gameSlugSchema = z.string().regex(/^[a-z0-9-]+$/)

export const getGame = createServerFn({ method: 'GET' })
  .validator(z.object({ slug: gameSlugSchema }))
  .handler(async ({ data }) => {
    const game = await findGameBySlug(data.slug)
    if (!game) throw notFound()
    return game
  })

export const searchGames = createServerFn({ method: 'GET' })
  .validator(z.object({ text: z.string().max(MAX_SEARCH_LENGTH) }))
  .handler(({ data }) => searchGamesByName(data.text))

export const getPopularGames = createServerFn({ method: 'GET' }).handler(() =>
  findPopularGames(),
)
