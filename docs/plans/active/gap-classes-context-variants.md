# gap-classes-context-variants: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (parked on decision 1 under **Decisions for the user**).

**Landable cut:** none (C1's corpus is on the branch, but `npm run round-trip -- --variants --check` fails until decision 1 lets the variant ratchet take the new failures).

## Work map

- D1 (context variants built beside slot variants, deduped and capped): C1, holds.
- D2 (parsing context variants run under the variant ratchet; `--lower --accept` records the new keys): C2, open (decision 1).
- D3 (triage report of rejected context variants by rejection id, no-id ones apart, printed by a flag): C2, holds.
- D4 (`docs/meta/realizer.md#variants` describes context variants and the report): C3, open.
- D5 (`npm run round-trip -- --variants --check` passes): C2, open (decision 1).
- D6 (`npm run verify -- --changed` passes): C3, open.

- C1 (D1): not landable (the corpus grows failing trips that the variant ratchet refuses to accept, decision 1).
- C2 (D2, D3, D5): landable once decision 1's change and the ratchet's `--lower --accept` are committed.
- C3 (D4, D6): landable.

## Done items that hold

- D1: phase 1, `src/round-trip/variants.test.ts` (*context variants*); the variant run keeps 11095 ok trips against 7067 before, and no ok-listed slot variant was lost.
- D3: phase 1, `npm run round-trip -- --variants --rejected` printed 29 rejected context candidates (`linkerMidSentence` 14, `joinlessRun` 9, five ids of 1, one with no id: `number-roles.md:162 (question)`, `yel yrobal zahelan vrobal.`).

## Closed files

- `src/round-trip/variants.ts`
- `src/round-trip/variants.test.ts`
- `src/round-trip/trip-cache.ts`
- `src/interpret/self-answer.ts`

## Clusters left

1. C2 rest (D2, D5), by decision 1's answer:
   - (a): `src/round-trip/round-trip.ts:250-295` (`lowerRatchet`: let the variant ratchet accept a key stored at 0 when no ok-listed trip failed; the refusal is line 258), `scripts/round-trip.ts:79-90` (the `--accept` help) and `:337-345` (`writeLowered`, which passes the ratchet name), `src/round-trip/round-trip.test.ts` (its `lowerRatchet` cases), then `npm run round-trip -- --variants --lower --accept KEY … --reason "coverage: context variants (gap-classes-context-variants)"` for every key `--check` lists, writing `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv` (its own commit).
   - (b): `src/round-trip/ratchet-files.ts:1-61` (a third ratchet name, `context`), `scripts/round-trip.ts:185-275` (under `--variants`, `--check` and `--lower` take the slot trips to the variant ratchet and the context trips to the context ratchet), then `--lower --accept` of each key, all new there, writing `src/round-trip/context-ratchet.json` and its ok list and notes.
   - (c): `src/round-trip/variants.ts` (reopened: a failing context trip leaves the corpus for the `--rejected` report) and `scripts/round-trip.ts:290-330`; then `--lower` only.
2. C3 (D4, D6): `docs/meta/realizer.md:63-75` (ratchet rule 6, under (a) or (b)), `:90-97` (`#trip-cache`: the file also keeps each example's context candidates and a rejected candidate's rejection), `:121-124` (`#variants`: the four contexts, the `CONTEXT_CAP` of 4 beside `VARIANT_CAP`, the ratchet they join, and `--rejected`).

## Open files

- `scripts/round-trip.ts`: the `--rejected` flag is done (help at the `rejected` flag, refusal before `gapsMode`, `printRejected` before `rareVerdicts`); decision 1 decides its remaining edits (C2 rest).

## Facts

- `src/round-trip/variants.ts` exports `CONTEXT_CAP = 4`, `contextCandidates(entry, tables): Candidate[]`, `contextVariants(entry, tables, seen?, cap?, cache?)`, `listMoveOf(text): Candidate | undefined`, `textRejection(text, tables): KeptRejection | null`, `contextRejections(tables, cache?): ContextRejection[]` and the type `ContextRejection` (`source`, `ageben`, `change`, `rejection: string | null`, `message`). A context variant's `change` is `question`, `denied`, `varn` or `<moved item> later`, and its `source` is `<example source> (<change>)`, so `trip.source.endsWith("(question)")` and so on tell a context trip from a slot trip (a slot change is `<word> <field> <old>→<new>`).
- `variantCorpus` returns every slot variant first, then every context variant, so the slot corpus is as before.
- `src/round-trip/trip-cache.ts` exports `KeptRejection` (`rejection: string | null`, `message`) and has two new sections, `contexts` (text → `Candidate[]`) and `rejections` (text → `KeptRejection | null`), in `TRIP_SECTIONS` between `variants` and `same`; an older cache file fails the section check and is read as empty.
- `src/interpret/self-answer.ts` exports `beforeBody(text, reading, word)`, which `questionOf` now calls.
- The variant `--check` on the branch: ok 7067 → 11095, no ok-listed trip lost, 34 keys stored at 0 rose (`edge:force` 0 → 29, `shared:ordinary` 0 → 71, `slot:newMember` 0 → 22, `lexReading:restrictor` 0 → 21 among them), `claim` 3 → 7, and 5 keys are new (`joinSeries:u` 3, `overlay:attempt:h` 1, `overlay:clause_hinge:*:while` 1, `overlay:exchange:h` 1, `overlay:notional:th` 2). The failing trips are mostly `denied` (about 175 key lines) and `question` (about 91), with 5 `varn`; `tmp/logs/round-trip-variants-check.log` lists them by key.
- `lowerRatchet` refuses `--accept` of a key stored at 0 (`src/round-trip/round-trip.ts:258`), rule 6 of `docs/meta/realizer.md#round-trip`.
- The phase's `npm run verify -- --since main` found only the `round-trip variants` job's rises: every other check passes.

## Decisions settled

1. **Which examples get context variants.** Autonomous (Code shape, Following the grammar): a doc example that is not a phrase, reads as one top-level reading, and that reading `isStatement`; multi-sentence examples are left out, since the question and the embedding wrap the whole text.
2. **The embedding.** Autonomous (Following the grammar): `varn` before the body, after a leading call, as `questionOf` places `yel` (`stand-in-roles.md#speech-act-verbs`: `varn zalazun vehohel.`); `varn yalazun …` is rejected by `turnMidSentence`.
3. **The list move.** Autonomous (Code shape): in the first run of two or more whitespace chunks that start with `bl` and end at a `b` join closer (`b` + vowels + ending), the first item moves to just before the closer (`hewem bl@<Ann> blodozel bal` → `hewem blodozel bl@<Ann> bal`).
4. **The cap.** Autonomous (Code shape): context variants have their own cap of 4 (one per context) beside `VARIANT_CAP`'s 6 slot variants, deduped by gloss in the same `seen`, so the slot corpus is unchanged.
5. **What counts as a rejection id.** Autonomous (Code shape): `rejectionOf`'s id; anything else (a word-shape hit included) is listed apart as having no id. A candidate that parses but makes no variant (an `unread` entry) is no rejection and is not listed.
6. **The report flag.** Autonomous (Code shape): `--rejected`, only with `--variants` and no other flag; it prints a count per id and the no-id ones (up to 10) and writes all to `tmp/logs/round-trip-variants-rejected.txt`; it exits 0.

## Decisions for the user

1. **How the variant ratchet takes context variants that fail.** The context variants found what the epic built them to find: 34 keys stored at 0 in the variant ratchet now have failing trips (`edge:force` 0 → 29 from questions, `shared:ordinary` 0 → 71 mostly from denials), and `--accept` refuses a key stored at 0 (rule 6: such a rise means an ok trip failed, which is not so for new texts). So the Done items' `--lower --accept` cannot record them, and `--variants --check` cannot pass, without changing a check.
   - (a) In the variant ratchet only, `--accept` takes a key stored at 0 when no ok-listed trip failed, since its rise then comes from texts new to the corpus; rule 6 stays for the doc ratchet, and its sentence in `realizer.md#round-trip` says so.
   - (b) Context variants get a ratchet of their own (`context-ratchet.json`, with its ok list and notes); every key is new there and is accepted under rule 7 as it stands, and the slot-variant ratchet keeps its zeros.
   - (c) A failing context variant stays out of every ratchet and is listed in the `--rejected` triage report beside the rejections; only the ok ones join the variant ratchet's ok list.

   **Class:** blocking, Weaker checks (each option lets a key at 0 rise, or keeps failures out of a ratchet).
   **Recommendation (medium):** (a). It is the epic's design as written (context variants join the variant ratchet, and the Done items' `--variants --lower --accept` records them) with the smallest change: ok-listed trips stay protected, the counts then hold each key at its new level so any further rise fails, and the stories that fix these gaps lower them. (b) keeps the slot-variant zeros strict and is defensible, at the cost of a second ratchet to run, check and document.
