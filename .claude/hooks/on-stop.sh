#!/bin/bash
MAX_FAILED_CHECKS=3
MAX_REPORT_LINES=80
MAX_REPORT_BYTES=8000

stop_with_broken_hook() {
  echo "The Stop hook could not run the checks: $1" >&2
  exit 1
}

cd "$CLAUDE_PROJECT_DIR" || stop_with_broken_hook "the project folder is missing."
command -v jq >/dev/null || stop_with_broken_hook "jq is not installed."

input=$(cat)
session_id=$(jq -er '.session_id' <<<"$input") || stop_with_broken_hook "the input has no session_id."
is_retry=$(jq -r '.stop_hook_active // false' <<<"$input")
failures_file="${TMPDIR:-/tmp}/shelfboxd-failed-checks-$session_id"

[ "$is_retry" = "true" ] || rm -f "$failures_file"

changes=$(git status --porcelain) || stop_with_broken_hook "git status failed."
[ -n "$changes" ] || exit 0

command -v bun >/dev/null || stop_with_broken_hook "bun is not installed."
[ -d node_modules ] || stop_with_broken_hook "run \"bun install --frozen-lockfile\" first."

if report=$(bun run check 2>&1 </dev/null); then
  rm -f "$failures_file"
  exit 0
fi

echo failed >>"$failures_file"
if [ "$(wc -l <"$failures_file")" -ge "$MAX_FAILED_CHECKS" ]; then
  rm -f "$failures_file"
  echo "{\"systemMessage\": \"bun run check still fails after $MAX_FAILED_CHECKS tries. The work is not done.\"}"
  exit 0
fi

{
  echo "bun run check failed:"
  tail -n "$MAX_REPORT_LINES" <<<"$report" | tail -c "$MAX_REPORT_BYTES"
  echo "Fix the cause and finish again. Do not weaken a check or change work that is not yours to make it pass. If you cannot fix it, say what blocks you."
} >&2
echo "Checks failed"
exit 2
