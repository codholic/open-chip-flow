---
title: "5. Dig deeper: analog inverter"
parent: One-hour workshop
grand_parent: Open Source Chip Design flow
nav_order: 5
---

# Dig deeper: the analog inverter, schematic to post-layout

For those who want to go further: in analog design you draw **every transistor yourself**. This part was planned for a
full-day workshop; the times below are a guide for doing it on your own.
You need the tools from [3. Tools on your laptop](before.html).

A CMOS inverter is one PMOS and one NMOS. It is the smallest circuit that goes through **every step** a real analog
chip goes through. Each session below says what to do, links to the detailed steps, and ends with a
**checkpoint**: what you should have before moving on.

Design folder (inside the tools): `/foss/designs/inverter`, with `xschem/` and `mag/`.

{: .why }
**Fell behind? No problem.** After A1 or A2 you can load the finished files and carry on. See [Catch up](#catch-up-load-the-finished-files) at the bottom.

## A1: Schematic (Xschem) · 45 min

Draw the circuit: one PMOS (W = 2 µm), one NMOS (W = 1 µm), both L = 0.15 µm, with pins `in`, `out`, `VDD`, `GND`.
Then make a symbol for it, so you can use it as one block.

Follow: [1. Inverter schematic](../inverter/schematic.html), Steps 1.1 – 1.7.

| Key | In Xschem |
|---|---|
| `Shift + I` or `Insert` | insert a part (transistor, pin) |
| `Q` | edit the properties of the selected part |
| `W` | draw a wire |
| `F` | zoom to fit everything |
| `Esc` | cancel |
| `Ctrl + S` | save |

**Checkpoint A1:** `xschem/inverter.sch` (the schematic) and `xschem/inverter.sym` (its symbol) are saved.

## A2: Simulation (ngspice) · 45 min

Put the inverter in a **testbench**: a 1.8 V supply, a pulse at the input, a 10 fF load at the output.
Simulate and look at the waves.

Follow: [2. Simulation](../inverter/simulation.html), Steps 2.1 – 2.8.

**Checkpoint A2:** the graph shows `out` going **low when `in` is high** and the other way round.

{: .why }
This is the most important check of all: if the schematic is wrong, everything after it is wrong too.

## A3 – A6: Layout, DRC, LVS, post-layout simulation (KLayout) · coming soon

{: .untested }
These sessions will use **KLayout** and are being written. Check back before the workshop.

| Session | What you will do | Time |
|---|---|---|
| A3 Layout | draw the two transistors and the wires that go on the silicon | 60 min |
| A4 DRC | check the layout against the factory rules (width, spacing, overlap) | 30 min |
| A5 LVS | check that the layout is the same circuit as the schematic | 30 min |
| A6 Post-layout simulation | add the wire capacitances from the layout and simulate again: a little slower | 30 min (demo) |

Meanwhile, go to [4. The counter on your laptop](digital.html): there KLayout already shows you a finished chip layout.

---

## Catch up: load the finished files

The finished schematic and testbench (A1 + A2):
[inverter_finished.zip]({{ '/assets/files/workshop/inverter_finished.zip' | relative_url }}).

In a terminal **inside the tools desktop**:

    cd /foss/designs
    wget -N https://codholic.github.io/open-chip-flow/assets/files/workshop/inverter_finished.zip
    unzip -o inverter_finished.zip

What it does: downloads the zip into your designs folder and unpacks it into `/foss/designs/inverter`.

{: .fail }
`unzip -o` **overwrites** your own files in `inverter/` that have the same name. To only look at the finished
files and keep yours, unpack into another folder instead:
`mkdir -p /foss/designs/ref && cd /foss/designs/ref && unzip -o ../inverter_finished.zip`
