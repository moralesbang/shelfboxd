import {
  ClientOnly,
  Link,
  createFileRoute,
  getRouteApi,
  redirect,
} from '@tanstack/react-router'
import { z } from 'zod'

import { GameCaseScene } from '#/components/3d/case/GameCaseScene'
import { AccountControl } from '#/components/account/AccountControl'
import { GameSearch } from '#/components/search/GameSearch'
import { gameSlugSchema, getGame } from '#/games/games.functions'

const rootRoute = getRouteApi('__root__')

const ONLY_CONTROLS_TAKE_THE_POINTER =
  'pointer-events-none *:pointer-events-auto'

export const Route = createFileRoute('/game')({
  validateSearch: z.object({
    game: gameSlugSchema.optional().catch(undefined),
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
  component: GamePage,
  notFoundComponent: () => <p className="p-8">Game not found.</p>,
})

function GamePage() {
  const game = Route.useLoaderData()
  const { error: signInError } = Route.useSearch()
  const account = rootRoute.useLoaderData()

  return (
    <main className="relative h-dvh bg-neutral-900 text-neutral-300">
      <ClientOnly fallback={<p className="p-8">Loading 3D scene...</p>}>
        <GameCaseScene game={game} />
      </ClientOnly>
      <header
        className={`${ONLY_CONTROLS_TAKE_THE_POINTER} absolute inset-x-4 top-4 flex flex-col-reverse items-end gap-2 sm:flex-row sm:items-start sm:justify-between`}
      >
        <div className="flex w-full flex-col gap-2 sm:w-auto">
          <Link
            to="/"
            className="self-start rounded-lg bg-neutral-900/80 px-4 py-2 text-white hover:bg-neutral-700"
          >
            Back to the room
          </Link>
          <GameSearch />
        </div>
        <AccountControl
          account={account}
          returnedWithoutSigningIn={signInError !== undefined}
        />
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
