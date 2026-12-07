# Fix two stale spots in the editor notes

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `follow-ups.md`, the story `meta-doc-stale-links.md` (all of it): retarget two dead `stop-and-alert` links in two ready epics, and name the third kind of row read outside a parse tree's sites in `docs/meta/grammar-tables.md`. Kind `meta-doc` (`follow-ups.md#kinds`). Nothing is handed back.
**Related:** `docs/meta/grammar-tables.md`, `docs/meta/procedures/conducting.md`, `src/parse/word-shape-rows.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit: three Markdown files under the editor notes, a few lines in all, too small to pay two cold starts. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`c5cd08cc8`), 2026-12-07:

- The old procedure page `proposals.md` is gone from `docs/meta/procedures/`; `docs/meta/procedures/conducting.md` line 165 holds `<a id="stop-and-alert"></a>`.
- `grep -rn 'procedures/proposals.md' docs/backlog/epics docs/meta` finds exactly two lines: `docs/backlog/epics/ready/ageben-spec.md` line 164 and `docs/backlog/epics/ready/mind-map-view.md` line 33, each with `[stop-and-alert](../../../meta/procedures/proposals.md#stop-and-alert)`.
- `docs/meta/grammar-tables.md`: `<a id="statuses"></a>` is line 118; lines 135 and 137 describe a `noWord` row's `wordShape` and the pass `wordShapeHit` (`src/parse/word-shape-rows.ts`, line 62) that lays it over a failed word. `<a id="positions"></a>` is line 157; line 183 reads *Two kinds of row are read outside a parse tree's sites:*, and its bullets are line 185 (**A failed parse's rows.**) and line 186 (**The act word's rows.**).

### Phases

- **P1 The fixes.** Units: W1. It is the only phase and the only unit, so no file is shared. Before launching W1, the conductor runs `npm run verify -- --baseline --reuse` in its own checkout (it falls back to a full baseline when it cannot reuse). After the merge, the conductor runs [the checks](#checks). This is the last phase.

### Units

**W1 Retarget the dead links and name the third kind of row.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure; wording per `docs/meta/doc-style.md` (read only its headings and the section you need). Design: `follow-ups.md#kinds` (`meta-doc`: a link or a sentence made to agree with the code, adding no rule).
(1) In `docs/backlog/epics/ready/ageben-spec.md` line 164 and `docs/backlog/epics/ready/mind-map-view.md` line 33, change the link target `../../../meta/procedures/proposals.md#stop-and-alert` to `../../../meta/procedures/conducting.md#stop-and-alert`, keeping the link text `stop-and-alert` and the rest of the line. Read each line with the Read tool (offset and limit) before the Edit. Then `grep -rn 'procedures/proposals.md' docs/backlog/epics docs/meta` prints nothing.
(2) In `docs/meta/grammar-tables.md`, read lines 135-137 (the `wordShape` paragraphs under `#statuses`) and lines 183-187 (the list under `#positions`). Change *Two kinds of row* on line 183 to *Three kinds of row*, and after the bullet **The act word's rows.** (line 186) add a third bullet in the same shape, a bold lead and one or two sentences: a `noWord` row's `wordShape`, which the failed-word pass, `wordShapeHit` (`src/parse/word-shape-rows.ts`), lays over a word that failed, with a same-page link to the `statuses` section (link text *statuses*, target the `#statuses` anchor) for how the pass runs. Do not restate the pass's details (when it runs, `wordShapeMiss`, what the error gains); the linked section owns them. Add no rule and change no other line.
(3) Run `npm run -s lint:anchors` (passes) and `npm run verify -- --changed` (no new errors), each in its own Bash call in the foreground, then read `git diff --stat` (three files) and report; the conductor commits.
**May edit:** `docs/backlog/epics/ready/ageben-spec.md`, `docs/backlog/epics/ready/mind-map-view.md`, `docs/meta/grammar-tables.md`.

### Rule digest

> Story `meta-doc-stale-links` (epic `follow-ups.md`, kind `meta-doc`): two dead `stop-and-alert` links retargeted to `conducting.md#stop-and-alert`, and the *Positions and scopes* list in `grammar-tables.md` made to name the `wordShape` rows as its third kind.
>
> - Make the pages agree with the repo; add no rule and no new claim. Link to the section that owns a detail instead of restating it.
> - Change only the lines the unit names: the two link targets, the word *Two*, and one new bullet. Keep link text as it is.
> - Only the conductor commits; a worker never does.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. In a new sentence, never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Edits by Edit calls, never a heredoc, `sed -i` or `-e`.
> - Read slices, not whole files (`npm run -s outline -- FILE` for headings). Run `npm run verify -- --changed` in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/plans/`, `src/`, `scripts/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines changed in each | the new bullet's text | check: the `grep` result, the `lint:anchors` result, the `verify --changed` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`meta-doc-stale-links.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before W1's launch** (the pre-change tree): `npm run verify -- --baseline --reuse`.
- **W1:** `npm run -s lint:anchors` and its scoped `npm run verify -- --changed`, per its items.
- **After the merge:**
  1. `grep -rn 'procedures/proposals.md' docs/backlog/epics docs/meta`: prints nothing.
  2. `npm run -s lint:anchors`: passes.
  3. `npm run verify -- --since <the commit before W1's>`: PASS, no new errors. The change is Markdown under `docs/meta/` and `docs/backlog/` only, so no full verify and no `npm run build`.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. W1's commit, made by the conductor: `meta-doc-stale-links W1: retarget stop-and-alert links, name the wordShape rows [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
