import { useEffect, useRef, useState } from 'react'
import {
  Button,
  Dialog,
  Heading,
  Label,
  Modal,
  ModalOverlay,
  Slider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  ToggleButton,
} from 'react-aria-components'

import { getNowPlaying } from '#/music/music.functions'
import { STATIONS, stationIndexAfter } from '#/music/station'
import type { NowPlaying, Station } from '#/music/station'

import { clockOf } from './stereoClock'
import type { StereoStatus } from './stereoClock'

const START_VOLUME = 0.6
const NOW_PLAYING_REFRESH_SECONDS = 15
const CLOCK_TICK_MS = 1000
const PERCENT = 100

export type Stereo = ReturnType<typeof useStereo>

export function useStereo() {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [stationIndex, setStationIndex] = useState(0)
  const [status, setStatus] = useState<StereoStatus>('off')
  const [volume, setVolume] = useState(START_VOLUME)
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null)
  const [listeningSince, setListeningSince] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const station = STATIONS[stationIndex] ?? STATIONS[0]
  const isOn = status === 'tuning' || status === 'playing'

  const element = () => {
    if (audio.current) return audio.current
    const created = new Audio()
    created.preload = 'none'
    created.volume = volume
    created.addEventListener('playing', () => {
      setStatus('playing')
      setNow(Date.now())
      setListeningSince((since) => since ?? Date.now())
    })
    created.addEventListener('waiting', () => setStatus('tuning'))
    created.addEventListener('error', () => {
      if (created.getAttribute('src')) setStatus('failed')
    })
    audio.current = created
    return created
  }

  const tuneIn = (next: Station | undefined) => {
    if (!next) return
    const player = element()
    player.src = next.streamUrl
    setStatus('tuning')
    setListeningSince(null)
    player.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setStatus('failed')
    })
  }

  const play = () => tuneIn(station)

  const pause = () => {
    silence(audio.current)
    setStatus('off')
  }

  const changeStation = (step: 1 | -1) => {
    const nextIndex = stationIndexAfter(stationIndex, step)
    setStationIndex(nextIndex)
    setNowPlaying(null)
    if (isOn) tuneIn(STATIONS[nextIndex])
    else setStatus('off')
  }

  const changeVolume = (next: number) => {
    setVolume(next)
    if (audio.current) audio.current.volume = next
  }

  useEffect(() => () => silence(audio.current), [])

  useEffect(() => {
    if (status !== 'playing') return undefined
    let current = true
    const refresh = () => {
      getNowPlaying({ data: { stationId: station.id } })
        .then((answer) => {
          if (current) setNowPlaying(answer)
        })
        .catch(() => {
          if (current) setNowPlaying(null)
        })
    }
    refresh()
    const timer = setInterval(refresh, NOW_PLAYING_REFRESH_SECONDS * 1000)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [status, station.id])

  useEffect(() => {
    if (status !== 'playing') return undefined
    const timer = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS)
    return () => clearInterval(timer)
  }, [status])

  return {
    station,
    display: {
      channel: `CH ${stationIndex + 1} · ${station.name}`,
      track: nowPlaying
        ? `${nowPlaying.artist} – ${nowPlaying.title}`
        : station.genre,
      clock: clockOf(nowPlaying, listeningSince, now),
      status,
    },
    isOn,
    volume,
    play,
    pause,
    changeStation,
    changeVolume,
  }
}

function silence(player: HTMLAudioElement | null) {
  if (!player) return
  player.pause()
  player.removeAttribute('src')
  player.load()
}

const STATUS_TEXT: Record<StereoStatus, string> = {
  off: 'Paused.',
  tuning: 'Tuning in…',
  playing: 'On air.',
  failed: 'The station is not answering. Press Play or try another station.',
}

export function StereoPanel({ stereo }: { stereo: Stereo }) {
  const { station, display } = stereo
  return (
    <section
      aria-label="Stereo"
      className="mt-11 grid w-full max-w-md gap-2 rounded-lg bg-neutral-900/90 p-3 text-sm md:mt-11 lg:mt-0 md:mr-auto md:max-w-2xl md:grid-cols-2 md:gap-x-4 min-[1200px]:mx-auto"
    >
      <div className="rounded bg-sky-950 px-3 py-2 font-mono text-sky-300">
        <p className="flex justify-between text-sm">
          <span>{display.channel}</span>
          <span>{display.clock}</span>
        </p>
        <p aria-live="polite" className="truncate">
          {display.track}
        </p>
      </div>
      <p
        aria-live="polite"
        className="text-xs text-neutral-400 md:col-start-1 md:row-start-2"
      >
        {STATUS_TEXT[display.status]}
      </p>
      <div className="flex items-center justify-center gap-2 text-xs md:col-start-2 md:row-start-1">
        <Button
          onPress={() => stereo.changeStation(-1)}
          className="rounded bg-neutral-800 px-3 py-1 outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Previous station
        </Button>
        <Button
          data-autofocus
          onPress={stereo.isOn ? stereo.pause : stereo.play}
          className="rounded bg-yellow-300 px-4 py-1 font-bold text-black outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {stereo.isOn ? 'Pause' : 'Play'}
        </Button>
        <Button
          onPress={() => stereo.changeStation(1)}
          className="rounded bg-neutral-800 px-3 py-1 outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Next station
        </Button>
      </div>
      <Slider
        value={stereo.volume}
        onChange={stereo.changeVolume}
        minValue={0}
        maxValue={1}
        step={0.05}
        formatOptions={{ style: 'percent' }}
        className="flex flex-col gap-1 md:col-start-2 md:row-start-2"
      >
        <div className="flex justify-between text-xs text-neutral-400">
          <Label>Volume</Label>
          <SliderOutput />
        </div>
        <SliderTrack className="relative h-2 rounded bg-neutral-700">
          {({ state }) => (
            <>
              <div
                className="absolute h-full rounded bg-sky-400"
                style={{ width: `${state.getThumbPercent(0) * PERCENT}%` }}
              />
              <SliderThumb className="top-1 size-4 rounded-full bg-white outline-none focus-visible:ring-2 focus-visible:ring-yellow-300" />
            </>
          )}
        </SliderTrack>
      </Slider>
      <p className="sr-only">
        Live from {station.name}. Escape returns to the room and keeps the music
        on.
      </p>
    </section>
  )
}

export function MusicToggle({ stereo }: { stereo: Stereo }) {
  return (
    <ToggleButton
      isSelected={stereo.isOn}
      onChange={(on) => (on ? stereo.play() : stereo.pause())}
      className="rounded bg-black/70 px-3 py-1 text-sm"
    >
      {stereo.isOn ? `Music on · ${stereo.station.name}` : 'Music off'}
    </ToggleButton>
  )
}

export function EntryGate({
  onEnter,
}: {
  onEnter: (withMusic: boolean) => void
}) {
  return (
    <ModalOverlay
      isOpen
      isDismissable={false}
      isKeyboardDismissDisabled
      className="fixed inset-0 z-10 flex items-center justify-center bg-black/60"
    >
      <Modal className="rounded-lg bg-neutral-900 p-6 text-center">
        <Dialog className="outline-none">
          <Heading slot="title" className="text-2xl font-bold">
            Shelfboxd
          </Heading>
          <p className="mt-1 text-sm text-neutral-400">
            The stereo plays live radio. You can change it later.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button
              ref={(button) => button?.focus()}
              onPress={() => onEnter(true)}
              className="rounded bg-yellow-300 px-4 py-2 font-bold text-black outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Enter with music
            </Button>
            <Button
              onPress={() => onEnter(false)}
              className="rounded bg-neutral-800 px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Enter quietly
            </Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
