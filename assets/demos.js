/* Small interactive demonstrations. A page uses one with <div class="demo" data-demo="rules"></div> */
window.CourseDemos = (function () {
  var D = {}, orders;
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function normal(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
  function el(root, s) { return root.querySelector(s); }
  var dot = function (x, y, r, c, extra) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + c + '" ' + (extra || '') + '/>'; };
  var line = function (a, b, c, d, col, w) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + col + '" stroke-width="' + (w || 1) + '"/>'; };
  var path = function (p, col, w) { return '<path fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" d="M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + '"/>'; };

  D.rules = function (root) {
    root.innerHTML = '<h4>What will they order next?</h4><p>Tap what is already on the tray. The bars are counted live from 3,000 synthetic canteen orders.</p><div class="chips"></div><output></output><div class="rules"></div>';
    function start(o) {
      var items = Array.from(new Set([].concat.apply([], o))).sort(), on = { 'samosa': 1 };
      var chips = el(root, '.chips');
      chips.innerHTML = items.map(function (i) { return '<button type="button" aria-pressed="' + !!on[i] + '">' + i + '</button>'; }).join('');
      chips.onclick = function (e) { if (e.target.tagName !== 'BUTTON') return; var i = e.target.textContent; on[i] ? delete on[i] : on[i] = 1; e.target.setAttribute('aria-pressed', !!on[i]); draw(); };
      function draw() {
        var A = Object.keys(on), hit = o.filter(function (b) { return A.every(function (a) { return b.indexOf(a) >= 0; }); });
        var out = el(root, 'output'), box = el(root, '.rules');
        if (!A.length) { out.textContent = 'Pick at least one item to form the left side of a rule.'; box.innerHTML = ''; return; }
        out.innerHTML = '<b>' + hit.length + '</b> of ' + o.length + ' orders contain ' + A.join(' + ') + ', so its support is ' + (hit.length / o.length).toFixed(3) + '.' + (hit.length && hit.length < 30 ? ' That is a small count, so treat these rules with suspicion.' : '');
        if (!hit.length) { box.innerHTML = ''; return; }
        box.innerHTML = items.filter(function (i) { return !on[i]; }).map(function (i) {
          var c = hit.filter(function (b) { return b.indexOf(i) >= 0; }).length / hit.length, p = o.filter(function (b) { return b.indexOf(i) >= 0; }).length / o.length;
          return { i: i, c: c, p: p, l: c / p };
        }).sort(function (a, b) { return b.l - a.l; }).slice(0, 5).map(function (r) {
          return '<div class="rule"><span>' + r.i + '</span><span class="track"><i style="width:' + r.c * 100 + '%"></i><b style="left:' + r.p * 100 + '%"></b></span><span>confidence ' + r.c.toFixed(2) + ', lift ' + r.l.toFixed(2) + '</span></div>';
        }).join('') + '<p>Green bar: confidence. Red mark: how often the item is bought anyway. Lift is above 1 when the bar passes the mark.</p>';
      }
      draw();
    }
    if (orders) return start(orders);
    fetch('assets/orders.json').then(function (r) { return r.json(); }).then(function (o) { orders = o; start(o); })
      .catch(function () { el(root, 'output').textContent = 'The order data did not load. Reload the page to try again.'; });
  };

  D.scaling = function (root) {
    root.innerHTML = '<h4>One wrong entry, two scalers</h4><p>Nine students spend between ₹1,200 and ₹2,800 a month. Move the tenth value and watch what happens to everyone else.</p><label>Tenth student: ₹<b></b><input type="range" min="1000" max="30000" step="100" value="3000"></label><svg viewBox="0 0 640 190" role="img" aria-label="Scaled values on two number lines"></svg><output></output>';
    var base = [1200, 1400, 1600, 1750, 1900, 2050, 2200, 2500, 2800], r = el(root, 'input');
    function draw() {
      var x = base.concat(+r.value), mn = Math.min.apply(0, x), mx = Math.max.apply(0, x), s = x.slice().sort(function (a, b) { return a - b; });
      var med = (s[4] + s[5]) / 2, iqr = (s[7] - s[2]);
      el(root, 'b').textContent = (+r.value).toLocaleString('en-IN');
      var g = '<text x="20" y="28">Min–max scaling, 0 to 1</text>' + line(20, 60, 620, 60, 'var(--line)', 2) + '<text x="20" y="118">Robust scaling, (x − median) / IQR, shown from −2 to 4</text>' + line(20, 150, 620, 150, 'var(--line)', 2);
      x.forEach(function (v, i) {
        var c = i === 9 ? 'var(--beet)' : 'var(--leaf)', z = (v - med) / iqr;
        g += dot(20 + 600 * (v - mn) / (mx - mn), 60, 8, c, 'fill-opacity=".75"') + dot(20 + 600 * Math.min(1, (z + 2) / 6), 150, 8, c, 'fill-opacity=".75"');
      });
      el(root, 'svg').innerHTML = g;
      el(root, 'output').textContent = 'After min–max scaling, the nine ordinary students occupy ' + ((2800 - 1200) / (mx - mn) * 100).toFixed(0) + '% of the range.' + ((mx > 12000) ? ' The outlier has squeezed them together. Robust scaling keeps them apart.' : '');
    }
    r.oninput = draw; draw();
  };

  D.polyfit = function (root) {
    root.innerHTML = '<h4>Underfit, fit, overfit</h4><p>Twelve training points (green) and twelve test points (red) from the same curve. Raise the degree.</p><label>Polynomial degree: <b></b><input type="range" min="0" max="10" value="1"></label><svg viewBox="0 0 640 300" role="img" aria-label="Polynomial fit"></svg><output></output>';
    var r = rnd(77), f = function (x) { return Math.sin(3 * x) + .4 * x; }, tr = [], te = [], i;
    for (i = 0; i < 12; i++) { var a = -1 + 2 * i / 11; tr.push([a, f(a) + .28 * normal(r)]); var b = -0.95 + 1.9 * r(); te.push([b, f(b) + .28 * normal(r)]); }
    function fit(P, d) {
      var n = d + 1, A = [], j, k;
      for (j = 0; j < n; j++) { A[j] = []; for (k = 0; k < n; k++) A[j][k] = P.reduce(function (s, p) { return s + Math.pow(p[0], j + k); }, 0) + (j === k ? 1e-9 : 0); A[j][n] = P.reduce(function (s, p) { return s + p[1] * Math.pow(p[0], j); }, 0); }
      for (j = 0; j < n; j++) { var m = j; for (k = j; k < n; k++) if (Math.abs(A[k][j]) > Math.abs(A[m][j])) m = k; var t = A[j]; A[j] = A[m]; A[m] = t; for (k = 0; k < n; k++) if (k !== j) { var q = A[k][j] / A[j][j]; for (var l = j; l <= n; l++) A[k][l] -= q * A[j][l]; } }
      return A.map(function (row, z) { return row[n] / row[z]; });
    }
    function ev(w, x) { return w.reduce(function (s, c, j) { return s + c * Math.pow(x, j); }, 0); }
    function rmse(w, P) { return Math.sqrt(P.reduce(function (s, p) { return s + Math.pow(ev(w, p[0]) - p[1], 2); }, 0) / P.length); }
    var X = function (x) { return 320 + x * 295; }, Y = function (y) { return 150 - Math.max(-1.9, Math.min(1.9, y)) * 75; }, inp = el(root, 'input');
    function draw() {
      var d = +inp.value, w = fit(tr, d), p = [], x; for (x = -1; x <= 1.001; x += .01) p.push([X(x), Y(ev(w, x))]);
      el(root, 'b').textContent = d;
      el(root, 'svg').innerHTML = path(p, 'var(--turmeric)', 3) + te.map(function (q) { return dot(X(q[0]), Y(q[1]), 5, 'var(--beet)'); }).join('') + tr.map(function (q) { return dot(X(q[0]), Y(q[1]), 6, 'var(--leaf)'); }).join('');
      var best = 0, bv = 1e9; for (var k = 0; k <= 10; k++) { var v = rmse(fit(tr, k), te); if (v < bv) { bv = v; best = k; } }
      el(root, 'output').innerHTML = 'Training RMSE <b>' + rmse(w, tr).toFixed(2) + '</b>, test RMSE <b>' + rmse(w, te).toFixed(2) + '</b>. ' + (rmse(w, te) < 1.15 * bv ? 'Test error is close to the best on offer (degree ' + best + '). Among degrees this good, prefer the simplest.' : d < best ? 'Both errors can still fall: the model is too simple.' : 'Training error keeps falling while test error does not: the model is learning noise.');
    }
    inp.oninput = draw; draw();
  };

  D.kmeans = function (root) {
    root.innerHTML = '<h4>K-means, one step at a time</h4><p>Click the chart to place up to four centres, then run the two steps yourself.</p><svg viewBox="0 0 640 340" role="img" aria-label="K-means scatter plot" style="cursor:crosshair"></svg><button class="btn step" type="button">Assign points</button><button class="btn alt reset" type="button">Start again</button><output></output>';
    var r = rnd(9), P = [], C, L, phase, col = ['var(--leaf)', 'var(--beet)', 'var(--turmeric)', '#4a7fb5'];
    [[150, 100], [330, 250], [500, 110]].forEach(function (c) { for (var i = 0; i < 35; i++) P.push([c[0] + 38 * normal(r), c[1] + 30 * normal(r)]); });
    var svg = el(root, 'svg'), btn = el(root, '.step'), out = el(root, 'output');
    function sse() { return P.reduce(function (s, p, i) { return s + Math.pow(p[0] - C[L[i]][0], 2) + Math.pow(p[1] - C[L[i]][1], 2); }, 0) / 1000; }
    function draw() {
      svg.innerHTML = P.map(function (p, i) { return dot(p[0], p[1], 5, L ? col[L[i]] : 'var(--soft)', 'fill-opacity=".7"'); }).join('') + C.map(function (c, i) { return '<path d="M' + (c[0] - 11) + ' ' + c[1] + 'h22M' + c[0] + ' ' + (c[1] - 11) + 'v22" stroke="var(--ink)" stroke-width="7"/><path d="M' + (c[0] - 9) + ' ' + c[1] + 'h18M' + c[0] + ' ' + (c[1] - 9) + 'v18" stroke="' + col[i] + '" stroke-width="3"/>'; }).join('');
      btn.textContent = phase ? 'Move centres to the mean' : 'Assign points';
    }
    function reset() { C = []; L = null; phase = 0; out.textContent = 'Place 2 to 4 centres.'; draw(); }
    svg.onclick = function (e) { if (C.length > 3 || L) return; var b = svg.getBoundingClientRect(); C.push([(e.clientX - b.left) * 640 / b.width, (e.clientY - b.top) * 340 / b.height]); out.textContent = C.length + ' centre' + (C.length > 1 ? 's' : '') + ' placed.'; draw(); };
    btn.onclick = function () {
      if (C.length < 2) { out.textContent = 'Click the chart to place at least two centres first.'; return; }
      if (!phase) {
        var N = P.map(function (p) { var b = 0, m = 1e9; C.forEach(function (c, i) { var d = Math.pow(p[0] - c[0], 2) + Math.pow(p[1] - c[1], 2); if (d < m) { m = d; b = i; } }); return b; });
        var same = L && N.every(function (v, i) { return v === L[i]; }); L = N; phase = 1;
        out.innerHTML = 'Within-cluster sum of squares: <b>' + sse().toFixed(1) + '</b> thousand.' + (same ? ' No point changed cluster, so the algorithm has converged.' : '');
      } else {
        C = C.map(function (c, k) { var q = P.filter(function (_, i) { return L[i] === k; }); return q.length ? [0, 1].map(function (a) { return q.reduce(function (s, p) { return s + p[a]; }, 0) / q.length; }) : c; }); phase = 0;
        out.innerHTML = 'Centres moved. Within-cluster sum of squares: <b>' + sse().toFixed(1) + '</b> thousand.';
      }
      draw();
    };
    el(root, '.reset').onclick = reset; reset();
  };

  D.ar = function (root) {
    root.innerHTML = '<h4>What does φ do to a series?</h4><p>An AR(1) series, today = φ × yesterday + noise, with its sample ACF below. The noise stays the same while you move φ.</p><label>φ = <b></b><input type="range" min="-0.95" max="1" step="0.05" value="0.6"></label><svg viewBox="0 0 640 330" role="img" aria-label="Series and autocorrelation"></svg><output></output>';
    var r = rnd(31), e = [], i, inp = el(root, 'input'); for (i = 0; i < 160; i++) e.push(normal(r));
    function draw() {
      var p = +inp.value, y = [0], k; for (i = 1; i < 160; i++) y.push(p * y[i - 1] + e[i]);
      var mx = Math.max.apply(0, y.map(Math.abs)), m = y.reduce(function (a, b) { return a + b; }) / 160, v = y.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0);
      var g = path(y.map(function (q, j) { return [10 + j * 3.9, 90 - q / mx * 78]; }), 'var(--leaf)', 2) + line(10, 260, 630, 260, 'var(--line)', 1);
      var ci = 1.96 / Math.sqrt(160); g += '<rect x="10" width="620" y="' + (260 - 60 * ci) + '" height="' + 120 * ci + '" fill="var(--turmeric)" fill-opacity=".25"/><text x="12" y="192">ACF at lags 1 to 20. Bars inside the band are consistent with zero.</text>';
      for (k = 1; k <= 20; k++) { var s = 0; for (i = k; i < 160; i++) s += (y[i] - m) * (y[i - k] - m); var a = s / v; g += line(10 + k * 29, 260, 10 + k * 29, 260 - 60 * a, 'var(--beet)', 7); }
      el(root, 'b').textContent = p.toFixed(2); el(root, 'svg').innerHTML = g;
      el(root, 'output').textContent = p > .98 ? 'φ = 1 is a random walk: not stationary, and the ACF dies very slowly. Difference it first.' : p > .1 ? 'Stationary. The ACF decays roughly like φ, φ², φ³…' : p < -.1 ? 'Stationary, but it alternates sign, and so does the ACF.' : 'Close to white noise: almost nothing to forecast from.';
    }
    inp.oninput = draw; draw();
  };

  D.fair = function (root) {
    root.innerHTML = '<h4>One cut-off, two groups</h4><p>A model scores students for a fee-support offer. Filled dots truly need support. Move the cut-offs.</p><label>Cut-off for hostel students: <b class="a"></b><input class="ia" type="range" min="0" max="100" value="50"></label><label>Cut-off for day scholars: <b class="b"></b><input class="ib" type="range" min="0" max="100" value="50"></label><svg viewBox="0 0 640 210" role="img" aria-label="Scores for two groups"></svg><output></output>';
    var r = rnd(5), G = [0, 1].map(function (g) { var a = []; for (var i = 0; i < 60; i++) { var y = r() < (g ? .35 : .5); a.push([Math.max(1, Math.min(99, (y ? 62 : 40) - (g ? 12 : 0) + 13 * normal(r))), y, r()]); } return a; });
    function draw() {
      var t = [+el(root, '.ia').value, +el(root, '.ib').value], s = '', o = [];
      G.forEach(function (a, g) {
        var y0 = 20 + g * 100; s += '<text x="10" y="' + (y0 + 2) + '">' + (g ? 'Day scholars' : 'Hostel students') + '</text>';
        a.forEach(function (p) { s += dot(20 + p[0] * 6, y0 + 14 + p[2] * 58, 5, p[1] ? 'var(--leaf)' : 'none', 'stroke="var(--leaf)" stroke-width="1.5"'); });
        s += line(20 + t[g] * 6, y0 + 8, 20 + t[g] * 6, y0 + 80, 'var(--beet)', 3);
        var sel = a.filter(function (p) { return p[0] >= t[g]; }), pos = a.filter(function (p) { return p[1]; });
        o.push([sel.length / a.length, pos.filter(function (p) { return p[0] >= t[g]; }).length / pos.length]);
      });
      el(root, '.a').textContent = t[0]; el(root, '.b').textContent = t[1]; el(root, 'svg').innerHTML = s;
      var f = function (x) { return (x * 100).toFixed(0) + '%'; };
      el(root, 'output').innerHTML = 'Offered support: hostel <b>' + f(o[0][0]) + '</b>, day scholars <b>' + f(o[1][0]) + '</b>.<br>Of those who truly need it, reached: hostel <b>' + f(o[0][1]) + '</b>, day scholars <b>' + f(o[1][1]) + '</b>.';
    }
    root.querySelectorAll('input').forEach(function (x) { x.oninput = draw; }); draw();
  };

  return { all: D, h: { rnd: rnd, normal: normal, el: el, dot: dot, line: line, path: path }, mount: function () { document.querySelectorAll('.demo[data-demo]').forEach(function (n) { if (!n.dataset.on && D[n.dataset.demo]) { n.dataset.on = 1; D[n.dataset.demo](n); } }); } };
})();
