# Simplify hooks and relations, landmarks: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 done (preflight, C1). *Decided by agent:* none.

**Story:** `simplify-hooks-relations-landmarks.md`, of the epic `simplify-hooks-relations.md#landmarks` (decisions `#od-landmark-marking` (a) and `#od-relation-grid` (b)). Done ids follow the story's `## Definition of Done` bullets: D1 locative-relations teaching, D2 count and probe before respelling, D3 every hook landmark `bl-`, D4 `hookJob` and the removals, D5 the plain-`/b/` rejection with its meta lines, D6 round-trip, D7 `verify --changed`, D8 `build`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `locative-relations.md` teaches each relation root beside the hook a learner would guess, and S10 once, citing the attachment rule on `clause.md` | C4 | open |
| D2 | counts with `find.mjs` and the collision probes, before any respelling | preflight, C1 | held |
| D3 | every hook and `wewem` / `wewel` landmark spelled `bl-` (grammar pages, cheat sheets, meta examples, `src/` literals and tests, `src/english-helper/*.tsv`) | C2 (examples), C3 (realizer and helper emitters), C4 (prose) | open |
| D4 | `hookJob` asks only right side / left side; `endsInLandmark` and the recipient branch of `genitiveHost` gone | C3 | open |
| D5 | plain-`/b/` landmark rejected; `design-decisions.md` (D-22 exception, *Hooked joins* bullets), `unassigned-reserved.md` | C3 (row), C5 (meta) | open |
| D6 | `npm run round-trip` no new failure | C3, C6 | open |
| D7 | `npm run verify -- --changed` | every cluster | open (green at the end of phase 1) |
| D8 | `npm run build` clean | C6 | open |

## Done items that hold

- D2: phase 1 preflight counted the examples and probed each collision with today's parser; after C1 the four `bl-` spellings parse with the expected glosses (*Facts*).

## Closed files

- `src/find/term-keys.ts`
- `src/find/query.ts`
- `src/find/cli-args.ts`
- `src/find/query.test.ts`

## Clusters left

Order: the examples are respelled while both spellings parse (C2), then the engine rejects plain `/b/` and drops the old test (C3), then teaching (C4) and meta (C5), then the closing checks (C6).

- **C2, respell** (D3; the tool's output in its own commit, hand fixes after). Landmark query: `--seq 'family=hook,job!=clause|span|resume|discourse|zone|stray' role=b` (389 grammar examples; the 3 it leaves out are between-pairs and a range: `hooks.md:472`, `hooks.md:474`, `ranges.md:184`, which stay plain). Run it with `--map role=b:bl --write` over the grammar pages (default paths), then `docs/meta` (find skips `design-decisions.md` and `unassigned-reserved.md`: those go to C5), then `src --tests` and `src/english-helper/cases.tsv src/english-helper/wild.tsv`; dry-run first and send output to a file under `tmp/scratch/`. Then `--seq 'raw=wewe[ml]' role=b --map role=b:bl --write` (7 examples, all in `relations.md`). Hand fixes after: the tool's *check the free gloss* list; expected gloss strings in tests (`[in | b-house]` becomes `[in | bl-house]`), mostly `src/parse/morph-gloss.test.ts`, `src/round-trip/round-trip.test.ts`, `src/interpret/read.test.ts`; prose that spells a landmark in backticks outside an example (`al bohahal`, `el bar`, `ul barl` in tables and sentences; grep after the write). A hook + `/b/` list landmark (`al blodozel blogozel bal`) fails today with `blNoHost` on its second item; if an example needs one, extend `hostedType` (`src/parse/mark-context.ts` ~476-500) and `enforceLocks` (`src/parse/enforce-word.ts`).
- **C3, engine rejects plain `/b/`** (D4, D5 row, D6): `src/parse/hook-jobs.ts` (`hookJob` 159-184, `endsInLandmark` 79-96, `genitiveHost` 98-116), `src/parse/enforce-structure.ts` (~432), a new rejection row and id for the plain-`/b/` landmark (in `src/grammar/hooks/core.ts`; `ids.generated.ts` from its tool), `src/grammar/hooks/core.ts` (`token.hookHosting` ~44-55: partner slot `bl: true`, its cites; the extra-noun row ~160-200: accepts respelled, cites), `src/grammar/relations/core.ts` (`sentence.likenessWPair.B` ~94-112 and the pair row ~40-75: model slot `bl: true`, the plain model rejected; `genitiveHost` row ~255-300), `src/grammar/clause/core.ts` (~130-160 `extra` / `receiver` placement rows with `notBl`; ~186 comment; `reserved.blAfterRole` advice and cites ~236-245 name the `wewem` / `wewel` exception), `src/grammar/clause/modifiers.ts` ~324 (the quote *A landmark is never a `bl-` word.*), `src/parse/invalid-forms.test.ts`, `src/parse/enforce-rows.test.ts`, the realizer's landmark writers (`src/realize/details-place.ts`, then what `grep -ln landmark src/realize` lists), the English helper's emitters (`src/english-helper/`), plus the grammar sentences the changed rows cite (`hooks.md#landmark-test` ~472-480, `hooks.md#discourse-hooks` *A hook at the front is glue only when the next word is not a `/b/` word.*, `clause.md#extra-nouns` ~538, ~574).
- **C4, teaching** (D1, D3 prose): `docs/grammar/intermediate/locative-relations.md` (~147, ~190, the relation grid and S10), `docs/grammar/beginner/hooks.md` (what C3 leaves), `extra-noun-hooks.md`, `relations.md` (#likeness ~170-180: *then the model as a plain `/b/` word … This `/b/` word has no `l`. It's the model all the same …*; #exactly-like: the summary's *plain `/b/` word (no `l`)* and the sentence *The model after `wewel` is `badozal`, a plain `/b/` word with no `l` …*; the row cites in `src/grammar/relations/core.ts` quote these, so edit them together, in C3 if C3 changes those rows), `intermediate/longer-chains.md` ~126, `beginner/fill-ask-jobs.md` ~144 (*A hook takes a plain `/b/` noun, so its blank is `bar`*), `intermediate/of-relations.md` ~134, `advanced/hooked-joins.md` ~206, `intermediate/discourse-hooks.md` (the front-of-sentence test), then a `style-editor` pass on the touched prose.
- **C5, meta** (D5): `docs/meta/design-decisions.md` (D-22 exception, *Hooked joins* bullets, its hook-landmark examples), `docs/meta/unassigned-reserved.md` (the plain-`/b/` line, its examples).
- **C6, closing** (D6, D7, D8): `npm run round-trip`, `npm run verify -- --changed`, `npm run build`, full `verify`.

## Open files

- `src/parse/enforce-word.ts`: `enforceLocks` lets a `bl-` word follow a hook or the likeness `/w/` word (`hostsLandmark`, after the `hookedJoinClause` check). Remaining edit only if C2 finds a hook + `/b/` list landmark (C2's last sentence).
- `src/grammar/hooks/core.ts`: C1 dropped the extra-noun row's reject witness `zazozon vowurol al blohahal.` (~192); C3's edits remain.
- `src/grammar/relations/core.ts`: C1 dropped `notBl` from both likeness model slots (~55, ~101) and made `sentence.likenessWPair.B` accept the `bl-` models (both spellings parse now); C3's edits remain.
- `docs/grammar/beginner/relations.md`: only its row block regenerated; C2's respell and C4's prose remain.

## Facts

- Counts at preflight (`find.mjs --seq family=hook role=b`): 392 grammar examples in 52 files (389 landmarks by job), 286 in `src` string literals over 55 files, 19 in `src/english-helper/*.tsv`, `src/round-trip`, `src/spec`, `src/grammar/agent-rulings.tsv`; 7 `wewem` / `wewel` models, all in `relations.md`. No `data/` file has one. 20 examples have a join after the landmark (`al bohahal bul`, `om bazozor zal`): check them after the write.
- `find.mjs` has a `job` key (C1): the job of the in-clause hook unit a word sits in (`extraNoun`, `genitive`, `clause`, `span`, `resume`, `discourse`, `zone`, `stray`), `""` outside a hook unit; a hook inside a noun phrase or a list item has `""`, so the landmark query negates the non-landmark jobs.
- `find.mjs --map role=b:bl` rewrites the `/b/` prefix (`posPrefix` in `src/find/rewrite.ts`), numbers too (`b_9` → `bl_9`); `--write` reglosses Markdown.
- After C1 both spellings parse. Glosses: `zodozel vezuvel el blar.` → `[at | bl-something]`; `zazozon vowurol ul blarl zalazun vezuvel.` → `[from | bl-that-clause] | z-Alazun | v-sleep`; `yel el blar zahelan vowurol.` → `[at | bl-wh]`; `yohumal ol blazozon.` → `[for | bl-Azozon]`; `zazozon vowurol al blohahal em bluwen.` → `[in | [bl-house | [near | bl-speaker]]]`; `zazozon vowurol ul bl_9 oel bl_17.` → `[from | bl-_9 | toward | bl-_17]`; `zodozel om blazozon vezuvel.` → `[z-dog | [used-by | bl-Azozon]]`. Today `zazozon vezuyol balazun al blohahal.` still reads `including` (C3's `hookJob` makes it a landmark pair on the recipient).
- Row slots take `bl: true` / `notBl: true` (`src/grammar/types.ts` ~187; matched in `src/parse/slot-match.ts`).
- Row blocks on grammar pages are generated: `npm run grammar-rows -- --render --write`, committed alone.

## Decisions settled

- **Collisions are clean** (autonomous, following the user's decision `#od-landmark-marking` (a)). With today's parser `el blar`, `ul blarl`, `yel el blar`, `yohumal ol blazozon` and `al blohahal` failed only on `blNoHost`, so no reading collides. `blar` after a host is already the join blank (`hewem blar` *like what?*, `thovam blar` *what for?*), so `el blar` is *somewhere* / *where?* as `el bar` is; `blarl` after a host is already the clause partner (`thahum blarl`), so `ul blarl` reads *from when that clause held* as `ul barl` does. Confirmed by the glosses after C1 (*Facts*).
- **Plain `/b/` after a hook** (autonomous, following the epic's design for `#landmarks`): at the front of a sentence the hook is glue and the `/b/` the recipient; between two same-role `/b/` phrases the hook is the between-pair (*including* for `al`, as today); otherwise it is rejected. `om` + `bl-` after any noun, recipient included, is *whose*.
- **A named-phrase hook's landmark takes `bl-` too** (autonomous, following the epic: *every hook landmark*): `zazozon vozuyel aon bledudal.` (`proper-names.md` ~277, ~478).
- **Order** (autonomous, code shape): accept both spellings (C1), respell (C2), then reject plain `/b/` (C3), so `find.mjs --write` reparses every rewrite.
