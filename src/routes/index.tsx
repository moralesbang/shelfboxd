import {
  ClientOnly,
  createFileRoute,
  getRouteApi,
  redirect,
} from '@tanstack/react-router'
import { z } from 'zod'

import { AccountControl } from '#/components/account/AccountControl'
import { GameCaseScene } from '#/components/case/GameCaseScene'
import { GameSearch } from '#/components/search/GameSearch'
import { gameSlugSchema, getGame } from '#/games/games.functions'

const rootRoute = getRouteApi('__root__')

export const Route = createFileRoute('/')({
  // `/?game=elden-ring` shows a real game; without it, the sample case.
  validateSearch: z.object({
    game: gameSlugSchema.optional().catch(undefined),
    // Better Auth adds it when someone comes back from Google without signing in.
    error: z.string().optional().catch(undefined),
  }),
  loaderDeps: ({ search }) => ({ slug: search.game }),
  loader: async ({ deps: { slug }, parentMatchPromise }) => {
    const { loaderData: account } = await parentMatchPromise
    if (account?.kind === 'signedIn' && !account.username) {
      throw redirect({ to: '/username' })
    }
    return slug ? await getGame({ data: { slug } }) : undefined
  },
  component: Home,
  notFoundComponent: () => <p className="p-8">Game not found.</p>,
})

function Home() {
  const game = Route.useLoaderData()
  const { error } = Route.useSearch()
  const account = rootRoute.useLoaderData()

  return (
    <main className="relative h-dvh bg-neutral-900 text-neutral-300">
      <ClientOnly fallback={<p className="p-8">Loading 3D scene...</p>}>
        <GameCaseScene game={game} />
      </ClientOnly>
      {/* Only its controls take the pointer, so the case can still be turned. */}
      <header className="pointer-events-none absolute inset-x-4 top-4 flex flex-col-reverse items-end gap-2 *:pointer-events-auto sm:flex-row sm:items-start sm:justify-between">
        <GameSearch />
        <AccountControl account={account} signInFailed={error !== undefined} />
      </header>
      {game && (
        <a
          className="absolute bottom-4 left-4 text-sm underline"
          href={game.creditUrl}
        >
          Game data from IGDB.com
        </a>
      )}
    </main>
  )
}
