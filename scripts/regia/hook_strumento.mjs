#!/usr/bin/env node
/**
 * Hook PreToolUse di Claude Code (.claude/settings.json): applica scripts/regia/regole.json
 * AL MOMENTO DELL'AZIONE, per la sessione di regia e per i sottoagenti (lane).
 *
 * Ingresso: JSON su stdin ({tool_name, tool_input, cwd, agent_id?, agent_type?, ...}).
 * Uscita:   niente (consenti) oppure JSON con permissionDecision 'deny' | 'ask' e il motivo.
 * Un errore dell'hook NON blocca il lavoro (exit 0 e riga in tmp/regia/hook_errori.log):
 * le linee rosse hanno comunque le guardie di commit come seconda barriera.
 *
 * Registro: ogni decisione diversa da 'consenti' finisce in tmp/regia/decisioni.jsonl.
 */
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { caricaRegole, normalizzaPercorso, valutaComando, valutaFile } from './regole.mjs';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const REGISTRO = join(RADICE, 'tmp', 'regia');

function annota(file, oggetto) {
  try {
    mkdirSync(REGISTRO, { recursive: true });
    appendFileSync(join(REGISTRO, file), `${JSON.stringify({ ts: new Date().toISOString(), ...oggetto })}\n`);
  } catch (_) { /* il registro non deve mai fermare il lavoro */ }
}

try {
  const ingresso = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const strumento = ingresso.tool_name || '';
  const dati = ingresso.tool_input || {};
  // Un sottoagente si riconosce dal campo agent_id (assente nella sessione principale).
  const lane = Boolean(ingresso.agent_id);
  const regole = caricaRegole();
  // Diagnostica (REGIA_HOOK_CHIAVI=1): annota quali campi arrivano, per verificare il riconoscimento delle lane.
  if (process.env.REGIA_HOOK_CHIAVI) annota('ingresso_chiavi.jsonl', { chiavi: Object.keys(ingresso), agent_id: ingresso.agent_id || null, agent_type: ingresso.agent_type || null });

  let v = { esito: 'consenti', motivo: null };
  let cosa = '';
  if (strumento === 'Bash' || strumento === 'PowerShell') {
    cosa = String(dati.command || '');
    v = valutaComando(regole, cosa, { lane });
  } else if (strumento === 'Edit' || strumento === 'Write' || strumento === 'NotebookEdit') {
    cosa = normalizzaPercorso(dati.file_path || dati.notebook_path || '', RADICE);
    v = valutaFile(regole, cosa, { lane });
  }

  if (v.esito !== 'consenti') {
    annota('decisioni.jsonl', { esito: v.esito, strumento, lane, agente: ingresso.agent_type || null, cosa: cosa.slice(0, 300), motivo: v.motivo });
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: v.esito === 'nega' ? 'deny' : 'ask',
        permissionDecisionReason: `[regia] ${v.motivo}`,
      },
    }));
  }
} catch (errore) {
  annota('hook_errori.log', { errore: String(errore && errore.message) });
}
process.exit(0);
