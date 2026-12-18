#!/usr/bin/env node
/**
 * Instradamento sui FATTI (regole.json › routing): chi esegue un lavoro, dati i file che tocca.
 * Nessun modello decide la classe del task: decide la tabella. Portato da knex (2026-11-14).
 *
 *   node scripts/regia/instrada.mjs <percorso...> [--test] [--azione flash-robot|moto-reale|push|pubblica] [--json]
 *
 * `--test` dichiara che esiste un test che fa da contratto; senza, lo script lo cerca da solo sotto `test/`:
 * per `…/nome.ext` vale `nome*.test.(js|mjs|ts)` oppure `test_nome*.py`.
 */
import { existsSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { caricaRegole, instrada, normalizzaPercorso } from './regole.mjs';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const arg = process.argv.slice(2);
const json = arg.includes('--json');
let azione;
const percorsi = [];
for (let i = 0; i < arg.length; i++) {
  if (arg[i] === '--azione') azione = arg[++i];
  else if (!arg[i].startsWith('--')) percorsi.push(normalizzaPercorso(arg[i], RADICE));
}
if (!percorsi.length && !azione) {
  console.error('uso: instrada.mjs <percorso...> [--test] [--azione <azione>] [--json]');
  process.exit(2);
}

const cartellaTest = join(RADICE, 'test');
const tuttiITest = existsSync(cartellaTest)
  ? readdirSync(cartellaTest, { recursive: true }).map((f) => String(f).replace(/\\/g, '/'))
  : [];

function testTrovati(percorso) {
  const nome = basename(percorso).replace(/\.[^.]+$/, '');
  if (!nome) return [];
  return tuttiITest.filter((f) => {
    const b = basename(f);
    return (b.startsWith(nome) && /\.test\.(js|mjs|ts)$/.test(b)) || (b.startsWith(`test_${nome}`) && b.endsWith('.py'));
  });
}

const trovati = [...new Set(percorsi.flatMap(testTrovati))];
// Contratto = ogni file toccato ha almeno un test suo (oppure lo dichiara chi chiama).
const haTest = arg.includes('--test') || (percorsi.length > 0 && percorsi.every((p) => testTrovati(p).length > 0));
const esito = { ...instrada(caricaRegole(), { percorsi, haTest, azione }), haTest, test: trovati };

if (json) console.log(JSON.stringify(esito));
else {
  console.log(`${esito.id}: ${esito.chi}${esito.modello ? ` ${esito.modello}` : ''} — ${esito.nota}`);
  console.log(`contratto: ${haTest ? `si' (${trovati.join(', ') || 'dichiarato'})` : 'no'}`);
}
