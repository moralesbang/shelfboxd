import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { SAMPLE_SOURCES } from '#/components/room/sampleCollection'

export const Route = createFileRoute('/room')({
  validateSearch: z.object({
    shelf: z.enum(SAMPLE_SOURCES).optional().catch(undefined),
  }),
  beforeLoad: ({ search: { shelf } }) => {
    throw redirect({ to: '/', search: { shelf }, statusCode: 301 })
  },
})
