/* Algorithm visualisers. Each entry of CourseDemos.all draws into <div class="demo" data-demo="name"></div>. No libraries. */
(function () {
  var D = CourseDemos.all, h = CourseDemos.h, rnd = h.rnd, normal = h.normal, el = h.el, dot = h.dot, line = h.line, path = h.path;
  var LEAF = 'var(--leaf)', BEET = 'var(--beet)', TUR = 'var(--turmeric)', INK = 'var(--ink)', SOFT = 'var(--soft)', LINE = 'var(--line)', BLUE = '#4a7fb5';
  var COL = [LEAF, BEET, TUR, BLUE, '#8a63b8', '#7a8a2e'];
  var text = function (x, y, s, a) { return '<text x="' + x + '" y="' + y + '" ' + (a || '') + '>' + s + '</text>'; };
  var rect = function (x, y, w, hh, f, a) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + Math.max(0, hh) + '" fill="' + f + '" ' + (a || '') + '/>'; };
  var mean = function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; };
  var sd = function (a) { var m = mean(a); return Math.sqrt(a.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / (a.length - 1)); };
  var median = function (a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function frame(root, title, intro, box, ctl, label) {
    root.innerHTML = '<h4>' + title + '</h4><p>' + intro + '</p>' + (ctl || '') + (box ? '<svg viewBox="0 0 640 ' + box + '" role="img" aria-label="' + (label || title) + '"></svg>' : '') + '<div class="after"></div><output aria-live="polite"></output>';
  }
  function xy(svg, e, H) { var b = svg.getBoundingClientRect(); return [(e.clientX - b.left) * 640 / b.width, (e.clientY - b.top) * H / b.height]; }
  function slider(cls, name, a, b, s, v) { return '<label>' + name + ' <b class="v-' + cls + '">' + v + '</b><input class="' + cls + '" type="range" min="' + a + '" max="' + b + '" step="' + s + '" value="' + v + '"></label>'; }
  function select(cls, name, o) { return '<label>' + name + ' <select class="' + cls + '">' + o.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></label>'; }
  function player(root, step, ms) { // Play / Pause button that stops itself when the page changes or step() returns false
    var b = el(root, '.play'), t = null;
    function stop() { clearInterval(t); t = null; b.textContent = 'Play'; }
    b.onclick = function () { if (t) return stop(); b.textContent = 'Pause'; t = setInterval(function () { if (!document.contains(root) || step() === false) stop(); }, ms); };
    return stop;
  }
  function getJSON(root, u, f) { fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(f).catch(function () { el(root, 'output').textContent = 'The data did not load. Reload the page to try again.'; }); }
  function gauss(P, y, it, lr) { // logistic regression by gradient descent; P rows already scaled
    var d = P[0].length, w = Array(d + 1).fill(0), n = P.length;
    for (var k = 0; k < it; k++) { var g = Array(d + 1).fill(0); P.forEach(function (p, i) { var z = w[d]; for (var j = 0; j < d; j++) z += w[j] * p[j]; var e = 1 / (1 + Math.exp(-z)) - y[i]; for (j = 0; j < d; j++) g[j] += e * p[j]; g[d] += e; }); for (var j = 0; j <= d; j++) w[j] -= lr * g[j] / n; }
    return w;
  }

  /* ---------- the whole pipeline on the real course data ---------- */
  D.pipeline = function (root) {
    frame(root, 'Follow the data through the pipeline', 'All 605 rows of students.csv are processed in your browser. Nine of them are shown. Changed cells are highlighted.', 0,
      '<div class="stages"></div><div class="scroll" tabindex="0"><table class="pipe"></table></div>');
    getJSON(root, 'assets/students.json', function (J) {
      var c = {}; J.cols.forEach(function (n, i) { c[n] = i; });
      var R = J.rows.map(function (r, i) { return { i: i, id: r[c.student_id], hostel: r[c.hostel], visits: r[c.visits_per_week], spend: r[c.monthly_spend], wait: r[c.avg_wait_min], sat: r[c.satisfaction], y: r[c.renewed] }; });
      var seen = {}; R.forEach(function (r) { r.dup = !!seen[r.id]; seen[r.id] = 1; });
      var K = R.filter(function (r) { return !r.dup; }), F = ['visits', 'spend', 'wait', 'sat'];
      K.forEach(function (r) { r.bad = r.spend > 4871 && r.visits > 0 && r.spend / (4.3 * r.visits) > 300; });
      var g = rnd(11), o = K.map(function (r) { return [g(), r]; }).sort(function (a, b) { return a[0] - b[0]; }); o.forEach(function (q, i) { q[1].set = i < 450 ? 'train' : 'test'; });
      var T = K.filter(function (r) { return r.set === 'train'; }), E = K.filter(function (r) { return r.set === 'test'; }), med = {}, mu = {}, s = {};
      F.forEach(function (f) { med[f] = median(T.map(function (r) { return f === 'spend' && r.bad ? null : r[f]; }).filter(function (v) { return v !== null; })); });
      K.forEach(function (r) { r.imp = {}; F.forEach(function (f) { r.imp[f] = r[f] === null || (f === 'spend' && r.bad) ? med[f] : r[f]; }); });
      F.forEach(function (f) { var v = T.map(function (r) { return r.imp[f]; }); mu[f] = mean(v); s[f] = sd(v); });
      K.forEach(function (r) { r.z = F.map(function (f) { return (r.imp[f] - mu[f]) / s[f]; }); r.h = r.hostel === 'yes' ? 1 : 0; r.x = r.z.concat(r.h); });
      var w = gauss(T.map(function (r) { return r.x; }), T.map(function (r) { return r.y; }), 400, .5);
      K.forEach(function (r) { r.p = 1 / (1 + Math.exp(-r.x.reduce(function (a, v, j) { return a + v * w[j]; }, w[5]))); });
      var acc = mean(E.map(function (r) { return +((r.p >= .5) === (r.y === 1)); })), base = Math.max(mean(E.map(function (r) { return r.y; })), 1 - mean(E.map(function (r) { return r.y; })));
      var nm = F.reduce(function (a, f) { return a + K.filter(function (r) { return r[f] === null; }).length; }, 0), nd = R.length - K.length, nb = K.filter(function (r) { return r.bad; }).length;
      var show = [], add = function (r) { if (r && show.indexOf(r) < 0) show.push(r); };
      var dp = R.filter(function (r) { return r.dup; })[0]; add(K.filter(function (r) { return r.id === dp.id; })[0]); add(dp);
      K.filter(function (r) { return r.bad; }).slice(0, 2).forEach(add); ['spend', 'wait', 'sat'].forEach(function (f) { add(K.filter(function (r) { return r[f] === null && !r.bad; })[0]); });
      E.slice(0, 2).forEach(add);
      var N = [['Raw data', R.length + ' rows. It looks fine at first glance. Can you spot the repeated student and the impossible spending?'],
        ['Remove duplicates', nd + ' repeated rows removed, ' + K.length + ' students left.'],
        ['Flag errors', nb + ' spending values work out at more than ₹300 a visit. They look like an extra zero, so they are treated as missing.'],
        ['Split', T.length + ' students to learn from, ' + E.length + ' locked away for the final test. This happens before anything is learnt from the data.'],
        ['Fill gaps', (nm + nb) + ' gaps filled with the training median, for example ₹' + Math.round(med.spend) + ' for spending. The test rows get the training median too.'],
        ['Scale and encode', 'Numbers become distances from the training mean, in standard deviations. Hostel yes/no becomes 1/0.'],
        ['Train', 'Logistic regression finds one weight for each column: visits ' + w[0].toFixed(2) + ', spend ' + w[1].toFixed(2) + ', wait ' + w[2].toFixed(2) + ', satisfaction ' + w[3].toFixed(2) + ', hostel ' + w[4].toFixed(2) + '. Spend looks negative only because it nearly repeats visits: that is multicollinearity.'],
        ['Evaluate', 'On the ' + E.length + ' unseen students the model is right ' + (acc * 100).toFixed(0) + '% of the time. Always guessing the larger class gives ' + (base * 100).toFixed(0) + '%. Only the gap between the two is the model’s achievement.']], at = 0;
      var st = el(root, '.stages'); st.innerHTML = N.map(function (n, i) { return '<button type="button" data-i="' + i + '">' + (i + 1) + '. ' + n[0] + '</button>'; }).join('');
      st.onclick = function (e) { if (e.target.dataset.i) { at = +e.target.dataset.i; draw(); } };
      function draw() {
        st.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-current', i === at ? 'step' : 'false'); });
        var cell = function (v, hot) { return '<td' + (hot ? ' class="hot"' : '') + '>' + v + '</td>'; }, H = ['Student', 'Hostel', 'Visits', 'Spend (₹)', 'Wait', 'Satisf.'];
        if (at >= 3) H.push('Set'); H.push('Renewed'); if (at >= 6) H.push('P(renew)'); if (at >= 7) H.push('Verdict');
        el(root, '.pipe').innerHTML = '<thead><tr>' + H.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + show.map(function (r) {
          if (r.dup && at > 1) return '';
          var x = '<tr' + (r.dup && at === 1 ? ' class="gone"' : '') + '>' + cell(r.id, r.dup && at === 0);
          x += cell(at >= 5 ? r.h : r.hostel, at === 5);
          F.forEach(function (f, j) {
            var bad = f === 'spend' && r.bad, miss = r[f] === null;
            if (at >= 5) x += cell(r.z[j].toFixed(2), at === 5);
            else if (at === 4) x += cell(Math.round(r.imp[f] * 10) / 10, bad || miss);
            else if (miss || (bad && at >= 2)) x += cell(bad && at === 2 ? '<s>' + r[f] + '</s>' : 'missing', at === 2 ? bad : false);
            else x += cell(r[f]);
          });
          if (at >= 3) x += cell(r.set, at === 3);
          x += cell(r.y ? 'yes' : 'no'); if (at >= 6) x += cell(r.p.toFixed(2), at === 6);
          if (at >= 7) x += cell(r.set === 'test' ? ((r.p >= .5) === (r.y === 1) ? 'right' : 'wrong') : 'not tested', r.set === 'test');
          return x + '</tr>';
        }).join('') + '</tbody>';
        el(root, '.after').innerHTML = '<button class="btn alt back" type="button"' + (at ? '' : ' disabled') + '>Back</button><button class="btn next" type="button"' + (at < 7 ? '' : ' disabled') + '>Next stage</button>';
        el(root, '.back').onclick = function () { at--; draw(); }; el(root, '.next').onclick = function () { at++; draw(); };
        el(root, 'output').innerHTML = '<b>' + N[at][0] + '.</b> ' + N[at][1];
      }
      draw();
    });
  };

  D.pca = function (root) {
    frame(root, 'PCA: find the best viewing direction', 'Turn the line. Each point drops onto it at a right angle. PCA wants the shadows spread as widely as possible.', 340, slider('a', 'Angle in degrees:', 0, 179, 1, 100), 'Scatter plot with a rotating projection line');
    var r = rnd(21), P = []; for (var i = 0; i < 45; i++) { var u = normal(r) * 95, v = normal(r) * 26; P.push([u * .82 - v * .57, u * .57 + v * .82]); }
    var m = [mean(P.map(function (p) { return p[0]; })), mean(P.map(function (p) { return p[1]; }))]; P = P.map(function (p) { return [p[0] - m[0], p[1] - m[1]]; });
    var share = function (d) { var a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), t = 0, z = 0; P.forEach(function (p) { z += Math.pow(p[0] * c + p[1] * s, 2); t += p[0] * p[0] + p[1] * p[1]; }); return z / t; };
    var best = 0; for (i = 0; i < 180; i++) if (share(i) > share(best)) best = i;
    el(root, '.after').innerHTML = '<button class="btn" type="button">Jump to the first component</button>';
    var inp = el(root, '.a');
    function draw() {
      var d = +inp.value, a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), X = function (x) { return 320 + x; }, Y = function (y) { return 170 - y * .9; }, g = line(X(-330 * c), 170 + 330 * s * .9, X(330 * c), 170 - 330 * s * .9, TUR, 3);
      P.forEach(function (p) { var z = p[0] * c + p[1] * s; g += line(X(p[0]), Y(p[1]), X(z * c), Y(z * s), LINE, 1.2) + dot(X(z * c), Y(z * s), 4, BEET) + dot(X(p[0]), Y(p[1]), 5, LEAF, 'fill-opacity=".7"'); });
      el(root, 'svg').innerHTML = g; el(root, '.v-a').textContent = d;
      el(root, 'output').innerHTML = 'This one number per point keeps <b>' + (share(d) * 100).toFixed(0) + '%</b> of the total variance.' + (d === best ? ' This is the best possible: the first principal component.' : '');
    }
    inp.oninput = draw; el(root, '.btn').onclick = function () { inp.value = best; draw(); }; draw();
  };

  D.distance = function (root) {
    frame(root, 'Two ways to measure one gap', 'A is fixed. Click anywhere to move B. The shaded shapes cover every point at least as near to A as B is.', 340, '', 'Grid with two points and two distances');
    var S = 30, A = [7, 6], B = [12, 3], svg = el(root, 'svg'); svg.style.cursor = 'crosshair';
    function draw() {
      var g = '', i, X = function (p) { return 20 + p * S; }, Y = X; for (i = 0; i <= 20; i++) g += line(X(i), 20, X(i), 320, LINE, .6); for (i = 0; i <= 10; i++) g += line(20, Y(i), 620, Y(i), LINE, .6);
      var dx = B[0] - A[0], dy = B[1] - A[1], e = Math.hypot(dx, dy), m = Math.abs(dx) + Math.abs(dy), ax = X(A[0]), ay = Y(A[1]);
      g += '<circle cx="' + ax + '" cy="' + ay + '" r="' + e * S + '" fill="' + LEAF + '" fill-opacity=".1" stroke="' + LEAF + '"/><path d="M' + (ax - m * S) + ' ' + ay + 'L' + ax + ' ' + (ay - m * S) + 'L' + (ax + m * S) + ' ' + ay + 'L' + ax + ' ' + (ay + m * S) + 'Z" fill="' + BEET + '" fill-opacity=".08" stroke="' + BEET + '"/>';
      g += path([[ax, ay], [X(B[0]), ay], [X(B[0]), Y(B[1])]], BEET, 4) + line(ax, ay, X(B[0]), Y(B[1]), LEAF, 4) + dot(ax, ay, 8, INK) + dot(X(B[0]), Y(B[1]), 8, TUR) + text(ax - 22, ay + 5, 'A') + text(X(B[0]) + 12, Y(B[1]) + 5, 'B');
      svg.innerHTML = g; el(root, 'output').innerHTML = 'Horizontal gap ' + Math.abs(dx) + ', vertical gap ' + Math.abs(dy) + '.<br>Euclidean (green, straight): <b>' + e.toFixed(2) + '</b>. Manhattan (red, along the grid): <b>' + m + '</b>.' + (dx && dy ? ' Manhattan is longer whenever both gaps are non-zero.' : ' With one gap at zero, they agree.');
    }
    svg.onclick = function (e) { var p = xy(svg, e, 340); B = [Math.max(0, Math.min(20, Math.round((p[0] - 20) / S))), Math.max(0, Math.min(10, Math.round((p[1] - 20) / S)))]; draw(); }; draw();
  };

  D.apriori = function (root) {
    frame(root, 'Apriori climbs the lattice', 'Five orders: {idli, vada, coffee}, {idli, vada}, {dosa, coffee}, {idli, vada, dosa, coffee}, {idli, coffee}. Each box is an itemset.', 330, slider('m', 'Minimum support count:', 1, 4, 1, 2), 'Itemset lattice');
    var I = ['idli', 'vada', 'dosa', 'coffee'], O = [11, 3, 12, 15, 9].map(function (b) { return b; }), lv = 0, stop;
    // bits: idli 1, vada 2, dosa 4, coffee 8
    var bits = function (s) { var n = 0; while (s) { n += s & 1; s >>= 1; } return n; }, sets = []; for (var s = 1; s < 16; s++) sets.push(s);
    var name = function (s) { return I.filter(function (_, i) { return s >> i & 1; }); }, sup = function (s) { return O.filter(function (o) { return (o & s) === s; }).length; };
    el(root, '.after').innerHTML = '<button class="btn step" type="button">Count next level</button><button class="btn alt play" type="button">Play</button><button class="btn alt reset" type="button">Start again</button>';
    var pos = {}; [1, 2, 3, 4].forEach(function (k) { var q = sets.filter(function (s) { return bits(s) === k; }); q.forEach(function (s, i) { pos[s] = [(i + .5) * 640 / q.length, 35 + (k - 1) * 85]; }); });
    function draw() {
      var min = +el(root, '.m').value, st = {}, cnt = 0, pr = 0, k; el(root, '.v-m').textContent = min;
      for (k = 1; k <= lv; k++) sets.filter(function (s) { return bits(s) === k; }).forEach(function (s) {
        var ok = I.every(function (_, i) { return !(s >> i & 1) || k === 1 || st[s & ~(1 << i)] === 'f'; });
        if (!ok) { st[s] = 'p'; pr++; } else { cnt++; st[s] = sup(s) >= min ? 'f' : 'r'; }
      });
      var g = ''; sets.forEach(function (s) { I.forEach(function (_, i) { var t = s | 1 << i; if (t !== s) g += line(pos[s][0], pos[s][1] + 20, pos[t][0], pos[t][1] - 20, LINE, 1); }); });
      sets.forEach(function (s) {
        var p = pos[s], n = name(s), q = st[s], w = 98, f = q === 'f' ? LEAF : q === 'r' ? 'var(--beet-pale)' : 'var(--paper)';
        g += rect(p[0] - w / 2, p[1] - 21, w, 42, f, 'rx="3" stroke="' + (q === 'f' ? LEAF : q === 'r' ? BEET : LINE) + '" stroke-width="1.5"' + (q === 'p' ? ' stroke-dasharray="4 3"' : ''));
        var c = 'text-anchor="middle" style="fill:' + (q === 'f' ? 'var(--paper)' : INK) + ';font-size:11.5px' + (q === 'p' ? ';text-decoration:line-through;opacity:.6' : '') + '"';
        var l = n.length > 2 ? [n.slice(0, 2).join(', '), n.slice(2).join(', ')] : [n.join(', '), '']; if (q === 'f' || q === 'r') l[1] += l[1] ? ': count ' + sup(s) : 'count ' + sup(s);
        g += text(p[0], l[1] ? p[1] - 3 : p[1] + 4, l[0], c) + text(p[0], p[1] + 13, l[1], c);
      });
      el(root, 'svg').innerHTML = g;
      el(root, 'output').innerHTML = !lv ? 'Nothing counted yet. All 15 itemsets are possible.' : '<b>' + cnt + '</b> itemsets counted, <b>' + pr + '</b> pruned without counting (dashed), ' + sets.filter(function (s) { return st[s] === 'f'; }).length + ' frequent (green).' + (lv === 4 ? ' Finished.' : '');
      return lv < 4;
    }
    var step = function () { if (lv < 4) lv++; return draw(); };
    el(root, '.step').onclick = step; stop = player(root, step, 1300); el(root, '.reset').onclick = function () { stop(); lv = 0; draw(); }; el(root, '.m').oninput = draw; draw();
  };

  D.descent = function (root) {
    frame(root, 'How a line learns', 'Gradient descent fits the line on the left. On the right is the error after each step.', 300, slider('lr', 'Learning rate:', .02, 1.1, .02, .1), 'Regression line and its error');
    el(root, '.after').innerHTML = '<button class="btn step" type="button">One step</button><button class="btn alt play" type="button">Play</button><button class="btn alt reset" type="button">Start again</button>';
    var r = rnd(8), P = [], i, w, b, H; for (i = 0; i < 25; i++) { var x = -1.7 + 3.4 * i / 24; P.push([x, .9 * x + .35 * normal(r)]); }
    var mx = mean(P.map(function (p) { return p[0]; })), sx = Math.sqrt(mean(P.map(function (p) { return (p[0] - mx) * (p[0] - mx); }))); P = P.map(function (p) { return [(p[0] - mx) / sx, p[1]]; });
    var mse = function () { return mean(P.map(function (p) { return Math.pow(w * p[0] + b - p[1], 2); })); };
    function draw() {
      var X = function (x) { return 160 + x * 75; }, Y = function (y) { return 150 - Math.max(-4, Math.min(4, y)) * 55; }, g = '';
      P.forEach(function (p) { g += line(X(p[0]), Y(p[1]), X(p[0]), Y(w * p[0] + b), LINE, 1.5) + dot(X(p[0]), Y(p[1]), 5, LEAF); });
      g += path([[X(-1.9), Y(-1.9 * w + b)], [X(1.9), Y(1.9 * w + b)]], BEET, 3) + line(350, 270, 625, 270, LINE, 2) + line(350, 30, 350, 270, LINE, 2) + text(356, 26, 'Mean squared error') + text(560, 290, 'Step');
      var top = Math.max(H[0], 4), n = Math.max(30, H.length); g += path(H.map(function (v, i) { return [352 + 270 * i / n, 268 - 225 * Math.min(1, v / top)]; }), BEET, 2.5) + dot(352 + 270 * (H.length - 1) / n, 268 - 225 * Math.min(1, H[H.length - 1] / top), 4, BEET);
      el(root, 'svg').innerHTML = g; var lr = +el(root, '.lr').value; el(root, '.v-lr').textContent = lr.toFixed(2);
      el(root, 'output').innerHTML = 'Step ' + (H.length - 1) + ': y = ' + w.toFixed(2) + 'x + ' + b.toFixed(2) + ', error <b>' + (mse() > 999 ? 'over 999' : mse().toFixed(3)) + '</b>. ' + (lr > 1 ? 'This rate is too large: each step overshoots by more than the last.' : lr === 1 ? 'At exactly 1 it jumps from side to side for ever.' : lr > .8 ? 'It overshoots, but still settles.' : lr < .06 ? 'Safe but slow.' : '');
    }
    function step() { var gw = 0, gb = 0; P.forEach(function (p) { var e = w * p[0] + b - p[1]; gw += 2 * e * p[0] / P.length; gb += 2 * e / P.length; }); var lr = +el(root, '.lr').value; w -= lr * gw; b -= lr * gb; H.push(mse()); draw(); return H.length < 80 && mse() < 1e6 && (Math.abs(gw) > .002 || Math.abs(gb) > .002); }
    function reset() { w = -1.2; b = 1.2; H = []; H.push(mse()); draw(); }
    el(root, '.step').onclick = step; var stop = player(root, step, 250); el(root, '.reset').onclick = function () { stop(); reset(); }; el(root, '.lr').oninput = function () { stop(); reset(); }; reset();
  };

  D.hclust = function (root) {
    frame(root, 'Watch clusters merge', 'Each point starts alone. At every step the two closest clusters join, and the tree on the right records the distance.', 320, select('lk', 'Distance between clusters:', [['single', 'Single: nearest pair'], ['complete', 'Complete: farthest pair'], ['average', 'Average of all pairs']]), 'Points and dendrogram');
    el(root, '.after').innerHTML = '<button class="btn step" type="button">Merge the closest pair</button><button class="btn alt play" type="button">Play</button><button class="btn alt reset" type="button">Start again</button>';
    var P = [[50, 60], [85, 50], [70, 105], [135, 90], [190, 130], [235, 60], [265, 95], [80, 240], [120, 270], [240, 245]], L = 'ABCDEFGHIJ', k = 0, M, ord, dd = function (a, b) { return Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); };
    function run() {
      var C = P.map(function (_, i) { return { m: [i], h: 0 }; }), t = el(root, '.lk').value; M = [];
      while (C.length > 1) { var B = [1e9]; C.forEach(function (a, i) { C.forEach(function (b, j) { if (j <= i) return; var q = []; a.m.forEach(function (x) { b.m.forEach(function (y) { q.push(dd(x, y)); }); }); var v = t === 'single' ? Math.min.apply(0, q) : t === 'complete' ? Math.max.apply(0, q) : mean(q); if (v < B[0]) B = [v, i, j]; }); });
        var n = { m: C[B[1]].m.concat(C[B[2]].m), h: B[0], a: C[B[1]], b: C[B[2]] }; M.push(n); C = C.filter(function (_, i) { return i !== B[1] && i !== B[2]; }).concat(n); }
      ord = M[M.length - 1].m;
    }
    function draw() {
      var g = '', top = M[M.length - 1].h, Y = function (v) { return 285 - 255 * v / top; }, grp = P.map(function (_, i) { return i; });
      M.slice(0, k).forEach(function (n) { var id = Math.min.apply(0, n.m.map(function (i) { return grp[i]; })); n.m.forEach(function (i) { grp[i] = id; }); });
      var ids = grp.filter(function (v, i) { return grp.indexOf(v) === i; }), sz = function (v) { return grp.filter(function (q) { return q === v; }).length; }, big = ids.filter(function (v) { return sz(v) > 1; });
      if (k) { var n = M[k - 1], q = null; n.a.m.forEach(function (x) { n.b.m.forEach(function (y) { var d = dd(x, y); if (!q || (el(root, '.lk').value === 'complete' ? d > q[2] : d < q[2])) q = [x, y, d]; }); }); g += line(P[q[0]][0], P[q[0]][1], P[q[1]][0], P[q[1]][1], TUR, 4); }
      P.forEach(function (p, i) { var c = big.indexOf(grp[i]); g += dot(p[0], p[1], 9, c < 0 ? SOFT : COL[c % 6]) + text(p[0] + 12, p[1] + 5, L[i]); });
      var X = {}; ord.forEach(function (i, j) { X[i] = 345 + j * 30; g += text(X[i] - 4, 304, L[i]); });
      M.forEach(function (n, j) { var f = function (c) { return c.a ? [c.x, Y(c.h)] : [X[c.m[0]], 285]; }, a = f(n.a), b = f(n.b), y = Y(n.h); n.x = (a[0] + b[0]) / 2; if (j < k) g += path([a, [a[0], y], [b[0], y], b], j === k - 1 ? TUR : INK, j === k - 1 ? 4 : 2); });
      el(root, 'svg').innerHTML = g + line(325, 10, 325, 310, LINE, 1);
      el(root, 'output').innerHTML = k ? 'Merge ' + k + ' of 9: {' + M[k - 1].a.m.map(function (i) { return L[i]; }).join('') + '} joins {' + M[k - 1].b.m.map(function (i) { return L[i]; }).join('') + '} at distance <b>' + M[k - 1].h.toFixed(0) + '</b>. ' + ids.length + ' cluster' + (ids.length > 1 ? 's' : '') + ' left.' : 'Ten clusters of one point each.';
      return k < 9;
    }
    var step = function () { if (k < 9) k++; return draw(); }, stop; el(root, '.step').onclick = step; stop = player(root, step, 1100);
    el(root, '.reset').onclick = el(root, '.lk').onchange = function () { stop(); k = 0; run(); draw(); }; run(); draw();
  };

  D.dbscan = function (root) {
    frame(root, 'DBSCAN: follow the crowd', 'Large dots are core points, small ones border points, crosses are noise. Colours are clusters. Click a point to see its neighbourhood.', 320, slider('e', 'Radius ε:', 10, 70, 2, 30) + slider('n', 'Minimum points, counting itself:', 2, 10, 1, 5), 'Density clusters');
    var r = rnd(14), P = [], i, pick = 0; for (i = 0; i < 60; i++) { var a = Math.PI * i / 59; P.push([200 + 125 * Math.cos(a) + 9 * normal(r), 185 - 115 * Math.sin(a) + 9 * normal(r)]); P.push([325 + 125 * Math.cos(a) + 9 * normal(r), 135 + 115 * Math.sin(a) + 9 * normal(r)]); } for (i = 0; i < 28; i++) P.push([540 + 24 * normal(r), 110 + 24 * normal(r)]); for (i = 0; i < 14; i++) P.push([20 + 600 * r(), 15 + 290 * r()]);
    var svg = el(root, 'svg');
    function draw() {
      var e = +el(root, '.e').value, n = +el(root, '.n').value, N = P.map(function (p) { return P.map(function (q, j) { return j; }).filter(function (j) { return Math.hypot(P[j][0] - p[0], P[j][1] - p[1]) <= e; }); }), core = N.map(function (q) { return q.length >= n; }), C = P.map(function () { return -1; }), c = 0;
      P.forEach(function (_, i) { if (!core[i] || C[i] >= 0) return; var S = [i]; C[i] = c; while (S.length) { var u = S.pop(); N[u].forEach(function (v) { if (C[v] < 0) { C[v] = c; if (core[v]) S.push(v); } }); } c++; });
      var g = '<circle cx="' + P[pick][0] + '" cy="' + P[pick][1] + '" r="' + e + '" fill="' + TUR + '" fill-opacity=".25" stroke="' + TUR + '"/>';
      P.forEach(function (p, i) { g += C[i] < 0 ? path([[p[0] - 4, p[1] - 4], [p[0] + 4, p[1] + 4]], SOFT, 2) + path([[p[0] + 4, p[1] - 4], [p[0] - 4, p[1] + 4]], SOFT, 2) : dot(p[0], p[1], core[i] ? 6 : 3.5, COL[C[i] % 6]); });
      svg.innerHTML = g; el(root, '.v-e').textContent = e; el(root, '.v-n').textContent = n;
      el(root, 'output').innerHTML = '<b>' + c + '</b> cluster' + (c === 1 ? '' : 's') + ', <b>' + C.filter(function (v) { return v < 0; }).length + '</b> noise points. The chosen point has ' + N[pick].length + ' in its circle, so it is ' + (core[pick] ? 'a core point.' : C[pick] >= 0 ? 'a border point.' : 'noise.');
    }
    svg.onclick = function (ev) { var p = xy(svg, ev, 320), b = 1e9; P.forEach(function (q, i) { var d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < b) { b = d; pick = i; } }); draw(); };
    el(root, '.e').oninput = el(root, '.n').oninput = draw; draw();
  };

  D.boundary = function (root) {
    frame(root, 'Draw your own decision boundary', 'Click the chart to add points. The background shows what the model would predict everywhere.', 320, select('m', 'Model:', [['lda', 'Linear discriminant analysis'], ['log', 'Logistic regression'], ['knn', 'k-nearest neighbours']]) + '<div class="kbox" hidden>' + slider('k', 'Neighbours k:', 1, 25, 2, 3) + '</div>' + select('c', 'New points belong to:', [['1', 'Renewed (green)'], ['0', 'Not renewed (red)']]), 'Decision regions');
    el(root, '.after').innerHTML = '<button class="btn alt clear" type="button">Restore the original points</button>';
    var P, svg = el(root, 'svg'); svg.style.cursor = 'crosshair';
    function reset() { var r = rnd(33); P = []; for (var i = 0; i < 28; i++) { P.push([230 + 70 * normal(r), 200 + 48 * normal(r), 0]); P.push([410 + 70 * normal(r), 125 + 48 * normal(r), 1]); } P = P.filter(function (p) { return p[0] > 5 && p[0] < 635 && p[1] > 5 && p[1] < 315; }); draw(); }
    function model() {
      var t = el(root, '.m').value, G = [0, 1].map(function (c) { return P.filter(function (p) { return p[2] === c; }); });
      if (t === 'knn') { var k = +el(root, '.k').value; return function (x, y) { var d = P.map(function (p) { return [Math.hypot(p[0] - x, p[1] - y), p[2]]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, k); return mean(d.map(function (q) { return q[1]; })) > .5; }; }
      if (t === 'log') { var Z = P.map(function (p) { return [(p[0] - 320) / 100, (p[1] - 160) / 60]; }), w = gauss(Z, P.map(function (p) { return p[2]; }), 500, .5); return function (x, y) { return w[0] * (x - 320) / 100 + w[1] * (y - 160) / 60 + w[2] > 0; }; }
      var mu = G.map(function (g) { return [mean(g.map(function (p) { return p[0]; })), mean(g.map(function (p) { return p[1]; }))]; }), a = 0, b = 0, d = 0; P.forEach(function (p) { var u = p[0] - mu[p[2]][0], v = p[1] - mu[p[2]][1]; a += u * u; b += u * v; d += v * v; }); var n = P.length - 2; a /= n; b /= n; d /= n; var D0 = a * d - b * b;
      var wt = mu.map(function (m, c) { var u = (d * m[0] - b * m[1]) / D0, v = (a * m[1] - b * m[0]) / D0; return [u, v, -.5 * (u * m[0] + v * m[1]) + Math.log(G[c].length / P.length)]; });
      return function (x, y) { return wt[1][0] * x + wt[1][1] * y + wt[1][2] > wt[0][0] * x + wt[0][1] * y + wt[0][2]; };
    }
    function draw() {
      var f = model(), g = '', x, y; for (x = 0; x < 640; x += 10) for (y = 0; y < 320; y += 10) g += rect(x, y, 10.5, 10.5, f(x + 5, y + 5) ? 'var(--leaf-pale)' : 'var(--beet-pale)');
      P.forEach(function (p) { g += dot(p[0], p[1], 5.5, p[2] ? LEAF : BEET, 'stroke="var(--paper)" stroke-width="1.5"'); }); svg.innerHTML = g; var t = el(root, '.m').value; el(root, '.kbox').hidden = t !== 'knn'; el(root, '.v-k').textContent = el(root, '.k').value;
      var ok = P.filter(function (p) { return f(p[0], p[1]) === (p[2] === 1); }).length;
      el(root, 'output').innerHTML = '<b>' + ok + '</b> of ' + P.length + ' training points on the correct side. ' + (t === 'knn' ? (+el(root, '.k').value === 1 ? 'With k = 1 every point is its own neighbour, so this score is always perfect and tells you nothing.' : 'A larger k gives a smoother border.') : t === 'lda' ? 'Add a few extreme points far behind one class: LDA moves, because it uses means and covariance.' : 'Extreme points on the correct side hardly move this line. Compare it with LDA.');
    }
    svg.onclick = function (e) { var p = xy(svg, e, 320); P.push([p[0], p[1], +el(root, '.c').value]); draw(); }; el(root, '.m').onchange = el(root, '.k').oninput = draw; el(root, '.clear').onclick = reset; reset();
  };

  D.tree = function (root) {
    frame(root, 'A decision tree asks questions', 'Every step finds the single yes/no question that makes the groups purest.', 320, '', 'Regions of a decision tree');
    el(root, '.after').innerHTML = '<button class="btn step" type="button">Ask the next question</button><button class="btn alt play" type="button">Play</button><button class="btn alt reset" type="button">Start again</button>';
    var r = rnd(52), P = [], i; for (i = 0; i < 90; i++) { var x = 15 + 610 * r(), y = 15 + 290 * r(), t = (x > 330 && y < 200) || (x < 150 && y > 210) ? 1 : 0; if (r() < .07) t = 1 - t; P.push([x, y, t]); }
    var Lf, log, gi = function (q) { if (!q.length) return 0; var p = mean(q.map(function (a) { return a[2]; })); return 2 * p * (1 - p); };
    function best(L) { var b = null; [0, 1].forEach(function (a) { var v = L.p.map(function (p) { return p[a]; }).sort(function (m, n) { return m - n; }); for (var i = 2; i < v.length - 1; i++) { var c = (v[i - 1] + v[i]) / 2, l = L.p.filter(function (p) { return p[a] < c; }), q = L.p.filter(function (p) { return p[a] >= c; }), g = L.p.length * gi(L.p) - l.length * gi(l) - q.length * gi(q); if (g > 1e-9 && (!b || g > b.g)) b = { g: g, a: a, c: c, l: l, r: q, L: L }; } }); return b; }
    function step() { var B = Lf.map(best).filter(Boolean).sort(function (a, b) { return b.g - a.g; })[0]; if (!B || Lf.length > 14) { draw(true); return false; } var L = B.L, a = Object.assign({}, L, { p: B.l }), b = Object.assign({}, L, { p: B.r }); if (B.a) { a.y1 = B.c; b.y0 = B.c; } else { a.x1 = B.c; b.x0 = B.c; } Lf.splice(Lf.indexOf(L), 1, a, b); log = B; draw(); }
    function draw(end) {
      var g = ''; Lf.forEach(function (L) { var m = L.p.length ? mean(L.p.map(function (p) { return p[2]; })) : .5; g += rect(L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0, m > .5 ? 'var(--leaf-pale)' : 'var(--beet-pale)', 'stroke="var(--ink)" stroke-width="1"'); });
      P.forEach(function (p) { g += dot(p[0], p[1], 5, p[2] ? LEAF : BEET); }); if (log) g += log.a ? line(log.L.x0, log.c, log.L.x1, log.c, TUR, 5) : line(log.c, log.L.y0, log.c, log.L.y1, TUR, 5); el(root, 'svg').innerHTML = g;
      var G = Lf.reduce(function (s, L) { return s + L.p.length * gi(L.p); }, 0) / P.length;
      el(root, 'output').innerHTML = (log ? 'Question ' + (Lf.length - 1) + ': is ' + (log.a ? 'vertical' : 'horizontal') + ' position below ' + log.c.toFixed(0) + '? ' : 'One group, not yet divided. ') + 'Average Gini impurity: <b>' + G.toFixed(3) + '</b>.' + (end ? ' No useful question is left, or the tree has reached 15 leaves.' : Lf.length > 7 ? ' The regions are now fencing off single points. That is overfitting.' : '');
    }
    function reset() { Lf = [{ x0: 0, y0: 0, x1: 640, y1: 320, p: P }]; log = null; draw(); }
    el(root, '.step').onclick = step; var stop = player(root, step, 1000); el(root, '.reset').onclick = function () { stop(); reset(); }; reset();
  };

  D.threshold = function (root) {
    frame(root, 'One threshold, four outcomes', 'Move the threshold. Everything to its right is predicted positive. The ROC curve on the right collects every possible threshold.', 300, slider('t', 'Threshold:', 0, 1, .01, .5) , 'Score histogram and ROC curve');
    var r = rnd(19), S = [], i; for (i = 0; i < 120; i++) { S.push([Math.max(.01, Math.min(.99, .64 + .16 * normal(r))), 1]); S.push([Math.max(.01, Math.min(.99, .38 + .16 * normal(r))), 0]); }
    var at = function (t) { var a = [0, 0, 0, 0]; S.forEach(function (s) { a[s[1] ? (s[0] >= t ? 0 : 1) : (s[0] >= t ? 2 : 3)]++; }); return a; }, roc = []; for (i = 0; i <= 101; i++) { var q = at(i / 100); roc.push([q[2] / 120, q[0] / 120]); }
    var auc = 0; for (i = 1; i < roc.length; i++) auc += (roc[i - 1][0] - roc[i][0]) * (roc[i - 1][1] + roc[i][1]) / 2;
    function draw() {
      var t = +el(root, '.t').value, a = at(t), g = '', X = function (v) { return 20 + v * 340; }, B = [[], []]; for (var i = 0; i < 25; i++) { B[0][i] = 0; B[1][i] = 0; } S.forEach(function (s) { B[s[1]][Math.min(24, Math.floor(s[0] * 25))]++; });
      for (i = 0; i < 25; i++) { g += rect(X(i / 25), 140 - B[1][i] * 5.5, 12.6, B[1][i] * 5.5, LEAF, 'fill-opacity="' + ((i + .5) / 25 >= t ? 1 : .3) + '"') + rect(X(i / 25), 160, 12.6, B[0][i] * 5.5, BEET, 'fill-opacity="' + ((i + .5) / 25 >= t ? 1 : .3) + '"'); }
      g += text(20, 20, 'Really positive') + text(20, 290, 'Really negative') + line(X(t), 10, X(t), 280, TUR, 4);
      var U = function (p) { return [400 + p[0] * 215, 260 - p[1] * 215]; }; g += rect(400, 45, 215, 215, 'none', 'stroke="var(--line)"') + line(400, 260, 615, 45, LINE, 1.5) + path(roc.map(U), LEAF, 3); var c = U([a[2] / 120, a[0] / 120]); g += dot(c[0], c[1], 8, TUR) + text(400, 30, 'Recall, against false-alarm rate') + text(440, 285, 'Area under the curve ' + auc.toFixed(2));
      el(root, 'svg').innerHTML = g; el(root, '.v-t').textContent = t.toFixed(2); var pr = a[0] + a[2] ? (a[0] / (a[0] + a[2])).toFixed(2) : 'undefined', rc = (a[0] / 120).toFixed(2);
      el(root, '.after').innerHTML = '<div class="scroll"><table><thead><tr><th></th><th>Predicted positive</th><th>Predicted negative</th></tr></thead><tbody><tr><td>Really positive</td><td><b>' + a[0] + '</b> true positives</td><td><b>' + a[1] + '</b> missed</td></tr><tr><td>Really negative</td><td><b>' + a[2] + '</b> false alarms</td><td><b>' + a[3] + '</b> true negatives</td></tr></tbody></table></div>';
      el(root, 'output').innerHTML = 'Precision <b>' + pr + '</b>, recall <b>' + rc + '</b>, accuracy <b>' + ((a[0] + a[3]) / 240).toFixed(2) + '</b>.';
    }
    el(root, '.t').oninput = draw; draw();
  };

  D.season = function (root) {
    frame(root, 'Take a time series apart', 'Meals sold on the last 126 days of the course data, split into its parts.', 260, '<div class="stages"></div>', 'Decomposed daily sales');
    getJSON(root, 'assets/sales.json', function (y) {
      var n = y.length, T = y.map(function (_, i) { return i > 2 && i < n - 3 ? mean(y.slice(i - 3, i + 4)) : null; }), W = [0, 1, 2, 3, 4, 5, 6].map(function (d) { return mean(y.map(function (v, i) { return i % 7 === d && T[i] !== null ? v - T[i] : null; }).filter(function (v) { return v !== null; })); }), mw = mean(W); W = W.map(function (v) { return v - mw; });
      var V = [['Original', y, 'A clear weekly rhythm, with some wobble.'], ['Trend', T, 'A seven-day average. One full week cancels the weekly rhythm.'], ['Weekly pattern', y.map(function (_, i) { return W[i % 7]; }), 'The average gap from the trend on each day of the week. The deep dips are Sundays.'], ['Remainder', y.map(function (v, i) { return T[i] === null ? null : v - T[i] - W[i % 7]; }), 'What trend and week cannot explain: rain, exams and chance.'], ['Seasonal difference', y.map(function (v, i) { return i > 6 ? v - y[i - 7] : null; }), 'Today minus the same day last week. The rhythm is gone, which is what ARIMA needs.']], k = 0, b = el(root, '.stages');
      b.innerHTML = V.map(function (v, i) { return '<button type="button" data-i="' + i + '">' + v[0] + '</button>'; }).join(''); b.onclick = function (e) { if (e.target.dataset.i) { k = +e.target.dataset.i; draw(); } };
      function draw() { b.querySelectorAll('button').forEach(function (x, i) { x.setAttribute('aria-current', i === k); }); var z = V[k][1].slice(-126), q = z.filter(function (v) { return v !== null; }), a = Math.min.apply(0, q), c = Math.max.apply(0, q); if (k < 2) { a = 100; c = 460; } else { c = Math.max(c, -a, 60); a = -c; } var Y = function (v) { return 235 - 210 * (v - a) / (c - a); }, g = ''; [0, .5, 1].forEach(function (f) { var v = a + f * (c - a); g += line(45, Y(v), 630, Y(v), LINE, 1) + text(6, Y(v) + 4, Math.round(v)); }); g += path(z.map(function (v, i) { return v === null ? null : [50 + i * 4.6, Y(v)]; }).filter(Boolean), LEAF, 2); el(root, 'svg').innerHTML = g; el(root, 'output').innerHTML = V[k][2]; }
      draw();
    });
  };

  D.factorise = function (root) {
    frame(root, 'Matrix factorisation fills the blanks', 'Eight students, eight dishes. Boxed cells are hidden from the model. It learns two numbers for each student and each dish, and must guess the rest.', 330, '', 'Rating matrices');
    el(root, '.after').innerHTML = '<button class="btn step" type="button">Train 5 rounds</button><button class="btn alt play" type="button">Play</button><button class="btn alt reset" type="button">Start again</button>';
    var r = rnd(3), U = [], V = [], i, j, R = [], M = []; for (i = 0; i < 8; i++) { U.push([i % 2 ? 1 : -1, i < 4 ? .8 : -.8]); V.push([i < 4 ? 1.1 : -1.1, i % 2 ? .7 : -.7]); } for (i = 0; i < 8; i++) { R[i] = []; M[i] = []; for (j = 0; j < 8; j++) { R[i][j] = Math.max(1, Math.min(5, Math.round(3 + U[i][0] * V[j][0] + U[i][1] * V[j][1] + .25 * normal(r)))); M[i][j] = r() < .32; } }
    var P, Q, e, pr = function (i, j) { return Math.max(1, Math.min(5, 3 + P[i][0] * Q[j][0] + P[i][1] * Q[j][1])); }, err = function (h) { var a = []; for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) if (M[i][j] === h) a.push(Math.pow(pr(i, j) - R[i][j], 2)); return Math.sqrt(mean(a)); };
    function draw() { var g = text(20, 22, 'True ratings') + text(345, 22, 'Model after ' + e + ' rounds'); for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) [[20, R[i][j]], [345, pr(i, j)]].forEach(function (q) { var x = q[0] + j * 34, y = 34 + i * 34; g += rect(x, y, 32, 32, LEAF, 'fill-opacity="' + (.08 + (q[1] - 1) / 4 * .72) + '"' + (M[i][j] ? ' stroke="var(--beet)" stroke-width="2.5"' : '')) + text(x + 16, y + 21, q[0] === 20 ? q[1] : q[1].toFixed(1), 'text-anchor="middle" style="fill:' + (q[1] > 3.7 ? 'var(--paper)' : INK) + '"'); }); el(root, 'svg').innerHTML = g; el(root, 'output').innerHTML = 'Error on ratings it has seen: <b>' + err(false).toFixed(2) + '</b>. On hidden ones: <b>' + err(true).toFixed(2) + '</b>.'; }
    function step() { for (var t = 0; t < 5; t++) { for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) if (!M[i][j]) { var d = R[i][j] - 3 - P[i][0] * Q[j][0] - P[i][1] * Q[j][1]; for (var f = 0; f < 2; f++) { var p = P[i][f], q = Q[j][f]; P[i][f] += .03 * (d * q - .05 * p); Q[j][f] += .03 * (d * p - .05 * q); } } e++; } draw(); return e < 150; }
    function reset() { var s = rnd(7), z = function () { return [.3 * normal(s), .3 * normal(s)]; }; P = R.map(z); Q = R.map(z); e = 0; draw(); }
    el(root, '.step').onclick = step; var stop = player(root, step, 250); el(root, '.reset').onclick = function () { stop(); reset(); }; reset();
  };

  D.tfidf = function (root) {
    frame(root, 'Which words matter?', 'Type your own reviews, one on each line. Bars show tf × ln(N/df). A word found in every review scores zero.', 0, '<label>Reviews<textarea rows="4">the dosa was fresh and hot\nthe dosa was cold and the staff was rude\nfresh idli and hot coffee</textarea></label>');
    var ta = el(root, 'textarea');
    function draw() {
      var d = ta.value.split('\n').map(function (l) { return (l.toLowerCase().match(/[\p{L}\p{M}\p{N}']+/gu) || []); }).filter(function (l) { return l.length; }).slice(0, 8), df = {}, mx = .001, out;
      if (!d.length) { el(root, '.after').innerHTML = ''; el(root, 'output').textContent = 'Type at least one review.'; return; }
      d.forEach(function (l) { new Set(l).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
      out = d.map(function (l) { var c = {}; l.forEach(function (w) { c[w] = (c[w] || 0) + 1; }); return Object.keys(c).map(function (w) { var v = c[w] * Math.log(d.length / df[w]); mx = Math.max(mx, v); return [w, v]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 7); });
      el(root, '.after').innerHTML = out.map(function (o, i) { return '<p><b>Review ' + (i + 1) + '</b></p><div class="rules">' + o.map(function (q) { return '<div class="rule"><span>' + esc(q[0]) + '</span><span class="track"><i style="width:' + q[1] / mx * 100 + '%"></i></span><span>' + q[1].toFixed(2) + '</span></div>'; }).join('') + '</div>'; }).join('');
      el(root, 'output').textContent = d.length === 1 ? 'With one review every score is zero: there is nothing to compare it with. Add another line.' : '';
    }
    ta.oninput = draw; draw();
  };

  /* ---------- playground: the visitor's own CSV, processed only in the browser ---------- */
  D.playground = function (root) {
    root.innerHTML = '<h4>Bring your own data</h4><p>Choose a CSV file, or start with a course file. The file is read by your browser and is not uploaded anywhere.</p><label>CSV file <input class="file" type="file" accept=".csv,text/csv"></label><button class="btn alt s1" type="button">Use students.csv</button><button class="btn alt s2" type="button">Use daily_sales.csv</button><output aria-live="polite"></output><div class="pg"></div>';
    var out = el(root, 'output'), pg = el(root, '.pg'), fname;
    function parse(t) { var R = [], r = [], c = '', q = false; t = t.replace(/^\uFEFF/, ''); for (var i = 0; i < t.length; i++) { var x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { r.push(c); c = ''; } else if (x === '\n' || x === '\r') { if (x === '\r' && t[i + 1] === '\n') i++; r.push(c); if (r.length > 1 || r[0] !== '') R.push(r); r = []; c = ''; } else c += x; } if (c !== '' || r.length) { r.push(c); R.push(r); } return R; }
    function load(t, name) {
      var R = parse(t); fname = name; pg.innerHTML = ''; if (R.length < 3 || R[0].length < 2) { out.textContent = 'This file needs a header row, at least two columns and two rows of data, separated by commas.'; return; }
      var H = R[0], B = R.slice(1, 20001), bad = B.filter(function (r) { return r.length !== H.length; }).length; B = B.filter(function (r) { return r.length === H.length; });
      if (B.length < 2) { out.textContent = 'The rows do not have the same number of columns as the header. Check the separators.'; return; }
      var na = /^(|na|nan|null|none)$/i, C = H.map(function (n, j) { var v = B.map(function (r) { return r[j].trim(); }), ok = v.filter(function (x) { return !na.test(x); }), num = ok.filter(function (x) { return isFinite(x); }); var isN = ok.length && num.length >= .95 * ok.length; return { n: n, num: isN, miss: v.length - ok.length, uniq: new Set(ok).size, v: isN ? v.map(function (x) { return na.test(x) || !isFinite(x) ? null : +x; }) : v }; });
      var N = C.filter(function (c) { return c.num; }), f = function (v) { return Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-IN') : (+v.toFixed(2)); };
      out.innerHTML = '<b>' + esc(name) + '</b>: ' + B.length + ' rows, ' + H.length + ' columns.' + (bad ? ' ' + bad + ' uneven rows were skipped.' : '') + (R.length > 20001 ? ' Only the first 20,000 rows are used.' : '');
      pg.innerHTML = '<div class="scroll" tabindex="0"><table><thead><tr><th>Column</th><th>Type</th><th>Missing</th><th>Distinct</th><th>Mean</th><th>Median</th><th>Min to max</th></tr></thead><tbody>' + C.map(function (c) { var v = c.num ? c.v.filter(function (x) { return x !== null; }) : null, a, b; if (v) { a = Infinity; b = -Infinity; v.forEach(function (x) { if (x < a) a = x; if (x > b) b = x; }); } return '<tr><td>' + esc(c.n) + '</td><td>' + (c.num ? 'number' : 'text') + '</td><td>' + c.miss + '</td><td>' + c.uniq + '</td>' + (v ? '<td>' + f(mean(v)) + '</td><td>' + f(median(v)) + '</td><td>' + f(a) + ' to ' + f(b) + '</td>' : '<td></td><td></td><td></td>') + '</tr>'; }).join('') + '</tbody></table></div>';
      if (N.length < 2) { pg.innerHTML += '<p>Plots need at least two number columns.</p>'; return; }
      var o = N.map(function (c, i) { return [i, esc(c.n)]; });
      pg.innerHTML += select('px', 'Horizontal:', o) + select('py', 'Vertical:', o) + select('what', 'Show:', [['line', 'Regression line'], ['2', 'K-means, 2 clusters'], ['3', 'K-means, 3 clusters'], ['4', 'K-means, 4 clusters'], ['5', 'K-means, 5 clusters']]) + '<svg viewBox="0 0 640 360" role="img" aria-label="Scatter plot of your data"></svg><output class="res"></output><details><summary>The same analysis in Python</summary><pre><code class="py"></code></pre></details>';
      pg.querySelector('select.py').value = 1;
      pg.querySelectorAll('select').forEach(function (s) { s.onchange = plot; }); plot();
      function plot() {
        var a = N[+el(pg, 'select.px').value], b = N[+el(pg, 'select.py').value], w = el(pg, '.what').value, Q = []; a.v.forEach(function (x, i) { if (x !== null && b.v[i] !== null) Q.push([x, b.v[i]]); });
        var mx = mean(Q.map(function (p) { return p[0]; })), my = mean(Q.map(function (p) { return p[1]; })), sx = sd(Q.map(function (p) { return p[0]; })), sy = sd(Q.map(function (p) { return p[1]; })), res = el(pg, '.res');
        if (Q.length < 3 || !(sx > 0) || !(sy > 0)) { el(pg, 'svg').innerHTML = ''; res.textContent = 'One of these columns does not vary, so there is nothing to plot. Choose another.'; return; }
        var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; Q.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
        var X = function (v) { return 60 + 560 * (v - x0) / (x1 - x0); }, Y = function (v) { return 310 - 290 * (v - y0) / (y1 - y0); }, L = null, g = line(60, 310, 620, 310, LINE, 1.5) + line(60, 20, 60, 310, LINE, 1.5) + text(60, 328, f(x0)) + text(620, 328, f(x1), 'text-anchor="end"') + text(340, 350, esc(a.n), 'text-anchor="middle"') + text(54, 310, f(y0), 'text-anchor="end"') + text(54, 28, f(y1), 'text-anchor="end"') + text(66, 16, esc(b.n));
        var cv = Q.reduce(function (s, p) { return s + (p[0] - mx) * (p[1] - my); }, 0) / (Q.length - 1), rr = cv / sx / sy, m = cv / sx / sx, c = my - m * mx, code = 'import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv(' + JSON.stringify(fname) + ')\nd = df[[' + JSON.stringify(a.n) + ', ' + JSON.stringify(b.n) + ']].dropna()\n';
        if (a === b) { res.textContent = 'Choose two different columns.'; el(pg, 'svg').innerHTML = ''; return; }
        if (w === 'line') { res.innerHTML = 'Correlation r = <b>' + rr.toFixed(2) + '</b>, R² = <b>' + (rr * rr).toFixed(2) + '</b>. Line: ' + esc(b.n) + ' = ' + (+m.toPrecision(3)) + ' × ' + esc(a.n) + ' + ' + (+c.toPrecision(3)) + '. This is association, not proof of cause.'; code += '\nfrom sklearn.linear_model import LinearRegression\nX, y = d.iloc[:, [0]], d.iloc[:, 1]\nm = LinearRegression().fit(X, y)\nprint(m.coef_[0], m.intercept_, m.score(X, y))\nplt.scatter(X, y, alpha=.4)\nplt.axline((0, m.intercept_), slope=m.coef_[0], color="crimson")\n'; }
        else {
          var k = +w, Z = Q.map(function (p) { return [(p[0] - mx) / sx, (p[1] - my) / sy]; }), bs = Infinity; for (var s = 1; s < 9; s++) { var rd = rnd(s * 991), ce = []; for (var j = 0; j < k; j++) ce.push(Z[Math.floor(rd() * Z.length)].slice()); var lb, e; for (var it = 0; it < 40; it++) { e = 0; lb = Z.map(function (p) { var q = 0, dm = Infinity; ce.forEach(function (u, i) { var d = Math.pow(p[0] - u[0], 2) + Math.pow(p[1] - u[1], 2); if (d < dm) { dm = d; q = i; } }); e += dm; return q; }); var sm = ce.map(function () { return [0, 0, 0]; }); Z.forEach(function (p, i) { var t = sm[lb[i]]; t[0] += p[0]; t[1] += p[1]; t[2]++; }); ce = ce.map(function (u, i) { return sm[i][2] ? [sm[i][0] / sm[i][2], sm[i][1] / sm[i][2]] : u; }); } if (e < bs) { bs = e; L = lb; } }
          res.innerHTML = 'Cluster sizes: ' + Array.from({ length: k }, function (_, i) { return '<b>' + L.filter(function (q) { return q === i; }).length + '</b>'; }).join(', ') + '. Both columns were standardised first. K-means always returns ' + k + ' groups, whether or not they are real.'; code += '\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.cluster import KMeans\nZ = StandardScaler().fit_transform(d)\nd["cluster"] = KMeans(' + k + ', n_init=10, random_state=0).fit_predict(Z)\nprint(d["cluster"].value_counts())\nplt.scatter(d.iloc[:, 0], d.iloc[:, 1], c=d["cluster"], cmap="viridis")\n';
        }
        var st = Math.ceil(Q.length / 2500); Q.forEach(function (p, i) { if (i % st) return; g += dot(X(p[0]), Y(p[1]), 4, L ? COL[L[i]] : LEAF, 'fill-opacity=".55"'); });
        if (!L) { var E = [[x0, m * x0 + c], [x1, m * x1 + c]].map(function (p) { return [X(p[0]), Y(p[1])]; }); g += '<clipPath id="pgc"><rect x="60" y="20" width="560" height="290"/></clipPath><g clip-path="url(#pgc)">' + path(E, BEET, 3) + '</g>'; }
        el(pg, 'svg').innerHTML = g; el(pg, 'code.py').textContent = code + 'plt.xlabel(' + JSON.stringify(a.n) + '); plt.ylabel(' + JSON.stringify(b.n) + ')\nplt.show()';
      }
    }
    el(root, '.file').onchange = function (e) { var f = e.target.files[0]; if (!f) return; if (f.size > 2e7) { out.textContent = 'This file is over 20 MB. Take a sample of its rows first.'; return; } f.text().then(function (t) { load(t, f.name); }); };
    var sample = function (n) { return function () { fetch('datasets/' + n).then(function (r) { return r.text(); }).then(function (t) { load(t, n); }).catch(function () { out.textContent = 'The course file did not load. Reload the page to try again.'; }); }; };
    el(root, '.s1').onclick = sample('students.csv'); el(root, '.s2').onclick = sample('daily_sales.csv');
  };

  /* ---------- gallery on the visualiser page ---------- */
  var G = CourseDemos.gallery = [['Whole process', [['pipeline', 'The full pipeline']]], ['Module 1', [['scaling', 'Scaling'], ['pca', 'PCA']]], ['Module 2', [['distance', 'Distances'], ['apriori', 'Apriori'], ['rules', 'Association rules'], ['polyfit', 'Overfitting'], ['threshold', 'Threshold and ROC']]], ['Module 3', [['kmeans', 'K-means'], ['hclust', 'Hierarchical clustering'], ['descent', 'Gradient descent'], ['tree', 'Decision tree']]], ['Module 4', [['boundary', 'Decision boundaries'], ['season', 'Time-series parts'], ['ar', 'AR model and ACF'], ['factorise', 'Matrix factorisation']]], ['Module 5', [['tfidf', 'TF-IDF'], ['dbscan', 'DBSCAN'], ['fair', 'Fairness']]]];
  D.gallery = function (root) {
    root.classList.remove('demo'); var q = (location.hash.match(/[?&]v=(\w+)/) || [])[1] || 'pipeline';
    root.innerHTML = G.map(function (g) { return '<div class="gal"><span>' + g[0] + '</span><div class="chips">' + g[1].map(function (d) { return '<button type="button" data-v="' + d[0] + '">' + d[1] + '</button>'; }).join('') + '</div></div>'; }).join('') + '<div class="stage"></div>';
    function show(v) { if (!D[v] || v === 'gallery') v = 'pipeline'; root.querySelectorAll('.gal button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); var s = el(root, '.stage'); s.innerHTML = '<div class="demo"></div>'; D[v](s.firstChild); }
    root.addEventListener('click', function (e) { var v = e.target.dataset && e.target.dataset.v; if (!v) return; try { history.replaceState(null, '', '#/visualiser?v=' + v); } catch (_) { } show(v); el(root, '.stage').scrollIntoView({ block: 'nearest' }); });
    show(q);
  };
})();
