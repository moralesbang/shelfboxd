import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { GameCaseScene } from '#/components/case/GameCaseScene'
import { GameSearch } from '#/components/search/GameSearch'
import { gameSlugSchema, getGame } from '#/games/games.functions'

export const Route = createFileRoute('/')({
  // `/?game=elden-ring` shows a real game; without it, the sample case.
  validateSearch: z.object({
    game: gameSlugSchema.optional().catch(undefined),
  }),
  loaderDeps: ({ search }) => ({ slug: search.game }),
  loader: async ({ deps: { slug } }) =>
    slug ? await getGame({ data: { slug } }) : undefined,
  component: Home,
  notFoundComponent: () => <p className="p-8">Game not found.</p>,
})

function Home() {
  const game = Route.useLoaderData()

  return (
    <main className="relative h-dvh bg-neutral-900 text-neutral-300">
      <ClientOnly fallback={<p className="p-8">Loading 3D scene...</p>}>
        <GameCaseScene game={game} />
      </ClientOnly>
      <GameSearch />
      {game && (
        <a
          className="absolute bottom-4 left-4 text-sm underline"
          href={game.sourceUrl}
        >
          Game data from IGDB.com
        </a>
      )}
    </main>
  )
}
