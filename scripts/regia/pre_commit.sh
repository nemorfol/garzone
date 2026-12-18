#!/bin/bash
# Hook pre-commit: rende vere le guardie senza affidarsi alla memoria della regia.
# Legge scripts/regia/regole.json: rifiuta i percorsi vietati e lancia SOLO le guardie che riguardano i file in commit.
# Installazione (una volta per clone):  git config core.hooksPath .githooks
# Prova a secco, senza commit:          bash scripts/regia/pre_commit.sh --elenco
# Uscita: 0 verde, 1 commit rifiutato.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
ELENCO=0; [ "${1:-}" = "--elenco" ] && ELENCO=1

FILES=$(git diff --cached --name-only --diff-filter=ACMRD)
[ -z "$FILES" ] && exit 0

PIANO=$(printf '%s\n' "$FILES" | node scripts/regia/regole_cli.mjs commit) || { echo "pre-commit: regole.json non leggibile" >&2; exit 1; }
VIETATI=$(printf '%s\n' "$PIANO" | sed -n 's/^VIETATO //p')
GUARDIE=$(printf '%s\n' "$PIANO" | sed -n 's/^GUARDIA //p' | tr '\n' ' ')

if [ -n "$VIETATI" ]; then
  echo "pre-commit: file che non si committano (regole.json › commit):" >&2
  printf '  %s\n' $VIETATI >&2
  echo "  toglierli con: git restore --staged <file>" >&2
  exit 1
fi
if [ "$ELENCO" = 1 ]; then echo "guardie: ${GUARDIE:-nessuna}"; exit 0; fi
[ -z "$GUARDIE" ] && exit 0

# shellcheck disable=SC2086
if ! node scripts/qa/guardie.mjs $GUARDIE >&2; then
  echo "pre-commit: guardia rossa, commit rifiutato. Correggere, non saltare l'hook." >&2
  exit 1
fi
exit 0
