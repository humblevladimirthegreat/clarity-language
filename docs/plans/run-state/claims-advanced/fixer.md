# Settling what a reader found: what every fixer of this story needs

A reader who saw only plain English compared a writer's claims with their sentences and found differences. You settle each one. The writer's rules hold for you too: read `tmp/scratch/writer.md` (its *Write*, *When a sentence is false*, *Check* and *Report* parts) and lines 201 to 331 of `docs/meta/grammar-tables.md`, then the reader's answers and the drafts of the sentences that differ, and nothing more than you need.

- Edit the draft (`tmp/scratch/draft-*.txt`) and insert it again with `put-claims.ts`: it replaces all the claims of each sentence in the draft.
- The reader ran no parser. Probe what it proposes, in one `node scripts/parse.mjs --check-lexicon …` call and one `npm run -s reading -- probe FILE`, before you write it.
- **The claim says less:** add the claim when one or two more fills or frames do it.
- **The claim is wrong** (it says more, or something else than the sentence): settle it in every case.
- **The solver answers *unknown* where the page settles it:** never claim `"unknown"` for it. Say so in an `untestable` line that names the gap, and add it to the follow-ups. Where the solver gives a wrong *yes* or *no*, keep the true claim with `pending`.
- A remark marked *small* or *no fix needed* needs none.
- Tried claims must pass: `npm run -s claims 2>&1 | tail -20`, `npm run -s claims -- --solver 2>&1 | tail -20`, `npm run -s typecheck`. When you changed a page or a row, the golden too: `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`. No `verify`: the owner runs one after the merge.
- Never commit, never stamp.
- Append what you found to `tmp/scratch/found.md`, under its own headings.

Your final message is at most 80 words: each sentence's number and how it was settled, the checks in a word each, and the files changed.
