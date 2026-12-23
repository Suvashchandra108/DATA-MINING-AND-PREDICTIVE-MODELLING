/* Site settings, maths, quizzes and page links. Page text lives in the .md files. */
(function () {
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var store = [];
  function hold(html) { store.push(html); return '@@H' + (store.length - 1) + '@@'; }
  function tex(src, block) {
    try { return hold(katex.renderToString(src.trim(), { displayMode: block, throwOnError: false })); }
    catch (e) { return hold('<code>' + esc(src) + '</code>'); }
  }
  function inline(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); }
  function quiz(body) {
    var qs = body.trim().split(/\n\s*\n/).map(function (b) {
      var q = { o: [] };
      b.split('\n').forEach(function (l) {
        if (/^Q:/.test(l)) q.q = l.slice(2).trim();
        else if (/^\*/.test(l)) q.o.push([1, l.slice(1).trim()]);
        else if (/^-/.test(l)) q.o.push([0, l.slice(1).trim()]);
        else if (/^E:/.test(l)) q.e = l.slice(2).trim();
      });
      return q;
    });
    return '<div class="quiz">' + qs.map(function (q) {
      return '<fieldset><legend>' + inline(q.q) + '</legend>' + q.o.map(function (o) {
        return '<button type="button" data-ok="' + o[0] + '">' + inline(o[1]) + '</button>';
      }).join('') + '<p class="why" role="status" data-e="' + inline(q.e || '').replace(/"/g, '&quot;') + '"></p></fieldset>';
    }).join('') + '</div>';
  }
  /* finished pages are remembered in this browser only */
  function done(set) {
    try {
      if (set) localStorage.setItem('dmpm-done', JSON.stringify(set));
      return JSON.parse(localStorage.getItem('dmpm-done') || '[]');
    } catch (e) { return set || []; }
  }
  var TRACK = /^\/(foundations\/(?!README)|modules\/|practice\/module|assignments\/assignment-\d-standard)/;
  function page() { return decodeURI(location.hash.replace(/^#/, '').split('?')[0]) || '/'; }
  function ticks() {
    var d = done();
    document.querySelectorAll('.sidebar-nav a').forEach(function (a) { a.classList.toggle('done', d.indexOf((a.getAttribute('href') || '').replace(/^#/, '')) >= 0); });
    var p = document.getElementById('progress'), total = 20;
    if (p) p.innerHTML = '<p><b>' + d.length + ' of ' + total + '</b> foundation, module, practice and standard assignment pages finished.' + (d.length ? '' : ' Press “Mark as finished” at the end of a page to begin.') + '</p><div class="bar"><i style="width:' + Math.min(100, d.length / total * 100) + '%"></i></div>';
  }
  function tools() {
    var s = document.querySelector('.markdown-section'), h = s && s.querySelector('h1'), p = page(), m = p.match(/^\/(foundations|modules|practice|assignments)\/([a-z0-9-]+)$/), html = '';
    if (!h || s.querySelector('.tools')) return;
    if (m) {
      var file = m[1] === 'practice' ? 'practice-' + m[2] : m[2], n = m[1] === 'modules' && m[2].slice(-1);
      html += '<a href="downloads/' + file + '.pdf" download>Download as PDF</a>' + (n ? '<a href="downloads/module-' + n + '-pack.zip" download>Everything for Module ' + n + ' (ZIP)</a>' : '');
    }
    if (m || /^\/(glossary|textbooks|syllabus|outcomes)$/.test(p)) html += '<button type="button" class="print">Print this page</button>';
    if (html) { h.insertAdjacentHTML('afterend', '<div class="tools">' + html + '</div>'); s.querySelector('.print').onclick = function () { window.print(); }; }
    if (TRACK.test(p)) {
      s.insertAdjacentHTML('beforeend', '<button type="button" class="finish"></button>');
      var b = s.querySelector('.finish'), show = function () { var on = done().indexOf(p) >= 0; b.textContent = on ? 'Finished. Undo?' : 'Mark as finished'; b.setAttribute('aria-pressed', on); ticks(); };
      b.onclick = function () { var d = done(), i = d.indexOf(p); if (i < 0) d.push(p); else d.splice(i, 1); done(d); show(); }; show();
    }
    ticks(); setTimeout(ticks, 300);
  }
  function plugin(hook) {
    hook.beforeEach(function (md) {
      store = [];
      var codes = [];
      md = md.replace(/^```quiz\n([\s\S]*?)^```/gm, function (_, b) { return hold(quiz(b)); });
      md = md.replace(/^```python run\n([\s\S]*?)^```/gm, function (_, b) { return hold(CourseStudy.cell(b)); });
      md = md.replace(/^```challenge\n([\s\S]*?)^```/gm, function (_, b) { return hold(CourseStudy.challenge(b)); });
      md = md.replace(/^```[\s\S]*?^```|`[^`\n]+`/gm, function (c) { codes.push(c); return '@@C' + (codes.length - 1) + '@@'; });
      md = md.replace(/\$\$([\s\S]+?)\$\$/g, function (_, t) { return tex(t, true); });
      md = md.replace(/\$([^\s$](?:[^$\n]*[^\s$])?)\$/g, function (_, t) { return tex(t, false); });
      return md.replace(/@@C(\d+)@@/g, function (_, i) { return codes[i]; });
    });
    hook.afterEach(function (html, next) {
      next(html.replace(/@@H(\d+)@@/g, function (_, i) { return store[i]; }));
    });
    hook.doneEach(function () {
      document.querySelectorAll('.quiz button').forEach(function (b) {
        b.onclick = function () {
          var f = b.parentNode, w = f.querySelector('.why'), ok = b.dataset.ok === '1';
          f.querySelectorAll('button').forEach(function (x) { x.className = ''; });
          b.className = ok ? 'right' : 'wrong';
          w.textContent = ok ? 'Correct. ' + w.dataset.e : 'Not this one. Look again and try another.';
        };
      });
      document.querySelectorAll('.markdown-section table').forEach(function (t) {
        if (t.parentNode.className === 'scroll') return;
        var d = document.createElement('div'); d.className = 'scroll'; d.tabIndex = 0;
        t.parentNode.insertBefore(d, t); d.appendChild(t);
      });
      tools();
      CourseStudy.page();
      window.CourseDemos && window.CourseDemos.mount();
      document.body.classList.toggle('home', /^#\/(\?.*)?$|^$/.test(location.hash));
    });
  }
  window.$docsify = {
    name: 'Data Mining and Predictive Modelling',
    nameLink: '#/',
    homepage: 'home.md',
    loadSidebar: true,
    alias: { '/.*/_sidebar.md': '/_sidebar.md' },
    relativePath: false,
    subMaxLevel: 2,
    auto2top: true,
    notFoundPage: '404.md',
    search: { placeholder: 'Search the course', noData: 'No page mentions that. Try a shorter word.', depth: 3, maxAge: 3600000, namespace: 'dmpm' },
    copyCode: { buttonText: 'Copy', successText: 'Copied', errorText: 'Copy failed' },
    plugins: [plugin]
  };
})();
