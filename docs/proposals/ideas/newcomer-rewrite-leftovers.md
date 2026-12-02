# Newcomer rewrite leftovers

**Status:** IDEA, 2026-12-02. The plan of the same name shipped 2026-12-02 (phases P1 to P6): the user settled its 72 write-ups in one sitting, and each settled reading is now on the grammar page its write-up named, with the parser and reader changes it needed (their rows in [interpreter.md](../../meta/interpreter.md)). NL1 of `grammar-newcomer-rewrite.md` reviews that plan's prose from `6aab6909`, the commit before its first. The questions logged since are settled (2026-12-02): a goodbye ends who *you* is, *you* passes into an aside but not into a quote, singular *you* has its reader link (`listener`, `slot:listener`) and is read by the solver as the called person. Also settled and shipped the same day (user accepted all recommendations): plural *you* is its own slot row (`addressees`, `slot:addressees`: a call adds, anyone's goodbye ends it, per speaker, blocks a quote, passes an aside; with no call, everyone else in the conversation, now on collectives.md), the two-person fallback is on the `listener` row and its link names the other speaker, the solver and the matcher read *you* from the links (`linkedYou`), and a question never takes a log turn's left edge (`ownEdge` in `readQuestion`). Also shipped 2026-12-02 (user accepted both recommendations: details in the term, for every noun and not only under a wrap; a ban on *a book* meets a permission for *your book*, never the other way): a noun written as its kind keeps its details, `kd(K, w(..))`, owned by [solver.md](../../meta/solver.md#encoding) (Things, and row 6 of Holders and say words). What is left is below. Items of the same kinds that later phases of `grammar-newcomer-rewrite.md` log go here as open questions.

**Related:** [`src/interpret/translate.ts`](../../../src/interpret/translate.ts) (`term`, `described`, `namedAdjectives`), [`src/interpret/translate-say.ts`](../../../src/interpret/translate-say.ts) (`sayWrap`), [solver edge](../../meta/solver.md#the-edge), [`src/interpret/solve-details.test.ts`](../../../src/interpret/solve-details.test.ts).

## Problem

Three things the details work turned up and did not fix. Each gives a wrong or missing answer on a reading the solver keeps.

**Who a say word names is compared by its text.** A `z` / `d` / `b` say word takes its role's filler as `Who`, and the clash rules need the same `Who` text; they have a `fits` form for the act only. Under a say word a new noun is its kind, so `zodozel vowurol hwuzal.` and `zodozel vowurol hwuzul.` (*a dog agrees to walk*, *a dog refuses*) clash as one dog, though in a plain claim two readings of *a dog* are two dogs. With details the two sides part: `zodozel gelazem vowurol hwuzal.` and `zodozel vowurol hwuzul.` no longer clash.

**An adjective on a named thing under a wrap is dropped.** `zazozon gelazem vowurol hwuval.` writes `say(.., owuro(z(azozo)))`: `namedAdjectives` runs only in an asserted role, so under a say word or a holder *big* leaves no trace, and no part is unused. It gives no wrong clash, since the name alone picks Azozon out.

**A kept reading that writes nothing.** `zazozon godozel vul.` is read as an empty verb list (`vul()`) with `godozel` an adjective on Azozon. The translator keeps the reading (`on(Id)`) and writes no claim, so it counts as kept in `npm run sweep` and never answers or clashes. The denial of a classification is another sentence, `zazozon godozel gul.` ([label-reach.md](../../grammar/intermediate/label-reach.md#classification-packaging)).

## Sketch

- **Who.** The say word itself is asserted (someone did agree), only its act is not. So the filler could be a first mention, `nm(Id, z)` with its `isa` and `detail` facts, shared by `Who` and the act's role; two readings of *a dog* are then two dogs, with or without details.
- **Named adjective.** Under a holder everything in the clause is the holder's ([holder.md](../../grammar/intermediate/holder.md#what-the-holder-covers)), so the adjective would be `view(H, isa(Name, Adj))`. Under a say word it describes the person and is no part of what is allowed.
- **Empty verb list.** Leave the reading out with a reason, as `…er` with no items and a verb is.

## Open questions

1. **Who under a say word.** (a) Leave it: one kind, one party. (b) Write the filler as a first mention shared by `Who` and the act. (c) Add a `fits` form on `Who`. **Recommendation:** (b), **medium**: it matches what a plain claim does, and (c) would make *a dog refuses* cover every described dog, which no one said.
2. **An adjective on a named thing under a wrap.** (a) Write it into the holder's view and leave it dropped under a say word, on purpose. (b) Claim it as the speaker's own `isa(Name, Adj)`. (c) Leave both dropped. **Recommendation:** (a), **medium**: it follows the holder rule as written; (b) would put a claim in the speaker's mouth inside someone else's view.
3. **`zazozon godozel vul.`** (a) Leave it out with a reason. (b) Give it a reading. **Recommendation:** (a), **high** for the solver: a reading that writes nothing should not count as kept. Whether the sentence should mean anything is a grammar question with no basis here to choose.
