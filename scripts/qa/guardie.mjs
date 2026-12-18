#!/usr/bin/env node
/**
 * Guardie automatiche del repository. Le lancia il pre-commit (solo quelle dei file in stage)
 * e si possono lanciare a mano:
 *
 *   node scripts/qa/guardie.mjs segreti links regia      # guardie nominate
 *   node scripts/qa/guardie.mjs tutte                    # tutte, sull'intero albero tracciato
 *
 * segreti: niente chiavi, token, pesi di modelli o file enormi nei file in stage (il repo e' pubblico)
 * links:   i collegamenti relativi dei file .md puntano a file che esistono
 * regia:   regole.json coerente + test/unit/regia*.test.mjs verdi
 *
 * Uscita: 0 verde, 1 almeno una guardia rossa.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const git = (...a) => execFileSync('git', a, { cwd: RADICE, encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);

let richieste = process.argv.slice(2);
const tutte = richieste.includes('tutte');
if (tutte) richieste = ['segreti', 'links', 'regia'];
if (!richieste.length) { console.error('uso: guardie.mjs <segreti|links|regia|tutte>...'); process.exit(2); }

/** File da controllare: quelli in stage, oppure tutto l'albero tracciato con `tutte`. */
function fileInEsame() {
  const elenco = tutte ? git('ls-files') : git('diff', '--cached', '--name-only', '--diff-filter=ACMR');
  return elenco.filter((f) => existsSync(join(RADICE, f)));
}

export const SEGRETI = [
  ['chiave privata', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['token GitHub', /\bgh[opsur]_[A-Za-z0-9]{30,}\b/],
  ['chiave API (sk-…)', /\bsk-[A-Za-z0-9_-]{24,}\b/],
  ['chiave AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['token Hugging Face', /\bhf_[A-Za-z0-9]{30,}\b/],
  ['segreto assegnato in chiaro', /\b(password|passwd|secret|api[_-]?key|token)\b\s*[:=]\s*["'][^"'\s${}<>]{12,}["']/i],
];
const PESI = /\.(gguf|safetensors|ckpt|pt|pth|onnx|engine|bin)$/i;
const NOMI_VIETATI = /(^|\/)\.env(\.(?!example$)[^/]+)?$|(^|\/)id_(rsa|ed25519)$|\.(pem|p12|pfx|kdbx)$/i;
const MAX_BYTE = 5 * 1024 * 1024;
const BINARI = /\.(png|jpe?g|gif|webp|ico|pdf|stl|step|stp|3mf|zip|gz|mp4|wav|bag|db3|mcap)$/i;

function guardiaSegreti() {
  const errori = [];
  for (const f of fileInEsame()) {
    if (NOMI_VIETATI.test(f)) { errori.push(`${f}: file di segreti, non va in commit`); continue; }
    if (PESI.test(f)) { errori.push(`${f}: pesi di un modello o binario, restano fuori dal repo`); continue; }
    const dim = statSync(join(RADICE, f)).size;
    if (dim > MAX_BYTE) { errori.push(`${f}: ${(dim / 1048576).toFixed(1)} MB, oltre il limite di 5 MB`); continue; }
    if (BINARI.test(f) || f.startsWith('LICENSES/') || f === 'LICENSE') continue;
    const righe = readFileSync(join(RADICE, f), 'utf8').split(/\r?\n/);
    righe.forEach((riga, i) => {
      if (riga.includes('guardia-segreti: ignora')) return;
      for (const [nome, re] of SEGRETI) if (re.test(riga)) errori.push(`${f}:${i + 1}: ${nome}`);
    });
  }
  return errori;
}

function guardiaLinks() {
  const errori = [];
  for (const f of fileInEsame().filter((x) => x.endsWith('.md'))) {
    const testo = readFileSync(join(RADICE, f), 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const m of testo.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const meta = m[1].split('#')[0];
      if (!meta || /^[a-z][a-z0-9+.-]*:/i.test(meta)) continue;
      const bersaglio = meta.startsWith('/') ? join(RADICE, meta) : join(RADICE, dirname(f), meta);
      if (!existsSync(decodeURIComponent(bersaglio))) errori.push(`${f}: collegamento rotto → ${m[1]}`);
    }
  }
  return errori;
}

function guardiaRegia() {
  const errori = [];
  const verifica = spawnSync(process.execPath, ['scripts/regia/regole_cli.mjs', 'verifica'], { cwd: RADICE, encoding: 'utf8' });
  if (verifica.status !== 0) errori.push(verifica.stderr.trim() || 'regole.json non coerente');
  const cartella = join(RADICE, 'test', 'unit');
  const test = existsSync(cartella) ? readdirSync(cartella).filter((f) => /^regia.*\.test\.mjs$/.test(f)).map((f) => `test/unit/${f}`) : [];
  if (!test.length) errori.push('nessun test/unit/regia*.test.mjs');
  else {
    const esito = spawnSync(process.execPath, ['--test', ...test], { cwd: RADICE, encoding: 'utf8' });
    if (esito.status !== 0) errori.push(`test di regia rossi:\n${(esito.stdout + esito.stderr).split(/\r?\n/).filter((r) => /not ok|fail |Error|expected|actual/i.test(r)).slice(0, 20).join('\n')}`);
  }
  return errori;
}

const GUARDIE = { segreti: guardiaSegreti, links: guardiaLinks, regia: guardiaRegia };
let rosso = false;
for (const nome of richieste) {
  if (!GUARDIE[nome]) { console.error(`guardia sconosciuta: ${nome}`); rosso = true; continue; }
  const errori = GUARDIE[nome]();
  console.log(`${errori.length ? 'ROSSO' : 'verde'}  ${nome}`);
  for (const e of errori) console.log(`  ${e}`);
  if (errori.length) rosso = true;
}
process.exit(rosso ? 1 : 0);
