/* 3D view of an NMOS transistor (original drawing; concept after Prof. Razavi's Figs. 2.2 and 2.3).
   Boxes are drawn with a simple orthographic projection; drag (or use the slider) to turn the view.
   World axes: x = along the channel (source -> drain), y = into the page (width W), z = up.
   The front face (y = 0) is a cut, so it shows the cross-section. Sizes are not to scale
   (the oxide is drawn far thicker than it really is). */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var INK = '#0c2340';

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // geometry
  var W = 5, LD = 0.45, XG = 1.7;                     // gate from -XG..XG (L_drawn), junctions at +-(XG-LD)
  var XJ = XG - LD, TOX = 0.28, TPOLY = 1.0;
  // boxes in draw order (later = drawn on top): [x0,x1, y0,y1, z0,z1, fill, name]
  var boxes = [
    [-8.6, 6.4, 0, W, -4.2, 0, '#eadcc8', 'sub'],
    [-7.9, -6.3, 0, W, -0.9, 0.001, '#e8a598', 'p+'],
    [-5.0, -XJ, 0, W, -1.25, 0.001, '#8fb3e0', 'n+S'],
    [XJ, 5.0, 0, W, -1.25, 0.001, '#8fb3e0', 'n+D'],
    [-XG, XG, 0, W, 0, TOX, '#fbf3c4', 'ox'],
    [-XG, XG, 0, W, TOX, TOX + TPOLY, '#b03a2e', 'poly']
  ];
  // the six faces of a box: [corner indices], outward normal
  var FACES = [
    [[0, 1, 3, 2], [0, 0, -1]], [[4, 6, 7, 5], [0, 0, 1]],
    [[0, 4, 5, 1], [0, -1, 0]], [[2, 3, 7, 6], [0, 1, 0]],
    [[0, 2, 6, 4], [-1, 0, 0]], [[1, 5, 7, 3], [1, 0, 0]]
  ];
  // 'L_eff' -> L with subscript eff
  function subText(t, s) {
    var m = s.match(/^(.*?)([A-Za-z])_([A-Za-z]+)(.*)$/);
    if (!m) { t.textContent = s; return; }
    t.appendChild(document.createTextNode(m[1] + m[2]));
    var sub = document.createElementNS(NS, 'tspan');
    sub.setAttribute('baseline-shift', 'sub'); sub.setAttribute('font-size', '75%');
    sub.textContent = m[3]; t.appendChild(sub);
    if (m[4]) t.appendChild(document.createTextNode(m[4]));
  }
  function corners(b) {
    var c = [];
    for (var i = 0; i < 8; i++) c.push([i & 1 ? b[1] : b[0], i & 2 ? b[3] : b[2], i & 4 ? b[5] : b[4]]);
    return c;
  }

  function demo(svg, slider) {
    var VW = 640, VH = 380;
    svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH);
    var yaw = -28 * Math.PI / 180, el_ = 28 * Math.PI / 180, S = 27, CX = 335, CY = 190;

    function P(p) {                                     // world -> screen
      var cy = Math.cos(yaw), sy = Math.sin(yaw);
      var xr = p[0] * cy - (p[1] - W / 2) * sy, yr = p[0] * sy + (p[1] - W / 2) * cy;
      return [CX + xr * S, CY - (p[2] * Math.cos(el_) + yr * Math.sin(el_)) * S];
    }
    function visible(n) {
      var cy = Math.cos(yaw), sy = Math.sin(yaw);
      var nyr = n[0] * sy + n[1] * cy;                  // rotated normal (depth part)
      return -nyr * Math.cos(el_) + n[2] * Math.sin(el_) > 1e-6;
    }
    function pts(list) { return list.map(function (p) { var q = P(p); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }

    function line(g, a, b, o) {
      var p = P(a), q = P(b);
      return el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: (o && o.color) || INK,
        'stroke-width': (o && o.w) || 1.2, 'stroke-dasharray': (o && o.dash) || 'none' }, g);
    }
    function label(g, at, s, o) {
      o = o || {};
      var p = P(at);
      var t = el('text', { x: p[0] + (o.dx || 0), y: p[1] + (o.dy || 0), fill: o.color || INK,
        'font-size': o.size || 12, 'font-family': 'Arial, sans-serif', 'text-anchor': o.anchor || 'middle' }, g);
      if (o.bold) t.setAttribute('font-weight', 'bold');
      if (o.italic) t.setAttribute('font-style', 'italic');
      subText(t, s);
      return t;
    }
    function dim(g, a, b, text, o) {                    // dimension line with end ticks
      o = o || {};
      line(g, a, b, { color: o.color || INK, w: 1.3 });
      var p = P(a), q = P(b), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      var nx = -dy / L * 5, ny = dx / L * 5;
      [p, q].forEach(function (r) {
        el('line', { x1: r[0] - nx, y1: r[1] - ny, x2: r[0] + nx, y2: r[1] + ny, stroke: o.color || INK, 'stroke-width': 1.3 }, g);
      });
      label(g, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], text,
        { dx: o.dx || 0, dy: o.dy || -6, color: o.color || INK, bold: true, italic: true });
    }

    var g = el('g', {}, svg);
    function draw() {
      while (g.firstChild) g.removeChild(g.firstChild);
      boxes.forEach(function (b) {
        var c = corners(b);
        var embedded = /^[pn]\+/.test(b[7]);           // regions inside the substrate: only top + front show
        FACES.forEach(function (f) {
          if (!visible(f[1])) return;
          if (embedded && !(f[1][2] === 1 || f[1][1] === -1)) return;
          var shade = f[1][2] === 1 ? 1 : (f[1][1] === -1 ? 0.9 : 0.78);   // top light, front mid, sides darker
          el('polygon', { points: pts(f[0].map(function (i) { return c[i]; })), fill: b[6],
            'fill-opacity': 1, stroke: INK, 'stroke-width': 0.8,
            style: 'filter:brightness(' + shade + ')' }, g);
        });
      });
      // terminals: short wires up from each region, with letters
      var T = [['S', [-3.4, W / 2, 0.001]], ['D', [4.1, W / 2, 0.001]], ['G', [0, W / 2, TOX + TPOLY]], ['B', [-7.1, W / 2, 0.001]]];
      T.forEach(function (t) {
        var top = [t[1][0], t[1][1], t[1][2] + 1.5];
        line(g, t[1], top, { w: 2 });
        el('circle', { cx: P(top)[0], cy: P(top)[1], r: 3, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }, g);
        label(g, top, t[0], { dy: -8, bold: true, size: 14 });
      });
      // region labels on the front (cut) face
      label(g, [-3.3, 0, -0.75], 'n+', { bold: true, size: 13 });
      label(g, [3.3, 0, -0.75], 'n+', { bold: true, size: 13 });
      label(g, [-7.1, 0, -0.55], 'p+', { bold: true, size: 12 });
      label(g, [-5.6, 0, -3.2], 'p− substrate (bulk / body)', { size: 12 });
      label(g, [0, 0, TOX + TPOLY / 2], 'poly', { color: '#fff', bold: true, dy: 4 });
      // dimensions on the front face
      var y0 = -0.02;
      dim(g, [-XG, y0, TOX + TPOLY + 0.35], [XG, y0, TOX + TPOLY + 0.35], 'L_drawn', { dy: -6 });
      line(g, [-XJ, y0, 0], [-XJ, y0, -1.9], { dash: '3 3', w: 1 });
      line(g, [XJ, y0, 0], [XJ, y0, -1.9], { dash: '3 3', w: 1 });
      dim(g, [-XJ, y0, -1.9], [XJ, y0, -1.9], 'L_eff', { dy: 16 });
      line(g, [XG, y0, 0], [XG, y0, -2.55], { dash: '3 3', w: 1 });
      dim(g, [XJ, y0, -2.55], [XG, y0, -2.55], 'L_D', { dy: 16, dx: 14, color: '#7a5c00' });
      // W along the gate's top right edge
      dim(g, [XG + 0.35, 0, TOX + TPOLY], [XG + 0.35, W, TOX + TPOLY], 'W', { dx: 18, dy: 8 });
      // t_ox: leader to the oxide
      var ox = P([-XG, 0, TOX / 2]), lx = ox[0] - 30, ly = ox[1] + 125;   // leader down to free space under the device
      el('line', { x1: ox[0], y1: ox[1], x2: lx, y2: ly - 4, stroke: INK, 'stroke-width': 1 }, g);
      var t = el('text', { x: lx, y: ly + 10, fill: INK, 'font-size': 12, 'font-family': 'Arial, sans-serif',
        'text-anchor': 'middle' }, g);
      subText(t, 'gate oxide (SiO₂), thickness t_ox');
      // channel hint
      label(g, [0, 0, -0.75], 'channel', { size: 10, color: '#555' });
    }

    function setYaw(deg) { yaw = deg * Math.PI / 180; draw(); }
    if (slider) slider.addEventListener('input', function () { setYaw(+slider.value); });
    var dragging = false, x0 = 0, yaw0 = 0;
    svg.style.cursor = 'grab';
    svg.addEventListener('pointerdown', function (e) { dragging = true; x0 = e.clientX; yaw0 = yaw * 180 / Math.PI; svg.style.cursor = 'grabbing'; });
    window.addEventListener('pointerup', function () { dragging = false; svg.style.cursor = 'grab'; });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var d = Math.max(-60, Math.min(60, yaw0 + (e.clientX - x0) * 0.4));
      if (slider) slider.value = d;
      setYaw(d);
    });
    draw();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var svg = document.getElementById('mos3d');
    if (svg) demo(svg, document.getElementById('mos3d-yaw'));
  });
})();
