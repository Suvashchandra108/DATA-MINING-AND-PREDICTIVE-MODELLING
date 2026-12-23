"""Rebuilds downloads/ from the current pages. Run from anywhere:  python tools/build_downloads.py
Needs:  pip install playwright && playwright install chromium"""
import functools, http.server, threading, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "downloads"; OUT.mkdir(exist_ok=True)
SITE = "suvashchandra108.github.io/DATA-MINING-AND-PREDICTIVE-MODELLING"
LABS = {1: (1, 2), 2: (3, 4), 3: (5, 6), 4: (7, 8, 9), 5: (10,)}
DATA = {1: ["students.csv"], 2: ["orders.csv", "students.csv"], 3: ["students.csv"],
        4: ["students.csv", "daily_sales.csv", "survey.csv", "ratings.csv", "items.csv"], 5: ["students.csv", "reviews.csv", "pickups.csv"]}
FOUND = ["linear-algebra", "calculus", "probability", "statistics", "python"]
PAGES = [("foundations/" + f, f) for f in FOUND]
for m in range(1, 6):
    PAGES += [(f"modules/module-{m}", f"module-{m}"), (f"practice/module-{m}", f"practice-module-{m}"),
              (f"assignments/assignment-{m}-standard", f"assignment-{m}-standard"), (f"assignments/assignment-{m}-advanced", f"assignment-{m}-advanced")]

PREPARE = """() => {
  document.querySelectorAll('details').forEach(d => d.open = true);
  const s = document.querySelector('.markdown-section');
  const run = { apriori: 4, hclust: 9, descent: 25, tree: 4, factorise: 12, kmeans: 8 };   // print a finished state, not an empty start
  for (const k in run) s.querySelectorAll(`[data-demo=${k}]`).forEach(d => {
    if (k === 'kmeans') { const v = d.querySelector('svg'), b = v.getBoundingClientRect(); [[.2, .3], [.5, .7], [.8, .3]].forEach(q => v.onclick({ clientX: b.left + q[0] * b.width, clientY: b.top + q[1] * b.height })); }
    for (let i = 0; i < run[k]; i++) d.querySelector('.step').onclick(); });
  s.querySelectorAll('.askh,.tools,.lang').forEach(x => x.remove());
  s.querySelectorAll('.py').forEach(d => { const p = document.createElement('pre'), c = document.createElement('code'); c.textContent = d.querySelector('textarea').dataset.start; p.append(c); d.replaceWith(p); });
  const a = [...s.querySelectorAll('.quiz fieldset')].map(f => '<li><b>' + f.querySelector('[data-ok="1"]').innerHTML + '.</b> ' + f.querySelector('.why').dataset.e + '</li>');
  if (a.length) s.insertAdjacentHTML('beforeend', '<h2>Quiz answers</h2><ol>' + a.join('') + '</ol>');
  s.querySelectorAll('.demo').forEach(d => d.insertAdjacentHTML('beforeend', '<p><i>A snapshot. Try the live version on the course website.</i></p>'));
  const base = 'https://%s/#';
  s.querySelectorAll('a[href^="#/"]').forEach(x => x.href = base + x.getAttribute('href').slice(1));
  return s.innerHTML; }""" % SITE

def foot(title):
    st = "font:8px sans-serif;color:#4c635c;width:100%;padding:0 15mm;display:flex;justify-content:space-between"
    return f'<div style="{st}"><span>{title}</span><span>{SITE}</span><span class="pageNumber"></span></div>'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/#/"

with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={"width": 1100, "height": 900})
    opts = dict(format="A4", print_background=True, display_header_footer=True, header_template="<span></span>",
                margin=dict(top="16mm", bottom="18mm", left="16mm", right="16mm"))
    def load(route):
        page.goto("about:blank"); page.goto(URL + route); page.wait_for_selector(".markdown-section h1"); page.wait_for_timeout(700)
        return page.evaluate(PREPARE)
    body = {}
    for route, name in PAGES:
        body[route] = load(route)
        page.pdf(path=OUT / f"{name}.pdf", footer_template=foot(page.title()), **opts)
    for r in ("syllabus", "glossary", "textbooks"): body[r] = load(r)
    order = ["syllabus"] + [r for r, _ in PAGES if not r.startswith("assignments/")] + [r for r, _ in PAGES if r.startswith("assignments/")] + ["glossary", "textbooks"]
    page.goto("about:blank"); page.goto(URL + "syllabus"); page.wait_for_selector(".markdown-section h1")
    page.evaluate("""([order, body]) => { const s = document.querySelector('.markdown-section');
      const part = order.map(r => '<section style="break-before:page">' + body[r] + '</section>').join('');
      const names = order.map(r => { const d = document.createElement('div'); d.innerHTML = body[r]; return '<li>' + d.querySelector('h1').textContent + '</li>'; }).join('');
      s.innerHTML = '<h1 style="margin-top:55mm">Data Mining and Predictive Modelling</h1><p>Course book for 25AD2402. Department of CSE (AI and DS), School of Engineering, Dayananda Sagar University.</p><p>All data in this book is synthetic.</p><section style="break-before:page"><h2>Contents</h2><ol>' + names + '</ol></section>' + part; }""", [order, body])
    page.pdf(path=OUT / "course-book.pdf", footer_template=foot("Data Mining and Predictive Modelling"), outline=True, tagged=True, **opts)

def pack(name, files):
    with zipfile.ZipFile(OUT / name, "w", zipfile.ZIP_DEFLATED) as z:
        for src, dst in files: z.write(src, dst)
labs = sorted((ROOT / "labs").glob("*.ipynb")); data = sorted((ROOT / "datasets").glob("*.csv"))
for m in range(1, 6):
    pack(f"module-{m}-pack.zip", [(OUT / f"{n}.pdf", f"{n}.pdf") for n in (f"module-{m}", f"practice-module-{m}", f"assignment-{m}-standard", f"assignment-{m}-advanced")]
         + [(f, f"labs/{f.name}") for f in labs if int(f.name[4:6]) in LABS[m]] + [(ROOT / "datasets" / d, f"datasets/{d}") for d in DATA[m]])
pack("all-labs.zip", [(f, f"labs/{f.name}") for f in labs] + [(f, f"datasets/{f.name}") for f in data])
pack("all-datasets.zip", [(f, f.name) for f in data] + [(ROOT / "datasets" / "README.md", "README.md")])

def link(f, label):
    kb = (OUT / f).stat().st_size / 1024
    return f"[{label}](downloads/{f} ':ignore') ({kb/1024:.1f} MB)" if kb > 1000 else f"[{label}](downloads/{f} ':ignore') ({kb:.0f} KB)"
rows = "\n".join(f"| {m} | {link(f'module-{m}-pack.zip', 'Pack')} | {link(f'module-{m}.pdf', 'Notes')} | {link(f'practice-module-{m}.pdf', 'Practice')} | {link(f'assignment-{m}-standard.pdf', 'Standard')} | {link(f'assignment-{m}-advanced.pdf', 'Advanced')} |" for m in range(1, 6))
found = "\n".join(f"- {link(f + '.pdf', f.replace('-', ' ').capitalize())}" for f in FOUND)
(ROOT / "downloads.md").write_text(f"""# Downloads

Study without a connection. The website itself also keeps an offline copy.

## Offline website

<div id="offline"></div>

After your first visit the pages are saved in your browser. Python boxes work offline once you have run them online. On a phone, choose “Add to Home screen” in the browser menu to open the course like an app.

## Files

A module pack holds the notes, practice questions, both assignments, the lab notebooks and the data they need.

### The whole course

- {link('course-book.pdf', 'Course book, all pages in one PDF')}
- {link('all-labs.zip', 'All ten lab notebooks with the data')}
- {link('all-datasets.zip', 'All datasets')}

### One module at a time

| Module | Everything (ZIP) | Notes | Practice with answers | Assignment | Assignment |
|---|---|---|---|---|---|
{rows}

### Foundations

{found}

## Good to know

The notebooks run in [Google Colab](https://colab.research.google.com/) or in Jupyter on your computer. After unzipping, keep the `labs` and `datasets` folders side by side, and the notebooks will use the local data without internet access.

The PDFs are copies made on a certain day. If a page on the site has changed since, use its "Print this page" button to save the current text.
""", encoding="utf-8")
print("Built", len(list(OUT.iterdir())), "files")
