# Handoff: simplify-reference-restate

**Status:** IN PROGRESS, 2026-12-11, phase 1 preflight. Decided by agent: none.

Story `simplify-reference-restate.md`, design `simplify-reference.md#restate`. No reading change: prose and row notes only.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | ending tables as glosses of the ending traits; pointer-vowel cues in join-series labels | C1 (pronouns), C3 (tag-pronouns), C4 (topic, sentence-linkers, resume-sense), C5 (stand-in-vowels `-rl` / `-rm`) | open |
| D2 | `-x` taught once on plurality#associative; collectives#where-x-sits the one host table; irreducible cases labelled | C2 (plurality, collectives), C1 (pronouns host row, share), C3 (tag host row), C4 (topic#topic-groups host row) | open |
| D3 | participant-slot rule stated once (pronouns#role-pointers) | C1, cited from C3 and C5 | open |
| D4 | "stand-in goes last" stated once from direction on dependents#dependent-clauses, backward contrast on stand-in-vowels#stand-in-back | C5 | open |
| D5 | linker `-r` taught as an ordinary resume | C4 | open |
| D6 | tag-pronouns notes `zalen` behaves as a tag recall | C3 | open |
| D7 | every `#restate` candidate on its page; no page or row note restates a rule it cites | all | open |
| D8 | parser accept / reject unchanged | all (no parser code is edited) | open |
| D9 | `npm run -s lint:forward-links` clean | C6 | open |
| D10 | `npm run verify -- --changed` passes | C6 | open |
| D11 | `npm run build` clean | C6 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (owner): `docs/grammar/beginner/pronouns.md` (resume-r 43-155, role-pointers 156-284, `o` / `a` / `u` 285-419, a-new-one 420-495, share 496-545), `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/resume.ts`. D1, D2 (host row, share), D3.
2. **C2** (leaf): `docs/grammar/beginner/plurality.md` (31-239), `docs/grammar/intermediate/collectives.md` (47-436), `src/grammar/plurality.ts`. D2.
3. **C3** (leaf): `docs/grammar/intermediate/tag-pronouns.md` (35-323), `src/grammar/pronouns/tags.ts`. D1, D2 host row, D3 cite, D6.
4. **C4** (leaf): `docs/grammar/intermediate/topic.md` (35-343), `src/grammar/topic.ts`, `docs/grammar/intermediate/sentence-linkers.md` (171-351), `src/grammar/dependents/linkers.ts`, `docs/grammar/intermediate/resume-sense.md` (141-157). D1, D2 host row, D5.
5. **C5** (leaf): `docs/grammar/beginner/dependents.md` (63-370, not the `bagayul` line), `docs/grammar/intermediate/stand-in-vowels.md` (27-390), `docs/grammar/intermediate/more-hinges.md` (36-108), `docs/grammar/advanced/stand-in-roles.md` (160-197), `docs/grammar/advanced/nested-dependents.md` (28-67), `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/dependents/hinges.ts`. D1 (stand-in), D3 cite, D4.
6. **C6** (owner): post-merge generators (`grammar-rows --render --write` and the rest), round-trip, style tail (`style-editor` over `npm run changed-sections`), `lint:forward-links`, `npm run build`, full `verify`. D7, D8, D9, D10, D11.

## Open files

None yet.

## Facts

- **Ending traits** are stated at [knowing#ending-traits](../../grammar/beginner/knowing.md#ending-traits): pinned `-l` (fixed, exact; on a pointer a new one), open `-m` (loose, the middle, maybe more), displaced `-r` (on a word that refers: the content is not in this word, said earlier or left unsaid; on a stance or act word: the passing end), designated `-n` (one fixed individual taken as one unit). Its last paragraph but one says a few later words read an ending against its trait and their page gives the reading. The named exception list (`zwuzem`, `zodozerm`, `xan`, …) is on the consonants cheat sheet, which stage pages never link.
- **Reading order** (beginner): word-endings, clause, …, dependents, root-tails, pronouns, plurality, predication, knowing, left-bound-adjectives, joins, …. So pronouns and plurality sit before knowing#ending-traits and joins#join-series; dependents sits before pronouns. word-reach (with #earlier-covers-later, the order trait) closes Intermediate. Check any new link with `npm run -s lint:forward-links -- --from PAGE#ID --to PAGE#ID`.
- **Join series** ([joins#join-series](../../grammar/beginner/joins.md#join-series)): `a` add, `o` rank, `e` pick one, `u` undo. Its bridge for pointer vowels: `a` *add another* (the other one), `o` *own* (this sentence), `e` *pick the one* (the latest), `u` *not said* (unsaid). Tag vowels stay "only a label".
- **Row notes** render into each page's generated `grammar-rows` block; a leaf edits the note in `src/grammar/…` and never runs `--write`; the owner runs the generators after the merge.

## Decisions settled

1. **Glosses before the principle** (autonomous, writing): pronouns and plurality sit before knowing#ending-traits and joins#join-series, so they state the gloss in the traits' and the series' words (displaced, new one, pick the one, …) with no link; pages after knowing link [ending traits](/knowing#ending-traits).
2. **Citing the exception list** (autonomous, writing): stage pages never link cheat sheets, so a named exception (`zwuzem`, sense-pinned `-rm`, `xan`) says in a clause that its ending reads against its trait, linking knowing#ending-traits where the page sits after it, and does not argue why the trait fails.
3. **Slot rule on pronouns** (autonomous, writing): pronouns#role-pointers states the rule for pointers as *a pointer points at a participant, and only `/z/`, `/d/`, `/b/` hold one*, since tags and stand-ins are not taught yet there; tag-pronouns and stand-in-vowels cite it as the same reason. The rejection rows stay.
4. **Apiece rule** (autonomous, scope): the counted-object apiece sentence on collectives#verbs-v is left as it stands; `simplify-reference-forms` rewrites it per decision 7.
