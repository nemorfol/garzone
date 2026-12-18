# Bill of materials and costs — verification of 2026-12-18

Research done on pages of retailers that ship to Italy/EU. Each data point carries its status:

- **V** = price read that day on the linked page;
- **S** = seen only in the search result (page blocked or not opened);
- **E** = estimate, not verified.

About half of the rows are **S** or **E**: the totals are an order of magnitude, not a quote. Dollar/euro exchange rate not verified. Every item must be rechecked at the time of purchase.

## 1. Verdict on the budget

The first estimate (1,500–2,500 € of materials) was **optimistic**: it holds only for the pure materials of the typical scenario. With printer, tools, shipping and spares, the realistic figure is:

| Scenario | Robot materials | All-inclusive | Onboard computer |
|---|---|---|---|
| Minimum | ~770 € | ~1,400–1,500 € | separate (§3) |
| **Typical** | **~2,230 €** | **~3,200–3,300 €** | separate (§3) |
| Comfortable | ~3,580 € | ~5,000–5,300 € | separate (§3) |

- You only get below 1,500 € with a used hoverboard, no depth camera and a single arm (without the twin for teleoperation).
- The biggest cost drivers: drive, arm, column, battery, depth camera.
- 2026 pushed up the prices of memory and boards: the 2025 price lists no longer apply.

## 2. Bill of materials

Amounts in euros.

| Item | Min | Typical | Comfortable | Source and status |
|---|---|---|---|---|
| Drive (motors + drivers) | 70 | 360 | 620 | Min: used hoverboard (**E**). Typical: 2 hoverboard hub motors (**E** ~60) + 2× [ODrive S1 149 €](https://eu.odriverobotics.com/shop/odrive-s1) (**V**, VAT not stated). Comfortable: 2× [BotWheel + S1 279 € kit](https://eu.odriverobotics.com/shop/botwheel-and-odrive-s1-kit) (**V**, unavailable) |
| Caster wheels (2) | 15 | 25 | 40 | **E** |
| Battery + BMS + charger | 0 | 290 | 430 | Min: the hoverboard's pack. [Offgridtec LiFePO4 24 V 50 Ah 200.04 €](https://www.offgridtec.com/offgridtec-lifepo4-akku-25-6-50-24v-50ah-bms-integriert-1280wh.html) (**V**, preorder February 2027); Renogy 24 V 25 Ah 236–370 € (**S**); charger 40–60 (**E**) |
| DC-DC 24→12 V and 24→5 V | 25 | 55 | 90 | Victron Orion-Tr 24/12 38.99 € (**S**); rest **E** |
| Emergency stop button + contactor / safety relay | 35 | 60 | 220 | Omron A22E 28.87 € (**S**); contactor and safety relay **E** |
| Microcontroller | 10 | 37 | 70 | Pico 2 6.90 € (**S**); [Teensy 4.1 36.59 €](https://www.kiwi-electronics.com/en/teensy-4-1-10148) (**V**, VAT included) |
| 2D lidar | 57 | 76 | 131 | LDROBOT STL-19P 56.95 € (**S**); [RPLIDAR C1 75.90 €](https://eu.robotshop.com/products/slamtec-rplidar-c1-360-dtof-laser-scanner) (**V**, backorder); [LD19 kit 130.90 €](https://eu.robotshop.com/products/dfrobot-dtof-ld19-laser-lidar-sensor-kit-12m) (**V**, backorder) |
| Camera (depth + wrist) | 30 | 225 | 365 | Min: RGB only. OAK-D Lite ~198–220 € at EU retailers (**S**); [Orbbec Gemini 335 334.41 €](https://eu.robotshop.com/products/orbbec-gemini-335-camera) (**V**, backorder) |
| IMU | 12 | 26 | 26 | BNO085: 12 € generic module, ~25.64 € Adafruit (**S**) |
| SO-101 arm | 170 | 370 | 450 | Servo kit [Seeed $249.90](https://www.seeedstudio.com/SO-ARM101-Low-Cost-AI-Arm-Kit-Pro-p-6427.html) (**V**, excluding VAT and shipping, two arms: leader + follower); same kit [RobotShop EU 313.45 €](https://eu.robotshop.com/products/seeed-studio-so-arm101-ai-arm-servo-motor-kit-pro-lerobot-w-o-3d-printed-parts) (**V**, backorder); printed parts [$29.90](https://www.seeedstudio.com/SO-101-3D-printed-Enclosure-p-6428.html) (**V**). Min: follower only with loose servos (**E**) |
| Column (rails, belt, stepper, brake) | 100 | 260 | 450 | [MGN12 rail 1000 mm 41.48 €](https://azurefilm.com/product/linear-rail-with-trolley-mgn12/) (**V**, VAT not stated); closed-loop NEMA23 77–85 €, brake 48 € (**S**); belt and pulleys **E** |
| Extrusions + brackets and nuts | 130 | 200 | 300 | Motedis: [20×20 4.63 €/m](https://www.motedis.es/en/Aluminium-Profile-20x20-I-Typ-slot-5), [30×30 7.81 €/m](https://www.motedis.es/en/Profile-30x30-B-Type-Slot-8) excluding VAT (**V**); quantity (~10 m) and connectors **E** |
| Screws and small hardware | 40 | 70 | 120 | **E** |
| Wiring, fuses, cable chain | 50 | 90 | 150 | **E** |
| Microphones + speaker | 25 | 90 | 120 | [ReSpeaker Mic Array v2.0 70.40 €](https://eu.robotshop.com/products/seeedstudio-respeaker-mic-array-v20-far-field-4-pdm-microphones) (**V**, VAT included, available); speaker **E** |
| **Total materials** | **~770** | **~2,230** | **~3,580** | onboard computer excluded |

Point of comparison: the open project XLeRobot (cart, two SO-101 arms, omnidirectional base) states ~680 € in the EU without printing, tools, shipping and taxes ([bill of materials](https://xlerobot.readthedocs.io/en/latest/hardware/getting_started/material.html), **V**). It has no motorized column, serious battery or safety chain: this confirms that ~770 € is a real but spartan minimum.

### Costs that are usually forgotten (all **E**)

| Item | Amount |
|---|---|
| Shipping across 8–12 separate orders | 80–220 € |
| 22 % VAT on prices shown net, and duty on non-EU parcels | variable |
| Tools: soldering iron, crimper, multimeter, wrenches, taps, profile cutting | 100–250 € |
| Wasted filament, hardened nozzles, dryer | 50–100 € |
| Spares and mistakes (burnt servos, drivers, redesigned parts) | 10–15 % of the total |
| Bench power supply, fuses, fireproof bag for the battery | 50–120 € |

From 2026-07-01, non-EU parcels under 150 € pay 3 € of duty per customs item plus handling fees ([JLCPCB FAQ](https://jlcpcb.com/help/article/eu-customs-reform-faq), **V**): small, frequent orders from China are less worthwhile.

### Availability

- **RealSense** is not discontinued (spun off from Intel in 2025), but in Europe it is expensive and intermittent: D435 at 638.83 € at RS Germany (**S**). Better to go with Orbbec Gemini 335 or OAK-D Lite.
- **OAK-D Lite** has risen to [$269](https://shop.luxonis.com/products/oak-d-lite-1) (**V**); the ~200 € at EU retailers is probably old stock.
- Many RobotShop EU items are "backorder"; the ODrive BotWheel kits are sold out.

## 3. Onboard computer

**Choice: x86 Intel N150 mini-PC with 16 GB of RAM and SSD; all heavy AI on the workstation. Jetson postponed to optional co-processor, to be bought only if measurements justify it.**

| | Jetson Orin Nano Super 8 GB | N150 mini-PC 16 GB | Raspberry Pi 5 8 GB |
|---|---|---|---|
| Price | 522 € VAT included ([Kubii](https://www.kubii.com/it/kit-di-sviluppo/4457-kit-di-sviluppo-jetson-orin-nano-super-8gb-3272496319639.html), **V**); US list price rose from $249 to $399 in July 2026 ([CNX](https://www.cnx-software.com/2026/07/22/nvidia-increases-the-price-of-jetson-modules-and-devkits-by-up-to-101/), **V**) | USA: median $349 on 3 December 2026 ([survey](https://computingforgeeks.com/?p=181982), **V**). **Price in Italy not verified** | 189 € ([BerryBase](https://www.berrybase.de/it/raspberry-pi-5-8gb-ram), **V**) plus heatsink, NVMe and 5 V/5 A power supply |
| System and ROS 2 | JetPack 7.2.1: Ubuntu 24.04 ([NVIDIA](https://developer.nvidia.com/embedded/jetpack/downloads/archive-7.2.1.md), **V**), hence stuck at Jazzy | Ubuntu 26.04, Tier 1 for ROS 2 Lyrical | Ubuntu 26.04 arm64, Tier 1 for Lyrical; support on the Pi 5 not verified |
| Power consumption | 7–25 W (**V**) | 6–15 W (**E**) | 4–12 W (**E**) |
| Object detection | YOLO26n 4.57 ms with TensorRT ([Ultralytics](https://www.ultralytics.com/it/blog/jetson-vs-raspberry-pi-5), **V**) | no verified data | 67 ms on CPU, 21.7 ms with Hailo-8 (**V**) |
| Manipulation policy | SmolVLA 9.3 Hz ([measurement](https://github.com/eetmie/jetson-orin-nano-vla), **V**) | on the workstation | on the workstation |

ROS 2: the current LTS is **Lyrical Luth** (released 2026-05-22, supported until May 2031), Tier 1 on Ubuntu 26.04 ([announcement](https://discourse.openrobotics.org/t/ros-2-lyrical-luth-released/55021), **V**).

Why the mini-PC:

- same architecture and same distro as the workstation, no JetPack constraints;
- 16 GB for Nav2, SLAM and MoveIt together, versus the Jetson's 8 GB shared between CPU and GPU;
- lidar, camera, servo bus and microcontroller are all USB: GPIO and CSI are not needed;
- the Jetson's GPU duplicates in miniature what the two RTX 5060 Ti do better.

Why not the others: Orin NX 16 GB over 1,000 €; a complete Raspberry Pi 5 costs as much as a mini-PC with a weaker CPU; RK3588 boards and Ryzen AI without verified data.

**Limits of this choice**

- If in Italy the mini-PC cost more than ~450 €, the Jetson at 522 € would come back into play as the single computer.
- It is not verified that Nav2, slam_toolbox and MoveIt are already packaged for Lyrical: this must be checked with `apt` before fixing the distro (otherwise Jazzy on Ubuntu 24.04).
- Before purchase: check the input voltage of the chosen model (typically 12 V) and get 16 GB already installed.

### What stays onboard regardless

The [LeRobot documentation on remote inference](https://huggingface.co/docs/lerobot/main/en/remote_inference) (**V**) describes this architecture and sets its limits: it works for action-chunk policies on the arm; if the network drops, the arm holds its last position for 1 s and then errors out; for mobile bases the hold behaviour is not stated.

- motor loop and watchdog on `cmd_vel` in the microcontroller, with stop if commands are missing;
- ros2_control, 2D SLAM, Nav2 and lidar obstacle stop;
- all drivers and the micro-ROS agent;
- wake word and speech synthesis, so the robot can say "network absent";
- reduced mode without the workstation: teleoperation and return to base, no LLM and no learned manipulation.

In the mechanical and electrical design, a bay and a 19 V 25 W branch for a possible Jetson are planned from the start. Before buying it, real latency and jitter over Wi-Fi are measured.

## 4. 3D printing

No printer available. **Choice: buy one (Bambu Lab P2S; P1S in the minimum scenario).**

| Option | Price | Notes | Status |
|---|---|---|---|
| [Bambu Lab P1S](https://www.3djake.it/bambu-lab/p1s) | 357.82 € + 16 € | 256³ mm, 300 °C nozzle, enclosed; PETG/ASA yes | **V** |
| [Bambu Lab P2S](https://www.3djake.it/bambu-lab/p2s) | 460.35 € + 16 € | 256³ mm; PA6-CF and PAHT-CF listed | **V** |
| Elegoo Centauri Carbon 2 | 349 € | 256³ mm, enclosed | **S** |
| [Prusa CORE One+ kit](https://www.prusa3d.com/it/prodotto/prusa-core-one-kit-12/) | 1,169 € | 250×220×270 mm, 55 °C chamber | **V** |
| Services (JLC3DP, PCBWay, Craftcloud, Weerg) | on quote | Weerg: PA12 MJF in 3 days (**S**) | no verifiable price |

- A robot like this needs 3–5 kg of parts and three or more iterations per part. With a service each iteration costs days or weeks; printer plus 4–6 kg of filament comes to ~500–600 € (**E**).
- Services remain useful once the design is frozen, for the most stressed parts in PA12.
- The 256 mm volume constrains the design: every printed part must fit, and `cad/` will verify this with a test.

## 5. Consequences for the project

- **Arm payload**: the SO-101 realistically holds a few hundred grams with the arm extended, not 0.5–1 kg (figure not verified in this research). It is fine as a V0 arm to get the software running; if the 1 kg requirement stays, the final arm will be sturdier and more expensive.
- **Purchase order**: phase F1 is all simulation and requires nothing. The first sensible purchase is the printer together with the SO-101 kit, which allows work on teleoperation and learned manipulation before the base.
