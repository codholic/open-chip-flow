---
title: 3b. Layout (KLayout)
parent: Inverter flow
grand_parent: Open Source Chip Design flow
nav_order: 3.5
---

# 3b. Inverter layout (KLayout)

The same layout as [3. Layout (Magic)](layout.html), drawn in **KLayout** instead. KLayout is easier to use with a trackpad in the browser desktop, and it is the layout tool of the [workshop](../workshop/).
Goal: the PMOS (W=2) and NMOS (W=1, both L=0.15) from the schematic, placed as sky130 PCells, then wired with metal.

All commands run in the **terminal inside the tools desktop**.

{: .why }
This page grows step by step as I do the layout. Steps below are done and tested; wiring, DRC and LVS follow.

## Step 3b.1: Make a netlist KLayout can import

KLayout's sky130 package can read a SPICE netlist and place every transistor for you. Start from the LVS netlist made earlier:

    mkdir -p /foss/designs/inverter/klayout
    cd /foss/designs/inverter/klayout
    cp ../lvs/inverter.spice ./
    nano inverter.spice

Add ` m=1` to the end of **each** transistor line, then save (`Ctrl+O`, Enter, `Ctrl+X`). The file should read:

    .subckt inverter VDD in out GND
    *.PININFO VDD:B GND:B in:I out:O
    XM1 out in VDD VDD sky130_fd_pr__pfet_01v8 L=0.15 W=2 nf=1 m=1
    XM2 out in GND GND sky130_fd_pr__nfet_01v8 L=0.15 W=1 nf=1 m=1
    .ends

Forgot `m=1`? Import Netlist then prints:

    Reading Spice netlist: /foss/designs/inverter/klayout/inverter.spice
    Error: Unknown subckt "inverter"
    Error: Unknown subckt "inverter"
    Error: Unknown subckt nf=1
    Error: Unknown subckt nf=1

{: .fail }
The importer recognizes a transistor only if its line has **all four** of `L=`, `W=`, `nf=` and `m=`. Without `m=` it treats the line as a subcircuit call named after its last word (`nf=1`), which does not exist. A netlist exported by Xschem does not work as it is either: it writes `mult=1` (not `m=1`) and comments out the `.subckt` line.

## Step 3b.2: Open KLayout and make a new layout

    klayout -e &

What it does: opens KLayout in **edit** mode (`-e`; without it KLayout only views). The `&` gives the terminal back.
The sky130 technology is already known to KLayout (`$KLAYOUT_PATH` points to the PDK's `klayout` folder); the terminal shows `Loaded sky130 PCells.`

1. **File → New Layout**.
2. **Technology**: `sky130A`. **Top cell**: `inverter`. **OK**.

<!-- figure pending: ![KLayout New Layout window: technology sky130A, top cell inverter]({{ '/assets/img/inverter/3b-2-new-layout.png' | relative_url }}) -->

{: .fail }
Do this **before** importing. The importer puts the transistors into the top cell; without one it stops with `'NoneType' object has no attribute 'insert'`.

## Step 3b.3: Import the netlist

1. Menu **Efabless sky130 → Import Netlist**.
2. Choose `inverter.spice` (in `/foss/designs/inverter/klayout`).

You should see: the terminal (and **Macros → Macro Development** console) prints `Creating PCell 'pfet'` with `w: 2.0` and `Creating PCell 'nfet'` with `w: 1.0`, and no `Error` lines. The layout shows two orange boxes labeled `skywater130.pfet(L=0.150,W=2.000)` and `skywater130.nfet(L=0.150,W=1.000)`.

<!-- figure pending: ![After import: two cell outlines for the pfet and nfet]({{ '/assets/img/inverter/3b-3-imported.png' | relative_url }}) -->

{: .why }
Only outlines? The transistors are **instances**: cells placed inside `inverter`, one level down. KLayout shows only the top level until you ask for more.

## Step 3b.4: Show the transistors

Press `*` (or **Display → Full Hierarchy**), then `F2` to zoom to fit.

You should see: each transistor drawn in full: green diffusion with contacts on source and drain, red poly gate with its contact on top, the PMOS inside an n-well, and a **guard ring** (tap, light yellow) around each one: the body connection.

![Full hierarchy: PMOS (W=2, left) and NMOS (W=1, right), each with its guard ring]({{ '/assets/img/inverter/3b-4-full-hierarchy.png' | relative_url }})

To change a transistor later: double-click it; its PCell parameters (W, L, nf, guard ring, gate contact position) open for editing.
Hover over a shape and read the status bar at the bottom to learn which layer it is.

## Next

Move the PMOS above the NMOS, wire `in`, `out`, `VDD`, `GND`, then DRC and LVS in KLayout. *(coming as I do it)*
