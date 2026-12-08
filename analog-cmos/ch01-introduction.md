---
title: "Ch. 1: Introduction to Analog Design"
parent: Design of Analog CMOS IC notes
nav_order: 1
---

# Ch. 1: Introduction to Analog Design

Reading notes on Chapter 1 of Prof. Razavi's *Design of Analog CMOS Integrated Circuits*, 2nd ed. [[1]](#references).
Section numbers and page numbers refer to that book.
{: .fs-3 }

## Big picture

The signals around us (sound, light, radio waves, brain signals) are all analog. Even "digital" data turns
analog once it travels over a real wire. So analog circuits are always needed, at least wherever a system
meets the real world. Why build them as integrated circuits, and why in CMOS? This short chapter answers those questions and sets up how the
rest of the book works.

## My understanding: why analog? (§1.1.1–1.1.2)

**Real-world signals are analog.** Most electronic systems do two things: they **sense** (receive) a signal,
and then they **process** it to extract information. The signals they sense are analog. For example, an RF
receiver picks up a radio signal at its antenna, and an ADC must turn it into digital form before the digital
processing can begin. In principle we could digitize the antenna signal directly and do everything digitally,
but an ADC good enough to do that would use far more power than a real receiver does. So the sensing
interface still needs high-performance analog design [1, §1.1.1, pp. 1–2].

**Even digital signals become analog.** Take a long USB cable carrying hundreds of megabits per second
between two laptops. Laptop 1 sends the data as a stream of 1s and 0s. Since the data was sent in digital
form, shouldn't Laptop 2 be able to process it right away? In practice it can't, because the cable has a
**finite bandwidth**. It attenuates the high frequencies, which distorts the digital waveform by the time it
reaches Laptop 2.

So what do we do? Laptop 2 must first **sense** the signal and undo the distortion. Since the cable weakens
the high frequencies, we amplify those frequencies. A circuit with a response of roughly 1/|H(f)| does
this, where H(f) is the cable's response. This analog circuit is called an **equalizer** [1, §1.1.2, pp. 2–3].

Here **H(f)** is the cable's **[transfer function](#transfer-function)**: at each frequency f, it tells how much of the signal gets
through. For a cable, |H(f)| is close to 1 at low frequencies and falls at high frequencies, so the cable
acts as a low-pass filter. The equalizer is designed with roughly the inverse response, **1/|H(f)|**: little
gain at low frequencies and more and more gain at high frequencies. In cascade, the two responses multiply:

$$|H(f)| \cdot \frac{1}{|H(f)|} \approx 1,$$

so the cable plus equalizer together look roughly flat, and the bits come out sharp again. A real equalizer
can only boost so much, so the flat region ends at some frequency.

<figure>
<svg id="eq-freq" style="width:100%;max-width:640px" role="img" aria-label="Cable response falls with frequency, equalizer response rises, their product is flat"></svg>
<figcaption><small>Cable |H(f)| (red), equalizer 1/|H(f)| (green) and their product (dashed blue), in dB versus
frequency; f<sub>c</sub> is the cable's corner frequency. Claude-generated figure with illustrative values; concept after
[1, Fig. 1.3, p. 3].</small></figcaption>
</figure>

**Why does the dashed blue line fall at high frequencies?** On this plot the gains are in dB, so two blocks
in series **add**: cable (dB) + equalizer (dB). The cable's loss keeps growing with frequency, while the
equalizer's boost is capped, here at +25 dB. That splits the plot into two regions:

| Frequency | Equalizer | Cable + equalizer (dashed blue) |
|---|---|---|
| Below ≈13 f<sub>c</sub> (cable loss < 25 dB) | Exactly cancels the cable's loss | 0 dB: **flat** |
| Above ≈13 f<sub>c</sub> (cable loss > 25 dB) | Stuck at its maximum, +25 dB | Cable loss + 25 dB: **falls**, with the cable's slope |

Why not let 1/|H(f)| keep rising forever? A real equalizer can't, and shouldn't:

1. **Power and gain–bandwidth limits.** Every amplifier's gain eventually rolls off at high frequency,
   because of its own parasitic capacitances (Ch. 6, Frequency Response).
2. **Noise.** Boosting high frequencies also boosts high-frequency noise and crosstalk, so too much boost
   hurts more than it helps (Ch. 7, Noise).
3. **It's enough.** The response only needs to stay flat up to about the data rate's frequency range. Above
   that, there is little signal energy worth recovering.

**Animated: a USB bit stream.** Random bits scroll from right to left. Top row: what Laptop 1 sends.
Middle row: what reaches Laptop 2 through the cable. The slow edges make each bit spill into the next ones
(intersymbol interference), so a digital gate could misread them. Bottom row: after the equalizer, the
edges are sharp again.

<figure>
<svg id="eq-anim" style="width:100%;max-width:640px" role="img" aria-label="Animated bit stream before the cable, after the cable and after the equalizer"></svg>
<figcaption><button id="eq-anim-btn" type="button" class="btn btn-outline">Pause</button>
<small>&nbsp;Simulated: the cable is modeled as a first-order low-pass filter and the equalizer as its
(approximate) inverse. Claude-generated animation; concept after [1, Fig. 1.3, p. 3].</small></figcaption>
</figure>
<script src="{{ '/assets/js/usb-eq.js' | relative_url }}"></script>

**Could we equalize digitally instead?** That is, could we digitize the distorted signal, correct the
cable's bandwidth limit in the digital domain, and then do the usual digital processing? Yes, by using an
ADC. That only pays off if the ADC costs less power and complexity than the analog equalizer. At very high
data rates (tens of Gb/s) it doesn't: the analog equalizer is more efficient.

**General rule.** At lower speeds it is more efficient to digitize the signal and do the work in the digital
domain. At higher speeds it is more efficient to do the work in the analog domain. Where the boundary sits
depends on the problem, and it has moved up over time [1, §1.1.2, p. 3].

### Side note: what is a transfer function?
{: #transfer-function }

A **transfer function** H(f) describes a circuit (or a cable, or a filter) by **how much of each frequency
gets from its input to its output**:

$$H(f) = \frac{\text{output}(f)}{\text{input}(f)}$$

**How to think about it.** Feed the system a sine wave at one frequency f, with amplitude 1. If the system
is linear, a sine wave at the **same frequency** comes out. Only two things can change:

- its **size**, given by **\|H(f)\|**: 1 means unchanged, 0.5 means halved, 2 means doubled;
- its **timing (phase)**, given by **∠H(f)**: how far the sine is shifted in time.

Repeat this for every frequency and plot \|H(f)\|, and you get a curve like the red one in the plot above.

**Applied to the USB cable.**

| Frequency | \|H(f)\| | What happens |
|---|---|---|
| Low (slow changes) | ≈ 1 | Gets through almost unchanged |
| High (fast changes) | ≪ 1 | Mostly lost in the cable |

A square-ish bit stream is made of many sine waves. The low frequencies set the overall level; the
**high frequencies make the sharp edges**. The cable removes the high ones, so the edges become slow and
smeared: the middle row of the animation.

**Example: an RC low-pass filter** (a crude model of the cable). A resistor R in series, then a capacitor C
to ground, with the output taken across C:

$$H(f) = \frac{1}{1 + j\,2\pi f RC}, \qquad |H(f)| = \frac{1}{\sqrt{1+(f/f_c)^2}}, \qquad f_c = \frac{1}{2\pi RC}$$

- **Well below f<sub>c</sub>**: \|H\| ≈ 1, so the signal passes.
- **At f<sub>c</sub>** (the *corner* or *−3 dB* frequency): \|H\| = 1/√2 ≈ 0.707.
- **Well above f<sub>c</sub>**: \|H\| ≈ f<sub>c</sub>/f, so it falls **10× for every 10× in frequency**.

Why it works: the capacitor's impedance, 1/(j2πfC), is very large at low f, so it barely loads the output;
at high f it becomes small and shorts the output to ground.

**Why we plot in dB.** Gain in decibels is

$$|H|_{\text{dB}} = 20\log_{10}|H|$$

| \|H\| | dB | Meaning |
|---|---|---|
| 10 | +20 dB | amplified 10× |
| 2 | ≈ +6 dB | doubled |
| 1 | 0 dB | unchanged |
| 0.707 | ≈ −3 dB | the corner frequency of the RC |
| 0.5 | ≈ −6 dB | halved |
| 0.1 | −20 dB | only 1/10 gets through |

Two reasons to use dB:

1. **Multiplying becomes adding.** Blocks in series multiply their transfer functions, and since
   log(a·b) = log a + log b, their dB curves simply **add**. For the cable and equalizer:
   $$H_\text{total} = H_\text{cable}\cdot H_\text{eq} = |H|\cdot\frac{1}{|H|} = 1 \;\;\Longrightarrow\;\; (-x\ \text{dB}) + (+x\ \text{dB}) = 0\ \text{dB}$$
   That is why the red and green curves in the plot are mirror images about 0 dB, and the dashed blue line sits
   at 0 dB.
2. **Huge ranges fit on one plot, and slopes become straight lines.** Above f<sub>c</sub>, the RC's
   "10× smaller per 10× in frequency" becomes a straight line with slope **−20 dB/decade**. Each extra pole
   adds another −20 dB/decade.

The same idea shows up throughout the book written as **H(s)** with s = j2πf (from Ch. 3 on), and Ch. 6
(Frequency Response) is built entirely around it.

[↑ Back to the equalizer](#eq-freq)

## Analog design challenges (§1.1.4)

[1, §1.1.4, p. 4] lists five challenges that come up again throughout the book:

| Challenge | What it means |
|---|---|
| **Transistor imperfections** | Scaling makes transistors faster but worse as analog devices. For example, the maximum voltage gain of a single transistor drops with each new node. A transistor's behavior can also depend on what surrounds it on the chip (the size, shape and distance of nearby structures). |
| **Declining supply voltages** | CMOS supplies have fallen from about 12 V in the 1970s to about 0.9 V today. Many classic circuit configurations stopped working at low supplies and were dropped, so designers keep looking for topologies that work at low voltage. |
| **Power consumption** | Low power matters both for battery life in portable devices and for heat removal and energy cost in large systems. Scaling directly lowers digital power, but its effect on analog power is much more complicated. |
| **Circuit complexity** | Analog blocks can now have tens of thousands of transistors, which means long simulations. A designer needs to be fluent in SPICE and in higher-level tools such as MATLAB. |
| **PVT variations** | Device and circuit parameters change with **P**rocess, supply **V**oltage and **T**emperature. A circuit must meet its specs over the whole specified PVT range (for example, a 1 V supply that may drop to 0.95 V, and 0–80 °C). In CMOS this is hard, because device parameters vary a lot across PVT. |

## Why CMOS? (§1.3)

CMOS took over the **digital** market first. CMOS gates draw power only while switching, need very few
devices, and MOS transistors turned out to be easier to scale than other device types. For **analog**,
CMOS was attractive because it is cheap to fabricate and lets analog and digital share one chip. But early
MOSFETs were slower and noisier than bipolar transistors, so at first CMOS saw only limited analog use
[1, §1.3, p. 5].

**How did CMOS come to dominate the analog market as well?**

1. **Device scaling.** Scaling kept increasing MOSFET speed. Over about 60 years, the intrinsic speed of MOS
   transistors rose by orders of magnitude and passed that of bipolar devices, even though bipolar devices
   were also scaled (only more slowly).
2. **Lower supply voltages.** CMOS circuits run from supplies of about 1 V, compared with about 2 V for
   bipolar circuits. That lowers the power drawn by complex ICs [1, §1.3, p. 5].

## Why this book: what a good analog designer needs (§1.4)

> "Good analog design requires intuition, rigor, and creativity." [1, §1.4, p. 5]

Prof. Razavi describes this as wearing three hats [1, §1.4, p. 5]:

- **Engineer's hat:** understand a large circuit quickly and intuitively.
- **Mathematician's hat:** quantify the subtle effects that still matter.
- **Artist's hat:** invent **new circuit topologies**.

The book aims to teach both the intuitive and the rigorous views, and to build creativity by showing how
each circuit evolves and the thinking behind it.

## Levels of abstraction (§1.5)

Depending on what we want to understand, we look at a circuit at one of four levels [1, §1.5, pp. 5–6]:

| Level | What we look at |
|---|---|
| **Device** | One transistor in terms of its physics: internal electric fields and charge transport. |
| **Circuit (transistor)** | A group of devices interacting through their electrical characteristics. |
| **Architecture** | Several building blocks (e.g. amplifier/filter, AGC) working together as one unit. |
| **System** | The whole system's performance in terms of its subsystems (e.g. ADC, equalizer, clock recovery). |

A designer needs to move between these levels, both to understand the details and to optimize the whole
design. In industry, device physicists and system designers have to work closely together. The book
follows this order: it starts from device physics and builds up to more and more complex circuits.

## Build it

Nothing to simulate in Chapter 1. Circuits start in Chapter 3. Chapter 2 (MOS device physics) can be checked
with sky130 I–V sweeps.

## Questions / to revisit

- 

## References

1. B. Razavi, *Design of Analog CMOS Integrated Circuits*, 2nd ed. New York, NY, USA: McGraw-Hill Education, 2017,
   ch. 1, pp. 1–6.
