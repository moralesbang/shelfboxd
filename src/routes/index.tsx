import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { Room } from '#/components/room/Room'
import {
  SAMPLE_SOURCES,
  sampleCollection,
  shelfGamesFrom,
} from '#/components/room/sampleCollection'
import { gameSlugSchema, getPopularGames } from '#/games/games.functions'

export const Route = createFileRoute('/')({
  validateSearch: z.object({
    shelf: z.enum(SAMPLE_SOURCES).optional().catch(undefined),
    game: gameSlugSchema.optional().catch(undefined),
    error: z.string().optional().catch(undefined),
  }),
  beforeLoad: ({ search: { game, error } }) => {
    if (game !== undefined || error !== undefined) {
      throw redirect({ to: '/game', search: { game, error } })
    }
  },
  loaderDeps: ({ search }) => ({ shelf: search.shelf }),
  loader: async ({ deps: { shelf }, parentMatchPromise }) => {
    const { loaderData: account } = await parentMatchPromise
    if (account?.kind === 'signedIn' && !account.username) {
      throw redirect({ to: '/username' })
    }
    return shelf === 'igdb' ? await getPopularGames() : undefined
  },
  component: RoomPage,
})

function RoomPage() {
  const { shelf = 'full' } = Route.useSearch()
  const popularGames = Route.useLoaderData()
  const collection =
    shelf === 'igdb'
      ? shelfGamesFrom(popularGames ?? [])
      : sampleCollection(shelf)
  return <Room key={shelf} collection={collection} />
}
