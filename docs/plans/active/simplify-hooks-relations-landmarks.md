# Simplify hooks and relations, landmarks: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none.

**Story:** `simplify-hooks-relations-landmarks.md`, of the epic `simplify-hooks-relations.md#landmarks` (decisions `#od-landmark-marking` (a) and `#od-relation-grid` (b)). Done ids follow the story's `## Definition of Done` bullets: D1 locative-relations teaching, D2 count and probe before respelling, D3 every hook landmark `bl-`, D4 `hookJob` and the removals, D5 the plain-`/b/` rejection with its meta lines, D6 round-trip, D7 `verify --changed`, D8 `build`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `locative-relations.md` teaches each relation root beside the hook a learner would guess, and S10 once, citing the attachment rule on `clause.md` | C4 | open |
| D2 | counts with `find.mjs` and the collision probes | preflight, C1 | counted; probes re-run after C1 |
| D3 | every hook and `wewem` / `wewel` landmark spelled `bl-` (grammar pages, cheat sheets, meta examples, `src/` literals and tests, `src/english-helper/*.tsv`) | C2 (examples), C3 (realizer and helper emitters), C4 (prose) | open |
| D4 | `hookJob` asks only right side / left side; `endsInLandmark` and the recipient branch of `genitiveHost` gone | C3 | open |
| D5 | plain-`/b/` landmark rejected; `design-decisions.md` (D-22 exception, *Hooked joins* bullets), `unassigned-reserved.md` | C3 (row), C5 (meta) | open |
| D6 | `npm run round-trip` no new failure | C3, C6 | open |
| D7 | `npm run verify -- --changed` | every cluster | open |
| D8 | `npm run build` clean | C6 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Order: the parser first accepts both spellings (C1), the examples are respelled while both parse (C2), then the engine rejects plain `/b/` and drops the old test (C3), then teaching (C4) and meta (C5), then the closing checks (C6).

- **C1, parser accepts `bl-` landmarks** (D2's probes): `src/parse/enforce-word.ts` (`enforceLocks`, ~120-185: let a `bl-` word follow a hook that hosts it, and `wewem` / `wewel`), `src/parse/mark-context.ts` (`hostedType` ~476-500, only if a hosted list after a hook needs it), `src/grammar/hooks/core.ts` (~192, the reject witness `zazozon vowurol al blohahal.` becomes an accept), `src/grammar/clause/core.ts` (~180-260, `word.bl`, `reserved.blAfterRole`: the `wewem` / `wewel` exception), `src/find/term-keys.ts` and `src/find/query.ts` (a `job` key: the hook's job, so C2 can pick landmarks), their tests. Size ~32k.
- **C2, respell** (D3, fenced with its own commit): `node scripts/find.mjs --seq 'family=hook,job=extraNoun|genitive' role=b --map role=b:bl --write` over the grammar pages, `docs/meta` examples and `src` (`--tests`), and `--seq 'raw=wewe[ml]' role=b`; a landmark after an adjective (`hook g… b…`) and a hook + `/b/` list checked by hand. `design-decisions.md` and `unassigned-reserved.md` examples find never rewrites go to C5.
- **C3, engine rejects plain `/b/`** (D4, D5 row, D6): `src/parse/hook-jobs.ts` (`hookJob` 159-184, `endsInLandmark` 79-96, `genitiveHost` 98-116), `src/parse/enforce-structure.ts` (~432), a new rejection row (hooks or relations rows), `src/grammar/relations/core.ts` (`genitiveHost` row ~255-300), `src/parse/invalid-forms.test.ts`, `src/parse/enforce-rows.test.ts`, the realizer's landmark writers (`src/realize/details-place.ts` and the others `grep landmark src/realize` lists), the English helper's emitters (`src/english-helper/`), plus the grammar sentences the changed rows cite (`hooks.md#landmark-test` ~472-480, `clause.md#extra-nouns` ~538, ~574).
- **C4, teaching** (D1, D3 prose): `docs/grammar/intermediate/locative-relations.md` (~147, ~190, the relation grid and S10), `docs/grammar/beginner/hooks.md` (what C3 leaves), `extra-noun-hooks.md`, `relations.md` (~82, ~169-257 `wewem` / `wewel` model), `intermediate/longer-chains.md` ~126, `beginner/fill-ask-jobs.md` ~144, `intermediate/of-relations.md` ~134, `advanced/hooked-joins.md` ~206, `intermediate/discourse-hooks.md` (the front-of-sentence test), then a `style-editor` pass on the touched prose.
- **C5, meta** (D5): `docs/meta/design-decisions.md` (D-22 exception, *Hooked joins* bullets, its hook-landmark examples), `docs/meta/unassigned-reserved.md` (the plain-`/b/` line, its examples).
- **C6, closing**: `npm run round-trip`, `npm run build`, full `verify`.

## Open files

None.

## Facts

- Counts at preflight (`find.mjs --seq family=hook role=b`): 392 grammar examples in 52 files (55 with `bar` / `barl` / `bal` / `bam`, 16 after a `/y/` word, 15 with a `/b/` on both sides of the hook), 286 in `src` string literals over 55 files, 19 in `src/english-helper/*.tsv`, `src/round-trip`, `src/spec`, `src/grammar/agent-rulings.tsv`; 7 `wewem` / `wewel` models, all in `relations.md`. No `data/` file has one. Hook + `bl-` has 0 examples.
- Today a `bl-` word after a hook or `/w/` parses structurally (the token stays `B`) and only `enforceLocks` (`enforce-word.ts`) rejects it, with `blNoHost`. `hostedType` (`mark-context.ts`) types a `bl-` word `HostedB*` only after `/ɡ/` `/h/` `/th/` and hooked joins.
- `find.mjs --map role=b:bl` rewrites the `/b/` prefix (`posPrefix` in `src/find/rewrite.ts` writes `bl` for a `bl` word); there is no hook-job key yet.

## Decisions settled

- **Collisions are clean** (autonomous, following the user's decision `#od-landmark-marking` (a)). Probed with today's parser: `el blar`, `ul blarl`, `yel el blar`, `yohumal ol blazozon` and `al blohahal` each fail only on `blNoHost`, so no reading collides. `blar` after a host is already the join blank (`hewem blar` *like what?*, `thovam blar` *what for?*), so `el blar` is *somewhere* / *where?* as `el bar` is; `blarl` after a host is already the clause partner (`thahum blarl`), so `ul blarl` reads *from when that clause held* as `ul barl` does. C1 re-probes their glosses once the parser takes them.
- **Plain `/b/` after a hook** (autonomous, following the epic's design for `#landmarks`): at the front of a sentence the hook is glue and the `/b/` the recipient; between two same-role `/b/` phrases the hook is the between-pair (*including* for `al`, as today); otherwise it is rejected. `om` + `bl-` after any noun, recipient included, is *whose*.
- **Order** (autonomous, code shape): accept both spellings, respell, then reject plain `/b/`, so `find.mjs --write` reparses every rewrite.
