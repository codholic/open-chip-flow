/* One wire, many bits: voltage along a 2 m cable at one instant, moving in slow motion.
   Original drawing. Numbers: USB 2.0, 480 Mb/s -> bit time 2.08 ns; signal speed ~0.2 m/ns
   -> one bit ~ 0.42 m of cable; a 2 m cable holds ~5 bits.
   Real wire: each point sees the sent signal low-pass filtered, more the farther it has travelled
   (simplified: first-order, time constant growing with distance). */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var C = { sig: '#1d4f91', real: '#c0392b', grid: '#d0d5dd', text: '#444', box: '#0c2340', gold: '#ae9142' };
  var LEN = 4.8;               // cable length in bit-lengths (2 m / 0.42 m)
  var TAU_END = 0.8;           // time constant at the far end, in bit times (real wire)

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, o) {
    o = o || {};
    var t = el('text', { x: x, y: y, fill: o.color || C.text, 'font-size': o.size || 12,
      'font-family': 'Arial, sans-serif', 'text-anchor': o.anchor || 'start' }, parent);
    if (o.bold) t.setAttribute('font-weight', 'bold');
    t.textContent = s;
    return t;
  }

  function demo(svg, ui) {
    var W = 640, H = 300, CL = 110, CR = 540;            // cable from x=CL to x=CR
    var VT = 70, VB = 150;                               // voltage plot: Vdd at VT, GND at VB
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var bits = {}, bit;
    var randomBits = false, real = false, t = 6, running = true;
    function setPattern(rand) {
      bits = {}; randomBits = rand;
      bit = rand ? function (k) { if (!(k in bits)) bits[k] = Math.random() < 0.5 ? 1 : 0; return bits[k]; }
                 : function (k) { return ((k % 2) + 2) % 2 === 0 ? 1 : 0; };
    }
    setPattern(false);

    function X(p) { return CL + p / LEN * (CR - CL); }
    function V(v) { return VB - v * (VB - VT); }

    // voltage at position p (bit-lengths from sender) at time t (bit times)
    function volt(p) {
      var ts = t - p;                                   // when this piece of signal left the sender
      var k = Math.floor(ts);
      if (!real) return bit(k);
      var tau = 0.02 + TAU_END * p / LEN, y = bit(k - 12), d = Math.exp(-1 / tau);
      for (var j = k - 12; j < k; j++) y = bit(j) + (y - bit(j)) * d;
      return bit(k) + (y - bit(k)) * Math.exp(-(ts - k) / tau);
    }

    // ---- static drawing ----
    var gs = el('g', {}, svg), gd = el('g', {}, svg);
    // sender and receiver boxes
    el('rect', { x: 8, y: 100, width: 92, height: 74, rx: 6, fill: '#e8eef7', stroke: C.box }, gs);
    txt(gs, 54, 122, 'Laptop 1', { anchor: 'middle', bold: true, color: C.box });
    txt(gs, 54, 138, 'driver: Vdd or', { anchor: 'middle', size: 11 });
    txt(gs, 54, 152, 'GND, new value', { anchor: 'middle', size: 11 });
    txt(gs, 54, 166, 'every 2.1 ns', { anchor: 'middle', size: 11 });
    el('rect', { x: W - 92, y: 100, width: 84, height: 74, rx: 6, fill: '#e8eef7', stroke: C.box }, gs);
    txt(gs, W - 50, 122, 'Laptop 2', { anchor: 'middle', bold: true, color: C.box });
    txt(gs, W - 50, 138, 'receiver:', { anchor: 'middle', size: 11 });
    txt(gs, W - 50, 152, 'reads what', { anchor: 'middle', size: 11 });
    txt(gs, W - 50, 166, 'arrives', { anchor: 'middle', size: 11 });
    // cable body
    el('rect', { x: CL - 10, y: 162, width: CR - CL + 20, height: 16, rx: 8, fill: '#3a3f47' }, gs);
    el('line', { x1: CL - 10, x2: CR + 10, y1: 170, y2: 170, stroke: C.gold, 'stroke-width': 2 }, gs);
    txt(gs, (CL + CR) / 2, 194, 'USB cable, 2 m (signal wire + ground wire)', { anchor: 'middle', size: 11 });
    // voltage axes
    el('line', { x1: CL, x2: CR, y1: V(1), y2: V(1), stroke: C.grid, 'stroke-dasharray': '3 3' }, gs);
    el('line', { x1: CL, x2: CR, y1: V(0), y2: V(0), stroke: C.grid }, gs);
    txt(gs, CL - 4, V(1) + 4, 'Vdd', { anchor: 'end', size: 11 });
    txt(gs, CL - 4, V(0) + 4, 'GND', { anchor: 'end', size: 11 });
    txt(gs, CL, 26, 'Voltage along the cable at one instant (slowed down about a billion times)', { size: 12, bold: true, color: C.box });
    // ruler
    for (var cm = 0; cm <= 200; cm += 40) {
      var xr = CL + cm / 200 * (CR - CL);
      el('line', { x1: xr, x2: xr, y1: 200, y2: 206, stroke: '#777' }, gs);
      txt(gs, xr, 218, cm + ' cm', { anchor: 'middle', size: 10 });
    }
    // RC ladder: what a piece of wire looks like electrically
    var ly = 246, n = 6, seg = (CR - CL) / n;
    txt(gs, 8, ly + 4, 'Electrically:', { size: 11, bold: true });
    for (var i = 0; i < n; i++) {
      var x0 = CL + i * seg, xm = x0 + seg * 0.55;
      // resistor zigzag
      var z = 'M' + x0 + ' ' + ly + ' L' + (x0 + seg * 0.15) + ' ' + ly;
      for (var q = 0; q < 6; q++) z += ' L' + (x0 + seg * (0.18 + q * 0.05)) + ' ' + (ly + (q % 2 ? 5 : -5));
      z += ' L' + (x0 + seg * 0.5) + ' ' + ly + ' L' + (x0 + seg) + ' ' + ly;
      el('path', { d: z, fill: 'none', stroke: C.box, 'stroke-width': 1.3 }, gs);
      // capacitor to ground
      el('line', { x1: xm, x2: xm, y1: ly, y2: ly + 12, stroke: C.box, 'stroke-width': 1.3 }, gs);
      el('line', { x1: xm - 8, x2: xm + 8, y1: ly + 12, y2: ly + 12, stroke: C.box, 'stroke-width': 2 }, gs);
      el('line', { x1: xm - 8, x2: xm + 8, y1: ly + 17, y2: ly + 17, stroke: C.box, 'stroke-width': 2 }, gs);
      el('line', { x1: xm, x2: xm, y1: ly + 17, y2: ly + 25, stroke: C.box, 'stroke-width': 1.3 }, gs);
      el('line', { x1: xm - 5, x2: xm + 5, y1: ly + 25, y2: ly + 25, stroke: C.box, 'stroke-width': 1.3 }, gs);
    }
    txt(gs, CR + 8, ly + 4, 'R in series,', { size: 10 });
    txt(gs, CR + 8, ly + 17, 'C to ground', { size: 10 });

    function draw() {
      while (gd.firstChild) gd.removeChild(gd.firstChild);
      var col = real ? C.real : C.sig, d = '', N = 300;
      for (var i = 0; i <= N; i++) {
        var p = i / N * LEN;
        d += (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + V(volt(p)).toFixed(1);
      }
      el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3 }, gd);
      // label each bit at its center, plus brackets for one bit length
      var kMax = Math.floor(t), kMin = Math.floor(t - LEN) - 1;
      for (var k = kMin; k <= kMax; k++) {
        var pc = t - k - 0.5;                         // center of bit k on the cable
        if (pc < 0.15 || pc > LEN - 0.15) continue;
        txt(gd, X(pc), VT - 12, String(bit(k)), { anchor: 'middle', bold: true, size: 15, color: C.sig });
      }
      // one-bit-length marker on the newest complete bit
      var pStart = t - Math.floor(t);                  // the boundary nearest the sender
      if (pStart + 1 < LEN) {
        el('line', { x1: X(pStart), x2: X(pStart + 1), y1: 44, y2: 44, stroke: C.gold, 'stroke-width': 2 }, gd);
        el('line', { x1: X(pStart), x2: X(pStart), y1: 39, y2: 49, stroke: C.gold, 'stroke-width': 2 }, gd);
        el('line', { x1: X(pStart + 1), x2: X(pStart + 1), y1: 39, y2: 49, stroke: C.gold, 'stroke-width': 2 }, gd);
        txt(gd, X(pStart + 0.5), 40, 'one bit ≈ 42 cm', { anchor: 'middle', size: 10, color: '#7a5c00' });
      }
      // arrow showing direction of travel
      el('path', { d: 'M' + (CR - 70) + ' 160 L' + (CR - 20) + ' 160 M' + (CR - 28) + ' 155 L' + (CR - 20) + ' 160 L' + (CR - 28) + ' 165',
        fill: 'none', stroke: '#777', 'stroke-width': 1.5 }, gd);
    }
    function tick() { if (running) { t += 0.006; draw(); } requestAnimationFrame(tick); }

    ui.play.addEventListener('click', function () { running = !running; ui.play.textContent = running ? 'Pause' : 'Play'; });
    ui.mode.addEventListener('click', function () {
      real = !real; ui.mode.textContent = real ? 'Show ideal wire' : 'Show real wire (R and C)'; draw();
    });
    ui.pat.addEventListener('click', function () {
      setPattern(!randomBits); ui.pat.textContent = randomBits ? 'Send 1010…' : 'Send random bits'; draw();
    });
    draw(); requestAnimationFrame(tick);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var svg = document.getElementById('wire-anim');
    if (!svg) return;
    demo(svg, { play: document.getElementById('wire-play'), mode: document.getElementById('wire-mode'),
      pat: document.getElementById('wire-pat') });
  });
})();
