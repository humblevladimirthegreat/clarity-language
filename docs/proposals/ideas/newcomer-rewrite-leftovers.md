# Newcomer rewrite leftovers

**Status:** IDEA, 2026-12-02. The plan of the same name shipped 2026-12-02 (phases P1 to P6): the user settled its 72 write-ups in one sitting, and each settled reading is now on the grammar page its write-up named, with the parser and reader changes it needed (their rows in [interpreter.md](../../meta/interpreter.md)). NL1 of `grammar-newcomer-rewrite.md` reviews that plan's prose from `6aab6909`, the commit before its first. The questions logged since are settled (2026-12-02): a goodbye ends who *you* is, *you* passes into an aside but not into a quote, singular *you* has its reader link (`listener`, `slot:listener`) and is read by the solver as the called person. Also settled and shipped the same day (user accepted all recommendations): plural *you* is its own slot row (`addressees`, `slot:addressees`: a call adds, anyone's goodbye ends it, per speaker, blocks a quote, passes an aside; with no call, everyone else in the conversation, now on collectives.md), the two-person fallback is on the `listener` row and its link names the other speaker, the solver and the matcher read *you* from the links (`linkedYou`), and a question never takes a log turn's left edge (`ownEdge` in `readQuestion`). Also shipped 2026-12-02 (user accepted both recommendations: details in the term, for every noun and not only under a wrap; a ban on *a book* meets a permission for *your book*, never the other way): a noun written as its kind keeps its details, `kd(K, w(..))`, owned by [solver.md](../../meta/solver.md#encoding) (Things, and row 6 of Holders and say words). Also shipped 2026-12-02 (user accepted all three recommendations): an asserted say word's `z` / `d` / `b` filler is a first mention shared by `Who` and the act, an adjective on a named thing goes into a holder's view and writes nothing under a say word alone, and an empty verb list (`zazozon godozel vul.`) is left with `noRow joinSeries:u`, owned by [solver.md](../../meta/solver.md#holders-and-say-words) (rows 1 and 5, and [the edge](../../meta/solver.md#the-edge)). Nothing is open. Items of the same kinds that later phases of `grammar-newcomer-rewrite.md` log go here as open questions.

**Related:** [`src/interpret/translate.ts`](../../../src/interpret/translate.ts) (`term`, `namedAdjectives`), [`src/interpret/translate-say.ts`](../../../src/interpret/translate-say.ts) (`sayWrap`), [solver edge](../../meta/solver.md#the-edge), [`src/interpret/solve-details.test.ts`](../../../src/interpret/solve-details.test.ts).

## Open questions

Logged by `grammar-newcomer-rewrite.md` P22 (2026-12-02):

- **Office handle.** compound-families.md keeps the old page's *short office handle* (`zanan`, one root + `-n`); only say-people-places.md, a recipe page, states it, and proper-names.md does not. **Recommendation (medium):** let proper-names.md `#proper-name--n` own it, with one sentence and the `zanan` example.
- **Covarying with another amount word.** comparative-arity.md `#covarying` says *`hral` or another amount word*, but no page shows a second amount word in *the more …, the more …*, and interpreter.md has no covarying row. Needs a reading and an example, or the phrase narrowed to `hral`.
- **PATTERN bar with `/b/`.** vague-amounts.md's table has a PATTERN `thubom` row *with no `/b/`*; no page says what a `/b/` word on a PATTERN bar changes in a comparison.
- **too soon / too early.** vague-amounts.md's table translates the bar sentence *too soon*, bars.md *too early*; the rewrite says *too soon or too early*. One translation should win.
- **Missing examples on residue-and-former.md and contrary-to.md:** `helam` as a comparison bar (*than it used to be*; bars.md has none); RESIDUE or FORMER on `/w/` before a `/ɡ/` adjective (no page gives a reading); *the door is shut* (the lexicon has *locked*, not *shut*); a translation of the broken-promise sentence with `hezem blarl`.

Logged by `grammar-newcomer-rewrite.md` P23 (2026-12-02):

- **Zero on MEMORY or PLAN.** dated-channel.md says a zero offset makes no sentence on MEMORY or PLAN, but the parser accepts `zazozon thevum blagorum gramol vowurol.`; no `TODO.md` or meta entry logs it. Needs the parser to reject it (with `unassigned-reserved.md`), or the page to give the reading; no basis yet to choose.
- **Intention adverb as a bar.** bars.md `#bars` names the intention adverb as a bar in one sentence, with no example and no table row.
- **Missing examples on mirative.md and notional.md** (no owner translates them): MIRATIVE inside a carried report; a question inside a supposition with NOTIONAL on it.

Logged by `grammar-newcomer-rewrite.md` P24 (2026-12-02):

- **Holder on a WANT bar.** stance-bars.md says that for someone else's want you put a holder on the clause, *their name joined onto a channel or MAY*, but no page shows that with a WANT bar, and the form a learner may reach for, the name on the WANT word itself (`zanal theyomalazun thalom zuol garolem.`), is rejected (*a rank fence ranks one item against one bar*). Needs an example, or a near miss naming the rejected form.
- **Missing examples on stance-bars.md:** `blarl` on a CLUES or PATTERN bar; `hodaxol` / `hodaxul` as bars (inline only).
- **Missing examples on as-of.md** (no owner gives them): a signed offset or FORMER counted from a moved whose-now; PLAN or DECISION under `thenam`; `thevum` with `thenam`; a translated `/h/`-only sentence with MAY. The page also names no default between `henam` and `hunom`.

Logged by `grammar-newcomer-rewrite.md` P25 (2026-12-02):

- **Channel scope over a `blarl` condition.** No page says whether a main-clause channel covers a `blarl` condition. usually-vs-must.md said it does (*wherever it sits, the channel says how you know the whole claim, the cause or condition included*), with no owner and against its own each-case rule, so A25 cut it. Needs a reading, or nothing.
- **Missing readings on open-ranges.md** (no owner gives them): what `zral oel zrazal` means (shown untranslated); a default when you are unsure whether a range's end is in; the order of the ends under `oel` on a ray (the table shows the lower end first, and no rule states it).

Logged by `grammar-newcomer-rewrite.md` P26 (2026-12-02):

- **Three tensions on generations.md** (A26 found no owner that settles them): `#kin-generations` writes `g#1e0` while `#generation-counting` calls `e0` *usually* redundant, and no page says when it is needed; `xrowamol` reads *the point or points on the current level* while `growamol` never includes the focus, and no page says whether a peer count with no exponent includes the focus; the *Exp omitted* row's *formal default* is unexplained (it looks like digitless-exponents.md's amount rule, where careful writing reads an omitted exponent as ones, which no rank owner states).
- **When to fuse on hook-compounds.md:** no page says when to choose the fused verb over the verb plus free hook, or the hook prefix over the free hook, and *two different left roots stay distinct* (on `#hook-compounds`) has no clear meaning to the writer who kept it.
