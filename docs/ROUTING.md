# Routing — who does each piece of work

One principle, applied on two levels: **a table of facts decides, not a model; red lines are enforced by a mechanism; whoever does the work does not verify it.**

Identifiers in the scripts are in Italian: `regia` = orchestration, `regole` = rules, `instrada` = route, `linea-rossa` = red line, `governo` = governance, `nucleo` = core, `con-contratto` / `senza-contratto` = with / without a contract test.

## 1. Development

### Who does the work

```bash
node scripts/regia/instrada.mjs cad/pinza.py                  # no test: Opus lane
node scripts/regia/instrada.mjs firmware/base/motori.cpp      # core: Opus lane
node scripts/regia/instrada.mjs --azione flash-robot          # red line: session
```

The first matching rule in `scripts/regia/regole.json › routing` wins:

| Rule | When | Who |
|---|---|---|
| linea-rossa | `firmware/sicurezza/`, `config/limiti/`; actions `flash-robot`, `moto-reale`, `push`, `pubblica` | orchestrating session + the user's OK |
| governo | `scripts/regia/`, `.githooks/`, `.claude/`, `CLAUDE.md`, this file, licences | orchestrating session |
| nucleo | `firmware/`, `ros/src/*_control/`, `cervello/validatore/`, `config/skill.json` | Opus lane (design by Fable) |
| con-contratto | every touched file has its own test | Haiku or LOCAL lane, one module per lane |
| senza-contratto | everything else | Opus lane, or write the test first |

**Contract** = under `test/` there is a `<name>*.test.(js|mjs|ts)` or `test_<name>*.py` for every touched file, or the caller passes `--test`.

A **lane** is a sub-agent working on one bounded task; the **orchestrating session** is the main session that talks to the user.

### Tiers

| Tier | Model | For what |
|---|---|---|
| LOCAL | local model on the workstation (llama-server) | transformations with a test downstream, surveys, drafts. It never decides |
| ECO | Haiku | mechanical work with a contract |
| STD | Sonnet | verifying a lane, ordinary sessions |
| HIGH | Opus | core, work without a contract, orchestration |
| MAX | Fable | architecture, audits, risk analysis |

### Rules

1. **Escalate**: two failed attempts, or the work touches more areas than expected → stop and go up one tier, or report to the user.
2. **Whoever writes does not verify**: a lane's patch is checked by a different model or by a test.
3. **The parent re-reads the artefacts**: pass or fail is read from the test output, not from the summary of whoever ran it.
4. **Never delegate to the same tier**: delegate downwards or not at all.
5. **One lane at a time** (`tetti.totale`), unless the user explicitly asks otherwise.
6. **Script first**: mechanical work done twice becomes a script in `scripts/`.

## 2. Runtime — what the robot does

To be built from phase F1; this is the design the code will have to respect.

| Level | Who decides | Where |
|---|---|---|
| L0 Reflexes | firmware: stop, limits, watchdog. No AI | microcontroller |
| L1 Control | classical algorithms: SLAM, navigation, kinematics | on-board computer |
| L2 Perception | small models: objects, people, voice | on board or workstation |
| L3 Planning | local LLM/VLM, skill calls only | workstation on the LAN |

- **Skill table** (`config/skill.json`): for each skill its risk class, preconditions and limits. A deterministic validator accepts or rejects every call the model makes.
- **The lowest tier that is enough**: a fixed command does not go through the language model.
- **Independent verification**: the outcome of a skill is confirmed by a sensor, not by the model's report.
- **Escalation**: two failures → stop and ask the human (voice or teleoperation).
- **Network or workstation missing**: the robot stays safe on its own (L0–L1 on board) and drops to a reduced mode. No fallback to the cloud.
- **No reactive loop closed over Wi-Fi**: whatever must react quickly runs on board.
