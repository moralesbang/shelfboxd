import { ClientOnly, createFileRoute } from '@tanstack/react-router'

import { GameCaseScene } from '#/components/GameCaseScene'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="h-dvh bg-neutral-900 text-neutral-300">
      <ClientOnly fallback={<p className="p-8">Loading 3D scene...</p>}>
        <GameCaseScene />
      </ClientOnly>
    </main>
  )
}
