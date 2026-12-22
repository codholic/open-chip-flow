---
title: "Ch. 2: Basic MOS Device Physics"
parent: Design of Analog CMOS IC notes
nav_order: 2
---

# Ch. 2: Basic MOS Device Physics

Reading notes on Chapter 2 of Prof. Razavi's *Design of Analog CMOS Integrated Circuits*, 2nd ed. [[1]](#references).
Section numbers and page numbers refer to that book. **In progress:** §2.1 done.
{: .fs-3 }

## Big picture

Two extremes for learning IC design: start from quantum mechanics and work up, or treat each transistor as a
black box of terminal voltages and currents. Neither works well; this chapter takes the middle road and covers
just enough MOSFET physics to build a **circuit model** of the device [1, p. 7].

- Device knowledge matters **more in analog than in digital**: analog transistors are not simple switches, and
  their second-order effects directly set the performance.
- Each new technology generation makes those effects **more significant**, and the designer must decide which
  ones can be neglected.
- Roadmap: structure → I/V characteristics → second-order effects (body effect, channel-length modulation,
  subthreshold conduction) → parasitic capacitances → small-signal model → SPICE model. Chapter 17 comes back
  to the device after the circuit chapters.

## 2.1 General considerations

### 2.1.1 MOSFET as a switch

The simplest view: an n-type MOSFET has three terminals, gate (G), source (S) and drain (D). S and D are
interchangeable because the device is symmetric. As a switch, it **connects** S and D when V<sub>G</sub> is
high and **isolates** them when V<sub>G</sub> is low [1, §2.1.1, pp. 7–8].

<figure>
<svg viewBox="0 0 640 170" style="width:100%;max-width:640px" role="img" aria-label="Simple view of a MOS device as a gate-controlled switch between source and drain">
<g font-family="Arial, sans-serif" font-size="12" fill="#0c2340" stroke="#0c2340">
<text x="120" y="18" text-anchor="middle" stroke="none" font-weight="bold">Simple view of the device</text>
<rect x="60" y="56" width="120" height="14" fill="#b03a2e"/><line x1="120" y1="56" x2="120" y2="34" stroke-width="2"/><circle cx="120" cy="31" r="3" fill="#fff" stroke-width="1.5"/>
<text x="132" y="36" stroke="none" font-weight="bold">Gate</text>
<rect x="20" y="78" width="40" height="34" fill="#8fb3e0"/><rect x="180" y="78" width="40" height="34" fill="#8fb3e0"/>
<rect x="60" y="88" width="120" height="14" fill="#eadcc8" stroke-dasharray="3 3"/>
<text x="40" y="130" text-anchor="middle" stroke="none" font-weight="bold">Source</text><text x="200" y="130" text-anchor="middle" stroke="none" font-weight="bold">Drain</text>
<text x="120" y="99" text-anchor="middle" stroke="none" font-size="10" fill="#555">path S–D</text>
<text x="440" y="18" text-anchor="middle" stroke="none" font-weight="bold">Seen as a switch</text>
<text x="250" y="70" stroke="none">V<tspan baseline-shift="sub" font-size="9">G</tspan> low:</text>
<circle cx="370" cy="66" r="3" fill="#fff"/><line x1="370" y1="66" x2="404" y2="48" stroke-width="2"/><circle cx="410" cy="66" r="3" fill="#fff"/>
<line x1="340" y1="66" x2="367" y2="66"/><line x1="413" y1="66" x2="440" y2="66"/>
<text x="330" y="70" text-anchor="end" stroke="none">S</text><text x="448" y="70" stroke="none">D</text>
<text x="465" y="70" stroke="none" fill="#c0392b">off: S and D isolated</text>
<text x="250" y="130" stroke="none">V<tspan baseline-shift="sub" font-size="9">G</tspan> high:</text>
<circle cx="370" cy="126" r="3" fill="#fff"/><line x1="370" y1="126" x2="410" y2="126" stroke-width="2"/><circle cx="410" cy="126" r="3" fill="#fff"/>
<line x1="340" y1="126" x2="367" y2="126"/><line x1="413" y1="126" x2="440" y2="126"/>
<text x="330" y="130" text-anchor="end" stroke="none">S</text><text x="448" y="130" stroke="none">D</text>
<text x="465" y="130" stroke="none" fill="#1e8449">on: S and D connected</text>
</g>
</svg>
<figcaption><small>Claude-generated figure; concept after [1, Fig. 2.1, p. 8].</small></figcaption>
</figure>

Even this simple picture raises questions, and the rest of the chapter is about answering them
[1, §2.1.1, p. 8]:

| Question | Where it is answered |
|---|---|
| At what V<sub>G</sub> does the device turn on (the **threshold voltage**)? | §2.2.1 |
| What is the resistance between S and D when it is on, and when it is off? | §2.2.2 |
| How does that resistance depend on the terminal voltages? | §2.2.2 |
| Can the S–D path always be modeled as a simple linear resistor? | §2.2.2 |
| What limits the speed of the device? | §2.4 (capacitances) |

These are circuit-level questions, but they can only be answered from the transistor's structure and physics.

### 2.1.2 MOSFET structure

<figure>
<svg id="mos3d" style="width:100%;max-width:640px;touch-action:none" role="img" aria-label="3D view of an NMOS transistor with source, drain, gate, oxide, substrate contact and the dimensions L drawn, L eff, L D, W and t ox"></svg>
<figcaption>
<label for="mos3d-yaw"><small>Turn the view (or drag the picture):</small></label>
<input id="mos3d-yaw" type="range" min="-60" max="60" value="-28" style="vertical-align:middle;width:180px">
<br><small>NMOS in 3D. The front face is a cut through the device, so it shows the cross-section; W runs into the
page. Not to scale (the oxide is drawn far thicker). Claude-generated figure; concept after [1, Figs. 2.2–2.3,
pp. 8–9].</small>
</figcaption>
</figure>
<script src="{{ '/assets/js/mos3d.js' | relative_url }}"></script>

**What it is made of** (NMOS) [1, §2.1.2, p. 8]:

- **Substrate:** p-type silicon, also called the **bulk** or **body**.
- **Source and drain:** two heavily doped **n+** regions. The structure is symmetric in S and D.
- **Gate:** heavily doped (conductive) **polysilicon**, "poly". Gates were first metal (hence
  "metal-oxide-semiconductor"), and recent generations have gone back to metal.
- **Gate oxide:** a thin layer of SiO<sub>2</sub>, "oxide", that insulates the gate from the substrate.
- **Where the action is:** the substrate region right under the gate oxide (the channel).

**Dimensions:**

- **L<sub>eff</sub> = L<sub>drawn</sub> − 2L<sub>D</sub>**
  - L<sub>drawn</sub> = gate length as drawn in the layout, along the S–D path
  - L<sub>D</sub> = side diffusion: how far each S/D junction spreads under the gate during fabrication
  - L<sub>eff</sub> = effective length: the actual distance between source and drain
- **W** = width, perpendicular to L.
- **t<sub>ox</sub>** = gate oxide thickness.
- L<sub>eff</sub> and t<sub>ox</sub> strongly set the circuit performance, so each technology generation tries to
  shrink both without degrading other parameters. Typical values at the time of writing: L<sub>eff</sub> ≈ 10 nm,
  t<sub>ox</sub> ≈ 15 Å (1.5 nm).
- From here on, **L means L<sub>eff</sub>** unless stated otherwise.

**Source vs. drain** [1, p. 9]:

- Source = the terminal that **provides** the charge carriers (electrons in NMOS).
- Drain = the terminal that **collects** them.
- So as the terminal voltages change, S and D can swap roles.

**The fourth terminal: bulk (B)** [1, p. 9]:

- The substrate potential strongly affects the device, so the MOSFET is really a **four-terminal** device.
- The S/D–substrate junctions (pn diodes) must stay **reverse-biased**, so the NMOS substrate goes to the
  **most negative supply** (e.g. 0 V in a 0–1.2 V circuit).
- The connection is made through an ohmic **p+** region (the B terminal in the 3D view).

**PMOS and the n-well** [1, pp. 9–10]:

- PMOS = NMOS with every doping type flipped (p+ S/D in an n-type body).
- NMOS and PMOS must sit on the same wafer, so the PMOS gets a local substrate: an **n-well**.
- The n-well goes to the **most positive supply** (usually V<sub>DD</sub>), again to keep the junctions
  reverse-biased.
- All NMOS devices **share** the substrate; each PMOS can have its **own** n-well. Some analog circuits use this.
- Short names: NFET and PFET.
- *Nanometer design note:* some processes offer a **deep n-well**, which holds an NMOS in its own p-well, so its
  bulk no longer has to be tied to the other NMOS devices. The cost is a lot of extra area.

<figure>
<svg viewBox="0 0 640 175" style="width:100%;max-width:640px" role="img" aria-label="CMOS cross-section: NMOS in the p-substrate and PMOS in an n-well, each with its bulk contact">
<g font-family="Arial, sans-serif" font-size="12" fill="#0c2340" stroke="#0c2340">
<rect x="10" y="60" width="620" height="90" fill="#eadcc8"/>
<text x="20" y="142" stroke="none">p− substrate</text>
<rect x="30" y="60" width="40" height="18" fill="#e8a598"/><rect x="95" y="60" width="55" height="22" fill="#8fb3e0"/><rect x="215" y="60" width="55" height="22" fill="#8fb3e0"/>
<rect x="140" y="50" width="85" height="4" fill="#fbf3c4"/><rect x="140" y="36" width="85" height="14" fill="#b03a2e"/>
<text x="50" y="74" text-anchor="middle" stroke="none" font-size="11">p+</text><text x="122" y="75" text-anchor="middle" stroke="none" font-size="11">n+</text><text x="242" y="75" text-anchor="middle" stroke="none" font-size="11">n+</text>
<path d="M330 60 V125 Q330 132 337 132 H613 Q620 132 620 125 V60 Z" fill="#c9d8ee"/>
<text x="600" y="124" text-anchor="end" stroke="none">n-well</text>
<rect x="355" y="60" width="55" height="22" fill="#e8a598"/><rect x="475" y="60" width="55" height="22" fill="#e8a598"/><rect x="560" y="60" width="40" height="18" fill="#8fb3e0"/>
<rect x="400" y="50" width="85" height="4" fill="#fbf3c4"/><rect x="400" y="36" width="85" height="14" fill="#b03a2e"/>
<text x="382" y="75" text-anchor="middle" stroke="none" font-size="11">p+</text><text x="502" y="75" text-anchor="middle" stroke="none" font-size="11">p+</text><text x="580" y="74" text-anchor="middle" stroke="none" font-size="11">n+</text>
<g stroke-width="1.5"><line x1="50" y1="60" x2="50" y2="22"/><line x1="122" y1="60" x2="122" y2="22"/><line x1="182" y1="36" x2="182" y2="22"/><line x1="242" y1="60" x2="242" y2="22"/>
<line x1="382" y1="60" x2="382" y2="22"/><line x1="442" y1="36" x2="442" y2="22"/><line x1="502" y1="60" x2="502" y2="22"/><line x1="580" y1="60" x2="580" y2="22"/></g>
<g stroke="none" font-weight="bold" text-anchor="middle"><text x="50" y="16">B</text><text x="122" y="16">S</text><text x="182" y="16">G</text><text x="242" y="16">D</text>
<text x="382" y="16">S</text><text x="442" y="16">G</text><text x="502" y="16">D</text><text x="580" y="16">B</text></g>
<g stroke="none" text-anchor="middle" font-size="11"><text x="150" y="168">NMOS: B (substrate) → most negative supply</text><text x="475" y="168">PMOS: B (n-well) → most positive supply</text></g>
</g>
</svg>
<figcaption><small>NMOS in the shared p-substrate, PMOS in its own n-well. Claude-generated figure; concept after
[1, Fig. 2.4(b), p. 10].</small></figcaption>
</figure>

### 2.1.3 MOS symbols

[1, §2.1.3, pp. 9–10]

- **(a) Four-terminal symbols:** the bulk is labeled **B** (not S, to avoid confusing it with the source).
- **PMOS source on top:** a visual reminder that its potential is higher than the gate's.
- **(b) Bulk omitted:** in most circuits NMOS bulks go to ground and PMOS bulks to V<sub>DD</sub>, so the B
  connection is usually not drawn. The arrow still marks the source. **The book uses these.**
- **(c) Digital "switch" symbols:** common in digital circuits, but the book avoids them because seeing which
  terminal is S and which is D helps in understanding analog circuits.

<figure>
<svg viewBox="0 0 640 170" style="width:100%;max-width:640px" role="img" aria-label="MOS symbols: four-terminal, three-terminal with source arrow, and digital switch symbols">
<defs>
<g id="mos-body" stroke="#0c2340" stroke-width="1.6" fill="none">
<line x1="-30" y1="0" x2="-12" y2="0"/><line x1="-12" y1="-18" x2="-12" y2="18"/><line x1="-6" y1="-18" x2="-6" y2="18"/>
<path d="M-6 -14 H12 V-34"/><path d="M-6 14 H12 V34"/>
</g>
</defs>
<g font-family="Arial, sans-serif" font-size="12" fill="#0c2340">
<!-- (a) 4-terminal -->
<g transform="translate(70,75)"><use href="#mos-body"/><polygon points="10,14 2,10 2,18" fill="#0c2340"/><line x1="-6" y1="0" x2="26" y2="0" stroke="#0c2340" stroke-width="1.6"/>
<text x="16" y="-28">D</text><text x="16" y="38">S</text><text x="-34" y="4" text-anchor="end">G</text><text x="30" y="4">B</text></g>
<g transform="translate(170,75)"><use href="#mos-body"/><polygon points="-4,-14 4,-10 4,-18" fill="#0c2340"/><line x1="-6" y1="0" x2="26" y2="0" stroke="#0c2340" stroke-width="1.6"/>
<text x="16" y="-28">S</text><text x="16" y="38">D</text><text x="-34" y="4" text-anchor="end">G</text><text x="30" y="4">B</text></g>
<!-- (b) 3-terminal, arrow on source -->
<g transform="translate(300,75)"><use href="#mos-body"/><polygon points="10,14 2,10 2,18" fill="#0c2340"/>
<text x="16" y="-28">D</text><text x="16" y="38">S</text><text x="-34" y="4" text-anchor="end">G</text></g>
<g transform="translate(390,75)"><use href="#mos-body"/><polygon points="-4,-14 4,-10 4,-18" fill="#0c2340"/>
<text x="16" y="-28">S</text><text x="16" y="38">D</text><text x="-34" y="4" text-anchor="end">G</text></g>
<!-- (c) digital switch symbols -->
<g transform="translate(510,75)"><use href="#mos-body"/>
<text x="16" y="-28">D</text><text x="16" y="38">S</text><text x="-34" y="4" text-anchor="end">G</text></g>
<g transform="translate(600,75)"><line x1="-30" y1="0" x2="-20" y2="0" stroke="#0c2340" stroke-width="1.6"/><circle cx="-16" cy="0" r="4" fill="#fff" stroke="#0c2340" stroke-width="1.6"/>
<g stroke="#0c2340" stroke-width="1.6" fill="none"><line x1="-12" y1="-18" x2="-12" y2="18"/><line x1="-6" y1="-18" x2="-6" y2="18"/><path d="M-6 -14 H12 V-34"/><path d="M-6 14 H12 V34"/></g>
<text x="16" y="-28">D</text><text x="16" y="38">S</text><text x="-38" y="4" text-anchor="end">G</text></g>
<g text-anchor="middle"><text x="70" y="140">NMOS</text><text x="170" y="140">PMOS</text><text x="300" y="140">NMOS</text><text x="390" y="140">PMOS</text><text x="510" y="140">NMOS</text><text x="600" y="140">PMOS</text>
<text x="120" y="162" font-weight="bold">(a) four terminals</text><text x="345" y="162" font-weight="bold">(b) bulk omitted (used in the book)</text><text x="555" y="162" font-weight="bold">(c) digital</text></g>
</g>
</svg>
<figcaption><small>Claude-generated figure; concept after [1, Fig. 2.5, p. 10].</small></figcaption>
</figure>

## Key equations

| Equation | Symbols |
|---|---|
| L<sub>eff</sub> = L<sub>drawn</sub> − 2L<sub>D</sub> | L<sub>drawn</sub>: layout gate length; L<sub>D</sub>: side diffusion; L<sub>eff</sub>: actual S–D distance (written L from now on) |

## Build it

Not yet: §2.2 (I/V characteristics) is where sky130 I–V sweeps in ngspice come in.

## Questions / to revisit

- 

## References

1. B. Razavi, *Design of Analog CMOS Integrated Circuits*, 2nd ed. New York, NY, USA: McGraw-Hill Education, 2017,
   ch. 2, pp. 7–10.
