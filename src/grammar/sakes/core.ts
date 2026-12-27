// The rows of sakes.md (the sakes family): the sake inventory, the met and unmet stances, the word shape, and the sake family row;
// what the engines do today (filled in P2 of grammar-tables-sakes-restrictors).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/sakes/core.ts",
  families: [
    {
      family: "sake",
      anchor: "sakes.md#word-shape",
      traits: { reach: "clause", order: "text", layer: "remark", owner: "view", doubling: "free" },
      agentText: [
        { anchor: "how-you-feel.md#feeling-word", says: "In a command it still says how the speaker feels; the command asks only for the act (`yol vowurol thudathumum.`)." },
      ],
      // `force × sake` is derived from this remark (`derive`, scope-profiles.ts: `escape:force`), not a pair exception; the
      // prescription member's own layer puts the act word over it (`claimCases`).
      layerCite: { anchor: "for-a-sake.md#whose-stake", quote: "A met or unmet sake word on the clause, or a motive, with or without a `bl-` word, is your own remark on what the act serves, so it is one of the words that [stay yours](/clause#which-covers-which): a question or a command asks only about the act." },
      textCites: [
        { cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["intention", "ability", "occasion"] },
        // A feeling word beside NOTIONAL: notional.md states the pair in each order.
        { cites: [{ anchor: "notional.md#follow-up-endings-notional", quote: "A [feeling word](how-you-feel.md#feeling-no-object) on the clause and NOTIONAL follow the usual rule for order: [the earlier word covers the later](/clause#which-covers-which)." }], with: ["notional"] },
      ],
      members: [
        // A carried channel or holder leaves it outside; a carried NOTIONAL comes before it, so it covers it (a world frame).
        // The solver leaves the feeling word unencoded under either (`left noRow lexReading:sake`, as in its own clause).
        {
          id: "feeling",
          traits: { owner: "speaker" },
          feeling: true,
          escapes: ["carried"],
          insideCarried: { kinds: ["notional"], cite: { anchor: "notional.md#follow-up-endings-notional", quote: "A NOTIONAL carried from an earlier sentence comes before everything in the later one, so it covers a feeling word there too." } },
          anchor: "how-you-feel.md#feeling-word",
        },
        // A prescription does not claim its act, so the *should* is what is claimed and asked; a command asks only for the act.
        {
          id: "prescription",
          member: "prescription",
          stanceVowel: "front",
          traits: { layer: "claim" },
          layerCite: { anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", quote: "The *should* is then what you ask about:" },
          remarkUnder: { act: "command", cite: { anchor: "for-a-sake.md#whose-stake", quote: "In a command, even a *should* is only your remark: `yol vowurol thobathem blawan.` is *Walk! You should, for your health*, and it asks only for the act." } },
          anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake",
        },
        // #whose-stake teaches the sake word on the clause and on `/w/` as well as on `/ɡ/`: its badge shares the
        // family's traits with the `/ɡ/` form's.
        { id: "whose-stake", anchor: "for-a-sake.md#whose-stake" },
      ],
      // The six forms of `FRAME_KEY_TABLE` (scope.ts), each with its reach and anchor there.
      forms: [
        { key: "lexReading:sake", reach: "clause", anchor: "sakes.md#word-shape", inShortReply: "dropped", note: "Met, unmet, motive, prescription. On `/th/` it is about the whole claim (`for-a-sake.md#whose-stake`); on `/ɡ/` it nests under its noun. A `bl-` is whose stake (`party`). Feeling words read here too (`how-you-feel.md#feeling-word`); after one whose urge moves you relative to someone (`e`, `o`, `u`), the `bl-` is the urge's landmark (`hosted`, `reading:feelingLandmark`)" },
        { key: "lexReading:sake:adjective", reach: "noun", anchor: "for-a-sake.md#whose-stake" },
        { key: "xFamily:sake", reach: "clause", anchor: "sakes.md#word-shape", note: "The sake seam; read as `lexReading:sake`" },
        { key: "overlay:sake:stance", reach: "clause", anchor: "sakes.md#word-shape", inShortReply: "dropped" },
        { key: "overlay:sake:nextDescriber", reach: "adjective", anchor: "sakes.md#personal-possession", note: "adjective reach" },
        { key: "overlay:stimulus:adjective", reach: "noun", anchor: "sakes.md#personal-possession", note: "a sake about a noun you do not possess; nests under its noun" },
      ],
      boundaryColumn: "outerFrames",
      // Its layer gives the other value; its word is no `/th/` word, so it carries (read-reply.ts `carries`).
      shortReply: { value: "carried", cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "Everything else carries over: the verb, the nouns, the `/h/` words, and a denial with `vul`." } },
      // No wrap and no composesWith: the solver's sake rows (`sakeRow`, `motiveRow`, translate-sake.ts) stay code.
    },
  ],
  constructions: [
    // ---- the sake word (`enforceWord`, enforce-word.ts, runs these three rows in this order) ----
    // The guard (a sake word with a letter) stays in `enforceWord`.
    {
      id: "sakeSlot",
      shape: "word",
      rejection: "sakeSlot",
      seats: ["adjective", "stance", "nextDescriber"],
      status: "allowed",
      message: "a sake form goes on /ɡ/, /th/, or /w/ only",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "The same word goes in two places." },
        { anchor: "sakes.md#personal-possession", quote: "Put the same met or unmet word you would use on `/ɡ/` on `/w/` immediately before `goyom`, as extra detail on it." },
        { anchor: "for-a-sake.md#attachment-sites", quote: "In Beginner you put met and unmet words on `/ɡ/` after a noun and on `/th/` on the clause. This table lists every place a sake word can attach:" },
      ],
      agentText: [
        { anchor: "sakes.md#word-shape", says: "Slot: on `/ɡ/` it describes a noun you keep; on `/th/` it says how the event itself stands toward the sake: `zazozon vezuyol thuwatham.` (the talking serves my competence) vs `zazozon vezuyol thuwathum.` (detracts from it)." },
        { anchor: "sakes.md#personal-possession", says: "An event takes its sake word on `/th/`, yours or not." },
        { anchor: "for-a-sake.md#attachment-sites", says: "`/ɡ/` after a noun of yours: `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} praise (serves the sake), `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} criticism (detracts from it), `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} the noun's purpose; `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} + sake word = the same adjective before the noun (`glawethal zewal`).", name: "after-noun-of" },
        { anchor: "for-a-sake.md#attachment-sites", says: "`/th/` on the clause: `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} the event serves the sake, `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} the event detracts from it, `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} prescription, `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} motive.", name: "on-clause-event" },
      ],
      accept: [{ text: "zewal gawethal.", teach: true }, { text: "zazozon vezuyol thuwatham.", teach: true }, "zewal wawethal goyom.", { text: "zanal wuwatham goyom.", teach: true }],
      reject: ["zuwatham vezuyol.", "zazozon vezuyol duwatham.", "zazozon vezuyol buwatham.", "zazozon vuwatham.", "zazozon vezuyol huwatham.", "xuwatham zazozon vezuyol.", "yawetham zazozon vowurol.", "zazozon vezuyol blawethal."],
    },
    // A stance of two vowels after `th`. The slot holds on any x family; the site runs it on a sake word only.
    {
      id: "sakeStackedVowel",
      shape: "word",
      rejection: "sakeStackedVowel",
      slots: [{ stanceVowel: 2 }],
      slotsList: "rejected",
      status: "open",
      note: "A sake stance is one vowel, and two vowels after `th` have no reading as a stance.",
      advice: "Write one stance vowel after `th`: `a` for serves, `u` for detracts from.",
      message: "a sake stance is one vowel; stacked vowels after th are the emotion urge after the horizon letter",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "The stance is one vowel, so two vowels in a row after `th` make no sake word." },
        { anchor: "sakes.md#word-shape", quote: "Every sake word has the same four parts: a sake root, mid-word `th`, a stance vowel, and an ending." },
      ],
      agentText: [
        { anchor: "sakes.md#word-shape", says: "The stance is one vowel: two vowels in a row after `th`{data-form=form.wordMark.reachSeam} make no sake word." },
      ],
      accept: ["zazozon guwatham."],
      reject: ["zazozon guwathaol.", "zazozon vezuyol thuwathaom."],
    },
    // The page's list of endings is `-l`, `-m` or `-r`, so `-n` and the three `-r` + letter endings are out. A lateral
    // whose left root is a sake root (`zewal gawethawer.`) raises this id too, in code.
    {
      id: "sakeEnding",
      shape: "word",
      rejection: "sakeEnding",
      slots: [{ endings: ["named", "standInLocked", "standInOpen", "standInNamed"] }],
      slotsList: "rejected",
      status: "allowed",
      message: "a sake word ends in -l / -m / -r (its stance's ending table), with or without an emotion tail",
      cite: [{ anchor: "sakes.md#word-shape", quote: "The ending is `-l`, `-m`, or `-r`, on the one scale of how long the effect lasts, and never `-n`." }],
      agentText: [
        { anchor: "sakes.md#word-shape", says: "Ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the one *how long the effect lasts* scale, never `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}." },
      ],
      accept: [{ text: "zazozon vezuyol thuwatham.", teach: true }, "zewal gawethal.", "zewal gawethar.", "zewal wawethal goyom."],
      reject: ["zazozon vezuyol thuwathan.", "zewal gawethan.", "zewal wawethan goyom.", "zazozon vezuyol thuwatharn.", "zazozon vezuyol thuwatharl.", "zazozon vezuyol thuwatharm.", "zewal gawetharl."],
    },
    // ---- the sake inventory and the sake reading ----
    {
      id: "word.xFamily.sake",
      shape: "word",
      summary: "sake word",
      reader: "A sake word `SAKE-STANCE-ending` (competence, relatedness, pleasure, purpose, …) says how something stands toward that payoff, for the speaker unless a holder, or a `b-` right after it, says whose (after a feeling whose urge moves you, that `b-` is instead what the urge is about). `met` = it serves it, `unmet` = it costs it, `motive` = done for that payoff, `ought` = advice that the act would serve it (`-unasked` not asked for, `-invited` asked for, `-tryout` worth a try); on `met` and `motive` the ending says how far the payoff reaches (`-lasting`, `-for-a-while` a stretch such as this week, `-immediate`); with `ought` the verb is what ought to happen, not what happens. On `g-` after a noun it is about that thing of mine; on `th-` it is about the whole event: `z-X | v-sing | th-pleasure-met-for-a-while` = X sings, and I enjoy it. With a capital tail (`-STAYING-FLEETING`, `-AIMED-LINGERING`) it is the speaker's feeling about it, said piece by piece: the sake part says what happened to the payoff, the urge says which way the feeling pulls (STAYING stay with it, AIMED act on someone, TOWARD turn to someone, GIVING do something for someone, RESISTING push back, AWAY get away, RELEASING let go, PLACATING keep the peace, HELD frozen or holding it in, UNPLACED no clear pull), and the last part how long the feeling lasts (SETTLED it has set in, LINGERING it stays a while, then passes, FLEETING a passing wave). An English emotion word may sum it up (`th-competence-met-for-a-while-TOWARD-LINGERING` = proud, and I want to show someone), but keep the pull it names. `[w-FEELING | g-stimulus]` after a noun = that feeling about the noun.",
      taughtAt: "sakes.md#met",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "sake" }],
      reads: { class: "frame:sake", family: "sake", classKey: "xFamily:sake", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "Every sake word has the same four parts: a sake root, mid-word `th`, a stance vowel, and an ending." },
        { anchor: "sakes.md#sake-inventory", quote: "Nine roots are the sakes you can name, and no other root takes the sake form." },
        { anchor: "can-and-cant.md#ability", quote: "**Compare with:** a [sake](sakes.md) word puts `th` and a vowel after a sake root: `tha` / `thu` is met / unmet (`thuwathum` *competence unmet*)." },
        { anchor: "sakes.md#met", quote: "To say that a belonging of yours *serves* a sake (pays it off), write that thing as a noun, then a `/ɡ/` word: sake root, mid-word `th`, `a`, then an ending." },
        { anchor: "viewpoint.md#a-side-of-a-facing-person", quote: "The [sake](/sakes#sake-inventory) roots are never a direction: after one of them, `th` starts a sake word, even when a root-shaped piece follows ([*Six more urges*](feelings.md#emotion-compose)).", exceptionTo: "word.xFamily.lateral" },
        { anchor: "compound-families.md#which-family-is-this", quote: "After a sake root, letters that look like a root are always that tail. In `guwathamel`, the letters after `th` have the shape of a root with its ending, but `uwa` is a sake root, so the word is the sake word `guwatham` with a feeling tail, never a lateral." },
      ],
      agentText: [
        { anchor: "can-and-cant.md#ability", says: "Not a sake word: sake root + `th`{data-form=form.wordMark.reachSeam} + vowel (`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} met, `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} unmet) vs verb or adjective root + `x`{data-form=form.wordMark.compoundSeam} + vowel." },
        { anchor: "sakes.md#sake-inventory", says: "Nine sake roots, a closed set; no other root takes the sake form: `una` autonomy, `uwa` competence, `owe` understanding, `uro` purpose, `awe` relatedness, `ewa` beneficence, `ode` pleasure, `oba` physical, `uda` unspecified (a sake without picking among the eight)." },
        { anchor: "sakes.md#met", says: "The root picks the sake: `zohahal gobatham.` (physical)." },
        { anchor: "sakes.md#word-shape", says: "Sake word = sake root + mid-word `th`{data-form=form.wordMark.reachSeam} + stance vowel + ending." },
        { anchor: "compound-families.md#which-family-is-this", says: "Exception: after a sake root, letters that look like a root are always the feeling tail (urge vowel + last ending), never a lateral (`guwathamel` = `guwatham` + tail)." },
      ],
      noTeaching: {
        "sakes.md#sake-inventory": "Its sakes.md#sake-inventory cite lists the nine roots; the sake form is taught from sakes.md#met on, so the inventory can show no sake word.",
        "viewpoint.md#a-side-of-a-facing-person": "sets sake roots apart from the arrow roots; the sake pages show the word",
        "compound-families.md#which-family-is-this": "takes `guwathamel` apart on its own, in no sentence; feelings.md#emotion-compose shows the tail in use",
      },
      accept: [{ text: "zazozon vezuyol thuwatham.", teach: true }, "zewal gawethal.", "zewal wawethal goyom.", { text: "zohahal gobatham.", teach: true }, { text: "thuwathum.", teach: true }, "zobewom guwathamel."],
      reject: [],
      // Another root takes no sake form: on `/ɡ/` it is a label reach word.
      differ: [["zewal gawethal.", "zewal gazotham."]],
    },
    {
      id: "word.reading.sake",
      shape: "word",
      summary: "sake reading",
      taughtAt: "sakes.md#met",
      // The same sake word on `/th/` (the event) and on `/ɡ/` (a noun you keep), by its lexicon reading: no overlay row
      // spells a sake word on `/ɡ/`.
      slots: [{ roles: ["adjective", "stance"], reading: ["sake"] }],
      hosted: ["stake"],
      reads: { class: "frame:sake", family: "sake", classKey: "lexReading:sake", reach: "clause" },
      // The realizer writes it as MAY or a channel, after the roles and before the verb, in the order the words cover each
      // other (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late" },
      solve: {
        fn: "motiveRow",
        table: {
          row: 58,
          title: "A motive word on a clause, alone or under a holder",
          keys: "`lexReading:sake` on `/th/` (frame:sake), stance vowel `o`, `a` or `u`",
          anchors: "`for-a-sake.md#sake-preference`, `for-a-sake.md#whose-stake`, `holder.md#holder-plans-and-motives`",
          program: "Alone: row 1 and `holds(sake(T, Who, S, V, E)) :- on(Id).`, `T` the claim's term, the root, stance vowel and ending as row 48 writes them, `Who` the `bl-` party after the sake word, else the turn's speaker (`zazozon vezuyol thawethom.`: `sake(ezuyo(z(azozo)),sp(\"a\"),awe,\"o\",m)`). Under a holder's plain view, stated with a seam channel or carried: *Holders* row 1 and `holds(view(H, sake(T, Who, S, V, E))) :- on(Id).`, `Who` the party, else `H`, never `holds(T)`; the seam channel stays `via` data. Your attitude (row 54) or MIRATIVE (row 71) beside your own motive word goes to the notes, and `uom` and its stance beside it mark the claim as row 63 does (`zazozon vowurol uom thagom thudathum blalazun.`). Prescription (`the`, row 77 alone), `hual` after the motive word, a sake word in a list or with details, MAY or a hinge beside it, MAY as the seam word, a say word, your own channel, and a list claim stay left. A lone met or unmet word with no claim (thanks `thawetham.`, sorry `thawethum blawan.`, thanks-and-sorry.md): `holds(sake(T, Who, S, V, E)) :- on(Id).`, `T` the plain term of the sentence its `link:sakeAct` link points to, `Who` as above; with no sentence before, it claims nothing and goes to the notes, and after a sentence with no plain term it stays left. In a question the sake word stays the asker's, in the notes, and only the act is asked; one whose `bl-` party is a blank is asked",
        },
      },
      truth: [
        { says: "{A} {P} thawethom.", truth: { does: "P", who: "A" }, cite: { anchor: "for-a-sake.md#motive-tho-time-horizon", quote: "A motive describes the act and isn't a *should*." } },
        { says: "{A} {P} thawethom theyom{B:}.", truth: { all: [{ fact: "holds", who: "B", claim: { does: "P", who: "A" } }, { fact: "clues", claim: { fact: "holds", who: "B", claim: { does: "P", who: "A" } } }] }, asks: { truth: { fact: "holds", who: "B", claim: { does: "P", who: "A" } }, cite: { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one." } }, cite: { anchor: "holder.md#holder-plans-and-motives", quote: "With a holder, the motive is the holder's, before or after the seam word, and the seam word says how you know their reason." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "The same word goes in two places." },
        { anchor: "sakes.md#sake-inventory", quote: "The root means the sake in the English column only when it has mid-word `th` and a stance vowel after it (the vowel for *serves* or *detracts from*, taught below)." },
        { anchor: "sakes.md#personal-possession", quote: "A sake word on `/ɡ/` also says the noun is yours, with no separate word for *my*, which keeps thanks and costs short for the things you already call *my X*." },
        { anchor: "sakes.md#met", quote: "The sake word on `/ɡ/` already says the house is yours." },
        { anchor: "social-ties.md#genitive", quote: "A [sake](sakes.md) word on `/ɡ/` also marks the noun as yours, together with how it serves you: `zanal guwatham.` is *My book serves competence.*" },
        { anchor: "for-a-sake.md#attachment-sites", quote: "For several sakes, write several `/ɡ/` or `/th/` words (`guwathal gawethal`), one sake each." },
        { anchor: "for-a-sake.md#whose-stake", quote: "A met or unmet sake word on the clause, or a motive, with or without a `bl-` word, is your own remark on what the act serves, so it is one of the words that [stay yours](/clause#which-covers-which): a question or a command asks only about the act." },
      ],
      agentText: [
        { anchor: "sakes.md#sake-inventory", says: "Sake reading only with mid-word `th`{data-form=form.wordMark.reachSeam} + stance vowel; without it the root is its everyday object: `zunal` ballot, `gunal` ballot-like." },
        { anchor: "sakes.md#met", says: "The sake word on `/ɡ/` already says the noun is yours." },
        { anchor: "sakes.md#word-shape", says: "On `/ɡ/` after `zazozon` it would describe Azozon.", name: "on-after-it" },
        { anchor: "sakes.md#word-shape", says: "Any sake root works on `/th/`, and two `/th/` sake words can stand together: `zuwen vudurol thunatham thodethar.` Without mid-word `th`{data-form=form.wordMark.reachSeam} the root keeps its everyday sense: `gunal` ballot-like, `hodel` adverb from strawberry.", name: "any-sake-root" },
        { anchor: "sakes.md#personal-possession", says: "A sake word on `/ɡ/` also says the noun is yours (no separate word for *my*): `zanal guwatham.` Noun not yours → follow it with `goyom` (*as stimulus*: the thing you react to) and put the same met or unmet word on `/w/` immediately before `goyom`: `zanal wuwatham goyom.`, `zabowam wunathur goyom.` Who owns something with no sake named, or someone else's thing: `gegunum` + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zanal gegunum blazozon.` = the book is Azozon's), never a sake word alone on `/ɡ/`." },
        { anchor: "social-ties.md#genitive", says: "A sake word on `/ɡ/` also marks the noun as yours (`zanal guwatham.`)." },
        { anchor: "for-a-sake.md#attachment-sites", says: "Several sakes → several `/ɡ/` or `/th/` words, one sake each: `zuwen vezuyol thuwathal thawethom.` The noun or verb described keeps its own ending (concrete or abstract)." },
        { anchor: "for-a-sake.md#whose-stake", says: "A met or unmet sake word on the clause, or a motive, with or without `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, is your own remark and stays yours: a question or command asks only about the act, `yel zazozon vowurol thobatham.` (Is Azozon walking?" },
        { anchor: "sakes.md#which-sake", says: "Near pairs: competence (how well it goes; whether it works) vs purpose (worth doing) vs understanding (makes sense); novelty for its own sake → pleasure, novelty that fits → understanding; relatedness (the bond, both ways) vs beneficence (the effect of your act on someone, bond or not); being helped is not your beneficence, it serves whichever sake of yours the help met; purpose (an aim that matters to you) vs beneficence (someone actually better off); autonomy (chose it) vs purpose (it matters).", name: "near-pairs-competence" },
      ],
      noTeaching: {
        "sakes.md#sake-inventory": "Its sakes.md#sake-inventory cite lists the nine roots; the sake form is taught from sakes.md#met on, so the inventory can show no sake word.",
      },
      accept: [{ text: "zazozon vezuyol thuwatham.", teach: true }, { text: "zuwen vudurol thunatham thodethar.", teach: true }, "zazozon thuwatham vezuyol.", "zazozon theguyom vowurol thudathum blalazun.", { text: "zanal guwatham.", teach: true }, { text: "zohahal guwatham.", teach: true }, "zazozon guwatham.", { text: "zuwen vezuyol thuwathal thawethom.", teach: true }, { text: "yel zazozon vowurol thobatham.", teach: true }],
      reject: [],
      // Without the stance vowel the root keeps its everyday sense.
      differ: [["zazozon vezuyol thuwatham.", "zazozon vezuyol thuwam."]],
      choose: [
        { anchor: "sakes.md#which-sake", name: "pick-sake-by", picks: [{ form: "autonomy", when: "*I chose it*" }, { form: "competence", when: "*it worked, I can do this*" }, { form: "understanding", when: "*it makes sense, I learned something*" }, { form: "purpose", when: "*it matters*" }, { form: "relatedness", when: "*we're connected*" }, { form: "beneficence", when: "*someone is better off because of me*" }, { form: "pleasure", when: "*it feels good*" }, { form: "physical", when: "*my body is cared for and safe*" }] },
        { anchor: "sakes.md#which-sake", name: "no-pick-among", picks: [{ form: "`uda`", when: "no pick among the eight" }] },
        { anchor: "sakes.md#which-sake", name: "act-that-serves", picks: [{ form: "name both", when: "an act that serves two sakes" }] },
      ],
    },
    // ---- a lone sake word: the act before it, and whose stake (`sakeActLink`, read.ts; `takesParty`, read-context.ts) ----
    // No slot field holds a sentence with no claim, nor the `bl-` word after the sake word, as for `reading.feelingStake`
    // (feelings/more.ts).
    {
      id: "link.sakeAct",
      shape: "predicate",
      slots: [{ roles: ["stance"], reading: ["sake"] }],
      predicate: "sakeActLink",
      reads: {
        class: "link",
        classKey: "link:sakeAct",
        classNote: "A plain sake word alone, with no claim (thanks `thawetham.`, sorry `thawethum blawan.`), to the sentence before it, the act that met or hurt the sake; with none before it, no `to`. A `bl-` word right after the sake word is whose stake it is (the sake frame's `party`), else the speaker's",
      },
      status: "allowed",
      cite: [
        { anchor: "thanks-and-sorry.md#saying-thanks", quote: "The word is one you know: a [sake word on `/th/`](sakes.md#word-shape) with the stance vowel `a`, the word that says an event serves your sake. Alone, it's a whole sentence about you, and saying it to the one who acted is the thanks." },
        { anchor: "thanks-and-sorry.md#saying-sorry", quote: "The word for that is the sake word on `/th/` with the stance vowel `u`, followed right away by a `bl-` word that names the person." },
      ],
      agentText: [
        { anchor: "thanks-and-sorry.md#saying-thanks", says: "Thanks = a lone `/th/` sake word with stance vowel `a`{data-form=form.vowelSeries.open} (a met word): a whole sentence saying your sake is met, said to the one who acted." },
        { anchor: "thanks-and-sorry.md#saying-sorry", says: "Sorry = a `/th/` sake word with stance vowel `u`{data-form=form.vowelSeries.close} (an unmet word) + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it naming whose sake was hurt; the person you're talking to = `blawan`: `thawethum blawan.` No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → your own sake unmet: `thawethum.` (that hurt my sense of connection).", name: "sorry-sake-word" },
        { anchor: "thanks-and-sorry.md#saying-sorry", says: "The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word can name anyone: `thawethum blalazun.` = a harm to Alazun, even told to someone else.", name: "word-can-name" },
        { anchor: "thanks-and-sorry.md#saying-sorry", says: "Met word + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} person ≠ thanks: `thawetham blalazun.` = the act met Alazun's sake (*Alazun appreciated it*).", name: "met-word-person" },
      ],
      accept: [{ text: "thawetham.", teach: true }, { text: "thawethum.", teach: true }, { text: "thawethum blawan.", teach: true }, { text: "thawethum blalazun.", teach: true }, { text: "thawetham blalazun.", teach: true }],
      reject: [],
      // The `bl-` word says whose stake it is.
      differ: [["thawethum.", "thawethum blawan."], ["thawetham.", "thawetham blalazun."]],
      reader: { says: [
        { anchor: "thanks-and-sorry.md#saying-thanks", says: "Endings = the met sake word's own, how long the effect lasts (sakes#time-horizon-endings-on-met): `…thal` the help lasts, `…tham` *for a while* (the most common; the open ending when unsure, knowing#when-unsure), `…thar` landed right when needed; neither end is better: `thuwathal.` vs `thuwathar.` Name who you thank with a call before it: `yalazun thawetham.`", name: "endings-met-sake" },
        { anchor: "thanks-and-sorry.md#saying-sorry", says: "Sake root = the sake that was hurt: `thuwathum blawan.` Endings = the unmet sake word's own, changeability, how long the harm lasts (sakes#sake-changeability): `…thul blawan` irreversible (*I'm deeply sorry*), `…thum blawan` can be changed (the open ending when unknown), `…thur blawan` passing (*my bad*)." },
      ] },
      choose: [
        { anchor: "thanks-and-sorry.md#saying-thanks", name: "pick-sake-actually", picks: [{ form: "`thawetham.`", when: "the help served relatedness" }, { form: "`thuwatham.`", when: "the help served competence" }, { form: "the met word of the sake the help served", when: "any other sake" }] },
      ],
    },
    // ---- the stance vowel and the ending (`SAKE_FEATURE_CONSTRUCTIONS`): written one by one, since a set row would
    // also write the `e` and `o` stances (the stances file's) and `emotion` (how-you-feel.md) ----
    {
      id: "sake.stance.open",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met tha",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.open" }],
      solve: {
        fn: "sakeRow",
        table: {
          row: 48,
          title: "A sake word on a noun: how that belonging stands toward a sake, and whose stake it is",
          keys: "`lexReading:sake:adjective` (a sake word on `/ɡ/` as the only predicate)",
          anchors: "`sakes.md#met`, `for-a-sake.md#whose-stake`",
          program: "`holds(sake(Thing, Who, Sake, Stance, Ending)) :- on(Id).`, `Who` the `bl-` party after the sake word, else the turn's speaker; the root, stance vowel and ending kept as said, and no `isa` for the sake word (`zohahal guwatham.`: `sake(nm(Id, z), sp(\"a\"), uwa, open, m)`). A sake word in a list, beside a verb, a feeling word, or a sake word with any frame or detail of its own stays left",
        },
      },
      truth: [
        { says: "{A} guwatham {P}.", truth: { does: "P", who: "A" }, cite: { anchor: "sakes.md#word-shape", quote: "On `/ɡ/` after `zazozon`, the sake word would describe Azozon instead." } },
      ],
      status: "allowed",
      cite: [{ anchor: "sakes.md#met", quote: "To say that a belonging of yours *serves* a sake (pays it off), write that thing as a noun, then a `/ɡ/` word: sake root, mid-word `th`, `a`, then an ending." }, { anchor: "sakes.md#word-shape", quote: "The stance vowel is `a` when the thing pays the sake off and `u` when it subtracts from it." }],
      agentText: [
        { anchor: "sakes.md#met", says: "A belonging of yours serves a sake: the noun, then a `/ɡ/` word = sake root + mid-word `th`{data-form=form.wordMark.reachSeam} + `a`{data-form=form.vowelSeries.open} + ending, an adjective on that noun: `zohahal guwatham.` (my house serves competence)." },
        { anchor: "sakes.md#word-shape", says: "Stance vowel: `a`{data-form=form.vowelSeries.open} serves (met), `u`{data-form=form.vowelSeries.close} detracts from (unmet)." },
      ],
      accept: [{ text: "zohahal guwatham.", teach: true }, { text: "zazozon vezuyol thuwatham.", teach: true }],
      reject: [],
      differ: [["zanal guwatham.", "zanal guwathum."]],
    },
    {
      id: "sake.ending.open.abstract",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met time horizon -m",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.open.abstract" }],
      status: "allowed",
      cite: [
        { anchor: "sakes.md#met", quote: "The ending says the payoff's **time horizon**, which is whether the payoff lasts, covers a stretch, or arrives right away." },
        { anchor: "sakes.md#met", quote: "The most common is `-m`, *for a while*:" },
      ],
      agentText: [
        { anchor: "sakes.md#met", says: "Ending = time horizon of the payoff; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the most common, is *for a while*." },
      ],
      accept: [{ text: "zohahal guwatham.", teach: true }, "zazozon vezuyol thuwatham."],
      reject: [],
      differ: [["zanal guwatham.", "zanal guwathal."]],
      choose: [
        { anchor: "sakes.md#time-horizon-endings-on-met", name: "horizon-unsure-open", picks: [{ form: "`…tham`, the open ending", when: "the horizon is unsure" }] },
      ],
    },
    {
      id: "sake.ending.open.concrete",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met time horizon -l",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.open.concrete" }],
      status: "allowed",
      cite: [{ anchor: "sakes.md#time-horizon-endings-on-met", quote: "The pinned `-l` is the lasting end, the open `-m` is the middle, *for a while* (the payoff covers a stretch, such as this week or this project), and the displaced `-r` is the passing end, a payoff right now." }],
      agentText: [
        { anchor: "sakes.md#time-horizon-endings-on-met", says: "Ending on a *serves* word (the sake is met) = time horizon, how long the payoff lasts: `…thal` lasting, `…tham` *for a while* (the payoff covers a stretch: this week, this project), `…thar` immediate.", name: "ending-on-word" },
        { anchor: "sakes.md#time-horizon-endings-on-met", says: "Contrast: `zanal guwathal.` (in the long term) vs `zanal guwathar.` (right now).", name: "contrast-in-long" },
      ],
      accept: [{ text: "zanal guwathal.", teach: true }, { text: "zewal gawethal.", teach: true }],
      reject: [],
      differ: [["zanal guwathal.", "zanal guwathar."]],
    },
    {
      id: "sake.ending.open.resume",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met time horizon -r",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.open.resume" }],
      status: "allowed",
      cite: [{ anchor: "sakes.md#time-horizon-endings-on-met", quote: "The pinned `-l` is the lasting end, the open `-m` is the middle, *for a while* (the payoff covers a stretch, such as this week or this project), and the displaced `-r` is the passing end, a payoff right now." }],
      agentText: [
        { anchor: "sakes.md#time-horizon-endings-on-met", says: "One scale for met and unmet sake words, *how long the effect lasts*, a gloss of the ending traits (knowing.md#ending-traits): pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the lasting end, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the middle, displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the passing end (the settled-to-passing scale from MAY)." },
      ],
      accept: [{ text: "zanal guwathar.", teach: true }, { text: "zodel godethar.", teach: true }],
      reject: [],
      differ: [["zanal guwathar.", "zanal guwatham."]],
    },
    {
      id: "sake.stance.close",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet thu",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.close" }],
      status: "allowed",
      cite: [{ anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "To say that a belonging of yours *detracts from* a sake, write that thing as a noun, then a `/ɡ/` word: sake root, mid-word `th`, `u`, then an ending." }],
      agentText: [
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", says: "A belonging of yours detracts from a sake: the noun, then a `/ɡ/` word = sake root + mid-word `th`{data-form=form.wordMark.reachSeam} + `u`{data-form=form.vowelSeries.close} + ending.", name: "belonging-of-yours" },
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", says: "Contrast: `zanal guwatham.` (serves competence) vs `zanal guwathum.` (detracts from it).", name: "contrast-serves-competence" },
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", says: "One noun can carry a `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} word and a `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} word, in either pairing, joined by a closing `gal` so both say what the noun is: `zanal godethur guwathal gal.` (costly now, good later).", name: "one-noun-can" },
      ],
      accept: [{ text: "zanal guwathum.", teach: true }, "zazozon vezuyol thuwathum.", { text: "zanal godethur guwathal gal.", teach: true }, "zanal godethar guwathul gal."],
      reject: [],
      differ: [["zanal guwathum.", "zanal guwatham."]],
    },
    {
      id: "sake.ending.close.concrete",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet -l",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.close.concrete" }],
      status: "allowed",
      cite: [
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "The ending on a *detracts from* word is **changeability**: the same scale as on a met word, *how long the effect lasts*, now read on the harm." },
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "At the settled end, `-l`, the harm is fixed as far as you can tell:" },
      ],
      agentText: [
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", says: "Ending on a `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} word = changeability, how long the harm lasts, the same *how long the effect lasts* scale as met (pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): `…thul` irreversible (fixed as far as you can tell), `…thum` can be changed (effort or circumstance may soften it; the open ending, knowing.md#when-unsure), `…thur` passing (no lasting impact)." },
      ],
      accept: [{ text: "zanal guwathul.", teach: true }],
      reject: [],
      differ: [["zanal guwathul.", "zanal guwathum."]],
    },
    {
      id: "sake.ending.close.abstract",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet -m",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.close.abstract" }],
      status: "allowed",
      cite: [
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "The ending on a *detracts from* word is **changeability**: the same scale as on a met word, *how long the effect lasts*, now read on the harm." },
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "If you don't know, say `-m`, the open ending ([when you're not sure](knowing.md#when-unsure))." },
      ],
      accept: [{ text: "zanal guwathum.", teach: true }, "zazozon vezuyol thuwathum."],
      reject: [],
      differ: [["zanal guwathum.", "zanal guwathur."]],
    },
    {
      id: "sake.ending.close.resume",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet -r",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.close.resume" }],
      status: "allowed",
      cite: { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "The ending on a *detracts from* word is **changeability**: the same scale as on a met word, *how long the effect lasts*, now read on the harm." },
      accept: ["zabowam wunathur goyom.", { text: "zanal godethur guwathal gal.", teach: true }],
      reject: [],
      differ: [["zanal guwathur.", "zanal guwathul."]],
    },
    // ---- the overlay rows (`lexicon-overlays.csv`, kind `sake`): every sake root on `/th/` and on `/w/` ----
    // A member is the overlay form (`uwam`), not the root a sake word is built on (`uwa`), so `{member}` cannot spell
    // the member's own sake word: every member row carries the page's fixed sentences.
    {
      id: "overlay.sake.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.sake" }],
      hosted: ["stake"],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:sake", family: "sake", classKey: "overlay:sake:stance", reach: "clause" },
      status: "allowed",
      cite: [{ anchor: "sakes.md#word-shape", quote: "Every sake root works the same way on `/th/`:" }],
      agentText: [
        { anchor: "sakes.md#word-shape", saidBy: "word.reading.sake#any-sake-root" },
      ],
      accept: [
        { text: "zuwen vudurol thunatham thodethar.", teach: true },
        { text: "zuwen varuyol thurotham.", teach: true },
        { text: "zazozon vahuyal buwen thawetham.", teach: true },
        { text: "zuwen veduyol balazun thewatham.", teach: true },
        { text: "zuwen vazuvol thobathal.", teach: true },
        { text: "zuwen veluyol thowetham.", teach: true },
        { text: "zazozon vozuyel thudatham.", teach: true },
        { text: "zazozon vezuyol thuwatham.", teach: true },
      ],
      reject: [],
    },
    {
      id: "overlay.sake.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.sake" }],
      eachMember: true,
      memberId: "overlay.{member}.nextDescriber",
      reads: { class: "frame:sake", family: "sake", classKey: "overlay:sake:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [{ anchor: "sakes.md#personal-possession", quote: "Every sake root works the same way before `goyom`:" }, { anchor: "for-a-sake.md#attachment-sites", quote: "On `/w/`, a sake word sits immediately before another adjective." }],
      agentText: [
        { anchor: "sakes.md#personal-possession", says: "Any sake root and either stance vowel can go before `goyom`.", name: "any-sake-root" },
        { anchor: "sakes.md#personal-possession", says: "The `/w/` sake word before another adjective is about that property: `zedudal wodetham gohamul.` (the heat serves pleasure) vs `zedudal wodetham goyom.` (the tea itself).", name: "sake-word-before" },
        { anchor: "for-a-sake.md#attachment-sites", says: "`/w/` sake word immediately before `goyom` = the same stances on a noun that is not yours: `zewal gawethal.` (my gift) vs `zewal wawethal goyom.` (the gift); before another adjective = the stance on that one property, `zedudal wodetham gohamul` (pleasantly hot)." },
      ],
      accept: [
        { text: "zobeval wuwatham goyom.", teach: true },
        { text: "zehahal wurotham goyom.", teach: true },
        { text: "zabowam wawetham goyom.", teach: true },
        { text: "zuzahal wewatham goyom.", teach: true },
        { text: "zerulal wobathum goyom.", teach: true },
        { text: "zalel wowetham goyom.", teach: true },
        { text: "zobahal wudatham goyom.", teach: true },
        { text: "zabowam wunathur goyom.", teach: true },
        { text: "zedudal wodetham goyom.", teach: true },
        { text: "zedudal wodetham gohamul.", teach: true },
      ],
      reject: [],
    },
    {
      id: "overlay.stimulus.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.stimulus", root: "stimulus" }],
      reads: { class: "frame:sake", family: "sake", classKey: "overlay:stimulus:adjective", reach: "noun" },
      status: "allowed",
      cite: [
        { anchor: "sakes.md#personal-possession", quote: "`goyom` with no `/w/` sake word before it names no sake." },
        { anchor: "sakes.md#personal-possession", quote: "When the noun is not yours (weather, a gathering, another person's church), follow it with the adjective **`goyom`**, *as stimulus*, which marks it as the thing you react to (cue: same root as `oyol` *emphasis*: you point at the thing instead of keeping it)." },
      ],
      agentText: [
        { anchor: "sakes.md#personal-possession", saidBy: "word.reading.sake" },
        { anchor: "sakes.md#personal-possession", says: "`goyom` with no `/w/` sake word names no sake; noun `zoyol` = emphasis." },
      ],
      accept: ["zewal goyom.", "zewal wawethal goyom.", { text: "zanal wuwatham goyom.", teach: true }],
      reject: [],
    },
    // ---- reservations (§ Values and sakes) ----
    {
      id: "reserved.sakeSlot",
      shape: "word",
      complementOf: "sakeSlot",
      status: "open",
      note: "A sake word is a stance on a belonging, an unowned noun, or the clause, and these slots are none of those.",
      advice: "For *walks healthily*, use the clause stance (`thobatham`).",
      site: "sakes.md#word-shape",
      accept: ["zewal gawethal.", "zazozon vezuyol thuwatham."],
      reject: ["zuwatham vezuyol.", "zazozon vezuyol duwatham.", "zazozon vezuyol buwatham.", "zazozon vuwatham.", "zazozon vezuyol huwatham.", "xuwatham zazozon vezuyol.", "yawetham zazozon vowurol."],
    },
    {
      id: "reserved.sakeEnding",
      shape: "word",
      complementOf: "sakeEnding",
      slots: [{ endings: ["named"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-36",
      advice: "End the sake word in `-l`, `-m` or `-r`.",
      cite: { anchor: "sakes.md#word-shape", quote: "The ending is `-l`, `-m`, or `-r`, on the one scale of how long the effect lasts, and never `-n`." },
      accept: ["zewal gawethal."],
      reject: ["zazozon vezuyol thuwathan.", "zewal gawethan.", "zewal wawethan goyom."],
    },
    // The `-r` + letter endings: the page's list leaves them out, and no reading is ruled out for good.
    {
      id: "reserved.sakeEndingAfterR",
      shape: "word",
      complementOf: "sakeEnding",
      slots: [{ endings: ["standInLocked", "standInOpen", "standInNamed"] }],
      slotsList: "rejected",
      status: "open",
      note: "A sake word's ending is one letter on the scale of how long the effect lasts, and `-rl`, `-rm` and `-rn` name no step of it.",
      advice: "End the sake word in `-l`, `-m` or `-r`.",
      site: "sakes.md#word-shape",
      accept: ["zewal gawethar."],
      reject: ["zazozon vezuyol thuwatharn.", "zazozon vezuyol thuwatharl.", "zazozon vezuyol thuwatharm.", "zewal gawetharl."],
    },
  ],
  prose: {
    judged: ["sakes.md"],
    noise: [
      { anchor: "sakes.md#which-sake", quote: "You can fix a machine you don't understand, and you can understand stars that you can never change.", why: "an English illustration of two sakes apart, not a rule of the language" },
      { anchor: "sakes.md#which-sake", quote: "An anonymous donation serves beneficence and leaves relatedness alone, and an easy evening with friends serves relatedness with no one helped.", why: "an English illustration of two sakes apart, not a rule of the language" },
      { anchor: "sakes.md#which-sake", quote: "Writing a novel serves purpose with no one helped.", why: "an English illustration of a sake, not a rule of the language" },
      { anchor: "sakes.md#met", quote: "No word in that sentence means *my*.", why: "describes the example above it; the reading is the sake word's own (word.reading.sake)" },
      { anchor: "sakes.md#personal-possession", quote: "To say who owns something without naming a sake, or to name someone else's thing, use `gegunum` *owned by* plus a `bl-` word for the owner, and never a sake word alone on `/ɡ/`:", why: "advice on which form says someone else's thing; a sake word alone on `/ɡ/` is well formed and reads as yours" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "sakes.md#word-shape", quote: "Every sake root works the same way on `/th/`:" }, works: "zuwen vudurol ….", fill: [{ group: "sakeWord", as: "stance" }] },
    { cite: { anchor: "sakes.md#personal-possession", quote: "Every sake root works the same way before `goyom`:" }, works: "zobeval … goyom.", fill: [{ group: "sakeWord", as: "nextDescriber" }] },
    { cite: { anchor: "for-a-sake.md#attachment-sites", quote: "Before `goyom` *as stimulus*, it takes the same stances on a noun that isn't yours ([personal possession](/sakes#personal-possession))." }, worksIn: "zobeval … gohamul.", soWorksIn: "zobeval … goyom.", fill: [{ group: "sakeWord", as: "nextDescriber" }] },
    { cite: { anchor: "for-a-sake.md#attachment-sites", quote: "Before any other adjective, the `/w/` sake word is about that one property: `zedudal wodetham gohamul` is *the tea is pleasantly hot*." }, works: "zedudal wodetham ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "for-a-sake.md#attachment-sites", quote: "Before any other adjective, the `/w/` sake word is about that one property: `zedudal wodetham gohamul` is *the tea is pleasantly hot*." }, works: "zedudal … gohamul.", fill: [{ group: "sakeWord", as: "nextDescriber" }] },
    { cite: { anchor: "for-a-sake.md#attachment-sites", quote: "Before any other adjective, the `/w/` sake word is about that one property: `zedudal wodetham gohamul` is *the tea is pleasantly hot*." }, untestable: "That the sake word is about the one property: the solver has no reading of one under `/w/` yet." },
  ],
  summaries: {
    texts: [
      { anchor: "sakes.md#time-horizon-endings-on-met", says: "Neither end is better.", name: "neither-end-is", kind: "noise", about: "remark", why: "a remark on the endings' worth; no form rule" },
    ],
    order: [
      { anchor: "sakes.md#sake-inventory", order: ["word.xFamily.sake", "word.reading.sake"] },
      { anchor: "sakes.md#which-sake", order: ["choose word.reading.sake#pick-sake-by", "choose word.reading.sake#no-pick-among", "choose word.reading.sake#act-that-serves", "word.reading.sake#near-pairs-competence"] },
      { anchor: "sakes.md#met", order: ["sake.stance.open", "word.reading.sake", "word.xFamily.sake", "sake.ending.open.abstract"] },
      { anchor: "sakes.md#time-horizon-endings-on-met", order: ["sake.ending.open.concrete#ending-on-word", "sake.ending.open.resume", "choose sake.ending.open.abstract#horizon-unsure-open", "noise#neither-end-is", "sake.ending.open.concrete#contrast-in-long"] },
      { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", order: ["sake.stance.close#belonging-of-yours", "sake.stance.close#contrast-serves-competence", "sake.ending.close.concrete", "sake.stance.close#one-noun-can"] },
      { anchor: "sakes.md#word-shape", order: ["word.xFamily.sake", "sake.stance.open", "sakeStackedVowel", "sakeEnding", "sakeSlot", "word.reading.sake#on-after-it", "word.reading.sake#any-sake-root"] },
      { anchor: "sakes.md#personal-possession", order: ["word.reading.sake", "overlay.sake.nextDescriber#any-sake-root", "overlay.sake.nextDescriber#sake-word-before", "overlay.stimulus.adjective", "sakeSlot"] },
    ],
  },
} satisfies GrammarFile;
