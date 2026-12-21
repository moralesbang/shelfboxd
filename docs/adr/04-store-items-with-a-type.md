# 04. Store items with a type

**Date:** 2026-12-19

## Context

Shelfboxd starts with games, but it may add books and films later. A database designed around games would have to be redone.

## Decision

The database is designed around items, each one with a type. Only games are built for now.

| Type | External source |
|---|---|
| Game | IGDB |
| Film | TMDB |
| Book | Open Library |

- The library refers to items, whatever their type.
- Ratings, reviews, dates and the wishlist are common to all types.
- Each type can have its own fields, such as the consoles and the status of a game.
- Each external source connects behind the same interface, so a new type needs a new adapter.

## Consequences

- The 3D follows the same idea: one generic model for each type, with the cover and the personal data as textures.
- The schema is more abstract than the first version needs.
