# Garzone

Robot domestico di assistenza, **non umanoide**, guidato da modelli AI **locali**: nessun cloud a runtime, immagini e audio di casa non lasciano la rete domestica.

Forma: base mobile su ruote, colonna verticale, un braccio leggero con pinza. Scopi: faccende leggere, supporto ad anziani, trasporto di carichi.

> **Stato: fase F0 (fondamenta).** Non esiste ancora hardware né codice del robot. Qui ci sono il piano, le regole di lavoro e l'impianto del progetto.

## Avviso

Progetto sperimentale, fornito senza alcuna garanzia. Non è un dispositivo medico e non è certificato per l'uso con persone fragili. Un robot che si muove in casa può fare danni: chi lo costruisce ne è responsabile.

## Documenti

- [Piano di esecuzione](docs/PIANO.md): forma del robot, filoni, fasi, decisioni aperte.
- [Routing](docs/ROUTING.md): a chi si affida ogni lavoro, in sviluppo e a runtime.
- [Regia](docs/REGIA.md): le regole fatte rispettare da script (hook, guardie, instradamento).
- [Licenze](LICENSING.md).

## Struttura

| Cartella | Contenuto |
|---|---|
| `docs/` | piano, routing, regia |
| `scripts/regia/` | regole e meccanismi che le impongono |
| `scripts/qa/` | guardie automatiche |
| `docker/redmine/` | Redmine locale per la gestione del progetto |
| `cad/`, `firmware/`, `ros/`, `cervello/`, `sim/`, `config/` | previste dal piano, si riempiono dalla fase F1 |

## Per iniziare

```bash
git config core.hooksPath .githooks   # una volta per clone: attiva le guardie di commit
npm test                              # test delle regole di regia (Node >= 22, nessuna dipendenza)
npm run guardie                       # tutte le guardie sull'albero tracciato
```

## Licenze

Codice sotto Apache-2.0, hardware sotto CERN-OHL-P v2, documentazione sotto CC BY 4.0. Dettagli in [LICENSING.md](LICENSING.md).
