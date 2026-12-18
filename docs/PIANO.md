# Garzone — piano di esecuzione

Versione 0.2 — 2026-12-18. Forma del robot confermata; budget e computer di bordo verificati in [DISTINTA.md](DISTINTA.md). Le decisioni ancora aperte sono in §10.

## 1. Obiettivo

Un robot di assistenza domestica, **non umanoide**, guidato da modelli AI **locali** (niente cloud a runtime), utile per:

- faccende domestiche leggere (raccogliere, portare, riordinare oggetti);
- supporto ad anziani (promemoria, portare oggetti, sorveglianza cadute, chiamata d'aiuto);
- trasporto e sollevamento di carichi.

## 2. Forma del robot (proposta)

**Base mobile su ruote + colonna verticale (lift) + un braccio leggero con pinza.** È la forma che nei robot domestici esistenti dà il miglior rapporto utilità/complessità: stabile, raggiunge da terra al piano di un tavolo, costa una frazione di un umanoide.

Sul requisito «alzare pesi» serve distinguere, perché cambia tutta la meccanica:

| Capacità | Come | Fattibile con stampa 3D? |
|---|---|---|
| Oggetti leggeri (bicchiere, telecomando, medicinali): poche centinaia di grammi con il braccio V0, ~1 kg con il braccio definitivo | braccio con servo | sì |
| Carichi 10–30 kg (spesa, cesta, cassa d'acqua) | **pianale portante sulla base** + eventuale tavola elevatrice con attuatore lineare; non il braccio | struttura in alluminio, stampati solo raccordi e carter |
| Sollevare o sostenere **persone** | fuori perimetro | no: è un dispositivo medico, rischio non gestibile in un progetto così |

## 3. I tre filoni

Nel messaggio i filoni elencati sono due (software; modello 3D e realizzazione). Il terzo che serve davvero, e che propongo di rendere esplicito, è **elettronica e attuazione**, con la sicurezza come vincolo trasversale.

### 3.1 Software

Architettura a livelli: più si scende, meno AI e più garanzie.

| Livello | Cosa fa | Dove gira | Tecnologia candidata |
|---|---|---|---|
| L0 Riflessi | arresto d'emergenza, limiti di corrente/velocità, paraurti, watchdog | microcontrollore, **indipendente da tutto il resto** | firmware C/C++ (ESP32 o STM32), micro-ROS |
| L1 Controllo classico | odometria, SLAM, navigazione, cinematica del braccio | computer di bordo | ROS 2 (LTS), ros2_control, Nav2, MoveIt 2 |
| L2 Percezione | oggetti, persone, voce | bordo | detector open-vocabulary, Whisper (STT), Piper (TTS), wake word |
| L3 Pianificazione | capisce la richiesta, la scompone in skill | **workstation in LAN** (2× RTX 5060 Ti 16 GB, già operativa con llama-server) | LLM/VLM locale via API OpenAI-compatibile, tool calling su un insieme **chiuso** di skill |
| L4 Manipolazione appresa | prese e gesti difficili da programmare | workstation → bordo | policy imitative (LeRobot: ACT / VLA piccoli) addestrate su teleoperazione |

- **Prima la simulazione**: URDF + Gazebo; tutto il software di L1–L3 si sviluppa e si prova in simulazione prima che esista l'hardware.
- ROS 2 su Windows: in Docker/WSL2 sulla workstation; Ubuntu nativo sul computer di bordo. Distro: Lyrical (LTS attuale) se Nav2, slam_toolbox e MoveIt risultano pacchettizzati, altrimenti Jazzy.
- **Nessun anello reattivo chiuso via Wi-Fi**: riflessi, controllo e navigazione restano a bordo; alla workstation vanno pianificazione e modelli pesanti.
- Il modello linguistico **non comanda mai i motori**: emette chiamate a skill (`vai_a`, `prendi`, `porta_a`, `chiama_aiuto`…); un validatore deterministico le accetta o le rifiuta.

### 3.2 Modello 3D e realizzazione

- **CAD come codice** (CadQuery o build123d, Python) dentro il repo: versionabile, modificabile dagli agenti, verificabile con test (ingombro di stampa, masse, interferenze). Da lì si generano STEP, STL e l'**URDF** usato dalla simulazione: una sola fonte per meccanica e software.
- Struttura portante in **profilati di alluminio** (2020/3030); stampati in 3D raccordi, supporti sensori, pinza, carter.
- Stampa FDM: PETG per il grosso, ASA o PA-CF per i pezzi caricati; TPU per i polpastrelli della pinza. Non c'è una stampante: conviene comprarla (classe Bambu Lab P2S, ~460 €) invece di usare servizi, per via delle molte iterazioni. Il volume di 256 mm diventa un vincolo di progetto.
- Per non partire da zero: come braccio «V0» un progetto aperto già collaudato (es. SO-101 di LeRobot, servo Feetech), per far girare il software; il braccio proprio si disegna dopo, sapendo cosa serve.

### 3.3 Elettronica e attuazione

- Computer di bordo: **mini-PC x86 Intel N150 con 16 GB**, tutta l'AI pesante sulla workstation. Il Jetson Orin Nano Super (522 € dopo i rincari del 2026, 8 GB, fermo a ROS 2 Jazzy) resta un co-processore opzionale, da comprare solo se le misure sul Wi-Fi lo giustificano; vano e alimentazione si prevedono da subito.
- Sensori: lidar 2D per SLAM, camera di profondità, IMU, encoder ruote, paraurti, sensori di corrente.
- Trazione: differenziale con due motoruote + ruote folli (semplice) — oppure omnidirezionale se gli spazi sono stretti.
- Alimentazione: batteria con BMS, fusibili, **fungo d'emergenza che taglia la potenza ai motori via hardware**.

## 4. Routing: la strategia di knex, portata qui

Di knex va copiata la strategia **in vigore oggi**, non quella storica: dal 14/11 `routing.pl` e il classificatore sono spenti, e a decidere è una tabella sui fatti (`scripts/regia/regole.json` + `instrada.mjs`), con le linee rosse imposte da hook. È la parte buona e si porta quasi invariata. Si applica a due piani distinti.

### 4.1 Sviluppo (chi scrive il codice)

Stessi principi: **decide la tabella, non un modello; le linee rosse le impone un meccanismo; chi scrive non verifica; senza test-contratto va al modello grande; LOCAL trasforma, non decide.**

Si copia e si adatta:

| Da knex | In airobot |
|---|---|
| `scripts/regia/regole.json`, `regole.mjs`, `instrada.mjs`, `regole_cli.mjs` | identici nella meccanica, regole riscritte (sotto) |
| `hook_strumento.mjs` + registrazione in `.claude/settings.json` | identico |
| `.githooks/` + `pre_commit.sh` (guardie solo sui file in stage) | identico, guardie nuove |
| `registro_lane.mjs`, `lane_worktree.sh`, `chiudi_lane.sh` | in un secondo momento, quando serviranno lane parallele |
| `docs/claude/ROUTING.md` (tier, matrice, righe rosse, economia token) | riscritto corto per questo progetto |

Non si copia: `routing.pl`/`preclass.mjs`/bench (spenti anche in knex; `swipl` qui non è nemmeno installato), regole DB/clienti/Cypress/Vite, estensioni pi finché pi non serve qui.

Tabella di instradamento proposta (vince la prima regola che corrisponde):

| Regola | Percorsi / azione | Chi |
|---|---|---|
| linea-rossa | `firmware/sicurezza/`, `config/limiti/` (forze, velocità, zone); azioni `flash-robot`, `moto-reale` | sessione + OK utente, mai una lane |
| governo | `scripts/regia/`, `.githooks/`, `.claude/`, `CLAUDE.md`, `docs/ROUTING.md` | sessione |
| nucleo | `firmware/`, `ros/src/*_control/`, validatore delle skill | Opus (disegno Fable) |
| meccanica | `cad/` | con test geometrico → tier basso; senza → Opus |
| con-contratto | qualunque file con il suo test | Haiku / LOCAL |
| senza-contratto | il resto | Opus, oppure prima si scrive il test |

L'equivalente di R8 (irreversibile) qui è: **tutto ciò che muove il robot vero o cambia un limite di sicurezza**.

### 4.2 Runtime (chi decide cosa fa il robot)

La stessa idea, applicata al comportamento:

- **Tabella delle skill** (`config/skill.json`): per ogni skill una classe di rischio, precondizioni, limiti e chi può invocarla. La decide la tabella, non il modello.
- **Tier**: riflessi (MCU) → controllo classico → modelli piccoli a bordo → LLM/VLM sulla workstation. Si usa sempre il tier più basso che basta.
- **Linee rosse nel meccanismo**: forza, velocità e arresto stanno in L0 e nel validatore; nessun prompt le può scavalcare.
- **Verifica indipendente**: l'esito di una skill lo conferma un sensore, non il resoconto del modello che l'ha chiesta.
- **Escalation**: due fallimenti → stop e richiesta all'umano (voce o teleoperazione), mai insistere.
- **Privacy**: immagini e audio di casa non escono dalla LAN. Workstation spenta → modalità ridotta (comandi fissi e navigazione), nessun ripiego sul cloud.

## 5. Struttura del repository (proposta)

```
airobot/
  CLAUDE.md            regole di progetto (corto)
  docs/                PIANO.md, ROUTING.md, requisiti, analisi dei rischi
  scripts/regia/       regole.json + meccanismi portati da knex
  cad/                 modelli parametrici, export STEP/STL/URDF
  firmware/            MCU (sicurezza/ separata)
  ros/                 workspace ROS 2 (descrizione, controllo, navigazione, skill)
  cervello/            pianificatore LLM, validatore, voce
  sim/                 mondi e scenari Gazebo
  config/              skill.json, limiti/
  docker/              ROS 2, Redmine
  test/
```

## 6. Fasi

Durate indicative per una persona a tempo parziale; da ricalibrare dopo la fase 1.

| Fase | Contenuto | Uscita verificabile | Durata |
|---|---|---|---|
| **F0 Fondamenta** (in corso) | repo git + GitHub con licenze, `CLAUDE.md`, regia portata da knex, Redmine, requisiti e casi d'uso, analisi dei rischi | hook attivi con test; repo pubblico; progetto Redmine popolato | 1–2 sett. |
| **F1 Simulazione** | URDF della forma scelta, Gazebo, Nav2, MoveIt, API delle skill, pianificatore LLM su skill simulate | «porta l'oggetto X in cucina» eseguito in simulazione | 4–6 sett. |
| **F2 Base mobile** | telaio, trazione, batteria, fungo, lidar, SLAM, teleoperazione | mappa la casa e va a un punto, arresto d'emergenza provato | 4–6 sett. |
| **F3 Colonna + braccio** | lift, braccio V0, pinza, camera sul polso | prende un oggetto noto da un tavolo | 6–8 sett. |
| **F4 Cervello** | voce, VLM, memoria dei luoghi e degli oggetti, validatore | richiesta vocale → compito completo | 4–6 sett. |
| **F5 Manipolazione appresa** | teleoperazione, raccolta dati, policy imitative | prese su oggetti non programmati | 6+ sett. |
| **F6 Casi d'uso** | anziani (promemoria, caduta, aiuto), domestico | scenari di prova ripetuti in casa | continuo |
| **F7 Carichi** | pianale portante, tavola elevatrice | trasporta 20 kg in sicurezza | 4–6 sett. |

F1 non dipende da acquisti: può partire subito.

### Budget

Verifica in [DISTINTA.md](DISTINTA.md): la prima stima (1.500–2.500 €) era ottimistica. Scenario tipico: **~2.230 € di materiali, ~3.200–3.300 € tutto incluso** (stampante, utensili, spedizioni, ricambi), più il computer di bordo. Minimo spartano ~1.400–1.500 €. Circa metà dei prezzi sono stime: è un ordine di grandezza, non un preventivo.

## 7. Sicurezza

- Riferimento: ISO 13482 (robot per l'assistenza personale), come guida di progetto e non come certificazione.
- Velocità e forze limitate per costruzione (motori dimensionati al minimo utile), non solo via software.
- Bordi arrotondati, nessun punto di schiacciamento accessibile, baricentro basso contro il ribaltamento.
- Con persone fragili: nessun contatto fisico intenzionale nella V1.
- Ogni prova sul robot vero: fungo a portata di mano, prima sollevato da terra, poi a velocità ridotta.

## 8. Redmine

Attivo su `http://localhost:3080` (avvio e segreti in `docker/redmine/`). Conviene: un progetto con meccanica, elettronica, acquisti e software ha dipendenze e scadenze che in un file di testo si perdono; Gantt e versioni servono.

- **Istanza locale in Docker** (Redmine + PostgreSQL, volumi persistenti, backup periodico del dump): tiene il progetto personale separato dal Redmine aziendale.
- Il server MCP `redmine` di questa macchina punta a un'altra istanza: per quella locale c'è la voce `redmine-garzone`, valida solo in questo progetto.
- Impianto: progetto `garzone`; versioni = fasi F0–F7; categorie Software, Meccanica, Elettronica, Sicurezza, Acquisti; tracker aggiuntivo «Acquisto» (fornitore, costo, stato) per la distinta base.

## 9. GitHub e licenze

Repository pubblico su GitHub, con le licenze più permissive per ciascun tipo di contenuto (una licenza software non copre bene meccanica e documenti):

| Contenuto | Licenza proposta | Perché |
|---|---|---|
| Codice (`ros/`, `firmware/`, `cervello/`, `scripts/`, CAD come codice) | **Apache-2.0** | permissiva come la MIT, in più concede esplicitamente i brevetti; è lo standard dell'ecosistema ROS 2 |
| Hardware (STEP/STL, schemi, distinta) | **CERN-OHL-P v2** | la variante permissiva delle licenze per hardware aperto |
| Documentazione e immagini | **CC BY 4.0** | riuso libero con sola attribuzione |

- Alternativa ancora più corta per il codice: MIT. Sconsiglio il pubblico dominio (Unlicense/CC0): in Italia la rinuncia ai diritti è giuridicamente incerta e non dà la clausola di esclusione di responsabilità, che per un robot che si muove in casa conta.
- I pesi dei modelli AI **non** entrano nel repo: restano con la loro licenza, il repo indica solo come scaricarli. Lo stesso vale per i progetti di terzi usati come base (es. braccio V0): si citano, con la loro licenza.
- Repo pubblico = niente segreti né dati di casa: `.gitignore` da subito (mappe, registrazioni, chiavi, `.env`), e la regola di regia sul push resta «lo fa l'utente o con il suo OK».
- Un avviso di sicurezza nel README: progetto sperimentale, nessuna garanzia, non è un dispositivo medico.

## 10. Decisioni

Prese:

- Forma: base mobile + colonna + braccio (§2).
- Nome: **Garzone** (repository `garzone`).
- Computer di bordo: mini-PC N150 16 GB (§3.3).
- Stampa 3D: acquisto di una stampante (§3.2).
- Redmine: istanza locale separata (§8).

Aperte:

1. Account GitHub e indirizzo e-mail da usare nei commit pubblici.
2. Tetto di spesa: scenario minimo, tipico o comodo ([DISTINTA.md](DISTINTA.md) §1).
3. Carico del braccio: bastano poche centinaia di grammi per la V1, o serve 1 kg da subito?
