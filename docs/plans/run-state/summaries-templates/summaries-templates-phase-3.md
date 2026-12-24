PARKED

C3 is done: 12 hand-written summary sentences are marked with the template that is to replace each, and wait for the user's review. No page's summary has changed yet. The other six candidates stay hand-written, each with its reason in the handoff. C5 (delete the accepted text, the epic's count, the landing) follows the answer.

- Incidents: two closed files were fixed, `src/grammar/summary-templates.ts` and its test: `leftEdge` read as "right before or after the act word", which missed a sentence with no act word, and the letters and endings a word is limited to now say "only". The handoff's list to mark held six sentences whose template misstates the rule or says more than the section teaches.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 186s)
- Inefficient: the trial render's log printed whole section summaries; an over-wide grep of the owned sentences ran to 49 KB.
- Same fix again: none
- Approach check: none
- Resized: none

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
