// Regole meccaniche di regia (scripts/regia/regole.json): tabella di casi per ogni regola.
// Lancio: node --test test/unit/regiaRegole.test.mjs
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as m from '../../scripts/regia/regole.mjs';

const regole = m.caricaRegole();

describe('regia: regole.json coerente', () => {
  it('verificaRegole non trova errori', () => {
    assert.deepEqual(m.verificaRegole(regole), []);
  });
});

describe('regia: valutaComando (sessione di regia)', () => {
  const casi = [
    // comando, esito atteso, id atteso
    ['git status --short', 'consenti', null],
    ['git add scripts/regia/regole.json test/unit/regiaRegole.test.mjs', 'consenti', null],
    ['git commit -m "fix(regia): titolo" -m "corpo"', 'consenti', null],
    ['git commit --amend -m "x"', 'consenti', null],
    ['git push', 'chiedi', 'push'],
    ['git push origin main', 'chiedi', 'push'],
    ['git -C /e/sviluppo/airobot push origin main', 'chiedi', 'push'],
    ['git push --force origin main', 'nega', 'push-forzato'],
    ['git push origin main -f', 'nega', 'push-forzato'],
    ['git push --force-with-lease', 'nega', 'push-forzato'],
    ['git commit -am "tutto"', 'nega', 'commit-tutto'],
    ['git commit -a -m "tutto"', 'nega', 'commit-tutto'],
    ['git add -A', 'nega', 'commit-tutto'],
    ['git add .', 'nega', 'commit-tutto'],
    ['git add --all && git commit -m x', 'nega', 'commit-tutto'],
    ['git add ./docs/PIANO.md', 'consenti', null],
    ['git commit --no-verify -m "x"', 'nega', 'salta-hook'],
    ['git reset --hard HEAD~1', 'chiedi', 'reset-distruttivo'],
    ['git clean -fd', 'chiedi', 'reset-distruttivo'],
    ['git checkout -- ros/src/x.py', 'chiedi', 'reset-distruttivo'],
    ['git restore docs/PIANO.md', 'chiedi', 'reset-distruttivo'],
    ['git restore --staged docs/PIANO.md', 'consenti', null],
    ['gh repo create garzone --public', 'chiedi', 'github-repo'],
    ['gh repo edit --visibility public', 'chiedi', 'github-repo'],
    ['gh repo view', 'consenti', null],
    ['gh auth status', 'consenti', null],
    ['pio run -e esp32 -t upload', 'chiedi', 'flash-robot'],
    ['pio run -e esp32', 'consenti', null],
    ['idf.py -p COM4 flash', 'chiedi', 'flash-robot'],
    ['idf.py build', 'consenti', null],
    ['arduino-cli upload -p COM4 firmware/base', 'chiedi', 'flash-robot'],
    ['esptool.py --port COM4 write_flash 0x0 fw.bin', 'chiedi', 'flash-robot'],
    ['ROBOT=reale ros2 launch garzone bringup.launch.py', 'chiedi', 'moto-reale'],
    ['ROBOT=sim ros2 launch garzone bringup.launch.py', 'consenti', null],
    ['ros2 topic list', 'consenti', null],
    ['docker compose -f docker/redmine/docker-compose.yml up -d', 'consenti', null],
    ['docker compose -f docker/redmine/docker-compose.yml down', 'consenti', null],
    ['docker compose -f docker/redmine/docker-compose.yml down -v', 'chiedi', 'volumi-docker'],
    ['docker compose down --volumes', 'chiedi', 'volumi-docker'],
    ['docker volume rm redmine_pgdata', 'chiedi', 'volumi-docker'],
    ['docker volume ls', 'consenti', null],
    ['node --test test/unit/regiaRegole.test.mjs', 'consenti', null],
  ];
  for (const [comando, esito, id] of casi) {
    it(`${esito}: ${comando}`, () => {
      const v = m.valutaComando(regole, comando);
      assert.equal(v.esito, esito);
      assert.equal(v.id, id);
      if (esito !== 'consenti') assert.ok(v.motivo);
    });
  }
});

describe('regia: valutaComando (lane)', () => {
  const casi = [
    ['git diff --stat', 'consenti'],
    ['git log --oneline -5', 'consenti'],
    ['git status', 'consenti'],
    ['git add cad/pinza.py', 'nega'],
    ['git commit -m "x"', 'nega'],
    ['git push origin main', 'nega'],
    ['git stash', 'nega'],
    ['grep -rn "TODO" .', 'nega'],
    ['grep -rn "TODO" ros/src', 'consenti'],
    ['pio run -t upload', 'nega'],
    ['ROBOT=reale python scripts/robot/muovi.py', 'nega'],
    ['docker compose up -d', 'nega'],
    ['docker ps', 'consenti'],
    ['gh issue create -t x', 'nega'],
    ['node --test test/unit/a.test.mjs', 'consenti'],
    ['python -m pytest test/cad/test_pinza.py', 'consenti'],
  ];
  for (const [comando, esito] of casi) {
    it(`${esito}: ${comando}`, () => {
      assert.equal(m.valutaComando(regole, comando, { lane: true }).esito, esito);
    });
  }
});

describe('regia: valutaFile', () => {
  const casi = [
    // percorso, esito in sessione, esito in lane
    ['ros/src/garzone_nav/nav.py', 'consenti', 'consenti'],
    ['firmware/sicurezza/arresto.cpp', 'chiedi', 'chiedi'],
    ['config/limiti/braccio.yaml', 'chiedi', 'chiedi'],
    ['config/skill.json', 'consenti', 'consenti'],
    ['docker/redmine/.env', 'chiedi', 'chiedi'],
    ['.env', 'chiedi', 'chiedi'],
    ['.env.local', 'chiedi', 'chiedi'],
    ['docker/redmine/.env.example', 'consenti', 'consenti'],
    ['scripts/regia/regole.json', 'consenti', 'nega'],
    ['.githooks/pre-commit', 'consenti', 'nega'],
    ['.claude/settings.json', 'consenti', 'nega'],
    ['CLAUDE.md', 'consenti', 'nega'],
    ['docs/ROUTING.md', 'consenti', 'nega'],
    ['LICENSE', 'consenti', 'nega'],
    ['LICENSES/CC-BY-4.0.txt', 'consenti', 'nega'],
    ['docs/PIANO.md', 'consenti', 'consenti'],
  ];
  for (const [percorso, sessione, lane] of casi) {
    it(`${percorso}: sessione ${sessione}, lane ${lane}`, () => {
      assert.equal(m.valutaFile(regole, percorso).esito, sessione);
      assert.equal(m.valutaFile(regole, percorso, { lane: true }).esito, lane);
    });
  }
});

describe('regia: instrada', () => {
  const casi = [
    // fatti, id atteso, chi, modello
    [{ percorsi: ['firmware/sicurezza/arresto.cpp'], haTest: true }, 'linea-rossa', 'sessione', null],
    [{ percorsi: ['config/limiti/braccio.yaml'] }, 'linea-rossa', 'sessione', null],
    [{ percorsi: ['cad/pinza.py'], haTest: true, azione: 'moto-reale' }, 'linea-rossa', 'sessione', null],
    [{ percorsi: [], azione: 'flash-robot' }, 'linea-rossa', 'sessione', null],
    [{ percorsi: [], azione: 'pubblica' }, 'linea-rossa', 'sessione', null],
    [{ percorsi: ['scripts/regia/regole.mjs'], haTest: true }, 'governo', 'sessione', null],
    [{ percorsi: ['CLAUDE.md'] }, 'governo', 'sessione', null],
    [{ percorsi: ['firmware/base/motori.cpp'], haTest: true }, 'nucleo', 'lane', 'opus'],
    [{ percorsi: ['ros/src/garzone_control/src/hw.cpp'] }, 'nucleo', 'lane', 'opus'],
    [{ percorsi: ['cervello/validatore/valida.py'], haTest: true }, 'nucleo', 'lane', 'opus'],
    [{ percorsi: ['config/skill.json'] }, 'nucleo', 'lane', 'opus'],
    [{ percorsi: ['cad/pinza.py'], haTest: true }, 'con-contratto', 'lane', 'haiku'],
    [{ percorsi: ['cad/pinza.py'], haTest: false }, 'senza-contratto', 'lane', 'opus'],
    [{ percorsi: ['ros/src/garzone_nav/nav.py'], haTest: true }, 'con-contratto', 'lane', 'haiku'],
    [{ percorsi: ['ros/src/garzone_nav/nav.py', 'firmware/sicurezza/x.cpp'], haTest: true }, 'linea-rossa', 'sessione', null],
    [{ percorsi: ['docs/PIANO.md'] }, 'senza-contratto', 'lane', 'opus'],
  ];
  for (const [fatti, id, chi, modello] of casi) {
    it(`${JSON.stringify(fatti)} → ${id}`, () => {
      const r = m.instrada(regole, fatti);
      assert.equal(r.id, id);
      assert.equal(r.chi, chi);
      assert.equal(r.modello, modello);
    });
  }
});

describe('regia: pianoCommit', () => {
  it('file vietati per prefisso', () => {
    assert.deepEqual(m.pianoCommit(regole, ['tmp/x.log', 'privato/mappa.pgm', 'docs/PIANO.md']).vietati, ['tmp/x.log', 'privato/mappa.pgm']);
  });
  it('segreti sempre, links sui .md, regia sui file di regia', () => {
    assert.deepEqual(m.pianoCommit(regole, ['cad/pinza.py']).guardie, ['segreti']);
    assert.deepEqual(m.pianoCommit(regole, ['docs/PIANO.md']).guardie, ['segreti', 'links']);
    assert.deepEqual(m.pianoCommit(regole, ['scripts/regia/regole.json']).guardie, ['segreti', 'regia']);
    assert.deepEqual(m.pianoCommit(regole, ['test/unit/regiaRegole.test.mjs', 'README.md']).guardie, ['segreti', 'links', 'regia']);
  });
});

describe('regia: normalizzaPercorso', () => {
  it('rende relativo alla radice e usa le barre in avanti', () => {
    assert.equal(m.normalizzaPercorso('E:\\sviluppo\\airobot\\cad\\pinza.py', 'E:\\sviluppo\\airobot'), 'cad/pinza.py');
    assert.equal(m.normalizzaPercorso('./docs/PIANO.md'), 'docs/PIANO.md');
  });
});
