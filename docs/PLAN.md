# Garzone — execution plan

Version 0.2 — 2026-12-18. Robot form confirmed; budget and onboard computer verified in [BOM.md](BOM.md). The decisions still open are in §10.

## 1. Goal

A home assistance robot, **not humanoid**, driven by **local** AI models (no cloud at runtime), useful for:

- light household chores (picking up, carrying, tidying objects);
- support for elderly people (reminders, fetching objects, fall monitoring, calling for help);
- carrying and lifting loads.

## 2. Robot form (proposal)

**Wheeled mobile base + vertical lift column + one light arm with a gripper.** Among existing home robots, this form gives the best usefulness/complexity ratio: it is stable, reaches from the floor to a tabletop, and costs a fraction of a humanoid.

On the "lifting weights" requirement we need to distinguish cases, because it changes the whole mechanical design:

| Capability | How | Feasible with 3D printing? |
|---|---|---|
| Light objects (glass, remote control, medicines): a few hundred grams with the V0 arm, ~1 kg with the final arm | servo arm | yes |
| Loads of 10–30 kg (groceries, basket, water crate) | **load-bearing platform on the base** + optional lifting table with a linear actuator; not the arm | aluminium structure, only joints and covers printed |
| Lifting or supporting **people** | out of scope | no: it is a medical device, a risk that cannot be managed in a project like this |

## 3. The three workstreams

In the original message two workstreams were listed (software; 3D model and construction). The third one that is really needed, and that I propose to make explicit, is **electronics and actuation**, with safety as a cross-cutting constraint.

### 3.1 Software

Layered architecture: the lower you go, the less AI and the more guarantees.

| Layer | What it does | Where it runs | Candidate technology |
|---|---|---|---|
| L0 Reflexes | emergency stop, current/speed limits, bumpers, watchdog | microcontroller, **independent of everything else** | C/C++ firmware (ESP32 or STM32), micro-ROS |
| L1 Classical control | odometry, SLAM, navigation, arm kinematics | onboard computer | ROS 2 (LTS), ros2_control, Nav2, MoveIt 2 |
| L2 Perception | objects, people, voice | onboard | open-vocabulary detector, Whisper (STT), Piper (TTS), wake word |
| L3 Planning | understands the request, breaks it into skills | **workstation on the LAN** (2× RTX 5060 Ti 16 GB, already running llama-server) | local LLM/VLM via OpenAI-compatible API, tool calling over a **closed** set of skills |
| L4 Learned manipulation | grasps and gestures that are hard to program | workstation → onboard | imitation policies (LeRobot: small ACT / VLA) trained on teleoperation |

- **Simulation first**: URDF + Gazebo; all L1–L3 software is developed and tested in simulation before the hardware exists.
- ROS 2 on Windows: in Docker/WSL2 on the workstation; native Ubuntu on the onboard computer. Distro: Lyrical (current LTS) if Nav2, slam_toolbox and MoveIt turn out to be packaged, otherwise Jazzy.
- **No closed reactive loop over Wi-Fi**: reflexes, control and navigation stay onboard; the workstation gets planning and heavy models.
- The language model **never commands the motors**: it emits skill calls (`vai_a` (go to), `prendi` (pick up), `porta_a` (bring to), `chiama_aiuto` (call for help)…); a deterministic validator accepts or rejects them.

### 3.2 3D model and construction

- **CAD as code** (CadQuery or build123d, Python) inside the repo: versionable, editable by agents, verifiable with tests (print volume, masses, interferences). From there STEP, STL and the **URDF** used by the simulation are generated: a single source for mechanics and software.
- Load-bearing structure in **aluminium extrusions** (2020/3030); 3D-printed joints, sensor mounts, gripper, covers.
- FDM printing: PETG for most parts, ASA or PA-CF for loaded parts; TPU for the gripper fingertips. There is no printer: buying one (Bambu Lab P2S class, ~460 €) is preferable to using services, because of the many iterations. The 256 mm volume becomes a design constraint.
- To avoid starting from scratch: use an already proven open project as the "V0" arm (e.g. LeRobot's SO-101, Feetech servos) to get the software running; the project's own arm is designed later, once it is known what is needed.

### 3.3 Electronics and actuation

- Onboard computer: **x86 Intel N150 mini-PC with 16 GB**, all heavy AI on the workstation. The Jetson Orin Nano Super (522 € after the 2026 price increases, 8 GB, stuck at ROS 2 Jazzy) remains an optional co-processor, to be bought only if Wi-Fi measurements justify it; bay and power supply are planned for from the start.
- Sensors: 2D lidar for SLAM, depth camera, IMU, wheel encoders, bumpers, current sensors.
- Drive: differential with two hub motors + caster wheels (simple) — or omnidirectional if spaces are tight.
- Power: battery with BMS, fuses, **emergency stop button that cuts motor power in hardware**.

## 4. Routing: the knex strategy, ported here

What gets copied from knex is the strategy **in force today**, not the historical one: since 14/11 `routing.pl` and the classifier are switched off, and decisions are made by a facts table (`scripts/regia/regole.json` + `instrada.mjs`), with the red lines enforced by hooks. This is the good part and it is ported almost unchanged. It applies at two distinct levels.

### 4.1 Development (who writes the code)

Same principles: **the table decides, not a model; the red lines are enforced by a mechanism; whoever writes does not verify; without a contract test the work goes to the big model; LOCAL transforms, it does not decide.**

What is copied and adapted:

| From knex | In airobot |
|---|---|
| `scripts/regia/regole.json`, `regole.mjs`, `instrada.mjs`, `regole_cli.mjs` | identical mechanics, rules rewritten (below) |
| `hook_strumento.mjs` + registration in `.claude/settings.json` | identical |
| `.githooks/` + `pre_commit.sh` (guards only on staged files) | identical, new guards |
| `registro_lane.mjs`, `lane_worktree.sh`, `chiudi_lane.sh` | later, when parallel lanes are needed |
| `docs/claude/ROUTING.md` (tiers, matrix, red lines, token economy) | rewritten short for this project |

Not copied: `routing.pl`/`preclass.mjs`/bench (switched off in knex too; `swipl` is not even installed here), DB/customer/Cypress/Vite rules, pi extensions until pi is needed here.

Proposed routing table (the first matching rule wins):

| Rule | Paths / action | Who |
|---|---|---|
| `linea-rossa` (red line) | `firmware/sicurezza/`, `config/limiti/` (forces, speeds, zones); actions `flash-robot`, `moto-reale` | session + user OK, never a lane |
| `governo` (governance) | `scripts/regia/`, `.githooks/`, `.claude/`, `CLAUDE.md`, `docs/ROUTING.md` | session |
| `nucleo` (core) | `firmware/`, `ros/src/*_control/`, skill validator | Opus (design by Fable) |
| `meccanica` (mechanics) | `cad/` | with a geometric test → low tier; without → Opus |
| `con-contratto` (with contract) | any file with its test | Haiku / LOCAL |
| `senza-contratto` (without contract) | everything else | Opus, or write the test first |

The equivalent of R8 (irreversible) here is: **anything that moves the real robot or changes a safety limit**.

### 4.2 Runtime (who decides what the robot does)

The same idea, applied to behaviour:

- **Skill table** (`config/skill.json`): for each skill a risk class, preconditions, limits and who may invoke it. The table decides, not the model.
- **Tiers**: reflexes (MCU) → classical control → small onboard models → LLM/VLM on the workstation. The lowest tier that is sufficient is always used.
- **Red lines in the mechanism**: force, speed and stopping live in L0 and in the validator; no prompt can override them.
- **Independent verification**: the outcome of a skill is confirmed by a sensor, not by the report of the model that requested it.
- **Escalation**: two failures → stop and ask a human (voice or teleoperation), never insist.
- **Privacy**: home images and audio never leave the LAN. Workstation off → reduced mode (fixed commands and navigation), no fallback to the cloud.

## 5. Repository structure (proposal)

```
airobot/
  CLAUDE.md            project rules (short)
  docs/                PLAN.md, ROUTING.md, requirements, risk analysis
  scripts/regia/       regole.json + mechanisms ported from knex
  cad/                 parametric models, STEP/STL/URDF export
  firmware/            MCU (sicurezza/ kept separate)
  ros/                 ROS 2 workspace (description, control, navigation, skills)
  cervello/            LLM planner, validator, voice
  sim/                 Gazebo worlds and scenarios
  config/              skill.json, limiti/
  docker/              ROS 2, Redmine
  test/
```

(`sicurezza/` = safety, `limiti/` = limits, `cervello/` = brain.)

## 6. Phases

Indicative durations for one part-time person; to be recalibrated after phase 1.

| Phase | Content | Verifiable output | Duration |
|---|---|---|---|
| **F0 Foundations** (in progress) | git repo + GitHub with licenses, `CLAUDE.md`, orchestration ported from knex, Redmine, requirements and use cases, risk analysis | hooks active with tests; public repo; Redmine project populated | 1–2 wk |
| **F1 Simulation** | URDF of the chosen form, Gazebo, Nav2, MoveIt, skill API, LLM planner over simulated skills | "bring object X to the kitchen" executed in simulation | 4–6 wk |
| **F2 Mobile base** | chassis, drive, battery, emergency stop button, lidar, SLAM, teleoperation | maps the house and goes to a point, emergency stop tested | 4–6 wk |
| **F3 Column + arm** | lift, V0 arm, gripper, wrist camera | picks up a known object from a table | 6–8 wk |
| **F4 Brain** | voice, VLM, memory of places and objects, validator | voice request → completed task | 4–6 wk |
| **F5 Learned manipulation** | teleoperation, data collection, imitation policies | grasps on unprogrammed objects | 6+ wk |
| **F6 Use cases** | elderly care (reminders, fall, help), household | test scenarios repeated at home | ongoing |
| **F7 Loads** | load-bearing platform, lifting table | carries 20 kg safely | 4–6 wk |

F1 does not depend on purchases: it can start right away.

### Budget

Verified in [BOM.md](BOM.md): the first estimate (1,500–2,500 €) was optimistic. Typical scenario: **~2,230 € of materials, ~3,200–3,300 € all-inclusive** (printer, tools, shipping, spares), plus the onboard computer. Spartan minimum ~1,400–1,500 €. About half of the prices are estimates: it is an order of magnitude, not a quote.

## 7. Safety

- Reference: ISO 13482 (personal care robots), as a design guide and not as a certification.
- Speeds and forces limited by construction (motors sized to the minimum useful), not only in software.
- Rounded edges, no accessible crush points, low centre of gravity against tipping.
- With fragile people: no intentional physical contact in V1.
- Every test on the real robot: emergency stop button within reach, first lifted off the ground, then at reduced speed.

## 8. Redmine

Running at `http://localhost:3080` (startup and secrets in `docker/redmine/`). Worth it: a project with mechanics, electronics, purchasing and software has dependencies and deadlines that get lost in a text file; Gantt and versions are useful.

- **Local instance in Docker** (Redmine + PostgreSQL, persistent volumes, periodic dump backup): keeps the project separate from any other Redmine instance.
- The `redmine` MCP server on this machine points to a different instance: for the local one there is the `redmine-garzone` entry, valid only in this project.
- Setup: project `garzone`; versions = phases F0–F7; categories Software, Meccanica (Mechanics), Elettronica (Electronics), Sicurezza (Safety), Acquisti (Purchasing); additional tracker "Acquisto" (Purchase: supplier, cost, status) for the bill of materials.

## 9. GitHub and licenses

Public repository on GitHub, with the most permissive licenses for each type of content (a software license does not cover mechanics and documents well):

| Content | Proposed license | Why |
|---|---|---|
| Code (`ros/`, `firmware/`, `cervello/`, `scripts/`, CAD as code) | **Apache-2.0** | permissive like MIT, plus it explicitly grants patents; it is the standard of the ROS 2 ecosystem |
| Hardware (STEP/STL, schematics, bill of materials) | **CERN-OHL-P v2** | the permissive variant of the open hardware licenses |
| Documentation and images | **CC BY 4.0** | free reuse with attribution only |

- An even shorter alternative for the code: MIT. I advise against public domain (Unlicense/CC0): in Italy the waiver of rights is legally uncertain and it does not provide the liability disclaimer clause, which matters for a robot that moves around the home.
- AI model weights do **not** go into the repo: they stay under their own license, the repo only indicates how to download them. The same applies to third-party projects used as a basis (e.g. the V0 arm): they are cited, with their own license.
- Public repo = no secrets and no home data: `.gitignore` from the start (maps, recordings, keys, `.env`), and the orchestration rule on push stays "done by the user or with their OK".
- A safety notice in the README: experimental project, no warranty, not a medical device.

## 10. Decisions

Made:

- Form: mobile base + column + arm (§2).
- Name: **Garzone** (repository `garzone`).
- Onboard computer: N150 16 GB mini-PC (§3.3).
- 3D printing: purchase of a printer (§3.2).
- Redmine: separate local instance (§8).
- GitHub: public repository `nemorfol/garzone`; commits use a GitHub noreply address.
- Language: English for everything published.

Open:

1. Spending cap: minimum, typical or comfortable scenario ([BOM.md](BOM.md) §1).
2. Arm payload: are a few hundred grams enough for V1, or is 1 kg needed from the start?
