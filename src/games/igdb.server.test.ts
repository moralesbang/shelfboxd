import { afterEach, beforeEach, expect, test, vi } from 'bun:test'

const IMAGES = 'https://images.igdb.com/igdb/image/upload'

const fetchMock =
  vi.fn<(...args: Parameters<typeof fetch>) => Promise<Response>>()
let igdb: typeof import('./igdb.server')

beforeEach(async () => {
  vi.stubEnv('IGDB_CLIENT_ID', 'test-id')
  vi.stubEnv('IGDB_CLIENT_SECRET', 'test-secret')
  vi.stubGlobal('fetch', fetchMock.mockReset())
  // The module remembers its token, so each test starts with a fresh copy.
  vi.resetModules()
  igdb = await import('./igdb.server')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

/** Twitch always gives a token; IGDB gives these answers, one per query. */
function igdbAnswers(...answers: Array<Response>) {
  fetchMock.mockImplementation(async (url) => {
    if (isTokenRequest(url)) {
      return Response.json({ access_token: 'token', expires_in: 5_000_000 })
    }
    const answer = answers.shift()
    if (!answer) throw new Error('IGDB got more queries than expected')
    return answer
  })
}

const isTokenRequest = (url: unknown) => String(url).includes('id.twitch.tv')

const countTokenRequests = () =>
  fetchMock.mock.calls.filter(([url]) => isTokenRequest(url)).length

function sentQuery() {
  const body = fetchMock.mock.lastCall?.[1]?.body
  if (typeof body !== 'string') throw new Error('IGDB got no query')
  return body
}

test('a game has its full-size cover and a link to credit IGDB', async () => {
  igdbAnswers(
    Response.json([
      {
        name: 'Bloodborne',
        summary: 'A hunt in Yharnam.',
        url: 'https://www.igdb.com/games/bloodborne',
        cover: { image_id: 'abc' },
      },
    ]),
  )

  expect(await igdb.findGameBySlug('bloodborne')).toEqual({
    name: 'Bloodborne',
    summary: 'A hunt in Yharnam.',
    coverUrl: `${IMAGES}/t_original/abc.jpg`,
    sourceUrl: 'https://www.igdb.com/games/bloodborne',
  })
})

test('a game that IGDB does not know is undefined', async () => {
  igdbAnswers(Response.json([]))

  expect(await igdb.findGameBySlug('unknown')).toBeUndefined()
})

test('a search gives the year of each game, if it has one', async () => {
  igdbAnswers(
    Response.json([
      {
        slug: 'bloodborne',
        name: 'Bloodborne',
        first_release_date: Date.UTC(2015, 2, 24) / 1000,
        cover: { image_id: 'abc' },
      },
      { slug: 'announced', name: 'Announced', cover: { image_id: 'def' } },
    ]),
  )

  expect(await igdb.searchGamesByName('blood')).toEqual([
    {
      slug: 'bloodborne',
      name: 'Bloodborne',
      releaseYear: 2015,
      thumbnailUrl: `${IMAGES}/t_cover_small/abc.jpg`,
    },
    {
      slug: 'announced',
      name: 'Announced',
      releaseYear: undefined,
      thumbnailUrl: `${IMAGES}/t_cover_small/def.jpg`,
    },
  ])
})

test.each(['', ' ', 'a', '*', '"'])(
  'searching %j finds nothing and sends no request',
  async (text) => {
    expect(await igdb.searchGamesByName(text)).toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()
  },
)

test('the searched text cannot add its own query to the request', async () => {
  igdbAnswers(Response.json([]))

  await igdb.searchGamesByName('halo"; fields *; \\"')

  // Outside the quoted values, only the fields that the app asks for.
  const outsideQuotes = sentQuery().replace(/"[^"]*"/g, '')
  expect(outsideQuotes.match(/fields/g)).toHaveLength(1)
  expect(sentQuery()).not.toContain('\\')
})

test('simultaneous requests share one token', async () => {
  igdbAnswers(Response.json([]), Response.json([]))

  await Promise.all([igdb.findGameBySlug('one'), igdb.findGameBySlug('two')])

  expect(countTokenRequests()).toBe(1)
})

test('after IGDB rejects a token, the next request gets a new one', async () => {
  igdbAnswers(new Response(null, { status: 401 }), Response.json([]))

  await expect(igdb.findGameBySlug('one')).rejects.toThrow('401')
  await igdb.findGameBySlug('one')

  expect(countTokenRequests()).toBe(2)
})
