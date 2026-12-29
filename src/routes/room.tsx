import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { Room } from '#/components/room/Room'
import {
  SAMPLE_SOURCES,
  sampleCollection,
  shelfGamesFrom,
} from '#/components/room/sampleCollection'
import { getPopularGames } from '#/games/games.functions'

export const Route = createFileRoute('/room')({
  validateSearch: z.object({
    shelf: z.enum(SAMPLE_SOURCES).optional().catch(undefined),
  }),
  loaderDeps: ({ search }) => ({ shelf: search.shelf }),
  loader: ({ deps: { shelf } }) =>
    shelf === 'igdb' ? getPopularGames() : undefined,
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
