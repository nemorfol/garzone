# Distinta base e costi — verifica del 2026-12-18

Ricerca fatta su pagine di rivenditori che spediscono in Italia/UE. Ogni dato porta il suo stato:

- **V** = prezzo letto quel giorno sulla pagina collegata;
- **S** = visto solo nel risultato di ricerca (pagina bloccata o non aperta);
- **E** = stima, non verificata.

Circa metà delle righe sono **S** o **E**: i totali sono un ordine di grandezza, non un preventivo. Cambio dollaro/euro non verificato. Ogni voce va ricontrollata al momento dell'acquisto.

## 1. Verdetto sul budget

La prima stima (1.500–2.500 € di materiali) era **ottimistica**: regge solo per i materiali puri dello scenario tipico. Con stampante, utensili, spedizioni e ricambi il conto realistico è questo:

| Scenario | Materiali del robot | Tutto incluso | Computer di bordo |
|---|---|---|---|
| Minimo | ~770 € | ~1.400–1.500 € | a parte (§3) |
| **Tipico** | **~2.230 €** | **~3.200–3.300 €** | a parte (§3) |
| Comodo | ~3.580 € | ~5.000–5.300 € | a parte (§3) |

- Sotto 1.500 € si scende solo con hoverboard usato, niente camera di profondità e un solo braccio (senza il gemello per la teleoperazione).
- Pesano di più: trazione, braccio, colonna, batteria, camera di profondità.
- Il 2026 ha alzato i prezzi di memorie e schede: i listini del 2025 non valgono più.

## 2. Distinta

Importi in euro.

| Voce | Min | Tipico | Comodo | Fonte e stato |
|---|---|---|---|---|
| Trazione (motori + driver) | 70 | 360 | 620 | Min: hoverboard usato (**E**). Tipico: 2 motoruote hoverboard (**E** ~60) + 2× [ODrive S1 149 €](https://eu.odriverobotics.com/shop/odrive-s1) (**V**, IVA non indicata). Comodo: 2× [BotWheel + S1 da 279 €](https://eu.odriverobotics.com/shop/botwheel-and-odrive-s1-kit) (**V**, non disponibile) |
| Ruote folli (2) | 15 | 25 | 40 | **E** |
| Batteria + BMS + caricatore | 0 | 290 | 430 | Min: pacco dell'hoverboard. [Offgridtec LiFePO4 24 V 50 Ah 200,04 €](https://www.offgridtec.com/offgridtec-lifepo4-akku-25-6-50-24v-50ah-bms-integriert-1280wh.html) (**V**, preordine febbraio 2027); Renogy 24 V 25 Ah 236–370 € (**S**); caricatore 40–60 (**E**) |
| DC-DC 24→12 V e 24→5 V | 25 | 55 | 90 | Victron Orion-Tr 24/12 38,99 € (**S**); resto **E** |
| Fungo + contattore / relè di sicurezza | 35 | 60 | 220 | Omron A22E 28,87 € (**S**); contattore e relè di sicurezza **E** |
| Microcontrollore | 10 | 37 | 70 | Pico 2 6,90 € (**S**); [Teensy 4.1 36,59 €](https://www.kiwi-electronics.com/en/teensy-4-1-10148) (**V**, IVA inclusa) |
| Lidar 2D | 57 | 76 | 131 | LDROBOT STL-19P 56,95 € (**S**); [RPLIDAR C1 75,90 €](https://eu.robotshop.com/products/slamtec-rplidar-c1-360-dtof-laser-scanner) (**V**, in arrivo); [kit LD19 130,90 €](https://eu.robotshop.com/products/dfrobot-dtof-ld19-laser-lidar-sensor-kit-12m) (**V**, in arrivo) |
| Camera (profondità + polso) | 30 | 225 | 365 | Min: solo RGB. OAK-D Lite ~198–220 € presso rivenditori UE (**S**); [Orbbec Gemini 335 334,41 €](https://eu.robotshop.com/products/orbbec-gemini-335-camera) (**V**, in arrivo) |
| IMU | 12 | 26 | 26 | BNO085: 12 € modulo generico, ~25,64 € Adafruit (**S**) |
| Braccio SO-101 | 170 | 370 | 450 | Kit servo [Seeed 249,90 $](https://www.seeedstudio.com/SO-ARM101-Low-Cost-AI-Arm-Kit-Pro-p-6427.html) (**V**, senza IVA né spedizione, due bracci: guida + esecutore); stesso kit [RobotShop EU 313,45 €](https://eu.robotshop.com/products/seeed-studio-so-arm101-ai-arm-servo-motor-kit-pro-lerobot-w-o-3d-printed-parts) (**V**, in arrivo); parti stampate [29,90 $](https://www.seeedstudio.com/SO-101-3D-printed-Enclosure-p-6428.html) (**V**). Min: solo esecutore con servo sfusi (**E**) |
| Colonna (guide, cinghia, stepper, freno) | 100 | 260 | 450 | [Guida MGN12 1000 mm 41,48 €](https://azurefilm.com/product/linear-rail-with-trolley-mgn12/) (**V**, IVA non indicata); NEMA23 ad anello chiuso 77–85 €, freno 48 € (**S**); cinghia e pulegge **E** |
| Profilati + squadrette e dadi | 130 | 200 | 300 | Motedis: [20×20 4,63 €/m](https://www.motedis.es/en/Aluminium-Profile-20x20-I-Typ-slot-5), [30×30 7,81 €/m](https://www.motedis.es/en/Profile-30x30-B-Type-Slot-8) IVA esclusa (**V**); quantità (~10 m) e connettori **E** |
| Viteria e minuteria | 40 | 70 | 120 | **E** |
| Cablaggio, fusibili, catena portacavi | 50 | 90 | 150 | **E** |
| Microfoni + altoparlante | 25 | 90 | 120 | [ReSpeaker Mic Array v2.0 70,40 €](https://eu.robotshop.com/products/seeedstudio-respeaker-mic-array-v20-far-field-4-pdm-microphones) (**V**, IVA inclusa, disponibile); altoparlante **E** |
| **Totale materiali** | **~770** | **~2.230** | **~3.580** | computer di bordo escluso |

Termine di confronto: il progetto aperto XLeRobot (carrello, due bracci SO-101, base omnidirezionale) dichiara ~680 € in UE senza stampa, utensili, spedizioni e tasse ([distinta](https://xlerobot.readthedocs.io/en/latest/hardware/getting_started/material.html), **V**). Non ha colonna motorizzata, batteria seria né catena di sicurezza: conferma che ~770 € è un minimo reale ma spartano.

### Costi che di solito si dimenticano (tutti **E**)

| Voce | Importo |
|---|---|
| Spedizioni su 8–12 ordini separati | 80–220 € |
| IVA 22 % sui prezzi esposti netti e dazio sui pacchi extra-UE | variabile |
| Utensili: saldatore, crimpatrice, multimetro, chiavi, maschi, taglio profilati | 100–250 € |
| Filamento sprecato, ugelli temprati, essiccatore | 50–100 € |
| Ricambi ed errori (servo bruciati, driver, pezzi riprogettati) | 10–15 % del totale |
| Alimentatore da banco, fusibili, sacca ignifuga per la batteria | 50–120 € |

Dal 2026-07-01 i pacchi extra-UE sotto 150 € pagano 3 € di dazio per voce doganale più le spese di gestione ([FAQ JLCPCB](https://jlcpcb.com/help/article/eu-customs-reform-faq), **V**): gli ordini piccoli e frequenti dalla Cina convengono meno.

### Reperibilità

- **RealSense** non è fuori produzione (scorporata da Intel nel 2025), ma in Europa è cara e a singhiozzo: D435 a 638,83 € su RS Germania (**S**). Meglio Orbbec Gemini 335 o OAK-D Lite.
- **OAK-D Lite** è rincarata a [269 $](https://shop.luxonis.com/products/oak-d-lite-1) (**V**); i ~200 € dei rivenditori UE sono probabilmente scorte vecchie.
- Molte voci RobotShop EU sono «in arrivo»; i kit ODrive BotWheel sono esauriti.

## 3. Computer di bordo

**Scelta: mini-PC x86 Intel N150 con 16 GB di RAM e SSD; tutta l'AI pesante sulla workstation. Jetson rimandato a co-processore opzionale, da comprare solo se le misure lo giustificano.**

| | Jetson Orin Nano Super 8 GB | Mini-PC N150 16 GB | Raspberry Pi 5 8 GB |
|---|---|---|---|
| Prezzo | 522 € IVA inclusa ([Kubii](https://www.kubii.com/it/kit-di-sviluppo/4457-kit-di-sviluppo-jetson-orin-nano-super-8gb-3272496319639.html), **V**); listino USA salito da 249 a 399 $ a luglio 2026 ([CNX](https://www.cnx-software.com/2026/07/22/nvidia-increases-the-price-of-jetson-modules-and-devkits-by-up-to-101/), **V**) | USA: mediana 349 $ al 3 dicembre 2026 ([rilevazione](https://computingforgeeks.com/?p=181982), **V**). **Prezzo in Italia non verificato** | 189 € ([BerryBase](https://www.berrybase.de/it/raspberry-pi-5-8gb-ram), **V**) più dissipatore, NVMe e alimentazione 5 V/5 A |
| Sistema e ROS 2 | JetPack 7.2.1: Ubuntu 24.04 ([NVIDIA](https://developer.nvidia.com/embedded/jetpack/downloads/archive-7.2.1.md), **V**), quindi fermo a Jazzy | Ubuntu 26.04, Tier 1 per ROS 2 Lyrical | Ubuntu 26.04 arm64, Tier 1 per Lyrical; supporto sul Pi 5 non verificato |
| Consumo | 7–25 W (**V**) | 6–15 W (**E**) | 4–12 W (**E**) |
| Rilevamento oggetti | YOLO26n 4,57 ms con TensorRT ([Ultralytics](https://www.ultralytics.com/it/blog/jetson-vs-raspberry-pi-5), **V**) | nessun dato verificato | 67 ms su CPU, 21,7 ms con Hailo-8 (**V**) |
| Policy di manipolazione | SmolVLA 9,3 Hz ([misura](https://github.com/eetmie/jetson-orin-nano-vla), **V**) | sulla workstation | sulla workstation |

ROS 2: l'LTS attuale è **Lyrical Luth** (rilasciata il 2026-05-22, supporto fino a maggio 2031), Tier 1 su Ubuntu 26.04 ([annuncio](https://discourse.openrobotics.org/t/ros-2-lyrical-luth-released/55021), **V**).

Perché il mini-PC:

- stessa architettura e stessa distro della workstation, nessun vincolo JetPack;
- 16 GB per Nav2, SLAM e MoveIt insieme, contro gli 8 GB condivisi fra CPU e GPU del Jetson;
- lidar, camera, bus dei servo e microcontrollore sono tutti USB: GPIO e CSI non servono;
- la GPU del Jetson duplica in piccolo ciò che le due RTX 5060 Ti fanno meglio.

Perché non gli altri: Orin NX 16 GB oltre 1.000 €; Raspberry Pi 5 completo costa quanto un mini-PC con CPU più debole; schede RK3588 e Ryzen AI senza dati verificati.

**Limiti di questa scelta**

- Se in Italia il mini-PC costasse più di ~450 €, il Jetson a 522 € tornerebbe in gioco come computer unico.
- Non è verificato che Nav2, slam_toolbox e MoveIt siano già pacchettizzati per Lyrical: va controllato con `apt` prima di fissare la distro (altrimenti Jazzy su Ubuntu 24.04).
- Prima dell'acquisto: controllare la tensione d'ingresso del modello scelto (tipicamente 12 V) e prendere 16 GB già installati.

### Cosa resta a bordo comunque

La [documentazione LeRobot sull'inferenza remota](https://huggingface.co/docs/lerobot/main/en/remote_inference) (**V**) descrive questa architettura e ne fissa i limiti: funziona per le policy a blocchi di azioni sul braccio; se la rete cade il braccio tiene l'ultima posizione per 1 s e poi va in errore; per le basi mobili il mantenimento non è dichiarato.

- anello dei motori e watchdog su `cmd_vel` nel microcontrollore, con arresto se mancano comandi;
- ros2_control, SLAM 2D, Nav2 e arresto per ostacolo da lidar;
- tutti i driver e l'agente micro-ROS;
- parola d'attivazione e sintesi vocale, così il robot può dire «rete assente»;
- modalità ridotta senza workstation: teleoperazione e ritorno alla base, niente LLM né manipolazione appresa.

Nel progetto meccanico ed elettrico si prevede da subito un vano e un ramo a 19 V da 25 W per un eventuale Jetson. Prima di comprarlo si misurano latenza e jitter reali via Wi-Fi.

## 4. Stampa 3D

Nessuna stampante disponibile. **Scelta: comprarne una (Bambu Lab P2S; P1S nello scenario minimo).**

| Opzione | Prezzo | Note | Stato |
|---|---|---|---|
| [Bambu Lab P1S](https://www.3djake.it/bambu-lab/p1s) | 357,82 € + 16 € | 256³ mm, ugello 300 °C, chiusa; PETG/ASA sì | **V** |
| [Bambu Lab P2S](https://www.3djake.it/bambu-lab/p2s) | 460,35 € + 16 € | 256³ mm; PA6-CF e PAHT-CF in elenco | **V** |
| Elegoo Centauri Carbon 2 | 349 € | 256³ mm, chiusa | **S** |
| [Prusa CORE One+ kit](https://www.prusa3d.com/it/prodotto/prusa-core-one-kit-12/) | 1.169 € | 250×220×270 mm, camera a 55 °C | **V** |
| Servizi (JLC3DP, PCBWay, Craftcloud, Weerg) | a preventivo | Weerg: PA12 MJF in 3 giorni (**S**) | nessun prezzo verificabile |

- Un robot così chiede 3–5 kg di pezzi e tre o più iterazioni per parte. Con un servizio ogni iterazione costa giorni o settimane; stampante più 4–6 kg di filamento fanno ~500–600 € (**E**).
- I servizi restano utili a progetto congelato, per i pezzi più sollecitati in PA12.
- Il volume di 256 mm vincola il progetto: ogni pezzo stampato deve starci, e `cad/` lo verificherà con un test.

## 5. Conseguenze per il progetto

- **Carico del braccio**: l'SO-101 regge realisticamente poche centinaia di grammi a braccio esteso, non 0,5–1 kg (dato non verificato in questa ricerca). Va bene come braccio V0 per far girare il software; se il requisito di 1 kg resta, il braccio definitivo sarà più robusto e più caro.
- **Ordine degli acquisti**: la fase F1 è tutta simulazione e non chiede nulla. Il primo acquisto sensato è la stampante insieme al kit SO-101, che permette di lavorare su teleoperazione e manipolazione appresa prima della base.
