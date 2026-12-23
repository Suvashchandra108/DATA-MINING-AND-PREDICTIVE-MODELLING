/* Runs Python in the background so the page never freezes. Pyodide is Python compiled for the browser. */
import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/pyodide.mjs';
const say = (id, text) => postMessage({ id, status: text });
const have = new Set();
let ready, page = null;
const SETUP = `
import sys, io, json, base64, ast, traceback, warnings
warnings.filterwarnings("ignore")
_ns = {}
def _prepare(ns):
    ns["__name__"] = "__main__"; ns["BASE"] = "datasets/"
    try:
        import numpy as np; ns["np"] = np
    except ImportError: pass
    try:
        import pandas as pd; ns["pd"] = pd
        if not hasattr(pd, "_course_read"):
            pd._course_read = pd.read_csv
            def read_csv(path, *a, **k):
                s = str(path)
                if "datasets/" in s: path = "/home/pyodide/datasets/" + s.split("/")[-1]
                return pd._course_read(path, *a, **k)
            pd.read_csv = read_csv
    except ImportError: pass
    if "matplotlib" in sys.modules or ns.get("_plots"):
        import matplotlib; matplotlib.use("Agg")
        import matplotlib.pyplot as plt; plt.show = lambda *a, **k: None; ns["plt"] = plt
def _error(e, code):
    tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "<your code>"]
    line = e.lineno if isinstance(e, SyntaxError) else (tb[-1].lineno if tb else None)
    src = code.split("\\n")[line - 1].strip() if line and line <= len(code.split("\\n")) else ""
    tip = " Run the cells above this one first." if isinstance(e, NameError) else ""
    msg = e.msg if isinstance(e, SyntaxError) else str(e)
    return f"{type(e).__name__}: {msg}." + (f"\\nLine {line}: {src}" if line else "") + (("\\n" + tip.strip()) if tip else "")
def _exec(code, ns):
    tree = ast.parse(code, "<your code>"); last = None
    if tree.body and isinstance(tree.body[-1], ast.Expr): last = ast.Expression(tree.body.pop().value)
    exec(compile(tree, "<your code>", "exec"), ns)
    if last is not None:
        v = eval(compile(last, "<your code>", "eval"), ns)
        if v is not None: print(v)
def _go(code, tests, plots, fresh):
    global _ns
    ns = {} if tests or fresh else _ns
    if fresh: _ns = ns
    ns["_plots"] = plots; _prepare(ns)
    out, err, res, figs = io.StringIO(), None, [], []
    keep = sys.stdout, sys.stderr; sys.stdout = sys.stderr = out
    try:
        try: _exec(code, ns)
        except BaseException as e: err = _error(e, code)
        for label, check in json.loads(tests or "[]"):
            if err: res.append([label, False, "Your code did not run."]); continue
            try: ok = bool(eval(check, ns)); res.append([label, ok, "" if ok else "Wrong result."])
            except BaseException as e: res.append([label, False, f"{type(e).__name__}: {e}"])
    finally: sys.stdout, sys.stderr = keep
    if "matplotlib.pyplot" in sys.modules:
        import matplotlib.pyplot as plt
        for n in plt.get_fignums():
            b = io.BytesIO(); plt.figure(n).savefig(b, format="png", dpi=110, bbox_inches="tight"); figs.append(base64.b64encode(b.getvalue()).decode())
        plt.close("all")
    t = out.getvalue()
    return json.dumps(dict(out=t[:20000] + ("\\n(output cut)" if len(t) > 20000 else ""), err=err, tests=res, figs=figs))
`;
onmessage = async ({ data: m }) => {
  try {
    if (!ready) { say(m.id, 'Starting Python. The first run downloads 15 to 60 MB and can take a minute; later runs are quick.'); ready = loadPyodide().then(p => { p.FS.mkdirTree('/home/pyodide/datasets'); p.runPython(SETUP); return p; }); }
    const py = await ready;
    const plots = /\bplt\b|matplotlib|\.plot\(/.test(m.code);
    const need = m.code + '\n' + (/\bnp\b/.test(m.code + JSON.stringify(m.tests || '')) ? 'import numpy\n' : '') + (/\bpd\b/.test(m.code) ? 'import pandas\n' : '') + (plots ? 'import matplotlib\n' : '');
    say(m.id, 'Loading libraries…');
    try { await py.loadPackagesFromImports(need); } catch (e) { if (!/Syntax/i.test(e.message)) throw e; }
    for (const f of new Set(m.code.match(/[\w-]+\.csv/g) || [])) if (!have.has(f)) {
      const r = await fetch(new URL('../datasets/' + f, import.meta.url));
      if (r.ok) { py.FS.writeFile('/home/pyodide/datasets/' + f, new Uint8Array(await r.arrayBuffer())); have.add(f); }
    }
    say(m.id, 'Running…');
    const fresh = !m.tests && page !== m.page; if (fresh) page = m.page;
    const go = py.globals.get('_go'), r = go(m.code, m.tests ? JSON.stringify(m.tests) : '', plots, fresh); go.destroy();
    postMessage({ id: m.id, result: JSON.parse(r) });
  } catch (e) { ready = ready && await ready.catch(() => null) ? ready : null; postMessage({ id: m.id, fail: String(e.message || e).split('\n').slice(-2).join(' ') }); }
};
