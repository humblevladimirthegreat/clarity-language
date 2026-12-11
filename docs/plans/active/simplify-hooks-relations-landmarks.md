# Simplify hooks and relations, landmarks: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 3 done (C3). *Decided by agent:* a hook's landmark list writes every member `bl-`; a hooked join as a hook's landmark takes `bl-`; a hook + plain `/b/` at the front or after a linker is glue + recipient; the rejection is `hookPlainLandmark` (closed, D-22).

**Story:** `simplify-hooks-relations-landmarks.md`, of the epic `simplify-hooks-relations.md#landmarks` (decisions `#od-landmark-marking` (a) and `#od-relation-grid` (b)). Done ids follow the story's `## Definition of Done` bullets: D1 locative-relations teaching, D2 count and probe before respelling, D3 every hook landmark `bl-`, D4 `hookJob` and the removals, D5 the plain-`/b/` rejection with its meta lines, D6 round-trip, D7 `verify --changed`, D8 `build`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `locative-relations.md` teaches each relation root beside the hook a learner would guess, and S10 once, citing the attachment rule on `clause.md` | C4 | open |
| D2 | counts with `find.mjs` and the collision probes, before any respelling | preflight, C1 | held |
| D3 | every hook and `wewem` / `wewel` landmark spelled `bl-` | C2, C3 (examples, tests, engine), C4 (prose), C5 (meta examples) | open (examples and code hold) |
| D4 | `hookJob` asks only right side / left side; `endsInLandmark` and the recipient branch of `genitiveHost` gone | C3 | held |
| D5 | plain-`/b/` landmark rejected; `design-decisions.md` (D-22 exception, *Hooked joins* bullets), `unassigned-reserved.md` | C3 (row, held), C5 (meta) | open |
| D6 | `npm run round-trip` no new failure | C3, C6 | open (holds after C3) |
| D7 | `npm run verify -- --changed` | every cluster | open (full verify green after C3) |
| D8 | `npm run build` clean | C6 | open |

## Done items that hold

- D2: phase 1 preflight counts and collision probes.
- D4: phase 3, `src/parse/hook-jobs.ts` (`hookJob`, `isLandmark`, `hasGenitiveHost`); full `verify` green.
- D5 row half: phase 3, row `hookPlainLandmark` with its witnesses; `unassigned-reserved.md` row block regenerated.

## Closed files

- `src/find/` (code, tests and fixtures), `src/parse/scope.ts`, `src/parse/hook-jobs.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, `src/parse/gloss-inverse.ts`, `src/parse/grammar/package-rules.ts`
- `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/reply.ts`, `src/interpret/fixtures/`
- `src/realize/terms.ts`, `src/realize/terms-list.ts`, `src/realize/details-place.ts`
- `src/grammar/hooks/discourse.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/joins/structure.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/render-reserved.ts`, `src/grammar/ids.generated.ts`, `src/grammar/sets.generated.ts`
- `src/game/generate.ts`, `src/english-helper/analyze.ts`, `src/english-helper/detectors.ts`, `src/english-helper/cases.tsv`, `src/spec/fixtures/`
- every test file C2 and C3 respelled
- `docs/grammar/advanced/hooked-joins.md`, `docs/grammar/intermediate/longer-chains.md`, `docs/grammar/say-people-places.md`, `docs/grammar/beginner/spans.md`

## Clusters left

- **C4, teaching** (D1, D3 prose): rewrite each sentence that teaches the old rule, and in the same edit each row cite or noise entry that quotes it (*Facts* lists them). `docs/grammar/beginner/hooks.md` (47 *whether a `/b/` word comes right before it*; 390 front-of-sentence test; 395 `#extra-noun` summary; 455; 472-486 the `#landmark-test` paragraph, the *including* example, 480 *the landmark is a plain `/b/` word, never a `bl-` word*, 486 *Compare with*), `src/grammar/hooks/core.ts` (cites 34, 50, 51, 127, 182, 186, 188-195), `extra-noun-hooks.md` (the *A hook and its `/b/` right after a landmark* and *a `/w/` word between a recipient and the hook* sentences), `relations.md` (#likeness, #exactly-like: *plain `/b/` word*, *has no `l`*, *don't read it as a recipient*; #proxy if it teaches the old test), `social-ties.md#genitive` (*then the user as a `/b/` word*, *`om` + `/b/`*, *move `om` and `bazozon`*), `src/grammar/relations/core.ts` (cites 40, 88, 107-109, 124, 245, 269, 287, noise 304, 309), `intermediate/in-clause-hooks.md#hook-w` and `#hook-resume`, `ranges.md#ranges` with `src/grammar/hooks/in-clause.ts` (cites 49, 101, 294-295, noise 351), `intermediate/locative-relations.md` (~147, ~190, the grid and S10), `beginner/fill-ask-jobs.md` ~144 (*A hook takes a plain `/b/` noun, so its blank is `bar`*), `intermediate/of-relations.md` ~134, `intermediate/discourse-hooks.md` (front-of-sentence test), `english.md` ~292 summary (*Hook + /b/*), then a `style-editor` pass on the touched prose. Grep prose for *`/b/`* near *hook* / *landmark* / *recipient*. After editing rows: `npm run grammar-rows -- --render --write`, committed alone.
- **C5, meta** (D5, D3 meta): `docs/meta/design-decisions.md` (D-22 row: the hook and `wewem` / `wewel` exception and why plain `/b/` is only the recipient; *Hooked joins* bullets, ~160 and ~193; hook-landmark examples ~45, ~77 still plain), `docs/meta/unassigned-reserved.md` (prose line for the plain-`/b/` landmark near its generated row; any plain hook-landmark examples), `docs/meta/syntax-test-corpus.md` (194, 197, 345: `aol bleyelal bolelel bal` → `blolelel`; check others with `node scripts/parse.mjs`).
- **C6, closing** (D6, D7, D8): `npm run round-trip -- --check`, `npm run verify -- --changed`, `npm run build`, full `verify`.

## Open files

- `src/grammar/hooks/core.ts`, `src/grammar/relations/core.ts`, `src/grammar/hooks/in-clause.ts`: only the cites and noise entries named under C4, which quote prose C4 rewrites. Rows, witnesses and messages are done.

## Facts

- `hookJob` (`src/parse/hook-jobs.ts`): `isLandmark(unit)` = a `/b/` np whose item head or part join is `bl-` (a blank `blar` / `blarl` is the part's join). Right side: landmark → `extraNoun` (`om` → `genitive` when `hasGenitiveHost`, else `stray`, or the bare citation `extraNoun`), `-r` → `resume`; a same-role pair → `span` / `clause`. Left side: a clause join → `discourse`. Otherwise an in-clause hook + plain `/b/` with no plain recipient `/b/` right before it takes the new job `plainLandmark` (in `HOOK_JOBS`). `onLeft` still marks an extra-noun hook right after any `/b/`, so a hook + `bl-` after a recipient describes the recipient (`zazozon vezuyol balazun al blohahal.` → `[b-Alazun | [in | bl-house]]`); the realizer has no rule for that yet (`noRule`, no doc example).
- Rejection `hookPlainLandmark` (`src/grammar/hooks/core.ts`): placement row, slot job `plainLandmark`, status `closed`, decision `D-22`, `messageAt: hooks.md#extra-noun`, advice *Spell the landmark with `bl-` (`al blohahal`).*, message *a hook's landmark is a bl- word (al blohahal); a plain /b/ after a hook is a recipient, which needs a recipient right before the hook*. Witnesses: `zazozon vowurol al bohahal.`, `zazozon al bohahal vowurol.`, `zazozon vowurol al blohahal em buwen.`, `zodozel om blazozon vezuvel ol bohahal.` Its unassigned-reserved row sits under *Hooks — in-clause* (`render-reserved.ts` key `hooks|design-decisions.md#D-22`).
- A hook + plain `/b/` at the front of a sentence, or right after a linker, is glue + recipient (`al bohahal zazozon vowurol.` → `additionally | b-house | …`): `token.hookHosting` and the `afterLinker` `when` of `sentence.hookUnit.Hook` take `slot: { letters: ["b"], bl: true }`; `unitPartnerFound(partner, next: NextUnit)` reads `bl`.
- A hook's landmark list writes every member `bl-` (`al blodozel blogozel bal`); a plain later member is `blListItem` (`enforceLocks`). Stacked possessive: `zobol om blodozel blazozon baol`.
- A hooked join may be a hook's `bl-` landmark (`zodozel vezuvel al blaexar bledohel.` → `[in | [bl-on-x-something | bl-table]]`): `enforceWord(word, tables, afterHook)` skips `hookedJoinSlot` for a `bl-` hooked join right after a hook; its message ends *never as a hosted bl- word other than a hook's landmark*.
- `wewem` / `wewel` take a `bl-` model only: `likenessIntroduceModel` partner `slot: { bl: true }`, message *a likeness /w/ word introduces its model with a bl- word (wewem blohahal gelazem)*; `reserved.likenessIntroduceModel` advice *Put the model as a `bl-` word right after `wewem`.*
- `genitiveHost` message: *`om` + its `bl-` word follows the noun B uses*; its witnesses are `om blazozon` / `om blalazun` forms.
- Realizer: `landmark(term, writers)` (`details.ts`), `landmarkOf` (`terms.ts`), `termHook` and the SHARED hook write each list member `bl-`; `gloss-inverse.ts` indexes `bl-` hooked joins.
- `longer-chains.md#complex-chaining` now reads *The `bl-` noun after a hook is a landmark (*in* / *at* / *for* it), and the hook has no role letter, so it is not one of the verb's `/h/` units.* (noise entry in `clause/modifiers.ts`).
- Round-trip ratchet lowered (ok 2383); full `verify` 0 new after C3.
- `tmp/scratch/c3-respell.mjs [--dry] FILES` respells hook + plain `/b/` inside string literals (`.txt` / `.tsv` / `.ab`: whole lines) and `[<hook label> | b-` glosses, skipping between-pairs; it misfires on English (*or both*), so check its diff. `tmp/scratch/c2-inline.mjs` does backtick spans in Markdown.

## Decisions settled

- **Collisions are clean** (autonomous, following the user's decision `#od-landmark-marking` (a)): `el blar`, `ul blarl`, `yel el blar`, `yohumal ol blazozon`, `al blohahal` collide with no reading.
- **Plain `/b/` after a hook** (autonomous, following the epic's design for `#landmarks`): at the front of a sentence or after a linker the hook is glue and the `/b/` the recipient; between two plain `/b/` phrases the hook is the between-pair; otherwise `hookPlainLandmark`. `om` + `bl-` after any noun, recipient included, is *whose*.
- **A named-phrase hook's landmark takes `bl-`** (autonomous, the epic's *every hook landmark*).
- **A hooked join as a hook's landmark takes `bl-`** (autonomous, `#od-landmark-marking` (a)).
- **A hook's landmark list writes every member `bl-`** (autonomous, phase 3): the hosted-list rule of `clause.md#extra-nouns` already says every `/b/` item of a hosted list takes `bl-`, and plain `/b/` is only the recipient; first-member-only would leave plain landmarks.
- **The rejection's decision is D-22** (autonomous, phase 3): C5 writes the hook and likeness exception into D-22, which the epic names.
- **Order** (autonomous, code shape): accept both spellings (C1), respell (C2), then reject plain `/b/` (C3).
