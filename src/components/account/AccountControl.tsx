import { Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from 'react-aria-components'

import type { Account } from '#/auth/account'
import { signOut, startGoogleSignIn } from '#/auth/auth.functions'

const CONTROL =
  'rounded-lg bg-neutral-900/80 px-4 py-2 text-white hover:bg-neutral-700 disabled:opacity-60'

type AccountControlProps = {
  account: Account
  returnedWithoutSigningIn?: boolean
}

export function AccountControl({
  account,
  returnedWithoutSigningIn = false,
}: AccountControlProps) {
  if (account.kind === 'signInUnavailable') return null
  if (account.kind === 'signedOut')
    return <SignIn returnedWithoutSigningIn={returnedWithoutSigningIn} />
  return (
    <div className="flex gap-2">
      {account.username && (
        <Link
          to="/username"
          aria-label={`${account.username}, change username`}
          className={CONTROL}
        >
          {account.username}
        </Link>
      )}
      <SignOut />
    </div>
  )
}

function SignIn({
  returnedWithoutSigningIn,
}: {
  returnedWithoutSigningIn: boolean
}) {
  const { state, run } = useAction(async () => {
    window.location.assign(await startGoogleSignIn())
  })

  return (
    <div className="flex flex-col items-end gap-2">
      <Button className={CONTROL} isDisabled={state === 'busy'} onPress={run}>
        Sign in with Google
      </Button>
      {(state === 'failed' ||
        (returnedWithoutSigningIn && state === 'idle')) && (
        <Failure>The sign-in failed. Try again.</Failure>
      )}
    </div>
  )
}

function SignOut() {
  const router = useRouter()
  const { state, run } = useAction(async () => {
    await signOut()
    await router.invalidate({ sync: true })
  })

  return (
    <div className="flex flex-col items-end gap-2">
      <Button className={CONTROL} isDisabled={state === 'busy'} onPress={run}>
        Sign out
      </Button>
      {state === 'failed' && <Failure>The sign-out failed. Try again.</Failure>}
    </div>
  )
}

function Failure({ children }: { children: string }) {
  return (
    <p role="alert" className="rounded-lg bg-neutral-900/90 px-4 py-2">
      {children}
    </p>
  )
}

function useAction(action: () => Promise<void>) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const run = async () => {
    setState('busy')
    try {
      await action()
      setState('idle')
    } catch {
      setState('failed')
    }
  }
  return { state, run }
}
