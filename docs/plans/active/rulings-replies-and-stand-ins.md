# Handoff: rulings-replies-and-stand-ins

**Status:** IN PROGRESS, 2026-12-31, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (every idea built or dropped): C1 to C4; `## Dropped` of the story holds the two lines phase 1 dropped.
- D2 (each sentence of the probe table is a test): C1 and C2 the parser's lines, C3 and C4 the solver's.
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): C1 to C4, each its own claims.
- D4 (own commit and ledger line): C2 (decision 2, and `glohevem` before `blarm`), C4 (decisions 4, 5 and 6).
- D5 (`npm run engine-diff -- --diff`): C4, at its end.
- D6 (`npm run sweep -- --diff`): C4, at its end.
- D7 (`npm run round-trip -- --check`): C4, at its end.
- D8 (`npm run build`): C4, by the full `verify`.
- D9 (`npm test`): C4, by the full `verify`.
- D10 (`npm run verify -- --changed`): C4, by the full `verify`.

Clusters:

- C1 (D1, D2, D3: the parser's lines of decision 1): landable. An `/h/` or `/th/` word right before `darl`; `hezem` with a code or a rank; `welazem` after a compound or a restrictor; a time offer before a linker or a topic word, and the message for a second linker; `gohevem` after `blarm`; `gamahum` between `varn` and its stand-in subject.
- C2 (D1, D2, D3, D4: decisions 2 and 3, and `glohevem` before `blarm`): landable. The refusal of `varn barl`, the page's `glohevem` sentence with D-89, and the sentence on an offer that opens a sentence.
- C3 (D1, D2, D3: *no, luckily* to a question with `zul` or `dul`): landable.
- C4 (D1, D2, D4 to D10: decisions 4, 5 and 6, a carried *should*): landable. Then the checks of the whole branch.

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

In this order:

1. C1 (D1, D2, D3). Files: `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/enforce-retired.ts`, `src/parse/mark-context.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/fill-ask.ts`, `src/parse/invalid-forms.test.ts`, `docs/meta/unassigned-reserved.md`.
2. C2 (D1, D2, D3, D4). Files: `src/parse/enforce-structure.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/advanced/stand-in-roles.md`, `docs/grammar/intermediate/conversation-length.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `docs/backlog/agent-decisions.tsv`.
3. C3 (D1, D2, D3). Files: `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/grammar/fill-ask.ts`.
4. C4 (D1, D2, D4, D5, D6, D7, D8, D9, D10). Files: `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/grammar/sakes/core.ts`, `src/grammar/fill-ask.ts`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/ought-for-a-sake.md`, `docs/backlog/agent-decisions.tsv`.

## Open files

- none

## Facts

- Every line of the story's probe table gives today what its *Today* column says.

## Decisions settled

- The story's decisions 1 to 6 as its `## Decisions settled` picks them. The user released the story from the runner UI on 2026-12-30, after the audit had moved it to review for decisions 4 and 6, so its picks stand.
- Decision 4 (a *should* carries into a short reply to a question that asks about it): blocking (Language goals, `purpose.md#sakes-gratitude-and-oughts`), accepted at high confidence. `ought-for-a-sake.md` says that in a question the *should* is what you ask about, by the user's ruling of 2026-12-27, and a reply that loses it answers another question. Flagged in the ledger.
- Decision 6 (whose sake a carried *should* serves: the asker's): blocking by the same test, now high and accepted. `fill-ask-jobs.md#short-replies` states the rule: *Person pointers … keep the people they pointed to*. Under (b), `vul.` to *Should I walk, for my health?* would speak of the replier's health. Flagged in the ledger.
- `glohevem` before `blarm` (a line of decision 1): it goes against D-89 as written, so blocking (Contradiction), high and accepted. No `bl-` noun takes a `gl-` word before it, so the parser can't take it, and the learner has `blarm gohevem`. D-89 changes with the page. Flagged in the ledger.
- Decisions 2 and 5 are review later, each with its own commit and ledger line.
