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

## Why analog? (§1.1.1–1.1.2)
{: #why-analog }

**Real-world signals are analog.** Most electronic systems do two things: they **sense** (receive) a signal,
and then they **process** it to extract information. The signals they sense are analog. For example, an RF
receiver picks up a radio signal at its antenna, and an ADC must turn it into digital form before the digital
processing can begin [1, §1.1.1, pp. 1–2].

**Even digital signals become analog.** For example, take a long USB cable carrying hundreds of megabits per
second between two laptops. Laptop 1 sends the data as a stream of 1s and 0s. Since the data was sent in
digital form, shouldn't Laptop 2 be able to process it right away? In practice it can't, because the cable has
a **[finite bandwidth](#bandwidth)**. It attenuates the high frequencies, which distorts the digital waveform by the time it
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
(intersymbol interference, explained with its own animation in the [side note](#isi)), so a digital gate
could misread them. Bottom row: after the equalizer, the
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
data rates (tens of Gb/s) it doesn't: the analog equalizer is more efficient. (What digital equalization means and what the ADC does: see the
[side note](#digital-eq).)
{: #digitize-q }

**General rule.** At lower speeds it is more efficient to digitize the signal and do the work in the digital
domain. At higher speeds it is more efficient to do the work in the analog domain. Where the boundary sits
depends on the problem, and it has moved up over time [1, §1.1.2, p. 3].

### Side note: what is bandwidth, and how can a digital signal have frequencies?
{: #bandwidth }

**Bandwidth** is the range of frequencies a system lets through without losing too much of them. For a
low-pass system like a cable, it usually means the frequency where the output has dropped to 0.707 of the
input (−3 dB; see the [transfer function note](#transfer-function)). Below it, signals pass; above it, they
are more and more attenuated. "**Finite** bandwidth" just means there is such a limit: every real cable has
one, mainly because of its resistance and capacitance (plus losses in the insulation at high frequency).

**How can 1s and 0s have frequencies?** A digital signal is still a voltage that changes with time, and
**any** waveform, a pulse train included, can be built by adding sine waves of different frequencies
(Fourier). Take the fastest pattern, 1 0 1 0 1 0 …:

- It is a square wave. If each bit lasts T<sub>b</sub>, one period (a 1 and a 0) lasts 2T<sub>b</sub>, so its
  basic (*fundamental*) frequency is f<sub>0</sub> = 1/(2T<sub>b</sub>).
- A square wave = sine at f<sub>0</sub> + (1/3)·sine at 3f<sub>0</sub> + (1/5)·sine at 5f<sub>0</sub> + …
- The **low** sines give the rough shape and the level; the **high** ones (3f<sub>0</sub>, 5f<sub>0</sub>, …)
  are what make the **edges sharp**. Remove them and the square wave turns into a rounded, smeared wave.

So it is not the number of pulses that sets the frequencies; it is **how fast the voltage changes**. Shorter
bits (higher data rate) and sharper edges mean higher frequencies:

| Data rate | Bit time T<sub>b</sub> | 1010… fundamental f<sub>0</sub> | Harmonics for the edges |
|---|---|---|---|
| 480 Mb/s (USB 2.0) | ≈ 2.1 ns | 240 MHz | 720 MHz, 1.2 GHz, … |
| 10 Gb/s | 0.1 ns | 5 GHz | 15 GHz, 25 GHz, … |

Real data is not always 1010: a long run of 1s changes slowly (low frequencies, down to almost DC), and fast
toggling gives the highest ones. So a random bit stream contains a **spread** of frequencies, from near 0 up
to about the bit rate.

**Putting it together:** if the cable's bandwidth is lower than the frequencies the bit stream needs, the
high ones are lost, the edges smear, and neighboring bits blur into each other. That is exactly what the
equalizer has to fix.

[↑ Back to the USB example](#why-analog)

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

### Side note: what is intersymbol interference (ISI)?
{: #isi }

A **symbol** is one value sent down the wire; here, one bit. **Inter**symbol interference means one bit
interfering with the **other** bits around it.

**One bit alone.** Send a single 1 (a short pulse) through the cable. Because the cable has lost the high
frequencies (see the [bandwidth note](#bandwidth)), the output can't jump. It rises slowly during the bit's
own time, and when the bit ends it doesn't drop back to 0 at once: it decays slowly. That slow decay is the
bit's **tail**, and it lasts into the time slots of the next bits. (If you wonder how one wire can carry 1010… at all,
see the [one-wire note](#one-wire).)

**How the receiver reads bits.** Once per bit, at the end of the bit, it samples the voltage and compares it
with a **threshold** halfway between 0 and 1: above means 1, below means 0. The voltage at that moment is

$$\text{sample} = \underbrace{\text{own part of this bit}}_{\text{what we want}} + \underbrace{\text{tails of all earlier bits}}_{\text{ISI}}$$

The tails are the ISI. They are a problem because they depend on **what was sent before**, so the same bit
can look different every time:

| Pattern | What the tails do | Result |
|---|---|---|
| A lone 1 after several 0s | No help from earlier tails, and the bit itself doesn't have time to rise past the threshold | Read as **0** |
| A 0 right after a long run of 1s | The 1s' tails are still high when the 0 is sampled | Read as **1** |

**Why faster data makes it worse.** The cable's slowness is set by its time constant τ (for an RC model,
τ = RC = 1/(2πf<sub>c</sub>)). If τ is much shorter than the bit time T<sub>b</sub>, each tail has died out
before the next sample, and there is no ISI. Raise the data rate and T<sub>b</sub> shrinks while τ stays the
same, so the tails reach further into the following bits. In frequency terms: ISI appears when the cable's
bandwidth is too low for the bit rate.

**How the equalizer helps.** Boosting the high frequencies is the frequency-domain view; in time it means the
edges get sharp again and each tail dies out before the next sample. Press **Add the equalizer** below: the
same bits, and the gold tails almost vanish.

<figure>
<svg id="isi-anim" style="width:100%;max-width:640px" role="img" aria-label="Animated: each bit's pulse and tail through the cable add up; samples at the end of each bit are compared with a threshold"></svg>
<figcaption>
<button id="isi-play" type="button" class="btn btn-outline">Pause</button>
<button id="isi-mode" type="button" class="btn btn-outline">Add the equalizer</button>
<button id="isi-rand" type="button" class="btn btn-outline">Random bits</button>
<div id="isi-info" style="margin-top:6px;font-size:0.9em">&nbsp;</div>
<small>Thin colored lines: each 1-bit on its own during its own time; dashed gold: its tail; thick line:
their sum, which is what the receiver actually gets. Dots: the sample at the end of each bit (green = read
correctly, red = misread); the bar at the latest sample splits it into tails of earlier bits (gold) and the
bit's own part. Click any bit in the top row to flip it. Model: the cable is a first-order RC low-pass with
τ = 1.6 T<sub>b</sub>; the equalizer cancels that slow pole and leaves one 4× faster (a capped boost, as in
the plot above). Claude-generated animation with illustrative values.</small>
</figcaption>
</figure>
<script src="{{ '/assets/js/isi.js' | relative_url }}"></script>

[↑ Back to the USB animation](#eq-anim)

### Side note: how can one wire carry 1010… at all?
{: #one-wire }

A cable is basically a signal wire plus a ground wire (USB 2.0 uses a pair of signal wires, but the idea is
the same). So how can it carry Vdd, GND, Vdd, GND, … "at the same time"? Two things make it work.

**1. The bits are sent one after another in time.** The sender (a driver circuit at Laptop 1) holds the wire
at Vdd for one bit time T<sub>b</sub>, then switches it to GND for the next T<sub>b</sub>, then back to Vdd,
and so on. At any one moment the sender drives **one** value. "1010" is a voltage that changes **over time**
at the input of the wire.

**2. A change takes time to travel, so a long, fast wire holds several bits along its length.** When the
sender switches, the new voltage does not appear at the far end instantly. It travels down the cable at about
two-thirds the speed of light, roughly 20 cm per nanosecond. With USB 2.0's numbers:

| Quantity | Value |
|---|---|
| Data rate | 480 Mb/s |
| Bit time T<sub>b</sub> | 1/480 MHz ≈ 2.1 ns |
| Length of cable one bit takes up | 20 cm/ns × 2.1 ns ≈ 42 cm |
| Bits on a 2 m cable at one instant | 2 m / 0.42 m ≈ 5 |

So at a single instant the first ~42 cm of the cable can be at GND, the next ~42 cm at Vdd, and so on: each bit
is a stretch of voltage moving toward Laptop 2. Different **places** on the same wire are at different
voltages at the same time. For a short wire on a slow signal (a few cm, a few MHz), the whole wire is at one
voltage almost all the time, which is why this never shows up in everyday circuits.

**Why the edges get rounder on the way (the start of ISI).** A real wire is not a perfect conductor. Every
piece of it has a little **resistance** along its length and a little **capacitance** to the ground wire next
to it, so electrically it looks like a long chain of R's and C's. To raise a piece of wire from GND to Vdd,
charge has to flow into its capacitance through the resistance in front of it, and that takes time
(τ ≈ RC). The farther the signal travels, the more R's and C's it has passed through, so the edges get slower
and slower. If, at the far end, τ is comparable to T<sub>b</sub>, a 1 doesn't fully reach Vdd before the next
bit arrives, and the charge left over from earlier 1s doesn't fully drain during a 0. That leftover is the
**tail** in the [ISI note](#isi).

(Real USB also doesn't swing a full Vdd to GND: high-speed USB 2.0 sends about 400 mV, as opposite swings on
its two signal wires, and the receiver looks at their difference. The picture above still holds.)

<figure>
<svg id="wire-anim" style="width:100%;max-width:640px" role="img" aria-label="Animated: voltage along a 2 m cable at one instant, about five bits travelling from sender to receiver"></svg>
<figcaption>
<button id="wire-play" type="button" class="btn btn-outline">Pause</button>
<button id="wire-mode" type="button" class="btn btn-outline">Show real wire (R and C)</button>
<button id="wire-pat" type="button" class="btn btn-outline">Send random bits</button>
<small><br>The curve is the voltage <b>along</b> the cable (horizontal axis = position, not time) at one instant,
moving in slow motion; the digits above it are the bits that were sent. "Real wire" models the cable as a chain
of R and C, simplified so that each point sees a first-order low-pass whose time constant grows with distance
(0.8 T<sub>b</sub> at the far end). Claude-generated animation with illustrative values.</small>
</figcaption>
</figure>
<script src="{{ '/assets/js/one-wire.js' | relative_url }}"></script>

[↑ Back to the ISI note](#isi)

### Side note: analog vs. digital equalization, and what the ADC does
{: #digital-eq }

**First, the signal in the cable is not "digital".** The bits were sent as voltages, and what comes out of the
cable is just a **continuous, smeared analog voltage** (the middle row of the USB animation). Calling it a
"distorted digital signal" means: an analog waveform that was **meant** to carry 1s and 0s, but no longer looks
like clean 1s and 0s. Somewhere, the receiver must **undo the smearing** and then **decide** 1 or 0 for each bit.
The only question is whether the undoing happens **before** or **after** the signal is turned into numbers.

<figure>
<svg viewBox="0 0 640 200" style="width:100%;max-width:640px" role="img" aria-label="Two receivers: analog equalizer then comparator, or ADC then digital equalizer then decision">
<defs><marker id="deq-ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#555"/></marker></defs>
<g font-family="Arial, sans-serif" font-size="12" text-anchor="middle">
<text x="8" y="22" text-anchor="start" font-weight="bold" fill="#0c2340">Analog equalization</text>
<rect x="8" y="34" width="92" height="40" rx="6" fill="#f4f4f4" stroke="#c0392b"/><text x="54" y="51" fill="#c0392b">smeared</text><text x="54" y="66" fill="#c0392b">voltage</text>
<rect x="140" y="34" width="150" height="40" rx="6" fill="#eaf5ee" stroke="#1e8449"/><text x="215" y="51">analog equalizer</text><text x="215" y="66" font-size="11">(boosts high f)</text>
<rect x="330" y="34" width="150" height="40" rx="6" fill="#e8eef7" stroke="#0c2340"/><text x="405" y="51">comparator</text><text x="405" y="66" font-size="11">above / below 0.5?</text>
<text x="560" y="58" font-weight="bold" fill="#0c2340">1 0 1 1 0 …</text>
<line x1="100" y1="54" x2="138" y2="54" stroke="#555" marker-end="url(#deq-ar)"/><line x1="290" y1="54" x2="328" y2="54" stroke="#555" marker-end="url(#deq-ar)"/><line x1="480" y1="54" x2="515" y2="54" stroke="#555" marker-end="url(#deq-ar)"/>
<text x="8" y="118" text-anchor="start" font-weight="bold" fill="#0c2340">Digital equalization</text>
<rect x="8" y="130" width="92" height="40" rx="6" fill="#f4f4f4" stroke="#c0392b"/><text x="54" y="147" fill="#c0392b">smeared</text><text x="54" y="162" fill="#c0392b">voltage</text>
<rect x="130" y="130" width="120" height="40" rx="6" fill="#fbf6e9" stroke="#ae9142"/><text x="190" y="147">ADC</text><text x="190" y="162" font-size="11">voltage → number</text>
<rect x="280" y="130" width="130" height="40" rx="6" fill="#eaf5ee" stroke="#1e8449"/><text x="345" y="147">digital equalizer</text><text x="345" y="162" font-size="11">math on numbers</text>
<rect x="440" y="130" width="80" height="40" rx="6" fill="#e8eef7" stroke="#0c2340"/><text x="480" y="147">decide</text><text x="480" y="162" font-size="11">&gt; 0.5?</text>
<text x="590" y="154" font-weight="bold" fill="#0c2340">1 0 1 …</text>
<line x1="100" y1="150" x2="128" y2="150" stroke="#555" marker-end="url(#deq-ar)"/><line x1="250" y1="150" x2="278" y2="150" stroke="#555" marker-end="url(#deq-ar)"/><line x1="410" y1="150" x2="438" y2="150" stroke="#555" marker-end="url(#deq-ar)"/><line x1="520" y1="150" x2="552" y2="150" stroke="#555" marker-end="url(#deq-ar)"/>
<text x="265" y="190" font-size="11" fill="#7a5c00">e.g. 0.46, 0.25, 0.54, … (several bits each)</text>
</g>
</svg>
<figcaption><small>Two ways to build the receiver. Claude-generated figure.</small></figcaption>
</figure>

**Analog equalization (what the USB example does).** The equalizer is an analog circuit (amplifiers, resistors,
capacitors) that works directly on the continuous voltage: it boosts the high frequencies the cable lost, so
the edges are sharp again. Only **after** that does a comparator look at the voltage and decide 1 or 0.

**Digital equalization.** Turn the smeared voltage into **numbers** first, then fix it with arithmetic:

1. **ADC (analog-to-digital converter).** Once per bit (or more often), it **samples** the voltage and
   **measures** it, writing it as a binary number with several bits of resolution, e.g. 6 bits = 64 levels.
   So the ADC outputs **0.46, 0.25, 0.13, 0.54, …**, not 1s and 0s. The ADC itself does **not** equalize
   anything; it only turns the voltage into numbers so that digital logic can work on it.
2. **Digital equalizer.** A digital circuit (DSP) computes, for every sample, a weighted sum of the current
   and previous samples (a *FIR filter*). The weights are chosen to subtract the tails of earlier bits.
3. **Decide.** Compare the corrected number with 0.5: 1 or 0.

**A worked example, with the numbers from the [ISI animation](#isi).**

*Step 1: the cable's rule.* The receiver looks at the voltage once, at the end of each bit. In one bit time
the cable voltage can only move **46.5 %** of the way to the new bit's value (the slow RC charging), so
**53.5 %** of the old voltage is still there: that leftover is the tail. As a rule:

$$\text{new sample} = 0.535 \times \text{previous sample} + 0.465 \times \text{bit sent (1 or 0)}$$

(The numbers come from the cable's time constant: e<sup>−T<sub>b</sub>/τ</sup> = e<sup>−1/1.6</sup> = 0.535, and
1 − 0.535 = 0.465.) Applied to the animation's default bits:

| Bit # | Sent | Calculation | Sample | Read (> 0.5?) |
|---|---|---|---|---|
| 1 | 0 | 0.535 × 0 + 0.465 × 0 | 0.00 | 0 ✓ |
| **2** | **1** | 0.535 × 0.00 + 0.465 × 1 | **0.46** | **0 ✗** |
| 3 | 0 | 0.535 × 0.46 + 0.465 × 0 | 0.25 | 0 ✓ |
| 4 | 0 | 0.535 × 0.25 + 0.465 × 0 | 0.13 | 0 ✓ |
| 5 | 1 | 0.535 × 0.13 + 0.465 × 1 | 0.54 | 1 ✓ |
| 6 | 1 | 0.535 × 0.54 + 0.465 × 1 | 0.75 | 1 ✓ |
| 7 | 1 | 0.535 × 0.75 + 0.465 × 1 | 0.87 | 1 ✓ |
| 8 | 1 | 0.535 × 0.87 + 0.465 × 1 | 0.93 | 1 ✓ |
| 9 | 1 | 0.535 × 0.93 + 0.465 × 1 | 0.96 | 1 ✓ |
| **10** | **0** | 0.535 × 0.96 + 0.465 × 0 | **0.51** | **1 ✗** |
| 11 | 1 | 0.535 × 0.51 + 0.465 × 1 | 0.74 | 1 ✓ |
| 12 | 0 | 0.535 × 0.74 + 0.465 × 0 | 0.40 | 0 ✓ |

Bit 2 is a 1 that only got to 0.46. Bit 10 is a 0 that still holds 0.51 of leftover from the 1s before it.
These are the two red ✗ in the animation.

*Step 2: digital equalization = running the rule backwards.* The ADC gives the receiver the actual numbers
(this sample and the previous one), and the cable's 0.535 and 0.465 are known (a real receiver learns them, e.g.
from a known training pattern). So the receiver can solve the rule for the bit that was sent:

$$\text{bit} = \frac{\text{sample} - 0.535 \times \text{previous sample}}{0.465}$$

In words: **subtract the leftover from earlier bits, then scale up.**

| Bit # | Calculation | Corrected | Read |
|---|---|---|---|
| 2 | (0.46 − 0.535 × 0.00) / 0.465 = 0.46 / 0.465 | ≈ **0.99** | 1 ✓ |
| 10 | (0.51 − 0.535 × 0.96) / 0.465 = (0.51 − 0.51) / 0.465 | ≈ **0.0** | 0 ✓ |

That arithmetic is all the "digital equalizer" does (a 2-tap *FIR filter*: a weighted sum of the current and
previous samples).

*Step 3: why a plain comparator can't do this.* A comparator outputs only 1 or 0; it **is** a 1-bit ADC. For
bit 2 it gives "0", and the 0.46 is gone: you can't subtract a leftover from "0" and get back 0.99. The fix
needs the **actual value** (0.46), which is why digital equalization needs a multi-bit ADC.

**So which is better? It's a cost question.**

| | Analog equalizer | ADC + digital equalizer |
|---|---|---|
| Hardware | A few transistors, R's and C's | A multi-bit ADC running at the bit rate, plus multiply-and-add logic at that rate |
| At a few hundred Mb/s | Works | Also affordable; very flexible (weights can adapt to each cable) |
| At tens of Gb/s | Still cheap in power | ADC must take tens of billions of multi-bit samples per second: costs a lot of power and area |

That is exactly the "general rule" above: digitize early when the speed is low enough that the ADC is cheap,
stay analog when it isn't. As ADCs improve, that boundary moves up; many of today's fastest wireline receivers
do use an ADC plus a digital equalizer.

[↑ Back to "Could we equalize digitally instead?"](#digitize-q)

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
