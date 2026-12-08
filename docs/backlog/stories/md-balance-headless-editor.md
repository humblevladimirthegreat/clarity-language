---
{
  "status": "running",
  "epic": "optimization.md",
  "priority": 9,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "script-speed",
  "audit": "auto"
}
---
Build the TipTap editor of `scripts/lint-md-balance.mjs` without a DOM mount, so that each `setContent` stops rendering the whole page into happy-dom. The lint reads only the editor's state, so its output does not change. About 40% off a job that runs in every verify and build.

**The change.** In `main()` (`scripts/lint-md-balance.mjs` lines 389-430), the script creates a `div`, appends it to `document.body` (lines 407-408) and builds the editor with `element: mount` (line 410). Each `editor.commands.setContent(text, { contentType: "markdown" })` (line 422) then also updates the editor's view, which builds DOM nodes for the whole page. The lint reads only `editor.getJSON()` (line 423), which comes from the editor state, not the view.

1. Build the editor with `element: null` and delete the two `mount` lines (407-408).
2. Keep `installDom()` (line 390): TipTap's parse of HTML tokens inside Markdown (`generateJSON`) still uses the DOM.
3. Update any comment in the file that says the editor is mounted.

**Evidence.** Measured on the shared 12-core machine, 2026-12-08, at load 1.6 to 3.7:

- A CPU profile of `node scripts/lint-md-balance.mjs` (`NODE_OPTIONS="--cpu-prof --cpu-prof-dir=DIR"`, 3.76 s of samples) puts 1.19 s in `EditorView.dispatch` → `updateState` → `updateChildren`; happy-dom node creation is most of the rest of the view's time.
- A copy of the script with only `element: mount,` changed to `element: null,` ran in 1.93 s and 1.91 s, against 3.31 s and 3.29 s for an unchanged copy, run alternately. The saving is about 42%. Its output on the repo was byte-identical (`lint-md-balance: ok (224 file(s))`), and so was its output on a fixture with duplicate marks (five findings each).
- In verify, `lint md balance` is one of the slowest jobs after `test` and `tsc`, at about 7 s under load (`tmp/logs/verify-last.log` of the main checkout).

**Files:** `scripts/lint-md-balance.mjs`. The script has no test file of its own.

**Definition of Done:**

- Before the change: write a fixture `tmp/scratch/md-balance-fx/dup.md` with six paragraphs that make TipTap give duplicate marks: `_*z*_`, `*_w_*`, `***x***`, `**_y_**`, `_**v**_` and `*a*/*b*`. Then `node scripts/lint-md-balance.mjs > tmp/scratch/mb-before.txt 2>&1; echo $? >> tmp/scratch/mb-before.txt` and `node scripts/lint-md-balance.mjs tmp/scratch/md-balance-fx > tmp/scratch/mb-fx-before.txt 2>&1; echo $? >> tmp/scratch/mb-fx-before.txt`. The fixture run must report at least one finding, so that it tests the check; add paragraphs until it does.
- After it: the same two commands to `-after` files; `cmp tmp/scratch/mb-before.txt tmp/scratch/mb-after.txt` and `cmp tmp/scratch/mb-fx-before.txt tmp/scratch/mb-fx-after.txt` print nothing; `npm test`.
- To re-measure (not a check): `time node scripts/lint-md-balance.mjs`, before and after, alternated; expect about 3.3 s to 1.9 s.
