# Garzone — project rules

A home assistant robot, not a humanoid, with local AI models. Plan: [docs/PLAN.md](docs/PLAN.md). The repository is **public**.

## Language

- English for everything published: documents, code comments, commit messages, GitHub texts.
- Existing identifiers in the rule scripts are Italian (`regia`, `regole`, `guardie`…) and stay as they are until a dedicated rename; new code uses English names.
- Conversation with the user and the local Redmine are in Italian.

## Red lines

Enforced by the tool hook (`scripts/regia/regole.json`); here is the why.

- **Real robot**: anything that moves it or writes its firmware starts only from the orchestrating session with the user's OK. A command aimed at the real robot carries `ROBOT=reale` in plain sight.
- **Safety**: `firmware/sicurezza/` and `config/limiti/` (stop, forces, speeds) change only with confirmation. The language model never drives the motors: it calls skills, a deterministic validator decides.
- **No cloud at runtime**: images, audio and maps of the home do not leave the LAN. If the local model does not answer, the robot drops to a reduced mode; it does not fall back to an external service.
- **Public repository**: never secrets, home data (`privato/`, `tmp/`), model weights. `git add` only with explicit files. Pushes and GitHub operations with the user's OK.
- **Hooks**: never skipped. A red guard means fix it.

## How we work

- Before handing off work: `node scripts/regia/instrada.mjs <file…>` says who does it. Details in [docs/ROUTING.md](docs/ROUTING.md).
- Whoever writes does not verify. Without a contract test the work goes to the large model, or the test is written first.
- New rule: first the case in `test/unit/regiaRegole.test.mjs`, then `regole.json`. Mechanisms in [docs/GOVERNANCE.md](docs/GOVERNANCE.md).
- Simulation first: what can be tried in Gazebo is not tried on the robot.

## Commands

```bash
npm test             # rule tests
npm run guardie      # secrets, links, rules on the whole tree
docker compose -f docker/redmine/docker-compose.yml up -d   # local Redmine: http://localhost:3080
```

## Project management

**Local** Redmine (`http://localhost:3080`, project `garzone`), MCP server `redmine-garzone`. The MCP server `redmine` without a suffix is another instance, unrelated to this project: do not use it here.

Redmine reads this git repository (read-only mount, `docker/redmine/link_git.rb`). A commit message that contains `refs #12` is linked to issue 12; `fixes #12` also closes it. The numbers are Redmine issue numbers, not GitHub ones.
