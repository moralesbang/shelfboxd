import { createFileRoute, redirect } from '@tanstack/react-router'

import { AccountControl } from '#/components/account/AccountControl'
import { UsernameForm } from '#/components/account/UsernameForm'

export const Route = createFileRoute('/username')({
  loader: async ({ parentMatchPromise }) => {
    const { loaderData: account } = await parentMatchPromise
    if (account?.kind !== 'signedIn') throw redirect({ to: '/' })
    return account
  },
  component: ChooseUsername,
})

function ChooseUsername() {
  const account = Route.useLoaderData()

  return (
    <main className="min-h-dvh bg-neutral-900 p-4 text-neutral-300">
      <div className="flex justify-end">
        <AccountControl account={{ ...account, username: null }} />
      </div>
      <div className="mx-auto mt-16 flex max-w-sm flex-col gap-6">
        <h1 className="text-2xl text-white">
          {account.username ? 'Change your username' : 'Choose a username'}
        </h1>
        <UsernameForm current={account.username} />
      </div>
    </main>
  )
}
