import type { NowPlaying } from '#/music/station'

export type StereoStatus = 'off' | 'tuning' | 'playing' | 'failed'

const SECONDS_PER_MINUTE = 60
const CLOCK_DIGITS = 2

export function formatClock(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE)
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(CLOCK_DIGITS, '0')
  return `${minutes}:${rest}`
}

export function clockOf(
  nowPlaying: NowPlaying | null,
  listeningSince: number | null,
  now: number,
) {
  if (nowPlaying) {
    return formatClock(
      Math.min(now - nowPlaying.startedAt, nowPlaying.durationMs),
    )
  }
  return listeningSince === null
    ? formatClock(0)
    : formatClock(now - listeningSince)
}
