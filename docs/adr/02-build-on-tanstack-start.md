# 02. Build on TanStack Start

**Date:** 2026-12-19

## Context

Shelfboxd started as a 3D prototype that had to grow into a full app, with public profiles and a game catalog that needs credentials.

## Decision

Build the app on TanStack Start, from the prototype on.

- It runs on Vite, so the prototype is the base of the project and needs no migration.
- It renders on the server. Public profiles load fast, look right when someone shares the link and can appear in search engines.
- Its server functions hide the IGDB credentials without a separate backend.
- Its router has strong types.

## Rejected option

**Next.js.** The owner prefers not to use it, because of its philosophy and the company behind it.

## Consequences

- TanStack Start is younger than Next.js, so there are fewer examples and tutorials.
- Three.js needs the browser, so the 3D scene only renders on the client.
