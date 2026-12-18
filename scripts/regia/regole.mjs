/**
 * Valutatore delle regole meccaniche di regia (scripts/regia/regole.json).
 * Modulo PURO: nessun effetto, nessun accesso a rete o git. Lo usano gli hook e i test.
 * Portato da knex (scripts/regia/regole.mjs, 2026-11-14) senza la parte DB.
 *
 * Esiti possibili di una valutazione: 'consenti' | 'chiedi' | 'nega'.
 * 'chiedi' = la decisione passa all'utente (finestra di permesso di Claude Code).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
export const PERCORSO_REGOLE = join(QUI, 'regole.json');

/** Guardie note e loro ordine di esecuzione (scripts/qa/guardie.mjs). */
export const ORDINE_GUARDIE = ['segreti', 'links', 'regia'];

const GRAVITA = ['consenti', 'chiedi', 'nega'];
const piuGrave = (a, b) => (GRAVITA.indexOf(b.esito) > GRAVITA.indexOf(a.esito) ? b : a);

/** @returns {any} le regole lette da disco */
export function caricaRegole(percorso = PERCORSO_REGOLE) {
  return JSON.parse(readFileSync(percorso, 'utf8'));
}

/** Percorso con barre in avanti e relativo alla radice del repository, se ci sta dentro. */
export function normalizzaPercorso(percorso, radice = '') {
  let p = String(percorso || '').replace(/\\/g, '/');
  const r = String(radice || '').replace(/\\/g, '/').replace(/\/$/, '');
  if (r && p.toLowerCase().startsWith(`${r.toLowerCase()}/`)) p = p.slice(r.length + 1);
  return p.replace(/^\.\//, '');
}

/**
 * Cosa fare dei file in commit.
 * @param {any} regole
 * @param {string[]} file percorsi relativi alla radice
 * @returns {{vietati: string[], guardie: string[]}}
 */
export function pianoCommit(regole, file) {
  const c = regole.commit;
  const vietati = file.filter((f) => c.percorsi_vietati.includes(f) || c.prefissi_vietati.some((p) => f.startsWith(p)));
  const scelte = new Set();
  for (const regola of c.guardie_per_percorso) {
    const re = new RegExp(regola.se);
    if (file.some((f) => re.test(f))) for (const g of regola.guardie) scelte.add(g);
  }
  return { vietati, guardie: ORDINE_GUARDIE.filter((g) => scelte.has(g)) };
}

/**
 * Valuta un comando di shell.
 * @param {any} regole
 * @param {string} comando
 * @param {{lane?: boolean}} [contesto] `lane: true` se il comando parte da un sottoagente
 * @returns {{esito: 'consenti'|'chiedi'|'nega', id: string|null, motivo: string|null}}
 */
export function valutaComando(regole, comando, contesto = {}) {
  const testo = String(comando || '');
  let v = { esito: 'consenti', id: null, motivo: null };
  if (contesto.lane) {
    for (const r of regole.lane.comandi_vietati) {
      if (new RegExp(r.re, 'i').test(testo)) return { esito: 'nega', id: 'lane', motivo: r.motivo };
    }
  }
  for (const r of regole.comandi) {
    if (new RegExp(r.re, 'i').test(testo)) v = piuGrave(v, { esito: r.esito, id: r.id, motivo: r.motivo });
  }
  return v;
}

/**
 * Valuta la scrittura di un file (Edit/Write).
 * @param {any} regole
 * @param {string} percorso relativo alla radice, barre in avanti
 * @param {{lane?: boolean}} [contesto]
 * @returns {{esito: 'consenti'|'chiedi'|'nega', motivo: string|null}}
 */
export function valutaFile(regole, percorso, contesto = {}) {
  for (const r of regole.file_protetti) {
    if (!new RegExp(r.re).test(percorso)) continue;
    if (r.esito === 'solo_regia') {
      if (contesto.lane) return { esito: 'nega', motivo: r.motivo };
      continue;
    }
    return { esito: r.esito, motivo: r.motivo };
  }
  return { esito: 'consenti', motivo: null };
}

/**
 * Instradamento sui fatti: chi esegue un lavoro, dati i file che tocca.
 * Vince la PRIMA regola di `routing` che corrisponde ad almeno uno dei percorsi (le regole sono in ordine di severita').
 * @param {any} regole
 * @param {{percorsi: string[], haTest?: boolean, azione?: string}} fatti
 * @returns {{id: string, chi: 'sessione'|'lane', modello: string|null, nota: string}}
 */
export function instrada(regole, fatti) {
  const percorsi = fatti.percorsi || [];
  for (const r of regole.routing) {
    if (r.se_azione && fatti.azione && new RegExp(`^(${r.se_azione})$`).test(fatti.azione)) return scelta(r);
    if (r.se_percorso) {
      if (!percorsi.some((p) => new RegExp(r.se_percorso).test(p))) continue;
      if (r.richiede_test && !fatti.haTest) continue;
      return scelta(r);
    }
    if (r.se_azione) continue;
    if (r.richiede_test && !fatti.haTest) continue;
    return scelta(r);
  }
  throw new Error('regole.json: nessuna regola di routing di chiusura');
}
const scelta = (r) => ({ id: r.id, chi: r.chi, modello: r.modello, nota: r.nota });

/** Controlli di coerenza del file delle regole. @returns {string[]} errori (vuoto = coerente) */
export function verificaRegole(regole) {
  const errori = [];
  const prova = (re, dove) => { try { new RegExp(re); } catch (e) { errori.push(`${dove}: regex non valida (${e.message})`); } };
  for (const r of regole.comandi || []) {
    prova(r.re, `comandi.${r.id}`);
    if (!['nega', 'chiedi'].includes(r.esito)) errori.push(`comandi.${r.id}: esito '${r.esito}' non ammesso`);
    if (!r.motivo) errori.push(`comandi.${r.id}: manca il motivo`);
  }
  for (const r of regole.commit?.guardie_per_percorso || []) {
    prova(r.se, 'commit.guardie_per_percorso');
    for (const g of r.guardie) if (!ORDINE_GUARDIE.includes(g)) errori.push(`commit.guardie_per_percorso: guardia '${g}' sconosciuta`);
  }
  for (const r of regole.file_protetti || []) {
    prova(r.re, 'file_protetti');
    if (!['nega', 'chiedi', 'solo_regia'].includes(r.esito)) errori.push(`file_protetti: esito '${r.esito}' non ammesso`);
  }
  for (const r of regole.lane?.comandi_vietati || []) prova(r.re, 'lane.comandi_vietati');
  for (const r of regole.routing || []) if (r.se_percorso) prova(r.se_percorso, `routing.${r.id}`);
  const ultima = (regole.routing || []).at(-1);
  if (!ultima || ultima.se_percorso || ultima.se_azione || ultima.richiede_test) errori.push('routing: l\'ultima regola deve essere di chiusura (senza condizioni)');
  if (!(regole.commit?.titolo_max > 0)) errori.push('commit.titolo_max mancante');
  return errori;
}
