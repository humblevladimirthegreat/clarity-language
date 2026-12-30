---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "language"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Has the check of the claims read a form in a sentence as what it is, a part, a pattern or a word, and not as letters.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `claim-forms-by-letters.md`, *A form in a sentence told by its letters*:

  > **Problem.**
  >
  > The build checks that a sentence's claims try each form the sentence names in backticks. A page names forms in several ways: a word (`zazozon`), a part of one (`bl`, `-thom`), or a pattern (`w#N`, `A xel B`). The check compares letters, so each way it had not met failed on right claims, and each got one more case:
  >
  > - `edb7bfb44` (`claims-beginner` C1): the capitals of a pattern (`A xel B`) name no form;
  > - `a54de1283` (`claims-intermediate-first` C10): `…thom` is an ending, as `-thom` is;
  > - `claims-intermediate-rest` C12: `bl` and `gl` are parts of a word, as `th` is, and a number has its role letter (`w#N`);
  > - `claims-advanced` C2: `xROOT` after a number body is any root (`+exROOT` by `zrawaxolamal`), and a role letter comes off before the `r` of a number body (`rawa` in `zrawaxazulam`).
  >
  > The user had to rule on two of the first three, and a phase owner decided the fourth the same way (`claims-advanced-1` in the agent decisions ledger), since each makes a check take more. Before the fourth, three claims held such a form as text that is no word, which passed the check and said nothing of the sentence. A pattern with a capital in its number too (`_NxROOT`, `#NxROOT`) is still held by no word. A part is still found anywhere in a word: a sentence about the role letter `h` passes on any word with an `h` in it.
  >
  > **Sketch.**
  >
  > A form is read as what it is, and a word tried is asked whether it holds that, not those letters:
  >
  > - **A part** by the member it is of. Most parts on a page have a form tag (`{data-form=…}`), which names the set and the member, and `formsNamed` throws it away. The parse of a tried word says which members it holds (its role, its ending, its seam vowel).
  > - **A pattern** by the reader of what it is a pattern of: a number with a capital by the number reader, with its role.
  > - **A word** as now, by its root and ending.
  >
  > `PART`, the prefixes of `bareOf` and the pattern text of `writesForm` go. A part with no tag fails the check, which asks for one.
  >
  > `npm run claims` then fails on each sentence that passes today only because a letter stands somewhere in a word. Each needs a claim, or shows a reading the change got wrong.

**Cases so far:** four, as the idea lists them. **Cases still open:** a pattern with a capital in its number (`_NxROOT`, `#NxROOT`), and a part found anywhere in a word.

**Open stories it would trim:** none.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one spelling at a time.**
   - (a) The general change: a part is told by the member its form tag names, a pattern by the reader of what it is a pattern of, a word by its root and ending. About two phases, most of it the claims that then fail.
   - (b) Case by case: each new way a page names a form gets a line in `formsNamed`, less than half a phase each, and each one makes the check take more.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). Under (b) a sentence about the role letter `h` still passes on any word with an `h` in it.
2. **What to do with the sentences that open.** Nobody knows how many there are.
   - (a) Count them first. Each then gets a claim that tries the form, or an `untestable` with its reason where no engine can.
   - (b) Turn the check on for new sentences only, and leave the old ones listed.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a), up to what two phases hold. When the count is past that, the owner takes the pages in reading order and keeps a list of the sections left, which the check reads and which may only shrink. No claim that holds today is dropped for it.

**The change.** `formsNamed` keeps the form tag, and `holds` asks the parse of the tried word for the member. `PART`, the prefixes of `bareOf` and the pattern text of `writesForm` go. A part with no tag fails the check, which asks for one.

**Files:** `src/grammar/claim-checks.ts`, `src/forms/fragments.ts`, `docs/meta/grammar-tables.md`, the claims that open under `src/grammar/`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- `PART`, the prefixes of `bareOf` and the pattern text of `writesForm` are gone
- A test shows that a claim on the role letter `h` fails on a word that has an `h` elsewhere only, and one that a part with no form tag fails the check
- `_NxROOT` and `#NxROOT` are held by a word that has such a number
- `npm run claims` passes
- `npm run engine-diff -- --diff` shows no changed parse, reading or answer
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: decision 2 lets the owner keep a list of sections that the new check passes over when more sentences open than two phases hold, while the Definition of Done removes the check by letters that those sections pass under today, so a listed section would have no check of its forms. That may weaken a check, which is on the always-review list and of the blocking class (`decisions.md#decision-classes`, *Weaker checks*). The user may allow the list, or have the listed sections keep today's check. Its areas and its effort hold.
