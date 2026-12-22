import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { requireSignedInUserId } from '../auth/auth.functions'
import { getDatabase } from '../database/database.server'
import { gameSlugSchema, getGame } from '../games/games.functions'
import { saveGame } from '../games/games.server'
import { checkGameLog, gameLogSchema } from './library'
import { returnEntryToWishlist, saveGameLog } from './library.server'

export const logGame = createServerFn({ method: 'POST' })
  .validator(gameLogSchema.extend({ slug: gameSlugSchema }))
  .handler(async ({ data: { slug, ...log } }) => {
    const userId = await requireSignedInUserId()
    // The consoles come from the provider, never from the browser.
    const game = await getGame({ data: { slug } })
    const check = checkGameLog(log, game.supportedConsoles, new Date())
    if (check.kind === 'invalid') return check

    const database = getDatabase()
    const itemId = saveGame(database, game)
    return {
      kind: saveGameLog(database, { userId, itemId }, check.log),
      itemId,
    }
  })

export const returnToWishlist = createServerFn({ method: 'POST' })
  .validator(z.object({ itemId: z.int(), acceptsLoss: z.boolean() }))
  .handler(async ({ data: { itemId, acceptsLoss } }) => {
    const userId = await requireSignedInUserId()
    return returnEntryToWishlist(getDatabase(), { userId, itemId }, acceptsLoss)
  })
