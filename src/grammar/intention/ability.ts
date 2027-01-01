// The rows of can-and-cant.md (the intention family): the ability frame family;
// what the engines do today (filled in P2 of grammar-tables-roles-intention).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/intention/ability.ts",
  families: [
    {
      family: "ability",
      anchor: "can-and-cant.md#ability",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      // Only the clause.md cite: a second cite would add a text anchor the hand profile (scope-profiles.ts) lacks.
      // `ability × intention` is named by the `intention` row (intention/core.ts).
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["attitude"] }],
      // The four forms of `FRAME_KEY_TABLE` (scope.ts), each with its reach and anchor there.
      forms: [
        { key: "lexReading:ability", reach: "clause", anchor: "can-and-cant.md#ability" },
        { key: "xFamily:ability", reach: "word", anchor: "can-and-cant.md#ability", note: "Inside the verb or adjective word; reaches that word's claim" },
        { key: "overlay:ability:adverb", reach: "clause", anchor: "can-and-cant.md#ability-fallback" },
        { key: "overlay:ability:nextDescriber", reach: "adjective", anchor: "can-and-cant.md#ability-fallback", note: "adjective reach" },
      ],
      boundaryColumn: "outerFrames",
    },
  ],
  constructions: [
    // ---- the ability vowel (`x` + vowel) ----
    {
      id: "word.xFamily.ability",
      shape: "word",
      summary: "ability (x + vowel); conversation-length bids reuse the same shape on a citation",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "ability" }],
      reads: { class: "frame:ability", family: "ability", classKey: "xFamily:ability", reach: "word" },
      // The realizer writes an ability vowel built into the verb as the verb's own word (`v-sing-able`, `verbWord`, terms.ts).
      prefer: { realize: "verbWord" },
      status: "allowed",
      cite: [
        { anchor: "can-and-cant.md#ability", quote: "It says whether someone can, or whether they can't just for now, not yet, or never, which English *can't* leaves unsaid." },
        { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x` says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u` is the settled end, *never*; `e` is the middle, *not yet*; and `o` is the passing end, *just for now*." },
        { anchor: "can-and-cant.md#can-xa", quote: "As a quality, the same word goes on `/ɡ/`: `zazozon gozuyexal` (*Azozon is able to sing*)." },
        // The user's decision 4 of 2026-12-23 (story solver-reading-rulings): a denied *can* never clashes with the act (row 61).
        { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "The *not* denies being able, so the sentence says no more than the weakest *can't*: it may be just for now." },
        { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "It doesn't clash with *Azozon sings*, and neither do *can't right now* and *can't yet*. *Can never* does clash with it." },
      ],
      agentText: [
        { anchor: "can-and-cant.md#ability", says: "can / can't goes inside the verb or adjective: root + `x`{data-form=form.wordMark.compoundSeam} + ability vowel + the word's usual ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} concrete, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume; the ending does not change the kind of can).", name: "can-can-t" },
        { anchor: "can-and-cant.md#ability", says: "Vowels: `xa`{data-form=form.wordMark.compoundSeam+form.vowelSeries.open} can; *can't* = the settled-to-passing scale on the vowel (knowing.md#settled-to-passing), in the order of `huvul` / `huvum` / `huvur`: `xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close} can never / impossible (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} end); `xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front} can't yet (the middle, the one to pick when unsure how lasting, knowing.md#when-unsure); `xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back} can't just for now, usually can (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} end).", name: "vowels-can-can" },
        { anchor: "can-and-cant.md#ability", says: "Contrast: `zazozon vozuyexal.` (can sing) vs `zazozon vozuyel.` (sings, which also answers *can he?* with yes); `zalazun vozuyexol.` (can't right now) vs `zalazun vozuyexel.` (can't yet) vs `zalazun vozuyexul.` (can never).", name: "contrast-can-sing" },
        { anchor: "can-and-cant.md#ability", says: "*So can I*: resume the verb and keep `x`{data-form=form.wordMark.compoundSeam} + vowel: `zazozon vowuroxal. zalazun vowuroxar.`; a plain resume drops the can.", name: "so-can-i" },
        { anchor: "can-and-cant.md#ability", says: "Denied, `zazozon vozuyexal vul.` = isn't able to sing, not saying which can't: no clash with a stated act (`zazozon vozuyel.`), as with `xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back} and `xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front}; `xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close} clashes with the act.", name: "denied-isn-t" },
      ],
      accept: [{ text: "zazozon vozuyexal.", teach: true }, { text: "zazozon gozuyexal.", teach: true }, "zazozon gayebexul.", { text: "zalazun vozuyexol.", teach: true }, { text: "zalazun vozuyexel.", teach: true }, { text: "zalazun vozuyexul.", teach: true }, { text: "zazozon vowuroxal. zalazun vowuroxar.", teach: true }, { text: "zalazun vozuyexam.", teach: true }, { text: "zazozon vozuyexal vul.", teach: true }],
      reject: [],
      // The same word as a quality: a verbless claim's one quality with the vowel reads as the verb with it (equal.ts),
      // and row 61 makes the two one ability (`asact`). The plain words stay apart, a quality against an act.
      same: [
        ["zazozon gozuyexal.", "zazozon vozuyexal."],
        ["zazozon gayebexul.", "zazozon vayebexul."],
        ["zazozon gozuyexal gul.", "zazozon vozuyexal vul."],
      ],
      differ: [
        ["zazozon vozuyexal.", "zazozon vozuyel."],
        ["zazozon vozuyexal vul.", "zazozon vozuyexul."],
        ["zazozon vozuyexal vul.", "zazozon vozuyel vul."],
        ["zalazun vozuyexol.", "zalazun vozuyexul."],
        ["zalazun vozuyexol.", "zalazun vozuyexel."],
        ["zazozon vowuroxal. zalazun vowuroxar.", "zazozon vowuroxal. zalazun vowuror."],
        ["zazozon gozuyexal.", "zazozon gozuyel."],
        ["zazozon gozuyel.", "zazozon vozuyel."],
      ],
    },
    // The scope stage gives `lexReading:ability` a frame only on `/h/` (`wordFrames`, scope.ts); see docs/meta/grammar-tables.md#rows.
    {
      id: "word.reading.ability",
      shape: "word",
      summary: "ability reading",
      slots: [{ set: "parser.WORD_READING_CONSTRUCTIONS", root: "ability" }],
      reads: { class: "frame:ability", family: "ability", classKey: "lexReading:ability", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "can-and-cant.md#ability", quote: "That vowel is the **ability vowel**." },
        { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x` into, write the special word **`oda`** with the same `x`, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." },
      ],
      accept: [{ text: "zazozon hodaxol.", teach: true }, { text: "zazozon vozuyexol.", teach: true }, { text: "zazozon dogozel wodaxam guzemel vayebel.", teach: true }, { text: "zazozon vozuyexal.", teach: true }],
      reject: [],
    },
    // A role compound takes ability only on `/ɡ/`: the word grammar gives no word on another letter (no rejection id).
    // The id → key map (`role.ability` → `xFamily:ability`) is code (classes.ts). The reader gives the role word's detail
    // the ability frame (`adjDetail`), which the normal reading gives `oda` on `/w/` before the plain role word too
    // (normalize.ts), and row 61 encodes a verbless claim's one as `able(V, isa(X, K))` (`predicateAbility`, translate-ability.ts).
    {
      id: "role.ability",
      shape: "word",
      summary: "role + ability: can be that role",
      taughtAt: "can-and-cant.md#can-be-role-ability",
      slots: [{ roles: ["adjective"], set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      reads: { class: "frame:ability", family: "ability", classKey: "xFamily:ability", reach: "word" },
      status: "allowed",
      cite: [
        { anchor: "can-and-cant.md#ability", quote: "That vowel is the **ability vowel**." },
        { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." },
      ],
      agentText: [
        { anchor: "can-and-cant.md#ability", says: "*Can be* a role: role compound on `/ɡ/` + `x`{data-form=form.wordMark.compoundSeam} + vowel + ending (`zalazun gwuzaruyoxam.`), `/ɡ/` only; reach `u`{data-form=form.vowelSeries.close} this once, `o`{data-form=form.vowelSeries.back} as a practice; `veduyoxal` can teach (the act) vs `gwozeduyoxal` can be a teacher (the role)." },
      ],
      accept: [{ text: "zalazun gwuzaruyoxam.", teach: true }, { text: "zazozon gwozeduyoxul.", teach: true }, "zalazun wodaxam gwuzaruyom."],
      reject: ["zazozon zwozeduyoxul vowurol.", "zazozon dwozeduyoxul vayebel."],
      same: [["zalazun gwuzaruyoxam.", "zalazun wodaxam gwuzaruyom."]],
      differ: [
        ["zalazun gwuzaruyoxam.", "zalazun gwuzaruyom."],
        ["zazozon gwozeduyoxal.", "zazozon veduyoxal."],
      ],
    },
    // ---- which letters take the ability vowel (`enforceWord`, enforce-word.ts) ----
    // The hostless root `oda` is `odaSlot`'s, not this row's: a guard in `enforceWord`.
    {
      id: "abilitySlot",
      shape: "word",
      rejection: "abilitySlot",
      seats: ["verb", "adjective"],
      status: "allowed",
      message: "ability (x + vowel) goes on /v/ or /ɡ/ only; name + x + vowel + -n is a conversation-length bid only as a citation or a /y/ call",
      messageAt: "can-and-cant.md#ability",
      cite: [
        { anchor: "can-and-cant.md#can-xa", quote: "The first letter stays `/v/` for an action or `/ɡ/` for a quality, and no separate word for *can* is needed." },
        { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." },
        { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." },
        { anchor: "can-and-cant.md#ability", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." },
      ],
      agentText: [
        { anchor: "can-and-cant.md#ability", says: "`/v/` for an action, `/ɡ/` for a quality; no separate word for can.", name: "for-action-for" },
        { anchor: "can-and-cant.md#ability", says: "Only a verb or adjective takes it (not a noun, a name or an `/h/` word, apart from the special word for *can* with no single verb).", name: "only-verb-or" },
        { anchor: "conversation-length.md#conversation-length", saidBy: "compounds.bidInClause (src/grammar/compounds.ts)" },
      ],
      accept: [{ text: "zazozon vozuyexal.", teach: true }, { text: "zazozon gozuyexal.", teach: true }, "zazozon hodaxol.", "zazozon dogozel wodaxam guzemel vayebel.", { text: "yalazuxon.", teach: true }],
      reject: [
        "zodozexal vowurol.",
        "zazozon dodozexal vayebel.",
        "zazozon bodozexal vahuyal.",
        "zuwexen vowurol.",
        "zazozon howuroxal.",
        "zazozon wowuroxal guzemel vayebel.",
        "zazozon vowurol thowuroxal.",
        "xowuroxal zazozon vowurol.",
        "yowuroxal zazozon vowurol.",
        "zalazun dazozoxon vayebel.",
      ],
    },
    // ---- the special word `oda` (`overlay.ability`, one member) ----
    {
      id: "overlay.ability.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.ability", root: "ability" }],
      hosted: [],
      reads: { class: "frame:ability", family: "ability", classKey: "overlay:ability:adverb", reach: "clause" },
      // Row 61 serves all four forms: this word, the vowel in the verb or in a `/ɡ/` quality (`word.xFamily.ability`) and
      // `oda` on `/w/` (`overlay.ability.nextDescriber`), which the normal reading (normalize.ts) gives the vowel built into its
      // adjective, and a verbless claim's one plain quality the verb's. The user's decisions of 2026-12-14
      // (ability-solver-row); the quality is a ruling of story rulings-knowing-frames (agent-rulings.tsv).
      solve: {
        fn: "abilityOf",
        rules: [
          { head: "holds(able(V, T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "term" },
          { head: "holds(able(open, T))", body: ["holds(T)", "abl(T)"], kind: "holds", trace: "able", when: "program" },
          // Whoever does the act with more said of it does the act (`zazozon vowurol han.`), so they can.
          { head: "holds(able(open, T))", body: ["holds(Q)", "abl(T)", "fits(T, Q)"], kind: "holds", trace: "able", when: "fuller" },
          { head: "clash(able(close, T))", body: ["holds(able(open, T))", "holds(able(close, T))"], kind: "clash", when: "program" },
          { head: "clash(able(close, T))", body: ["holds(able(back, T))", "holds(able(close, T))"], kind: "clash", when: "program" },
          { head: "clash(able(close, T))", body: ["holds(able(front, T))", "holds(able(close, T))"], kind: "clash", when: "program" },
          // `e` meets only a stated *can*: the *can* a stated act gives (`able`) would make *can't yet* clash with the act.
          { head: "clash(able(front, T))", body: ["holds(able(open, T))", "holds(able(front, T))", "fired(R, able(open, T))", "R != able"], kind: "clash", when: "program" },
          // A stated quality gives *can* of its verb form, as a stated act does (`zazozon gozuyel.`, `zazozon vozuyexal.`).
          { head: "holds(able(open, A))", body: ["holds(Q)", "asact(Q, A)"], kind: "holds", trace: "able", when: "quality" },
          // A denied *can* (`zazozon vozuyexal vul.`) says no more than the weakest *can't*, so a stated act neither gives
          // *can* of its act nor clashes with it; the act still meets *can never* (the user's decision 4 of 2026-12-23).
          { head: "unable(T)", body: ["on(Id)"], kind: "marker", when: "unable" },
          { head: "unable(T)", body: ["unable(Q)", "fits(Q, T)"], kind: "marker", when: "denied" },
          { head: "clash(able(close, T))", body: ["holds(T)", "unable(T)", "holds(able(close, T))"], kind: "clash", when: "denied" },
          { head: "clash(able(close, T))", body: ["holds(Q)", "fits(T, Q)", "unable(T)", "holds(able(close, T))"], kind: "clash", when: "deniedFuller" },
          { head: "clash(able(close, A))", body: ["holds(Q)", "asact(Q, A)", "unable(A)", "holds(able(close, A))"], kind: "clash", when: "deniedQuality" },
        ],
        table: {
          row: 61,
          title: "Can and can't: the ability vowel",
          keys: "`xFamily:ability` on the claim's verb, on an adjective detail and on a verbless claim's one role word, which the normal reading gives `oda` on `/w/` (`overlay:ability:nextDescriber`) too, and `overlay:ability:adverb` (frame:ability) as the reading's only frame",
          anchors: "`can-and-cant.md#ability`, `can-and-cant.md#ability-fallback`",
          program: "`holds(able(V, T)) :- on(Id).` and no `holds(T)`: an ability claims no act. A clause of an *and* join has the same rule (`zalazun vozuyexal xal zazozon vowurol.`), and a sentence that is another's term is `able(V, T)` in its place (`zazozon vezuyol balazun darl zahelan vozuyexal.`); in a condition, an *or* item or a step of a sequence it has no row. `V` is the ability vowel (`zazozon vozuyexul.`: `able(close,ozuye(z(azozo)))`); on an adjective the detail is `able(V, Adj)`, by the plain word (`zazozon dogozel guzemexal vayebel.` and `zazozon dogozel wodaxal guzemel vayebel.`: `dt(\"slot:adj\",able(open,\"guzemel\"))`), and on a name's adjective it gives no `isa(Name, Adj)`. With no verb `T` is `act(unnamed(Id), ..)`, an activity the reading does not name (`zazozon hodaxol.`: `able(back,act(unnamed(\"t:0.0\"),z(azozo)))`); `oda` on `/v/` alone (`zazozon vodaxol.`) reads as on `/h/` and is the same term. A resumed `oda` word on `-r` is its antecedent's activity again, by the resume link (`anaphor:content`) to the latest `oda` word with its stem, the ability vowel included (`zazozon hodaxol. zalazun hodaxor.`: `act(unnamed(\"t:0.0\"),z(alazu))` in the second); after an antecedent that names its activity (`hodaxol dodozel vowurol`) it stays left. A program with one also gets `holds(able(open, T)) :- holds(T), abl(T).`, one `abl(T)` fact per act an ability term names, the same from a claim that says more of the act (`zazozon vowurol han.` answers `zazozon vowurol hodaxal?`; `holds(able(open, T)) :- holds(Q), abl(T), fits(T, Q).`, written when the log has such a claim), and the clashes `u` against `a`, `o` and `e`, and `e` against a stated `a` (`fired(R, ..)`, `R != able`), so `o` and `e` never clash with a stated act, nor `e` with the *can* that act gives. A denied *can*, the vowel's word the one item of the claim's one `u` list, is row 2's denial of the ability, `holds(neg(able(V, T))) :- on(Id).` (`zazozon vozuyexal vul.`: `neg(able(open,ozuye(z(azozo))))`; `zazozon gozuyexal gul.` is the same reading, and `zalazun gwuzaruyoxam gum.` gives `neg(able(open,isa(alazu,aruyo)))`). It also marks its act, `unable(T) :- on(Id).`, and in a program with one the two rules by which a stated act or quality gives *can* have `not unable(T)`, so *not able* never clashes with doing it, while the act still clashes with `u` (`clash(able(close, T)) :- holds(T), unable(T), holds(able(close, T)).`). A verbless claim whose one predicate is a role word with the ability vowel, or `oda` on `/w/` before one, is `able(V, isa(X, K))` (`zalazun gwuzaruyoxam.`: `able(open,isa(alazu,aruyo))`). The row reads the normal reading (`equal-readings.md#the-normal-pass`), so one whose predicate is a plain `/ɡ/` quality with the vowel, or `oda` on `/w/` before one, is its verb form (`zazozon gozuyexal.` and `zazozon wodaxal gozuyel.`: `able(open,ozuye(z(azozo)))`, as `zazozon vozuyexal.`), and the two spellings of an adjective's ability are one term. A stated quality gives *can* of its verb form, as a stated act does: `asact(Q, A).` per ability term on a verb with only a doer and its quality claim (`asact(isa(azozo,ozuye),ozuye(z(azozo))).`) and `holds(able(open, A)) :- holds(Q), asact(Q, A).`, so `zazozon gozuyel.` answers `zazozon vozuyexal?` in either spelling. Any other frame beside the ability, a carried frame and any other list claim stay left, and so does a quality with the vowel in a list of several (`zazozon gozuyexal gelazem gal.`)",
        },
      },
      truth: [
        { says: "{A} {P} hodaxal.", truth: { fact: "able", who: "A", claim: { does: "P", who: "A" } }, asks: { truth: { some: [{ does: "P", who: "A" }, { fact: "able", who: "A", claim: { does: "P", who: "A" } }] }, cite: { anchor: "can-and-cant.md#ability", quote: "If Azozon sings, he can sing, so that sentence also answers *Can Azozon sing?* with *yes*." } }, cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x` into, write the special word **`oda`** with the same `x`, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades. That lets you say *can* / *can't* without naming the activity in that word." } },
        { says: "{A} {P} hodaxol.", truth: { fact: "cantForNow", who: "A", claim: { does: "P", who: "A" } }, cite: { anchor: "can-and-cant.md#ability", quote: "It says whether someone can, or whether they can't just for now, not yet, or never, which English *can't* leaves unsaid." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x` into, write the special word **`oda`** with the same `x`, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." },
        { anchor: "can-and-cant.md#ability-fallback", quote: "Put the rest of the clause around `hodaxol`, and the *can't* covers the whole sentence, so an activity that takes more than one root (*walk the dog*) is said this way too:" },
        // A ruling of story rulings-realizer-gaps (agent-rulings.tsv): `-r` on the hostless root is the resume it is on a
        // verb, and the gloss marks it (`h-←ABIL-unable-temporary`, `abilityReadingPieces`).
        { anchor: "can-and-cant.md#ability-fallback", quote: "With `-r`, the special word [resumes](pronouns.md#resume-r) an earlier one, as `vowuroxar` resumes a verb: it is the same activity, still not named." },
        { anchor: "can-and-cant.md#ability", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*.", exceptionTo: "abilitySlot" },
      ],
      agentText: [
        { anchor: "can-and-cant.md#ability-fallback", says: "no single root to carry the can / can't (the activity takes more than one root, a bare can't, or the can covers the whole sentence) → special word `oda` (ABIL) + `x`{data-form=form.wordMark.compoundSeam} + ability vowel + ending, as on a verb: on `/h/` when it is about the whole clause (`zazozon hodaxol.` = Azozon can't right now; a multi-root activity and a whole-sentence can't are the same construction, `hodaxol` over the clause: `zazozon hodaxol dodozel vowurol.` = Azozon can't walk the dog right now), or on `/w/` immediately before the adjective it grades (`zazozon dogozel wodaxam guzemel vayebel.` = sees a cat that can be sleepy; without it, `zazozon dogozel guzemel vayebel.` = sees a sleepy cat); or on `/v/` in the verb's place, the same as `/h/` (`zazozon vodaxol.` = `zazozon hodaxol.`).", name: "no-single-root" },
        { anchor: "can-and-cant.md#ability-fallback", says: "Contrast: `zazozon vozuyexol.` names the activity (can't sing right now); `hodaxol` names none.", name: "contrast-names-activity" },
      ],
      noTeaching: {
        "can-and-cant.md#ability": "names the special word the rule leaves out; the section on no single verb shows it",
      },
      accept: [
        { text: "zazozon hodaxol.", teach: true },
        { text: "zazozon hodaxol dodozel vowurol.", teach: true },
        "hodaxol zazozon.",
        "zazozon hodaxol. zalazun hodaxor.",
      ],
      differ: [
        ["zazozon hodaxol. zalazun hodaxor.", "zazozon hodaxol. zalazun hodaxol."],
        ["zazozon hodaxol.", "zazozon vozuyexol."],
      ],
      reject: [],
    },
    {
      id: "overlay.ability.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.ability", root: "ability" }],
      reads: { class: "frame:ability", family: "ability", classKey: "overlay:ability:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [{ anchor: "can-and-cant.md#ability-fallback", quote: "Like a [mood word on `/w/`](/already-still-yet#stage-of-change), `wodaxam` immediately before `guzemel` (*sleepy*) covers only that adjective:" }],
      agentText: [
        { anchor: "can-and-cant.md#ability-fallback", saidBy: "overlay.ability.adverb#no-single-root" },
      ],
      accept: [{ text: "zazozon dogozel wodaxam guzemel vayebel.", teach: true }],
      reject: [],
      differ: [["zazozon dogozel wodaxam guzemel vayebel.", "zazozon dogozel guzemel vayebel."]],
    },
    // `oda` on `/v/` alone is the clause's ability, as on `/h/`: the scope stage files it under `overlay:ability:adverb`
    // (`hostlessAbilityVerb`, scope.ts) and the reader gives the clause no verb (read.ts), so row 61 encodes it as
    // `hodaxol` (the user's decision 6 of grammar-rulings, 2026-12-15).
    {
      id: "overlay.ability.verb",
      shape: "word",
      slots: [{ roles: ["verb"], set: "overlay.ability", root: "ability" }],
      reads: { class: "frame:ability", family: "ability", classKey: "overlay:ability:adverb", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "can-and-cant.md#ability-fallback", quote: "On `/v/`, in the verb's place, `oda` says the same as on `/h/`:" },
        { anchor: "can-and-cant.md#ability-fallback", quote: "With `-r`, the special word [resumes](pronouns.md#resume-r) an earlier one, as `vowuroxar` resumes a verb: it is the same activity, still not named." },
      ],
      agentText: [
        { anchor: "can-and-cant.md#ability-fallback", saidBy: "overlay.ability.adverb#no-single-root" },
        { anchor: "can-and-cant.md#ability-fallback", says: "With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it resumes an earlier `oda` word, as `vowuroxar` resumes a verb: the same activity, still not named (`zazozon vodaxol. zalazun vodaxor.` = Azozon can't right now, and neither can Alazun)." },
      ],
      accept: [{ text: "zazozon vodaxol.", teach: true }, { text: "zazozon vodaxol. zalazun vodaxor.", teach: true }],
      reject: [],
      same: [
        ["zazozon vodaxol.", "zazozon hodaxol."],
        ["zazozon vodaxol. zalazun vodaxor.", "zazozon hodaxol. zalazun hodaxor."],
      ],
      differ: [["zazozon vodaxol.", "zazozon vozuyexol."]],
      choose: [
        { anchor: "can-and-cant.md#ability-fallback", picks: [{ form: "the verb itself", when: "one root is enough" }] },
      ],
    },
    // Which letters take `oda` (`enforceWord`, enforce-word.ts): the three above. A bid's shape (`odaxon.`, `yodaxon.`)
    // makes it a name, which no letter of the row matches.
    {
      id: "odaSlot",
      shape: "word",
      rejection: "odaSlot",
      seats: ["adverb", "nextDescriber", "verb"],
      status: "allowed",
      message: "the special word oda (ABIL) goes on /h/, /w/ or /v/ only, never as a name",
      messageAt: "can-and-cant.md#ability-fallback",
      cite: [{ anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }],
      agentText: [
        { anchor: "can-and-cant.md#ability-fallback", template: "letters", name: "letters" },
      ],
      accept: [{ text: "zazozon hodaxol.", teach: true }, { text: "zazozon dogozel wodaxam guzemel vayebel.", teach: true }, { text: "zazozon vodaxol.", teach: true }],
      reject: ["zodaxol vowurol.", "zazozon dodaxol vayebel.", "zazozon thodaxol vowurol.", "zazozon godaxal.", "odaxon.", "yodaxon."],
    },
    // Which endings `oda` takes (`enforceWord`, enforce-word.ts): `-l`, `-m` and `-r` on each of its three letters, never
    // `-n` (the user's ruling of story rulings-replies-ability-restrictors, 2026-12-20) nor any other ending: `-ln`, `-rl`,
    // `-rm`, `-rn` and `-rth` (story grammar-follow-ups-2026-12-22).
    {
      id: "odaEnding",
      shape: "word",
      rejection: "odaEnding",
      slots: [{ endings: ["named", "nameInstance", "standInLocked", "standInOpen", "standInNamed", "standInBack"] }],
      slotsList: "rejected",
      status: "allowed",
      message: "the special word oda (ABIL) ends in -l, -m or -r, never -n",
      messageAt: "can-and-cant.md#ability-fallback",
      cite: [{ anchor: "can-and-cant.md#ability-fallback", quote: "Its ending is `-l`, `-m` or `-r`, and works as a verb's does." }],
      agentText: [
        { anchor: "can-and-cant.md#ability-fallback", template: "endings", name: "endings" },
      ],
      accept: ["zazozon hodaxal.", "zazozon dogozel wodaxam guzemel vayebel.", { text: "zazozon vodaxol. zalazun vodaxor.", teach: true }],
      reject: [
        "zazozon hodaxan.",
        "zazozon vodaxan.",
        "zazozon dogozel wodaxan guzemel vayebel.",
        "zazozon hodaxarn.",
        "zazozon hodaxarl.",
        "zazozon hodaxarm.",
        "zazozon vodaxarl.",
        "zazozon dogozel wodaxarm guzemel vayebel.",
      ],
    },
    // ---- intention adverbs ----
    // `TOKEN_TABLE.clauseAdverb` (classes.ts) names ability's class key for every intention adverb (try, a say word,
    // RESIDUE, FORMER); the frame each opens comes from its overlay id (docs/meta/grammar-tables.md#rows).
    {
      id: "token.clauseAdverb",
      shape: "word",
      summary: "intention adverb on /h/ (hostless ability, try, a say word, RESIDUE, FORMER): covers the whole clause like a /th/ word",
      slots: [{ roles: ["adverb"] }],
      reads: { class: "frame:ability", family: "ability", classKey: "overlay:ability:adverb", reach: "clause" },
      // The realizer writes it as MAY or a channel, after the roles and before the verb, in the order the words cover each
      // other (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late" },
      status: "allowed",
      cite: [
        { anchor: "can-and-cant.md#ability-fallback", quote: "Sometimes English *can* / *can't* is not about one named verb or quality: the activity takes more than one root, you want a bare *can't*, or the *can* covers the whole sentence." },
        { anchor: "can-and-cant.md#intention-adverbs", quote: "Some `/h/` words are about the whole claim instead, as a [stance](clause.md#stance-th) is, and these are called **intention adverbs**." },
        { anchor: "can-and-cant.md#intention-adverbs", quote: "You may put an intention adverb anywhere in the sentence, and here it comes first:" },
      ],
      agentText: [
        { anchor: "can-and-cant.md#intention-adverbs", says: "intention adverb = an `/h/` word about the whole claim, as a stance is; an ordinary adverb tells how, when or where the action happens (`zazozon hadurom vowurol.` = Azozon walks hastily).", name: "intention-adverb-word" },
        { anchor: "can-and-cant.md#intention-adverbs", says: "`hodaxol` is an intention adverb: Azozon can't, no verb named.", name: "is-intention-adverb" },
        { anchor: "can-and-cant.md#intention-adverbs", says: "It may sit anywhere in the sentence: alone, its place changes nothing (`hodaxol zazozon.` = `zazozon hodaxol.`); next to another word about the whole claim, the earlier of the two covers the later.", name: "it-may-sit" },
      ],
      accept: [{ text: "zazozon hodaxol.", teach: true }, { text: "hodaxol zazozon.", teach: true }, "zalazun haram vudurul.", "zazozon havem hodaxol.", "zazozon hawum hodaxol.", "zazozon thabem hodaxol.", "zazozon thomal hodaxol."],
      reject: [],
      same: [["hodaxol zazozon.", "zazozon hodaxol."], ["zazozon havem hodaxol.", "zazozon havem vodaxol."], ["zazozon thabem hodaxol.", "zazozon thabem vodaxol."]],
    },
    // ---- reservations ----
    // § Role compounds: ability on another letter.
    {
      id: "reserved.abilitySlot",
      shape: "word",
      complementOf: "abilitySlot",
      status: "open",
      note: "*Can* belongs to an act or a quality, and a noun, a name, a pronoun, an adverb, a degree, a stance, a topic or a call is none of those.",
      advice: "Put *can* in the verb or adjective (`vozuyexal`), or use `hodaxal` on `/h/` or `wodaxam` on `/w/` when no single root names it.",
      site: "can-and-cant.md#ability",
      accept: ["zazozon vozuyexal.", "zazozon hodaxol."],
      reject: [
        "zodozexal vowurol.",
        "zazozon wowuroxal guzemel vayebel.",
        "zazozon dodozexal vayebel.",
        "zazozon bodozexal vahuyal.",
        "zuwexen vowurol.",
        "zazozon howuroxal.",
        "zazozon vowurol thowuroxal.",
        "xowuroxal zazozon vowurol.",
        "yowuroxal zazozon vowurol.",
      ],
    },
    // The user's decision 6 of grammar-rulings (2026-12-15): `oda` on any letter but `/h/`, `/w/` and `/v/`, or as a name.
    {
      id: "reserved.odaSlot",
      shape: "word",
      complementOf: "odaSlot",
      status: "open",
      note: "`oda` stands in for a verb that is missing, and a noun, a name, a quality or a stance that *can* has no reading yet.",
      advice: "Use `hodaxal` over the whole clause, `vodaxal` in the verb's place, or `wodaxam` right before an adjective.",
      site: "can-and-cant.md#ability-fallback",
      accept: ["zazozon hodaxol.", "zazozon vodaxol."],
      reject: ["zodaxol vowurol.", "zazozon dodaxol vayebel.", "zazozon bodaxol vahuyal.", "zazozon godaxal.", "zazozon thodaxol vowurol.", "xodaxal zazozon vowurol.", "yodaxal zazozon vowurol.", "odaxon."],
    },
    // The user's ruling of story rulings-replies-ability-restrictors (2026-12-20): `-n` on `oda`, on all three letters; and
    // every other ending but `-l`, `-m` and `-r` (story grammar-follow-ups-2026-12-22).
    {
      id: "reserved.odaEnding",
      shape: "word",
      complementOf: "odaEnding",
      slots: [{ endings: ["named", "nameInstance", "standInLocked", "standInOpen", "standInNamed", "standInBack"] }],
      slotsList: "rejected",
      status: "open",
      note: "`oda` names no activity: `-n` would make it the name of one and a stand-in ending (`-rl`, `-rm`, `-rn`) a stand-in for one, and neither has a reading yet.",
      advice: "End `oda` in `-l`, `-m` or `-r` (`hodaxal`), or name the activity with its own verb.",
      site: "can-and-cant.md#ability-fallback",
      accept: ["zazozon hodaxal.", "zazozon vodaxol."],
      reject: ["zazozon hodaxan.", "zazozon vodaxan.", "zazozon dogozel wodaxan guzemel vayebel.", "zazozon hodaxarn.", "zazozon hodaxarl.", "zazozon hodaxarm."],
    },
    // § Vowel series and tone marks, the ability half: two vowels after ability `x` fail in the word grammar.
    {
      id: "reserved.abilityStackedVowel",
      shape: "word",
      noWord: true,
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["verb", "adjective", "adverb"] },
          { optional: { seq: [{ name: "w", set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", set: "form.vowelSeries" }, { name: "part", set: "form.roleLetter", notJobs: ["verb"] }] } },
          { name: "ROOT", root: true },
          { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 },
          { name: "ability", set: "form.wordMark", jobs: ["compoundSeam"] },
          { repeat: { name: "vowel", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, min: 2, max: 2 },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      status: "open",
      note: "Two vowels after ability `x` are not guessable (*can again*? *it depends*?): *it depends* is MAY or a sentence, and *can again* is `xa` plus a sentence.",
      advice: "Write one ability vowel after `x`, and say *again* or *it depends* in a sentence of its own.",
      site: "can-and-cant.md#can-t-xe-xo-xu",
      accept: ["zazozon vozuyexal.", "zazozon hodaxol."],
      reject: ["zazozon vozuyexual.", "zazozon vozuyexuam.", "zazozon gozuyexual.", "zazozon hodaxual."],
    },
  ],
  prose: {
    judged: ["can-and-cant.md"],
    noise: [
      { anchor: "can-and-cant.md#can-and-cant", quote: "Ageben puts English *can* and *can't* inside the verb or adjective: after the root you write `x` and a vowel, and the vowel also says whether a *can't* is for now, not yet, or never.", why: "the page's introduction; *never* names a vowel's meaning, and #can-xa and #can-t-xe-xo-xu state the rule" },
      { anchor: "can-and-cant.md#can-and-cant", quote: "When no single root names the activity, the special word `oda` takes the same `x` and vowel instead.", why: "the page's introduction to #ability-fallback, which states the rule (overlay.ability.adverb)" },
      { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "(cue: `u` ≈ never, `e` ≈ not yet, `o` ≈ a dip)", why: "a cue; *never* names the vowel's meaning, which the section's scale sentence states" },
      { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "Put `e` or `u` in its place, and the sentence says *not yet* or *never*:", why: "*never* names the vowel's meaning in an example's lead-in, not a rule" },
      { anchor: "can-and-cant.md#beginner-ageben-to-english", quote: "*Ahelan can never run.*", why: "a Practice answer, an English gloss" },
      { anchor: "can-and-cant.md#beginner-pick-one", quote: "**`xo`** is *can't, just for now*; **`xu`** is *can never*.", why: "a Practice answer restating #can-t-xe-xo-xu" },
      { anchor: "can-and-cant.md#beginner-fix-it", quote: "With one named verb, say *can* inside it with **`x`** and **`a`**; **`hodaxal`** is for a *can* with no single verb.", why: "a Practice answer restating #can-xa and #ability-fallback" },
    ],
    pending: [],
  },
  claimedPages: ["can-and-cant.md"],
  claims: [
    { cite: { anchor: "can-and-cant.md#can-and-cant", quote: "When no single root names the activity, the special word `oda` takes the same `x`{data-form=form.wordMark.compoundSeam} and vowel instead." }, works: "zazozon ….", fill: [{ group: "abilityWord", as: "verb", only: [{ said: "the special word `oda`", leftRoots: ["oda"] }] }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "The first letter stays `/v/` for an action or `/ɡ/` for a quality, and no separate word for *can* is needed." }, works: "zazozon ….", fill: [{ group: "abilityWord", as: "verb", only: [{ said: "*can*", stanceVowel: ["open"] }] }, { group: "abilityWord", as: "adjective", only: [{ said: "*can*", stanceVowel: ["open"] }] }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "The first letter stays `/v/` for an action or `/ɡ/` for a quality, and no separate word for *can* is needed." }, given: "zazozon ….", follows: "zazozon hodaxal vozuyel.", fill: [{ roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["open"], endings: ["concrete"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["ozuye"], stanceVowel: ["open"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "The first letter stays `/v/` for an action or `/ɡ/` for a quality, and no separate word for *can* is needed." }, refused: "z… vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare", only: [{ said: "*can*", stanceVowel: ["open"] }] }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "The first letter stays `/v/` for an action or `/ɡ/` for a quality, and no separate word for *can* is needed." }, refused: "zazozon d… vayebel.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare", only: [{ said: "*can*", stanceVowel: ["open"] }] }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "The first letter stays `/v/` for an action or `/ɡ/` for a quality, and no separate word for *can* is needed." }, refused: "zazozon h… vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare", only: [{ said: "*can*", stanceVowel: ["open"] }] }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, works: "zazozon ….", fill: [{ group: "abilityWord", as: "verb" }, { group: "abilityWord", as: "adjective" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "z… vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "zazozon d… vayebel.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "zazozon b… veruvol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "zazozon vezuvel ael bl….", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "zazozon h… vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "zazozon w… gelazem vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "zazozon th… vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "x… zazozon vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "y…. zazozon vowurol.", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, refused: "z… vowurol.", by: "abilitySlot", fill: [{ roles: [], leftRoots: ["azozo"], stanceVowel: ["open"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#can-xa", quote: "Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*." }, works: "zazozon … vowurol.", fill: [{ group: "abilityWord", as: "adverb" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, works: "zazozon gwuz….", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, works: "zazozon gwoz….", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, works: "zazozon ….", fill: [{ group: "roleCompound", as: "adjective" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zwuz… vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon dwuz… vayebel.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vezuyol bwuz….", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vwuz….", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vowurol hwuz….", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon thwuz… vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon wwuz… gelazem vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "ywuz… zazozon vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vowurol. xwuz… zalazun veruvol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zwoz… vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon dwoz… vayebel.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vezuyol bwoz….", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vwoz….", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vowurol hwoz….", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon thwoz… vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon wwoz… gelazem vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "ywoz… zazozon vowurol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vowurol. xwoz… zalazun veruvol.", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-be-role-ability", quote: "This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification))." }, refused: "zazozon vowurol hewem blwuz….", by: "noWord", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, works: "zazozon ….", fill: [{ group: "abilityWord", as: "verb", only: [{ said: "the vowel after `x`", stanceVowel: ["close", "front", "back"] }] }, { group: "abilityWord", as: "adjective", only: [{ said: "the vowel after `x`", stanceVowel: ["close", "front", "back"] }] }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, works: "zazozon vozuyel ….", fill: [{ group: "stageWord", as: "adverb", only: [{ root: "uvu" }] }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, given: "zazozon ….", notFollows: "zazozon vozuyel.", answer: "no", yesFrom: "zazozon vozuyel.", fill: [{ roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["close"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, given: "zazozon ….", notFollows: "zazozon vozuyexal.", answer: "no", yesFrom: "zazozon vozuyexal.", fill: [{ roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["close"], endings: ["concrete"], reading: ["ability"], plural: false }, { roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["front"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, given: "zazozon ….", notFollows: "zazozon vozuyexul.", answer: "no", yesFrom: "zazozon vozuyexul.", fill: [{ roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["front"], endings: ["concrete"], reading: ["ability"], plural: false }, { roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["back"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, given: "zazozon vozuyexel.", notFollows: "zazozon ….", answer: "unknown", yesFrom: "zazozon ….", fill: [{ roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["back"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, given: "zazozon vozuyexol.", notFollows: "zazozon ….", answer: "unknown", yesFrom: "zazozon ….", fill: [{ roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["front"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, untestable: "Which vowel is the more settled, and that the stage words run in the same order: no question of the solver asks how settled an inability or a stage is." },
    { cite: { anchor: "can-and-cant.md#can-t-xe-xo-xu", quote: "For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*." }, untestable: "That `o` says *can't*: it leaves open the *can* of other times and, as `e` does, the singing itself, so it rules out neither, and the solver does not yet answer that *isn't able to* (`vozuyexal vul`) follows from it." },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, works: "zazozon ….", fill: [{ group: "abilityWord", as: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, works: "zazozon … dodozel vowurol.", fill: [{ group: "abilityWord", as: "adverb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, works: "zazozon dogozel … guzemel vayebel.", fill: [{ group: "abilityWord", as: "nextDescriber" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, refused: "zazozon dogozel guzemel … vayebel.", by: "wNoHost", fill: [{ group: "abilityWord", as: "nextDescriber" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, given: "zazozon … vozuyel.", follows: "zazozon vozuyexol.", fill: [{ roles: ["adverb"], leftRoots: ["oda"], stanceVowel: ["back"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, given: "zazozon ….", follows: "zazozon hodaxol vozuyel.", fill: [{ roles: ["verb"], leftRoots: ["ozuye"], stanceVowel: ["back"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, given: "zazozon … dodozel vowurol.", notFollows: "zazozon dodozel vowurol.", answer: "no", yesFrom: "zazozon dodozel vowurol.", fill: [{ roles: ["adverb"], leftRoots: ["oda"], stanceVowel: ["close"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades." }, given: "zazozon dogozel … guzemel vayebel.", notFollows: "zazozon dogozel guzemel vayebel.", answer: "unknown", yesFrom: "zazozon dogozel guzemel vayebel.", fill: [{ roles: ["nextDescriber"], leftRoots: ["oda"], stanceVowel: ["open"], endings: ["abstract"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "Like a [mood word on `/w/`](/already-still-yet#stage-of-change), `wodaxam` immediately before `guzemel` (*sleepy*) covers only that adjective:" }, works: "zazozon dogozel … guzemel vayebel.", fill: [{ roles: ["nextDescriber"], leftRoots: ["oda"], stanceVowel: ["open"], endings: ["abstract"], reading: ["ability"], plural: false }, { group: "stageWord", as: "nextDescriber" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "Like a [mood word on `/w/`](/already-still-yet#stage-of-change), `wodaxam` immediately before `guzemel` (*sleepy*) covers only that adjective:" }, given: "zazozon dogozel … guzemel vayebel.", follows: "zazozon dogozel vayebel.", fill: [{ roles: ["nextDescriber"], leftRoots: ["oda"], stanceVowel: ["open"], endings: ["abstract"], reading: ["ability"], plural: false }, { group: "stageWord", as: "nextDescriber" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "Like a [mood word on `/w/`](/already-still-yet#stage-of-change), `wodaxam` immediately before `guzemel` (*sleepy*) covers only that adjective:" }, given: "zazozon dogozel … guzemel vayebel.", notFollows: "zazozon dogozel guzemel vayebel.", answer: "unknown", yesFrom: "zazozon dogozel guzemel vayebel.", fill: [{ roles: ["nextDescriber"], leftRoots: ["oda"], stanceVowel: ["open"], endings: ["abstract"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, works: "zazozon … vowurol.", fill: [{ group: "abilityWord", as: "adverb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, works: "zazozon dogozel … guzemel vayebel.", fill: [{ group: "abilityWord", as: "nextDescriber" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, works: "zazozon ….", fill: [{ group: "abilityWord", as: "verb", only: [{ said: "The special word", leftRoots: ["oda"] }] }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, refused: "zodaxal ….", by: "odaSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, refused: "zazozon dodaxem ….", by: "odaSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, refused: "zazozon bodaxor ….", by: "odaSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, refused: "zazozon godaxum ….", by: "odaSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, refused: "zazozon thodaxar ….", by: "odaSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, refused: "xodaxel zazozon ….", by: "odaSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, refused: "yodaxol. zazozon ….", by: "odaSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "can-and-cant.md#ability-fallback", quote: "The special word takes only these three letters, `/h/`, `/w/` and `/v/`." }, untestable: "Each vowel and ending of the special word on each refused letter: without its letter it is no word, so no gap takes it. Each letter has one form of it, all the vowels and endings between them, and the verb only fills out the sentence." },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "can-and-cant.md#ability", order: ["word.xFamily.ability#can-can-t", "abilitySlot#for-action-for", "abilitySlot#only-verb-or", "word.xFamily.ability#vowels-can-can", "word.xFamily.ability#contrast-can-sing", "word.xFamily.ability#so-can-i", "word.xFamily.ability#denied-isn-t", "role.ability", "word.xFamily.sake (src/grammar/sakes/core.ts)"] },
      { anchor: "can-and-cant.md#ability-fallback", order: ["overlay.ability.adverb#no-single-root", "odaSlot#letters", "odaEnding#endings", "overlay.ability.verb", "overlay.ability.adverb#contrast-names-activity", "choose overlay.ability.verb", "hostedJob (src/grammar/knowing/core.ts)"] },
      { anchor: "can-and-cant.md#intention-adverbs", order: ["token.clauseAdverb#intention-adverb-word", "token.clauseAdverb#is-intention-adverb", "token.clauseAdverb#it-may-sit"] },
    ],
  },
} satisfies GrammarFile;
