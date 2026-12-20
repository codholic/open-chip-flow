---
title: "2. Hands-on: your chip in the browser"
parent: One-hour workshop
grand_parent: Open Source Chip Design flow
nav_order: 2
---

# Hands-on: make your chip layout in the browser
{: .no_toc }

You write a small circuit in Verilog: an **8-bit counter**. GitHub's computers then run the open-source chip tools
(Yosys, OpenROAD, LibreLane) with the **SkyWater SKY130** PDK and build the layout of your chip.
At the end you zoom into your own logic gates and wires, in 2D and 3D.

**What you need:** a laptop with a web browser (Chrome, Edge, Firefox or Safari) and a free GitHub account.
**Nothing to install.** Windows, macOS and Linux all work the same way.
Time: about 30 minutes, of which about 5 minutes is waiting for the build.

Tested 2026-12-13 on GitHub (template `ttsky-verilog-template`, SKY130): all checks green (gds, precheck, gl_test, viewer, test, docs), build 4–5 minutes.

{: .why }
This is the real thing. The repository you make is the **Tiny Tapeout submission template**: the same files,
tools and checks that put designs on real chips. Submitting it to a shuttle later is one extra step.

1. TOC
{:toc}

---

## Step 1: Sign in to GitHub · 2 min

Open <https://github.com> and sign in.

No account yet? Click **Sign up**, enter your email, a password and a username, and **confirm the email**
(GitHub sends you a code). Your username becomes part of your chip's web address, so pick one you like.

{: .fail }
**Not verified?** New accounts that have not confirmed their email cannot run the build (Actions). Check your inbox
(and the spam folder) for the email from GitHub first.

## Step 2: Copy the Tiny Tapeout template · 2 min

1. Open <https://github.com/TinyTapeout/ttsky-verilog-template>.
2. Click the green **Use this template** button (top right), then **Create a new repository**.
3. **Owner**: you. **Repository name**: `my-first-chip`.
4. Keep it **Public**. Click **Create repository**.

What it does: makes your own copy of the project, with all its files, under your account.

You should see: your new repository `your-username/my-first-chip`, with folders `src`, `test`, `docs` and the file `info.yaml`.

| File | What it is |
|---|---|
| `src/project.v` | **your circuit**, in Verilog |
| `test/test.py` | a test that checks the circuit does the right thing |
| `info.yaml` | your chip's name, your name, and a short description |
| `src/config.json` | settings for the layout tools (don't change it today) |

{: .why }
**Why public?** On a free account, GitHub runs the build for free and shows your chip's web page only for public
repositories. Open source is the point: anyone can see your chip.

## Step 3: Turn on Actions and Pages · 2 min

GitHub **Actions** runs the chip tools for you. GitHub **Pages** shows the 3D viewer of your chip.

1. Click the **Actions** tab. If you see a green button like **I understand my workflows, go ahead and enable them**, click it.
2. Click the **Settings** tab → **Pages** (left menu).
3. Under **Build and deployment** → **Source**, choose **GitHub Actions**.

{: .why }
**Red crosses already?** Making the copy started a first set of runs called **Initial commit**. `gds` and `docs`
fail there, which is normal: `gds` says *Project title cannot be empty*, because `info.yaml` is still empty
(you fill it in Step 4). Runs by **dependabot[bot]** (for example *Bump pytest ...*, on a branch called `dependabot/...`) come from GitHub's
update robot: it opens its own pull request, which starts more runs. Ignore them all.
**Rule: only look at runs with the blue tag `main` and your own commit message.**

## Step 4: Put your name on the chip · 4 min

### 4a: `info.yaml`

1. Go back to the **Code** tab and click `info.yaml`.
2. Click the **pencil** icon (Edit this file), top right of the file.
3. Select all (**Ctrl + A**, on a Mac **Cmd + A**), delete, paste this, and put **your name** in `author`:

```yaml
# Tiny Tapeout project information
project:
  title:        "My first chip: 8-bit counter"
  author:       "Your Name"
  discord:      ""
  description:  "Counts up on every clock while input 0 is on"
  language:     "Verilog"
  clock_hz:     50000000
  tiles: "1x1"
  top_module:  "tt_um_example"
  source_files:
    - "project.v"

pinout:
  # Inputs
  ui[0]: "count enable"
  ui[1]: ""
  ui[2]: ""
  ui[3]: ""
  ui[4]: ""
  ui[5]: ""
  ui[6]: ""
  ui[7]: ""

  # Outputs
  uo[0]: "count bit 0"
  uo[1]: "count bit 1"
  uo[2]: "count bit 2"
  uo[3]: "count bit 3"
  uo[4]: "count bit 4"
  uo[5]: "count bit 5"
  uo[6]: "count bit 6"
  uo[7]: "count bit 7"

  # Bidirectional pins
  uio[0]: ""
  uio[1]: ""
  uio[2]: ""
  uio[3]: ""
  uio[4]: ""
  uio[5]: ""
  uio[6]: ""
  uio[7]: ""

# Do not change!
yaml_version: 6
```

Then click **Commit changes...** → **Commit changes**.

| Field | Meaning |
|---|---|
| `title`, `author`, `description` | your chip's name and yours: they appear in the chip's datasheet |
| `clock_hz` | the clock you plan to use: 50 MHz |
| `tiles: "1x1"` | the size: one tile, about 160 × 100 µm |
| `top_module` | the name of the Verilog module that is the chip (Step 5b) |
| `pinout` | what each pin does: the datasheet shows it, and the check fails if it is empty |

{: .fail }
Keep the **spaces at the start** of each line and the **quotes**. YAML files break if the indentation changes.

### 4b: `docs/info.md`

This page becomes your project's page in the chip's datasheet. Open folder `docs` → `info.md` → pencil icon,
select all, delete, and paste:

```markdown
## How it works

An 8-bit counter. While input 0 (ui_in[0]) is 1, it adds 1 on every rising clock edge.
The count is shown on the 8 outputs (uo_out). Reset sets it to 0.

## How to test

Reset the chip, set input 0 to 1 and give clock pulses: the outputs count 0, 1, 2, ...
Set input 0 to 0 and the count stays.

## External hardware

None.
```

**Commit changes...** → **Commit changes**.

{: .why }
The `docs` check fails if *How it works* or *How to test* still has the template's placeholder text.

## Step 5: Write your circuit and its test · 6 min

You change two files. Do the **test first**, then the circuit.

### 5a: The test (`test/test.py`)

Go to **Code** → folder `test` → `test.py` → pencil icon. Select everything (**Ctrl + A**, on a Mac **Cmd + A**),
delete it, and paste this:

```python
# SPDX-FileCopyrightText: © 2024 Tiny Tapeout
# SPDX-License-Identifier: Apache-2.0

import cocotb
from cocotb.clock import Clock
from cocotb.triggers import ClockCycles, FallingEdge


@cocotb.test()
async def test_counter(dut):
    # 100 kHz clock
    cocotb.start_soon(Clock(dut.clk, 10, unit="us").start())

    # Reset for 5 clocks
    await FallingEdge(dut.clk)
    dut.ena.value = 1
    dut.ui_in.value = 0
    dut.uio_in.value = 0
    dut.rst_n.value = 0
    await ClockCycles(dut.clk, 5)
    await FallingEdge(dut.clk)
    assert dut.uo_out.value == 0, "after reset the count should be 0"

    # Switch on ui_in[0]: count 10 clocks
    dut.rst_n.value = 1
    dut.ui_in.value = 1
    await ClockCycles(dut.clk, 10)
    await FallingEdge(dut.clk)
    dut._log.info(f"count = {int(dut.uo_out.value)}")
    assert dut.uo_out.value == 10, "after 10 clocks the count should be 10"

    # Switch off ui_in[0]: the count must stay
    dut.ui_in.value = 0
    await ClockCycles(dut.clk, 5)
    await FallingEdge(dut.clk)
    assert dut.uo_out.value == 10, "with ui_in[0] = 0 the count should hold"
```

**Commit changes...** → **Commit changes**.

What it does: resets the counter, lets it count for 10 clock ticks, and checks the output is 10. Then it switches
counting off and checks the value stays at 10.

### 5b: The circuit (`src/project.v`)

**Code** → folder `src` → `project.v` → pencil icon. Select all, delete, paste this, and **change `Your Name`** on line 2:

```verilog
/*
 * Copyright (c) 2026 Your Name
 * SPDX-License-Identifier: Apache-2.0
 */

`default_nettype none

// My first chip: an 8-bit counter.
// Switch ui_in[0] on and it counts up by 1 on every clock edge.
// Its value is shown on the 8 output pins uo_out.
module tt_um_example (
    input  wire [7:0] ui_in,    // 8 input pins
    output wire [7:0] uo_out,   // 8 output pins
    input  wire [7:0] uio_in,   // 8 in/out pins (not used here)
    output wire [7:0] uio_out,
    output wire [7:0] uio_oe,
    input  wire       ena,      // always 1, ignore it
    input  wire       clk,      // clock
    input  wire       rst_n     // reset: 0 = reset
);

  reg [7:0] count;              // 8 flip-flops that remember the count

  always @(posedge clk) begin
    if (!rst_n)
      count <= 8'd0;            // reset: back to 0
    else if (ui_in[0])
      count <= count + 8'd1;    // count up by 1
  end

  assign uo_out  = count;       // show the count on the output pins
  assign uio_out = 0;           // the in/out pins are not used
  assign uio_oe  = 0;

  // tell the tools the unused inputs are unused on purpose
  wire _unused = &{ena, ui_in[7:1], uio_in, 1'b0};

endmodule
```

**Commit changes...** → write a message like `My counter` → **Commit changes**.

(Copy trouble? The two files are also here: [project.v]({{ '/assets/files/workshop/tt/project.v' | relative_url }}) ·
[test.py]({{ '/assets/files/workshop/tt/test.py' | relative_url }}).)

| Line | What it becomes on the chip |
|---|---|
| `reg [7:0] count` | 8 **flip-flops**: tiny memories, one per bit |
| `always @(posedge clk)` | everything inside happens at each rising edge of the clock |
| `count + 8'd1` | an **adder**: made of logic gates |
| `if (!rst_n)` | reset: when the reset pin is 0, the count goes back to 0 |
| `assign uo_out = count` | wires from the flip-flops to the 8 output pins |

{: .why }
**Why these pin names?** Every Tiny Tapeout design has the same pins: 8 inputs `ui_in`, 8 outputs `uo_out`,
8 in/out pins `uio_*`, plus `clk` and `rst_n`. That is how hundreds of designs share one chip.

## Step 6: Watch the tools build your chip · 5–10 min

Click the **Actions** tab. Each commit started new runs; the newest are at the top. Click the newest **gds** run with the tag **`main`** and your message `My counter` (skip anything by `dependabot[bot]`).

You should see: a chain of jobs. Click **gds** to watch the log scroll by. In this job the tools:

| Stage | What happens |
|---|---|
| Synthesis (Yosys) | Verilog → a netlist of SKY130 logic gates and flip-flops |
| Floorplan | the block size (one Tiny Tapeout tile, about 160 × 100 µm), pins, power lines |
| Placement | every gate gets its place in a row |
| Clock tree | buffers so the clock reaches all 8 flip-flops at the same time |
| Routing | the metal wires between the gates |
| Checks | DRC (factory rules), LVS (layout = netlist), timing |

After about 5–10 minutes all jobs have a **green tick**: `gds`, `precheck`, `gl_test` (your test, run on the real gates) and `viewer`.

{: .why }
**While you wait:** this is the same flow as an industry digital flow, run by free tools on a free server. A red
cross on an **older** run (from Step 4 or 5a) is normal: at that point the test and the circuit did not match yet.
Only the newest run counts.

## Step 7: See your chip · 5 min

### 3D: your chip's own web page

Open `https://<your-username>.github.io/my-first-chip/` in a new tab (put in your GitHub username).
It jumps to the Tiny Tapeout **3D viewer** within a second.

If it does not jump, open the viewer directly with your file (change `your-username`):

    https://gds-viewer.tinytapeout.com/?pdk=sky130A&model=https://your-username.github.io/my-first-chip/tinytapeout.oas

You should see: your chip in 3D after a few seconds.

| To | Do |
|---|---|
| turn the chip | drag with the mouse or trackpad |
| zoom | scroll, or pinch on the trackpad |
| move sideways | right-drag, or two-finger drag |
| see under the metal | untick metal layers in the **layer list** on the right |

The layers stack up: silicon (diffusion) at the bottom, then poly (the transistor gates), then the metal wires.

{: .why }
**Is this really my chip?** Yes. The viewer is a free web app from Tiny Tapeout, but what it shows is **your** layout:
the file `tinytapeout.oas` that **your** `gds` job built from **your** Verilog, and your `viewer` job put on **your**
GitHub Pages. Look at the address: `model=` points to your own file. Change the Verilog, commit, and the 3D view changes too.

### 2D picture and the list of gates

1. Go back to the run page (Actions → your newest **gds** run) and stay on **Summary**.
2. In a narrow window GitHub may open the job list as a panel: close it with **✕**.
3. **Scroll down past the job boxes** (`gds` → `precheck`, `gl_test`, `viewer`). Below them each job has a report.

You should see, in the **gds** report: the **cell usage** table (how many of each SKY130 cell: flip-flops `dfxtp`,
adder gates, buffers, **fill** and **tap** cells) and a **2D picture** of your layout.
Picture missing? At the very bottom, **Artifacts** → `gds_render` downloads it as a PNG.

![2D layout of the 8-bit counter in one Tiny Tapeout tile: the logic is the small cluster at the top centre next to the pins; the rest of the tile is rows of fill and tap cells]({{ '/assets/img/workshop/hands-on-2d-render.png' | relative_url }})

*My run (2026-12-13). The logic (8 flip-flops, the adder, buffers) is the small cluster at the **top centre**, close to
the pins on the top edge. Everything else is rows of **fill** and **tap** cells: one tile is much bigger than this
small design needs.*

**🎉 That is your chip.** Real layout, real factory rules, made from your Verilog.

{: .why }
Your 3D page stays online. Send the link to your friends.

## If it fails

| What you see | Fix |
|---|---|
| The Actions tab shows no runs | Step 3: enable the workflows. Then make any small commit (e.g. add a word to `docs/info.md`). |
| `viewer` failed: Pages not enabled, or "Multiple artifacts named github-pages" | Step 3: set Pages → Source → **GitHub Actions**. Then on the run page click **Re-run all jobs**. |
| `test` or `gl_test` failed | Open the failed job: the `assert` message says what went wrong. Check you pasted **both** files from Step 5. |
| `gds` failed in synthesis or lint | A typo in `project.v`. Open the log, find the first `Error` and the line number. Paste the file again. |
| `docs` failed: *Please fill in the 'pinout' section* | Step 4a: paste the whole `info.yaml` again (it has the pinout). |
| `docs` failed: *Missing 'How it works' section* | Step 4b: replace the placeholder text in `docs/info.md`. |
| `gds` failed: *Project title cannot be empty* | Step 4a: fill in `title`, `author`, `description` in `info.yaml`. |
| The run waits in **Queued** | Many people are building at the same time. It will start; give it a few minutes. |

---

## More time? Make it yours

**Count down instead of up.** In `src/project.v` change `count + 8'd1` to `count - 8'd1` and commit.

The `gl_test` job now **fails**: the test still expects 10, but counting down from 0 gives 255, 254, ... 246.
That is exactly what a test is for. Now fix the test: in `test/test.py` change both `== 10` to `== 246`, commit,
and everything goes green again.

More ideas: count by 2; use `ui_in[1]` to choose up or down; show the count only when `ui_in[2]` is on.

## Next steps

- **Do it again at home** with this page, at your own pace.
- **Look at the layout in KLayout** on your own laptop: on the run's Summary page, scroll to **Artifacts** and
  download the zip; the GDS file is inside. Then follow [3. Tools on your laptop](before.html).
- **Get it made for real**: rename the module to `tt_um_<yourname>_counter` in `src/project.v`, `info.yaml`
  (`top_module`) and `test/tb.v`, then submit at [app.tinytapeout.com](https://app.tinytapeout.com) when a shuttle is open.
  See [the slides](slides.html) for options and deadlines.
- **Learn more Verilog**: [HDLBits](https://hdlbits.01xz.net), [Tiny Tapeout digital design lessons](https://tinytapeout.com/digital_design/).
