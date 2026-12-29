export const ROOM_OPTIONS = ['collection', 'search', 'music'] as const

export type RoomOption = (typeof ROOM_OPTIONS)[number]

export type RoomMenu = {
  focused: RoomOption
  view: 'wide' | 'focused' | 'open'
}

export type RoomShot = 'wide' | RoomOption | `${RoomOption}-open`

export const ROOM_LABELS: Record<RoomOption, string> = {
  collection: 'Collection',
  search: 'Search',
  music: 'Music',
}

export const START_MENU: RoomMenu = { focused: 'collection', view: 'wide' }

export function focusOption(menu: RoomMenu, option: RoomOption): RoomMenu {
  if (menu.view !== 'open' && option === menu.focused) return menu
  return { focused: option, view: 'focused' }
}

export function openOption(option: RoomOption): RoomMenu {
  return { focused: option, view: 'open' }
}

export function closeDestination(menu: RoomMenu): RoomMenu {
  return { focused: menu.focused, view: 'wide' }
}

export function shotOf({ focused, view }: RoomMenu): RoomShot {
  if (view === 'wide') return 'wide'
  if (view === 'open') return `${focused}-open`
  return focused
}
