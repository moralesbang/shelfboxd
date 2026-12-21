export const GAME_STATUSES = ['played', 'playing', 'unfinished'] as const
export type GameStatus = (typeof GAME_STATUSES)[number]
