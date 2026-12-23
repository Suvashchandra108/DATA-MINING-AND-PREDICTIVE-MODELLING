# Data Mining and Predictive Modelling

Course site for **25AD2402**, Semester IV, Department of CSE (AI & DS), School of Engineering, Dayananda Sagar University.

**Website:** https://suvashchandra108.github.io/DATA-MINING-AND-PREDICTIVE-MODELLING/

Five modules, five foundation pages, ten runnable labs and ten assignments, all built around one imaginary campus canteen.

| Folder | Contents |
|---|---|
| `foundations/` | Mathematics and Python needed before Module 1 |
| `modules/` | Notes, demonstrations and quizzes for Modules 1 to 5 |
| `labs/` | The ten syllabus experiments as Jupyter notebooks |
| `assignments/` | A standard and an advanced assignment for each module |
| `advanced/` | Optional tracks beyond the syllabus |
| `datasets/` | Synthetic data and the script that makes it |
| `challenges.md` | Twelve self-checking coding challenges (no solutions in the repository) |
| `practice/` | Forty practice questions with answers |
| `visualiser.md`, `playground.md` | Live demonstrations, and analysis of a visitor's own CSV |
| `textbooks.md`, `glossary.md` | Chapter guide and key terms |
| `downloads/` | PDFs and ZIP packs, made by `tools/build_downloads.py` |
| `outcomes.md` | CO and PO links, and NEP 2020 alignment |

## For the instructor

**Publish the site (once).** Settings, Pages, "Deploy from a branch", branch `main`, folder `/ (root)`, Save.

**Edit a page.** Open its `.md` file on GitHub, press the pencil, commit. The site updates by itself: there is no build step.

**Add a page.** Create the `.md` file and add a line to `_sidebar.md`.

**Maths** goes between `$…$`, or `$$…$$` for a separate line. **Quizzes** are written like this:

    ```quiz
    Q: Question text?
    * right answer
    - wrong answer
    E: Explanation shown after the right answer.
    ```

**Refresh the downloads after editing.** The PDFs and ZIPs are copies, so they do not change by themselves. Run `pip install playwright && playwright install chromium`, then `python tools/build_downloads.py`, and commit the `downloads` folder. The "Print this page" button always uses the current text.

**Live Python** is a code block that starts with ` ```python run `. It runs in the visitor's browser with [Pyodide](https://pyodide.org), loaded from a public CDN.

**Key terms in Hindi, Kannada and Telugu** are in `assets/terms.js`. They are drafts and need checking by fluent speakers.

**Demonstrations** are drawn by `assets/demos.js` and `assets/visuals.js`. Place one on any page with `<div class="demo" data-demo="pca"></div>`.

**Preview on your computer:** `python -m http.server` in this folder, then open http://localhost:8000.

All data is synthetic. Bundled libraries (docsify, KaTeX, Prism) and fonts (Bricolage Grotesque, Literata) are open source under their own licences.
