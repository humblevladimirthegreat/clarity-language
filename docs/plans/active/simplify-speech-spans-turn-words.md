# simplify-speech-spans-turn-words

**Status:** IN PROGRESS, 2026-12-11, phase 1 preflight. *Decided by agent:* none.

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | Turn-edge template (`simplify-speech-spans.md#turn-edge`) on its page | C1 (cites), C2 (template) | open |
| D2 | Stacked act words as one rule and table | C1 | open |
| D3 | Intensity table's restating half, polar row stating today's D-31 ban | C1 | open |
| D4 | `/y/` endings split cites epic A | C2, C3 | open |
| D5 | Reply-opening `yul` is one reading | C4 | open |
| D6 | `?`-on-stack line gone (`simplify-page-fixes` is in `docs/backlog/done/`) | C1 | open |
| D7 | Code anchors, `scripts/lib/test-doc-reads.json`, inbound links follow the pages | C1–C5, C6 | open |
| D8 | No reading changes | all | open |
| D9 | `npm run -s lint:forward-links` clean | C6 | open |
| D10 | `npm run verify -- --changed` passes | C6 | open |
| D11 | `npm run build` clean | C6 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** more-turn-words (D2, D3, D6, D7): `docs/grammar/intermediate/more-turn-words.md` (#doubled-act … #stacked-questions, Fix it), `src/grammar/speech/more-turns.ts`, `src/grammar/speech/frames.ts`, `src/parse/scope-rows.test.ts` (line 66 anchor); inbound links to `#rhetorical`, `#quiz`, `#stacked-questions` in `docs/grammar/cheat-sheets/talking.md:180-187`, `docs/grammar/say-questions.md:403`, `docs/grammar/intermediate/review-intermediate.md:666`, `docs/meta/design-decisions.md:157`.
2. **C2** turn edge and endings split (D1, D4): `docs/grammar/beginner/speech-moves.md` (#turn-y template, reactions section, Fix it), `docs/grammar/beginner/firm-soft.md` (#firm-or-soft-act), `src/grammar/speech/turns.ts`, plus any other `src/grammar/**` row whose `quote` is a sentence the cluster rewrites.
3. **C3** polar-inventory (D1, D3, D4): `docs/grammar/intermediate/polar-inventory.md` (#the-six-polar-words, #polar-endings), `src/grammar/questions/polar.ts`.
4. **C4** reply `yul` (D5): `docs/grammar/beginner/questions.md` (#fill-ask), `src/grammar/questions/core.ts`.
5. **C5** y-spans (D1): `docs/grammar/beginner/spans.md` (#y-spans), `src/grammar/spans/core.ts` if a quoted sentence changes.
6. **C6** checks: `npm run test-doc-reads -- --write` (`scripts/lib/test-doc-reads.json`), `lint:forward-links`, `npm run build`, full verify.

## Open files

None yet.

## Facts

- The template lives in `speech-moves.md#turn-y` (existing id); later pages cite `/speech-moves#turn-y`.
- The intensity table lives on `more-turn-words.md` under the new id `#insisting`; `#doubled-act` stays as its diagonal.
- The merged stacked-acts section keeps the id `#stacked-acts`; `#rhetorical`, `#quiz`, `#stacked-questions` are retired with no `<a id>`; their inbound links go to `#stacked-acts`.
- Grammar rows cite page sentences as `{ anchor, quote }`; a rewritten sentence moves its quoting rows to the new wording.

## Decisions settled

- Template home `#turn-y`, not `#vocative` (autonomous): the epic names `#vocative`, but the turn-edge rule is about the `/y/` turn as a whole, which `#turn-y` teaches; calls are one slot of it.
- Intensity table on its own id `#insisting` (autonomous): it spans four word kinds, so it is cited by kind, not as the doubled act word.
