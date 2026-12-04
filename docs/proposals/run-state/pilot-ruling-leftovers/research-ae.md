# Research: decision 8, the two `ae` forms (read-only)

`aer` is the stacked point-back hook, *on it* ([in-clause-hooks.md#hook-resume](../../../grammar/intermediate/in-clause-hooks.md#hook-resume)); `er` is the plain one, *there*. The page says a point-back hook comes **after the verb**, has nothing on its right, and *no phrase on its left to pair with (it is not a same-role hook)*. Probes: `tmp/scratch/ae-forms.txt`, `ae-read.txt` (parse.mjs and reading.mjs, one batch each).

## Form 1: `zazozon vowurol aer veruvol.`

**Today.** Gloss `z-Azozon | v-walk | on.it | v-run`. The reader gives `claim verb vowurol`, `link hookResume "aer"`, `unread unit:vp "veruvol" (unplaced)`. The same happens with `er`, `ar`, `ur` and a landmark in play. `uer` there reads as a range (`some.through-excluding`) between two verbs. Without the hook, `zazozon vowurol veruvol.` fails with `joinlessRun`, and so does `zazozon vowurol el bohahal veruvol.`.

**What the page says.** [joins.md#right-close](../../../grammar/beginner/joins.md#right-close): *two verbs, even with other words between the two, close with one* join. No page gives a point-back hook a verb on its right. The `hookResumeNoun` row already refuses a noun there (`zazozon vowurol aer zalazun veruvol.` → error).

**Cause.** `enforceOnePerRole` (`src/parse/enforce.ts:194`) skips any phrase right after a hook (*a phrase right after a hook belongs to its hook*). A point-back hook takes no phrase, so the second verb is never counted. The same skip lets two more forms through:
- `zazozon vowurol aer veruvol val.` reads as a verb list of one after the hook.
- `zazozon vowurol er gamezem.` gets past [predication.md#property-is-adj](../../../grammar/beginner/predication.md#property-is-adj), which rejects `zazozon vowurol gamezem.`.

**Learner reading.** A learner who means *walks and runs on it* already has `zazozon vowurol veruvol val aer.`, which parses and reads. There is no other reading to teach.

**Options.**
- (a) Accept. It needs a new reading for a verb after a point-back, and no page implies one.
- (b) Reject under the existing `joinlessRun` (and keep the `/g/`-after-verb rejection) by not skipping a phrase after a point-back hook. It adds no new id and no new reserved spelling. Add `zazozon vowurol er veruvol.` as a reject fixture on the row.
- (c) Leave it. The parse then keeps reading a sentence with a word left unread.

**Recommendation: (b), high.** This is a parser bug against a rule the page already states, not a gap.

## Form 2: `zazozon gelazem aer gamezem.`

**Today.** Gloss `[z-Azozon | g-big] | on.it | g-small`. The reader gives `pred gamezem`, `gelazem` as an adjective on the subject, and a `hookResume` link with no verb. In English: *Big Azozon is small on it.* Related probes:
- `zazozon aer gamezem.` parses.
- `zazozon gamezem aer.` and `zazozon gelazem gamezem aer.` fail: the hook after the predicate leaves the clause with no predicate (`fill-ask-jobs.md#short-replies`).
- `ael` in the same slot fails (`hookSameRoleStack`).
- `uer` and `oer` there read as a **range** (`some.through-excluding`, `some.through`).
- `zazozon gelazem aer gamezem dodozel vayebel.` fails under `stackedPointBackBeforeVerb`.

**Is this the predicted reading? No.** [predication.md#property-is-adj](../../../grammar/beginner/predication.md#property-is-adj) makes the last `/g/` word fill the verb's place. That puts `aer` before the "verb", between two phrases. This is exactly the slot `stackedPointBackBeforeVerb` reserves, with the reason *only a range hook with `-r` stands for one value between two phrases; `aer` there would be somewhere on, on some …, or a point-back before the verb, with no guess between them* (`docs/meta/unassigned-reserved.md` line 167, whose spellings include `zazozon dogozelx gragel aer grazal vayebel.`). The `uer`/`oer` probes show the range ambiguity is real in this slot. The row's `at: beforeVerb` simply does not count a `/g/` predicate as the verb. The LLM prompt's nearest example is the same-role `gadamul el guzemel`, which steers a reader toward a pairing the page denies.

**Options.**
- (a) Accept: *a point-back in a verbless clause goes before the predicate*, stated on in-clause-hooks.md#hook-resume. This contradicts the reserved reason: the identical slot with a verb after it is rejected, and `uer` there means a range.
- (b) Reject under the existing `stackedPointBackBeforeVerb`, with the predicate of a verbless clause counting as the verb. Add the spelling to the row and the unassigned entry, plus one page clause (*in a sentence with no verb, the predicate stands for the verb*). `zazozon aer gamezem.` goes too. Plain `er` stays accepted, as it is before a verb (`zazozon dodozel er vayebel.` parses). Cost: a stacked point-back then has no place in a verbless clause. *Is small on it* needs a verb, which is rare.
- (c) Leave it. The reading stays unexplained by any page.

**Recommendation: (b), medium.** It applies the existing rule and reason as written. Medium because the user may prefer to give verbless clauses a point-back slot. If so, that is a new ruling (a), and its page sentence must also say how `uer`/`oer` there differ.
