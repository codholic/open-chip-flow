---
title: "4. Dig deeper: counter with LibreLane on your laptop"
parent: One-hour workshop
grand_parent: Open Source Chip Design flow
nav_order: 4
---

# Dig deeper: the digital counter on your own laptop

The same 8-bit counter as in the [hands-on](hands-on.html), but now **you** run every tool on your own laptop,
instead of GitHub doing it for you. You need the tools from [3. Tools on your laptop](before.html).

In analog you drew every transistor. In digital you **describe what the circuit does** in Verilog, and the tools do
the rest: pick the logic gates from the sky130 standard-cell library, place them, connect them, and check the result.
The output is a **GDS** file: the layout you would send to the factory.

Design: an 8-bit counter. Folder (inside the tools): `/foss/designs/workshop/counter`.
Time: about 75 minutes.

Tested 2026-11-29 on IIC-OSIC-TOOLS (LibreLane 3.1, sky130A): simulation PASS, layout flow in 57 s,
0 DRC errors, LVS clean, no timing violations.

## B1: Get the design files · 5 min

In a terminal **inside the tools desktop**:

    mkdir -p /foss/designs/workshop && cd /foss/designs/workshop
    wget -N https://codholic.github.io/open-chip-flow/assets/files/workshop/counter.zip
    unzip -o counter.zip
    cd counter
    ls -R

What it does: downloads three small files and moves into the design folder.

You should see:

    .:
    config.json  src

    ./src:
    counter_tb.v  counter.v

(The zip: [counter.zip]({{ '/assets/files/workshop/counter.zip' | relative_url }}). You can also type the files
yourself from below with any editor inside the tools, e.g. `gedit src/counter.v &`.)

## B2: Read the design · 10 min

`src/counter.v`, the circuit:

```verilog
// 8-bit counter: counts up by 1 on every clock edge.
// rst = 1 sets it back to 0. en = 0 holds the value.
module counter (
    input  wire       clk,
    input  wire       rst,
    input  wire       en,
    output reg  [7:0] count
);
    always @(posedge clk) begin
        if (rst)
            count <= 8'd0;
        else if (en)
            count <= count + 8'd1;
    end
endmodule
```

| Line | Meaning |
|---|---|
| `input` / `output` | the pins of the block |
| `reg [7:0] count` | 8 bits that **remember** their value: these become 8 flip-flops |
| `always @(posedge clk)` | do this at every rising edge of the clock |
| `count <= count + 1` | the adder: becomes logic gates |

`src/counter_tb.v`, the testbench: makes a 100 MHz clock, releases reset, lets the counter run for 10 clock edges,
stops it, and checks that `count` is 10. It is only for simulation: it does not go on the chip.

## B3: Simulate · 15 min

    iverilog -o counter_sim src/counter_tb.v src/counter.v
    vvp counter_sim

What it does: `iverilog` compiles the Verilog into a simulation, `vvp` runs it.

You should see:

    VCD info: dumpfile counter.vcd opened for output.
    PASS: count = 10

Now look at the waves:

    gtkwave counter.vcd &

In GTKWave: in the left panel click `counter_tb`, then select `clk`, `rst`, `en`, `count[7:0]` → **Append**
(or drag them into the Signals area). Press the **Zoom Fit** button (magnifier with a square).

You should see: `count` goes 0, 1, 2, … 10 while `en` is high, then stays at 10.

{: .fail }
`FAIL: count = ...`? Something in `counter.v` changed. Download the zip again (B1).

## B4: The layout settings: `config.json` · 5 min

```json
{
  "DESIGN_NAME": "counter",
  "VERILOG_FILES": "dir::src/counter.v",
  "CLOCK_PORT": "clk",
  "CLOCK_PERIOD": 10,
  "FP_SIZING": "absolute",
  "DIE_AREA": [0, 0, 100, 100],
  "PL_TARGET_DENSITY_PCT": 50
}
```

| Setting | Meaning |
|---|---|
| `DESIGN_NAME` | the top module in the Verilog |
| `VERILOG_FILES` | the circuit only, **not** the testbench (`dir::` = relative to this folder) |
| `CLOCK_PERIOD` | 10 ns = 100 MHz. The tools check every path is fast enough for this |
| `DIE_AREA` | the chip block is 100 µm × 100 µm |
| `PL_TARGET_DENSITY_PCT` | how tightly the cells are packed (50 %) |

The PDK (sky130A) and the cell library (`sky130_fd_sc_hd`) come from your `.designinit`, set up in [3. Tools on your laptop](before.html#s2-choose-the-sky130-pdk).

## B5: Make the layout (LibreLane) · 10 min

    librelane config.json

What it does: runs about 75 steps in one go, from Verilog to a finished, checked layout:

| Stage | What happens |
|---|---|
| Synthesis (Yosys) | Verilog → a netlist of sky130 standard cells (flip-flops, adders, gates) |
| Floorplan | sets the block size, the pins and the power rails |
| Placement | puts every cell on a row |
| Clock tree | buffers the clock so it reaches all flip-flops at the same time |
| Routing | draws the metal wires between the cells |
| Signoff | DRC, LVS, timing (OpenSTA), writes the GDS |

You should see: many lines scroll by (yellow **WARNING**s are normal here), and at the end **`Flow complete.`**
It took 57 s on my MacBook; expect 1–5 minutes on a laptop.

Each run makes a new folder `runs/RUN_<date>_<time>/`. The results are in its `final/` folder; the layout is `final/gds/counter.gds`.

{: .fail }
**Killed**, or the laptop freezes: not enough memory for Docker. Close other programs and run it again.
On Windows, Docker gets half your RAM by default; an 8 GB laptop is the minimum.

## B6: Check and view the result · 20 min

**Is it clean?**

    grep -E "^(klayout__drc_error__count|design__lvs_error__count|timing__setup_vio__count|timing__hold_vio__count|design__instance__count__stdcell)," runs/*/final/metrics.csv

You should see:

    timing__hold_vio__count,0
    timing__setup_vio__count,0
    design__instance__count__stdcell,142
    klayout__drc_error__count,0
    design__lvs_error__count,0

| Number | Meaning |
|---|---|
| DRC errors = 0 | the layout follows all factory rules |
| LVS errors = 0 | the layout is the same circuit as the synthesized netlist |
| setup / hold violations = 0 | every path is fast enough for 100 MHz, and none is too fast |
| 142 cells | the logic: 8 flip-flops, the adder and buffers. (Fill and tap cells come on top of this.) |

{: .why }
`grep` only prints the lines that match. With more than one run in `runs/`, you get the numbers of each run.

**See the chip:**

    librelane --last-run --flow openinklayout config.json

What it does: opens the final layout of the last run in KLayout, with the sky130 layer colours.

You should see: the counter layout, like this picture (LibreLane also saves it as `final/render/counter.png`):

![Final layout of the 8-bit counter in sky130: rows of standard cells with power stripes, metal wires between them, and the pins on the edges]({{ '/assets/img/workshop/b6-counter-layout.png' | relative_url }})

In KLayout: mouse wheel = zoom in and out, right-drag = zoom to a box. In the **Layers** list on the right,
double-click a layer to hide or show it, for example to see only the metal wires.

{: .why }
Most of the area is **filler** cells (they keep the rows continuous) because the block is bigger than the logic needs.
The logic itself is the denser patches near the pins.

## B7: Try it yourself · 10 min

Change one thing, run `librelane config.json` again, and compare the numbers from B6:

- Make it a **16-bit** counter: in `counter.v` change `[7:0]` to `[15:0]` and `8'd` to `16'd`. How many cells now?
- Make it **faster**: set `"CLOCK_PERIOD": 2` (500 MHz). Any timing violations?
- Make the block **smaller**: `"DIE_AREA": [0, 0, 50, 50]`. Does it still fit?

{: .why }
A run that fails is part of the lesson: the log tells you *why* (e.g. "utilization too high"), and that is how
real designers find the limits of their design.

**You turned Verilog into a chip layout.** 🎉

## Where to go next

- [Tiny Tapeout](https://tinytapeout.com): put your own small digital design on a **real chip**, shared with
  hundreds of other designs, for a low price. Uses the same flow.
- [LibreLane documentation](https://librelane.readthedocs.io): all the settings in `config.json`.
- [HDLBits](https://hdlbits.01xz.net): learn Verilog with small exercises in the browser.
- [Zero to ASIC](https://www.zerotoasiccourse.com/): full courses on open-source chip design.
- The rest of this site: the [inverter flow](../inverter/) in detail and the [analog CMOS notes](../analog-cmos/).
