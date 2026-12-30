import { ClientOnly } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Button, ToggleButton, Toolbar } from 'react-aria-components'

import { hasWebGL } from '#/components/3d/hasWebGL'
import type { RoomSceneProps } from '#/components/3d/room/RoomScene'
import { RoomScene } from '#/components/3d/room/RoomScene'
import { GameSearch } from '#/components/search/GameSearch'

import {
  ROOM_LABELS,
  ROOM_OPTIONS,
  START_MENU,
  closeDestination,
  focusOption,
  openOption,
  shotOf,
} from './roomMenu'
import type { RoomOption, RoomShot } from './roomMenu'
import { START_SHELF, moveSelection, putBack, takeOut } from './shelf'
import type { Shelf, ShelfGame, ShelfMove, ShelfView } from './shelf'
import { EntryGate, MusicToggle, StereoPanel, useStereo } from './Stereo'
import type { Stereo } from './Stereo'
import { playUiSound } from './uiSounds'
import type { UiSound } from './uiSounds'

const SHELF_KEYS: Record<string, ShelfMove> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
}

const WHEEL_PIXELS_PER_CASE = 60

type RoomProps = { collection: ReadonlyArray<ShelfGame> }

export function Room({ collection }: RoomProps) {
  const [menu, setMenu] = useState(START_MENU)
  const [shelf, setShelf] = useState(START_SHELF)
  const [soundsOn, setSoundsOn] = useState(true)
  const [entered, setEntered] = useState(false)
  const stereo = useStereo()
  const buttons = useRef(new Map<RoomOption, HTMLButtonElement>())
  const wheel = useRef(0)
  const shot = shotOf(menu)
  const isOpen = menu.view === 'open'
  const onShelf = isOpen && menu.focused === 'collection'
  const count = collection.length

  const play = (sound: UiSound) => {
    if (soundsOn) playUiSound(sound)
  }

  const changeShelf = (next: Shelf, sound: UiSound) => {
    if (next === shelf) return
    setShelf(next)
    play(sound)
  }

  const open = (option: RoomOption) => {
    setMenu(openOption(option))
    play('menuConfirm')
  }

  const close = () => {
    setMenu(closeDestination)
    play('menuRelease')
    buttons.current.get(menu.focused)?.focus()
  }

  const enter = (withMusic: boolean) => {
    setEntered(true)
    setSoundsOn(withMusic)
    if (withMusic) stereo.play()
  }

  useEffect(() => {
    if (entered) buttons.current.get(START_MENU.focused)?.focus()
  }, [entered])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKey = (event: KeyboardEvent) => {
      const move = SHELF_KEYS[event.key]
      if (onShelf && move) {
        changeShelf(moveSelection(shelf, move, count), 'caseMove')
      } else if (onShelf && event.key === 'Enter') {
        changeShelf(takeOut(shelf, count), 'caseOut')
      } else if (onShelf && event.key === 'Escape' && shelf.taken) {
        changeShelf(putBack(shelf), 'caseBack')
      } else if (event.key === 'Escape') {
        close()
      } else {
        return
      }
      event.preventDefault()
      event.stopPropagation()
    }
    window.addEventListener('keydown', handleKey, { capture: true })
    return () =>
      window.removeEventListener('keydown', handleKey, { capture: true })
  })

  useEffect(() => {
    if (!onShelf) return undefined
    const handleWheel = (event: WheelEvent) => {
      wheel.current += event.deltaY
      if (Math.abs(wheel.current) < WHEEL_PIXELS_PER_CASE) return
      const move = wheel.current > 0 ? 'right' : 'left'
      wheel.current = 0
      changeShelf(moveSelection(shelf, move, count), 'caseMove')
    }
    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => window.removeEventListener('wheel', handleWheel)
  })

  const shelfView: ShelfView = { ...shelf, games: collection }

  return (
    <main className="skate-cursor relative h-dvh overflow-hidden bg-neutral-950 text-neutral-200">
      <ClientOnly fallback={<FlatRoom shot={shot} />}>
        <RoomView
          shot={shot}
          shelf={shelfView}
          display={stereo.display}
          onMusic={() => open('music')}
        />
      </ClientOnly>
      {isOpen && (
        <Destination option={menu.focused} shelf={shelfView} stereo={stereo} />
      )}
      <div className="absolute top-4 right-4 flex gap-2">
        <MusicToggle stereo={stereo} />
        <ToggleButton
          isSelected={soundsOn}
          onChange={setSoundsOn}
          className="rounded bg-black/70 px-3 py-1 text-sm"
        >
          {soundsOn ? 'Sounds on' : 'Sounds off'}
        </ToggleButton>
      </div>
      <Toolbar
        aria-label="Room"
        className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-black/70 p-4"
      >
        {ROOM_OPTIONS.map((option) => (
          <Button
            key={option}
            ref={(button) => {
              if (button) buttons.current.set(option, button)
            }}
            onFocus={() => {
              const next = focusOption(menu, option)
              if (next === menu) return
              setMenu(next)
              play('menuMove')
            }}
            onPress={() => open(option)}
            className={({ isFocusVisible }) =>
              `rounded px-2 py-2 text-sm font-bold uppercase outline-none sm:px-6 sm:text-lg ${
                option === menu.focused
                  ? 'bg-yellow-300 text-black'
                  : 'text-neutral-200'
              } ${isFocusVisible ? 'ring-2 ring-white' : ''}`
            }
          >
            {ROOM_LABELS[option]}
          </Button>
        ))}
      </Toolbar>
      {!entered && <EntryGate onEnter={enter} />}
    </main>
  )
}

function RoomView(props: RoomSceneProps) {
  const [canDrawIn3d] = useState(hasWebGL)
  return canDrawIn3d ? <RoomScene {...props} /> : <FlatRoom shot={props.shot} />
}

function FlatRoom({ shot }: { shot: RoomShot }) {
  return (
    <div
      data-shot={shot}
      className="flex h-full items-center justify-center bg-radial from-slate-700 to-slate-950"
    >
      <p className="text-sm text-neutral-400">Shot: {shot}</p>
    </div>
  )
}

function Destination({
  option,
  shelf,
  stereo,
}: {
  option: RoomOption
  shelf: ShelfView
  stereo: Stereo
}) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    panel.current
      ?.querySelector<HTMLElement>(
        option === 'search' ? 'input' : '[data-autofocus]',
      )
      ?.focus()
  }, [option])

  return (
    <div ref={panel} className="absolute inset-x-4 top-4 flex justify-center">
      {option === 'search' && <GameSearch />}
      {option === 'collection' && <ShelfCaption shelf={shelf} />}
      {option === 'music' && <StereoPanel stereo={stereo} />}
    </div>
  )
}

function ShelfCaption({ shelf }: { shelf: ShelfView }) {
  const game = shelf.games[shelf.selected]
  return (
    <div className="rounded-lg bg-neutral-900/90 px-4 py-2 text-center">
      <p aria-live="polite">
        {game
          ? `${game.name}, ${game.platform.toUpperCase()}. ${shelf.taken ? 'Out of the shelf.' : `${shelf.selected + 1} of ${shelf.games.length}.`}`
          : 'Your shelf is empty. Search for your first game.'}
      </p>
      {game && (
        <p className="text-xs text-neutral-400">
          {shelf.taken
            ? 'Escape puts it back.'
            : 'Arrows or the wheel move along the shelf. Enter takes a case out. Escape returns to the room.'}
        </p>
      )}
    </div>
  )
}
