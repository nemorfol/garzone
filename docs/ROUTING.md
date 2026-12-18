# Routing — a chi si affida ogni lavoro

Un solo principio, applicato a due piani: **decide una tabella sui fatti, non un modello; le linee rosse le impone un meccanismo; chi esegue non si verifica da solo.**

## 1. Sviluppo

### Chi esegue

```bash
node scripts/regia/instrada.mjs cad/pinza.py                  # senza test: lane opus
node scripts/regia/instrada.mjs firmware/base/motori.cpp      # nucleo: lane opus
node scripts/regia/instrada.mjs --azione flash-robot          # linea rossa: sessione
```

Vince la prima regola di `scripts/regia/regole.json › routing` che corrisponde:

| Regola | Quando | Chi |
|---|---|---|
| linea-rossa | `firmware/sicurezza/`, `config/limiti/`; azioni `flash-robot`, `moto-reale`, `push`, `pubblica` | sessione di regia + OK dell'utente |
| governo | `scripts/regia/`, `.githooks/`, `.claude/`, `CLAUDE.md`, questo file, licenze | sessione di regia |
| nucleo | `firmware/`, `ros/src/*_control/`, `cervello/validatore/`, `config/skill.json` | lane Opus (disegno Fable) |
| con-contratto | ogni file toccato ha un suo test | lane Haiku o LOCAL, un modulo per lane |
| senza-contratto | il resto | lane Opus, oppure prima si scrive il test |

**Contratto** = sotto `test/` esiste `<nome>*.test.(js|mjs|ts)` o `test_<nome>*.py` per ogni file toccato, oppure chi chiama passa `--test`.

### Tier

| Tier | Modello | Per cosa |
|---|---|---|
| LOCAL | modello locale sulla workstation (llama-server) | trasformazioni con test a valle, ricognizioni, bozze. Non decide mai |
| ECO | Haiku | lavori meccanici con contratto |
| STD | Sonnet | verifica di una lane, sessione ordinaria |
| HIGH | Opus | nucleo, lavori senza contratto, regia |
| MAX | Fable | architettura, audit, analisi dei rischi |

### Regole

1. **Salire**: due tentativi falliti, o il lavoro tocca più aree del previsto → ci si ferma e si sale di un tier, o si riporta all'utente.
2. **Chi scrive non verifica**: la patch di una lane la prova un modello diverso o un test.
3. **Il padre rilegge gli artefatti**: verde o rosso si legge dall'uscita del test, non dal riassunto di chi l'ha lanciato.
4. **Mai delegare a pari tier**: si delega verso il basso o non si delega.
5. **Una lane alla volta** (`tetti.totale`), salvo richiesta esplicita dell'utente.
6. **Prima uno script**: un lavoro meccanico rifatto due volte diventa uno script in `scripts/`.

## 2. Runtime — cosa fa il robot

Da realizzare dalla fase F1; qui il disegno che il codice dovrà rispettare.

| Livello | Chi decide | Dove |
|---|---|---|
| L0 Riflessi | firmware: arresto, limiti, watchdog. Nessuna AI | microcontrollore |
| L1 Controllo | algoritmi classici: SLAM, navigazione, cinematica | computer di bordo |
| L2 Percezione | modelli piccoli: oggetti, persone, voce | bordo o workstation |
| L3 Pianificazione | LLM/VLM locale, solo chiamate a skill | workstation in LAN |

- **Tabella delle skill** (`config/skill.json`): per ogni skill la classe di rischio, le precondizioni, i limiti. Un validatore deterministico accetta o rifiuta ogni chiamata del modello.
- **Il tier più basso che basta**: un comando fisso non passa dal modello linguistico.
- **Verifica indipendente**: l'esito di una skill lo conferma un sensore, non il resoconto del modello.
- **Escalation**: due fallimenti → stop e richiesta all'umano (voce o teleoperazione).
- **Rete o workstation assenti**: il robot resta sicuro da solo (L0–L1 a bordo) e passa in modalità ridotta. Nessun ripiego sul cloud.
- **Nessun anello reattivo chiuso via Wi-Fi**: ciò che deve reagire in fretta gira a bordo.
