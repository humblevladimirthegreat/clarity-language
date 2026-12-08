// The verdicts of word-reach.md (the word-reach family): a synthesis page that anchors no id, so each sentence is
// backed by a cite on the row that states its rule, or is noise or pending here (filled in P2 of grammar-tables-close).
// The page is not yet in `judged`: seven of its sentences are backed by cites the conductor adds to
// `joins/clauses.ts`, `joins/universals.ts` and `fill-ask.ts` (run-state R1, Cites).
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/word-reach.ts",
  constructions: [],
  prose: {
    judged: ["word-reach.md"],
    noise: [
      { anchor: "word-reach.md#word-reach", quote: "In English you often have to guess how far a word reaches: in *I doubt Azozon said the dog runs*, only context tells you whether you doubt the saying or the running.", why: "the *only* is about English, a contrast; no Ageben rule" },
      { anchor: "word-reach.md#reach-sizes", quote: "Watch the first word of each sentence below: `thevemem` is about Azozon walking only, and `yel` asks about both clauses.", why: "it narrates the two examples under it; the sentence before states the rule" },
      { anchor: "word-reach.md#reach-sizes", quote: "A channel on one of your statements carries to your later statements that have no channel of their own: in `zalazun thebam vudurul. zalazun veruvol.` the running is hearsay too, like the leaving.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "word-reach.md#earlier-covers-later", quote: "Watch which comes first below, *every dog* or the cat:", why: "it points at the examples; it states no rule" },
      { anchor: "word-reach.md#earlier-covers-later", quote: "With only one such word in the clause, its place changes nothing.", why: "a consequence of the order rule for readings (one frame has nothing to order against); no form is ruled out" },
      { anchor: "word-reach.md#earlier-covers-later", quote: "An ordinary adverb of how, when, or where never takes part.", why: "a reading claim (a plain adverb is in no scope order); no form is ruled out" },
      { anchor: "word-reach.md#earlier-covers-later", quote: "A few pairs keep one order wherever they sit, under one rule: **when only one order makes sense, place doesn't matter**.", why: "it names the rule the three fixed pairs below follow; each pair is its own pair row or exception (scope-profiles.ts), a reading" },
      { anchor: "word-reach.md#earlier-covers-later", quote: "`zazozon hual vowurol thohem blerulal.` *Azozon always walks if it rains* says that each time it rains, Azozon walks.", why: "the *always* glosses `hual`; the reading is the `hinge-occasion` exception (scope-profiles.ts); no form is ruled out" },
      { anchor: "word-reach.md#earlier-covers-later", quote: "FORMER covers a restrictor such as `hual`, though it comes after it: `zazozon hual vozuyel helam.` *Azozon always used to sing* (no claim about now, [a pattern that used to hold](residue-and-former.md#former-climate)).", why: "the *always* and *no* are the example's gloss; the order is FORMER's pair row over the restrictor, a reading" },
      { anchor: "word-reach.md#boxes", quote: "Knowing the kind tells you, for example, that your doubt about a report is never a doubt about the reported words.", why: "an illustration of the quote box (boundaries.ts), a reading; no form is ruled out" },
      { anchor: "word-reach.md#boxes", quote: "A dependent only fills a role in the main sentence.", why: "the scope of the main sentence's act and stance words, a reading; no form is ruled out" },
      { anchor: "word-reach.md#boxes", quote: "That includes every clause of a join and the dependents and islands inside it, but never a quote ([carrying a channel forward](evidentiality.md#carry-forward)).", why: "a reading claim about what a carried frame covers; no form is ruled out" },
      { anchor: "word-reach.md#whose-it-is", quote: "A word that is yours stays yours wherever it sits; only the words of the claim go to a holder or into the question.", why: "it sums up the owner table; each rule is its family's `remark` or `escapes.holder`, a reading" },
      { anchor: "word-reach.md#whose-it-is", quote: "It covers every word the holder owns, whether that word comes before it or after it.", why: "restates the `holder` family's `holderSeam`, a reading; no form is ruled out" },
      { anchor: "word-reach.md#whose-it-is", quote: "In a question, your remarks stay outside what is asked, so the listener answers only the claim.", why: "restates the families' `remark`; a reading claim" },
      { anchor: "word-reach.md#past-the-period", quote: "A call closed by a period reaches only its own turn, so in `yalazun. zazozon veruvol.` the call doesn't make the statement one that's said to Alazun ([what carries past a period](sentence-linkers.md#past-a-period)).", why: "a reading of a call closed by a period; no form is ruled out" },
      { anchor: "word-reach.md#past-the-period", quote: "Under *Read by*, only your own later statements read your frame, never someone else's.", why: "a reading claim about the carried frame (carry.ts); no form is ruled out" },
      { anchor: "word-reach.md#past-the-period", quote: "Under *Ends with*, every row ends at a goodbye.", why: "it sums up a table column; each cell is its own row or reading" },
      { anchor: "word-reach.md#past-the-period", quote: "It applies only to statements.", why: "a reading claim about which sentences take the carried frame; no form is ruled out" },
      { anchor: "word-reach.md#past-the-period", quote: "After the `yal` in `zalazun thebam vudurul. yal zalazun vezuvel.`, Alazun sleeping no longer rests on the report.", why: "the reading of a written-out statement word; no form is ruled out" },
      { anchor: "word-reach.md#past-the-period", quote: "“No.", why: "a fragment of an example's English gloss" },
      { anchor: "word-reach.md#past-the-period", quote: "A goodbye ends the conversation, so every row of the table ends there for the sentences after it, whoever says it and whatever was set before.", why: "it sums up the table's last column; each cell is its own row or reading" },
      { anchor: "word-reach.md#past-the-period", quote: "A quote also begins with nothing carried in: inside it, `-rth` and a hook on `-r` point back only within the quoted words, and your frame does not carry in.", why: "a reading; the reader agrees" },
      { anchor: "word-reach.md#intermediate-english-to-ageben", quote: "(only the goggles are a guess)", why: "a gloss note on a practice answer" },
      { anchor: "word-reach.md#intermediate-english-to-ageben", quote: "(only the skiing is in doubt)", why: "a gloss note on a practice answer" },
    ],
    pending: [
      { anchor: "word-reach.md#earlier-covers-later", quote: "An *every* phrase and a noun you mention for the first time take part in the same order, so you choose which covers which by moving one of them to the front.", why: "the order rule is the `binder` family's text-order cite (joins/universals.ts), which runs nothing; no row's witnesses hold the order of an *every* phrase and a first mention" },
      {
        anchor: "word-reach.md#reach-sizes",
        quote: "Such a word stays in its clause even when another clause is joined to it, while the act word at the start of the turn reaches every clause of the join.",
        why: "no field states it: a `boundaryCells` cell holds one `cite`, so the force family's join-member cell (boundaries.ts `member`, scope.ts `edgeFrames`) has no room for this quote",
      },
      {
        anchor: "word-reach.md#boxes",
        quote: "An aside lets in only a pronoun or another pointer back to earlier words.",
        why: "no field states it: the `aside` row blocks every boundary column, and what reaches in (a pointer, by its link) is no column",
      },
      {
        anchor: "word-reach.md#whose-it-is",
        quote: "A dependent with a seam word of its own switches the holder for that sentence only.",
        why: "no field states it: the `holder` family's `carries` has no field for where a carried holder stops (a dependent's own seam word)",
      },
    ],
  },
} satisfies GrammarFile;
