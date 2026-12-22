#!/bin/bash
OWNER_ASKED="E2E_REQUESTED_BY_OWNER=1"

stop_with_broken_hook() {
  echo "The hook before Bash could not read the command: $1" >&2
  exit 1
}

command -v jq >/dev/null || stop_with_broken_hook "jq is not installed."
command=$(jq -er '.tool_input.command') || stop_with_broken_hook "the input has no command."

COMMAND_START='(^|[;&|(])[[:space:]]*'
VARIABLES='([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*[[:space:]]+)*'
WRAPPER='((time|env|exec)[[:space:]]+|timeout[[:space:]]+[^[:space:]]+[[:space:]]+)*'
FLAGS='(-[^[:space:]]+[[:space:]]+)*'
PACKAGE_SCRIPT="(bun|npm|pnpm|yarn)[[:space:]]+$FLAGS(run[[:space:]]+)?$FLAGS"'test:e2e'
PLAYWRIGHT="((bunx|npx|bun[[:space:]]+x)[[:space:]]+$FLAGS)?([^[:space:]]*/)?playwright[[:space:]]+test"
COMMAND_END='([[:space:];&|)]|$)'

runs_e2e="$COMMAND_START$VARIABLES$WRAPPER$VARIABLES($PACKAGE_SCRIPT|$PLAYWRIGHT)$COMMAND_END"

grep -qE "$runs_e2e" <<<"$command" || exit 0
grep -qE "(^|[[:space:];&|(])$OWNER_ASKED[[:space:]]" <<<"$command" && exit 0

cat >&2 <<EOF
The end-to-end tests are slow, so they do not run here by default. GitHub runs them on every pull request.
Continue without them: run "bun run check", and say in your answer that the end-to-end tests did not run.
Only if the owner asked for them in this conversation, run: $OWNER_ASKED bun run test:e2e
EOF
exit 2
