/* USB cable + equalizer demo (original drawing, concept after Prof. Razavi's Fig. 1.3).
   1) #eq-freq : static plot of |H(f)|, 1/|H(f)| and their product.
   2) #eq-anim : animated bit stream: sent -> after cable (low-pass) -> after equalizer. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var C = { sent: '#1d4f91', cable: '#c0392b', eq: '#1e8449', grid: '#d0d5dd', text: '#444' };

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function label(svg, x, y, s, color, anchor) {
    var t = el('text', { x: x, y: y, fill: color || C.text, 'font-size': 13,
      'font-family': 'Arial, sans-serif', 'text-anchor': anchor || 'start' }, svg);
    t.textContent = s;
    return t;
  }

  /* ---------- 1) Frequency response ---------- */
  function freqPlot(svg) {
    var W = 640, H = 260, L = 50, R = 20, T = 20, B = 40;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var fmin = 0.01, fmax = 100, gmin = -30, gmax = 30;           // f normalized to cable corner fc
    function X(f) { return L + (Math.log10(f / fmin) / Math.log10(fmax / fmin)) * (W - L - R); }
    function Y(db) { return T + (gmax - db) / (gmax - gmin) * (H - T - B); }
    // grid + axes
    [-20, -10, 0, 10, 20].forEach(function (g) {
      el('line', { x1: L, x2: W - R, y1: Y(g), y2: Y(g), stroke: C.grid, 'stroke-width': g === 0 ? 1.5 : 0.7 }, svg);
      label(svg, L - 6, Y(g) + 4, g + ' dB', C.text, 'end');
    });
    [0.01, 0.1, 1, 10, 100].forEach(function (f) {
      el('line', { x1: X(f), x2: X(f), y1: T, y2: H - B, stroke: C.grid, 'stroke-width': 0.7 }, svg);
      label(svg, X(f), H - B + 16, f === 1 ? 'fᴄ' : (f + 'fᴄ'), C.text, 'middle');
    });
    label(svg, (W + L) / 2, H - 6, 'frequency (log scale)', C.text, 'middle');
    // curves: cable = 2-pole-ish low-pass; equalizer = inverse, capped (+25 dB) like a real one
    var Hc = function (f) { return -10 * Math.log10(1 + f * f) - 5 * Math.log10(1 + (f / 8) * (f / 8)); };
    var cap = 25;
    var curves = [
      { fn: Hc, color: C.cable, name: 'cable |H(f)|' },
      { fn: function (f) { return Math.min(-Hc(f), cap); }, color: C.eq, name: 'equalizer 1/|H(f)|' },
      { fn: function (f) { return Hc(f) + Math.min(-Hc(f), cap); }, color: C.sent, name: 'cable × equalizer' }
    ];
    curves.forEach(function (c, i) {
      var d = '';
      for (var k = 0; k <= 200; k++) {
        var f = fmin * Math.pow(fmax / fmin, k / 200);
        var y = Math.max(gmin, Math.min(gmax, c.fn(f)));
        d += (k ? 'L' : 'M') + X(f).toFixed(1) + ' ' + Y(y).toFixed(1);
      }
      el('path', { d: d, fill: 'none', stroke: c.color, 'stroke-width': 2.5,
        'stroke-dasharray': i === 2 ? '6 4' : 'none' }, svg);
      el('line', { x1: L + 12, x2: L + 36, y1: T + 14 + i * 18, y2: T + 14 + i * 18, stroke: c.color,
        'stroke-width': 2.5, 'stroke-dasharray': i === 2 ? '6 4' : 'none' }, svg);
      label(svg, L + 42, T + 18 + i * 18, c.name, c.color);
    });
    // marker: frequency where cable loss = equalizer's max boost (bisection on log f)
    var lo = 1, hi = fmax;
    for (var it = 0; it < 40; it++) { var m = Math.sqrt(lo * hi); if (-Hc(m) < cap) lo = m; else hi = m; }
    var fx = X(lo);
    el('line', { x1: fx, x2: fx, y1: T, y2: H - B, stroke: '#7a5c00', 'stroke-width': 1.5, 'stroke-dasharray': '2 3' }, svg);
    label(svg, fx - 6, Y(cap) - 6, 'max boost +' + cap + ' dB', '#7a5c00', 'end');
    label(svg, fx - 6, Y(cap) + 10, 'reached at ≈' + lo.toFixed(0) + 'fᴄ', '#7a5c00', 'end');
    label(svg, (X(1) + fx) / 2, Y(0) - 8, 'flat (0 dB)', C.sent, 'middle');
    label(svg, fx + 6, Y(-8), 'falls:', C.sent);
    label(svg, fx + 6, Y(-8) + 15, 'boost used up', C.sent);
  }

  /* ---------- 2) Animated bit stream ---------- */
  function anim(svg, btn) {
    var W = 640, rowH = 78, H = rowH * 3 + 10, L = 120, R = 10;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var SPB = 16, NB = 24, N = SPB * NB;         // samples per bit, bits on screen
    var a = 0.09;                                // cable: 1st-order low-pass per sample (slow vs. bit time)
    var bits = [], x = [], y = [], z = [];
    var yPrev = 0, xPrev = 0;
    function nextBit() { return Math.random() < 0.5 ? 1 : 0; }
    function pushSample(b) {
      var xs = b ? 1 : -1;
      var ys = yPrev + a * (xs - yPrev);             // cable output (smeared)
      var zs = yPrev + (ys - yPrev) / a;             // equalizer: inverse of the cable's low-pass
      zs = 0.92 * zs + 0.08 * ys;                    // not a perfect inverse, like a real equalizer
      x.push(xs); y.push(ys); z.push(Math.max(-1.3, Math.min(1.3, zs)));
      yPrev = ys; xPrev = xs;
      if (x.length > N) { x.shift(); y.shift(); z.shift(); }
    }
    for (var i = 0; i < NB; i++) { var b = nextBit(); bits.push(b); for (var s = 0; s < SPB; s++) pushSample(b); }

    var rows = [
      { data: x, color: C.sent, name: 'Laptop 1 sends', sub: 'clean 1s and 0s' },
      { data: y, color: C.cable, name: 'After cable', sub: 'high f lost: smeared' },
      { data: z, color: C.eq, name: 'After equalizer', sub: 'high f boosted back' }
    ];
    var paths = rows.map(function (r, k) {
      var top = 5 + k * rowH, mid = top + rowH / 2;
      el('rect', { x: L, y: top + 4, width: W - L - R, height: rowH - 8, fill: 'none', stroke: C.grid, rx: 4 }, svg);
      el('line', { x1: L, x2: W - R, y1: mid, y2: mid, stroke: C.grid, 'stroke-dasharray': '3 3' }, svg);
      label(svg, 6, mid - 4, r.name, r.color).setAttribute('font-weight', 'bold');
      label(svg, 6, mid + 13, r.sub, C.text).setAttribute('font-size', 11);
      return { p: el('path', { fill: 'none', stroke: r.color, 'stroke-width': 2 }, svg), mid: mid, amp: (rowH - 16) / 2 / 1.3 };
    });
    function draw() {
      var dx = (W - L - R) / (N - 1);
      rows.forEach(function (r, k) {
        var d = '', P = paths[k];
        for (var n = 0; n < r.data.length; n++)
          d += (n ? 'L' : 'M') + (L + n * dx).toFixed(1) + ' ' + (P.mid - r.data[n] * P.amp).toFixed(1);
        P.p.setAttribute('d', d);
      });
    }
    var running = true, cur = nextBit(), left = SPB;
    function step() {
      if (running) {
        for (var s = 0; s < 2; s++) { if (left === 0) { cur = nextBit(); left = SPB; } pushSample(cur); left--; }
        draw();
      }
      requestAnimationFrame(step);
    }
    draw(); requestAnimationFrame(step);
    if (btn) btn.addEventListener('click', function () { running = !running; btn.textContent = running ? 'Pause' : 'Play'; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var f = document.getElementById('eq-freq'); if (f) freqPlot(f);
    var g = document.getElementById('eq-anim'); if (g) anim(g, document.getElementById('eq-anim-btn'));
  });
})();
