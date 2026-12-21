# 05. Store data in SQLite with Drizzle

**Date:** 2026-12-21

## Context

The first version needs to store accounts, sessions and libraries. Shelfboxd is a hobby and portfolio project with no users yet, so little traffic is expected.

## Decision

Store the data in SQLite, through the `bun:sqlite` driver ([ADR 01](01-run-the-backend-on-bun.md)). SQLite keeps local development and tests simple, without Docker or a separate database service.

Drizzle ORM defines the schema in TypeScript and makes typed queries. Drizzle Kit generates the SQL migrations, which are reviewed before they are applied. Use stable versions of both that work with the Drizzle adapter of Better Auth.

## Consequences

- The app runs as a single instance on Railway.
- The database file needs a [persistent volume](https://docs.railway.com/volumes) and [backups](https://docs.railway.com/volumes/backups).
- Reconsider PostgreSQL if [writes start to block each other](https://www.sqlite.org/whentouse.html), or if the app needs several instances.
