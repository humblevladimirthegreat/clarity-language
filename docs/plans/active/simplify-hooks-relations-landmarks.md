# Simplify hooks and relations, landmarks: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 2 done (C2). *Decided by agent:* a hook's landmark list keeps `bl-` on its first member only for now (C3 settles); a hooked join as a hook's landmark takes `bl-` (C3).

**Story:** `simplify-hooks-relations-landmarks.md`, of the epic `simplify-hooks-relations.md#landmarks` (decisions `#od-landmark-marking` (a) and `#od-relation-grid` (b)). Done ids follow the story's `## Definition of Done` bullets: D1 locative-relations teaching, D2 count and probe before respelling, D3 every hook landmark `bl-`, D4 `hookJob` and the removals, D5 the plain-`/b/` rejection with its meta lines, D6 round-trip, D7 `verify --changed`, D8 `build`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `locative-relations.md` teaches each relation root beside the hook a learner would guess, and S10 once, citing the attachment rule on `clause.md` | C4 | open |
| D2 | counts with `find.mjs` and the collision probes, before any respelling | preflight, C1 | held |
| D3 | every hook and `wewem` / `wewel` landmark spelled `bl-` | C2 (examples, inline forms, tests, realizer), C3 (the hooked-join landmark, helper emitters), C4 (prose) | open |
| D4 | `hookJob` asks only right side / left side; `endsInLandmark` and the recipient branch of `genitiveHost` gone | C3 | open |
| D5 | plain-`/b/` landmark rejected; `design-decisions.md` (D-22 exception, *Hooked joins* bullets), `unassigned-reserved.md` | C3 (row), C5 (meta) | open |
| D6 | `npm run round-trip` no new failure | C3, C6 | open (holds after C2) |
| D7 | `npm run verify -- --changed` | every cluster | open (green after C2) |
| D8 | `npm run build` clean | C6 | open |

## Done items that hold

- D2: phase 1 preflight counts and collision probes (*Facts*).

## Closed files

- `src/find/term-keys.ts`, `src/find/query.ts`, `src/find/cli-args.ts`, `src/find/edits.ts`, `src/find/rewrite.ts` (the find tests and fixtures are C3's)
- `src/parse/scope.ts`, `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/reply.ts`
- `src/realize/terms.ts`, `src/realize/terms-list.ts`
- every test file and grammar page C2 respelled, except those named under *Open files* and *Clusters left*

## Clusters left

- **C3, engine rejects plain `/b/`** (D3, D4, D5 row, D6): `src/parse/hook-jobs.ts` (`hookJob` 159-184, `endsInLandmark` 79-96, `genitiveHost` 98-116), `src/parse/enforce-structure.ts` (~432), a new rejection row and id for the plain-`/b/` landmark (`src/grammar/hooks/core.ts`; `ids.generated.ts` from its tool), `src/grammar/hooks/core.ts` (`token.hookHosting` ~44-55 partner slot `bl: true`; extra-noun row ~160-200), `src/grammar/relations/core.ts` (`sentence.likenessWPair.B` ~94-112, pair row ~40-75: model `bl: true`, plain model rejected; `genitiveHost` row ~255-300), `src/grammar/clause/core.ts` (~130-160 `extra` / `receiver` rows with `notBl`; ~186; `reserved.blAfterRole` ~236-245 names the `wewem` / `wewel` exception), `src/grammar/clause/modifiers.ts` ~324 (*A landmark is never a `bl-` word.*), `src/grammar/hooks/joined.ts` (`hookedJoinSlot` ~440: `notBl` lets no hooked join be a hook's landmark), `src/parse/enforce-word.ts` (`enforceHookedJoinWord` ~21, `enforceLocks` ~165-190), `src/realize/details-place.ts` (`landmarkWord` ~16: drop the hooked-join guard), `docs/grammar/advanced/hooked-joins.md` ~206-212 (the example `zodozel vezuvel al baexar bledohel.` and its sentence, its agent summary span), `src/parse/invalid-forms.test.ts`, `src/parse/enforce-rows.test.ts`, the English helper (`src/english-helper/` emitters; `cases.tsv:75` *where?* is `el bar`), `src/find/fixtures/` and the find tests that use `ul bezahol` (`edits.test.ts` `GAP`, `edit-pass.test.ts`, `rewrite.test.ts`, `query.test.ts`: they fail once plain `/b/` is rejected; respell fixture and test together), plus the grammar sentences the changed rows cite (`hooks.md#landmark-test` ~472-480, `hooks.md#discourse-hooks`, `clause.md#extra-nouns` ~538, ~574).
- **C4, teaching** (D1, D3 prose): `docs/grammar/intermediate/locative-relations.md` (~147, ~190, the grid and S10), `beginner/hooks.md` (what C3 leaves), `extra-noun-hooks.md`, `relations.md` (#likeness ~170-180 and #exactly-like: the *plain `/b/` word (no `l`)* sentences and the cites in `src/grammar/relations/core.ts` that quote them), `intermediate/longer-chains.md` ~126, `beginner/fill-ask-jobs.md` ~144 (*A hook takes a plain `/b/` noun, so its blank is `bar`*), `intermediate/of-relations.md` ~134, `intermediate/discourse-hooks.md` (front-of-sentence test), `say-people-places.md` ~101-107 (stacked possessive `om blodozel bazozon baol`: its summary says *each later `/b/`*; follow C3's list decision), `english.md` ~292 summary (*Hook + /b/*), then a `style-editor` pass on the touched prose. Grep prose for *`/b/`* near *hook* / *landmark*.
- **C5, meta** (D5): `docs/meta/design-decisions.md` (D-22 exception, *Hooked joins* bullets, hook-landmark examples ~45, ~77 that find skips), `docs/meta/unassigned-reserved.md` (the plain-`/b/` line and examples; its row blocks from `npm run unassigned-rows -- --write`).
- **C6, closing** (D6, D7, D8): `npm run round-trip`, `npm run verify -- --changed`, `npm run build`, full `verify`.

## Open files

- `src/realize/details-place.ts`: `landmarkWord` keeps a hooked-join landmark plain (`/^\[?b-[^ |\]]*-x-/`); remove the guard in C3.
- `src/grammar/hooks/core.ts`, `src/grammar/relations/core.ts`: C3's row edits remain (cites already respelled).
- `src/parse/enforce-word.ts`: C3's edits.
- `docs/grammar/advanced/hooked-joins.md`: the one example ~208 and its prose.

## Facts

- C2 respelled 420 grammar examples, 132 in `docs/meta`, 314 in `src` (cites, witnesses, tests), the 7 `wewem` / `wewel` models, and 208 inline backtick spans (prose, agent summaries, row cites). Left plain: the between-pairs (`hooks.md:472`, `:474`, `ranges.md:184`), `hooked-joins.md:208`, `design-decisions.md`, `unassigned-reserved.md`, and the find tests and fixtures.
- `find.mjs` has no `--map role`; respell a landmark with `--seq 'family=hook,job!=clause|span|resume|discourse|zone|stray' role=b --replace 'bl{stem}' --write`. `{stem}` is the word after its PoS prefix; on the hook word it is a review and that word is skipped, the landmark still written. The `job` key sits on the hook word only.
- Inline spans: `tmp/scratch/c2-inline.mjs FILES` rewrites hook + plain `/b/` in backtick spans (skips a hook after a plain `/b/`, the between-pair); `tmp/scratch/c2-gloss.mjs FILES` rewrites `[<hook label> | b-` to `bl-` in gloss strings (labels from `EXTRA_NOUN` in `src/realize/details.ts`). Check each diff: the gloss one also hit a between-pair once.
- A hook's list landmark parses with `bl-` on its first member only (`al blodozel bogozel bal` → `[in | [bl-dog | b-cat | b-and]]`); `al blodozel blogozel bal` fails on `blNoHost`. Hooked joins and other `bl-` hosts write each member `bl-` (`landmarkOf`, `src/realize/terms.ts`). C3 decides; the realizer replaces only the first `b-` now.
- `newMemberHead(coord, blanks?, landmark = false)` (`src/parse/scope.ts`): a `bl-` head counts as a new member only with `landmark`; `clauseFrames` passes it for an np right after a hook unit (`hookLandmarks`), and `memberFrame(coord, term, here, landmark = false)` / `framedMember` in `read-context.ts` pass it for a hook's hosted phrase.
- `reply.ts` `PLACE_GROUP` matches `[<hook> | bl-wh]`; `placeLeaf` writes `bl-`.
- Row blocks: `npm run grammar-rows -- --render --write`; `scripts/lib/meta-docs-sizes.json` `## Leak index` record raised to 1569 for the respell.
- After C1 both spellings parse (phase 1 glosses: `zazozon vowurol al blohahal em bluwen.` → `[in | [bl-house | [near | bl-speaker]]]`, `ul bl_9 oel bl_17` → `[from | bl-_9 | toward | bl-_17]`, `zodozel om blazozon vezuvel.` → `[z-dog | [used-by | bl-Azozon]]`). `zazozon vezuyol balazun al blohahal.` still reads *including* (C3's `hookJob` makes it a landmark pair on the recipient).
- Row slots take `bl: true` / `notBl: true` (`src/grammar/types.ts` ~187; `src/parse/slot-match.ts`).

## Decisions settled


- **Collisions are clean** (autonomous, following the user's decision `#od-landmark-marking` (a)). With today's parser `el blar`, `ul blarl`, `yel el blar`, `yohumal ol blazozon` and `al blohahal` failed only on `blNoHost`, so no reading collides. `blar` after a host is already the join blank (`hewem blar` *like what?*, `thovam blar` *what for?*), so `el blar` is *somewhere* / *where?* as `el bar` is; `blarl` after a host is already the clause partner (`thahum blarl`), so `ul blarl` reads *from when that clause held* as `ul barl` does. Confirmed by the glosses after C1 (*Facts*).
- **Plain `/b/` after a hook** (autonomous, following the epic's design for `#landmarks`): at the front of a sentence the hook is glue and the `/b/` the recipient; between two same-role `/b/` phrases the hook is the between-pair (*including* for `al`, as today); otherwise it is rejected. `om` + `bl-` after any noun, recipient included, is *whose*.
- **A named-phrase hook's landmark takes `bl-` too** (autonomous, following the epic: *every hook landmark*): `zazozon vozuyel aon bledudal.` (`proper-names.md` ~277, ~478).
- **A hooked join as a hook's landmark takes `bl-`** (autonomous, following `#od-landmark-marking` (a), *every hook landmark*): `zodozel vezuvel al blaexar bledohel.`; C3 lets `hookedJoinSlot` take a `bl-` hooked join right after a hook.
- **Order** (autonomous, code shape): accept both spellings (C1), respell (C2), then reject plain `/b/` (C3), so `find.mjs --write` reparses every rewrite.
