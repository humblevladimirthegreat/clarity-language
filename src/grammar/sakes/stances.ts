// The rows of ought-for-a-sake.md and for-a-sake.md (the sakes family): the prescription and motive stances;
// what the engines do today (filled in P2 of grammar-tables-sakes-restrictors).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/sakes/stances.ts",
  constructions: [
    // ---- the prescription stance `e` and its endings: trace only (`construction-trace.ts`, `sake.stance.${stanceVowel}`,
    // `sake.ending.${stanceVowel}.${ending}`); no parser rule reads them. No slot field names an `x` family's stance vowel
    // or its ending, so these are plain rows, one per id, each naming its member of the sake feature set.
    {
      id: "sake.stance.front",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "prescription the",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.front" }],
      solve: {
        fn: "prescriptionRow",
        table: {
          row: 77,
          title: "A prescription on a clause: the act that ought to happen for a sake, and whose stake it is",
          keys: "`lexReading:sake` on `/th/` (frame:sake), stance vowel `e`, alone on its claim",
          anchors: "`ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake`, `for-a-sake.md#whose-stake`",
          program: "Row 58's term and no `holds(T)`: `holds(sake(T, Who, S, front, E)) :- on(Id).`, `T` the claim's term, not asserted (a first mention in it is its kind, as under a say word), the root and ending as row 48 writes them, `Who` the `bl-` party after the sake word, else the turn's speaker (`zazozon vezuyol thawethem.`: `sake(ezuyo(z(azozo)),sp(\"a\"),awe,front,m)`). A question asks this term (`yel zazozon vowurol thobathem.`), and an ending `-l` answers one on `-m` and the other way round (`asAsked`, solve-questions.ts). A prescription beside any other frame (a holder, MAY, a hinge, an attitude, a say word), in a list, with details of its own, on a list claim, a clause list or no claim at all (`thawethem.`) stays left",
        },
      },
      noTeaching: { "clause.md#which-covers-which": "the table names words taught later in English, with no form of theirs" },
      noTruth: [
        { why: "What ought to happen for a sake is advice: the sentence does not say that the act happens, and whether it would serve the sake is not true or false of a small world." },
      ],
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "When English puts *should* / *ought to* on doing something for a named sake (*Ahelan ought to sing; it's good for their health*), put a `/th/` word on the clause: sake root, mid-word `th`, **`e`**, then an ending." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "With `e` you have only the advice (a **prescription**) and not the act yet." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "That sentence says the singing *ought* to happen." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." },
        { anchor: "for-a-sake.md#whose-stake", quote: "A sake word with no `/b/` is about your sake." },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "**Not the same job as:** prescription `the`, which says the act *ought* to serve this sake." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "To ask for advice, make the sentence a [question](questions.md#question) with `yel`." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "The *should* is then what you ask about:" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "This asks whether the walking *ought* to happen, not whether it is happening." },
        { anchor: "for-a-sake.md#whose-stake", quote: "With `the` you don't say that the act happens, so the *should* is what a question [asks about](/ought-for-a-sake#sake-force): `yel zazozon vowurol thobathem.` is *Should Azozon walk, for my health?*" },
        { anchor: "for-a-sake.md#whose-stake", quote: "In a command, even a *should* is only your remark: `yol vowurol thobathem blawan.` is *Walk! You should, for your health*, and it asks only for the act." },
        { anchor: "clause.md#which-covers-which", quote: "A word that says the act *should* happen | Is part of the claim, so a question asks about the *should*. In a command it is only your comment, and the command asks for the act" },
        { anchor: "word-reach.md#layer", quote: "A prescription is the one sake word that isn't a remark, because it doesn't say that the act happens." },
      ],
      agentText: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", says: "Advice for a named sake = a `/th/` word on the clause: sake root + mid-word `th`{data-form=form.wordMark.reachSeam} + `e`{data-form=form.vowelSeries.front} + ending (a prescription: you have the advice, not the act yet).", name: "advice-for-named" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", says: "The verb names the act that ought to count toward the sake; the sentence says it ought to happen, not that it is happening: `zahelan vozuyel thobathel blwuzor.` vs the report `zahelan vozuyel.` Whose sake: no `/b/` → your own, `zazozon vezuyol thawethem.` (would help me); the other person's own good → a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the sake word, in the same sentence the themself pointer `blwuzor`: `zazozon vezuyol thawethem blwuzor.` (would help them).", name: "verb-names-act" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", says: "`/b/` = whose sake the act serves, not why they would do it.", name: "whose-sake-act" },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", says: "The reason is yours: on someone else's act the word names what the act serves for you, `zazozon vezuyol thawethom.` ≈ Azozon talks, and to me it is about feeling connected; no form says a reason belongs to whoever is acting. vs prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}: `zazozon vezuyol thawethem.` = the act ought to serve the sake, not that it is happening." },
        { anchor: "for-a-sake.md#whose-stake", says: "A sake word with no `/b/` = your sake, on someone else's act too: `zazozon vezuyol thawetham` ≈ Azozon talks, and that helps me feel connected (what the act serves is your stake, as you see it).", name: "sake-word-with" },
        { anchor: "for-a-sake.md#whose-stake", says: "Someone else's sake → that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the sake word, on every stance and placement (met, unmet, motive on a noun; met, unmet, prescription, motive on the clause): `zazozon vezuyol thawethom blalazun.` (for Alazun's sake), `zalazun vabuyol thawethem blazozon.`, `zewal gawethal blalazun.`, `zabowam wawethul goyom blalazun.` `/b/` = whose stake the act serves, not whose reason it is; it does not change who owns the noun: on `/ɡ/` the noun is still yours (my gift, good for Alazun); someone else's thing → `gegunum` + `/b/`, or `goyom`.", name: "someone-else-s" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", says: "In a question the *should* is what you ask about: `yel zuwen vowurol thobathel.` = Should I walk, for my health? (it asks whether the walking ought to happen, not whether it is happening).", name: "in-question-should" },
        { anchor: "for-a-sake.md#whose-stake", says: "A prescription does not say that the act happens, so a question asks about its *should*: `yel zazozon vowurol thobathem.` (Should Azozon walk, for my health?); in a command it is your remark too, and the command asks only for the act: `yol vowurol thobathem blawan.`", name: "should-in-question" },
      ],
      accept: [{ text: "zahelan vozuyel thobathel blwuzor.", teach: true }, { text: "zazozon vezuyol thawethem.", teach: true }, { text: "zalazun vabuyol thawethem blazozon.", teach: true }, { text: "yel zuwen vowurol thobathel.", teach: true }, { text: "yel zazozon vowurol thobathem.", teach: true }],
      reject: [],
      choose: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", name: "none-of-three", picks: [{ form: "drop `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}", when: "none of the three applies" }, { form: "the command `yol vozuyel.`", when: "telling someone to act outright, with no sake and no reason named" }] },
        { anchor: "for-a-sake.md#whose-stake", name: "asking-whether-act", picks: [{ form: "say the act first, then ask about it: `zazozon vowurol. yel zarth gobatham blawan.`", when: "asking whether the act serves a need" }, { form: "the *for* hook `ol` + a `/b/` word", when: "who the act is for, no sake named" }] },
      ],
    },
    {
      id: "sake.ending.front.concrete",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "invited prescription",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.front.concrete" }],
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Use `-l` when the person invited this move, explicitly or through a clear standing invitation." },
        { anchor: "for-a-sake.md#which-ending-table", quote: "After `e`, the same `-l` says the advice was invited (`thawethel`)." },
      ],
      agentText: [
        { anchor: "for-a-sake.md#which-ending-table", says: "Same `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, both the lasting end: `zazozon vezuyol thawethal.` (helps me feel connected in the long term) vs `zazozon vezuyol thawethul.` (does lasting harm to my relatedness); after `e`{data-form=form.vowelSeries.front} it is invited (`thawethel`), after `o`{data-form=form.vowelSeries.back} lasting (`thawethol`)." },
      ],
      accept: [{ text: "zahelan vozuyel thobathel blwuzor.", teach: true }, { text: "thawethel", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.front.abstract",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unasked prescription",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.front.abstract" }],
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Use `-m` for an unsolicited offer meant to serve the sake, and `-r` for a tryout: a move worth trying to see whether it serves the sake, which is less than a settled recommendation." },
        { anchor: "for-a-sake.md#which-ending-table", quote: "On `the`, use `-l` for an invitation, `-m` for unasked advice, and `-r` for a tryout." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "An ending is your own remark on why the advice is welcome, so it isn't part of what you ask, and the answer can have another one: after a question with `-l`, a *should* with `-m` still says *yes*." },
      ],
      agentText: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", says: "Ending = why you think the move is welcome: `…thel` invited (explicitly or by a clear standing invitation), `…them` unsolicited offer meant to serve the sake, `…ther` tryout, worth trying to see whether it serves the sake; about why you make the move and what it aims at, not whether it succeeds; a gloss of the ending traits (knowing.md#ending-traits): pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} a standing invitation, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a soft open offer, displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} a tryout held for now.", name: "ending-why-you" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", says: "The ending stays your own remark, so an answer can have another one: asked with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, a *should* said with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} says *yes*, and a tryout with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, which is less than a *should*, does not.", name: "ending-in-answer" },
        { anchor: "for-a-sake.md#which-ending-table", says: "Sake words have two ending tables, picked by the stance vowel, so an ending is read by the vowel before it: `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} (*serves* / *met*), `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} (*doing for this sake*) and `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} (*detracts from* / *unmet*) share one scale, *how long the effect lasts* (time horizon of the payoff; on `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} changeability of the harm: irreversible / can be changed / passing); `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} (*ought this act for this sake*) → the warrant: invited / unasked / tryout.", name: "sake-words-have" },
        { anchor: "for-a-sake.md#which-ending-table", says: "On `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} invitation, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} unasked advice, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} tryout; none of the three applies → drop `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}.", name: "on-invitation-unasked" },
      ],
      accept: [{ text: "zahelan vozuyel thobathem blwuzor.", teach: true }, { text: "zazozon vezuyol thawethem.", teach: true }, { text: "zalazun vazuvol thobathem blwuzor.", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.front.resume",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "tryout prescription",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.front.resume" }],
      status: "allowed",
      cite: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "Use `-m` for an unsolicited offer meant to serve the sake, and `-r` for a tryout: a move worth trying to see whether it serves the sake, which is less than a settled recommendation." },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "With `-r`, the English is closer to *could try* than to *ought to*:" },
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A tryout with `-r` doesn't, since *you could try walking* is less than *you should walk*." },
      ],
      accept: [{ text: "zalazun vabuyol thawether blwuzor.", teach: true }],
      reject: [],
    },

    // ---- the motive stance `o` and its time horizon endings: trace only, as above ----
    {
      id: "sake.stance.back",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive tho",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.back" }],
      // The motive alone is row 58's (`word.reading.sake`, sakes/core.ts); `hual` after it is the usual reason.
      solve: {
        fn: "motiveRow",
        rules: [{ head: "always(sake(T, Who, S, back, E))", body: ["on(Id)"], kind: "always" }],
        table: {
          row: 86,
          title: "A usual motive: `hual` after the motive word",
          keys: "`lexReading:sake` on `/th/` (frame:sake), stance vowel `o`, over a bare `lexReading:restrictor` `hual`",
          anchors: "`for-a-sake.md#sake-preference`",
          program: "Row 58 alone, and `hual` marks the motive and not the act: whenever the act happens, it is for that sake. Row 1's `holds(T)`, row 58's `holds(sake(T, Who, S, back, E)) :- on(Id).` and row 15's marker on the sake term, `always(sake(T, Who, S, back, E)) :- on(Id).`, with no `always(T)` (`zuwen vezuyol thawethom hual.`). The motive word covers a bare `hual` with no listed occasion; `hual` before it, the met or unmet vowel, a holder, a carried wrap or any other frame beside the two stays left",
        },
      },
      truth: [
        { says: "{A} {P} thawethom hual.", truth: { does: "P", who: "A" }, cite: { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To say this is the usual reason, add `hual` *always* after the motive word (`…thom` plus `hual`)." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To say this is the usual reason, add `hual` *always* after the motive word (`…thom` plus `hual`)." },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "To state one, put a `/th/` word on the clause: the sake root, mid-word `th`, `o`, then an ending." },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "On `/ɡ/` after a noun of yours, the same stance gives the noun's purpose:" },
      ],
      agentText: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", says: "Motive (*doing it for a sake*: why the act is happening, a description and not a *should*) = a `/th/` word on the clause: sake root + mid-word `th`{data-form=form.wordMark.reachSeam} + `o`{data-form=form.vowelSeries.back} + ending: `zuwen vezuyol thawethom.` (I talk to feel connected).", name: "motive-doing-it" },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", says: "Usual reason → add `hual` after the motive word.", name: "usual-reason-add" },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", saidBy: "sake.stance.front" },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", says: "On `/ɡ/` after a noun, `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} = your noun's purpose: `zewal gawethom.` (my gift is for relatedness).", name: "on-after-noun" },
      ],
      accept: [{ text: "zuwen vezuyol thawethom.", teach: true }, { text: "zazozon vezuyol thawethom.", teach: true }, { text: "zewal gawethom.", teach: true }, "zazozon vavurol thobathom.", "zazozon gobathom vavurol.", "zuwen vezuyol thawethom hual."],
      reject: [],
      choose: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", name: "other-jobs-of", picks: [{ form: "so that (`thovam`), not a sake", when: "*for* an event you aim at" }, { form: "exchange (`heham`)", when: "*for* the other side of a swap" }, { form: "proxy (`hanem`)", when: "acting *for* someone" }, { form: "a *so that … not* dependent", when: "a reason held to keep a cost off" }] },
        { anchor: "for-a-sake.md#motive-tho-time-horizon", name: "situation-prompts-reason", picks: [{ form: "a because hinge, the situation as `/b/`", when: "the situation prompts the reason" }] },
      ],
    },
    {
      id: "sake.ending.back.concrete",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive standing -l",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.back.concrete" }],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "The ending is the time horizon: whether the act serves the sake over time or right away." },
        { anchor: "for-a-sake.md#which-ending-table", quote: "After `o`, it's the lasting end again (`thawethol`), since `tha`, `tho` and `thu` share one scale." },
      ],
      agentText: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", says: "Ending = time horizon, the one *how long the effect lasts* scale of met and unmet, a gloss of the ending traits (knowing#ending-traits): `…thol` pinned, lasting (serves the sake over time), `…thom` open, *for a while* (a stretch: this week, this project; the one to say when unsure, knowing#when-unsure), `…thor` displaced, immediate (right away): `zuwen vezuyol thawethol.` vs `zuwen vezuyol thawethor.` Neither end is better." },
        { anchor: "for-a-sake.md#which-ending-table", saidBy: "sake.ending.front.abstract#sake-words-have" },
        { anchor: "for-a-sake.md#which-ending-table", saidBy: "sake.ending.front.concrete" },
      ],
      accept: [{ text: "zuwen vezuyol thawethol.", teach: true }, { text: "thawethol", teach: true }],
      reject: [],
    },
    {
      id: "sake.ending.back.abstract",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive standing -m",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.back.abstract" }],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "`-m` is the middle, *for a while*: the payoff covers a stretch, such as this week or this project." },
      ],
      agentText: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", saidBy: "sake.ending.back.concrete" },
      ],
      accept: [{ text: "zuwen vezuyol thawethom.", teach: true }, { text: "zewal gawethom.", teach: true }],
      reject: [],
      choose: [
        { anchor: "for-a-sake.md#which-ending-table", name: "on-and-open", picks: [{ form: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the open ending", when: "you cannot tell which ending of `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}, `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} or `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} fits" }] },
      ],
    },
    {
      id: "sake.ending.back.resume",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "motive standing -r",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.back.resume" }],
      status: "allowed",
      cite: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "The ending is the time horizon: whether the act serves the sake over time or right away." },
      ],
      agentText: [
        { anchor: "for-a-sake.md#motive-tho-time-horizon", saidBy: "sake.ending.back.concrete" },
      ],
      accept: [{ text: "zuwen vezuyol thawethor.", teach: true }],
      reject: [],
    },

    // ---- prescription `the` on `/th/` only (`enforce-word.ts`, `prescriptionSlot`).
    // The guard (a sake word whose stance vowel is `e`) and its place before `sakeEnding` stay at the call
    // site: no slot field names the sake stance vowel. The row states the letters. ----
    {
      id: "prescriptionSlot",
      shape: "word",
      rejection: "prescriptionSlot",
      seats: ["stance"],
      status: "allowed",
      message: "prescription (the) goes on /th/ only: it is about an act, not a noun",
      messageAt: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake",
      cite: [{ anchor: "for-a-sake.md#attachment-sites", quote: "Prescription `the` goes on `/th/` only: it is about an act, and a noun is not an act." }, { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "When English puts *should* / *ought to* on doing something for a named sake (*Ahelan ought to sing; it's good for their health*), put a `/th/` word on the clause: sake root, mid-word `th`, **`e`**, then an ending." }],
      agentText: [
        { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", saidBy: "sake.stance.front#advice-for-named" },
        { anchor: "for-a-sake.md#attachment-sites", says: "`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} on `/th/` only (it is about an act; a noun is not an act); what a noun is for → `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back}." },
      ],
      accept: ["zahelan vozuyel thobathel blwuzor.", "zazozon vavurol thobathem.", { text: "zazozon vezuyol thawethem.", teach: true }],
      reject: ["zewal gawethel.", "zewal wawethel goyom."],
    },
    // ---- reservations: prescription `the` on a noun (`/ɡ/`, `/w/`; `sakeSlot` rejects the sake word on every other
    // letter first) ----
    {
      id: "reserved.prescriptionSlot",
      shape: "word",
      complementOf: "prescriptionSlot",
      slots: [{ roles: ["adjective", "nextDescriber"] }],
      slotsList: "rejected",
      status: "open",
      note: "Its endings are the warrant for a move, and a noun is not a move.",
      advice: "For what a noun is for, use `tho` (`gawethom`).",
      site: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake",
      accept: ["zewal gawethom."],
      reject: ["zewal gawethel.", "zewal wawethel goyom."],
    },
  ],
  prose: {
    judged: ["ought-for-a-sake.md", "for-a-sake.md"],
    noise: [
      { anchor: "ought-for-a-sake.md#beginner-fix-it", quote: "A sake word with no `/b/` is about **your** sake; **`blwuzor`** names Ahelan's own.", why: "A practice answer; the rule it restates is on the section above." },
      { anchor: "for-a-sake.md#doing-it-for-a-sake", quote: "The third lists every place a sake word can attach, and the last shows how to name whose stake it is.", why: "A page overview; it states no rule on forms." },
      { anchor: "for-a-sake.md#which-ending-table", quote: "With `a` the payoff is in, with `e` there is only the advice, and with `u` there is none of the sake.", why: "A memory aid for the stance readings; it states no rule on forms." },
      { anchor: "for-a-sake.md#attachment-sites", quote: "This table lists every place a sake word can attach:", why: "A table lead-in; the attachment letters are `sakeSlot`'s row (sakes.md)." },
      { anchor: "for-a-sake.md#whose-stake", quote: "This works on every stance and every placement: met, unmet and motive on a noun, and met, unmet, prescription and motive on the clause.", why: "It gives where the `bl-` host reading holds; no rule rejects a `bl-` word after a sake word." },
    ],
    pending: [
      { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "Their reasons are in their mind, and Ageben has no way to say a reason belongs to whoever is acting.", why: "A gap the language states; no row says what has no form." },
      { anchor: "for-a-sake.md#whose-stake", quote: "A met or unmet sake word on the clause, or a motive, with or without a `bl-` word, is your own remark on what the act serves, so it is one of the words that [stay yours](/clause#which-covers-which): a question or a command asks only about the act.", why: "The `sake` family row's remark (sakes/core.ts) states it, and a remark is no cite, so no row backs the sentence yet." },
    ],
  },
  claimedPages: ["ought-for-a-sake.md"],
  claims: [
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "With `e` you have only the advice (a **prescription**) and not the act yet." }, works: "zazozon vezuyol ….", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "With `e`", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "With `e` you have only the advice (a **prescription**) and not the act yet." }, given: "zazozon vezuyol ….", notFollows: "zazozon vezuyol.", answer: "unknown", yesFrom: "zazozon vezuyol.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "With `e`", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." }, works: "zazozon vezuyol ….", fill: [[{ group: "sakeWord", as: "stance", only: [{ said: "advice", stanceVowel: ["front"] }] }, { group: "noun", as: "hosted" }]] },
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." }, works: "zazozon vezuyol … blwuzor.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "advice", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." }, refused: "zazozon vezuyol blazozon ….", by: "blNoHost", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "advice", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." }, given: "zazozon vezuyol ….", notFollows: "zazozon vezuyol … blazozon.", answer: "unknown", yesFrom: "zazozon vezuyol … blazozon.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "advice", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." }, given: "zazozon vezuyol … blazozon.", notFollows: "zazozon vezuyol ….", answer: "unknown", yesFrom: "zazozon vezuyol ….", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "advice", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "A sake word with no `/b/` is about *your* sake, so advice for the other person's own good names them in a `bl-` word right after the sake word." }, untestable: "That the sake with no `/b/` is yours: the solver has no reading of `bluwen` after an `e` sake word yet, and an `a`, `o` or `u` one is a comment that no question asks about." },
    { cite: { anchor: "for-a-sake.md#whose-stake", quote: "In the same way, the motive `zazozon vezuyol thawethom` is about your relatedness." }, works: "zazozon vezuyol ….", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "the motive", stanceVowel: ["back"] }] }] },
    { cite: { anchor: "for-a-sake.md#whose-stake", quote: "In the same way, the motive `zazozon vezuyol thawethom` is about your relatedness." }, given: "zazozon vezuyol ….", follows: "zazozon vezuyol … bluwen.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "the motive", stanceVowel: ["back"] }] }] },
  ],
  summaries: {
    texts: [
      { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", says: "How firmly the act is put on the listener is a separate choice on `/y/` (`yol` / `yom`, `yal` / `yam`).", name: "how-firmly-act", kind: "noise", about: "remark", why: "a pointer to the speech-act word on `/y/` (speech-moves.md); it states no rule of the sake word" },
      { anchor: "for-a-sake.md#attachment-sites", says: "Where a sake word attaches, by its role letter.", kind: "noise", about: "remark", why: "a lead-in to the list of attachment sites that follows; it states no rule itself" },
      { anchor: "for-a-sake.md#whose-stake", says: "That would be good for my health.)", name: "that-would-be", kind: "noise", about: "remark", why: "the second half of an example's English gloss, split off at its question mark; no rule" },
    ],
    order: [
      { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", order: ["sake.stance.front#advice-for-named", "sake.stance.front#verb-names-act", "sake.stance.front#whose-sake-act", "sake.ending.front.abstract#ending-why-you", "sake.stance.front#in-question-should", "sake.ending.front.abstract#ending-in-answer", "choose sake.stance.front#none-of-three", "noise#how-firmly-act"] },
      { anchor: "for-a-sake.md#motive-tho-time-horizon", order: ["sake.stance.back#motive-doing-it", "sake.ending.back.concrete", "sake.stance.back#usual-reason-add", "sake.stance.front", "sake.stance.back#on-after-noun", "choose sake.stance.back#other-jobs-of", "choose sake.stance.back#situation-prompts-reason"] },
      { anchor: "for-a-sake.md#which-ending-table", order: ["sake.ending.front.abstract#sake-words-have", "sake.ending.front.concrete", "sake.ending.front.abstract#on-invitation-unasked", "choose sake.ending.back.abstract#on-and-open"] },
      { anchor: "for-a-sake.md#attachment-sites", order: ["noise", "sakeSlot#after-noun-of (src/grammar/sakes/core.ts)", "overlay.sake.nextDescriber (src/grammar/sakes/core.ts)", "sakeSlot#on-clause-event (src/grammar/sakes/core.ts)", "sentence.adjectivePackage.W (src/grammar/clause/modifiers.ts)", "prescriptionSlot", "word.reading.sake (src/grammar/sakes/core.ts)"] },
      { anchor: "for-a-sake.md#whose-stake", order: ["sake.stance.front#sake-word-with", "sake.stance.front#someone-else-s", "word.reading.sake (src/grammar/sakes/core.ts)", "noise#that-would-be", "sake.stance.front#should-in-question", "choose sake.stance.front#asking-whether-act", "hostedJob (src/grammar/knowing/core.ts)"] },
    ],
  },
} satisfies GrammarFile;
