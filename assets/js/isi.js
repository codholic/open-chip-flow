/* Intersymbol interference (ISI) demo. Original drawing.
   Cable = first-order low-pass with time constant TAU (in bit times).
   Each '1' bit is a pulse; the cable turns it into a slow rise plus a tail that spills into later bits.
   The receiver samples at the end of every bit and compares with a 0.5 threshold.
   "With equalizer": the equalizer cancels the cable's slow pole and leaves one BOOST times faster
   (a capped boost, like the plot above), so the tails die out before the next sample. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var C = { sent: '#1d4f91', cable: '#c0392b', eq: '#1e8449', tail: '#ae9142', grid: '#d0d5dd',
            text: '#444', bad: '#c0392b', good: '#1e8449' };
  var TAU = 1.6, BOOST = 4, SPB = 24, TH = 0.5;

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
    var W = 640, H = 330, L = 78, R = 12, PT = 52, PB = 232;      // plot top / bottom
    var vmin = -0.15, vmax = 1.2;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var bits = [0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0];
    var NB = bits.length, N = NB * SPB;
    var eqOn = false, cursor = 0, hold = 0, running = true;

    function X(n) { return L + n * (W - L - R) / (N - 1); }
    function Y(v) { return PT + (vmax - v) / (vmax - vmin) * (PB - PT); }
    function sampleIdx(k) { return (k + 1) * SPB - 1; }

    // response of one '1' bit (pulse in bit k) through the chosen channel
    function pulse(k) {
      var tau = eqOn ? TAU / BOOST : TAU, a = 1 - Math.exp(-1 / (tau * SPB)), y = 0, out = [];
      for (var n = 0; n < N; n++) {
        var x = (n >= k * SPB && n < (k + 1) * SPB) ? 1 : 0;
        y += a * (x - y); out.push(y);
      }
      return out;
    }
    var P, sum;
    function compute() {
      P = bits.map(function (b, k) { return b ? pulse(k) : null; });
      sum = [];
      for (var n = 0; n < N; n++) {
        var s = 0; P.forEach(function (p) { if (p) s += p[n]; }); sum.push(s);
      }
    }

    // ---- static frame ----
    var gStatic = el('g', {}, svg), gDyn = el('g', {}, svg);
    function drawStatic() {
      while (gStatic.firstChild) gStatic.removeChild(gStatic.firstChild);
      var bw = (W - L - R) / NB;
      txt(gStatic, 6, 22, 'Sent', { color: C.sent, bold: true });
      txt(gStatic, 6, 36, '(click a bit)', { size: 10 });
      bits.forEach(function (b, k) {
        var x0 = L + k * bw;
        var r = el('rect', { x: x0 + 2, y: 8, width: bw - 4, height: 22, rx: 4,
          fill: b ? '#e8eef7' : '#ffffff', stroke: C.sent, 'stroke-width': 1, style: 'cursor:pointer' }, gStatic);
        var t = txt(gStatic, x0 + bw / 2, 24, String(b), { anchor: 'middle', color: C.sent, bold: true, size: 14 });
        t.setAttribute('style', 'cursor:pointer; user-select:none');
        [r, t].forEach(function (e) { e.addEventListener('click', function () { bits[k] = 1 - bits[k]; restart(); }); });
        if (k) el('line', { x1: x0, x2: x0, y1: PT, y2: PB, stroke: C.grid, 'stroke-width': 0.6 }, gStatic);
      });
      // axes, threshold
      el('rect', { x: L, y: PT, width: W - L - R, height: PB - PT, fill: 'none', stroke: C.grid }, gStatic);
      [0, 1].forEach(function (v) {
        el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: C.grid }, gStatic);
        txt(gStatic, L - 6, Y(v) + 4, v.toFixed(1), { anchor: 'end', size: 11 });
      });
      el('line', { x1: L, x2: W - R, y1: Y(TH), y2: Y(TH), stroke: '#555', 'stroke-dasharray': '5 4' }, gStatic);
      txt(gStatic, L - 6, Y(TH) + 4, 'threshold', { anchor: 'end', size: 11 });
      var col = eqOn ? C.eq : C.cable;
      txt(gStatic, 6, (PT + PB) / 2 - 6, 'After', { color: col, bold: true });
      txt(gStatic, 6, (PT + PB) / 2 + 9, eqOn ? 'equalizer' : 'cable', { color: col, bold: true });
      // sent waveform (thin) for reference
      var d = '';
      for (var n = 0; n < N; n++) d += (n ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(bits[Math.floor(n / SPB)]).toFixed(1);
      el('path', { d: d, fill: 'none', stroke: C.sent, 'stroke-width': 1, opacity: 0.5 }, gStatic);
      txt(gStatic, 6, PB + 26, 'Read', { color: '#222', bold: true });
      // legend
      var ly = H - 34;
      el('line', { x1: L, x2: L + 22, y1: ly, y2: ly, stroke: C.sent, 'stroke-width': 1, opacity: 0.6 }, gStatic);
      txt(gStatic, L + 27, ly + 4, 'sent', { size: 11 });
      el('line', { x1: L + 70, x2: L + 92, y1: ly, y2: ly, stroke: col, 'stroke-width': 1.5, opacity: 0.45 }, gStatic);
      txt(gStatic, L + 97, ly + 4, 'one bit, during its own time', { size: 11 });
      el('line', { x1: L + 262, x2: L + 284, y1: ly, y2: ly, stroke: C.tail, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, gStatic);
      txt(gStatic, L + 289, ly + 4, 'its tail, spilling into later bits', { size: 11 });
      el('line', { x1: L + 470, x2: L + 492, y1: ly, y2: ly, stroke: col, 'stroke-width': 3 }, gStatic);
      txt(gStatic, L + 497, ly + 4, 'total (received)', { size: 11 });
    }

    // ---- dynamic part (redrawn each frame) ----
    function drawDyn() {
      while (gDyn.firstChild) gDyn.removeChild(gDyn.firstChild);
      var col = eqOn ? C.eq : C.cable, bw = (W - L - R) / NB;
      // each bit's own part and its tail, up to the cursor
      P.forEach(function (p, k) {
        if (!p) return;
        var own = '', tail = '', end = (k + 1) * SPB;
        for (var n = k * SPB; n <= cursor; n++) {
          var pt = X(n).toFixed(1) + ' ' + Y(p[n]).toFixed(1);
          if (n < end) own += (n === k * SPB ? 'M' : 'L') + pt;
          if (n >= end - 1) tail += (n === end - 1 ? 'M' : 'L') + pt;
        }
        if (own) el('path', { d: own, fill: 'none', stroke: col, 'stroke-width': 1.5, opacity: 0.45 }, gDyn);
        if (tail) el('path', { d: tail, fill: 'none', stroke: C.tail, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, gDyn);
      });
      // total received signal
      var d = '';
      for (var n = 0; n <= cursor; n++) d += (n ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(sum[n]).toFixed(1);
      el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 3 }, gDyn);
      el('line', { x1: X(cursor), x2: X(cursor), y1: PT, y2: PB, stroke: '#888', 'stroke-width': 1 }, gDyn);
      // decisions at each sample the cursor has passed
      var last = -1, errors = 0;
      for (var k = 0; k < NB; k++) {
        var si = sampleIdx(k);
        if (si > cursor) break;
        last = k;
        var v = sum[si], read = v > TH ? 1 : 0, ok = read === bits[k];
        if (!ok) errors++;
        el('circle', { cx: X(si), cy: Y(v), r: 4.5, fill: ok ? C.good : C.bad, stroke: '#fff', 'stroke-width': 1 }, gDyn);
        txt(gDyn, L + k * bw + bw / 2, PB + 26, (ok ? '' : '✗') + read, { anchor: 'middle', bold: true, size: 14, color: ok ? C.good : C.bad });
      }
      // stacked bar at the latest sample: tails of earlier bits (gold) + this bit's own part
      if (last >= 0) {
        var s2 = sampleIdx(last), ownV = P[last] ? P[last][s2] : 0, tailV = sum[s2] - ownV;
        var bx = X(s2) - 9;
        el('rect', { x: bx - 8, y: Y(tailV), width: 8, height: Math.max(0, Y(0) - Y(tailV)), fill: C.tail, opacity: 0.85 }, gDyn);
        if (ownV > 0) el('rect', { x: bx - 8, y: Y(tailV + ownV), width: 8, height: Y(tailV) - Y(tailV + ownV), fill: col, opacity: 0.85 }, gDyn);
        var readL = sum[s2] > TH ? 1 : 0, okL = readL === bits[last];
        ui.info.innerHTML = 'Bit ' + (last + 1) + ' (sent <b>' + bits[last] + '</b>): own part <b>' + ownV.toFixed(2) +
          '</b> + tails of earlier bits <b style="color:#8a7232">' + tailV.toFixed(2) + '</b> = <b>' + sum[s2].toFixed(2) +
          '</b> ' + (sum[s2] > TH ? '&gt;' : '&lt;') + ' 0.5 → read <b>' + readL + '</b> ' +
          (okL ? '<span style="color:' + C.good + '">correct</span>' : '<span style="color:' + C.bad + '">WRONG</span>');
      } else {
        ui.info.innerHTML = '&nbsp;';
      }
      if (cursor === N - 1) ui.info.innerHTML += '<br>' + (errors ? '<b style="color:' + C.bad + '">' + errors +
        (errors > 1 ? ' bits' : ' bit') + ' misread</b> because of ISI.' : '<b style="color:' + C.good + '">All bits read correctly.</b>');
    }

    function restart() { compute(); drawStatic(); cursor = 0; hold = 0; drawDyn(); }
    function tick() {
      if (running) {
        if (cursor < N - 1) { cursor = Math.min(N - 1, cursor + 1); drawDyn(); }
        else if (++hold > 150) { cursor = 0; hold = 0; drawDyn(); }
      }
      requestAnimationFrame(tick);
    }

    ui.play.addEventListener('click', function () { running = !running; ui.play.textContent = running ? 'Pause' : 'Play'; });
    ui.mode.addEventListener('click', function () {
      eqOn = !eqOn; ui.mode.textContent = eqOn ? 'Show cable only' : 'Add the equalizer'; restart();
    });
    ui.rand.addEventListener('click', function () {
      for (var k = 0; k < NB; k++) bits[k] = Math.random() < 0.5 ? 1 : 0; restart();
    });
    restart(); requestAnimationFrame(tick);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var svg = document.getElementById('isi-anim');
    if (!svg) return;
    demo(svg, { play: document.getElementById('isi-play'), mode: document.getElementById('isi-mode'),
      rand: document.getElementById('isi-rand'), info: document.getElementById('isi-info') });
  });
})();
