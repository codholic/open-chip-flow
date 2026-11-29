---
title: One-day workshop
nav_order: 1.5
has_children: true
---

# One-day workshop: make a chip with open-source tools

In one day you take **two small chips** from idea to a finished layout, with free tools and the free
**SkyWater sky130** process (PDK):

- **Part A, analog:** a CMOS inverter, drawn transistor by transistor (Xschem, ngspice, Magic, netgen).
- **Part B, digital:** an 8-bit counter, written in Verilog and turned into a layout automatically (Icarus Verilog, LibreLane, KLayout).

Works on **Windows, macOS and Linux**: all tools run inside one Docker container and you use them in your web browser.
The instructor does every step on the projector while you follow along on this site.

{: .fail }
**Do the [setup](before.html) at home, before the workshop.** It downloads about 4 GB.
On the workshop Wi-Fi with 40 laptops it will not finish in time.

## Pages

| # | Page | When |
|---|---|---|
| 0 | [Before the workshop: setup](before.html) | at home, 1–2 hours (mostly waiting for the download) |
| A | [Part A: analog inverter](analog.html) | morning + after lunch |
| B | [Part B: digital counter](digital.html) | afternoon |
| | [For the organizer](organizer.html) | if you want to run this workshop yourself |

## Schedule

| Time | Session | Tools |
|---|---|---|
| 08:30 – 09:00 | Help desk: come early if your setup check failed | |
| 09:00 – 09:30 | How a chip is made, what open-source tools and a PDK are, what we build today | slides |
| 09:30 – 09:45 | Everyone opens the tools, sets sky130, checks it works | browser desktop |
| 09:45 – 10:30 | **A1** Schematic of the inverter | Xschem |
| 10:30 – 10:45 | *Tea break* | |
| 10:45 – 11:30 | **A2** Simulation: does it invert? how fast? | Xschem + ngspice |
| 11:30 – 12:30 | **A3** Layout: draw the transistors and wires | Magic |
| 12:30 – 13:00 | **A4** DRC: does the layout follow the factory rules? | Magic |
| 13:00 – 14:00 | *Lunch and prayer break* | |
| 14:00 – 14:30 | **A5** LVS: is the layout the same circuit as the schematic? | Magic + netgen |
| 14:30 – 15:00 | **A6** Post-layout simulation: how much slower is the real layout? (demo) | Magic + ngspice |
| 15:00 – 15:15 | *Tea break* | |
| 15:15 – 16:30 | **B** Verilog → simulation → automatic layout → view the chip | Icarus, LibreLane, KLayout |
| 16:30 – 17:00 | What next: Tiny Tapeout, where to keep learning, questions | |

## How long does it take to design a chip?

For these two small examples, on the workshop day:

| | Guided, in this workshop | Computer time |
|---|---|---|
| **Analog** inverter: schematic → simulation → layout → DRC → LVS → post-layout | about **4 hours** | seconds per step |
| **Digital** 8-bit counter: Verilog → simulation → layout (GDS) | about **1¼ hours** | about **1 minute** for the full layout flow (57 s on my MacBook) |

Doing it alone the first time, expect about twice as long. After some practice the inverter takes about an hour,
the counter about 15 minutes.

A **real** chip block (an amplifier, an ADC, a small processor) takes weeks to months, mostly for design choices,
checking corners (temperature, voltage, process) and verification. The steps are exactly the ones you do today.
They just get bigger.

{: .why }
Analog takes longer because you place every transistor and wire by hand. In digital, you write what the circuit
should do, and the tools pick the gates, place them and draw the wires for you.

## What you need

- A laptop: Windows 10 (version 21H2 or newer) or 11, macOS, or Linux. 64-bit.
- **8 GB RAM** at least (16 GB is better) and **25 GB free disk**.
- Admin rights on the laptop (to install Docker).
- The [setup](before.html) done and checked **before** the day.
- A mouse helps a lot for Xschem and Magic.
- Charger. Power sockets are limited.

## Tools used

| Tool | What it does |
|---|---|
| [IIC-OSIC-TOOLS](https://github.com/iic-jku/iic-osic-tools) | Docker container with all tools and PDKs (JKU Linz) |
| [sky130](https://github.com/google/skywater-pdk) | Open PDK of SkyWater's 130 nm process: device models, layout rules, standard cells |
| Xschem | Draw schematics |
| ngspice | Simulate circuits (SPICE) |
| Magic | Draw layouts, DRC, extraction |
| netgen | LVS (layout vs schematic) |
| Icarus Verilog + GTKWave | Simulate Verilog, view waveforms |
| [LibreLane](https://github.com/librelane/librelane) | Automatic Verilog → layout flow (successor of OpenLane 2) |
| KLayout | View the final layout (GDS) |
