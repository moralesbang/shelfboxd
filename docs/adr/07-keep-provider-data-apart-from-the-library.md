# 07. Keep provider data apart from the library

**Date:** 2026-12-21

## Context

The shelf needs the name, the cover and the consoles of many games at once. IGDB allows 4 requests per second, so asking it on every visit would be slow and would break the shelf when IGDB fails.

The terms for storing IGDB data are [not fully settled](../research.md#igdb), and the data can change at its source.

## Decision

Three groups of tables hold the data:

- `items` holds only the identity: the type, the source and the identifier that the source gives. It follows [ADR 04](04-store-items-with-a-type.md).
- `games` holds a copy of the IGDB data and the date when it was fetched.
- The library (`entries`, `game_entries`, `game_entry_consoles` and `wishlist`) refers to `items`, never to `games`.

## Rejected options

- **Store only the identifiers and ask IGDB each time.** The shelf would depend on IGDB for every visit.
- **Put the name and the cover in `items`.** Deleting or replacing the IGDB data would then touch the rows that the libraries need.

## Consequences

- The copy can be refreshed or deleted without losing what people wrote.
- Showing a library needs a join with `games`, and a way to fetch a copy that is missing or old.
- The IGDB adapter has to return the identifier and the platforms of each game, which it does not do yet.
