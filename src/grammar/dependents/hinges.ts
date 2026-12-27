// The rows of the hinge part of dependents.md and more-hinges.md (the dependents family): the clause hinges; what the
// engines do today (filled in P3 of grammar-tables-speech-dependents).
//
// The hinge family row, with its forms `overlay:clause_hinge:stance`, `:adjective` and `:adverb`, is in hinge.ts. Here: one word row per
// hinge overlay this file's pages anchor, the two retired hinge shapes, and the time hinges' class keys. A time hinge's
// key drops its role letter (`overlay:clause_hinge:*:after`, `overlayClassKey` in src/interpret/classes.ts), so the
// `/h/` and `/ɡ/` rows of one time root read the same key, and each cites that key's hand anchor (`dependents.md#hinges`)
// first. No overlay set holds exactly the time roots (`overlay.clauseHinge` has 24 members), so each root has its row, bar a
// folded group (`members`, grammar-tables.md#rows) where two roots differ only in their cites and witnesses.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/dependents/hinges.ts",
  constructions: [
    // ---- the `/th/` hinges (dependents.md#hinges, #so-that) ----
    {
      id: "overlay.because.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "because" }],
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      solve: {
        fn: "nounCondition",
        table: {
          row: 21,
          title: "A `bl-` noun as a `/th/` hinge's condition",
          keys: "`overlay:clause_hinge:stance` (frame:hinge)",
          anchors: "`because-and-iff.md#choosing-a-hinge`",
          program: "Rows 5 to 7 and 10 with the noun as its kind K, matched as *there is K* (`zazozon vowurol thahum blerulal.`: `holds(erula)`, `holds(cause(erula, owuro(z(azozo))))`). A `bl-` name is the named event, as row 59's obstacle: the outcome and `cause(C, O)` with the name as C, and no claim that the name is there (`zazozon vowurol thahum blalazun.`: `holds(cause(alazu, owuro(z(azozo))))`). A word that takes something back right before a *because* (`waburom thahum`, *almost*), over a clause or a noun, holds back the link and its `fault` / `share` marker: each is claimed as `hedged(Name, L)` and waits on the gate `{ maybe(Id) } :- on(Id).`, and the outcome and the condition stay claimed (`zahelan vudurul waburom thahum blerulal.`: `holds(hedged(partly, cause(erula, uduru(z(ahela)))))`). Beside MAY, a denial, another hinge, a restrictor or an *or* list it stays left",
        },
      },
      truth: [
        { says: "{A} {P} thahum blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "reason", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } }] }, cite: { anchor: "because-and-iff.md#choosing-a-hinge", quote: "With `thahum`, you state that Alazun sleeps and give it as the reason:" } },
        { says: "{A} {P} thomam thahum blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { may: { fact: "reason", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } } }] }, cite: { anchor: "word-reach.md#earlier-covers-later", quote: "MAY right before a *because* or *although* hinge covers less than *text* order gives it: only the link, and not the two claims the hinge joins." } },
        { says: "{A} {P} waburom thahum blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "partly", claim: { fact: "reason", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } } }, { open: { fact: "reason", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } } }] }, cite: { anchor: "longer-chains.md#complex-chaining", quote: "Right before `thahum` (*because*) or `thezem` (*although*), it hedges only the link between the two facts." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "The pair goes last in the main sentence for the same reason [`darl` does](#dependent-clauses): the sentence `blarl` stands for comes right after it." },
        { anchor: "dependents.md#hinges", quote: "A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it." },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "A name right after the hinge is a named event or place (a storm, a city), so `thahum blalazun` never means the person Alazun." },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "MAY right before the hinge [hedges only the link](/fault#fault), so the outcome would stay a fact." },
        { anchor: "word-reach.md#earlier-covers-later", quote: "MAY right before a *because* or *although* hinge covers less than *text* order gives it: only the link, and not the two claims the hinge joins." },
        { anchor: "longer-chains.md#complex-chaining", quote: "A `/w/` word can hedge the relation too, as `waburom` (*sort of*) does." },
        { anchor: "longer-chains.md#complex-chaining", quote: "Right before `thahum` (*because*) or `thezem` (*although*), it hedges only the link between the two facts." },
        { anchor: "longer-chains.md#complex-chaining", quote: "Here you still claim that Ahelan left and that it rained, and you leave open whether the rain is the reason:" },
        { anchor: "fill-ask-jobs.md#why", quote: "To ask *why?*, write a [condition word](causation.md) (*because*, *so that*, *in case*), then the blank `blar`." },
      ],
      agentText: [
        { anchor: "dependents.md#hinges", saidBy: "standInHost (src/grammar/dependents/stand-ins.ts)" },
        { anchor: "dependents.md#hinges", says: "Hinge letter: `/th/` = speaker's stance (`thahum` because = why the claim holds; `thovam` so that = speaker's aim; `thezem` although = speaker's expectation that the obstacle would normally have stopped the event); `/h/` = describes the event (`herom` while, `harum` until, `huvahum` by the time, `habam` before, `halam` after).", name: "hinge-letter-speaker" },
        { anchor: "dependents.md#hinges", says: "Hinge orders at the place of the sentence it links → pair counts as last → an earlier whole-claim word covers it (`thevemem … thahum blarl …` = the doubt covers the *because*).", name: "hinge-orders-at" },
        { anchor: "fill-ask-jobs.md#why", says: "*why?* = a condition word + the blank `blar`; the word says the kind of reason: `thahum blar` because of what, `thovam blar` what for (an aim), `thohem blar` under what condition / in what case." },
        { anchor: "because-and-iff.md#choosing-a-hinge", says: "`thahum` *because* = enough, claimed as the reason.", name: "because-enough-claimed" },
        { anchor: "because-and-iff.md#choosing-a-hinge", says: "Contrast: `zazozon vowurol thohem blarl zalazun vezuvel.` (sleep not claimed) vs `zazozon vowurol thahum blarl zalazun vezuvel.` (sleep stated as fact and as the reason).", name: "contrast-sleep-not" },
        { anchor: "because-and-iff.md#choosing-a-hinge", says: "Noun after a condition hinge = an act or a thing, not a person: *because of Alazun* → `thahum blarl` + what Alazun did (`zazozon vowurol thahum blarl zalazun vezuyol.`); a name there = a named event or place.", name: "noun-after-condition" },
        { anchor: "because-and-iff.md#choosing-a-hinge", says: "A stance word or a whose-view word inside the sentence after `blarl` belongs to that sentence (clause#which-covers-which): `zazozon vowurol thahum blarl zalazun thomam vezuvel.` = the guess is the reason.", name: "stance-word-or" },
        { anchor: "because-and-iff.md#choosing-a-hinge", says: "Fact as the reason, outcome only possible → a *because* clause stays last, so MAY early in the sentence would cover the reason too (clause#which-covers-which), and MAY right before the hinge would hedge only the link (fault#fault), so hinge first with `blarth`, then MAY (`zalazun vezuvel. thahum blarth thomam zazozon vowurol.`).", name: "fact-as-reason" },
        { anchor: "longer-chains.md#complex-chaining", says: "A `/w/` word that hedges, right before `thahum` or `thezem` → hedges only the link; both facts stay claimed (`zahelan vudurul waburom thahum blerulal.` = Ahelan left and it rained, and whether the rain is the reason is left open).", name: "hedge-on-link" },
      ],
      accept: [
        { text: "zazozon vozuyel thahum blarl zalazun vowurol.", teach: true },
        "zazozon vowurol thahum blarl zalazun veruvol.",
        { text: "thevemem zazozon vozuyel thahum blarl zalazun vowurol.", teach: true },
        { text: "zalazun vehohel thahum blarl thevemem zazozon vowurol.", teach: true },
        // A name after the hinge parses; the page says what it is read as (a named event or place).
        "zazozon vudurul thahum blalazun.",
        { text: "zazozon vowurol thahum blarl zalazun vezuvel.", teach: true },
        { text: "yel thahum blar zazozon vowurol.", teach: true },
        { text: "zazozon vowurol thahum blarl zalazun vezuyol.", teach: true },
        { text: "zazozon vowurol thahum blarl zalazun thomam vezuvel.", teach: true },
        { text: "zalazun vezuvel. thahum blarth thomam zazozon vowurol.", teach: true },
        { text: "zazozon vowurol thomam thahum blerulal.", teach: true },
        { text: "zahelan vudurul waburom thahum blerulal.", teach: true },
      ],
      reject: [],
      differ: [
        ["zazozon vozuyel thahum blarl zalazun vowurol.", "zazozon vozuyel thezem blarl zalazun vowurol."],
        ["zazozon vozuyel thahum blarl zalazun vowurol.", "zazozon vozuyel herom blarl zalazun vowurol."],
        ["zazozon vowurol thahum blarl zalazun vezuvel.", "zazozon vowurol thohem blarl zalazun vezuvel."],
      ],
      choose: [
        { anchor: "dependents.md#time-hinges", name: "since-meaning-because", picks: [{ form: "`thahum blarl`", when: "*since* meaning *because*" }] },
      ],
    },
    {
      id: "overlay.although.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "although" }],
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      solve: {
        fn: "although",
        table: {
          row: 59,
          title: "*Although*",
          keys: "`overlay:clause_hinge:stance` with gloss `although` (`thezem`, frame:hinge, member `although`), alone, under a holder whose seam word is a channel, under MAY before it, right before `thohem` (*even if*), or under a say word before it",
          anchors: "`dependents.md#hinges`, `holder.md#what-the-holder-covers`, `contrary-to.md#contrary-to-holder`, `because-and-iff.md#unless-and-even-if`",
          program: "`holds(Out) :- on(Id).`, `holds(Cond) :- on(Id).` and the marker `holds(although(Cond, Out)) :- on(Id).`, your expectation that the obstacle `Cond` (the clause after `blarl`, or a `bl-` noun as its kind, as row 21 writes it) would normally have stopped `Out`; no rule derives anything from the marker, and it clashes with nothing. *Even if … not* (`thezem thohem blurl`) has `although(neg(Cond), Out)`. A `bl-` name is the named one as `Cond` (`zazozon vowurol thezem blalazun.`: `although(alazu, owuro(z(azozo)))`), with no `holds(Cond)`, since no row claims that a name is there. A holder wraps all three wherever its seam word sits, as *Holders* row 1 does. MAY right before `thezem` (its frame marked `values.reach: \"expectation\"` in `copyScope`; the `stance.may` × `hinge.although` pair exception) hedges only the marker, as MAY right before *because* hedges only the link: `holds(Out) :- on(Id).`, `holds(Cond) :- on(Id).`, the gate `{ maybe(Id) } :- on(Id).`, `holds(although(Cond, Out)) :- maybe(Id), on(Id).` and `holds(may(although(Cond, Out))) :- on(Id).`. MAY earlier in the clause (the second `stance.may` × `hinge.although` pair exception) covers the whole: the same gate takes `Out`, `Cond` and the marker, and each is also claimed as `may(..)`. *Even if*, `thezem` right before `thohem` on one condition (the `hinge.although` over `hinge.if` pair in hinge.ts), claims `Out` and the marker and not `Cond` (`zazozon vowurol thezem thohem blarl zalazun vezuvel.`: `holds(owuro(z(azozo)))` and `holds(although(ezuve(z(alazu)), owuro(z(azozo))))`); under a holder or MAY it stays left. A word that takes something back right before `thezem` (`waburom thezem`) holds back the marker the same way, as `holds(hedged(partly, although(Cond, Out)))`; beside MAY or *even if* it stays left. MAY after the hinge, MAY earlier in the clause beside a holder, a denied or universal claim, any other frame beside it, a carried holder and a say word after it stay left. A say word before `thezem` is row 5's `say` term over the whole, as data: `although(Cond, Out)` in it, or `evenif(Cond, Out)` for *even if*, with no part claimed (`zazozon vowurol hwovol thezem blerulal.`: `holds(say(rules,v,back,back,concrete,although(erula,owuro(z(azozo)))))`)",
        },
      },
      truth: [
        { says: "{A} {P} thezem blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "against", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } }] }, cite: { anchor: "because-and-iff.md#unless-and-even-if", quote: "On its own, `thezem blarl` is *although*, and it takes the obstacle as a fact:" } },
        { says: "{A} {P} thomam thezem blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { may: { fact: "against", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } } }] }, cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Azozon still walks and the rain is still a fact; only *the rain would stop them* is a guess." } },
        { says: "{A} {P} waburom thezem blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "partly", claim: { fact: "against", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } } }, { open: { fact: "against", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } } }] }, cite: { anchor: "longer-chains.md#complex-chaining", quote: "Right before `thahum` (*because*) or `thezem` (*although*), it hedges only the link between the two facts." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "Use the same `thezem` hinge and put that noun in a `bl-` word where `blarl` would go." },
        { anchor: "dependents.md#hinges", quote: "As with *although*, the obstacle is taken as fact, and you add no second word for it." },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "Earlier in the sentence, MAY hedges everything together: the walk, the rain, and the expectation." },
        { anchor: "because-and-iff.md#unless-and-even-if", quote: "On its own, `thezem blarl` is *although*, and it takes the obstacle as a fact:" },
      ],
      agentText: [
        { anchor: "dependents.md#hinges", says: "*Despite* + noun = `thezem` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in place of `blarl` (`thezem blalazun`); obstacle taken as fact, no second word." },
        { anchor: "because-and-iff.md#unless-and-even-if", says: "*Even if* = `thezem thohem blarl`: the *although* hinge `thezem` right before `thohem`; the condition is not claimed and the outcome holds either way (`zazozon vowurol thezem thohem blarl zalazun vezuvel.`).", name: "even-if-although" },
        { anchor: "because-and-iff.md#unless-and-even-if", says: "`thezem blarl` alone = *although*, the obstacle taken as fact (`zazozon vowurol thezem blarl zalazun vezuvel.`).", name: "alone-although-obstacle" },
        { anchor: "contrary-to.md#contrary-to-holder", says: "MAY right before `thezem` hedges only the expectation: `zazozon vowurol thomam thezem blerulal.` MAY earlier hedges the event, the obstacle and the expectation together: `thomam zazozon vowurol thezem blerulal.`" },
        { anchor: "dependents.md#hinges", says: "*However* / *therefore* start a new sentence after a finished claim ≠ *although*.", name: "however-therefore-start" },
      ],
      accept: [{ text: "zazozon vozuyel thezem blarl zalazun vowurol.", teach: true }, { text: "zazozon vowurol thezem blalazun.", teach: true }, "zazozon vowurol thezem blozulul.", { text: "zazozon vowurol thezem blarl zalazun vezuvel.", teach: true }, "zazozon vowurol thezem thohem blarl zalazun vezuvel.", { text: "zazozon vowurol thomam thezem blerulal.", teach: true }, { text: "thomam zazozon vowurol thezem blerulal.", teach: true }],
      reject: [],
      differ: [["zalazun vehohel thezem blarl zagayul veruvol.", "zalazun vehohel hezem blarl zagayul veruvol."], ["zazozon vowurol thezem thohem blarl zalazun vezuvel.", "zazozon vowurol thezem blarl zalazun vezuvel."], ["zazozon vowurol thomam thezem blerulal.", "thomam zazozon vowurol thezem blerulal."]],
      reader: { says: [
        { anchor: "more-hinges.md#result-hinge", says: "Other hinges from Beginner: `thezem` although, `herom` while, `thezem blalazun` = despite Alazun." },
      ] },
    },
    {
      // Taught in *So that*, anchored on #hinges.
      id: "overlay.soThat.stance",
      shape: "word",
      reader: {
        prompt: "`th-so-that` is the speaker's own aim, never the subject's: `z-X | v-walk | [th-so-that | bl-that-clause] | z-Y | v-sit` = X walks, and my aim is for Y to sit (with *I* or *we* as subject, plain *so that* / *in order to*). In a question it is the listener's aim: `y-question | [th-so-that | bl-wh] | z-listener | v-walk` = What do you walk for? With another subject, *What is your aim for X's walk?* Never *X wants* or *X intends*.",
        says: [
          { anchor: "fill-ask-jobs.md#why", says: "*What for?* asks about an aim.", name: "what-for-asks" },
        ],
      },
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "soThat" }],
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      solve: {
        fn: "soResult",
        table: {
          row: 90,
          title: "*So that* `thovam`: your own aim for the event, the outcome not claimed",
          keys: "`overlay:clause_hinge:stance` with gloss `so-that` (`thovam`, frame:hinge), alone in the clause",
          anchors: "`dependents.md#so-that`, `dependents.md#hinges`",
          program: "`holds(Out) :- on(Id).` and the marker `holds(aim(Out, Res)) :- on(Id).`, your own aim that the event `Out` bring about the outcome `Res`, the clause after `blarl`, which is not claimed (\"Unlike `thahum`, it does not claim the outcome happened\"; `zazozon vowurol thovam blarl zalazun vehohel.`: `holds(owuro(z(azozo)))` and `holds(aim(owuro(z(azozo)),ehohe(z(alazu))))`). After `blurl`, *so that … not*, the marker is `aim(Out, neg(Res))`. No rule derives anything from the marker, and it clashes with nothing. A `bl-` word in place of `blarl`, a question's blank, and what row 79 leaves stay left",
        },
      },
      truth: [
        { says: "{A} {P} thovam blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { fact: "aim", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }] }, cite: { anchor: "dependents.md#so-that", quote: "Unlike *because*, this doesn't claim the outcome happened." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "*Because* is your [stance](clause.md#stance-th) on why the claim holds, *so that* is your own aim for the event, and *although* is your expectation that the other event would normally have stopped this one, so they take `/th/`, the letter for how you stand toward a claim." },
        { anchor: "dependents.md#so-that", quote: "Use the hinge `thovam` with `blarl`, the same pair shape as *because*, and put the outcome in the sentence after `blarl`." },
        { anchor: "fill-ask-jobs.md#why", quote: "In a statement, the aim `thovam` names is yours, even when someone else does the act ([so that](/dependents#so-that))." },
      ],
      agentText: [
        { anchor: "dependents.md#so-that", says: "*so that* = hinge `thovam` + `blarl`, same pair shape as *because*; the outcome goes in the sentence after `blarl`.", name: "so-that-hinge" },
        { anchor: "dependents.md#so-that", says: "Unlike `thahum`, it does not claim the outcome happened.", name: "unlike-it-does" },
        { anchor: "dependents.md#so-that", says: "*In order to*: English drops who does the inner verb; the inner `/z/` still names them (`zuwen vowurol thovam blarl zuwen vehohel.` = I walk in order to sit).", name: "in-order-to" },
        { anchor: "dependents.md#so-that", says: "`/th/` stance → the aim is the speaker's: with another subject it is the speaker's aim for their act (`zazozon vowurol thovam blarl zalazun vehohel.` = Azozon walks, and my aim is for Alazun to sit), never *Azozon wants* / *intends*.", name: "stance-aim-is" },
        { anchor: "fill-ask-jobs.md#why", says: "In a statement the aim `thovam` names is the speaker's, even when someone else does the act (dependents.md#so-that); in a question it is the listener's.", name: "in-statement-aim" },
        { anchor: "fill-ask-jobs.md#why", says: "With another subject the aim is still the listener's: `yel thovam blar zazozon vowurol.` asks what the listener wants from Azozon's walk, not what Azozon walks for.", name: "with-another-subject" },
      ],
      accept: [{ text: "zuwen vowurol thovam blarl zalazun vehohel.", teach: true }, { text: "zuwen vowurol thovam blarl zuwen vehohel.", teach: true }, { text: "zazozon vowurol thovam blarl zalazun vehohel.", teach: true }, { text: "thovam blarl", teach: true }, { text: "yel thovam blar zawan vowurol.", teach: true }, { text: "yel thovam blar zazozon vowurol.", teach: true }],
      reject: [],
      differ: [["zuwen vowurol thovam blarl zalazun vehohel.", "zuwen vowurol thahum blarl zalazun vehohel."]],
      choose: [
        { anchor: "fill-ask-jobs.md#why", name: "people-can-report", picks: [{ form: "the listener as the subject, since people can report only their own aims (`yel thovam blar zawan vowurol.`)", when: "asking about an aim" }] },
      ],
    },
    // ---- the `/h/` hinges (dependents.md#hinges, #time-hinges) ----
    {
      id: "overlay.although.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "although" }],
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adverb", reach: "clause" },
      solve: {
        fn: "soResult",
        table: {
          row: 91,
          title: "*Whereas* `hezem`: two facts side by side, both claimed",
          keys: "`overlay:clause_hinge:adverb` with gloss `whereas` (`hezem`, frame:hinge), alone in the clause",
          anchors: "`dependents.md#hinges`",
          program: "`holds(Out) :- on(Id).` and `holds(Res) :- on(Id).`, the event and the clause after `blarl`, with no marker, since *whereas* \"expects nothing either way\" (`zazozon vowurol hezem blarl zalazun vezuvel.`: `holds(owuro(z(azozo)))` and `holds(ezuve(z(alazu)))`). A `bl-` word in place of `blarl` and what row 79 leaves stay left",
        },
      },
      truth: [
        { says: "{A} {P} hezem blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }] }, cite: { anchor: "dependents.md#hinges", quote: "**Compare with:** *whereas* sets two facts side by side and expects nothing either way." } },
      ],
      status: "allowed",
      cite: [{ anchor: "dependents.md#hinges", quote: "**Compare with:** *whereas* sets two facts side by side and expects nothing either way." }],
      agentText: [
        { anchor: "dependents.md#hinges", saidBy: "retiredDespiteHinge" },
      ],
      accept: [{ text: "zalazun vehohel hezem blarl zagayul veruvol.", teach: true }, "zazozon vowurol hezem blarl zalazun veruvol."],
      reject: [],
    },
    {
      id: "overlay.while.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "while" }],
      hosted: ["partner", "offset", "date"],
      reads: {
        class: "detail:time",
        classKey: "overlay:clause_hinge:*:while",
        classNote: "time hinge, any PoS. On a clause-level `/h/` time hinge (*while*, *until*, *by*, *before*, *after*), `blarl` that ends its clause outside a dependent takes a `grounds` link, with no frame, to the next sentence (`joins.md`: a stand-in points to the sentence right after it). With no next sentence there is no link: the stand-in has no content and stays unread, not rejected (a speaker can trail off)",
      },
      solve: {
        fn: "duringRules",
        table: {
          row: 47,
          title: "*While*: a time hinge's content, inline or the next sentence",
          keys: "`overlay:clause_hinge:*:while` (detail:time) with a hosted clause, or its `grounds` link",
          anchors: "`dependents.md#time-hinges`",
          program: "Row 1 on the claim without the hinge, row 1 on the content (inline; the next sentence writes its own), and the data `holds(while(E1, E2)) :- on(Id).` (`zazozon vozuyel herom blarl zalazun vowurol.`: `while(ozuye(z(azozo)), owuro(z(alazu)))`), kept apart from `cause`, on a plain claim with no list. Beside *always*, a list, *everyone*, your own channel, a motive or an ability, or with a list or a denial in the content, the hinge stays a detail and the content is claimed beside it (`whileBeside`). The other time hinges' next-sentence link has no row",
        },
      },
      truth: [
        { says: "{A} {P} herom blarl {B} {Q}.", truth: { event: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "during", from: { does: "Q", who: "B" }, claim: { does: "P", who: "A" } }] }, cite: { anchor: "dependents.md#time-hinges", quote: "*Before*, *after*, *while*, and *until* place this event in time relative to the `bl-` noun or, with `blarl`, to the next sentence." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "*While*, *until*, *by the time*, *before*, and *after* describe the event itself, so they're adverbs on `/h/`." },
        { anchor: "dependents.md#time-hinges", quote: "The time hinges take a noun the same way as *despite*: put the event or period in a `bl-` word right after `herom` *during*, `habam` *before*, `halam` *after*, or `harum` *until*." },
      ],
      agentText: [
        { anchor: "dependents.md#hinges", saidBy: "overlay.because.stance#hinge-letter-speaker" },
        { anchor: "dependents.md#time-hinges", says: "time hinges take a noun like *despite*: event or period in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `herom` during, `habam` before, `halam` after, `harum` until, `huvahum` by (`halam blozulul` = after the thunderstorm) → no second sentence needed." },
      ],
      accept: [{ text: "zazozon vozuyel herom blarl zalazun vowurol.", teach: true }, { text: "zazozon vowurol herom blozulul.", teach: true }],
      reject: [],
      differ: [["zazozon vowurol herom blozulul.", "zazozon vowurol harum blozulul."]],
      reader: { says: [
        { anchor: "dependents.md#time-hinges", says: "Verbs have no past or future form; these hinges place the event in time relative to the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun or the next sentence.", name: "verbs-have-no" },
      ] },
    },
    {
      id: "overlay.until.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "until" }],
      hosted: ["partner", "offset", "date"],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:until", classNote: "time hinge, any PoS" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "*While*, *until*, *by the time*, *before*, and *after* describe the event itself, so they're adverbs on `/h/`." },
        { anchor: "dependents.md#time-hinges", quote: "`harum` *until* says this event lasts up to the endpoint." },
      ],
      agentText: [
        { anchor: "dependents.md#time-hinges", says: "`harum` = the event lasts up to the endpoint; `huvahum` = the event is done at the endpoint or sooner." },
      ],
      accept: [{ text: "zazozon vowurol harum blozulul.", teach: true }, "zazozon vowurol harum blarl zalazun vehohel.", { text: "harum blarl", teach: true }],
      reject: [],
      differ: [["zazozon vowurol harum blozulul.", "zazozon vowurol huvahum blozulul."]],
    },
    {
      id: "overlay.by.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "by" }],
      hosted: ["partner", "offset", "date"],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:by", classNote: "time hinge, any PoS" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "*While*, *until*, *by the time*, *before*, and *after* describe the event itself, so they're adverbs on `/h/`." },
        { anchor: "dependents.md#time-hinges", quote: "`huvahum` *by* says this event is done at the endpoint or sooner." },
      ],
      agentText: [
        { anchor: "dependents.md#time-hinges", saidBy: "overlay.until.adverb" },
      ],
      accept: [{ text: "zazozon vowurol huvahum blozulul.", teach: true }, "zazozon vowurol huvahum blarl zalazun vehohel.", { text: "huvahum blarl", teach: true }],
      reject: [],
      differ: [["zazozon vowurol huvahum blozulul.", "zazozon vowurol habam blozulul."]],
    },
    {
      id: "overlay.before.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "before" }],
      hosted: ["partner", "offset", "date"],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:before", classNote: "time hinge, any PoS" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "*While*, *until*, *by the time*, *before*, and *after* describe the event itself, so they're adverbs on `/h/`." },
        { anchor: "dependents.md#time-hinges", quote: "Change only the hinge to say whether the sitting comes before the storm or after it:" },
      ],
      accept: [{ text: "zazozon vehohel habam blozulul.", teach: true }, "zazozon vowurol habam blarl zalazun vehohel.", { text: "habam blarl", teach: true }],
      reject: [],
      differ: [["zazozon vehohel habam blozulul.", "zazozon vehohel halam blozulul."]],
    },
    {
      id: "overlay.after.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "after" }],
      hosted: ["partner", "offset", "date"],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:after", classNote: "time hinge, any PoS" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "*While*, *until*, *by the time*, *before*, and *after* describe the event itself, so they're adverbs on `/h/`." },
        { anchor: "dependents.md#time-hinges", quote: "For *as soon as* / *once*, keep `halam` *after* and put the haste word **`wadurom`** in front of it." },
        { anchor: "more-occasions.md#occasions-vs-a-dependent-when", quote: "With `halam` *after* in the same place, `zahelan vozuyel halam blarl zazozon vowurol.` is *Ahelan sings after Azozon walks*, the *when* that means the walk is over first." },
      ],
      agentText: [
        { anchor: "dependents.md#time-hinges", says: "*As soon as* / *once* = `wadurom` (haste, `/w/`) in front of `halam`: `wadurom halam blarl`, the gap as short as it can be." },
        { anchor: "more-occasions.md#occasions-vs-a-dependent-when", says: "English *when* + a sentence = one of three, by meaning: at the same time → `herom blarl`; once the other event is over → `halam blarl` (`zahelan vozuyel halam blarl zazozon vowurol.`); *whenever* / *in the case that* → `thohem blarl`." },
      ],
      accept: [
        { text: "zazozon vehohel halam blozulul.", teach: true },
        { text: "zazozon vowurol halam blarl zalazun vehohel.", teach: true },
        { text: "zazozon vowurol wadurom halam blarl zalazun vehohel.", teach: true },
        { text: "halam blarl", teach: true },
      ],
      reject: [],
      differ: [["zazozon vowurol halam blarl zalazun vehohel.", "zazozon vowurol wadurom halam blarl zalazun vehohel."]],
    },
    // ---- the result hinge (more-hinges.md#result-hinge) ----
    {
      id: "overlay.soResult.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "soResult" }],
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adverb", reach: "clause" },
      solve: {
        fn: "soResult",
        table: {
          row: 79,
          title: "The result hinge `hahom`: the result really happened",
          keys: "`overlay:clause_hinge:adverb` with gloss `so-result` (`hahom`, frame:hinge), alone in the clause",
          anchors: "`more-hinges.md#result-hinge`",
          program: "Row 10's terms with the event as the cause: `holds(Out) :- on(Id).`, `holds(Res) :- on(Id).` and `holds(cause(Out, Res)) :- on(Id).`, the result `Res` the clause after `blarl` (`zazozon vowurol hahom blarl zalazun veruvol.`: `holds(eruvo(z(alazu)))`, `holds(cause(owuro(z(azozo)), eruvo(z(alazu))))`) or a `bl-` noun as its kind, as row 21 writes a condition (`zazozon welazem gadamul hahom blezuvel.`: `holds(cause(isa(azozo, adamu), ezuve))`). A degree word stays on the event's term. Any other frame beside the hinge, a denial, an *or* list, a `bl-` name as the result and a result clause with frames of its own stay left",
        },
      },
      truth: [
        { says: "{A} {P} hahom blarl {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "reason", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }] }, cite: { anchor: "more-hinges.md#result-hinge", quote: "Without one, `hahom` is a plain result in the same sentence: the first event led to the second, and the degree word, when you add it, says only that it did so by being *so much*." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "more-hinges.md#result-hinge", quote: "Without one, `hahom` is a plain result in the same sentence: the first event led to the second, and the degree word, when you add it, says only that it did so by being *so much*." },
        { anchor: "more-hinges.md#result-hinge", quote: "A `bl-` noun in place of `blarl` names the result as one event, with no second clause, the way `thezem blalazun` names the obstacle:" },
      ],
      agentText: [
        { anchor: "more-hinges.md#result-hinge", says: "*so … that* (a result tied to how much of a quality there is, in one sentence) = hinge `hahom` + stand-in `blarl`, same pair shape as *because*, last because the result follows (dependents.md#dependent-clauses); the main sentence says how much (`welazem` on an adjective or an adverb) and the result is the sentence after `blarl`: `zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.` = Azozon walks so hastily that Alazun runs.", name: "so-that-result" },
        { anchor: "more-hinges.md#result-hinge", says: "The result really happened.", name: "result-really-happened" },
        { anchor: "more-hinges.md#result-hinge", says: "No degree word needed: without one `hahom` = a plain result in the same sentence (`zazozon vowurol hahom blarl zalazun veruvol.` = Azozon walks, so that Alazun runs; the running is claimed).", name: "no-degree-word" },
        { anchor: "more-hinges.md#result-hinge", says: "A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in place of `blarl` names the result as one event (`zazozon welazem gadamul hahom blezuvel.` = so tired that sleep follows).", name: "noun-in-place" },
      ],
      accept: [
        { text: "zazozon welazem gadamul hahom blarl zazozor vezuvel.", teach: true },
        { text: "zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.", teach: true },
        { text: "zazozon vowurol hahom blarl zalazun veruvol.", teach: true },
        { text: "zazozon welazem gadamul hahom blezuvel.", teach: true },
      ],
      reject: [],
      differ: [["zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.", "zazozon welazem hadurom vowurol thovam blarl zalazun veruvol."]],
    },
    // ---- the hinges on a noun (more-hinges.md#time-hinge-on-noun) ----
    {
      id: "overlay.while.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "while" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:while" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "Words like *because* and *although* attach a dependent clause as a reason, a contrast, or a time." },
        { anchor: "more-hinges.md#time-hinge-on-noun", quote: "`g` is the letter adjectives start with, and like an adjective the hinge now describes the noun right before it: the time phrase says which thing you mean, not when the main event happens." },
      ],
      agentText: [
        { anchor: "more-hinges.md#time-hinge-on-noun", says: "a time hinge with `g`{data-form=form.roleLetter.adjective} in place of `h`{data-form=form.roleLetter.adverb}, right after a noun, + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} event or period = places that one thing in time (says which thing), not the main event: `gerom` during, `gabam` before, `galam` after, `garum` until (lasts up to the endpoint), `guvahum` by (done at the endpoint or sooner)." },
      ],
      noTeaching: {
        "dependents.md#hinges": "the hinge on a noun (g) is taught later (more-hinges.md#time-hinge-on-noun); dependents.md#hinges names the hinge family, which it shows on /th/ and /h/",
      },
      accept: [{ text: "zalazun dowurol gerom blozulul vayebel.", teach: true }],
      reject: [],
      differ: [["zalazun dowurol gerom blozulul vayebel.", "zalazun dowurol herom blozulul vayebel."]],
    },
    {
      id: "overlay.until.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "until" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:until" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "Words like *because* and *although* attach a dependent clause as a reason, a contrast, or a time." },
        { anchor: "more-hinges.md#time-hinge-on-noun", quote: "`garum` and `guvahum` keep their Beginner difference: with `garum` the walk lasts up to the thunderstorm, and with `guvahum` it's done at the thunderstorm or sooner." },
      ],
      noTeaching: {
        "dependents.md#hinges": "the hinge on a noun (g) is taught later (more-hinges.md#time-hinge-on-noun); dependents.md#hinges names the hinge family, which it shows on /th/ and /h/",
      },
      accept: [{ text: "zalazun dowurol garum blozulul vayebel.", teach: true }],
      reject: [],
      differ: [["zalazun dowurol garum blozulul vayebel.", "zalazun dowurol guvahum blozulul vayebel."]],
    },
    {
      id: "overlay.by.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "by" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:by" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "Words like *because* and *although* attach a dependent clause as a reason, a contrast, or a time." },
        { anchor: "more-hinges.md#time-hinge-on-noun", quote: "`garum` and `guvahum` keep their Beginner difference: with `garum` the walk lasts up to the thunderstorm, and with `guvahum` it's done at the thunderstorm or sooner." },
      ],
      noTeaching: {
        "dependents.md#hinges": "the hinge on a noun (g) is taught later (more-hinges.md#time-hinge-on-noun); dependents.md#hinges names the hinge family, which it shows on /th/ and /h/",
      },
      accept: [{ text: "zalazun dowurol guvahum blozulul vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.before.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "before" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:before" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "Words like *because* and *although* attach a dependent clause as a reason, a contrast, or a time." },
        { anchor: "more-hinges.md#time-hinge-on-noun", quote: "*Before*, for example, is `gabam` (cue: same root as `abal` *backpack*: you pack it ahead of time), and as an ordinary noun `zabal` still means *a backpack*." },
      ],
      noTeaching: {
        "dependents.md#hinges": "the hinge on a noun (g) is taught later (more-hinges.md#time-hinge-on-noun); dependents.md#hinges names the hinge family, which it shows on /th/ and /h/",
      },
      accept: [{ text: "zalazun dowurol gabam blozulul vayebel.", teach: true }],
      reject: [],
      differ: [["zalazun dowurol gabam blozulul vayebel.", "zalazun dowurol galam blozulul vayebel."]],
    },
    {
      id: "overlay.after.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "after" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:after" },
      // The realizer writes a time hinge on a noun with its adjectives, after the noun (`adjective`, `isTimeHinge`, src/realize/terms.ts).
      prefer: { preferSlot: "afterHost" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#hinges", quote: "Words like *because* and *although* attach a dependent clause as a reason, a contrast, or a time." },
        { anchor: "more-hinges.md#time-hinge-on-noun", quote: "The next two sentences have the same words, apart from the hinge's first letter." },
      ],
      agentText: [
        { anchor: "more-hinges.md#time-hinge-on-noun", says: "`zalazun dowurol galam blozulul vayebel.` = sees the walk after the thunderstorm (which walk) ≠ `zalazun dowurol halam blozulul vayebel.` = after the thunderstorm, sees the walk (when)." },
      ],
      noTeaching: {
        "dependents.md#hinges": "the hinge on a noun (g) is taught later (more-hinges.md#time-hinge-on-noun); dependents.md#hinges names the hinge family, which it shows on /th/ and /h/",
      },
      accept: [{ text: "zalazun dowurol galam blozulul vayebel.", teach: true }],
      reject: [],
      differ: [["zalazun dowurol galam blozulul vayebel.", "zalazun dowurol halam blozulul vayebel."]],
      reader: { says: [
        { anchor: "more-hinges.md#time-hinge-on-noun", says: "`gabam` has the root of `abal` backpack; `zabal` still = a backpack." },
      ] },
    },
    {
      id: "overlay.clauseHinge.adjective.obstacleGoal",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge" }],
      memberId: "overlay.{member}.adjective",
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adjective", reach: "noun" },
      status: "allowed",
      cite: [{ anchor: "more-hinges.md#time-hinge-on-noun", quote: "After a noun, **`gezem`** puts the obstacle in the `bl-` word, and **`govam`** puts the goal there." }],
      accept: [],
      reject: [],
      members: {
        although: {
          cite: [
            { anchor: "more-hinges.md#time-hinge-on-noun", quote: "For an obstacle to the seeing itself, use `thezem` as in Beginner." },
          ],
          agentText: [
            { anchor: "more-hinges.md#time-hinge-on-noun", says: "Same shape with `g`{data-form=form.roleLetter.adjective} in place of `th`{data-form=form.roleLetter.stance}: `gezem` despite (obstacle in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word), `govam` for (goal in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word; `zalazun dowurol govam bluvodal vayebel.` = sees the walk for fruit; the thing's own purpose, held by no one's mind, vs `thovam` = your aim); both describe the noun, and an obstacle to the main event stays `thezem`." },
          ],
          accept: [{ text: "zalazun dowurol gezem blozulul vayebel.", teach: true }],
          differ: [["zalazun dowurol gezem blozulul vayebel.", "zalazun dowurol galam blozulul vayebel."]],
        },
        soThat: {
          reader: "`th-so-that` is the speaker's own aim, never the subject's: `z-X | v-walk | [th-so-that | bl-that-clause] | z-Y | v-sit` = X walks, and my aim is for Y to sit (with *I* or *we* as subject, plain *so that* / *in order to*). In a question it is the listener's aim: `y-question | [th-so-that | bl-wh] | z-listener | v-walk` = What do you walk for? With another subject, *What is your aim for X's walk?* Never *X wants* or *X intends*.",
          cite: [{ anchor: "more-hinges.md#time-hinge-on-noun", quote: "That is the difference from `thovam`, which names your own aim." }],
          accept: [{ text: "zalazun dowurol govam bluvodal vayebel.", teach: true }],
          differ: [["zalazun dowurol govam bluvodal vayebel.", "zalazun dowurol gezem bluvodal vayebel."]],
        },
      },
    },
    // ---- the retired hinge shapes ----
    {
      // `/h/` on the goal root (`CLOSED.goal`) with `-m`. The parser runs this row in `enforceWord`
      // (enforce-word.ts), after `retiredDeonticRoot`. D-64's letterless same-role `ovam` is the next row's.
      id: "retiredPurposeHinge",
      shape: "word",
      retired: true,
      status: "closed",
      decision: "D-64",
      advice: "Purpose is the `/th/` hinge `thovam` (`zazozon vowurol thovam blarl zalazun vehohel.`).",
      cite: { anchor: "dependents.md#so-that", quote: "An aim is in someone's mind, so the hinge is your stance, like *because*: the aim it names is yours, the speaker's." },
      accept: [{ text: "zazozon vowurol thovam blarl zalazun vehohel.", teach: true }, "zazozon vowurol hovan."],
      reject: ["zazozon vowurol hovam blarl zalazun vehohel.", "zazozon vowurol hovam blozulul."],
    },
    // D-64's other half: the goal root with no role letter between two phrases, as a same-role word. It is the root's
    // citation in a clause, a questions-family id, as the other relation roots are (`reserved.sameRoleOtherRelation`,
    // relations/same-role.ts, D-67).
    {
      id: "reserved.sameRolePurpose",
      shape: "word",
      rejection: "citationInClause",
      status: "closed",
      decision: "D-64",
      note: "A letterless same-role `ovam`: the letter of a `/th/` relation says whose aim it is, so a form without it drops the meaning",
      advice: "Purpose is `thovam` (`zazozon vowurol thovam blarl zalazun vehohel.`).",
      site: "dependents.md#so-that",
      accept: [],
      reject: [{ text: "zazozon ovam vowurol.", rejection: "citationInClause" }],
    },
    {
      // `hezem` + a `bl-` noun that is no stand-in and no number word (a noun with a numeric prefix is a noun). Its site's
      // code, `RETIRED.retiredDespiteHinge` (run by enforceRetiredHUnit in enforce-retired.ts), still runs it: the partner
      // kind `standIn` is the forward stand-ins only, where the code also lets a back or a named one pass (`hezem blarth`).
      id: "retiredDespiteHinge",
      shape: "partner",
      rejection: "retiredDespiteHinge",
      slots: [{ roles: ["adverb"], root: "eze", endings: ["abstract"] }],
      partner: {
        side: "after",
        need: "forbidden",
        adjacent: true,
        slot: {},
        except: [
          { host: { roles: ["adverb"], root: "eze", endings: ["abstract"] }, partner: { kind: "standIn" } },
          { host: { roles: ["adverb"], root: "eze", endings: ["abstract"] }, partner: { family: ["number"] } },
        ],
      },
      status: "closed",
      decision: "D-76",
      advice: "*Despite* + a noun is `thezem` + a `bl-` noun (`zazozon vowurol thezem blalazun.`); `hezem blarl` is *whereas*.",
      message: "`hezem` (whereas) takes no `bl-` noun: despite weighs a thing against an expectation, which is in a mind, so it is `thezem` + a `bl-` noun",
      cite: [{ anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }],
      agentText: [
        { anchor: "dependents.md#hinges", says: "*Whereas* = `hezem blarl`: two facts side by side, no expectation, always with a sentence." },
      ],
      accept: ["zazozon vowurol hezem blarl zalazun veruvol.", { text: "zazozon vowurol thezem blalazun.", teach: true }, "zazozon vowurol hezel blalazun."],
      reject: ["zazozon vowurol hezem blalazun.", "zazozon vowurol hezem blozulul.", "zazozon vowurol hezem blrubaxezuyol."],
    },
  ],
  prose: {
    judged: ["more-hinges.md"],
    noise: [
      { anchor: "dependents.md#time-hinges", quote: "Ageben verbs have no past or future form.", why: "a pointer to tense, which tense.md owns; no hinge form is ruled out" },
      { anchor: "dependents.md#so-that", quote: "It says nothing about what Azozon is aiming at, so never read it as *Azozon wants* or *Azozon intends*.", why: "a reading claim about whose aim `thovam` names; no form is ruled out" },
      { anchor: "more-hinges.md#result-hinge", quote: "English *so that* looks similar and is a different hinge, `thovam`, which names only your aim.", why: "a reading contrast between two accepted hinges; no form is ruled out" },
      { anchor: "more-hinges.md#time-hinge-on-noun", quote: "`govam` names what the walk is for, and no one's mind holds that aim: *the walk for fruit* says what kind of walk it is, much as *the fruit walk* would.", why: "a reading claim about `govam`; no form is ruled out" },
      { anchor: "more-hinges.md#intermediate-fix-it", quote: "English *so … that* is not *so that*: **`thovam`** makes the sitting only the speaker's aim, while **`hahom`** says Azozon really sits as a result of the haste.", why: "a practice answer contrasting two accepted hinges; no form is ruled out" },
      { anchor: "more-hinges.md#intermediate-what-changes", quote: "With **`thovam`**, the crying is only the speaker's aim, and nobody says Alazun cries.", why: "a practice answer on the reading of `thovam`; no form is ruled out" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "dependents.md#hinges", quote: "A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it." }, worksIn: "… zazozon vozuyel.", soWorksIn: "… zazozon vozuyel thahum blarl zalazun vowurol.", fill: [{ group: "thWord" }], firstLeavesOut: ["asOfIntroduceBound", "asOfResumeUnbound", "stackedJoinResume", "numberResumeUnbound"], leftOut: [] },
    { cite: { anchor: "dependents.md#hinges", quote: "A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it." }, worksIn: "zazozon vozuyel ….", soWorksIn: "zazozon vozuyel … thahum blarl zalazun vowurol.", fill: [{ group: "thWord" }], firstLeavesOut: ["asOfIntroduceBound", "asOfResumeUnbound", "stackedJoinResume", "numberResumeUnbound", "resumeSenseName"], leftOut: ["hingeStack"] },
    { cite: { anchor: "dependents.md#hinges", quote: "A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it." }, refused: "zazozon vozuyel thahum … blarl zalazun vowurol.", by: "standInHost", fill: [{ group: "contentWord", as: "stance" }], leftOut: ["hingeStack"] },
    { cite: { anchor: "dependents.md#hinges", quote: "A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it." }, works: "zazozon vozuyel thevemem … blarl zalazun vowurol.", fill: [{ group: "hinge", as: "stance" }, { group: "timeHinge", as: "adverb" }], leftOut: ["asOfResumeBound"] },
    { cite: { anchor: "dependents.md#hinges", quote: "A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it." }, worksIn: "zazozon … vozuyel.", soWorksIn: "zazozon … vozuyel thahum blarl zalazun vowurol.", fill: [{ group: "sayWord" }, { group: "abilityWord", as: "adverb" }, { set: "overlay.attempt", root: "attemptRealGo", roles: ["adverb"], plural: false }] },
    { cite: { anchor: "dependents.md#hinges", quote: "A hinge takes its place in the order from the sentence it links, and that sentence comes right after `blarl`, so the pair counts as last and any other word about the whole claim comes before it." }, worksIn: "… zazozon vozuyel.", soWorksIn: "… zazozon vozuyel thahum blarl zalazun vowurol.", fill: [{ group: "sayWord" }, { group: "abilityWord", as: "adverb" }, { set: "overlay.attempt", root: "attemptRealGo", roles: ["adverb"], plural: false }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, works: "zazozon vowurol … blarl zalazun veruvol.", fill: [{ set: "overlay.clauseHinge", root: "although", roles: ["stance"], plural: false }, { set: "overlay.clauseHinge", root: "although", roles: ["adverb"], plural: false }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, given: "zazozon vowurol … blarl zalazun veruvol.", follows: "zazozon vowurol.", fill: [{ set: "overlay.clauseHinge", root: "although", roles: ["adverb"], plural: false }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, given: "zazozon vowurol … blarl zalazun veruvol.", follows: "zalazun veruvol.", fill: [{ set: "overlay.clauseHinge", root: "although", roles: ["adverb"], plural: false }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, given: "zazozon vowurol … blarl zalazun veruvol.", notFollows: "zazozon vowurol thezem blarl zalazun veruvol.", answer: "unknown", yesFrom: "zazozon vowurol thezem blarl zalazun veruvol.", fill: [{ set: "overlay.clauseHinge", root: "although", roles: ["adverb"], plural: false }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, refused: "zazozon vowurol hezem ….", by: "retiredDespiteHinge", fill: [{ group: "noun", as: "hosted" }, { group: "personPronoun", as: "hosted" }, { group: "joinWord", as: "hosted" }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, refused: "zazozon vowurol hezem ….", by: "retiredDespiteHinge", fill: [{ group: "number", as: "hosted" }], leftOut: ["hostedJob"], pending: "after `hezem` the parser takes a code (`zazozon vowurol hezem bl_7.`) or a rank (`blrogel`) with no sentence" },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, refused: "zazozon vowurol hezem ….", by: "hostedJob", fill: [{ group: "count", as: "hosted" }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, refused: "zazozon vowurol hezem blarl ….", by: "dependentStanceOnly", fill: [{ group: "adverb" }] },
    { cite: { anchor: "dependents.md#hinges", quote: "It describes the events themselves, so it's the same root on `/h/`: **`hezem blarl`**, always with a sentence after it." }, untestable: "That a text never ends after `hezem` or `hezem blarl`: the parser takes both, the second since the sentence may also be the next one, after a period, and no rejection id says that the first lacks its `blarl`." },
    { cite: { anchor: "dependents.md#time-hinges", quote: "The time hinges take a noun the same way as *despite*: put the event or period in a `bl-` word right after `herom` *during*, `habam` *before*, `halam` *after*, or `harum` *until*." }, given: "zazozon vowurol … blozulul.", follows: "zazozon vowurol.", fill: [{ group: "timeHinge", as: "adverb" }, { set: "overlay.clauseHinge", root: "although", roles: ["stance"], plural: false }] },
    { cite: { anchor: "dependents.md#time-hinges", quote: "The time hinges take a noun the same way as *despite*: put the event or period in a `bl-` word right after `herom` *during*, `habam` *before*, `halam` *after*, or `harum` *until*." }, given: "zazozon vowurol habam ….", follows: "zazozon vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "more-hinges.md#time-hinge-on-noun", quote: "Two more Beginner hinges go after a noun the same way, with `g` in place of `th`." }, works: "zazozon vowurol … blozulul.", fill: [{ group: "hinge", as: "stance", only: [{ said: "Two more Beginner hinges", set: "overlay.clauseHinge", roots: ["although", "soThat"] }] }] },
    { cite: { anchor: "more-hinges.md#time-hinge-on-noun", quote: "Two more Beginner hinges go after a noun the same way, with `g` in place of `th`." }, works: "zalazun dowurol … blozulul vayebel.", fill: [{ group: "hinge", as: "adjective", only: [{ said: "Two more Beginner hinges", set: "overlay.clauseHinge", roots: ["although", "soThat"] }] }] },
  ],
  summaries: {
    texts: [
      { anchor: "more-hinges.md#result-hinge", says: "`hahom` result = part of one claim, so a front stance word covers it (`thevemem … hahom blarl …` doubts the link); after `xahom` the result is its own claim and the stance stays on the first sentence.", kind: "pending", why: "the reader does so (a front `thevemem` orders over the hinge, `slot:stance > overlay:clause_hinge:adverb`, and after `xahom` stays on the first sentence), but by the stance and hinge families' `order: text`, family row fields whose cites back no sentence; no construction row states it" },
    ],
    order: [
      { anchor: "more-hinges.md#result-hinge", order: ["overlay.soResult.adverb#so-that-result", "overlay.soResult.adverb#result-really-happened", "overlay.soResult.adverb#no-degree-word", "overlay.soResult.adverb#noun-in-place", "pending", "linkerMidSentence (src/grammar/dependents/linkers.ts)", "reader overlay.although.stance"] },
      { anchor: "more-hinges.md#time-hinge-on-noun", order: ["overlay.while.adjective", "overlay.after.adjective", "overlay.although.adjective", "reader overlay.after.adjective"] },
    ],
  },
} satisfies GrammarFile;
