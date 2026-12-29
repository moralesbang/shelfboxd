export const STATION_IDS = ['static', 'big-r-emo-pop-punk'] as const

export type StationId = (typeof STATION_IDS)[number]

export type Station = {
  id: StationId
  name: string
  genre: string
  streamUrl: string
}

export type NowPlaying = {
  artist: string
  title: string
  startedAt: number
  durationMs: number
}

export const STATIONS: readonly [Station, ...Array<Station>] = [
  {
    id: 'static',
    name: 'Static',
    genre: '90s and 2000s alt rock',
    streamUrl: 'https://r.bgp.rodeo/listen/static/radio.mp3',
  },
  {
    id: 'big-r-emo-pop-punk',
    name: 'Big R Radio',
    genre: 'Emo and pop punk',
    streamUrl: 'https://bigrradio.cdnstream1.com/5257_128',
  },
]

export function stationIndexAfter(index: number, step: 1 | -1) {
  return (index + step + STATIONS.length) % STATIONS.length
}
