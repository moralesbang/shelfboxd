import { z } from 'zod'

import type { NowPlaying, StationId } from './station'

const NOW_PLAYING_URLS: Partial<Record<StationId, string>> = {
  static: 'https://r.bgp.rodeo/api/nowplaying/static',
}

const CACHE_SECONDS = 15
const TIMEOUT_SECONDS = 5

const nowPlayingSchema = z.object({
  now_playing: z.object({
    played_at: z.number(),
    duration: z.number(),
    song: z.object({ artist: z.string(), title: z.string() }),
  }),
})

const answers = new Map<
  StationId,
  { expiresAt: number; nowPlaying: Promise<NowPlaying | null> }
>()

export function findNowPlaying(
  stationId: StationId,
): Promise<NowPlaying | null> {
  const url = NOW_PLAYING_URLS[stationId]
  if (!url) return Promise.resolve(null)
  const cached = answers.get(stationId)
  if (cached && cached.expiresAt > Date.now()) return cached.nowPlaying
  const nowPlaying = requestNowPlaying(url)
  answers.set(stationId, {
    expiresAt: Date.now() + CACHE_SECONDS * 1000,
    nowPlaying,
  })
  return nowPlaying
}

async function requestNowPlaying(url: string): Promise<NowPlaying | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_SECONDS * 1000),
    })
    if (!response.ok) return null
    const answer = nowPlayingSchema.safeParse(await response.json())
    if (!answer.success) return null
    const { played_at, duration, song } = answer.data.now_playing
    return {
      artist: song.artist,
      title: song.title,
      startedAt: played_at * 1000,
      durationMs: duration * 1000,
    }
  } catch {
    return null
  }
}
