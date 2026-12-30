import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { findNowPlaying } from './azuracast.server'
import { STATION_IDS } from './station'

export const getNowPlaying = createServerFn({ method: 'GET' })
  .validator(z.object({ stationId: z.enum(STATION_IDS) }))
  .handler(({ data }) => findNowPlaying(data.stationId))
