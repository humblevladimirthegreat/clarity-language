---
{
  "epic": "summaries-from-rows.md",
  "after": [
    "summaries-data-homes",
    "summaries-drop-cues"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Step 2's template renderer and its first families, as designed in `summaries-from-rows.md#step-2-templates-over-the-structured-fields`: English sentences rendered from a row's structured fields replace its owned text where the template carries the same content. Effort is `xhigh` because a template that misstates a rule passes every check, and only the user's review of the coverage report catches it.

**First families.** The owner picks them from a dry-run count of the sentences a template would carry in each family, the families that carry the most first, and writes a follow-on story with `npm run backlog -- new` from the main checkout, with no priority, for each family left. The count goes in the epic's Stories section, which lists the follow-on stories.

**The user's review.** Before the commit that deletes owned text a template replaces, the owner writes the coverage report for those sentences under `tmp/` and parks with one decision: (a) accept the report, or (b) the sentences that keep their owned text.

## Definition of Done

- One renderer writes an English sentence from a row's structured fields: its slot and shape spelled through the form tables (spelling, English, job), its positions (`at`), partners and counts, its reach and family, its endings and roles, and a rejection row's `advice` as the near miss. Each fragment it writes carries its `{data-form=…}` tag, and `npm run lint:agent-summaries -- --forms` passes on its output.
- A row says whether its summary sentence in a section comes from the template or from its owned text; with no owned text, the template renders it.
- In the first families, each sentence the user accepted is rendered by the template, and its owned text is gone.
- A rule that the template cannot carry and only owned text states is listed by `npm run grammar-rows -- --summaries` as a missing field, by row and the field it lacks, as [what a row holds](../../meta/grammar-tables.md#rows) treats a rule no field holds.
- `npm run grammar-rows -- --summaries` counts, per page and per band, the sentences from a template, from owned text, from each data home, and still pending.
- The review park has been answered.
- The follow-on stories for the remaining families are written, and the epic's Stories section lists them with the dry-run count.
- [What a row holds](../../meta/grammar-tables.md#rows) states the templates: which fields each renders and how a row chooses between template and owned text.
- `npm run engine-diff -- --diff` gives zero differences, and `npm run build` passes.
- `npm run verify -- --since origin/main` passes.

## Open decisions

1. **Review of the summary sentences the templates replace.** Templates can take over 12 of the 2,142 hand-written rule sentences in the agent summaries. Agents read these summaries; learners don't. Nothing has changed on a page yet. The other sentences stay hand-written, because no row field holds what they say (a reading, an example with its English, a contrast or advice). The 12, old then new (the same list is in `tmp/out/summary-homes.md` in the run worktree):
   - `mirative.md#mirative`: "Nothing goes in `/b/` right after MIRATIVE: a noun or a name there (*five dogs*, *Alazun*) = not a sentence." becomes "Nothing goes in `/b/` right after `themem`, `themel` or `themer`: a noun, a name, an offset from now or a date there = not a sentence."
   - `notional.md#notional-as-if-framing`, `try.md#trying` and `residue-and-former.md#former-climate`: the same change, naming `theyum` / `theyur` / `theyul` (only a date goes there), `howal` / `howam` / `howar`, and `haram` and `helam` in a sentence each.
   - `joins.md#unspecified-member-r-phrase`: "`-r` goes only on a one-vowel join (`a` / `o` / `e` / `u`), not on a two-vowel join such as `ua`." becomes "There is no `/z/`, `/d/`, `/b/`, `/v/`, `/x/`, `/ɡ/`, `/h/` or `/w/` join word with the vowel `ao`, `ua`, `uo`, `ae`, `oe` or `ue` in `-r`."
   - `discourse-hooks.md#discourse`: "A hook on `-n` (`an`, `on`, `en`, `un`) has no reading there." becomes "A discourse hook in `-n` never stands at the front of a sentence, at the start of a joined clause or right after a linker."
   - `knowing.md#live-vs-memory`: "Never both on one claim." becomes "A `/th/` MEMORY channel never shares a clause with a `/th/` LIVE channel."
   - `more-turn-words.md#describe-turn-word`: "A call takes no degree word." becomes "A `/y/` word in `-n` never goes right after a `/w/` word."
   - `role-parts.md#content-of-the-event`: "No `a` pointer on `g` or `w`." becomes "There is no role pointer with the vowel `a` for the part `/ɡ/`." and the same for `/w/`.
   - `intention.md#plan`: "Whole-sentence scope: next to another whole-sentence word, the earlier covers the later." becomes "Covers its whole clause; next to another word that covers as much, the earlier covers the later."
   - `can-and-cant.md#ability-fallback`, two sentences: "Only these three letters take `oda`." becomes "Goes only under `/h/`, `/w/` or `/v/`.", and "Its ending is `-l`, `-m` or `-r`." becomes "Ends only in `-l`, `-m` or `-r`."
   - (a) Accept the report: all 12 are replaced as listed.
   - (b) Keep some: name the sentences (by section) that stay hand-written; the rest are replaced.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Each new sentence states the same rule, and it follows the row when the row changes. In a trial render, every form they name was in its section. What is lost: the English examples (*five dogs*, *Alazun*), the join sentence's word that the one-vowel joins do take `-r`, and the terms *call* and *degree word* in the call sentence. If you want to keep any, keep those two.

   **User decision (2026-12-24):** (a). Each new sentence states the same rule, and it follows the row when the row changes. In a trial render, every form they name was in its section. What is lost: the English examples (*five dogs*, *Alazun*), the join sentence's word that the one-vowel joins do take `-r`, and the terms *call* and *degree word* in the call sentence. If you want to keep any, keep those two.
