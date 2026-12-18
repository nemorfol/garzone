<p align="center">
  <img src="docs/assets/garzone-banner.svg" alt="Garzone — an open-source home assistant robot: mobile base, lift column and a light arm" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="Code: Apache-2.0" src="https://img.shields.io/badge/code-Apache--2.0-blue.svg"></a>
  <a href="LICENSES/CERN-OHL-P-2.0.txt"><img alt="Hardware: CERN-OHL-P v2" src="https://img.shields.io/badge/hardware-CERN--OHL--P%20v2-blue.svg"></a>
  <a href="LICENSES/CC-BY-4.0.txt"><img alt="Docs: CC BY 4.0" src="https://img.shields.io/badge/docs-CC%20BY%204.0-blue.svg"></a>
  <img alt="Status: phase F0, planning" src="https://img.shields.io/badge/status-F0%20%C2%B7%20planning-orange.svg">
</p>

# Garzone

An open-source home assistant robot that is **not a humanoid**, driven by AI models that run **locally**: no cloud at runtime, and images and audio from the home never leave the home network.

*Garzone* is Italian for a shop boy or helper: the one who fetches, carries and lends a hand.

> **Status: phase F0 (foundations).** There is no robot hardware and no robot code yet. This repository currently holds the plan, a verified bill of materials, and the project's working rules. The picture above is a concept illustration.

## What it is meant to do

| Goal | How | 
|---|---|
| Light chores: fetch and carry small objects, tidy up | a light arm with a gripper on a lift column |
| Support for elderly people: reminders, bringing things, calling for help | voice, a camera, and a map of the home |
| Carrying loads of 10–30 kg | on a load platform on the base, not with the arm |

Out of scope: lifting or moving people. That needs certified medical equipment.

## Shape

A wheeled differential-drive base, a vertical lift column, and one light arm with a gripper. This shape reaches from the floor to a shelf, is stable, and is far cheaper and safer than legs and two arms.

## Architecture

```mermaid
flowchart TB
    subgraph WS["Workstation on the home LAN"]
        L3["L3 · Planning<br/>local LLM / VLM — may only call skills"]
        L4["L4 · Learned manipulation<br/>imitation policies"]
    end
    subgraph OB["On-board computer"]
        V["Deterministic validator<br/>accepts or rejects every skill call"]
        L2["L2 · Perception<br/>objects, people, voice"]
        L1["L1 · Control<br/>SLAM, navigation, kinematics (ROS 2)"]
    end
    subgraph MCU["Microcontroller"]
        L0["L0 · Reflexes<br/>emergency stop, limits, watchdog — no AI"]
    end
    L3 --> V
    L4 --> V
    V --> L1
    L2 --> L1
    L1 --> L0
    L0 --> M["Motors"]
```

Three rules hold the design together:

- **The language model never drives the motors.** It calls skills from a closed set; a deterministic validator decides whether each call runs.
- **No cloud at runtime.** If the local model does not answer, the robot drops to a reduced mode. It does not fall back to an external service.
- **Nothing reactive goes over Wi-Fi.** Reflexes, control and navigation stay on board, so the robot stays safe when the network or the workstation is gone.

More in [docs/ROUTING.md](docs/ROUTING.md).

## Roadmap

| Phase | Content | Done when |
|---|---|---|
| **F0 Foundations** (in progress) | repository, licences, working rules, project tracker, requirements, risk analysis | hooks active with tests; public repository |
| **F1 Simulation** | URDF, Gazebo, Nav2, MoveIt, skill API, LLM planner on simulated skills | "bring object X to the kitchen" runs in simulation |
| **F2 Mobile base** | frame, drive, battery, emergency stop, lidar, SLAM, teleoperation | maps the home and drives to a point; emergency stop tested |
| **F3 Lift column and arm** | lift, first arm, gripper, wrist camera | picks a known object from a table |
| **F4 Brain** | voice, VLM, memory of places and objects, validator | spoken request → completed task |
| **F5 Learned manipulation** | teleoperation, data collection, imitation policies | grasps objects it was not programmed for |
| **F6 Use cases** | elderly support, household tasks | test scenarios repeated at home |
| **F7 Loads** | load platform, lift table | carries 20 kg safely |

Full plan: [docs/PLAN.md](docs/PLAN.md).

## What it will cost

Prices checked in December 2026 with EU retailers; about half are estimates, so read this as an order of magnitude, not a quote.

| Scenario | Robot materials | Everything included |
|---|---|---|
| Minimum | ~€770 | ~€1,400–1,500 |
| Typical | ~€2,230 | ~€3,200–3,300 |
| Comfortable | ~€3,580 | ~€5,000–5,300 |

"Everything included" adds a 3D printer, tools, shipping and spares. The on-board computer is extra. Sources and line items: [docs/BOM.md](docs/BOM.md).

## Safety notice

This is an experimental project, provided with no warranty of any kind. It is not a medical device and is not certified for use with vulnerable people. A robot moving around a home can cause damage and injury: whoever builds one is responsible for it.

## Repository layout

| Folder | Content |
|---|---|
| `docs/` | plan, bill of materials, routing, governance |
| `scripts/regia/` | the project rules and the scripts that enforce them |
| `scripts/qa/` | automatic guards (secrets, links, rules) |
| `docker/redmine/` | local Redmine used to track the project |
| `cad/`, `firmware/`, `ros/`, `cervello/`, `sim/`, `config/` | planned; they fill up from phase F1 |

Documentation is in English. Identifiers inside the scripts are still in Italian (`regia` = orchestration, `regole` = rules, `guardie` = guards, `cervello` = brain).

## Getting started

Today there is only the rule tooling to run. It needs Node.js 22 or later and has no dependencies.

```bash
git config core.hooksPath .githooks   # once per clone: turns on the commit guards
npm test                              # tests for the project rules
npm run guardie                       # all guards on the tracked tree
```

## Documents

- [Plan](docs/PLAN.md): robot shape, work streams, phases, open decisions.
- [Bill of materials](docs/BOM.md): parts, verified prices, on-board computer, 3D printing.
- [Routing](docs/ROUTING.md): who does each piece of work, during development and at runtime.
- [Governance](docs/GOVERNANCE.md): the rules enforced by scripts (hooks, guards, routing).
- [Licensing](LICENSING.md).

## Related projects

Garzone builds on ideas and parts from [LeRobot](https://github.com/huggingface/lerobot) and the [SO-101 arm](https://github.com/TheRobotStudio/SO-ARM100), and looks at [XLeRobot](https://github.com/Vector-Wangel/XLeRobot) and Hello Robot's Stretch as references for the base-plus-arm shape.

## Licence

Code under Apache-2.0, hardware under CERN-OHL-P v2, documentation under CC BY 4.0. Details in [LICENSING.md](LICENSING.md).
