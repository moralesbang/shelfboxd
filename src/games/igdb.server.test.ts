import { afterEach, beforeEach, expect, test, vi } from 'bun:test'

const IMAGES = 'https://images.igdb.com/igdb/image/upload'

const fetchMock =
  vi.fn<(...args: Parameters<typeof fetch>) => Promise<Response>>()
let igdb: typeof import('./igdb.server')

beforeEach(async () => {
  vi.stubEnv('IGDB_CLIENT_ID', 'test-id')
  vi.stubEnv('IGDB_CLIENT_SECRET', 'test-secret')
  vi.stubGlobal('fetch', fetchMock.mockReset())
  igdb = await importWithoutCachedToken()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function importWithoutCachedToken() {
  vi.resetModules()
  return import('./igdb.server')
}

function igdbAnswersOncePerQuery(...answers: Array<Response>) {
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

const WINDOWS = 6

const BLOODBORNE = {
  id: 7334,
  slug: 'bloodborne',
  name: 'Bloodborne',
  summary: 'A hunt in Yharnam.',
  url: 'https://www.igdb.com/games/bloodborne',
  first_release_date: Date.UTC(2015, 2, 24) / 1000,
  platforms: [48],
  cover: { image_id: 'abc' },
}

test('a game has all the data that the app shows and saves', async () => {
  igdbAnswersOncePerQuery(Response.json([BLOODBORNE]))

  expect(await igdb.findGameBySlug('bloodborne')).toEqual({
    externalId: '7334',
    slug: 'bloodborne',
    name: 'Bloodborne',
    summary: 'A hunt in Yharnam.',
    releaseYear: 2015,
    coverUrl: `${IMAGES}/t_1080p/abc.jpg`,
    thumbnailUrl: `${IMAGES}/t_cover_small/abc.jpg`,
    creditUrl: 'https://www.igdb.com/games/bloodborne',
    supportedConsoles: ['ps4'],
  })
})

test.each([
  { platforms: [167, WINDOWS, 48], supportedConsoles: ['ps4', 'ps5'] },
  { platforms: [9, 8, 7], supportedConsoles: ['ps1', 'ps2', 'ps3'] },
  { platforms: [WINDOWS], supportedConsoles: [] },
  { platforms: undefined, supportedConsoles: [] },
])(
  'platforms $platforms are $supportedConsoles',
  async ({ platforms, supportedConsoles }) => {
    igdbAnswersOncePerQuery(Response.json([{ ...BLOODBORNE, platforms }]))

    expect(await igdb.findGameBySlug('bloodborne')).toMatchObject({
      supportedConsoles,
    })
  },
)

test('a game that IGDB does not know is undefined', async () => {
  igdbAnswersOncePerQuery(Response.json([]))

  expect(await igdb.findGameBySlug('unknown')).toBeUndefined()
})

test('a search gives the year of each game, if it has one', async () => {
  igdbAnswersOncePerQuery(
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
  igdbAnswersOncePerQuery(Response.json([]))

  await igdb.searchGamesByName('halo"; fields *; \\"')

  const queryOutsideQuotes = sentQuery().replace(/"[^"]*"/g, '')
  expect(queryOutsideQuotes.match(/fields/g)).toHaveLength(1)
  expect(sentQuery()).not.toContain('\\')
})

test('a search also looks in the slugs, which have no accents, and in the alternative names', async () => {
  igdbAnswersOncePerQuery(Response.json([]))

  await igdb.searchGamesByName('Ragnarök')

  expect(sentQuery()).toContain('slug ~ *"ragnarok"*')
  expect(sentQuery()).toContain('alternative_names.name ~ *"Ragnarök"*')
})

test('games without a cover are left out', async () => {
  igdbAnswersOncePerQuery(Response.json([]), Response.json([]))

  await igdb.findGameBySlug('bloodborne')
  expect(sentQuery()).toContain('cover != null')

  await igdb.searchGamesByName('bloodborne')
  expect(sentQuery()).toContain('cover != null')
})

test('simultaneous requests share one token', async () => {
  igdbAnswersOncePerQuery(Response.json([]), Response.json([]))

  await Promise.all([igdb.findGameBySlug('one'), igdb.findGameBySlug('two')])

  expect(countTokenRequests()).toBe(1)
})

test('after IGDB rejects a token, the next request gets a new one', async () => {
  igdbAnswersOncePerQuery(
    new Response(null, { status: 401 }),
    Response.json([]),
  )

  await expect(igdb.findGameBySlug('one')).rejects.toThrow('401')
  await igdb.findGameBySlug('one')

  expect(countTokenRequests()).toBe(2)
})

test('popular games are the most rated PlayStation games, with all their data', async () => {
  igdbAnswersOncePerQuery(Response.json([BLOODBORNE]))

  const [game] = await igdb.findPopularGames()
  const popularQuery = sentQuery()
  expect(popularQuery).toContain('sort total_rating_count desc')
  expect(popularQuery).toContain(`limit ${igdb.MAX_POPULAR_GAMES}`)
  expect(game).toEqual(await gameFromSlugQuery())
})

async function gameFromSlugQuery() {
  igdbAnswersOncePerQuery(Response.json([BLOODBORNE]))
  return igdb.findGameBySlug('bloodborne')
}
