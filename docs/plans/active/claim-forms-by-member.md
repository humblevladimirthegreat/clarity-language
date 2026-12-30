# Handoff: the check of the claims reads a form as what it is

**Status:** IN PROGRESS, 2026-12-30, phase 1.
**Landable cut:** none (no cluster is committed).

## Work map

A trial of the new check (`tmp/scratch/holds.ts`) over the 800 claimed sentences leaves 15 open, about 8 of them slips of the trial, so no list of sentences left is needed. No quote but 2 holds its form tags; the page has a tag for every part they name, so a tool copies them.

- D1 (the idea is built): C1, C2. Open.
- D2 (`PART`, the prefixes of `bareOf` and the pattern text of `writesForm` are gone): C1. Open.
- D3 (a test on the role letter `h`, and one on a part with no tag): C1. Open.
- D4 (`_NxROOT` and `#NxROOT` are held by a word with such a number): C1. Open.
- D5 (`npm run claims` passes): C2. Open.
- D6 (`npm run engine-diff -- --diff` shows no change): C2. Open.
- D7 (`npm run round-trip -- --check`): C2. Open.
- D8 (`npm run build`): C2. Open.
- D9 (`npm test`): C2. Open.
- D10 (`npm run verify -- --changed`): C2. Open.

- C1 (D2, D3, D4): not landable (the sentences that open still fail `npm run claims`).
- C2 (D1, D5, D6, D7, D8, D9, D10): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D2, D3, D4): the reader of the forms a sentence names and of what a word holds: `src/grammar/claim-forms.ts` (new), `src/grammar/claim-checks.ts`, `src/forms/fragments.ts`, and its tests (`src/grammar/claim-forms.test.ts`, `src/grammar/claims.test.ts`). The tags of the quotes: `src/grammar/claim-tags.ts` (new), `scripts/grammar-rows.ts`, `scripts/lib/grammar-rows-claims.ts`, and the quotes it writes under `src/grammar/`.
2. C2 (D1, D5, D6, D7, D8, D9, D10): the claims of the sentences that open (`src/grammar/joins/lists.ts`, `src/grammar/restrictors/occasions.ts`, `src/grammar/speech/turns.ts`, `src/grammar/sakes/core.ts` and the like), `data/claim-stamps.csv`, and `docs/meta/grammar-tables.md#claims`.

## Open files

None yet.

## Facts

- `wordParts` (`src/forms/parts.ts`) lays a parsed word out as located parts, each with its slot. A slot says which sets its letters can be a member of, so a part is held when its set is one of the slot's and its spelling is the part's letters.
- A sound between slashes (`/h/`) is a role letter in every claimed sentence that has one.

## Decisions settled

- **The general change** (the story's decision 1, autonomous): a part by its member, a pattern by the number reader, a word by its parts.
- **What to do with the sentences that open** (the story's decision 2, autonomous): each gets a claim now. The list the audit asked about is not made, so no check is weakened and the user has nothing to rule on.
- **Where the check reads a tag** (autonomous, Code shape): in the claim's quote, since `npm run claims` reads no page. `npm run grammar-rows -- --tag-claims` copies the page's tags into the quotes, and `--check` fails on a quote whose tags are not the page's.
- **A sound between slashes** (autonomous, Code shape): it names a role letter with no tag, since the notation already says so.
