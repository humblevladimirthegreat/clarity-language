// The rows of stand-in-vowels.md and stand-in-roles.md (the dependents family): stand-in vowels and named stand-ins;
// what the engines do today (filled in P3 of grammar-tables-speech-dependents).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/dependents/stand-in-vowels.ts",
  constructions: [
    // ---- stand-in-vowels.md#stand-in: the forward stand-ins (classify.ts `standInKind`) ----
    // `standIn.that` and `standIn.whether` are homed on dependents.md (stand-ins.ts); `o` and `u` are this page's.
    {
      id: "standIn.to",
      shape: "word",
      summary: "dorl to",
      taughtAt: "stand-in-vowels.md#stand-in",
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "parser.STAND_IN_CONSTRUCTIONS", root: "rankMore", endings: ["standInLocked", "standInOpen"] }],
      reads: { class: "link", classKey: "lexReading:standIn" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In the main sentence, a **stand-in** holds its place: here **`darl`**, the direct-object letter `d`, then `a`, then `-rl`." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in's vowel says which of these kinds the next sentence is, with the same four vowels as the [act words](/speech-moves#speech-act-beginner) `yal`, `yol`, `yel` and `yul`: `a` a statement, `o` an instruction, `e` a question, `u` something to avoid." },
        {
          anchor: "stand-in-vowels.md#stand-in",
          quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`.",
        },
        { anchor: "cause.md#make", quote: "**Compare with:** *Ask* or *tell someone to* is *tell* with a *to* [stand-in](stand-in-vowels.md#stand-in): `dorl`, the word that holds a place for the instruction in the next sentence." },
      ],
      agentText: [
        { anchor: "cause.md#make", says: "*Ask* / *tell someone to* ≠ *make*: tell + a *to* stand-in (`zazozon vezuyol balazun dorl vezuyol.` = Azozon tells Alazun to speak)." },
        { anchor: "stand-in-vowels.md#stand-in", says: "a stand-in's vowel = the kind of content the next sentence is, same four vowels as the act words: `a`{data-form=parser.JOIN_SERIES.and} statement (`darl` *that …*), `o`{data-form=parser.JOIN_SERIES.rankMore} instruction (`dorl` *to …*), `e`{data-form=parser.JOIN_SERIES.orExactlyOne} question (`derl` *whether …*), `u`{data-form=parser.JOIN_SERIES.not} something to avoid (`durl` *that not / lest …*).", name: "stand-in-s" },
        { anchor: "stand-in-vowels.md#stand-in", says: "In every other case (after `darl` / `derl`, after any hinge, with no plain `/b/`) an inner sentence with no `/z/` says nothing about who does it, like any sentence (no-subject.md#no-subject): `zazozon vowurol thahum blarl dalazun vayebel.` = *because Alazun is seen*, `zazozon valom dorl vehohel.` = wishes for sitting, whoever sits.", name: "in-every-other" },
        { anchor: "stand-in-vowels.md#stand-in", says: "To say who, write the inner `/z/` (`zazozon valom dorl zazozon vehohel.` *wishes to sit*), also when the doer is someone other than the person told (resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} if the name would repeat).", name: "to-say-who" },
        { anchor: "stand-in-vowels.md#stand-in", says: "Near misses: *Don't sit!* as the whole move = `yul`, not `durl`; exact words = a span; *tells that Alazun sits* `darl` ≠ *tells Alazun to sit* `dorl` ≠ *so that Azozon sits* `thovam blarl`.", name: "near-misses-don" },
      ],
      // With no `/z/` the dependent says nothing about who does it, in the told-to shape or out of it (no-subject.md).
      noTeaching: {
        "dependents.md#dependent-clauses": "the vowel is taught later (stand-in-vowels.md#stand-in); dependents.md#dependent-clauses introduces stand-ins with darl and derl only",
      },
      accept: [{ text: "zazozon vezuyol balazun dorl vehohel.", teach: true }, { text: "zazozon vezuyol balazun dorm vehohel.", teach: true }, { text: "zazozon valom dorl zazozon vehohel.", teach: true }, { text: "zazozon valom dorl vehohel.", teach: true }, { text: "zazozon vezuyol balazun dorl vezuyol.", teach: true }],
      reject: [],
      differ: [
        ["zazozon vezuyol balazun dorl vehohel.", "zazozon vezuyol balazun durl vehohel."],
        ["zazozon valom dorl vehohel.", "zazozon valom dorl zazozon vehohel."],
        ["zazozon vezuyol balazun darl zalazun vehohel.", "zazozon vezuyol balazun dorl zalazun vehohel."],
      ],
    },
    {
      id: "standIn.lest",
      shape: "word",
      summary: "durl lest",
      taughtAt: "stand-in-vowels.md#stand-in",
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "parser.STAND_IN_CONSTRUCTIONS", root: "not", endings: ["standInLocked", "standInOpen"] }],
      reads: { class: "link", classKey: "lexReading:standIn" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In the main sentence, a **stand-in** holds its place: here **`darl`**, the direct-object letter `d`, then `a`, then `-rl`." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "English *lest* / *not to* (keep this from happening) uses vowel `u`: `durl`." },
      ],
      noTeaching: {
        "dependents.md#dependent-clauses": "the vowel is taught later (stand-in-vowels.md#stand-in); dependents.md#dependent-clauses introduces stand-ins with darl and derl only",
      },
      accept: [{ text: "zazozon vezuyol balazun durl vehohel.", teach: true }, { text: "zuwen vowurol thovam blurl zuwen vehohel.", teach: true }],
      reject: [],
      differ: [["zazozon vezuyol balazun durl vehohel.", "zazozon vezuyol balazun darl vehohel."]],
    },
    {
      id: "word.ending.standInOpen",
      shape: "word",
      summary: "-rm stand-in",
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInOpen"] }],
      reads: { class: "link", classKey: "ending:standInOpen" },
      status: "allowed",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in", quote: "The ending says how much the next sentence covers, read by its [ending traits](/knowing#ending-traits): pinned `-rl` says it is the whole content, and open `-rm` says it gives only the gist or is not the only thing." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "With `-rm`, sitting is the gist of it, or not the only thing Azozon said:" },
      ],
      agentText: [
        { anchor: "stand-in-vowels.md#stand-in", says: "Ending = how much the next sentence covers, read by the ending traits (knowing.md#ending-traits): pinned `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} the whole content, open `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} only the gist or not the only thing: `darm`, `dorm`, `derm`, `durm`; unsure whether it is the whole content → `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} (knowing.md#when-unsure)." },
      ],
      accept: [{ text: "zazozon vezuyol balazun dorm vehohel.", teach: true }, "zazozon vezuyol darm zalazun vehohel."],
      reject: [],
      differ: [["zazozon vezuyol balazun dorl vehohel.", "zazozon vezuyol balazun dorm vehohel."]],
    },
    // ---- stand-in-vowels.md#stand-in-back: the letters a stand-in takes ----
    // A stand-in on `/ɡ/` `/h/` `/w/` `/th/`, or a forward or back one on `/v/` (`enforceStandIn`,
    // src/parse/enforce-word.ts): split by status, `/ɡ/` closed (D-32), `/h/` `/w/` `/th/` and `/v/` open. On `/v/`
    // only the named `-rn` has a reading (`word.ending.standInNamed`). Any stand-in ending on `/y/`, and the back and named ones
    // on `/x/`, are closed with the forward `/x/` stand-in (D-82, `reserved.standInRole.yx`): neither letter marks a role.
    // A named stand-in in `-rn` takes two vowels too (`daorn`), so the `/ɡ/` `/h/` `/w/` `/th/` rows name those as well
    // (`oe` is `reserved.standInNamed.oe`'s): the parser read them on `/ɡ/` `/h/` `/th/` as the join word with its
    // ending dropped (`haern` as `h-and/or`), and on `/w/` gave no id.
    {
      id: "standInRole",
      shape: "word",
      rejection: "standInRole",
      slots: [
        { roles: ["adjective"], set: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInLocked", "standInOpen", "standInBack", "standInNamed"] },
        { roles: ["adjective"], set: "parser.JOIN_SERIES", root: "inOrder", endings: ["standInNamed"] },
        { roles: ["adjective"], set: "parser.JOIN_SERIES", root: "everythingBut", endings: ["standInNamed"] },
        { roles: ["adjective"], set: "parser.JOIN_SERIES", root: "rankLess", endings: ["standInNamed"] },
        { roles: ["adjective"], set: "parser.JOIN_SERIES", root: "andOr", endings: ["standInNamed"] },
        { roles: ["adjective"], set: "parser.JOIN_SERIES", root: "anythingBut", endings: ["standInNamed"] },
      ],
      slotsList: "rejected",
      status: "closed",
      decision: "D-32",
      advice: "For *such*, use whole-stem `-r`; for *like that*, `hewem blarth`.",
      message: "stand-ins (-rl -rm -rth -rn) fill /z/ /d/ /b/ only; there is no stand-in on /ɡ/ /h/ /w/ /th/ /x/ /y/, and none on /v/ but a named -rn verb (such is whole-stem -r, like that is `hewem blarth`)",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "A stand-in fills a participant's place, so it takes only the letters that [hold a participant](/pronouns#role-pointers) (`/z/`, `/d/`, `/b/`), for the same reason as a pointer." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in fills a role in the main sentence, either the subject, the object, or the `bl-` word after a hinge." },
      ],
      agentText: [
        { anchor: "stand-in-vowels.md#stand-in-back", says: "Other role letters: `blarth` after a hinge (*because of that*) or after `hewem` (*like that*), `zarth` as the subject; a stand-in fills a participant's place → only the letters that hold one, `/z/` `/d/` `/b/`, same reason as a pointer (pronouns.md#role-pointers); a verb holds none → `/v/` takes no `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} / `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} (`varl`, `varm`, `varth` are not words); `/y/` and `/x/` words fill no role → no stand-in ending on them either (`yarl`, `yarth`, `xarth` are not words)." },
      ],
      accept: [{ text: "zazozon vowurol. zalazun vowurol hewem blarth.", teach: true }],
      reject: ["garl", "garth", "garm", "garn", "gaern", "zazozon gaorn vowurol."],
    },
    {
      id: "reserved.standInRole.hwth",
      shape: "word",
      complementOf: "standInRole",
      slots: [
        { roles: ["adverb", "nextDescriber", "stance"], set: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInLocked", "standInOpen", "standInBack", "standInNamed"] },
        { roles: ["adverb", "nextDescriber", "stance"], set: "parser.JOIN_SERIES", root: "inOrder", endings: ["standInNamed"] },
        { roles: ["adverb", "nextDescriber", "stance"], set: "parser.JOIN_SERIES", root: "everythingBut", endings: ["standInNamed"] },
        { roles: ["adverb", "nextDescriber", "stance"], set: "parser.JOIN_SERIES", root: "rankLess", endings: ["standInNamed"] },
        { roles: ["adverb", "nextDescriber", "stance"], set: "parser.JOIN_SERIES", root: "andOr", endings: ["standInNamed"] },
        { roles: ["adverb", "nextDescriber", "stance"], set: "parser.JOIN_SERIES", root: "anythingBut", endings: ["standInNamed"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "Not guessable: a sentence filling an adverb slot could be its manner, its time, or its condition.",
      advice: "For *such*, use whole-stem `-r`; for *like that*, `hewem blarth`.",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "A stand-in fills a participant's place, so it takes only the letters that [hold a participant](/pronouns#role-pointers) (`/z/`, `/d/`, `/b/`), for the same reason as a pointer." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in fills a role in the main sentence, either the subject, the object, or the `bl-` word after a hinge." },
      ],
      accept: [],
      reject: ["harth", "tharn", "warl", "harl", "thorm", "hurm", "worth", "thern", "haern", "thuorn", "zazozon waern vowurol.", "zazozon vowurol huarn."],
    },
    {
      id: "reserved.standInRole.verb",
      shape: "word",
      complementOf: "standInRole",
      slots: [{ roles: ["verb"], set: "parser.JOIN_SERIES", endings: ["standInLocked", "standInOpen", "standInBack"] }],
      slotsList: "rejected",
      status: "open",
      note: "Not guessable: a verb standing for a sentence could be *does so*, *says so* or *is so*.",
      advice: "For *does so*, say the verb again; for *says so*, a say verb with `darth` (`zazozon vezuyol darth.`).",
      cite: { anchor: "stand-in-vowels.md#stand-in-back", quote: "A verb holds no participant, so `/v/` takes no `-rl`, `-rm` or `-rth`: `varl`, `varm` and `varth` are not words." },
      accept: [{ text: "zazozon vezuyol darth.", teach: true }],
      reject: ["varl", "varm", "varth", "vorl", "verth", "vaorl", "zalazun vehohel. zazozon varth."],
    },
    // Before this row the parser read each spelling with its ending dropped, as the act word (`yarl` as `yal`) or the
    // clause join (`xarth` as `xal`). A hooked `/x/` join never reaches it (`enforceStandIn`).
    {
      id: "reserved.standInRole.yx",
      shape: "word",
      complementOf: "standInRole",
      slots: [
        { roles: ["act"], set: "parser.JOIN_SERIES", endings: ["standInLocked", "standInOpen", "standInBack", "standInNamed"] },
        { roles: ["joiner"], set: "parser.JOIN_SERIES", endings: ["standInBack", "standInNamed"] },
      ],
      slotsList: "rejected",
      status: "closed",
      decision: "D-82",
      advice: "To open a sentence, use the act word (`yal`) or the clause join (`xal`); to point back at what was said, a stand-in on `/z/` `/d/` `/b/` (`zazozon vezuyol darth.`).",
      cite: [{ anchor: "stand-in-vowels.md#stand-in-back", quote: "`/y/` and `/x/` words fill no role in a sentence, so they take no stand-in ending either: `yarl`, `yarth` and `xarth` are not words." }],
      agentText: [
        { anchor: "stand-in-vowels.md#stand-in-back", saidBy: "standInRole" },
      ],
      accept: ["yal zazozon vowurol.", "zazozon vowurol xal zalazun vehohel.", { text: "zazozon vezuyol darth.", teach: true }],
      reject: ["yarl", "yarth", "yarn", "xarth", "xarn", "xurth", "yarm", "yorl", "xaorn", "xaerth", "yaerth", "yarl zazozon vowurol.", "zazozon vowurol. xarth zalazun vehohel."],
    },
    // A forward stand-in on `/x/` (`enforceClauseStandIn`, src/parse/enforce-word.ts).
    {
      id: "standInClause",
      shape: "word",
      rejection: "standInClause",
      slots: [{ roles: ["joiner"], set: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInLocked", "standInOpen"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-82",
      advice: "For clause *and*, use the clause join `xal` or `xan` (`zazozon vowurol xal zalazun vehohel.`).",
      message: "a stand-in fills a role (/z/ /d/ /b/, or bl- after a hinge), and /x/ marks no role, so there is no /x/ stand-in (xarl xorl xerl xurl, -rm); clause and is the clause join `xal` / `xan`",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in is not a join, so it never takes `/x/`: there is no `xarl` for *and that*." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "`/x/` marks no role, so the sentence after it would have no role to fill." },
      ],
      agentText: [
        { anchor: "stand-in-vowels.md#stand-in", says: "A stand-in does not itself state, ask or command → the outer sentence stays a statement; it is not a join and never takes `/x/`: a stand-in fills a role (subject, object, or `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after a hinge) and `/x/` marks no role, so `xarl` (and any `/x/` stand-in) has no reading (clause *and* = `xal` / `xan`; `zazozon vowurol xal zalazun vehohel.`)." },
      ],
      accept: [{ text: "zazozon vowurol xal zalazun vehohel.", teach: true }],
      reject: ["xarl", "xorl", "xerl", "xurl", "xarm", "xorm", "xerm", "xurm"],
    },
    // `-rl` / `-rm` / `-rth` on a join series that is no stand-in vowel (`STAND_IN_SERIES`, classify.ts): before this
    // row the parser read each `-rl` / `-rm` spelling as the join word with its ending dropped (`daerl` as `dael`), and
    // the glosser wrote it as `that-clause`, though no sentence could follow it; the word grammar read no `-rth` one.
    // `/v/` and `/y/` are the rows above's, on every series, and so is `/x/` on `-rth` (`reserved.standInRole.yx`).
    {
      id: "reserved.standInSeries",
      shape: "word",
      rejection: "standInSeries",
      slots: [
        { roles: ["subject", "object", "extraNoun", "adjective", "adverb", "nextDescriber", "stance", "joiner"], set: "parser.JOIN_SERIES", notSet: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInLocked", "standInOpen"] },
        { roles: ["subject", "object", "extraNoun", "adjective", "adverb", "nextDescriber", "stance"], set: "parser.JOIN_SERIES", notSet: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInBack"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "Two vowels name a kind of content only on `-rn` (`daorn` *a confirmation*). With `-rl`, `-rm` or `-rth` the word could stand in for content of that kind, or be the join word with a stand-in's ending; neither is guessable.",
      advice: "For *that …*, use a stand-in with one vowel (`darl`, `blarl`), and to point back, one in `-rth` (`darth`); to name the kind of content, a word in `-rn` (`daorn`); to close a list, the join word on its own ending (`dael`).",
      message: "a stand-in in -rl, -rm or -rth has one vowel, a / o / e / u, the kind of content it stands for (`darl`, `blorm`, `darth`); two vowels name a kind of content only in -rn (`daorn`), and a join word ends in -l, -m, -n or -r (`dael`)",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in's vowel says which of these kinds the next sentence is, with the same four vowels as the [act words](/speech-moves#speech-act-beginner) `yal`, `yol`, `yel` and `yul`: `a` a statement, `o` an instruction, `e` a question, `u` something to avoid." },
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "The vowel still says what kind of content it is, and the word stands for the most recent content of that kind:" },
      ],
      accept: [{ text: "zazozon vezuyol balazun dorl vehohel.", teach: true }, "zazozon vehohel hewem blarl zalazun vayebel.", "zazozon vayebel dalazun dedudal dael."],
      reject: ["blaerl", "blaorl", "blaerm", "bluerl", "bluarl", "daerl", "zoerm", "gaerl", "haorl", "waerl", "thuorl", "xaerl", "daerth", "blaerth", "zuorth", "gaerth", "thoerth", "zazozon vehohel hewem blaerth.", "zalazun vehohel. zazozon vezuyol daerth.", "zazozon vehohel hewem blaerl.", "zazozon vayebel dalazun dedudal daerl.", "verulal theyol blaerl zugalal gagulel."],
    },
    // `blurl` / `blurm` after a hinge: only after the so-that hinge (`ovam`, `oval`) or the if hinge (`ohem`). Its site
    // (`enforceHostedStandIn`, src/parse/enforce-structure.ts) runs this row on a hinge, and then throws `standInHost`
    // for a stand-in that is no `bl-` word, so a `u` stand-in on another letter (`thovam durl`, `thahum burl`) is that row's.
    {
      id: "standInHostUndo",
      shape: "partner",
      rejection: "standInHostUndo",
      slots: [{ set: "overlay.clauseHinge" }],
      partner: {
        side: "after",
        need: "forbidden",
        adjacent: true,
        slot: { roles: ["extraNoun"], bl: true, kind: "standIn", root: "not" },
        except: [
          { host: { set: "overlay.clauseHinge", roots: ["soThat", "soThatOnly"] }, partner: { roles: ["extraNoun"], bl: true, kind: "standIn", root: "not" } },
          { host: { set: "overlay.clauseHinge", root: "if" }, partner: { roles: ["extraNoun"], bl: true, kind: "standIn", root: "not" } },
        ],
      },
      status: "allowed",
      message: "`blurl` follows only the so-that hinge `thovam` or the if hinge `thohem`",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in", quote: "There are two exceptions, both with **`blurl`**: `thovam blurl` (*so that … not*) and `thohem blurl` (*unless*)." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "English *unless* is *if … not*: keep the *if* hinge `thohem` and use `blurl` after it in the same way." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "The sentence after `blurl` is the condition that must not hold:" },
      ],
      agentText: [
        { anchor: "stand-in-vowels.md#stand-in", says: "After a hinge: `blarl` (`blarm` for gist) for *because* / *if* / *although* / *so that*; two exceptions, both `blurl`: `thovam blurl` = *so that … not*, `thohem blurl` = *unless* (the next sentence is the condition that must not hold)." },
      ],
      // After the if hinge the solver writes the condition negated, `if(neg(c(Id)), o(Id))` (translation row 5, `hinge`).
      differ: [["zazozon vowurol thohem blurl zalazun vezuvel.", "zazozon vowurol thohem blarl zalazun vezuvel."]],
      accept: [
        "zazozon vowurol thovam blurl zalazun vezuvel.",
        { text: "zazozon vowurol thohem blurl zalazun vezuvel.", teach: true },
        { text: "zuwen vowurol thovam blurl zuwen vehohel.", teach: true },
        "zazozon vowurol thoval blurl zalazun vezuvel.",
      ],
      reject: [
        "zazozon vowurol thahum blurl zalazun vezuvel.",
        "zazozon vowurol thahum blurm zalazun vezuvel.",
        "zazozon vowurol thohel blurl zalazun vezuvel.",
        { text: "zazozon vowurol thovam durl zalazun vezuvel.", rejection: "standInHost" },
        { text: "zazozon vowurol thahum burl zalazun vezuvel.", rejection: "standInHost" },
      ],
    },
    // ---- the unpicked marker on a stand-in (`enforceUnpicked`, src/parse/enforce-word.ts) ----
    // `gohevem` takes the stand-in before it, `glohevem` the one after it: the side follows the marker's `gl-`, which no
    // partner field states (run-state R8, Fields).
    {
      id: "overlay.unpicked.adjective",
      shape: "word",
      reader: "`g-UNPICKED` right after a stand-in on `-rm` (or `gl-UNPICKED` right before it) leaves the stand-in's ending choice open: `z-X | v-tell | b-Y | [d-to-clause.open | g-UNPICKED] | v-sit` = X tells Y to sit, with no claim whether that is the whole instruction or only its gist. It never adds a meaning of its own; drop it and the stand-in reads as its usual `-rm`.",
      slots: [{ roles: ["adjective"], set: "overlay.unpicked" }],
      reads: {
        class: "detail:unpicked",
        classKey: "overlay:unpicked:adjective",
        attaches: "word",
        classNote: "Beside a stand-in on `-rm` (`gohevem` right after it, `glohevem` right before it): a detail of the stand-in's `standIn` link (`details`), not one of its adjectives; the link's `values.ending` moves to `values.unpicked`",
      },
      // The realizer writes the `/ɡ/` word right after the stand-in, never `glohevem` before it (body-stand-in.ts `standInWords`).
      prefer: { preferSlot: "afterHost" },
      status: "allowed",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in", quote: "To leave even that unclaimed, mark the `-rm` stand-in with the unpicked marker." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "`zazozon vezuyol glohevem darm zalazun vehohel.` says the same." },
      ],
      accept: [{ text: "zazozon vezuyol darm gohevem zalazun vehohel.", teach: true }, { text: "zazozon vezuyol glohevem darm zalazun vehohel.", teach: true }],
      reject: [],
      same: [["zazozon vezuyol darm gohevem zalazun vehohel.", "zazozon vezuyol glohevem darm zalazun vehohel."]],
    },
    {
      id: "unpickedStandIn",
      shape: "predicate",
      rejection: "unpickedStandIn",
      slots: [{ set: "overlay.unpicked" }, { roles: ["subject", "object", "extraNoun"], set: "parser.STAND_IN_CONSTRUCTIONS" }],
      predicate: "enforceUnpicked",
      status: "allowed",
      message: "on a stand-in the unpicked marker is /ɡ/: `gohevem` right after it or `glohevem` right before it (`dorm gohevem`), never `wohevem`; `gohevem` beside any other word has no reading",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in", quote: "On a stand-in it is an adjective, `gohevem` right after it or `glohevem` right before it, never `wohevem`:" },
        { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." },
      ],
      accept: [{ text: "zazozon vezuyol darm gohevem zalazun vehohel.", teach: true }, { text: "zazozon vezuyol glohevem darm zalazun vehohel.", teach: true }],
      reject: [
        "zazozon vezuyol wohevem darm zalazun vehohel.",
        "zodozel gohevem veruvol.",
      ],
    },

    // ---- stand-in-vowels.md#stand-in-back: pointing back (`-rth`) ----
    {
      id: "word.reading.standInBack",
      shape: "word",
      summary: "backward stand-in",
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInBack"] }],
      reads: {
        class: "link",
        classKey: "lexReading:standInBack",
        classNote: "`-rth`: points back to the most recent content of its kind (see [links](#links))",
      },
      solve: {
        fn: "Translator.term",
        table: {
          row: 40,
          title: "A stand-in pointing back holds that content (R4d-8)",
          keys: "`lexReading:standInBack` (link) in `/z/`, `/d/`, `/b/` (`darth`, `durth`, `zarth`)",
          anchors: "`stand-in-vowels.md#stand-in-back`",
          program: "The reader's `to` is the most recent content of the vowel's kind (`a` a statement, `e` a question, `o` an instruction, `u` *not* / *lest*): an earlier sentence by its act word, or a dependent a stand-in of that vowel fills. The role's term is that sentence's own term (row 64) as a nested clause, not asserted, as a forward stand-in's dependent is written: `cl(T)`, `cl(neg(T))` for a denied sentence, and `cl(grp(Id, K))` for a joined one, `K` the stand-in's role. A content that is no statement carries the stand-in's vowel, `cl(V, T)` with `V` `o`, `e` or `u`, forward or back, so *told to sit* never answers *said that … sits*. Nothing is claimed again (`zalazun vehohel. zazozon vezuyol darth.`: `ezuyo(z(azozo), d(cl(ehohe(z(alazu)))))`)",
        },
      },
      truth: [
        { says: "{A} {P}. {B} vezuyol darth.", truth: { all: [{ does: "P", who: "A" }, { fact: "says", who: "B", claim: { does: "P", who: "A" } }] }, cite: { anchor: "stand-in-vowels.md#stand-in-back", quote: "Nothing follows it, so the sentence ends as usual and the content is not said again." } },
        { says: "{A} {P}. {B} {Q} thahum blarth.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "reason", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }] }, cite: { anchor: "stand-in-vowels.md#stand-in-back", quote: "The word stands for all of it, as it was said." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "To point back instead, end the stand-in in `-rth`." },
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "Nothing follows it, so the sentence ends as usual and the content is not said again." },
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "With nothing of its kind said before it, `-rth` stands for content you both already know, the way [resume](/pronouns#resume-r) `-r` with no earlier word means the one you both know." },
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "In short, `-rth` looks for content of its vowel's kind, takes the latest, looks back as far as the last goodbye, and with nothing there means the content you both know." },
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "In the goodbye sentence itself, `-rth` still points back, so you can take up a claim as you leave.", exceptionTo: "stand-in-vowels.md#stand-in-back" },
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "A greeting claims nothing, so a hello is passed over and `-rth` stands for the content before it.", exceptionTo: "stand-in-vowels.md#stand-in-back" },
      ],
      agentText: [
        { anchor: "stand-in-vowels.md#stand-in-back", says: "`-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} on a stand-in points back at content already said: nothing follows it, and the content is not said again (`zalazun vehohel. zazozon vezuyol darth.` = Alazun sits.", name: "on-stand-in" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "The content can be anything a sentence says: a verbless sentence, a denied event, several sentences chained with `/x/`.", name: "content-can-be" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "The word stands for all of it as it was said, the denial and the whole chain included.", name: "word-stands-for" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "Resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} picks up one word ≠ `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} picks up what was said.", name: "resume-picks-up" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "Nothing of its kind before it → the content you both already know, as resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with no earlier word (`zazozon vezuyol darth.` as a first sentence).", name: "nothing-of-its" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "One line: key = the vowel's kind of content, selector = the latest, window = the conversation since the last goodbye (a quote its own), fallback = the content you both know.", name: "one-line-key" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "*Such* = whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; *then* / *so* = a hinge + `blarth`.", name: "such-whole-stem" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "Order: `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} stand-in ends its sentence because its content follows (dependents.md#dependent-clauses); `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} sits anywhere since its content came before → a `blarth` pair may come first.", name: "order-stand-in" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "`-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} hold a place for the next sentence instead.", name: "hold-place-for" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "The goodbye sentence itself still points back.", name: "goodbye-sentence" },
        { anchor: "stand-in-vowels.md#stand-in-back", says: "A greeting claims nothing → a hello is skipped; a bare name that answers a question is content.", name: "greeting-claims-nothing" },
      ],
      accept: [
        { text: "zalazun vehohel. zazozon vezuyol darth.", teach: true },
        { text: "zazozon vowurol. zarth gunugem.", teach: true },
        { text: "zalazun vezuyol. zazozon vowurol thahum blarth.", teach: true },
        { text: "zazozon vezuyol darth.", teach: true },
        "zalazun gadamul. zazozon vezuyol darth.",
        "zalazun vehohel vul. zazozon vezuyol darth.",
        "zalazun vehohel xam zazozon veruvol. zahelan vezuyol darth.",
        { text: "zalazun vezuyol. thahum blarth thagom zazozon vowurol.", teach: true },
        "alazuxan. zazozon vowurol. alazuxan zawan vebal darth.",
        "zalazun vehohel. ahelan. zazozon vezuyol darth.",
      ],
      reject: [],
      differ: [["zodozel veruvol. zazozon dodozer vayebel.", "zodozel veruvol. zazozon vayebel darth."]],
    },
    {
      id: "word.ending.standInBack",
      shape: "word",
      summary: "-rth backward stand-in",
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInBack"] }],
      reads: { class: "link", classKey: "ending:standInBack" },
      status: "allowed",
      cite: [{ anchor: "stand-in-vowels.md#stand-in-back", quote: "The vowel still says what kind of content it is, and the word stands for the most recent content of that kind:" }, { anchor: "phonotactics.md#phonotactics", quote: "`-rth` | word-final | a stand-in that points back to a claim; the only word-final `th`", exceptionTo: "sound.wordClose" }],
      noTeaching: {
        "phonotactics.md#phonotactics": "a row of the word-shape table; the stand-in section shows the word",
      },
      accept: [{ text: "zalazun vehohel. zazozon vezuyol darth.", teach: true }],
      reject: [],
    },
    // One row per stand-in vowel: the content pointed back to is the latest earlier content whose vowel matches
    // (read.ts `earlierFor`).
    {
      id: "standInBack",
      shape: "word",
      memberEntries: { and: { summary: "darth that same claim" }, rankMore: { summary: "dorth that same instruction" }, orExactlyOne: { summary: "derth that same question" }, not: { summary: "durth that same don't" } },
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "parser.STAND_IN_CONSTRUCTIONS", endings: ["standInBack"] }],
      eachMember: true,
      memberId: "standInBack.{member}",
      reads: { class: "link", classKey: "lexReading:standInBack" },
      status: "allowed",
      cite: [
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "To point back instead, end the stand-in in `-rth`." },
        { anchor: "stand-in-vowels.md#stand-in-back", quote: "The vowel still says what kind of content it is, and the word stands for the most recent content of that kind:" },
      ],
      agentText: [
        { anchor: "stand-in-vowels.md#stand-in-back", says: "The vowel says the kind, and the word stands for the most recent content of that kind: `darth` the last statement (*so* / *that*), `derth` the last question, `dorth` the last instruction, `durth` the last *not* / *lest* content (*I hope not*)." },
      ],
      accept: ["zazozon vezuyol balazun d{member}rl zalazun vehohel. zalazun valom d{member}rth.", { text: "zalazun vehohel. zazozon vezuyol darth.", teach: true }],
      reject: [],
      differ: [
        [
          "zazozon vezuyol balazun d{member}rl zalazun vehohel. zalazun valom d{member}rth.",
          "zazozon vezuyol balazun d{other}rl zalazun vehohel. zalazun valom d{other}rth.",
        ],
      ],
    },

    // ---- stand-in-roles.md#speech-act-verbs: named stand-ins (`-rn`; classify.ts `isNamedStandIn`) ----
    // The one join series that names no stand-in (`NAMED_STAND_IN_SERIES`, classify.ts; its polar word is `yoel`): before this row the parser read
    // each spelling as the tie join with its ending dropped (`voern` as `voel`), and on `/w/` gave no id. `/x/` and `/y/`
    // never reach it: `reserved.standInRole.yx` takes them first.
    {
      id: "reserved.standInNamed.oe",
      shape: "word",
      rejection: "standInNamedSeries",
      slots: [{ roles: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "nextDescriber", "stance"], set: "parser.JOIN_SERIES", root: "equalRank", endings: ["standInNamed"] }],
      slotsList: "rejected",
      status: "open",
      note: "The page teaches five two-vowel words in `-rn`. A sixth would follow the polar word `yoel` (*I won't answer*), but what its next sentence would be, the question passed on or the answer withheld, is not guessable.",
      advice: "For a speech act, use a taught word in `-rn` (`vaorn`, `vuern`); for a tie, the join word on its own ending (`voel`).",
      message: "no word in -rn has the vowels `oe`: the words in -rn name a taught kind of content, with one vowel (`varn`, `dorn`) or two (`vaorn`, `duern`); the tie join ends in -l, -m, -n or -r (`voel`)",
      cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "The five verbs with two vowels accept or reject something." },
      accept: [{ text: "zazozon vaorn zalazun vehohel.", teach: true }, "zazozon vayebel vehohel voel."],
      reject: ["voern", "doern", "zoern", "boern", "goern", "hoern", "thoern", "zazozon vayebel vehohel voern.", "zazozon woern guzemel."],
    },
    {
      id: "word.reading.standInNamed",
      shape: "word",
      summary: "named stand-in",
      slots: [{ roles: ["subject", "object", "extraNoun", "verb"], set: "parser.JOIN_SERIES", endings: ["standInNamed"] }],
      reads: { class: "link", classKey: "lexReading:standInNamed" },
      // The realizer writes a speech-act verb as its leaf by its link's vowels and ending, its content clause flat after
      // the body (body-stand-in.ts `speechActGloss`).
      prefer: { preferSlot: "standInClause", realize: "speechActGloss" },
      solve: {
        fn: "Translator.term",
        table: {
          row: 73,
          title: "An `-rn` noun names the kind of speech act its sentence is",
          keys: "`lexReading:standInNamed` (link) on a `/z/`, `/d/` or `/b/` word in `-rn` (`darn`, `zarn`, `baorn`)",
          anchors: "`stand-in-roles.md#speech-act-verbs`",
          program: "The reader marks the content clause with the word's series vowels (`named` on the clause term). The translator writes the clause in `sa(V, cl(T))`, `V` the vowels, in the role the word fills, and claims nothing of `T` (`zazozon vayebel daorn zahelan vehohel.`: `ayebe(z(azozo), d(sa(ao, cl(ehohe(z(ahela))))))`; `gagugom zarn zalazun vehohel.`: `isa(sa(a, cl(ehohe(z(alazu)))), agugo)`). So the nine nouns give nine terms, none of them the bare `cl(T)` that `darl` and an `-rn` verb write (row 64), and `match()` fits the clause only to one the same word names: a confirmation is no denial, and a statement no plain *that* clause",
        },
      },
      truth: [
        { says: "{A} vayebel darn {B} {P}.", truth: { fact: "seesStatement", who: "A", claim: { does: "P", who: "B" } }, cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "As objects, the four one-vowel words are **`darn`** *a statement*, **`dern`** *a question*, **`dorn`** *a command* and **`durn`** *a prohibition*." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "What's new is the ending `-rn`." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "As objects, the four one-vowel words are **`darn`** *a statement*, **`dern`** *a question*, **`dorn`** *a command* and **`durn`** *a prohibition*." },
        { anchor: "stand-in-roles.md#sentence-as-subject", quote: "With **`zarn`** in place of `zarl`, the subject is the statement itself, and the following sentence is what it states:" },
      ],
      agentText: [
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Another role letter (`/z/` subject, `/d/` object, `/b/` recipient) → the following sentence fills that role: one vowel `darn` a statement, `dern` a question, `dorn` a command, `durn` a prohibition (`zazozon vayebel darn zahelan vehohel.` = Azozon sees the statement that Ahelan sits); two vowels `daorn` a confirmation, `duorn` a denial, `daern` an agreement, `duern` a refusal, `duarn` a disputed premise (`zazozon vayebel daorn zahelan vehohel.` = Azozon sees the confirmation that Ahelan sits)." },
        { anchor: "stand-in-roles.md#sentence-as-subject", says: "`zarn` in place of `zarl` = the statement itself is the subject (`gagugom zarn zalazun vehohel.` = the statement that Alazun sits is important)." },
      ],
      accept: [
        { text: "zazozon varn zalazun vehohel.", teach: true },
        { text: "zazozon vayebel darn zahelan vehohel.", teach: true },
        { text: "zazozon vaorn darth.", teach: true },
        { text: "zazozon vayebel daorn zahelan vehohel.", teach: true },
        { text: "gagugom zarn zalazun vehohel.", teach: true },
      ],
      reject: [],
      differ: [["gagugom zarl zalazun vehohel.", "gagugom zarn zalazun vehohel."]],
    },
    {
      id: "word.ending.standInNamed",
      shape: "word",
      summary: "-rn named stand-in",
      slots: [{ roles: ["subject", "object", "extraNoun", "verb"], set: "parser.JOIN_SERIES", endings: ["standInNamed"] }],
      reads: { class: "link", classKey: "ending:standInNamed" },
      solve: [
        {
          fn: "sentenceTerm",
          table: {
            row: 64,
            title: "A speech-act verb holds the sentence after it",
            keys: "`slot:dependent` (structure) on a `/v/` word in `-rn` (`varn`, `vorn`, `vaorn`)",
            anchors: "`stand-in-roles.md#speech-act-verbs`",
            program: "The reader nests the sentence after the verb on the verb's term. The translator writes it as the claim's `/d/`, a nested clause `cl(T)` that is not asserted, as a stand-in's dependent and the verb with `darth` are written, and the verb's atom is its spelling (`zazozon varn zalazun vehohel.`: `varn(z(azozo), d(cl(ehohe(z(alazu)))))`). `T` is the sentence's own term, as an item's is in row 62. A plain clause is its claim. A clause with a denial on its verb is the claim said denied, `cl(neg(T))` (`zazozon varn zalazun vehohel vul.`: `varn(z(azozo), d(cl(neg(ehohe(z(alazu))))))`); a denial on a role stays a list constant in the claim. A joined sentence is the group `grp(Id, K)`, `Id` the reading that files it and `K` the sentence's place under it, as a string (`zazozon varn zalazun vehohel xal zahelan veruvol.`: `varn(z(azozo), d(cl(grp(\"t:0.0\",\"d\"))))`), and row 62's rules for the group are written once under the outer reading's `on(Id)`, outside any choice, gate or variable of the rule around the verb (`holds(ehohe(z(alazu))) :- holds(grp(\"t:0.0\",\"d\")), on(\"t:0.0\").`, and for `xan` `holds(then(ehohe(z(alazu)),eruvo(z(ahela)))) :- holds(grp(\"t:0.0\",\"d\")), on(\"t:0.0\").`): nothing claims a reported group, so they say only what the term means. A standalone stance join on the sentence leaves its term as it is, and is a note on the sentence as row 16's is (`zuwen varn zalazun thul vehohel.`: `cl(ehohe(z(alazu)))`). `match()` fits the content as it fits the sentence after `darl`, so the verb with another sentence does not fit, and a denied sentence and the same one undenied fit neither way (after `zazozon varn zalazun vehohel vul.`, `yel zazozon varn zalazun vehohel.` is *unknown*). A stand-in right before a period, this verb as well as `darl` and an `-rn` noun, takes the speaker's next sentence through the reader's `standIn` link, written as the same term, and that sentence claims nothing of its own (`zuwen vuorn. zalazun vehohel.` is written as `zuwen vuorn zalazun vehohel.` is). The sentence starts right after the verb, on any word, with or without a `/z/` (`zazozon varn varal balazun.`: `varn(z(azozo), d(cl(ara(b(alazu)))))`), and the parser refuses a second `/d/` beside the verb, so the claim has the one `/d/`. Left, as `noRow clauseJoin`: a joined sentence with a first mention, a link or a list other than its verb's denial in a clause, and one joined by `xen` or a rank join; a stand-in pointing back at a joined sentence is its claim alone",
          },
        },
        {
          fn: "ownActOf",
          rules: [
            { head: "holds(T)", body: ["on(Id)"], kind: "holds", trace: "Id", when: "claim" },
            { head: "holds(neg(T))", body: ["on(Id)"], kind: "holds", trace: "Id", when: "deny" },
          ],
          table: {
            row: 74,
            title: "The speaker's own statement, confirmation or denial claims its sentence",
            keys: "`slot:dependent` (structure) on `varn`, `vaorn` or `vuorn`, in a plain statement whose `/z/` is the speaker (`zuwen`)",
            anchors: "`stand-in-roles.md#speech-act-verbs`",
            program: "Beside row 64's verb term, the act itself: `varn` and `vaorn` claim the sentence after the verb, row 1's `holds(T) :- on(Id).` (`zuwen varn zalazun vehohel.`: `varn(z(sp(\"a\")), d(cl(ehohe(z(alazu)))))` and `ehohe(z(alazu))`, so *does Alazun sit?* is *yes*), and `vuorn` claims its denial, row 2's `holds(neg(T)) :- on(Id).` (`zuwen vuorn zalazun vehohel.`: *does Alazun sit?* is *no*), so the two turns clash, and a denial clashes with a plain claim of the sentence. `T` is the sentence's term as row 64 writes it, a first mention in it as its kind. Of a sentence with a denial on its verb, `varn` and `vaorn` claim the denial (`zuwen varn zalazun vehohel vul.`: `holds(neg(ehohe(z(alazu)))) :- on(Id).`, so *does Alazun sit?* is *no*) and `vuorn` claims the sentence undenied (`zuwen vuorn zalazun vehohel vul.`: `holds(ehohe(z(alazu)))`). Of a joined sentence, `varn` and `vaorn` claim the group (`zuwen varn zalazun vehohel xal zahelan veruvol.`: `holds(grp(\"t:0.0\",\"d\")) :- on(\"t:0.0\").`, so each clause is *yes*) and `vuorn` claims the group's denial, where every clause but one held denies the last. A standalone stance join on the sentence changes nothing of the claim (`zuwen varn zalazun thul vehohel.`: `ehohe(z(alazu))`). The other six verbs claim nothing of their sentence, and no verb does with another `/z/` (`zazozon vaorn zalazun vehohel.`) or with none (`varn zalazun vehohel.`): a reported act is no claim of yours. A question, a denied verb, a frame, wrap, channel, motive or MAY on the clause, a `/z/` of several speakers, and a sentence after the verb with a frame other than a first mention's or a standalone stance join's, or a list other than its verb's denial or the join between its clauses, stay row 64's alone. Left: an *or* sentence that your own act claims is asked only through its clauses (`zuwen varn zalazun vehohel xel zahelan veruvol.`, then `yel zalazun vehohel xel zahelan veruvol.`: *unknown*)",
          },
        },
      ],
      truth: [
        { says: "{A} varn {B} {P}.", line: 64, truth: { fact: "states", who: "A", claim: { does: "P", who: "B" } }, cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "With someone else as the subject you report their act, and you claim nothing about the sentence yourself." } },
        { says: "{A} vorn {B} {P}.", line: 64, truth: { fact: "orders", who: "A", claim: { does: "P", who: "B" } }, cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "Without a subject, the verb leaves open who made the act: `varn zalazun vehohel.` is *It is stated that Alazun sits.* The other six verbs leave their sentence unclaimed, whoever the subject is." } },
        { says: "yal zuwen varn {A} {P}.", line: 74, truth: { all: [{ does: "P", who: "A" }, { fact: "states", who: "S", claim: { does: "P", who: "A" } }] }, cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "With yourself as the subject (`zuwen`), three of these verbs make the act as you say them: `varn` and `vaorn` also claim the sentence after them, and `vuorn` claims that it is false." } },
        { says: "yal zuwen vuorn {A} {P}.", line: 74, truth: { all: [{ not: { does: "P", who: "A" } }, { fact: "denies", who: "S", claim: { does: "P", who: "A" } }] }, cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "With yourself as the subject (`zuwen`), three of these verbs make the act as you say them: `varn` and `vaorn` also claim the sentence after them, and `vuorn` claims that it is false." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "On `/v/`, that ending makes a verb that takes the following sentence as its content, so you can make that speech act or report it." },
        { anchor: "review-advanced.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "With yourself as the subject (`zuwen`), three of these verbs make the act as you say them: `varn` and `vaorn` also claim the sentence after them, and `vuorn` claims that it is false." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "That sentence starts right after the verb and opens with any word a sentence opens with, as after `darl`." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "The sentence after the verb is the verb's object, the role `darth` fills here, so a second `/d/` word cannot go beside the verb." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "End the first sentence with the verb, and the sentence after the [rest](/sentence-linkers#past-a-period) is what you deny." },
      ],
      agentText: [
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "speech-act verb (*state*, *confirm*, *deny*, *agree*) = stand-in with the ending `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed} on `/v/`; the following sentence is its content, so you make that speech act or report it.", name: "speech-act-verb" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "One vowel = the kind of content, as on a stand-in: `varn` state, `vern` question, `vorn` command, `vurn` prohibit.", name: "one-vowel-kind" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Two vowels accept or reject: `vaorn` confirm / `vuorn` deny a statement, `vaern` agree to / `vuern` decline a proposed action, `vuarn` dispute the premise behind a question or claim.", name: "two-vowels-accept" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Subject `zuwen` → `varn` / `vaorn` also claim the sentence and `vuorn` claims it is false (`zuwen vuorn zalazun vehohel.` = I deny that Alazun sits, so a later `zalazun vehohel.` from you clashes); another subject, or none (`varn zalazun vehohel.` = it is stated that Alazun sits) → a reported act, nothing claimed about the sentence; the other six verbs claim nothing about it.", name: "subject-also-claim" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "That sentence is the verb's `/d/` → a second `/d/` beside the verb is rejected.", name: "that-sentence-is" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Content as the next sentence → a period right after the verb, as after `darl` (`zuwen vuorn. zalazun vehohel.` = I deny that Alazun sits, the same claim as with no period).", name: "content-as-next" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Content already said → `darth` after the verb (`zazozon vaorn darth.` = Azozon confirms it).", name: "content-already-said" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "The following sentence has its own subject when the content type requires one, as after `darl` / `derl`.", name: "following-sentence-has" },
        { anchor: "stand-in-roles.md#speech-act-verbs", saidBy: "sentence.npPackage.Odo (src/grammar/dependents/stand-ins.ts)" },
      ],
      // The verb holds its sentence as a stand-in does (`VStandIn`, mark-context.ts): a sentence follows when a subject
      // comes right after the verb or a verb comes later in the clause, and it then starts right after the verb. The
      // second `/d/` is the joins rule's (`enforceOnePerRole`, enforce.ts), which counts the sentence as the verb's `/d/`.
      accept: [
        { text: "zazozon varn zalazun vehohel.", teach: true },
        { text: "zazozon vurn zalazun vehohel.", teach: true },
        { text: "zazozon varn varal balazun.", teach: true },
        { text: "zuwen vuorn zalazun vehohel.", teach: true },
        { text: "zuwen vuorn. zalazun vehohel.", teach: true },
        "zazozon varn hual zalazun vehohel.",
        "zazozon varn dodozel zalazun vayebel.",
        "zazozon vorn vehohel.",
        "zazozon varn vaorn zalazun vehohel.",
        "zazozon varn vowurol val.",
        "zazozon vaorn darth.",
        { text: "zazozon vorn zalazun vuguyol.", teach: true },
        "zazozon vern zalazun vehohel.",
        { text: "zazozon vaern zazozon vehohel.", teach: true },
        { text: "zazozon vuern zazozon vehohel.", teach: true },
        { text: "zazozon vuarn zalazun vehohel.", teach: true },
      ],
      reject: [{ text: "zazozon dodozel varn zalazun vehohel.", rejection: "joinlessRun" }, { text: "zazozon vowurol varn zalazun vehohel.", rejection: "joinlessRun" }],
      // A two-vowel verb's first vowel accepts or rejects. The sentence after the verb names its own `/z/`: with none it
      // says nothing about who does it, and the outer `/z/` does not fill it.
      differ: [
        ["zazozon varn zalazun vehohel.", "zazozon vurn zalazun vehohel."],
        ["zazozon vaorn zalazun vehohel.", "zazozon vuorn zalazun vehohel."],
        ["zazozon vaern vehohel.", "zazozon vaern zazozon vehohel."],
      ],
    },
    // The speech-act verb as the stand-in its sentence fills (`vpStandIn`, vp-rules.ts): `markContext` gives the verb the
    // type `VStandIn` when a sentence follows it, and the clause ends at the verb, as at `darl`
    // (`sentence.npPackage.Odo`, stand-ins.ts).
    {
      id: "sentence.vpStandIn.V",
      shape: "placement",
      summary: "speech-act verb with its sentence after it",
      placement: {
        scope: "clause",
        positions: [{ name: "standIn", slot: { roles: ["verb"], set: "parser.JOIN_SERIES", endings: ["standInNamed"] }, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "slot:dependent", classAnchor: "dependents.md#dependent-clauses" },
      status: "allowed",
      cite: [
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "On `/v/`, that ending makes a verb that takes the following sentence as its content, so you can make that speech act or report it." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "That sentence starts right after the verb and opens with any word a sentence opens with, as after `darl`." },
      ],
      agentText: [
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "The sentence starts right after the verb and opens with any word a sentence opens with, with or without a `/z/` (`zazozon varn varal balazun.` = Azozon states that Alazun is paid)." },
      ],
      accept: [{ text: "zazozon varn zalazun vehohel.", teach: true }, { text: "zazozon varn varal balazun.", teach: true }, "zazozon varn hual zalazun vehohel."],
      reject: [],
      reader: { says: [
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Two-vowel verbs = the vowel pairs of the polar words `yaol` / `yuol` / `yael` / `yuel` / `yual`: each verb names the act of giving that answer.", name: "two-vowel-verbs" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "One fixed form per content type, no locked / open pair.", name: "one-fixed-form" },
      ] },
    },
    // D-100: the sentence after a speech-act verb starts right after the verb, so a plain `/b/` there is refused, and the
    // person told goes before the verb (`enforceVerbContent`, enforce-structure.ts). The partner states the rule this
    // is the exception to, a verb's `/b/` right after it. No field says *the verb holds the sentence after it*, so the
    // rule stays the predicate, and the exception names the ending alone (`zazozon varn balazun.`, with no sentence
    // after it, keeps its `/b/`).
    {
      id: "standInVerbRecipient",
      shape: "partner",
      rejection: "standInVerbRecipient",
      predicate: "enforceVerbContent",
      slots: [{ roles: ["verb"] }],
      partner: {
        side: "after",
        need: "optional",
        adjacent: true,
        slot: { roles: ["extraNoun"], notBl: true },
        unlessEnding: ["standInNamed"],
      },
      status: "closed",
      decision: "D-100",
      advice: "Put the person told before the verb (`zazozon balazun varn zalazun vehohel.`).",
      message: "the person told goes before a speech-act verb that takes a sentence (`zazozon balazun varn zalazun vehohel.`): the sentence starts right after the verb, so a /b/ word there is not the verb's",
      cite: [
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "The person told is a plain `/b/` word, and it goes before the verb, not after it." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "The verb ends its sentence as a [stand-in](/dependents#dependent-clauses) does, so the content starts right after the verb, and a `/b/` word cannot go there." },
      ],
      agentText: [
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "The person told = a plain `/b/` before the verb (`zazozon balazun varn zalazun vehohel.` = Azozon states to Alazun that Alazun sits); a `/b/` right after the verb with a sentence following is rejected." },
      ],
      accept: [{ text: "zazozon balazun varn zalazun vehohel.", teach: true }, "zazozon varn balazun.", "zazozon varn varal balazun.", "zazozon varn hual balazun varal."],
      reject: ["zazozon varn balazun zalazun vehohel.", "zazozon varn balazun varal.", "zazozon balazun varn bahelan zalazun vehohel."],
    },
  ],
  prose: {
    judged: ["stand-in-vowels.md", "stand-in-roles.md"],
    noise: [
      { anchor: "stand-in-vowels.md#stand-in", quote: "Unlike a `/y/` act word, a stand-in does not itself state, ask, or command: it only lets that kind of content fill a role in the outer sentence.", why: "says what a stand-in means beside an act word; no form is ruled out" },
      { anchor: "stand-in-vowels.md#stand-in", quote: "Here is *tell* with each of them, and only the stand-in's vowel differs:", why: "describes the two examples that follow" },
      { anchor: "stand-in-vowels.md#stand-in", quote: "No `/z/` word follows `dorl` here.", why: "describes the example above it" },
      { anchor: "stand-in-vowels.md#stand-in", quote: "Here the outer sentence has no plain `/b/`, so you write the sitter:", why: "describes the example that follows" },
      { anchor: "stand-in-vowels.md#stand-in", quote: "Now Ahelan's running is no part of what Azozon sees:", why: "says what the example that follows means" },
      { anchor: "stand-in-roles.md#speech-act-verbs", quote: "A stand-in comes in two forms, locked `-rl` when the next sentence is the whole content and open `-rm` when it gives only the gist or is not the only thing.", why: "recalls stand-in-vowels.md, whose `word.ending.standInOpen` row states it" },
      { anchor: "stand-in-roles.md#speech-act-verbs", quote: "These words have no such pair: each content type has one fixed form.", why: "the `-rn` words have no open form, and there is no spelling to rule out" },
      { anchor: "stand-in-roles.md#speech-act-verbs", quote: "In both of these, `zazozon` appears twice where English says only *to sit*.", why: "describes the examples above it" },
      { anchor: "stand-in-roles.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** only states that Alazun sits.", why: "a practice answer on the meaning of `vorn` and `varn`; no form is ruled out" },
    ],
    pending: [
      { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in gives the person told an instruction only when all three of these hold:", why: "the reading leaves the dependent's subject empty whether or not the three hold (`d(cl(ehohe))`), so no row states when the one told fills it (run-state R8, Differences 1)" },
      { anchor: "stand-in-vowels.md#stand-in", quote: "When a stand-in gives the person told an instruction, you may leave out the inner `/z/`, and the one who is to do it is then the one told, never the listener and never the outer `/z/`.", why: "the reading leaves the dependent's subject empty (`d(cl(ehohe))`), and no field states which role fills it (run-state R8, Differences 1)" },
      { anchor: "stand-in-vowels.md#stand-in-back", quote: "Inside a [quote](/spans#writing), the content has to be within the quoted words: `-rth` there never stands for something said before the quote.", why: "a reader scope rule (`earlierFor`, read.ts) that no row field states (run-state R8, Fields)" },
      { anchor: "stand-in-vowels.md#stand-in-back", quote: "A [goodbye](/word-endings#greeting) ends the conversation: `-rth` after one never points to the goodbye or to anything said before it.", why: "a reader scope rule (`earlierFor`, read.ts) that no row field states (run-state R8, Fields)" },
    ],
  },
  claims: [
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "… gohevem vowurol.", by: "unpickedStandIn", fill: [{ group: "word", as: "subject", only: [{ said: "any other word", notKind: ["standIn"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon … gohevem vayebel.", by: "unpickedStandIn", fill: [{ group: "word", as: "object", only: [{ said: "any other word", notKind: ["standIn"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vezuyol … gohevem.", by: "unpickedStandIn", fill: [{ group: "word", as: "extraNoun", only: [{ said: "any other word", notKind: ["standIn"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon … gohevem.", by: "unpickedStandIn", fill: [{ group: "word", as: "verb" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vowurol … gohevem.", by: "unpickedStandIn", fill: [{ group: "word", as: "adverb" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vowurol al … gohevem.", by: "unpickedStandIn", fill: [{ group: "word", as: "hosted", only: [{ said: "any other word", notKind: ["standIn"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zodozel … gohevem vowurol.", by: "unpickedStandIn", fill: [{ group: "word", as: "adjective" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vowurol … gohevem.", by: "unpickedStandIn", fill: [{ group: "word", as: "stance" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vezuyol … gohevem zalazun vehohel.", by: "unpickedEnding", fill: [{ group: "standIn", as: "object", only: [{ said: "a stand-in on `-rl`", endings: ["standInLocked"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "… gohevem zazozon vowurol.", by: "unpickedStandIn", fill: [{ group: "word", as: "joiner" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "… gohevem zalazun vowurol.", by: "unpickedStandIn", fill: [{ group: "word", as: "act" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon … gohevem vowurol.", by: "unpickedStandIn", fill: [{ group: "word", as: "nextDescriber" }], leftOut: ["degreeNumber", "wJoinRelation"] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vowurol … gohevem blohahal.", by: "unpickedStandIn", fill: [{ group: "hook" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "… gohevem zalazun vehohel vowurol.", by: "unpickedEnding", fill: [{ group: "standIn", as: "subject", only: [{ said: "a stand-in on `-rl`", endings: ["standInLocked"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vezuyol … gohevem zalazun vehohel.", by: "unpickedEnding", fill: [{ group: "standIn", as: "extraNoun", only: [{ said: "a stand-in on `-rl`", endings: ["standInLocked"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." }, refused: "zazozon vowurol al … gohevem zalazun vehohel.", by: "unpickedEnding", fill: [{ group: "standIn", as: "hosted", only: [{ said: "a stand-in on `-rl`", endings: ["standInLocked"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, works: "zazozon vowurol … blarl dalazun vayebel.", fill: [{ group: "hinge", as: "stance" }], leftOut: ["asOfResumeBound"] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, works: "zazozon vowurol … blarl dalazun vayebel.", fill: [{ group: "hinge", as: "adverb" }], leftOut: ["asOfResumeBound"] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, works: "zazozon vezuyol balazun … blarl dalazun vayebel.", fill: [{ group: "hinge", as: "stance" }], leftOut: ["asOfResumeBound"] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, works: "zazozon vowurol thohem … dalazun vayebel.", fill: [{ group: "standIn", as: "hosted", only: [{ set: "parser.JOIN_SERIES", roots: ["and", "not"], endings: ["standInLocked"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, works: "zazozon vezuyol … dalazun vayebel.", fill: [{ group: "standIn", as: "object" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, works: "zazozon vezuyol balazun … dalazun vayebel.", fill: [{ group: "standIn", as: "object", only: [{ set: "parser.JOIN_SERIES", roots: ["and", "orExactlyOne"], endings: ["standInLocked"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, given: "zazozon vezuyol … dalazun vayebel.", notFollows: "zazozon vezuyol … zazozon dalazun vayebel.", answer: "unknown", yesFrom: "zazozon vezuyol … zazozon dalazun vayebel.", fill: [{ group: "standIn", as: "object" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, given: "zazozon vezuyol balazun … dahelan vayebel.", notFollows: "zazozon vezuyol balazun … zalazun dahelan vayebel.", answer: "unknown", yesFrom: "zazozon vezuyol balazun … zalazun dahelan vayebel.", fill: [{ group: "standIn", as: "object", only: [{ set: "parser.JOIN_SERIES", roots: ["and", "orExactlyOne"], endings: ["standInLocked"] }] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, given: "zazozon vowurol … blarl dalazun vayebel.", notFollows: "zazozon vowurol … blarl zazozon dalazun vayebel.", answer: "unknown", yesFrom: "zazozon vowurol … blarl zazozon dalazun vayebel.", fill: [{ group: "hinge", as: "adverb" }], leftOut: ["asOfResumeBound"] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, given: "zazozon vowurol thohem … dalazun vayebel.", notFollows: "zazozon vowurol thohem … zazozon dalazun vayebel.", answer: "unknown", yesFrom: "zazozon vowurol thohem … zazozon dalazun vayebel.", fill: [{ set: "parser.JOIN_SERIES", root: "not", roles: ["extraNoun"], bl: true, endings: ["standInLocked"] }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, given: "zazozon vowurol … blarl dalazun vayebel.", notFollows: "zazozon vowurol … blarl zazozon dalazun vayebel.", answer: "unknown", yesFrom: "zazozon vowurol … blarl zazozon dalazun vayebel.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, untestable: "The other `/th/` hinges are tried only for whether they parse, and `thahum` stands for them: a claim on every one would take in *if* (`thohem`), where whoever acts meets the condition, so the solver is right to say that it holds of Azozon too." },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In every other case, an inner sentence with no `/z/` word [says nothing about who does it](/no-subject#no-subject), like any sentence: after `darl` / `derl`, after any hinge (`blarl` / `blurl`), and when the outer sentence has no plain `/b/`." }, given: "zazozon vowurol thohem blarl dalazun vayebel. … dalazun vayebel.", follows: "zazozon vowurol.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In the same way, `zazozon valom dorl vehohel.` says that Azozon wishes for sitting, whoever sits." }, works: "zazozon valom dorl ….", fill: [{ group: "verb" }, { roles: ["verb"], root: "ehohe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In the same way, `zazozon valom dorl vehohel.` says that Azozon wishes for sitting, whoever sits." }, given: "zazozon valom dorl ….", follows: "zazozon valom.", fill: [{ group: "verb" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "In the same way, `zazozon valom dorl vehohel.` says that Azozon wishes for sitting, whoever sits." }, given: "zazozon valom dorl ….", notFollows: "zazozon valom dorl zazozon ….", answer: "unknown", yesFrom: "zazozon valom dorl zazozon ….", fill: [{ group: "verb" }, { roles: ["verb"], root: "ehohe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "English *unless* is *if … not*: keep the *if* hinge `thohem` and use `blurl` after it in the same way." }, given: "zazozon … thohem blurl zalazun vezuvel. zalazun vezuvel vul.", follows: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "stand-in-vowels.md#stand-in", quote: "English *unless* is *if … not*: keep the *if* hinge `thohem` and use `blurl` after it in the same way." }, works: "zazozon vowurol thohem blurl zalazun ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "With `u`, the same sentence is a prohibition: `zazozon vurn zalazun vehohel.` is *Azozon prohibits Alazun from sitting.* `vern` takes question-like content in the same way." }, works: "zazozon vurn zalazun ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "With `u`, the same sentence is a prohibition: `zazozon vurn zalazun vehohel.` is *Azozon prohibits Alazun from sitting.* `vern` takes question-like content in the same way." }, works: "zazozon vern zalazun ….", fill: [{ group: "verb" }, { roles: ["verb"], root: "ehohe", endings: ["concrete"], plural: false }] },
  ],
  summaries: {
    texts: [
      { anchor: "stand-in-vowels.md#stand-in-back", says: "Azozon says so).", name: "azozon-says-so", kind: "noise", about: "remark", why: "the second sentence of the example's English gloss; no rule" },
      { anchor: "stand-in-vowels.md#stand-in", says: "One control rule: an instruction stand-in's dropped subject is the one told → the inner `/z/` may be left out, and the missing subject is the outer `/b/`, never the listener, never the outer `/z/` (`zazozon vezuyol balazun dorl vehohel.`).", name: "one-control-rule", kind: "pending", why: "the reading leaves the dependent's subject empty (`zazozon vezuyol balazun dorl vehohel.`: `claim verb vehohel` with no `/z/`), and no field states which role fills it (run-state R8, Differences 1)" },
      { anchor: "stand-in-vowels.md#stand-in", says: "A stand-in is an instruction to the one told only when all three hold: it is `dorl` / `dorm`, or `durl` / `durm` telling someone *not to*; it fills the outer `/d/`; the outer sentence has one plain `/b/` (the person told).", name: "stand-in-is", kind: "pending", why: "the reading leaves the dependent's subject empty whether or not the three hold, so no row states when the one told fills it (run-state R8, Differences 1)" },
      { anchor: "stand-in-vowels.md#stand-in-back", says: "Inside a quote: only within the quoted words, never what was said before the quote.", name: "inside-quote-only", kind: "pending", why: "a reader scope rule (`earlierFor`, read.ts) that no row field states (run-state R8, Fields)" },
      { anchor: "stand-in-vowels.md#stand-in-back", says: "Otherwise over everything said, by either speaker; a written `yal` or a *by the way* in between does not clear what was said before it.", name: "otherwise-over-everything", kind: "pending", why: "the reader looks back over everything said (`earlierFor`, read.ts: `derth` after a *by the way* still finds the question), a scope rule that no row field states (run-state R8, Fields)" },
      { anchor: "stand-in-vowels.md#stand-in-back", says: "After a goodbye: never the goodbye or anything said before it.", name: "after-goodbye-never", kind: "pending", why: "a reader scope rule (`earlierFor`, read.ts) that no row field states (run-state R8, Fields)" },
      { anchor: "stand-in-vowels.md#stand-in-back", says: "A hinge orders where it is written; with `blarl` it comes last (its sentence follows) → an earlier whole-claim word covers it (`thagom zazozon vowurol thahum blarl zalazun vezuyol.` = the reason is part of the plan); with `blarth` it may sit at either end: first, it covers the words after it (`zalazun vezuyol. thahum blarth thagom zazozon vowurol.` = the reason is for the plan); last, an earlier whole-claim word covers it (`zalazun vezuyol. thagom zazozon vowurol thahum blarth.` = the reason is part of the plan).", name: "hinge-orders-where", kind: "pending", why: "the reader orders so (`thahum blarth` first: `overlay:clause_hinge:stance > overlay:plan:stance`; last: the reverse), by the hinge family's `order: text`, whose `textCites` name this section; a family row's cite backs no sentence, and no construction row states it" },
    ],
    order: [
      { anchor: "stand-in-vowels.md#stand-in", order: ["standIn.to#stand-in-s", "word.ending.standInOpen", "standInClause", "joinPlural (src/grammar/joins/clauses.ts)", "pending#one-control-rule", "pending#stand-in-is", "standIn.to#in-every-other", "standIn.to#to-say-who", "standInHostUndo", "choiceJoinOpens (src/grammar/dependents/linkers.ts)", "standIn.to#near-misses-don"] },
      { anchor: "stand-in-vowels.md#stand-in-back", order: ["word.reading.standInBack#on-stand-in", "noise#azozon-says-so", "word.reading.standInBack#hold-place-for", "standInBack", "word.reading.standInBack#content-can-be", "word.reading.standInBack#word-stands-for", "word.reading.standInBack#resume-picks-up", "pending#inside-quote-only", "pending#otherwise-over-everything", "pending#after-goodbye-never", "word.reading.standInBack#goodbye-sentence", "word.reading.standInBack#greeting-claims-nothing", "word.reading.standInBack#nothing-of-its", "word.reading.standInBack#one-line-key", "standInRole", "word.reading.standInBack#such-whole-stem", "word.reading.standInBack#order-stand-in", "pending#hinge-orders-where"] },
      { anchor: "stand-in-roles.md#speech-act-verbs", order: ["word.ending.standInNamed#speech-act-verb", "reserved.standInEnding#only-a-stand-in (src/grammar/endings.ts)", "word.ending.standInNamed#one-vowel-kind", "word.ending.standInNamed#two-vowels-accept", "reader sentence.vpStandIn.V#two-vowel-verbs", "word.ending.standInNamed#subject-also-claim", "sentence.vpStandIn.V", "word.ending.standInNamed#that-sentence-is", "standInVerbRecipient", "word.ending.standInNamed#content-as-next", "word.ending.standInNamed#content-already-said", "reader sentence.vpStandIn.V#one-fixed-form", "word.reading.standInNamed", "word.ending.standInNamed#following-sentence-has", "sentence.npPackage.Odo (src/grammar/dependents/stand-ins.ts)"] },
      { anchor: "stand-in-roles.md#sentence-as-subject", order: ["sentence.npPackage.Odo#stand-in-whole (src/grammar/dependents/stand-ins.ts)", "sentence.npPackage.Odo#word-describing-that (src/grammar/dependents/stand-ins.ts)", "sentence.npPackage.Odo#word-comes-before (src/grammar/dependents/stand-ins.ts)", "word.reading.standInNamed"] },
    ],
  },
} satisfies GrammarFile;
