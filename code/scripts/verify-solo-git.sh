#!/usr/bin/env bash
set -euo pipefail

EXPECTED_NAME="Christian Steven Manurung"
EXPECTED_EMAIL="stevenman727@gmail.com"

ACTUAL_NAME="$(git config user.name || true)"
ACTUAL_EMAIL="$(git config user.email || true)"

if [[ "$ACTUAL_NAME" != "$EXPECTED_NAME" ]]; then
  echo "ERROR: git user.name mismatch. Expected '$EXPECTED_NAME', got '$ACTUAL_NAME'."
  exit 1
fi

if [[ "$ACTUAL_EMAIL" != "$EXPECTED_EMAIL" ]]; then
  echo "ERROR: git user.email mismatch. Expected '$EXPECTED_EMAIL', got '$ACTUAL_EMAIL'."
  exit 1
fi

if git rev-parse --verify HEAD >/dev/null 2>&1; then
  BAD_TRAILERS="$(git log --format=fuller | grep -iE '(co-authored-by:|signed-off-by:.*(bot|claude|gemini|openai|gpt|copilot|antigravity)|generated with|authored by ai)' || true)"
  if [[ -n "$BAD_TRAILERS" ]]; then
    echo "ERROR: Forbidden co-author or bot trailer detected in git history:"
    echo "$BAD_TRAILERS"
    exit 1
  fi
fi

if [[ -f "package.json" ]]; then
  if grep -qiE '"contributors"' package.json; then
    echo "ERROR: contributors field found in package.json."
    exit 1
  fi
fi

echo "PASS: Solo authorship verification succeeded for $ACTUAL_NAME <$ACTUAL_EMAIL>."
