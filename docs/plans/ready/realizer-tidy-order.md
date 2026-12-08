# Realizer tidy and order: shared helpers, the variant ratchet, three reference pages, four realizer orders

**Status:** READY, 2026-12-08, planned by the run queue. P1 Done 2026-12-08 (T1, V1, N1, D1, D2; full verify PASS): the variant ratchet is sorted and the eight stored-0 keys fell to 0. Settled (autonomous): N1, a bare `+-` / `#_` spells back as its marker (speller `NAMED_NUMBER`, realizer `DIGITLESS`) and the glosser keeps a digitless `rua`/`rue`'s exponent (`bl-+--e-.about`), N1's file list widened to `src/parse/gloss-leaf-number-label.ts`, `morph-gloss-labels.ts`, `gloss-inverse.test.ts`; T1, the shared `besideHost` keeps the `noRule` gap; D1, the asked-adverb row keeps `joinSeries:a`; D2, `wordShapeHit` reads every row with a `wordShape`, so the bullet was reworded. P2 Done 2026-12-08 (G1, S1, B1; full verify PASS): the user's decision (b) on `lexReading:standInNamed` was carried out by G1, a unit the P2 conductor added, and the key's 4 trips are `ok`, so the variant check exits 0 with no key accepted; `zanal thebam blazozon el bubogal.` and `zanal thebam blalazun throdol el bubogal.` both round-trip. **Decided by agent:** 2026-12-08, the stand-in content words `daern`, `duern`, `duorn` gloss as `agreement-to`, `refusal-to`, `denial-that` (G1), medium, not flagged, d090c69ea.

**Epic:** `follow-ups.md`, the part story `realizer-tidy-order.md` names (all three of its parts: realizer-round-trip-tidy, meta-doc-realizer-page, realizer-order-occasion-channel).

## Implementation plan

One phase left, P3: the rest of part 3 of the story, the realizer's word order. P1 (parts 1 and 2) and P2 are done; P3 lowers the ratchets P2 left. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

### Phases

- **P3, restrictors and their neighbors.** Units: O1, H1. O1 edits `src/realize/frames-occasion.ts` and a new `src/realize/frames-occasion.test.ts`. H1 edits `src/realize/frames-stance.ts` (`stancePlace`, which P2's S1 changed) and a new `src/realize/frames-phasal.test.ts`. No file is shared, and O1's sentence holds no phase word. No tail. P3's full verify is the final check.

### Units

**O1 Write a hooked occasion before `hal` with its landmark.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/realizer.md` (*Canonical choices*, *Code*).
(1) Reproduction: `npm run -s realize -- view 'zahelan vozuyel halam blozulul hal.'` (a `>` block at `docs/grammar/intermediate/more-occasions.md` line 58) → `gap:noRule lexReading:restrictor` (*unit:h that is not a plain content word*, at `plainWord` (`src/realize/terms.ts` line 234) < `adverb` (369) < `restrictorPieces` (`src/realize/frames-occasion.ts` line 47)). `restrictorPieces` (lines 34–50) sends every occasion to `adverb` (line 47). This occasion is a `unit:h` detail with `values.gloss` `after`, no `root`, and a `hosted` landmark (`bl-storm`; the field is `MeaningDetail.hosted`, `src/realize/meaning.ts` line 96). Write an occasion that has `hosted` as its word and its landmark together, as line 49 already writes a hooked restrictor: `unit([word, landmarkOf(detail.hosted, slots.tables)])`. Take the word from the detail's gloss the way `joinRelationWord` does (`terms.ts` line 602). `unit` and `landmarkOf` are already imported (line 9). Other occasions keep going to `adverb`. (2) Add `src/realize/frames-occasion.test.ts`, with the `realized(text)` helper of `src/realize/frames-hinge.test.ts` lines 6–22, asserting that `zahelan vozuyel halam blozulul hal.` spells back as itself (`h-only-when`, not `h-never`). Also cover one plain occasion that round-trips today, so the old path stays covered (from the `cases` of `src/round-trip/round-trip.test.ts` line 401). (3) Run `npm test -- src/realize/frames-occasion.test.ts src/round-trip/round-trip.test.ts`, `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` (report each key that fell or rose, with the trips behind a rise; write no ratchet file), and `npm run verify -- --changed`.
**May edit:** `src/realize/frames-occasion.ts`, `src/realize/frames-occasion.test.ts`.

**H1 Keep a phase word before the verb when a restrictor follows it.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/realizer.md` (*Canonical choices*, *Code*).
(1) Reproduction: `npm run -s realize -- view 'yol huvum vowurol hual.'` → written `yol vowurol hual huvum.`, `trip: different edge:force` (path `0.order.2.over.family`). `yol huvum vowurol herulal hal.` gives the same, written `yol vowurol herulal hal huvum.`, while `yol huvum vowurol.` round-trips. The phase word is a stance word: `overlay:phasal:h` maps to family `phase` (`src/realize/frames-stance.ts` lines 62–63), and `stanceFrame` (about line 297) queues it in `slots.stances`. `placeStanceWords` (about line 324) places it through `stancePlace` (lines 210–221). With no cover it gets `late`. `VERB_FIRST_ORDER` (`src/realize/body-order.ts` line 75) puts `late` after `verb`, `after` and `restrictors`, so the restrictor (`frames-occasion.ts` line 65) comes to cover the phase word. In `STATEMENT_ORDER` (line 69) `late` is before the verb, so `zahelan huvum vowurol hual.` round-trips. In the view, the pair is phase (frame 1) over restrictor (frame 2), and `coversLater(2)` (`src/realize/frames-order.ts` lines 22–29) is false. Fix: in the cover test of `stancePlace`, also count a pair whose `under` is a `lexReading:restrictor` frame when the clause is in verb-first order (`actOrder(slots.acts) !== "statement"`, `src/realize/acts.ts` line 74, passed in from `placeStanceWords`). The phase word then goes to `early`, before the verb, its source position. S1 changed the same cover test in P2: read its diff (`git log -p -1 -- src/realize/frames-stance.ts`) first, and keep its case passing. Check `claim.ts` lines 305–312, which can switch a fill-ask back to statement order. (2) Add `src/realize/frames-phasal.test.ts`, with the `realized(text)` helper of `src/realize/frames-hinge.test.ts` lines 6–22, asserting that both texts spell back as themselves, and that `yol huvum vowurol.` and `zahelan huvum vowurol hual.` still do. (3) Run `npm test -- src/realize/frames-phasal.test.ts src/realize/frames-stance.test.ts src/realize/body-order.test.ts`, `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` (report each key that fell or rose, with the trips behind a rise; write no ratchet file), and `npm run verify -- --changed`. Built on (P2's S1, commit 9433e7fdf): in `stancePlace` (`frames-stance.ts` lines 217–225) a cover now counts only when the frame it reaches covers something besides binders whose new member is a hook's landmark (`hostedBinder`, `reachesOnlyHosted`, using `hostedNewMember` imported from `frames-binder.ts`, which P2's B1 extended with `stanceHostedDetails`); keep that, and keep `zanal thebam blalazun throdol el bubogal.` (`frames-stance.test.ts`) round-tripping.
**May edit:** `src/realize/frames-stance.ts`, `src/realize/frames-phasal.test.ts`.

### Rule digest

> Follow-up `realizer-tidy-order`: tidy the realizer and round-trip helpers, sort the variant ratchet, bring three reference pages up to the code, and fix the realizer where it cannot write a sentence the grammar has, or writes one in an order that changes the reading.
>
> - Read `AGENTS.md` first; it routes. Change no form, no reading and no parser verdict: the parser and the reader stay as they are. A realizer change writes back what the parser reads, and a page change states what the code does and adds no rule.
> - The realizer tables (`*.generated.ts`) come from `npm run realizer-tables -- --write`, never a hand edit. No unit here is expected to add a table entry; if yours must, stop and report.
> - Read slices: `npm run -s outline -- FILE` first (`--exports` on a folder for a code map), then the ranges you need. Grep with `-l` or `-c` first. Read a file with the Read tool (a short slice will do) before you Edit it. Source files: about 800 lines soft, 1500 a ceiling that warns. Move declarations with `npm run move-decl`, never by hand.
> - Batch Ageben probes: every sentence a unit checks goes in one `npm run -s realize -- view '…' '…'` call, or one `node scripts/parse.mjs --check-lexicon` call.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (`node -e`, a heredoc to an interpreter). No prettier: match the file's formatting by hand.
> - A test registers `beforeEach` / `afterEach` inside a `describe`, never at its top level. Run one test file with `npm test -- FILE`.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Round trip (`docs/meta/realizer.md`, *Round trip*, *The ratchet*): a unit that touches `src/realize/` runs `npm run round-trip -- --check` and `npm run round-trip -- --variants --check`. Both write nothing. Only V1 writes ratchet files. Every other unit reports each key that fell or rose, with the trips behind a rise, and the conductor lowers after the merge.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed. Read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or a full `npm test`.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case (V1: 50).
> - Stop and report, without working around, when: a premise here no longer holds (a line number, a function, a parse or a trip is not as the item says); the fix would change a parse, a reading, or a trip beyond the item; a check would have to be weakened or a ratchet key accepted that the tool refuses; or the fix needs a file not on your **May edit** line.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `package.json`, `src/parse/`, `src/interpret/`, `src/grammar/`, `src/**/*.generated.ts`, `src/round-trip/round-trip-ratchet*` and `src/round-trip/variant-ratchet*` (V1 alone writes the variant files), and every file not on the unit's **May edit** line.
>
> *Report* (about 120 words): **done** | **files touched** (count) | **tests** (each `npm test -- FILE` line) | **proof** (each reproduction's `realize view` trip, or each `grep` / `parse.mjs` line the unit names, with its result) | **round trip** (`--check` and `--variants --check`: keys that fell or rose, with the trips behind a rise) | **page right, item wrong** (D1, D2: each claim left as it stands, and why) | **regressions** (V1: text, page and line, key, gap) | **verify** line | **engine-diff** line (T1) | **edited beyond the brief** | **left** | **inefficient**. Do not commit.

### Checks

- At the start of each phase: `npm run verify -- --baseline` (`--reuse` when only `docs/backlog/`, `docs/plans/` and `tmp/` changed since the last full verify), before `npm run unit-worktree -- add`.
- **O1, H1:** their `npm test -- FILE` lines; `npm run round-trip -- --check`; `npm run round-trip -- --variants --check`; `npm run verify -- --changed`.
- **P3 after the merge and the rebase:**
  1. Run `npm run round-trip -- --check` and `npm run round-trip -- --variants --check`. For a key a unit's report names as raised by trips that now get further, accept it with `--lower --accept KEY … --reason TEXT` (adding `--variants` for the variant ratchet) after reading its trips.
  2. Lower both: `npm run round-trip -- --lower` and `npm run round-trip -- --variants --lower`. Then run both checks again, and both exit 0.
  3. `npm run -s realize -- view` on the phase's sentences, each `trip: ok`. P3: part 3's whole Definition of Done, `npm run -s realize -- view 'zahelan vozuyel halam blozulul hal.' 'zanal thebam blazozon el bubogal.' 'zanal thebam blalazun throdol el bubogal.' 'yol huvum vowurol hual.' 'yol huvum vowurol herulal hal.'`.
  4. `npm test -- src/realize`.
  5. One full `npm run verify` against the phase's baseline. P3's full verify is the final check, with nothing run after it.
- No style tail, recall check or checkpoint work: no prose under `docs/grammar/` changes (only the read-by blocks `page-readers` writes), and nothing under `say-*.md`, `english.md` or `src/english-helper/`.

### Commits

The conductor makes the commits; workers never commit.

- **P3:** `realizer-tidy-order O1: a hooked occasion with its landmark`; `realizer-tidy-order H1: a phase word before the verb beside a restrictor`; `realizer-tidy-order P3: lower the ratchets`; the consolidation.
- Expected: about 4 more, each ending with the co-author line.

## Open decisions

None open in the plan. The blocking decision P1 stopped on (the `lexReading:standInNamed` key) was settled by the user and carried out in P2.
