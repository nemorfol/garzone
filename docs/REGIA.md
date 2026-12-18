# Regia — regole fatte rispettare da script

Portata dal progetto knex (meccanismi del 2026-11-14) e adattata. Fonte **unica** delle regole: `scripts/regia/regole.json`.

## Mappa

| Meccanismo | File | Quando scatta | Cosa fa |
|---|---|---|---|
| Pre-commit | `.githooks/pre-commit` → `scripts/regia/pre_commit.sh` | a ogni `git commit` | rifiuta i percorsi vietati; lancia solo le guardie dei file in stage |
| Titolo | `.githooks/commit-msg` | a ogni `git commit` | rifiuta il titolo oltre `commit.titolo_max` |
| Hook di strumento | `scripts/regia/hook_strumento.mjs` (in `.claude/settings.json`) | prima di Bash, PowerShell, Edit, Write | nega o chiede conferma secondo `comandi`, `file_protetti`, `lane` |
| Instradamento | `scripts/regia/instrada.mjs` | prima di affidare un lavoro | dice chi esegue, dai file toccati ([ROUTING.md](ROUTING.md)) |
| Guardie | `scripts/qa/guardie.mjs` | dal pre-commit o a mano | `segreti`, `links`, `regia` |

## Installazione

Una volta per clone: `git config core.hooksPath .githooks`. Prova a secco: `bash scripts/regia/pre_commit.sh --elenco`.

## Regole dei comandi

| Esito | Regole |
|---|---|
| nega | push forzato; `git commit -a`, `git add -A`, `git add .`; `--no-verify` |
| chiede | `git push`; `gh repo create/edit/delete`, `gh release`; `git reset --hard`, `clean -f`, `checkout --`, `restore` senza `--staged`; scrittura del firmware (`pio … upload`, `idf.py flash`, `arduino-cli upload`, `esptool write_flash`); ogni comando con `ROBOT=reale`; cancellazione di volumi Docker |
| consente | tutto il resto |

- Una **lane** (sottoagente) in più non può: toccare git salvo lettura, scrivere firmware, usare `ROBOT=reale`, avviare o fermare servizi Docker, scrivere su GitHub, fare `grep -r … .`, modificare i file di governo.
- Il controllo è sul **testo** del comando: scatta anche se la frase vietata compare dentro una stringa.
- Ogni decisione diversa da «consenti» finisce in `tmp/regia/decisioni.jsonl`. Un errore dell'hook non blocca il lavoro (`tmp/regia/hook_errori.log`): la seconda barriera sono le guardie di commit.

## File protetti

| Percorsi | Esito |
|---|---|
| `firmware/sicurezza/`, `config/limiti/` | chiede |
| `.env` (non `.env.example`) | chiede |
| `regole.json`, `.githooks/`, `.claude/settings.json`, `CLAUDE.md`, `docs/ROUTING.md`, licenze | solo la sessione di regia |

## Guardie

- **segreti** (su ogni commit): chiavi private, token, pesi di modelli, file oltre 5 MB, file `.env`. Per un falso positivo: commento `guardia-segreti: ignora` sulla riga.
- **links**: i collegamenti relativi dei `.md` puntano a file esistenti.
- **regia**: `regole.json` coerente e `test/unit/regia*.test.mjs` verdi.

## Cambiare una regola

Prima il caso in `test/unit/regiaRegole.test.mjs`, poi `regole.json`, poi `npm test`.

## Non ancora portato da knex

Registro delle lane e worktree per lane (`registro_lane.mjs`, `lane_worktree.sh`): servono con più lane in parallelo; oggi il tetto è una. La regola `ROBOT=reale` è una convenzione da consolidare quando esisterà il robot (fase F2).
