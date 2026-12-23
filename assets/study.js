/* Python cells, coding challenges, "Ask an AI", key terms in Indian languages, offline copy. */
(function () {
  var S = window.CourseStudy = {}, esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var save = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, read = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var root = function () { return document.querySelector('.markdown-section'); };

  /* ---------- Python ---------- */
  var W, jobs = {}, n = 0;
  function kill(why) { if (W) W.terminate(); W = null; Object.keys(jobs).forEach(function (k) { jobs[k].fail(why); }); jobs = {}; }
  function python(m, job) {
    if (!W) {
      try { W = new Worker('assets/py-worker.js', { type: 'module' }); } catch (e) { return job.fail('This browser cannot run Python in the page. Use an up-to-date Chrome, Edge, Firefox or Safari, or open the lab notebook in Colab.'); }
      W.onerror = function (e) { e.preventDefault(); kill('Python did not start. Check your internet connection and press Run again.'); };
      W.onmessage = function (e) { var d = e.data, j = jobs[d.id]; if (!j) return; if (d.status) return j.status(d.status); delete jobs[d.id]; d.fail ? j.fail(/import|fetch|network|load/i.test(d.fail) ? 'A library did not load. Check your internet connection and try again. (' + d.fail + ')' : d.fail) : j.done(d.result); };
    }
    m.id = ++n; m.page = location.hash.split('?')[0]; jobs[m.id] = job; W.postMessage(m);
  }
  function cell(code, key) {
    return '<div class="py"' + (key ? ' data-key="' + key + '"' : '') + '><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code" rows="' + (code.split('\n').length + (key ? 3 : 0)) + '" data-start="' + esc(code) + '">' + esc(code) + '</textarea><div class="pybar"><button type="button" class="run">' + (key ? 'Check my code' : 'Run') + '</button><button type="button" class="stop" hidden>Stop</button><button type="button" class="undo">Reset</button>' + (key ? '<button type="button" class="hint">Show a hint</button>' : '') + '</div><div class="pyout" aria-live="polite"></div></div>';
  }
  S.cell = function (code) { return cell(code.replace(/\s+$/, '')); };
  S.challenge = function (k) { var c = window.CHALLENGES[k.trim()]; return c ? cell(c.code, k.trim()) + '<ol class="hints"></ol>' : ''; };
  var solved = function () { try { return JSON.parse(read('dmpm-solved') || '[]'); } catch (e) { return []; } };
  function score() { var p = document.getElementById('solved'), t = Object.keys(window.CHALLENGES).length; if (p) p.innerHTML = '<p><b>' + solved().length + ' of ' + t + '</b> challenges solved in this browser.</p><div class="bar"><i style="width:' + solved().length / t * 100 + '%"></i></div>'; document.querySelectorAll('.py[data-key]').forEach(function (d) { d.classList.toggle('solved', solved().indexOf(d.dataset.key) >= 0); }); }
  function wire(d) {
    var ta = d.querySelector('textarea'), out = d.querySelector('.pyout'), run = d.querySelector('.run'), stop = d.querySelector('.stop'), key = d.dataset.key, C = key && window.CHALLENGES[key], hn = 0;
    if (key && read('dmpm-code-' + key)) ta.value = read('dmpm-code-' + key);
    var fit = function () { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; }; fit();
    ta.oninput = function () { fit(); if (key) save('dmpm-code-' + key, ta.value); };
    var leave = false;
    ta.onkeydown = function (e) {
      if (e.key === 'Escape') { leave = true; return; }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); return run.click(); }
      if (e.key === 'Tab' && !leave && !e.shiftKey) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); }
      if (e.key === 'Enter' && !e.shiftKey) { var b = ta.value.slice(0, ta.selectionStart).split('\n').pop(), ind = b.match(/^ */)[0] + (/:\s*$/.test(b) ? '    ' : ''); if (ind) { e.preventDefault(); ta.setRangeText('\n' + ind, ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); } }
      leave = false;
    };
    d.querySelector('.undo').onclick = function () { ta.value = ta.dataset.start; out.innerHTML = ''; ta.oninput(); };
    stop.onclick = function () { kill('Stopped. Python will restart at the next run, so run the earlier cells again.'); };
    var busy = function (b) { run.disabled = b; stop.hidden = !b; };
    run.onclick = function () {
      busy(true); out.innerHTML = '<p class="note">Getting ready…</p>';
      python({ code: ta.value, tests: C ? C.tests : null }, {
        status: function (t) { out.innerHTML = '<p class="note">' + esc(t) + '</p>'; },
        fail: function (t) { busy(false); out.innerHTML = '<p class="bad">' + esc(t) + '</p>'; },
        done: function (r) {
          busy(false); var h = '';
          if (r.out) h += '<pre class="o">' + esc(r.out) + '</pre>'; if (r.err) h += '<pre class="o bad">' + esc(r.err) + '</pre>';
          r.figs.forEach(function (f) { h += '<img alt="Plot made by this code" src="data:image/png;base64,' + f + '">'; });
          if (C) { var ok = r.tests.filter(function (t) { return t[1]; }).length; h += '<ul class="checks">' + r.tests.map(function (t) { return '<li class="' + (t[1] ? 'ok' : 'no') + '">' + esc(t[0]) + (t[1] ? '' : '<small>' + esc(t[2]) + '</small>') + '</li>'; }).join('') + '</ul><p><b>' + (ok === r.tests.length ? 'Solved. All ' + ok + ' checks pass. Now explain to a friend why it works.' : ok + ' of ' + r.tests.length + ' checks pass.') + '</b></p>'; if (ok === r.tests.length) { var s = solved(); if (s.indexOf(key) < 0) { s.push(key); save('dmpm-solved', JSON.stringify(s)); } score(); } }
          else if (!h) h = '<p class="note">Finished. Nothing was printed.</p>';
          out.innerHTML = h;
        }
      });
    };
    if (key) d.querySelector('.hint').onclick = function () { var l = d.nextElementSibling; if (hn < C.hints.length) { l.insertAdjacentHTML('beforeend', '<li>' + esc(C.hints[hn++]) + '</li>'); } if (hn === C.hints.length) this.disabled = true; };
  }

  /* ---------- ask an AI ---------- */
  var ASK = [['simple', 'Explain it more simply', 'Explain it in simple words, as if I am seeing it for the first time. Use one everyday example, then one small example with numbers.'], ['use', 'Show where it is used', 'Describe three real places where this is used today. For each, say what the data is, what the method decides and what can go wrong.'], ['deep', 'Take me deeper', 'Go beyond an introductory course. Explain the mathematics behind it, its assumptions, its main limits and what newer methods improve. Suggest what I should learn next.'], ['quiz', 'Quiz me', 'Quiz me with five questions, one at a time, from easy to hard. Wait for my answer each time, then tell me what I got right or wrong and why.'], ['teach', 'Let me explain it to you', 'I will explain this topic to you in my own words. Ask me to begin. Then point out what is missing or wrong, and ask me one harder question.'], ['own', 'My own question', '']];
  var SAFE = [['idea', 'Help me understand the idea', 'Do not solve my assignment. Explain the ideas I need for it, using a different example from the one in the assignment.'], ['hint', 'Help me when I am stuck', 'Do not give me the solution. Ask me what I have tried, then give one small hint at a time.'], ['own', 'My own question', 'Do not write the assignment for me. Help me understand.']];
  var AI = [['ChatGPT', 'https://chatgpt.com/?q='], ['Claude', 'https://claude.ai/new?q='], ['Gemini', 'https://gemini.google.com/app', 1], ['Perplexity', 'https://www.perplexity.ai/search?q='], ['Copilot', 'https://copilot.microsoft.com/', 1]];
  var dlg;
  function ask(topic) {
    var s = root(), title = s.querySelector('h1').textContent, work = /^#\/assignments\//.test(location.hash), L = work ? SAFE : ASK;
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'ask'; dlg.setAttribute('aria-label', 'Ask an AI'); document.body.appendChild(dlg); dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); }; }
    var tops = [title].concat([].map.call(s.querySelectorAll('h2'), function (h) { return h.dataset.t || h.textContent; }).filter(function (t) { return !/^(Check yourself|Key terms|Questions for class|Submit|Rubric|Using AI tools|Common mistakes|Remember three things|You have already met this)$/.test(t); }));
    dlg.innerHTML = '<form method="dialog"><h2>Ask an AI about this</h2><label>Topic<select class="t">' + tops.map(function (t, i) { return '<option' + (t === topic ? ' selected' : '') + ' value="' + i + '">' + esc(t) + '</option>'; }).join('') + '</select></label><label>What do you want?<select class="w">' + L.map(function (a, i) { return '<option value="' + i + '">' + a[1] + '</option>'; }).join('') + '</select></label><label>Answer in<select class="l"><option>English</option><option>Hindi</option><option>Kannada</option><option>Telugu</option></select></label><label>Your question. You can change it before you send it.<textarea rows="7"></textarea></label><p class="where">' + AI.map(function (a, i) { return '<a target="_blank" rel="noopener noreferrer" data-i="' + i + '">' + a[0] + '</a>'; }).join('') + '<button type="button" class="copy">Copy for another AI</button></p><p class="msg" role="status">Choosing one opens it in a new tab. The question is also copied: if the box there is empty, paste it.</p><p class="small">AI answers can be wrong. Check important facts in the <a href="#/textbooks">textbooks</a>, and never share personal data.</p><button class="close" value="x">Close</button></form>';
    var q = function (c) { return dlg.querySelector(c); }, ta = q('textarea'), lang = read('dmpm-ask-lang'); if (lang) q('.l').value = lang;
    var links = function () { dlg.querySelectorAll('.where a').forEach(function (a) { var x = AI[a.dataset.i]; a.href = x[2] ? x[1] : x[1] + encodeURIComponent(ta.value); }); };
    var make = function () { var a = L[q('.w').value], t = tops[q('.t').value], own = a[0] === 'own'; ta.value = 'I am an undergraduate student learning data mining. The topic is "' + t + '"' + (t === title ? '' : ', from the lesson "' + title + '"') + '.\n' + a[2] + (own ? (a[2] ? '\n' : '') + 'My question: ' : '') + '\nAnswer in ' + q('.l').value + (q('.l').value === 'English' ? '' : ', but keep technical terms in English too') + '. If you are not sure about something, say so.'; links(); if (own) { ta.focus(); var p = ta.value.indexOf('My question: ') + 13; ta.setSelectionRange(p, p); } };
    var copy = function (m) { var no = function () { q('.msg').textContent = 'Copying was blocked. Select the question above and copy it yourself.'; }; try { navigator.clipboard.writeText(ta.value).then(function () { q('.msg').textContent = m; }, no); } catch (e) { no(); } };
    q('.t').onchange = q('.w').onchange = make; q('.l').onchange = function () { save('dmpm-ask-lang', this.value); make(); }; ta.oninput = links;
    dlg.querySelectorAll('.where a').forEach(function (a) { a.onclick = function () { var x = AI[a.dataset.i]; copy(x[2] ? 'Copied. Paste the question into ' + x[0] + '.' : 'Opened ' + x[0] + '. The question is copied too, in case you need to paste it.'); }; });
    q('.copy').onclick = function () { copy('Copied. Paste it into any AI you like.'); }; make(); dlg.showModal();
  }

  /* ---------- key terms in other languages ---------- */
  var LG = { en: 'English only', hi: 'हिन्दी', kn: 'ಕನ್ನಡ', te: 'తెలుగు' };
  function terms(s) {
    var rows = [].filter.call(s.querySelectorAll('td:first-child strong'), function (b) { return window.TERMS[b.textContent]; }); if (!rows.length) return;
    var box = document.createElement('div'); box.className = 'lang'; box.innerHTML = '<span>Show meanings in</span>' + Object.keys(LG).map(function (k) { return '<button type="button" lang="' + k + '" data-l="' + k + '">' + LG[k] + '</button>'; }).join('') + '<p hidden>These translations are drafts. If you speak the language well and see a mistake, please report it.</p>';
    var t = rows[0].closest('.scroll') || rows[0].closest('table'); t.parentNode.insertBefore(box, t);
    function set(l) { if (!LG[l]) l = 'en'; save('dmpm-lang', l); box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === l); }); box.querySelector('p').hidden = l === 'en'; rows.forEach(function (b) { var c = b.closest('tr').children[1], o = c.querySelector('.tr'); if (o) o.remove(); if (l !== 'en') c.insertAdjacentHTML('beforeend', '<span class="tr" lang="' + l + '">' + esc(window.TERMS[b.textContent][l]) + '</span>'); }); }
    box.onclick = function (e) { if (e.target.dataset.l) set(e.target.dataset.l); }; set(read('dmpm-lang') || 'en');
  }

  S.page = function () {
    var s = root(); if (!s) return; if (dlg && dlg.open) dlg.close();
    s.querySelectorAll('.py').forEach(wire); score(); terms(s);
    if (/^#\/(modules|foundations|practice|assignments|labs|advanced|glossary)/.test(location.hash) && s.querySelector('h1')) {
      if (/^#\/(modules|foundations)\/(?!README)/.test(location.hash)) s.querySelectorAll('h2').forEach(function (h) { var t = h.textContent; h.dataset.t = t; if (/^(Check yourself|Key terms|Questions for class|Practise|In Python|Common mistakes|Remember three things|You have already met this)$/.test(t)) return; h.insertAdjacentHTML('beforeend', '<button type="button" class="askh" aria-label="Ask an AI about ' + esc(t) + '">Ask AI</button>'); h.lastChild.onclick = function () { ask(t); }; });
      var bar = s.querySelector('.tools'); if (!bar) { s.querySelector('h1').insertAdjacentHTML('afterend', '<div class="tools"></div>'); bar = s.querySelector('.tools'); }
      if (!bar.querySelector('.askb')) { bar.insertAdjacentHTML('beforeend', '<button type="button" class="askb">Ask an AI</button>'); bar.lastChild.onclick = function () { ask(); }; }
    }
    offline();
  };

  /* ---------- offline copy ---------- */
  function offline() {
    var p = document.getElementById('offline'); if (!p) return;
    if (!('serviceWorker' in navigator)) { p.textContent = 'This browser cannot keep an offline copy. Use the PDFs below.'; return; }
    p.innerHTML = '<p class="st">Checking your offline copy…</p>';
    navigator.serviceWorker.ready.then(function () { return caches.open('dmpm-pages'); }).then(function (c) { return c.keys(); }).then(function (k) {
      var m = k.filter(function (r) { return /\.md$/.test(new URL(r.url).pathname); }).length; p.querySelector('.st').innerHTML = m > 25 ? '<b>Ready.</b> ' + m + ' pages are saved in this browser and will open without internet.' : 'Saving pages for offline use. Reload in a minute to check.';
    });
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (r) { r.active.postMessage('save-all'); }).catch(function () { }); });
})();
