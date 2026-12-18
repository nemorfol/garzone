# Governance (regia) — rules enforced by scripts

Ported from the knex project (mechanisms of 2026-11-14) and adapted. **Single** source of the rules: `scripts/regia/regole.json`.

## Map

| Mechanism | File | When it triggers | What it does |
|---|---|---|---|
| Pre-commit | `.githooks/pre-commit` → `scripts/regia/pre_commit.sh` | on every `git commit` | rejects forbidden paths; runs only the guards for staged files |
| Title | `.githooks/commit-msg` | on every `git commit` | rejects a title longer than `commit.titolo_max` |
| Tool hook | `scripts/regia/hook_strumento.mjs` (in `.claude/settings.json`) | before Bash, PowerShell, Edit, Write | denies or asks for confirmation according to `comandi` (commands), `file_protetti` (protected files), `lane` |
| Routing | `scripts/regia/instrada.mjs` | before handing off a job | says who executes, based on the files touched ([ROUTING.md](ROUTING.md)) |
| Guards | `scripts/qa/guardie.mjs` | from pre-commit or by hand | `segreti` (secrets), `links`, `regia` |

## Installation

Once per clone: `git config core.hooksPath .githooks`. Dry run: `bash scripts/regia/pre_commit.sh --elenco`.

## Command rules

| Outcome | Rules |
|---|---|
| `nega` (deny) | forced push; `git commit -a`, `git add -A`, `git add .`; `--no-verify` |
| `chiede` (ask) | `git push`; `gh repo create/edit/delete`, `gh release`; `git reset --hard`, `clean -f`, `checkout --`, `restore` without `--staged`; writing firmware (`pio … upload`, `idf.py flash`, `arduino-cli upload`, `esptool write_flash`); any command with `ROBOT=reale` (real robot); deleting Docker volumes |
| `consente` (allow) | everything else |

- A **lane** (sub-agent work lane) additionally cannot: touch git except to read, write firmware, use `ROBOT=reale`, start or stop Docker services, write to GitHub, run `grep -r … .`, modify the governance files.
- The check is on the command **text**: it triggers even if the forbidden phrase appears inside a string.
- Every decision other than "consenti" ends up in `tmp/regia/decisioni.jsonl`. A hook error does not block the work (`tmp/regia/hook_errori.log`): the second barrier is the commit guards.

## Protected files

| Paths | Outcome |
|---|---|
| `firmware/sicurezza/`, `config/limiti/` | `chiede` |
| `.env` (not `.env.example`) | `chiede` |
| `regole.json`, `.githooks/`, `.claude/settings.json`, `CLAUDE.md`, `docs/ROUTING.md`, licenses | orchestrating session only (`solo_regia`) |

## Guards

- **segreti** (secrets; on every commit): private keys, tokens, model weights, files over 5 MB, `.env` files. For a false positive: comment `guardia-segreti: ignora` on the line.
- **links**: relative links in `.md` files point to existing files.
- **regia**: `regole.json` consistent and `test/unit/regia*.test.mjs` green.

## Changing a rule

First the case in `test/unit/regiaRegole.test.mjs`, then `regole.json`, then `npm test`.

## Not yet ported from knex

Lane registry and per-lane worktrees (`registro_lane.mjs`, `lane_worktree.sh`): needed with several parallel lanes; today the cap is one. The `ROBOT=reale` rule is a convention to be consolidated when the robot exists (phase F2).
