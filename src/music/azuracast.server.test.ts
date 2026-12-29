import { afterEach, beforeEach, expect, test, vi } from 'bun:test'

const fetchMock =
  vi.fn<(...args: Parameters<typeof fetch>) => Promise<Response>>()
let azuracast: typeof import('./azuracast.server')

beforeEach(async () => {
  vi.stubGlobal('fetch', fetchMock.mockReset())
  vi.resetModules()
  azuracast = await import('./azuracast.server')
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const COCHISE = {
  now_playing: {
    played_at: 1_767_052_288,
    duration: 220,
    song: {
      text: '096 - Audioslave - Cochise',
      artist: 'Audioslave',
      title: 'Cochise',
    },
  },
}

test('returns the song that a station is playing', async () => {
  fetchMock.mockResolvedValue(Response.json(COCHISE))
  expect(await azuracast.findNowPlaying('static')).toEqual({
    artist: 'Audioslave',
    title: 'Cochise',
    startedAt: 1_767_052_288_000,
    durationMs: 220_000,
  })
})

test('asks the station once while its answer is fresh', async () => {
  fetchMock.mockImplementation(async () => Response.json(COCHISE))
  await azuracast.findNowPlaying('static')
  await azuracast.findNowPlaying('static')
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('returns nothing for a station without a song list', async () => {
  expect(await azuracast.findNowPlaying('big-r-emo-pop-punk')).toBeNull()
  expect(fetchMock).not.toHaveBeenCalled()
})

test('returns nothing when the station fails or answers something else', async () => {
  fetchMock.mockResolvedValueOnce(new Response('', { status: 502 }))
  expect(await azuracast.findNowPlaying('static')).toBeNull()

  vi.resetModules()
  azuracast = await import('./azuracast.server')
  fetchMock.mockResolvedValueOnce(Response.json({ station: {} }))
  expect(await azuracast.findNowPlaying('static')).toBeNull()

  vi.resetModules()
  azuracast = await import('./azuracast.server')
  fetchMock.mockRejectedValueOnce(new Error('offline'))
  expect(await azuracast.findNowPlaying('static')).toBeNull()
})
