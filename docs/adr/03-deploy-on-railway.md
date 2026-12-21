# 03. Deploy on Railway

**Date:** 2026-12-19

## Context

The app needs a host that runs its server and publishes `main` automatically, but only after the checks on GitHub pass.

## Decision

Railway publishes `main`, on the Hobby plan. It costs $5 a month, with $5 of usage included for the whole account.

- It works with Nitro without changes to the code.
- It can wait for the checks on GitHub ("Wait for CI").

## Verification

With a failed check, Railway did not publish. With a passed check, it published by itself.

## Consequences

- The IGDB credentials are in the variables of Railway.
- If a new push cancels the checks of a commit, Railway marks the deployment of that commit as failed and publishes the next one.
