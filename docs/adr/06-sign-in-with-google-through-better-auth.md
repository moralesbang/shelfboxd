# 06. Sign in with Google through Better Auth

**Date:** 2026-12-21

## Context

People need an account to keep a library.

## Decision

Google is the only identity provider of the first version. Better Auth handles sign-in and sessions inside TanStack Start, and stores the accounts and sessions in SQLite.

Discord sign-in is left out of this version.

## Consequences

- Shelfboxd does not manage passwords or send codes by email.
- Shelfboxd does not ask for permission to read Gmail.
- Only people with a Google account can sign up.
