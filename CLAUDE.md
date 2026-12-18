# Garzone — regole di progetto

Robot domestico di assistenza, non umanoide, con modelli AI locali. Piano: [docs/PIANO.md](docs/PIANO.md). Il repository è **pubblico**.

## Lingua

Italiano per documenti, commenti, messaggi di commit e nomi di dominio; identificatori tecnici di terzi nella loro forma.

## Linee rosse

Le impone l'hook di strumento (`scripts/regia/regole.json`); qui il perché.

- **Robot vero**: ciò che lo muove o gli scrive il firmware parte solo dalla sessione di regia con l'OK dell'utente. Un comando rivolto al robot vero porta `ROBOT=reale` in chiaro.
- **Sicurezza**: `firmware/sicurezza/` e `config/limiti/` (arresto, forze, velocità) si modificano solo con conferma. Il modello linguistico non comanda mai i motori: chiama skill, un validatore deterministico decide.
- **Niente cloud a runtime**: immagini, audio e mappe di casa non escono dalla LAN. Se il modello locale non risponde, il robot passa in modalità ridotta; non si ripiega su un servizio esterno.
- **Repository pubblico**: mai segreti, dati di casa (`privato/`, `tmp/`), pesi di modelli. `git add` solo con file espliciti. Push e operazioni su GitHub con l'OK dell'utente.
- **Hook**: non si saltano. Guardia rossa = si corregge.

## Come si lavora

- Prima di affidare un lavoro: `node scripts/regia/instrada.mjs <file…>` dice chi lo esegue. Dettagli in [docs/ROUTING.md](docs/ROUTING.md).
- Chi scrive non verifica. Senza test-contratto il lavoro va al modello grande, oppure prima si scrive il test.
- Regola di regia nuova: prima il caso in `test/unit/regiaRegole.test.mjs`, poi `regole.json`. Meccanismi in [docs/REGIA.md](docs/REGIA.md).
- Prima la simulazione: ciò che può essere provato in Gazebo non si prova sul robot.

## Comandi

```bash
npm test             # test di regia
npm run guardie      # segreti, collegamenti, regia su tutto l'albero
docker compose -f docker/redmine/docker-compose.yml up -d   # Redmine locale: http://localhost:3080
```

## Gestione del progetto

Redmine **locale** (`http://localhost:3080`, progetto `garzone`), server MCP `redmine-garzone`. Il server MCP `redmine` senza suffisso è un'altra istanza, estranea a questo progetto: non usarlo qui.
