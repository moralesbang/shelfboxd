import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import type { GameMatch } from '#/games/game'
import { searchGames } from '#/games/games.functions'

const TYPING_PAUSE_MS = 300
const MIN_LENGTH = 2

type SearchResult =
  | { kind: 'failed' }
  | { kind: 'done'; matches: Array<GameMatch> }

type SearchState = { kind: 'idle' } | { kind: 'loading' } | SearchResult

/** Finds a game by name and opens it in the case. */
export function GameSearch() {
  const [text, setText] = useState('')
  const state = useGameSearch(text.trim())

  return (
    <search className="absolute top-4 left-4 w-80 max-w-[calc(100%-2rem)]">
      <input
        type="search"
        aria-label="Search PlayStation games"
        placeholder="Search PlayStation games"
        autoComplete="off"
        maxLength={100}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="w-full rounded-lg bg-neutral-900/80 px-4 py-2 text-white placeholder:text-neutral-400"
      />
      {state.kind !== 'idle' && (
        <div
          aria-live="polite"
          className="mt-2 max-h-[70dvh] overflow-y-auto rounded-lg bg-neutral-900/90"
        >
          {state.kind === 'loading' && (
            <p className="px-4 py-2">Searching...</p>
          )}
          {state.kind === 'failed' && (
            <p className="px-4 py-2">The search failed. Try again.</p>
          )}
          {state.kind === 'done' && state.matches.length === 0 && (
            <p className="px-4 py-2">No games found.</p>
          )}
          {state.kind === 'done' && state.matches.length > 0 && (
            <ul>
              {state.matches.map((match) => (
                <li key={match.slug}>
                  <Link
                    to="/"
                    search={{ game: match.slug }}
                    onClick={() => setText('')}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-white/10 focus-visible:bg-white/10"
                  >
                    <img
                      src={match.thumbnailUrl}
                      alt=""
                      className="h-12 w-9 rounded object-cover"
                    />
                    <span>
                      <span className="text-white">{match.name}</span>{' '}
                      {match.releaseYear}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </search>
  )
}

function useGameSearch(text: string): SearchState {
  const [answer, setAnswer] = useState<{ text: string; result: SearchResult }>()

  useEffect(() => {
    if (text.length < MIN_LENGTH) return undefined

    // An answer that arrives after the text changed must not be shown.
    let isCurrent = true
    const answerWith = (result: SearchResult) => {
      if (isCurrent) setAnswer({ text, result })
    }
    const timer = window.setTimeout(async () => {
      try {
        const matches = await searchGames({ data: { text } })
        answerWith({ kind: 'done', matches })
      } catch {
        answerWith({ kind: 'failed' })
      }
    }, TYPING_PAUSE_MS)

    return () => {
      isCurrent = false
      window.clearTimeout(timer)
    }
  }, [text])

  if (text.length < MIN_LENGTH) return { kind: 'idle' }
  return answer?.text === text ? answer.result : { kind: 'loading' }
}
