#!/usr/bin/env node
/**
 * Lettore di scripts/regia/regole.json per gli script di shell e per i test.
 *
 *   node scripts/regia/regole_cli.mjs commit      < elenco file (uno per riga)
 *       → righe "VIETATO <file>" e "GUARDIA <nome>" (guardie senza ripetizioni, nell'ordine di guards.sh)
 *   node scripts/regia/regole_cli.mjs titolo      < messaggio di commit
 *       → exit 1 e motivo se il titolo supera commit.titolo_max
 *   node scripts/regia/regole_cli.mjs verifica
 *       → controlla che regole.json sia coerente (regex compilabili, campi presenti)
 */
import { readFileSync } from 'node:fs';
import { caricaRegole, pianoCommit, verificaRegole } from './regole.mjs';

const comando = process.argv[2];
const ingresso = () => readFileSync(0, 'utf8');

if (comando === 'commit') {
  const file = ingresso().split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  const { vietati, guardie } = pianoCommit(caricaRegole(), file);
  for (const f of vietati) console.log(`VIETATO ${f}`);
  for (const g of guardie) console.log(`GUARDIA ${g}`);
} else if (comando === 'titolo') {
  const titolo = ingresso().split(/\r?\n/)[0] || '';
  const max = caricaRegole().commit.titolo_max;
  if (titolo.length > max) {
    console.error(`commit-msg: titolo di ${titolo.length} caratteri, massimo ${max}. Dettagli e numeri vanno nel corpo.`);
    process.exit(1);
  }
} else if (comando === 'verifica') {
  const errori = verificaRegole(caricaRegole());
  if (errori.length) {
    for (const e of errori) console.error(`regole.json: ${e}`);
    process.exit(1);
  }
  console.log('OK: regole.json coerente');
} else {
  console.error('uso: regole_cli.mjs commit|titolo|verifica');
  process.exit(2);
}
