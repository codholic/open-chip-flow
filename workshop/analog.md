---
title: "A. Analog: inverter"
parent: One-day workshop
nav_order: 2
---

# Part A: analog inverter, schematic to post-layout

A CMOS inverter is one PMOS and one NMOS. It is the smallest circuit that goes through **every step** a real analog
chip goes through. Each session below says what to do, links to the detailed steps, and ends with a
**checkpoint**: what you should have before moving on.

Design folder (inside the tools): `/foss/designs/inverter`, with `xschem/` and `mag/`.

{: .why }
**Fell behind? No problem.** At every checkpoint you can load the finished files and carry on with the
next session. See [Catch up](#catch-up-load-the-finished-files) at the bottom.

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
This is the most important check of the day: if the schematic is wrong, everything after it is wrong too.

## A3: Layout (Magic) · 60 min

Now draw the real shapes that go on the silicon: the two transistors from the sky130 device generator, lined up,
then wired with a script.

Follow: [3. Inverter layout](../inverter/layout.html), Steps 3.1 – 3.4.

| Key | In Magic (mouse over the layout window) |
|---|---|
| left click / right click | set the corners of the white box |
| `V` | zoom to see everything |
| `Z` / `Shift + Z` | zoom in to the box / zoom out |
| `S` | select what is under the cursor |
| `M` | move the selection to the cursor |

{: .fail }
The wiring script `wire_inverter.tcl` uses fixed positions. If your transistors are not placed exactly as in
Steps 3.2 – 3.3, the wires land in the wrong place. Then [catch up](#catch-up-load-the-finished-files) and
continue from A4 with the finished layout.

**Checkpoint A3:** `mag/inverter.mag` shows both transistors with wires for `in`, `out`, `VDD`, `GND`.

## A4: DRC · 30 min

DRC (design rule check) checks the layout against the factory's rules: minimum widths, spacings, overlaps.
A chip with DRC errors can't be made.

Follow: [4. DRC](../inverter/drc.html).

**Checkpoint A4:** the box at the top of the layout window shows **DRC=0**.

## A5: LVS · 30 min

LVS (layout vs schematic) checks that the shapes you drew make the **same circuit** as your schematic:
same transistors, same sizes, same connections.

Follow: [5. LVS](../inverter/lvs.html), Steps 5.1 – 5.3.

**Checkpoint A5:** the last line says **Circuits match uniquely.**

## A6: Post-layout simulation · 30 min (instructor demo)

Real wires add small capacitances (parasitics) that the schematic doesn't have. Extract them from the layout,
then simulate the schematic and the layout side by side: the layout is a little **slower**.

Follow: [6. Post-layout simulation](../inverter/pex.html). The instructor shows it. If you are ahead, try it:
the testbench `xschem/tb_inverter_pex.sch` is in the [catch-up files](#catch-up-load-the-finished-files).

**Result:** falling delay 48.8 → 51.9 ps, rising delay 57.7 → 61.5 ps (schematic → layout), about 6 % slower.

**You took one circuit through the full analog flow.** 🎉 Go to [Part B: digital](digital.html).

---

## Catch up: load the finished files

The finished inverter (schematics, testbenches, layout and scripts):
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

Tested: from these files alone, Magic gives DRC = 0 and LVS gives *Circuits match uniquely*.
