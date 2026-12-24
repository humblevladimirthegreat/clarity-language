# Page and parser differences: handoff

**Status:** IN PROGRESS (2026-12-24), phase 1: mapped, no cluster done.
**Landable cut:** none (no cluster's commits are on the branch yet).

Every form of the story's tables was run again on 2026-12-24 at `70ec18ebf`, and each gave the result the story states.

## Work map

- D1: every line of `#refused`, `#accepted` and `#pages` settled, or in `docs/backlog/ideas/page-parser-rulings.md`. Open.
  - D1a: the lines of `#refused`: C1, C2, C3, C4.
  - D1b: the lines of `#accepted`: C5, and `zeyen gradol` in C4.
  - D1c: the lines of `#pages`: C6, and *every short reply rebuilds* in C1, *always `u`* in C4.
- D2: the ignored letters refused with advice, and listed as open: C7. Open.
- D3: `docs/meta/design-decisions.md` entries for the refusals with a reason: C2, C4, C5. Open.
- D4: `npm run engine-diff -- --diff` changes only texts of the tables or of the search: every cluster, checked at each phase's end. Open.
- D5: no doc example breaks: every cluster. Open.
- D6: `npm run round-trip -- --check` and `npm run build`: the last cluster. Open.
- D7: `npm run verify -- --since origin/main`: the last cluster. Open.

- C1 (D1a, D1c): landable. Claims with no verb.
- C2 (D1a, D3): landable. Short replies, pointers, tags and topics.
- C3 (D1a): landable. Lists and hooks between phrases.
- C4 (D1a, D1b, D1c, D3): landable. Reach and number on pronouns.
- C5 (D1b, D3): landable. The other forms accepted against a page.
- C6 (D1c): landable. Page and row wording, no engine change.
- C7 (D2, D3): landable. Endings whose letters the parser drops.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D4, D5), claims with no verb. Files: `src/parse/verbless.ts`, `src/parse/enforce-structure.ts` (`enforceVerbless`), `src/grammar/fill-ask.ts`, `src/grammar/intention/ability.ts`, `src/grammar/predication/core.ts`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/joins.md`. Lines: `havem hodaxol` and its three neighbours, `yohumal ol blazozon.` before another sentence, two verbless claims joined by `xam`, `ewem zahelan guzemel`, a noun and a feeling word as a reply, and the page line that every short reply rebuilds.
2. C2 (D1, D3, D4, D5), replies and pointing back. Files: `src/parse/resolve.ts`, `src/parse/enforce.ts`, `src/parse/enforce-binding.ts`, `src/parse/enforce-structure.ts` (`enforceDependentContent`), `src/grammar/fill-ask.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/topic.ts`, `src/grammar/dependents/stand-ins.ts`, with their pages. Lines: `hewem bladozal`, `zar … zwuzer`, `zur zwal … zwar`, `xezem wamezem`, `xewuhothazozon zanal gelazem`, `blarl hwuvol`.
3. C3 (D1, D4, D5), lists and hooks. Files: `src/parse/enforce.ts` (`joinlessRun`), `src/parse/enforce-structure.ts` (`hookSameRole`), `src/grammar/hooks/core.ts`, `src/grammar/joins/structure.ts`, with their pages. Lines: `zuvayal gelazem ul`, `zexual blohahal ul`, `{ zahelan zal } zam`.
4. C4 (D1, D3, D4, D5), pronouns. Files: `src/parse/enforce-word.ts`, `src/grammar/predication/reach.ts`, `src/grammar/roles/core.ts`, `src/grammar/pronouns/resume.ts`, `docs/grammar/beginner/pronouns.md`, `docs/grammar/beginner/label-seams.md`, `docs/grammar/beginner/roles.md`. Lines: `zuwethun`, `zwuzuwen`, `zeyen gradol`, a role pointer *always uses `u`*.
5. C5 (D1, D3, D4, D5), the other accepted forms. Files: `src/grammar/dependents/linkers.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/numbers/roles.ts`, `src/forms/number-body.ts`, `src/grammar/spans/core.ts`, `src/grammar/comparatives/core.ts`, `src/grammar/relations/core.ts`, with their pages.
6. C6 (D1), wording. Files: `src/grammar/endings.ts` (the note of `reserved.joinNameInstance`), `data/closed-words.csv` and `docs/grammar/intermediate/sentence-linkers.md` (`xugohul`), and the pages on a command's doer.
7. C7 (D2, D3, D4, D5, D6, D7), dropped letters. Files: the ending rows of `src/grammar/endings.ts`, `src/parse/enforce-word.ts`, `docs/meta/unassigned-reserved.md`. First the search: each ending of the inventory on one word of each kind, a word that glosses the same as the word without the letter.

## Open files

None.

## Facts

- `verblessKind` (`src/parse/verbless.ts`) returns `claim`, `kept`, `shortReply` or `undefined`; `enforceVerbless` raises `shortReplyNoSentence` for a `shortReply` with no sentence before it, and `feelingNounNoVerb` before it looks for that sentence.
- Its bare *can't* branch asks that a clause hold one subject and intention adverbs alone, so any other word about the whole claim refuses it. `isIntentionAdverb` leaves out RESIDUE and FORMER.
- `isReactionTarget` asks that the turn hold one body, and `hasVerb` finds a verb in any member of a clause join, so a join with one verbless member passes and a join of two does not.
- `zazozon vowurol thahum blarl. thevemem.` parses today, though `dependents.md#hinges` says it is no sentence.
- `thahum blalazun.` is accepted as a reply to `yel thahum blar …`, and `hewem blalazun.` is refused as a reply to `yel hewem blar …`.
- `zar zwal vowurol. zwar vehohel.` parses, and only `zur` (series `u` with `-r`) is taken for a `zul` fence.
- `thomarn` glosses as *thought*, and `gelazern` as *elephant*: `-rn` also drops the word's overlay and its abstract sense.
- The start record of `engine-diff` is saved (`verify -- --baseline --harness`).

## Decisions settled

All autonomous (*pages and tools in line*, or *following the grammar*), by `grammar-tables.md#settling`, and each open to change when its cluster reads the code:

- `havem hodaxol` and its neighbours are allowed: `can-and-cant.md#ability-fallback` says `/h/` says the same as `/v/`.
- `yohumal ol blazozon.`, two joined verbless claims, `xezem wamezem.`, `hewem bladozal.`, `zar … zwuzer`, `zur zwal … zwar` and the topic `xewuhothazozon` are allowed: a page's own rule covers each, and only the engine leaves it out.
- `zazozon ewem zahelan guzemel.` stays refused: a `/ɡ/` word describes the noun right before it, so the clause has no claim.
- `thahum blarl.` followed by a lone stance word is refused with the period as it is without one.
- `hadurom blazozon` and `gonumul blazozon` stay accepted (settling rule 2): plain roots such as `garolem` host a `bl-` word on the pages, and no word class tells the roots apart.
- `zuwethun` and `zwuzuwen` stay refused, and `zeyethun` and `zwuzuwer` are refused with them: `label-seams.md#reach-vowels` gives a special pronoun no reach vowel.
- `zeyen gradol` is refused: `pronouns.md#generic-pronoun` says it takes no number.
