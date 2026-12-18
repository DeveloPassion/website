#!/usr/bin/env bash
# Takes full-page screenshots (1440 and 390) of the mockups. Needs the server (bun serve.mjs).
# Usage: bash shots.sh <label> <page.html> <query>   e.g. bash shots.sh home-dark index.html "mode=dark"
VAULT="/c/Users/trankill/My Drive/Notes/Seb"
OUT="C:/wks/tmp/developassion-website-mockups/shots"
label="$1"; page="$2"; query="$3"; widths="${4:-1440,390}"
base="mode=dark&design=&hero=portrait&slogan=footer&support=link&shot=1"
cd "$VAULT" && bun run .claude/skills/osk-dev-ui-check/scripts/ui_check.ts "http://localhost:8377/$page?$query&$base" --widths "$widths" --out "$OUT" --label "$label" 2>&1 | grep -E "^(FAIL|WARN| {9})|FAIL," | sed "s/^/[$label] /"
