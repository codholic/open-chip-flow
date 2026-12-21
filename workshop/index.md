---
title: One-hour workshop
parent: Open Source Chip Design flow
nav_order: 1
has_children: true
---

# One-hour workshop: make your own chip with open-source tools

In one hour you get the big picture of **open-source chip design** and then make a **real chip layout yourself**,
in your web browser, from a few lines of Verilog.

- **Nothing to install.** You need a laptop with a web browser and a free [GitHub](https://github.com) account.
- **Windows, macOS and Linux** all work the same way.
- **Couldn't keep up?** Everything is on these pages: do it again at home at your own pace.

{: .why }
**Before you come:** make a GitHub account at [github.com](https://github.com) and **confirm your email**.
That saves 5 minutes in the workshop, and GitHub only runs the build for accounts with a confirmed email.

## The hour

| Time | What | Page |
|---|---|---|
| 0:00 – 0:20 | **The open-source chip world:** how a chip is made, open PDKs and tools, the community worldwide and in Bangladesh, competitions, how to get your own chip made | [1. Slides](slides.html) |
| 0:20 – 0:50 | **Hands-on:** write an 8-bit counter in Verilog; GitHub runs the open-source tools on SKY130; you open your chip layout in 2D and 3D | [2. Hands-on](hands-on.html) |
| 0:50 – 1:00 | Questions, and what to do next | [Next steps](hands-on.html#next-steps), [6. Competitions](competitions.html) |

## Dig deeper (after the workshop)

For anyone who wants more. These run the tools **on your own laptop** (in Docker) instead of on GitHub's computers.

| # | Page | What you do | Time |
|---|---|---|---|
| 3 | [Tools on your laptop](before.html) | install all the chip tools and the SKY130 PDK (Windows, macOS, Linux) | 1–2 hours, mostly download |
| 4 | [Counter with LibreLane](digital.html) | the same counter: simulate it, run the full layout flow yourself, open it in KLayout | about 1 hour |
| 5 | [Analog inverter](analog.html) | draw a circuit transistor by transistor: schematic, simulation, layout, checks | a few hours |

## Competitions you can join

**26 chip design competitions**, most free and online, several make your chip for real:
[6. Competitions](competitions.html) (list by Fazlay Elahi, AUST).

## How long does it take to design a chip?

| | Your first time | Computer time |
|---|---|---|
| **Digital** 8-bit counter, Verilog → layout | 30 minutes in the hands-on | 5–10 minutes on GitHub, about 1 minute on a laptop |
| **Analog** inverter, schematic → checked layout | a few hours | seconds per step |

A **real** chip block (a processor, an amplifier, an ADC) takes weeks to months, mostly for design choices and
checking. The steps are the same as today. They just get bigger.

{: .why }
Digital is fast because you write **what** the circuit should do and the tools pick the gates, place them and draw
the wires. In analog you place every transistor and wire yourself.

## Tools used

| Tool | What it does |
|---|---|
| [Tiny Tapeout template](https://github.com/TinyTapeout/ttsky-verilog-template) | the project you copy in the hands-on, and the way to get it made on a real chip |
| [SKY130](https://github.com/google/skywater-pdk) | open PDK of SkyWater's 130 nm process: device models, layout rules, standard cells |
| Yosys, OpenROAD, [LibreLane](https://github.com/librelane/librelane) | the automatic Verilog → layout flow (run by GitHub in the hands-on) |
| cocotb, Icarus Verilog | test the Verilog |
| [IIC-OSIC-TOOLS](https://github.com/iic-jku/iic-osic-tools) | all tools and PDKs in one Docker container, for your laptop (Dig deeper) |
| Xschem, ngspice, KLayout | schematics, circuit simulation, layout (Dig deeper) |
