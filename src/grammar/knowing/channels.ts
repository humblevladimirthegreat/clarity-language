// The rows of the channels (evidentiality.md, the stance member `stance.channel`): what the engines do today (filled
// in P3 of grammar-tables-knowing-frames). The `stance` family row, with the member `channel` and its cases, is in
// core.ts; the offsets on a channel are there too (dated-channel.md).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/knowing/channels.ts",
  constructions: [
    // ---- the channels (evidentiality.md#evidentiality, #evidence-strength; knowing.md#live-vs-memory) ----
    {
      // All 21 members of `overlay.evidential`: the seven channels and their `-l` / `-r` strengths, LIVE and MEMORY
      // (`overlay.live.stance`, `overlay.memory.stance`, anchored on knowing.md) included.
      id: "overlay.evidential.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.evidential" }],
      hosted: ["source", "offset", "date"],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:stance", family: "stance", classKey: "overlay:evidential:stance", reach: "clause" },
      solve: [
        {
          takes: ["overlay:evidential:stance", "lexReading:number:stance", "carry:channel"],
          rules: [],
          noRule: true,
          table: {
            row: 30,
            title: "A channel on your own claim (R4c-8, D8)",
            keys: "`overlay:evidential:stance` (frame:stance), `lexReading:number:stance`; the `carriedFrame` link `carry:channel`",
            anchors: "`evidentiality.md#evidentiality`, `evidentiality.md#carry-forward`",
            program: "Row 1, with the channel, its `bl-` source and any number that names a source (`th_N`, `th#N`) in `Translation.notes`, when they are the reading's only frames; a likelihood beside it (`verulal thubol th+50.`) is row 19's (`zalazun thebam throgel vudurul.`). A later sentence the channel carries to keeps its own rows, its link used: a bare one is row 1 too, one with a restrictor row 1 under the restrictor's row (`zalazun thevum vudurul. zazozon hual vozuyel.`). LIVE and MEMORY also write row 100's time",
          },
        },
        {
          fn: "groundsOf",
          table: {
            row: 31,
            title: "Evidence clause: the grounds after `blarl` (R4c decision 6)",
            keys: "`overlay:evidential:stance` with a hosted clause, `lexReading:standIn`",
            anchors: "`evidentiality.md#evidence-clause`",
            program: "Row 30 on the claim, row 1 on the grounds, and the data `holds(grounds(E, C)) :- on(Id).` (`zalazun vabuvul theyom blarl zazozon vozumul.`: `grounds(ozumu(z(azozo)), abuvu(z(alazu)))`), kept apart from `cause`. Grounds with a frame, a list or a clause join, a list in the claim, and a channel with no claim stay left",
          },
        },
        {
          fn: "markRows",
          rules: [{ head: "mark(Id, M)", body: ["on(Id)"], kind: "mark" }],
          table: {
            row: 100,
            title: "Marks: what a word says beside the claim",
            keys: "`overlay:evidential:stance` (LIVE and MEMORY); an intention frame, `overlay:phasal:adverb` and `overlay:phasal:stance` on `-l` or `-r`; `overlay:cause:stance`; a degree word on a restrictor; `body:topicMarker`; `-x` on a name or a person word",
            anchors: "`knowing.md#live-vs-memory`, `knowing.md#settled-to-passing`, `cause.md#mechanism`, `cause.md#make`, `very-and-slightly.md#grading-a-quality`, `spans-as-words.md#mention`, `plurality.md#associative`, `plurality.md#person-role-x`",
            program: "`mark(Id, M) :- on(Id).` beside the claim's own rows, which no other rule reads but the clash rules: `past` and `present` for MEMORY and LIVE, a holder's and a carried one too; `settled(W)` for `-l` and `passing(W)` for `-r` on `want`, `plan`, `decision` or a stage, none for the middle `-m`; `mechanism` for CAUSE before a hinge and `make(C)` for its causer; `degree(D)` before a restrictor; `mention(E)` for a topic said as a spelling; `with(P)` for a person with their people; `gist` for a hinge on `blarm`, which no question asks for and which keeps the reading from answering a question on the whole link. A question with another of these words asks for the mark, and only a reading that carries it answers *yes* (`marked`, `src/interpret/solve-marks.ts`): after `zazozon thevum vowurol.`, *does Azozon walk?* is *yes* and `zazozon thugem vowurol.` *unknown*. Where a log has both times, `apart(Q, P)` holds of a claim P and a denial of Q when each reading that states one is past and each that states the other present, and the clash rules leave the two alone",
          },
        },
        {
          fn: "channelFacts",
          rules: [
            { head: "source(Id, S)", body: ["on(Id)"], kind: "source", when: "source" },
            { head: "at(Id, When)", body: ["on(Id)"], kind: "at", when: "at" },
          ],
          table: {
            row: 93,
            title: "A channel's source and the event's date",
            keys: "`overlay:evidential:stance` or `overlay:plan:stance` hosting a `bl-` word that is no grounds clause: a source, an offset or a date; `overlay:may:stance` or `overlay:notional:stance` hosting a date",
            anchors: "`evidentiality.md#source`, `dated-channel.md#counting-from-now`, `contrary-to.md#channel-zone`",
            program: "Data on the reading beside its claim, which no rule reads: `source(Id, S) :- on(Id).` for whom or what the claim came from (`zazozon vowurol thebam blalazur.`: `source(\"t:0.0\",alazu)`), `at(Id, When) :- on(Id).` for a date or a digitless label, its value (`zazozon vowurol thevum bl_#22,7.`, `zalazun thebam blral vudurul.`), or an offset, `rel(Unit, N)` (`zazozon vowurol thevum blazurom grubal.`: `at(\"t:0.0\",rel(azuro,v(-1)))`), which dates the event. Written for your own channel (row 30), a holder's seam word (row 57), PLAN's date or offset, yours or a holder's (row 56: `zuwen thagom bl_#22,7 vudurul.`, `planFacts`), a date on MAY or NOTIONAL with no channel of your own (`zazozon thomam bl_#22,7 vowurol.`), and the stance after `uom` (row 63), where the channel names what the event goes against and the date still dates the event (`zazozon vowurol uom thevum bl_#22,7.`). A question asks inside the view whatever its own facts say. A hosted list and an offset noun with more than its count stay left",
          },
        },
        {
          takes: ["overlay:evidential:stance"],
          rules: [],
          noRule: true,
          table: {
            row: 53,
            title: "Another channel inside a holder's view",
            keys: "`overlay:evidential:stance` (frame:stance) that is not the seam word, under `xFamily:holder` whose seam word is a channel",
            anchors: "`holder.md#what-the-holder-covers`",
            program: "*Holders* row 1, `holds(view(H, T)) :- on(Id).` with the seam word's `via(Id, Channel)`; the other channel, with its `bl-` source, goes to `Translation.notes`, as row 30's does (`zalazun theyomazozon thugem vudurul.`). The holder's `composesWith` lists `stance.channel` and the seam channel over it is data (`src/grammar/holder.ts`; the slot is `translate-holder.ts`'s). MAY as the seam word, a stance number, grounds after the other channel's `blarl`, and a second such channel stay left",
          },
        },
      ],
      truth: [
        { says: "{A} {P} thebam.", line: 30, truth: { all: [{ does: "P", who: "A" }, { fact: "told", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one." } }, cite: { anchor: "evidentiality.md#evidence-clause", quote: "A channel is not part of what you claim, only what backs it." } },
        { says: "{A} {P} thabem.", line: 30, truth: { all: [{ does: "P", who: "A" }, { fact: "gut", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one." } }, cite: { anchor: "evidentiality.md#evidentiality", quote: "With all seven you can report the same event seven ways, and each one says what your claim rests on." } },
        { says: "{A} {P} theyom blarl {A} {Q}.", line: 31, truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "A" }, { fact: "clues", claim: { does: "P", who: "A" } }] }, cite: { anchor: "evidentiality.md#evidence-clause", quote: "You assert the grounds, the way you assert a cause." } },
        { says: "{A} {P} thanam thohem blarl {A} {Q}.", line: 31, truth: { all: [{ if: { does: "Q", who: "A" }, then: { does: "P", who: "A" } }, { fact: "deduced", claim: { if: { does: "Q", who: "A" }, then: { does: "P", who: "A" } } }] }, cite: { anchor: "evidentiality.md#deduction", quote: "DEDUCED says you know that link by deduction, and the link is all you assert." } },
        { says: "{A} {P} thebam{B:} thugem.", line: 53, truth: { all: [{ fact: "holds", who: "B", claim: { does: "P", who: "A" } }, { fact: "told", claim: { fact: "holds", who: "B", claim: { does: "P", who: "A" } } }, { fact: "perceives", who: "B", claim: { does: "P", who: "A" } }] }, cite: { anchor: "holder.md#what-the-holder-covers", quote: "The seam word is how you know, and the other channel is how Azozon knows:" } },
        { says: "{A} {P} thebam{B:} theyom blarl {A} {Q}.", line: 53, truth: { all: [{ fact: "holds", who: "B", claim: { does: "P", who: "A" } }, { fact: "told", claim: { fact: "holds", who: "B", claim: { does: "P", who: "A" } } }, { fact: "holds", who: "B", claim: { does: "Q", who: "A" } }] }, cite: { anchor: "holder.md#what-the-holder-covers", quote: "Under a holder, the grounds on a second channel are what the holder goes by, and you do not assert them:" } },
        { says: "{A} {P} thebam {B:bl}.", line: 93, truth: { all: [{ does: "P", who: "A" }, { fact: "told", claim: { does: "P", who: "A" } }, { fact: "source", who: "B", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one." } }, cite: { anchor: "evidentiality.md#source", quote: "Because its host is the channel, the `bl-` word is the source, not someone who receives anything." } },
        { says: "{A} {P} thebam blrul.", line: 93, truth: { all: [{ does: "P", who: "A" }, { fact: "told", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one." } }, cite: { anchor: "evidentiality.md#forecast", quote: "The opposite of `blral`, **`blrul`**, is *some time before now*, for a past claim with no measured amount." } },
        { says: "{A} {P} thugem.", line: 100, truth: { all: [{ does: "P", who: "A" }, { fact: "watched", claim: { does: "P", who: "A" } }] }, cite: { anchor: "knowing.md#live-vs-memory", quote: "Verbs have no past or future form, so these two channels also place the event in time: a LIVE claim is present, and a MEMORY claim is past." } },
        { says: "{A} {P} thevum.", line: 100, truth: { all: [{ does: "P", who: "A" }, { fact: "remembered", claim: { does: "P", who: "A" } }] }, cite: { anchor: "knowing.md#live-vs-memory", quote: "Verbs have no past or future form, so these two channels also place the event in time: a LIVE claim is present, and a MEMORY claim is past." } },
      ],
      // The realizer writes a channel's source or offset as its `bl-` word right after it, an unnamed source's join on
      // **-r** on `bl-` too (`sourceOf`, frames-stance.ts; evidentiality.md#source, #forecast), and does not write a
      // carried channel again (`carry:channel`, `CARRIED_FRAME_LINKS`, link-carried.ts).
      prefer: { realize: "sourceOf", implied: "carried" },
      status: "allowed",
      cite: [
        { anchor: "evidentiality.md#evidentiality", quote: "With all seven you can report the same event seven ways, and each one says what your claim rests on." },
        { anchor: "evidentiality.md#evidence-strength", quote: "In Ageben the ending on the channel word says how strong your evidence is." },
        { anchor: "review-intermediate.md#intermediate-pick-one", quote: "**`-l`** says you could show the clues; **`theyom`** only describes them." },
        { anchor: "knowing.md#live-vs-memory", quote: "Ageben keeps the ordinary verb and adds a `/th/` stance word for that, called an **evidential**." },
        { anchor: "evidentiality.md#evidence-clause", quote: "A channel is not part of what you claim, only what backs it." },
        { anchor: "evidentiality.md#source", quote: "Because its host is the channel, the `bl-` word is the source, not someone who receives anything." },
        { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?*" },
        { anchor: "evidentiality.md#forecast", quote: "On a [feeling](how-you-feel.md#feeling-word) (a sake word with an urge and a duration ending, before `goyom`), the channel and offset date the stimulus." },
        { anchor: "evidentiality.md#deduction", quote: "DEDUCED says you know that link by deduction, and the link is all you assert." },
        { anchor: "evidentiality.md#deduction", quote: "The ending grades how far you checked the steps ([evidence strength](#evidence-strength)): `thanal` when you could write out every step, `thanam` when you could name the premises and the rule, `thanar` when it only seems to follow." },
      ],
      agentText: [
        { anchor: "knowing.md#live-vs-memory", says: "evidential = `/th/` stance word naming the channel a claim reached you through.", name: "evidential-stance-word" },
        { anchor: "knowing.md#live-vs-memory", says: "Screen or recording: `thugem` while you watch, `thevum` after, device as `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} partner (`thugem blugewel` / `thevum blugewel`).", name: "screen-or-recording" },
        { anchor: "evidentiality.md#evidentiality", says: "seven channels, each a `/th/` stance word saying how you know; pick one.", name: "seven-channels-each" },
        { anchor: "evidentiality.md#evidentiality", says: "Direct (taught earlier): `thugem` LIVE, `thevum` MEMORY.", name: "direct-taught-earlier" },
        { anchor: "evidentiality.md#evidentiality", says: "Reasoned: `thubom` PATTERN (similar cases), `theyom` CLUES (clues about this case), `thanam` DEDUCED (must hold if the premises hold).", name: "reasoned-pattern-similar" },
        { anchor: "evidentiality.md#evidentiality", says: "Received: `thebam` REPORTED (someone said or wrote it; a document counts).", name: "received-reported-someone" },
        { anchor: "evidentiality.md#evidentiality", says: "Internal: `thabem` INTUITION (a gut sense).", name: "internal-intuition-gut" },
        { anchor: "evidentiality.md#evidentiality", saidBy: "channelOffsetSign (src/grammar/knowing/core.ts)" },
        { anchor: "evidentiality.md#evidentiality", says: "Channel word alone = short reply (`yel zalazun varuyol. thebam.`).", name: "channel-word-alone" },
        { anchor: "evidentiality.md#evidence-strength", says: "ending on a channel = how strong the evidence is; test = what you could offer if asked *how do you know?* `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: you could show it (something checkable apart from you); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} fair evidence, good enough to go on, neither vivid nor faint: you could describe it; the form to use when unsure of the strength (knowing.md#when-unsure); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: you could only gesture at it.", name: "ending-on-channel" },
        { anchor: "evidentiality.md#evidence-strength", says: "`zalazun thebal vudurul.` (reliable source) / `zalazun thebam vudurul.` / `zalazun thebar vudurul.` (rumor).", name: "reliable-source-rumor" },
        { anchor: "evidentiality.md#evidence-strength", says: "Graded per channel: LIVE clarity of view (`thugel` / `thugem` / `thuger`), MEMORY vividness (`thevul` / `thevum` / `thevur`), PATTERN number and consistency of cases (`thubol` / `thubom` / `thubor`), CLUES strength of clues (`theyol` / `theyom` / `theyor`), DEDUCED how far you checked the steps, not the premises (`thanal` / `thanam` / `thanar`), REPORTED reliability of the source (`thebal` / `thebam` / `thebar`), INTUITION how well you can state the basis (`thabel` / `thabem` / `thaber`).", name: "graded-per-channel" },
        { anchor: "evidentiality.md#evidence-strength", says: "LIVE, MEMORY `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = could narrate in fine detail; INTUITION `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = can say what it rests on.", name: "live-memory-could" },
        { anchor: "evidentiality.md#evidence-strength", says: "Strength ≠ how sure you feel, ≠ likelihood (stance number: `verulal thubol th+50.`, `zalazun thebar th+99 vudurul.`), ≠ distance from the event (`th#N`).", name: "strength-how-sure" },
        { anchor: "evidentiality.md#source", says: "source = who or what you got the claim from: a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun right after the channel, its host (`zalazun thebam blazozon vudurul.` = according to Azozon; `zalazun thugem blugewel vezuvel.` = going by the camera).", name: "source-who-or" },
        { anchor: "evidentiality.md#source", says: "Speaker or document on REPORTED; screen or recording on LIVE and MEMORY.", name: "speaker-or-document" },
        { anchor: "evidentiality.md#source", says: "`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after the channel = source; plain `b-`{data-form=form.roleLetter.extraNoun} = who receives (`zalazun thebam blazozon vezuyol bahelan.` = Alazun tells Ahelan, according to Azozon).", name: "after-channel-source" },
        { anchor: "evidentiality.md#source", says: "Numbered footnote source = `th_N` (`zalazun thebam threbal vudurul.` = per source [1]).", name: "numbered-footnote-source" },
        { anchor: "evidentiality.md#source", says: "Unnamed source: `thebam bleyel blar` = according to some person, leaves open whether you hold the name back or lost track; say which in a sentence of its own with written `yal`, in your own voice (`zalazun thebam bleyel blar vudurul. yal zuwen vanam derl zar.` = I know who; with `vul` after `vanam` = I don't know who, a rumor).", name: "unnamed-source-according" },
        { anchor: "evidentiality.md#forecast", says: "In a question the channel asks what the listener's answer rests on (`yel thubom blral verulal.`); they answer with that channel or name another; pick the one you expect them to have (`theyom` worked out from clues, `thebam` heard or read).", name: "in-question-channel" },
        { anchor: "evidentiality.md#forecast", says: "On a feeling word (before `goyom`) the channel and offset date the stimulus, and on a feeling with no object a stimulus left unnamed; the feeling stays now (`zezuyol wawethumel goyom thevum blrul.`).", name: "on-feeling-word" },
        { anchor: "evidentiality.md#evidence-clause", says: "A channel backs the whole claim and is never under an attitude, surprise, sake on the clause (a sake word, or a feeling word for someone's sake), cause or condition: it backs the claim, is not part of it, so `zalazun vezuyol thebam thawetham.` = `zalazun vezuyol thawetham thebam.`; it covers the clause after a hinge's `blarl` too (`zalazun thebam vudurul thahum blarl zazozon vowurol.` = the leaving, the walking and the link are all hearsay); after *if* it backs the *if* as a whole; a channel inside that clause is about that part alone (`zalazun thebam vudurul thahum blarl zazozon thugem vowurol.`).", name: "channel-backs-whole" },
        { anchor: "evidentiality.md#evidence-clause", says: "Inferred and caused: `theyom thahum blarl` (usual), or a hinge with `blarth` first (`thahum blarth zalazun vabuvul theyom.`), same meaning.", name: "inferred-and-caused" },
        { anchor: "evidentiality.md#deduction", says: "A hinge between the channel and `blarl` = you assert only the link: `thanam thohem blarl` = *Q follows from P*, premises not claimed; `thanam thewum blarl` = the link both ways, *P and Q come to the same thing*; Q denied with `vul`, then `thanam thohem blarl` = *P rules out Q*, only that P and Q cannot both hold.", name: "hinge-between-channel" },
        { anchor: "evidentiality.md#deduction", says: "Ending = how far you checked the steps: `thanal` could write out every step, `thanam` could name the premises and the rule, `thanar` only seems to follow.", name: "ending-how-far" },
        { anchor: "evidentiality.md#hand-depth", says: "`th_N` = which numbered source.", name: "which-numbered-source" },
        { anchor: "evidentiality.md#forecast", says: "PLAN `thagom` = what you intend, no channel (`zuwen thagom vudurul.`) vs forecast = a claim about the world (`zuwen thubom blral vudurul.`).", name: "plan-what-you" },
        { anchor: "evidentiality.md#deduction", says: "Strong clues (`theyol`) can fail with every clue true; a deduction fails only if a premise does.", name: "strong-clues-can" },
        { anchor: "evidentiality.md#deduction", says: "`thahum` = what made it happen; a deduction = what must be true.", name: "what-made-it" },
      ],
      accept: [
        "zazozon th{member} vowurol.",
        "zalazun thebam blalazun vudurul.",
        "zalazun thebam bleyel blar vudurul.",
        "thubol blral verulal.",
        "verulal thubol blral.",
        { text: "zalazun theyol vuvuvul.", teach: true },
        { text: "zalazun thebal vudurul.", teach: true },
        { text: "zalazun thubom vezuvel.", teach: true },
        { text: "zazozon thugem blugewel vowurol.", teach: true },
        { text: "yel zalazun varuyol. thebam.", teach: true },
        // Strength is apart from likelihood and from hand depth: a strong or weak channel takes either (#evidence-strength).
        { text: "verulal thubol th+50.", teach: true },
        { text: "zalazun thebar th+99 vudurul.", teach: true },
        "zalazun thebal throgel vudurul.",
        // The source: a `bl-` noun right after the channel, a plain `b-` the one who receives (#source).
        { text: "zalazun thebam blazozon vudurul.", teach: true },
        { text: "zalazun thugem blugewel vezuvel.", teach: true },
        "zazozon thevum blugewel vowurol.",
        { text: "zalazun thebam blazozon vezuyol bahelan.", teach: true },
        { text: "zalazun thebam threbal vudurul.", teach: true },
        { text: "zalazun thebam bleyel blar vudurul. yal zuwen vanam derl zar.", teach: true },
        // A forecast in a question, answered with another channel; a dated channel on a feeling (#forecast).
        { text: "yel thubom blral verulal.", teach: true },
        "yel thubom blral verulal. theyom.",
        { text: "zezuyol wawethumel goyom thevum blrul.", teach: true },
        // A channel covers the clause after a hinge's `blarl`; a channel inside it is about that part alone, and a
        // hinge with `blarth` may come first (#evidence-clause).
        { text: "zalazun thebam vudurul thahum blarl zazozon vowurol.", teach: true },
        { text: "zalazun thebam vudurul thahum blarl zazozon thugem vowurol.", teach: true },
        "zalazun vabuvul theyom thahum blarl zazozon vozumul.",
        { text: "thahum blarth zalazun vabuvul theyom.", teach: true },
        // DEDUCED with a hinge before `blarl`: only the link is claimed (#deduction).
        { text: "zazozon veduyol thanam thohem blarl zual gwozeduyol veduyol xam zazozon gwozeduyol.", teach: true },
        { text: "zazozon veduyol thanam thewum blarl zazozon gwozeduyol.", teach: true },
        { text: "zazozon veduyol vul thanam thohem blarl zazozon vezuvel.", teach: true },
      ],
      reject: [],
      // A channel commutes with a sake on the clause, and the channel stays over a hinge whichever comes first
      // (#evidence-clause).
      same: [
        ["zalazun vezuyol thebam thawetham.", "zalazun vezuyol thawetham thebam."],
        ["zazozon vozumul. thahum blarth zalazun vabuvul theyom.", "zazozon vozumul. zalazun vabuvul theyom thahum blarth."],
      ],
      // each member against every other
      differ: [["zazozon th{member} vowurol.", "zazozon th{other} vowurol."]],
      reader: { says: [
        { anchor: "dated-channel.md#counting-from-now", says: "Signed: `-` earlier (`grugel`), `+` later (`gragel`): `zalazun thebam blugorum grugel vudurul.` = left three hours ago vs `zalazun thebam blugorum gragel vudurul.` = leaves in three hours.", name: "signed-earlier-later" },
        { anchor: "dated-channel.md#counting-from-now", says: "Dates the event, not the moment you learned about it.", name: "dates-event-not" },
        { anchor: "dated-channel.md#counting-from-now", says: "A carried channel keeps its offset → the bare sentences after it happen then too; a new offset sets a new time.", name: "carried-channel-keeps" },
        { anchor: "dated-channel.md#counting-from-now", says: "Digitless `blrel` = at some date or time.", name: "digitless-at-some" },
        { anchor: "dated-channel.md#now", says: "The unit sets how wide *now* is: zero hours = right now (`zalazun theyom blugorum gramol vezuvel.`, `zazozon thebam blugorum gramol vozuyel.`), zero days = today (`zazozon thebam blazurom gramol vozuyel.`)." },
        { anchor: "evidentiality.md#evidence-strength", says: "Same order as the settled-to-passing scale." },
        { anchor: "evidentiality.md#hand-depth", says: "Channel = the form the claim reached you in; number = how far that is from the event.", name: "channel-form-claim" },
        { anchor: "evidentiality.md#hand-depth", says: "Counts hands on the evidence, never reasoning steps: own clues → plain CLUES, own premises → plain DEDUCED.", name: "counts-hands-on" },
        { anchor: "evidentiality.md#source", says: "The claim is still yours to pass on." },
        { anchor: "usually-vs-must.md#general-claims", says: "How you know = a channel, optional.", name: "how-you-know" },
      ] },
      choose: [
        { anchor: "knowing.md#live-vs-memory", name: "nothing-behind-claim", picks: [{ form: "MAY (`thomam`)", when: "nothing is behind the claim" }] },
        { anchor: "knowing.md#live-vs-memory", name: "seeing-as-act", picks: [{ form: "the verb `vayebel` (`zazozon thevum dunobal vayebel.` = Azozon saw a boot, as I remember)", when: "seeing as an act" }, { form: "MEMORY", when: "*I witnessed it*" }] },
        { anchor: "evidentiality.md#evidentiality", name: "heard-it-yourself", picks: [{ form: "LIVE (`zalazun thugem vozuyel.`)", when: "you heard it yourself" }, { form: "REPORTED (`zalazun thebam vozuyel.`)", when: "you were told about it" }, { form: "a `/v/` verb", when: "hearing as an act" }] },
        { anchor: "evidentiality.md#evidentiality", name: "nothing-behind-claim", picks: [{ form: "MAY", when: "nothing is behind the claim" }, { form: "leave the channel word out", when: "you can't name the channel" }, { form: "not INTUITION", when: "a feeling" }, { form: "PLAN", when: "what a schedule says" }, { form: "not a report", when: "a tale" }] },
        { anchor: "evidentiality.md#forecast", name: "nothing-behind-it", picks: [{ form: "MAY", when: "nothing is behind the forecast" }] },
      ],
    },
    {
      // `/th/` on the record or scroll root, any ending but `-n` (a test on the root, registered in enforce-rows.ts). No
      // slot field names a closed root, so the predicate names the code, as `retiredSomeone` does.
      id: "retiredChannelRoot",
      shape: "word",
      retired: true,
      predicate: "retiredChannelRoot",
      status: "closed",
      decision: "D-42",
      advice: "A record or document is REPORTED with the source in `/b/` (`zalazun thebam blazozon vudurul.`); footage is LIVE or MEMORY with the device in `/b/`, a schedule is PLAN, and a tale is NOTIONAL.",
      cite: [{ anchor: "evidentiality.md#evidentiality", quote: "A document is REPORTED too: someone wrote it, so it reached you from someone else." }],
      agentText: [
        { anchor: "evidentiality.md#evidentiality", saidBy: "overlay.evidential.stance#received-reported-someone" },
      ],
      accept: ["zazozon thegen vowurol.", "zazozon thebam vowurol."],
      reject: ["zazozon thegem vowurol.", "zazozon thonom vowurol.", "zazozon thegel vowurol.", "zazozon thonor vowurol."],
    },

    // ---- hand depth (evidentiality.md#hand-depth) ----
    {
      // `th#1` as *first-hand*, and a `th#` with digits that is no plain count (`th#2,3`, `th#2e3`, `th#3e`). The
      // `/th/` number site (enforce-word.ts) runs this row.
      id: "handDepth",
      shape: "word",
      rejection: "handDepth",
      slotsList: "rejected",
      slots: [
        { roles: ["stance"], family: ["number"], body: { markers: ["ro"], value: { max: 1 } } },
        { roles: ["stance"], family: ["number"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } },
      ],
      status: "closed",
      decision: "D-38",
      advice: "First-hand is a channel word (`thugem`, `thevum`); count the hands from 2 (`throdol`).",
      message: "th#N counts the hands between the event and you, from 2 (th#2 second-hand, a secondary source); first-hand is a channel word",
      cite: [{ anchor: "evidentiality.md#hand-depth", quote: "To say it, add a [stance number](number-roles.md#number-as-stance-by-marker), a number word on `/th/`, with the rank marker, next to the channel: **`th#N`** (from 2) is *N-th hand*." }, { anchor: "number-roles.md#number-as-stance-by-marker", quote: "`th#1` is not used, because first-hand is a live look or a memory, and each has its own channel word (`thugem`, `thevum`)." }, { anchor: "number-roles.md#number-as-stance-by-marker", quote: "A minus with digits (`th-N`) and an end-relative rank (`th#-N`) are not used." }, { anchor: "number-roles.md#grid-exceptions", quote: "`/th/` `#` | `th#N` (`throgel`) | N-th hand, counted from 2 | first-hand is a live look or a memory, each with its own channel word (`thugem`, `thevum`), so the count starts at 2 ([place on a scale](#number-as-degree)) | [how likely](#number-as-stance-by-marker)", exceptionTo: "word.reading.number" }],
      agentText: [
        { anchor: "evidentiality.md#hand-depth", says: "`th#N` = stance number with the rank marker, before or after the channel with one reading, N from 2: *N-th hand* (`zalazun throdol thebam vudurul.` = `zalazun thebam throdol vudurul.`).", name: "stance-number-with" },
        { anchor: "evidentiality.md#hand-depth", says: "`throdol` (`th#2`) = one step removed (told by someone who was there, or written by someone who asked them); `throgel` (`th#3`) = two steps removed (told by someone who was told, or compiled from reports): `zalazun thebam throdol vudurul.` vs `zalazun thebam throgel vudurul.` Alone (`zalazun throdol vudurul.`) = passed on to you, form unsaid.", name: "one-step-removed" },
        { anchor: "evidentiality.md#hand-depth", says: "Endings: `throgem` about N-th hand; `throger` the same depth as before; digitless `thror` under a question = *how many hands?* (`yel zalazun thebam thror vudurul.`, answered with a `th#N` word).", name: "endings-about-n" },
        { anchor: "evidentiality.md#hand-depth", says: "Reliability of the source = the channel's ending (`thebal` / `thebar`), independent of depth.", name: "reliability-of-source" },
        { anchor: "number-roles.md#number-as-stance-by-marker", says: "Not used: `th-N` with digits, `th#-N`, `th#1` (first-hand is a live look or a memory, each with its own channel word: `thugem`, `thevum`; rank from 2 as in #number-as-degree)." },
      ],
      accept: [
        "zazozon thebam throdol vowurol.",
        "zazozon throdol vowurol.",
        { text: "zalazun thebam throgel vudurul.", teach: true },
        "zalazun thebam throgem vudurul.",
        "zalazun thebam throgel vudurul. zazozon thebam throger vowurol.",
        // The count is apart from the source's reliability, the channel's ending.
        { text: "zalazun thebal blunonal throdol vudurul.", teach: true },
        // The count goes before the channel too, with one reading (the channel member's case with `number`, core.ts).
        { text: "zalazun throdol thebam vudurul.", teach: true },
        "zalazun throdol thebal blunonal vudurul.",
        "yel zalazun thror thebam vudurul.",
      ],
      reject: ["zazozon throbal vowurol.", "zazozon thanar throbal vowurol.", "zazozon th#2,3 vowurol."],
    },
    {
      // Digitless non-blank `th#` (`throl`, `throm`), and a special value on `th#` as a blank (`throwar`); the plain
      // blank `thror` stays. The same code as the row above.
      id: "handDepth.digitless",
      shape: "word",
      rejection: "handDepth",
      slotsList: "rejected",
      slots: [
        { roles: ["stance"], notEndings: ["resume"], family: ["number"], body: { markers: ["ro"], digits: { min: 0, max: 0 } } },
        { roles: ["stance"], endings: ["resume"], family: ["number"], body: { markers: ["ro"], digits: { min: 0, max: 0 }, special: true } },
      ],
      status: "open",
      note: "Digitless `th#` would say only *passed on to me*, with no depth, and no job has asked for that.",
      advice: "Give the count (`throdol`), or ask it with the blank `thror` under a question.",
      cite: [{ anchor: "evidentiality.md#hand-depth", quote: "To say it, add a [stance number](number-roles.md#number-as-stance-by-marker), a number word on `/th/`, with the rank marker, next to the channel: **`th#N`** (from 2) is *N-th hand*." }],
      agentText: [
        { anchor: "evidentiality.md#hand-depth", saidBy: "handDepth#endings-about-n" },
      ],
      accept: ["zazozon thror vowurol.", "zazozon thebam throdol vowurol.", { text: "yel zalazun thebam thror vudurul.", teach: true }, "yel zalazun thebam thror vudurul. throdol."],
      reject: ["zazozon throl vowurol.", "zazozon throwar vowurol."],
    },
    {
      // `th#N` in the body's main clause (never a clause-join member or a dependent sentence) with MEMORY: the
      // partner reads the `mainClause` scope, which `enforceMainClause` (enforce-rows.ts) runs per clause body
      // (enforce.ts). Two rows, one per set: a slot names one set. The count is a number word (`family`): a stance
      // word with a rank prefix (`throgexezuyol`) counts no hands.
      id: "handDepthChannel",
      shape: "partner",
      rejection: "handDepthChannel",
      slots: [{ roles: ["stance"], set: "parser.MEMORY_CHANNELS" }],
      partner: { side: "both", need: "forbidden", adjacent: false, scope: "mainClause", slot: { roles: ["stance"], family: ["number"], body: { markers: ["ro"] } } },
      status: "closed",
      decision: "D-41",
      advice: "A first-hand channel needs no count: drop `th#N` (`zazozon thevum vowurol.`).",
      message: "th#N counts hands between the event and you, so LIVE and MEMORY (first-hand channels) cannot take it",
      cite: [{
        anchor: "evidentiality.md#hand-depth",
        quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used.",
      }],
      agentText: [
        { anchor: "evidentiality.md#hand-depth", says: "With REPORTED = a retelling, secondary source or lore; with PATTERN / CLUES / DEDUCED = cases / clues / premises known only from reports (`zalazun thanam throdol vudurul.` = must have left, from second-hand premises); with INTUITION = a gut sense formed from impressions known only from reports (`zalazun thabem throdol vudurul.`): unlike REPORTED, nobody passed on the claim itself.", name: "with-reported-retelling" },
        { anchor: "evidentiality.md#hand-depth", says: "Not used with LIVE or MEMORY (`thugem`, `thevum`): first-hand is a channel.", name: "not-used-with" },
      ],
      accept: [
        "zazozon thevum vowurol.",
        "zazozon thebam throdol vowurol.",
        "zazozon thevum throgexezuyol vowurol.",
        // The channels that are not first-hand take a count.
        { text: "zalazun thanam throdol vudurul.", teach: true },
        { text: "zalazun thabem throdol vudurul.", teach: true },
        "zalazun thubom throdol vudurul.",
        "zalazun theyom throdol vudurul.",
      ],
      reject: ["zazozon thevum throdol vowurol.", "zazozon thevur throgel vowurol."],
    },
    {
      id: "handDepthChannel.live",
      shape: "partner",
      rejection: "handDepthChannel",
      slots: [{ roles: ["stance"], set: "parser.LIVE_CHANNELS" }],
      partner: { side: "both", need: "forbidden", adjacent: false, scope: "mainClause", slot: { roles: ["stance"], family: ["number"], body: { markers: ["ro"] } } },
      status: "closed",
      decision: "D-41",
      advice: "A first-hand channel needs no count: drop `th#N` (`zazozon thugem vowurol.`).",
      cite: [{
        anchor: "evidentiality.md#hand-depth",
        quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used.",
      }],
      agentText: [
        { anchor: "evidentiality.md#hand-depth", saidBy: "handDepthChannel#not-used-with" },
      ],
      accept: ["zazozon thugem vowurol."],
      reject: ["zazozon thugem throdol vowurol.", "zazozon thugel throdol vowurol."],
    },

    // ---- the evidence clause (evidentiality.md#evidence-clause) ----
    {
      // `blarl` after a reasoned channel: the next sentence is the grounds (the `grounds` link, key `slot:grounds`,
      // pushed in hostedTerm, src/interpret/read-terms.ts). The same key serves a hinge's `blarl` (causation.md#if,
      // dependents.md#hinges); this row is the channel's. Which channels host `blarl` is the parser's (a hosted
      // stand-in rule of dependents.md); a stand-in after any other channel is the row `groundsChannel` below.
      id: "stance.channel.grounds",
      shape: "predicate",
      slots: [{ roles: ["stance"], set: "overlay.evidential" }, { roles: ["extraNoun"], kind: "standIn" }],
      predicate: "hostedTerm",
      reads: { class: "link", classKey: "slot:grounds", classNote: "`blarl`: the next sentence is the content of the frame it hosts on (see [links](#links))" },
      // The grounds on your own channel are row 31's, on overlay.evidential.stance above. On a holder's seam word they are
      // yours too (holder.md#what-the-holder-covers): `claimReading` (translate-reading.ts) reads them through `groundsOf` when the
      // holder and its seam channel are the reading's only frames; grounds after another channel under the holder stay left.
      solve: {
        fn: "groundsOf",
        table: {
          row: 87,
          title: "Grounds on a holder's seam word",
          keys: "`overlay:evidential:stance` as the seam word of `xFamily:holder`, with a hosted clause, `lexReading:standIn`",
          anchors: "`holder.md#what-the-holder-covers`",
          program: "*Holders* row 1 with the seam word's `via(Id, Channel)`, row 1 on the grounds, and the data `holds(grounds(E, view(H, T))) :- on(Id).` (`zalazun vabuvul theyomazozon blarl zahelan vozumul.`: `grounds(ozumu(z(ahela)), view(azozo, abuvu(z(alazu))))`): the grounds are yours and asserted, as row 31's are. Grounds after another channel under the holder, the seam word with any other frame, and MAY as the seam word stay left",
        },
      },
      truth: [
        { says: "{A} {P} theyom{B:} blarl {A} {Q}.", truth: { all: [{ fact: "holds", who: "B", claim: { does: "P", who: "A" } }, { fact: "clues", claim: { fact: "holds", who: "B", claim: { does: "P", who: "A" } } }, { does: "Q", who: "A" }] }, cite: { anchor: "holder.md#what-the-holder-covers", quote: "Grounds on the seam word itself are yours." } },
      ],
      // The realizer writes a channel with grounds last in the body, right before its clause (`placeStanceWords`,
      // frames-stance.ts), and a forecast's offset then the stand-in word as one `bl-` pair (`offsetGroundsOf`).
      prefer: { preferSlot: "grounds", realize: "offsetGroundsOf" },
      status: "allowed",
      cite: [
        { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." },
        { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." },
        { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." },
        { anchor: "evidentiality.md#deduction", quote: "Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds." },
        { anchor: "holder.md#what-the-holder-covers", quote: "Grounds on the seam word itself are yours." },
        { anchor: "holder.md#what-the-holder-covers", quote: "The one dependent sentence it leaves out is the grounds on the seam word, which are yours.", exceptionTo: "family holder" },
      ],
      agentText: [
        { anchor: "evidentiality.md#evidence-clause", says: "grounds = the fact that tells you a claim holds (*judging by*, *going by*, *given that*).", name: "grounds-fact-that" },
        { anchor: "evidentiality.md#evidence-clause", says: "The three reasoned channels take grounds: `theyom` CLUES, `thubom` PATTERN, `thanam` DEDUCED, each with `blarl` as its `/b/`; the main sentence stops after `blarl` and the next sentence is the grounds: `zalazun vabuvul theyom blarl zazozon vozumul.` Grounds ≠ cause: `thahum blarl` = what made it happen (`zazozon vozumul thahum blarl zalazun vabuvul.`); condition = `thohem blarl` / `thebem blarl` / `thewum blarl`.", name: "three-reasoned-channels" },
        { anchor: "evidentiality.md#evidence-clause", says: "Channel ending grades the grounds (`verulal theyol blarl zugalal gagulel.`); the claim must hold if the grounds do → DEDUCED.", name: "channel-ending-grades" },
        { anchor: "evidentiality.md#evidence-clause", says: "Forecast: keep the offset, `blarl` after it (`verulal thubol blral blarl zugalal gagulel.`): the pattern is what you go by, the grounds what you see now.", name: "forecast-keep-offset" },
        { anchor: "evidentiality.md#evidence-clause", says: "Grounds are asserted; unsure → a channel inside the grounds clause (`zalazun vabuvul theyom blarl zazozon thugem vozumul.`).", name: "grounds-are-asserted" },
        { anchor: "evidentiality.md#deduction", says: "DEDUCED `thanam` on the conclusion + the premises after `blarl` (an evidence clause) = *P, so Q*: if the premises hold, the conclusion must hold; you assert both: `zazozon veduyol thanam blarl zual gwozeduyol veduyol xam zazozon gwozeduyol.` Several premises → a clause join; a join after `blarl` stays in the dependent, so every premise is grounds." },
        { anchor: "holder.md#what-the-holder-covers", says: "Grounds after `blarl` on the seam word itself = yours, and you assert them (`zalazun vabuvul theyomazozon blarl zahelan vozumul.`)." },
        { anchor: "holder.md#what-the-holder-covers", saidBy: "holderTwice (src/grammar/knowing/holder.ts)" },
      ],
      accept: [
        { text: "zalazun vabuvul theyom blarl zazozon vozumul.", teach: true },
        { text: "verulal theyol blarl zugalal gagulel.", teach: true },
        "zalazun vabuvul thanam blarl zazozon vozumul.",
        { text: "verulal thubol blral blarl zugalal gagulel.", teach: true },
        { text: "zalazun vabuvul theyom blarl zazozon thugem vozumul.", teach: true },
        { text: "zazozon veduyol thanam blarl zual gwozeduyol veduyol xam zazozon gwozeduyol.", teach: true },
        { text: "zalazun vabuvul theyomazozon blarl zahelan vozumul.", teach: true },
      ],
      reject: ["zalazun vabuvul thebam blarl zazozon vozumul.", "zalazun vabuvul thugem blarl zazozon vozumul."],
      differ: [["zalazun vabuvul theyom blarl zazozon vozumul.", "zalazun vabuvul theyom. zazozon vozumul."]],
    },
    {
      // A stand-in after a channel that is no reasoned one, alone or after its offset (`enforceHostedStandIn`,
      // src/parse/enforce-structure.ts). Which channels take grounds is the classifier's (`isGroundsChannel`,
      // src/parse/classify.ts), no parser set, so the rule stays code; a stand-in on any other host is `standInHost`
      // (../dependents/stand-ins.ts).
      id: "groundsChannel",
      shape: "predicate",
      rejection: "groundsChannel",
      slots: [{ roles: ["stance"], set: "overlay.evidential" }, { roles: ["extraNoun"], kind: "standIn" }],
      predicate: "enforceHostedStandIn",
      status: "allowed",
      message: "only the three reasoned channels take `blarl`, with your grounds in the next sentence: CLUES (`theyom`), PATTERN (`thubom`) and DEDUCED (`thanam`); a `bl-` noun after any other channel is its source",
      cite: [
        { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." },
        { anchor: "evidentiality.md#evidence-clause", quote: "The three reasoned channels take grounds: CLUES (`theyom`, from clues), PATTERN (`thubom`, from cases that repeat) and DEDUCED (`thanam`, from premises)." },
        { anchor: "stance-bars.md#ranking-a-kind", quote: "A CLUES or PATTERN bar can also take [`blarl`](/evidentiality#evidence-clause): the next sentence is the grounds you worked the bar out from." },
      ],
      agentText: [
        { anchor: "evidentiality.md#evidence-clause", saidBy: "stance.channel.grounds#three-reasoned-channels" },
        { anchor: "evidentiality.md#evidence-clause", says: "A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun after any channel = its source; no other channel takes `blarl`; no grounds → MAY." },
        { anchor: "stance-bars.md#ranking-a-kind", says: "A CLUES or PATTERN bar can take `blarl`: the next sentence is the grounds the bar was worked out from; `blarl` goes right after the bar, and the grounds start after the scale word and run to the end (`zanal theyom blarl zol garolem zanal gamezem.` = the book is heavier than I worked out from its being small)." },
      ],
      accept: [{ text: "zalazun vabuvul theyom blarl zazozon vozumul.", teach: true }, "zalazun vabuvul thubom blarl zazozon vozumul.", "zalazun vabuvul thanam blarl zazozon vozumul.", "zalazun thebam blazozon vudurul.", { text: "zanal theyom blarl zol garolem zanal gamezem.", teach: true }],
      reject: ["zalazun vabuvul thebam blarl zazozon vozumul.", "zalazun vabuvul thugem blarl zazozon vozumul.", "zalazun vabuvul thabem blral blarl zazozon vozumul.", "zanal thebam blarl zol garolem zanal gamezem."],
    },

    // ---- carrying a channel forward (evidentiality.md#carry-forward) ----
    {
      // A later bare statement keeps the channel set on an earlier one: the reader gives it a `carriedFrame` link
      // (`carry:channel`) `to` the reading that set the channel, never a copied frame (`CARRY_ANCHOR`, read.ts; what
      // sets, reads and ends it is the `carriedFrame` discourse slot, src/parse/discourse-slots.ts). A holder's host
      // channel carries the same way, beside its `carry:holder`: the second slot is that host (a holder carries no
      // overlay; MAY as a host carries no channel).
      id: "resolve.carry.channel",
      shape: "binding",
      summary: "a channel carried to a later bare statement",
      dependsOn: "priorSentence",
      slots: [{ roles: ["stance"], set: "overlay.evidential" }, { roles: ["stance"], holderKind: ["evidential"], seam: "x" }],
      reads: { class: "link", classKey: "carry:channel", classNote: "A later bare statement keeps an earlier channel: a link `to` the reading that set it (see [links](#links))" },
      status: "allowed",
      cite: [{ anchor: "evidentiality.md#carry-forward", quote: "Once you put a channel on a claim, your later claims with no channel keep it." }, { anchor: "evidentiality.md#deduction", quote: "A linker is not a channel, so the conclusion keeps your [frame](#carry-forward), the channel your earlier claim set: a deduction from a report is still REPORTED." }, { anchor: "evidentiality.md#carry-forward", quote: "The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame.", exceptionTo: "force.and" }],
      agentText: [
        { anchor: "evidentiality.md#carry-forward", says: "frame = a channel on your claim that your later claims with no channel keep; a channel's frame is a ground frame (later statements keep it, a question skips it): `zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel.` (all three are what you heard).", name: "frame-channel-on" },
        { anchor: "evidentiality.md#carry-forward", says: "Takes it: your statements with no channel, also after a call, an interjection or an answer word (`yaol zalazun veruvol`); it covers everything the statement claims (every member of a clause join, inner sentences, scope islands).", name: "takes-it-your" },
        { anchor: "evidentiality.md#carry-forward", says: "Neither takes nor ends it: a question (its channel asks about the listener's grounds), a command / request / prohibition (not a claim), a sentence that only plans, wants or decides, a greeting.", name: "neither-takes-nor" },
        { anchor: "evidentiality.md#carry-forward", saidBy: "directiveChannel" },
        { anchor: "evidentiality.md#carry-forward", says: "Attitude or feeling about a claim: the claim stays under the frame, the feeling is yours (`zalazun thebam vudurul. zalazun thonumum veruvol.`); hopefully / I doubt claims nothing → takes no frame, as a plan.", name: "attitude-or-feeling" },
        { anchor: "evidentiality.md#carry-forward", says: "Not ended by a new topic or a return to one, sentence linkers, clause joins, asides, MAY.", name: "not-ended-by" },
        { anchor: "evidentiality.md#carry-forward", says: "A channel starts or ends a frame only on the main clause; inside a dependent or on one join member it is about that part alone.", name: "channel-starts-or" },
        { anchor: "evidentiality.md#carry-forward", says: "Four enders: any new channel (`zalazun thebam vudurul. zalazun thugem veruvol. zalazun vozuyel.`); written `yal` / `yam` / `yar` before a body = your own voice (`zalazun thebam vudurul. yal zalazun vezuvel.`), in stacked acts only as the first word (`yal yel` ends it, `yel yal` does not), never inside an aside; `xavedam` *by the way* (name the channel again to go back); a goodbye (your own name again, or a departure bid such as `azozoxun.` after `azozon.`), which ends every speaker's frame (`azozon. zalazun thebam vudurul. azozoxun. zalazun veruvol.`: the running is not under the report).", name: "four-enders-any" },
        { anchor: "evidentiality.md#carry-forward", says: "A quote keeps its speaker's frame; yours resumes after it.", name: "quote-keeps-its" },
        { anchor: "evidentiality.md#deduction", says: "Premises first → open the conclusion with the linker `xahol` *it follows that*; it reaches back one sentence, so join every premise into that sentence (`zual gwozeduyol veduyol xam zazozon gwozeduyol. xahol zazozon veduyol.`); a linker is not a channel, so the conclusion keeps your frame." },
      ],
      noTeaching: {
        "evidentiality.md#deduction": "The section shows no carried channel: it says only that `xahol` keeps the frame, whose examples stand at evidentiality.md#carry-forward.",
      },
      accept: [
        { text: "zazozon thebam vowurol. xalazun zalen vehohel.", teach: true },
        "zalazun theyom vudurul. zazozon vehohel.",
        "zalazun theyomazozon vudurul. zalazun vehohel.",
        { text: "zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel.", teach: true },
        { text: "zalazun thebam vudurul. yel zalazun veruvol. zalazun vozuyel.", teach: true },
        { text: "zalazun thebam vudurul. zuwen thagom vowurol. zalazun veruvol.", teach: true },
        { text: "zalazun thebam vudurul. zalazun thonumum veruvol.", teach: true },
        { text: "zalazun thebam vudurul. zalazun thugem veruvol. zalazun vozuyel.", teach: true },
        { text: "zalazun thebam vudurul. yal zalazun vezuvel.", teach: true },
        { text: "zalazun thebam vudurul. yal yel zar vegemal.", teach: true },
        { text: "zalazun thebam vudurul. xavedam zalazun vezuvel.", teach: true },
      ],
      reject: [],
      // A carried channel reads as a written one (equal.ts), so a sentence that keeps the frame reads the same as with
      // the channel written, and one that neither takes nor ends it, or ends it, reads apart (#carry-forward).
      same: [
        ["zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel.", "zalazun thebam vudurul. zalazun thebam veruvol. zalazun thebam vozuyel."],
        // a question, a command, PLAN and a REPORTED order end no frame
        ["zalazun thebam vudurul. yel zalazun veruvol. zalazun vozuyel.", "zalazun thebam vudurul. yel zalazun veruvol. zalazun thebam vozuyel."],
        ["zalazun thebam vudurul. yol vowurol. zalazun veruvol.", "zalazun thebam vudurul. yol vowurol. zalazun thebam veruvol."],
        ["zalazun thebam vudurul. zuwen thagom vowurol. zalazun veruvol.", "zalazun thebam vudurul. zuwen thagom vowurol. zalazun thebam veruvol."],
        ["zalazun thugem vudurul. yol vowurol thebam. zalazun veruvol.", "zalazun thugem vudurul. yol vowurol thebam. zalazun thugem veruvol."],
        // an answer word, a topic, a linker and an aside's own `yal` keep it
        ["zalazun thebam vudurul. yaol zalazun veruvol.", "zalazun thebam vudurul. yaol zalazun thebam veruvol."],
        ["zazozon thebam vowurol. xalazun zalen vehohel.", "zazozon thebam vowurol. xalazun zalen thebam vehohel."],
        ["zalazun thebam vudurul. xahol zalazun vezuvel.", "zalazun thebam vudurul. xahol zalazun thebam vezuvel."],
        ["zalazun thebam vudurul. zalazun vezuvel th(yal zuwen vegemal). zalazun veruvol.", "zalazun thebam vudurul. zalazun vezuvel th(yal zuwen vegemal). zalazun thebam veruvol."],
        // a channel in a dependent or on one join member neither starts nor ends a frame
        ["zalazun vudurul thahum blarl zazozon thebam vowurol. zalazun veruvol.", "zalazun vudurul thahum blarl zazozon thebam vowurol. yal zalazun veruvol."],
        ["zalazun thebam vudurul xam zazozon thugem vowurol. zalazun veruvol.", "zalazun thebam vudurul xam zazozon thugem vowurol. yal zalazun veruvol."],
        ["zalazun thebam vudurul. zalazun vudurul thahum blarl zazozon thugem vowurol. zalazun veruvol.", "zalazun thebam vudurul. zalazun vudurul thahum blarl zazozon thugem vowurol. zalazun thebam veruvol."],
        // a new channel is the new frame; a quiz `yel yal` and a quote end none
        ["zalazun thebam vudurul. zalazun thugem veruvol. zalazun vozuyel.", "zalazun thebam vudurul. zalazun thugem veruvol. zalazun thugem vozuyel."],
        ["zalazun thebam vudurul. yel yal zalazun vegemal. zalazun vezuvel.", "zalazun thebam vudurul. yel yal zalazun vegemal. zalazun thebam vezuvel."],
        ["zalazun thebam vudurul. zazozon vezuyol d[zalazun vowurol.]. zalazun veruvol.", "zalazun thebam vudurul. zazozon vezuyol d[zalazun vowurol.]. zalazun thebam veruvol."],
      ],
      differ: [
        // a question and a plan take no frame; a REPORTED order starts none
        ["zalazun thebam vudurul. yel zalazun veruvol.", "zalazun thebam vudurul. yel zalazun thebam veruvol."],
        ["zalazun thebam vudurul. zuwen thagom vowurol.", "zalazun thebam vudurul. zuwen thagom thebam vowurol."],
        ["yol vowurol thebam. zalazun veruvol.", "yol vowurol thebam. zalazun thebam veruvol."],
        // an attitude, MAY and a clause join take it
        ["zalazun thebam vudurul. zalazun thonumum veruvol.", "zalazun thebam vudurul. yal zalazun thonumum veruvol."],
        ["zalazun thebam vudurul. zalazun thomam veruvol.", "zalazun thebam vudurul. yal zalazun thomam veruvol."],
        ["zalazun thebam vudurul. zalazun veruvol xam zazozon vowurol.", "zalazun thebam vudurul. yal zalazun veruvol xam zazozon vowurol."],
        // a written `yal`, a rhetorical `yal yel` and `xavedam` end it; nothing carries into a quote
        ["zalazun thebam vudurul. yal zalazun vezuvel.", "zalazun thebam vudurul. zalazun vezuvel."],
        ["zalazun thebam vudurul. yal yel zar vegemal. zalazun vezuvel.", "zalazun thebam vudurul. yal yel zar vegemal. zalazun thebam vezuvel."],
        ["zalazun thebam vudurul. xavedam zalazun vezuvel.", "zalazun thebam vudurul. xavedam zalazun thebam vezuvel."],
        ["zalazun thebam vudurul. zazozon vezuyol d[zalazun vowurol.].", "zalazun thebam vudurul. zazozon vezuyol d[zalazun thebam vowurol.]."],
      ],
    },
    {
      // A channel other than REPORTED on the clause of a directive act (`parser.DIRECTIVE_ACTS`, `yur` included). A
      // holder's seam is exempt (`theyomalazun`), and no slot field leaves out the REPORTED members or a holder's host
      // (F2), so the rule stays code, shared with `directiveMay` and `directiveMirative` (enforceDirectiveRemarks,
      // src/parse/enforce-structure.ts).
      id: "directiveChannel",
      shape: "predicate",
      rejection: "directiveChannel",
      slots: [{ roles: ["stance"], set: "overlay.evidential" }],
      predicate: "enforceDirectiveRemarks",
      status: "closed",
      decision: "D-77",
      advice: "An order is not a claim: soften it with the act word, and use REPORTED only for an order you pass on (`yol vowurol thebam.`).",
      message: "a command, request or prohibition is not a claim, so the only channel it takes is REPORTED, a relayed order; soften it with the act word",
      cite: [
        { anchor: "evidentiality.md#carry-forward", quote: "A command, request, or prohibition takes one channel, REPORTED: the order is someone else's, and you pass it on." },
        { anchor: "evidentiality.md#carry-forward", quote: "Every other channel has no reading on an order." },
      ],
      agentText: [
        { anchor: "evidentiality.md#carry-forward", says: "An order takes one channel, REPORTED (`yol vowurol thebam.` = someone else's order, passed on; a hand count may follow), which neither starts nor ends a frame; to soften an order use a soft act word." },
      ],
      accept: [{ text: "yol vowurol thebam.", teach: true }, "yol vowurol thebal.", "yum vowurol thebar.", "yol zazozon theyomalazun vowurol.", "yol vowurol thebam throdol."],
      reject: [
        "yol vowurol thugem.",
        "yol vowurol thevum.",
        "yom vowurol thubom.",
        "yur vowurol theyom.",
        "yol vowurol thanam.",
        "yul vowurol thabem.",
        "yor vowurol thugel.",
      ],
    },
  ],
  prose: {
    judged: ["evidentiality.md"],
    noise: [
      { anchor: "evidentiality.md#evidentiality", quote: "English *I hear* does not always mean REPORTED.", why: "a note on English; no form is ruled out" },
      { anchor: "evidentiality.md#evidentiality", quote: "When you hear the singing yourself, your evidence is what you heard, so the channel is LIVE, which covers every sense.", why: "a reading claim (which channel fits what you heard); no form is ruled out" },
      { anchor: "evidentiality.md#evidentiality", quote: "It backs the sentence before it with your evidence, so one word answers a yes/no question and says how you know.", why: "the *no* is in *yes/no*; a reading claim about a channel word as a short reply" },
      { anchor: "evidentiality.md#evidence-strength", quote: "- `-r`: you could only **gesture** at it.", why: "the reading of `-r` (evidence strength); no form is ruled out" },
      { anchor: "evidentiality.md#evidence-strength", quote: "A step can be valid and still start from a false premise, so a deduction with every step checked can still be wrong.", why: "a reading claim about DEDUCED; no form is ruled out" },
      { anchor: "evidentiality.md#hand-depth", quote: "The number counts the hands on the evidence, never the reasoning steps: a conclusion drawn from your own clues is plain CLUES, and a deduction from premises you saw yourself is plain DEDUCED.", why: "a reading claim (what the hand count counts); no form is ruled out" },
      { anchor: "evidentiality.md#forecast", quote: "Ageben has no *will* word for this.", why: "a note on the lexicon; no form is ruled out" },
      { anchor: "evidentiality.md#forecast", quote: "Use a channel and put **`blral`** right after it in `/b/`: a number with a plus sign and no digits, meaning *some time after now*.", why: "describes the form `blral`; no form is ruled out" },
      { anchor: "evidentiality.md#forecast", quote: "The opposite of `blral`, **`blrul`**, is *some time before now*, for a past claim with no measured amount.", why: "describes `blrul`; no form is ruled out" },
      { anchor: "evidentiality.md#forecast", quote: "On a [feeling with no object](how-you-feel.md#feeling-no-object), they date a stimulus you leave unnamed.", why: "a reading claim on a feeling with no object; no form is ruled out" },
      { anchor: "evidentiality.md#forecast", quote: "Your own intention needs no channel.", why: "a missing channel rules no form out" },
      { anchor: "evidentiality.md#evidence-clause", quote: "A channel is not part of what you claim, only what backs it.", why: "a reading claim, the commuting cases of the `stance` row's member `channel` (core.ts); no form is ruled out" },
      { anchor: "evidentiality.md#evidence-clause", quote: "That's why it is never under your feeling, your surprise, a sake or a cause: with an [attitude](feelings.md#speaker-attitude), a word of surprise, a [sake](for-a-sake.md#whose-stake) on the clause (a sake word, or a feeling word for someone's sake), or a cause or condition anywhere in the sentence, the channel still says how you know the whole claim. [MAY](/knowing#may) is different.", why: "a reading claim, the commuting cases of the `stance` row's member `channel` (core.ts); no form is ruled out" },
      { anchor: "evidentiality.md#evidence-clause", quote: "*Could be* with no grounds is [MAY](/knowing#may).", why: "advice; no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "English tells a story with one *they say* or *I remember* at the start, and every sentence after it rests on the same ground.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "Once you put a channel on a claim, your later claims with no channel keep it.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "Your statements with no channel of their own take the frame, including a statement after a call, an interjection, or an answer word (`yaol zalazun veruvol` *yes, Alazun ran* keeps your frame).", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "It covers only your own claims, and someone else who replies never inherits it.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "The frame says how you learned a claim, so it never covers your own [stance](/clause#stance-th).", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "A sentence that only plans, wants, or decides claims nothing, and neither does a [greeting](word-endings.md#greeting).", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "A sentence with *hopefully* or *I doubt* makes no claim, so it takes no frame, just as a plan takes none.", why: "a reading claim about the carried frame (the `open-attitude` member's `claims: false`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "Each takes no frame and does not end it.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "A channel starts or ends a frame only on the sentence's main clause.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "A frame that carries into a later statement covers everything that statement claims: every member of a clause join and, like a channel on its main clause, the inner sentences and [scope islands](scope-islands.md#scope-islands) inside it, as parts of that claim.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "In [two stacked act words](more-turn-words.md#stacked-acts), it counts only as the first word, the act you really do: a rhetorical `yal yel` is your own claim and ends the frame, but a quiz `yel yal` does not.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "Whoever says it, a goodbye ends every speaker's frame, yours included.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#deduction", quote: "Join several premises with a [clause join](/joins#clause-joins); a join after `blarl` stays in the dependent, so every premise is grounds.", why: "a reading claim about the grounds clause; no form is ruled out" },
      { anchor: "evidentiality.md#deduction", quote: "To claim only that the conclusion follows, put a [hinge](because-and-iff.md#choosing-a-hinge) between the channel and `blarl`.", why: "advice on a hinge; no form is ruled out" },
      { anchor: "evidentiality.md#deduction", quote: "With `thewum` *if and only if* as the hinge, the link runs both ways: `zazozon veduyol thanam thewum blarl zazozon gwozeduyol.` *Azozon teaches if and only if Azozon is a teacher, by deduction.*", why: "the *only* is in *if and only if*; a reading claim" },
      { anchor: "evidentiality.md#deduction", quote: "The ending grades how far you checked the steps ([evidence strength](#evidence-strength)): `thanal` when you could write out every step, `thanam` when you could name the premises and the rule, `thanar` when it only seems to follow.", why: "the reading of the DEDUCED endings; no form is ruled out" },
      { anchor: "evidentiality.md#deduction", quote: "It reaches back to the one sentence before it, so join every premise into that sentence.", why: "a reading claim about the grounds clause; no form is ruled out" },
      { anchor: "evidentiality.md#deduction", quote: "**Compare with:** strong clues (`theyol`) make a claim likely, but it can still fail with every clue true: the clouds can be gray and no rain fall.", why: "a reading claim comparing CLUES, DEDUCED and *because*; no form is ruled out" },
      { anchor: "evidentiality.md#deduction", quote: "*Because* (`thahum`) says what made it happen; a deduction says only what must be true.", why: "a reading claim comparing CLUES, DEDUCED and *because*; no form is ruled out" },
      { anchor: "evidentiality.md#intermediate-ageben-to-english", quote: "*Azozon must have told Ahelan, going by facts I only heard from someone who was there.*", why: "a practice answer; no form is ruled out" },
      { anchor: "evidentiality.md#intermediate-pick-one", quote: "*There are gray clouds, and there is rain if there are gray clouds; so there is rain, and you could write out every step.* `zerulal vuzuvem thanal blarl zugalal gagulel xam zerulal gohem blugalal gagulel.` or `zerulal vuzuvem thanam blarl zugalal gagulel xam zerulal gohem blugalal gagulel.`", why: "a practice answer; no form is ruled out" },
      { anchor: "evidentiality.md#intermediate-pick-one", quote: "DEDUCED with **-l** means you could show every step; **-m** means you could name the premises and the rule.", why: "a practice answer; no form is ruled out" },
      { anchor: "evidentiality.md#intermediate-pick-one", quote: "**`throdol`** counts the hands the facts passed through before reaching you, never the steps of your reasoning.", why: "a practice answer; no form is ruled out" },
    ],
    pending: [],
  },
  claimedPages: ["evidentiality.md"],
  claims: [
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." }, given: "zalazun vabuvul … blarl zazozon vozumul.", follows: "zazozon vozumul.", fill: [{ set: "overlay.evidential", root: "clues", roles: ["stance"], plural: false }, { set: "overlay.evidential", root: "pattern", roles: ["stance"], plural: false }, { set: "overlay.evidential", root: "deduced", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." }, given: "zalazun vabuvul … blarl zazozon vozumul.", follows: "zalazun vabuvul.", fill: [{ set: "overlay.evidential", root: "clues", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." }, given: "zalazun vabuvul … blarl zazozon vozumul h_#22,7.", follows: "zazozon vozumul h_#22,7.", fill: [{ set: "overlay.evidential", root: "clues", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." }, given: "zalazun vabuvul … blarl zazozon vozumul h_#22,7.", notFollows: "zalazun vabuvul h_#22,7.", answer: "unknown", yesFrom: "zalazun vabuvul h_#22,7.", fill: [{ set: "overlay.evidential", root: "clues", roles: ["stance"], plural: false }, { set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." }, works: "zalazun vabuvul … blarl zazozon vozumul.", fill: [{ group: "channel" }], leftOut: ["groundsChannel"] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." }, works: "zalazun vabuvul … blarl zazozon vozumul.", fill: [{ group: "hinge", as: "stance" }], leftOut: ["asOfResumeBound"] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses)." }, works: "zalazun vabuvul theyom blarl zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zazozon vozumul … blarl zalazun vabuvul.", follows: "zalazun vabuvul.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zazozon vozumul … blarl zalazun vabuvul.", notFollows: "zalazun vabuvul thahum blarl zazozon vozumul.", answer: "unknown", yesFrom: "zalazun vabuvul thahum blarl zazozon vozumul.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zazozon vozumul … blarl zalazun vabuvul.", notFollows: "zalazun vabuvul.", answer: "unknown", yesFrom: "zalazun vabuvul.", fill: [{ set: "overlay.clauseHinge", root: "if", roles: ["stance"], plural: false }, { set: "overlay.clauseHinge", root: "onlyIf", roles: ["stance"], plural: false }, { set: "overlay.clauseHinge", root: "iff", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zazozon vozumul … blarl zalazun vabuvul. zalazun vabuvul.", follows: "zazozon vozumul.", fill: [{ set: "overlay.clauseHinge", root: "if", roles: ["stance"], plural: false }, { set: "overlay.clauseHinge", root: "iff", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zazozon vozumul … blarl zalazun vabuvul. zazozon vozumul.", follows: "zalazun vabuvul.", fill: [{ set: "overlay.clauseHinge", root: "onlyIf", roles: ["stance"], plural: false }, { set: "overlay.clauseHinge", root: "iff", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zazozon vozumul … blarl zalazun vabuvul. zalazun vabuvul.", notFollows: "zazozon vozumul.", answer: "unknown", yesFrom: "zazozon vozumul.", fill: [{ set: "overlay.clauseHinge", root: "onlyIf", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zalazun vabuvul … blarl zazozon vozumul.", follows: "zazozon vozumul.", fill: [{ group: "channel", only: [{ said: "a reasoned channel", roots: ["eyo", "ubo", "ana"] }] }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds." }, given: "zalazun vabuvul … blarl zazozon vozumul.", notFollows: "zalazun vabuvul thahum blarl zazozon vozumul.", answer: "unknown", yesFrom: "zalazun vabuvul thahum blarl zazozon vozumul.", fill: [{ set: "overlay.evidential", root: "clues", roles: ["stance"], plural: false }, { set: "overlay.evidential", root: "pattern", roles: ["stance"], plural: false }, { set: "overlay.evidential", root: "deduced", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." }, works: "zalazun … blazozon vudurul.", fill: [{ group: "channel" }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." }, works: "zalazun … vudurul.", fill: [[{ group: "channel" }, { group: "noun", as: "hosted" }]] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." }, refused: "zalazun vabuvul … blarl zazozon vozumul.", by: "groundsChannel", fill: [{ group: "channel", only: [{ said: "no other channel", roots: ["evu", "uge", "eba", "abe"] }] }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." }, refused: "zalazun vabuvul … blral blarl zazozon vozumul.", by: "groundsChannel", fill: [{ group: "channel", only: [{ said: "no other channel", roots: ["eba", "abe"] }] }] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." }, works: "zalazun vabuvul … blarl zazozon vozumul.", fill: [{ group: "channel" }], leftOut: ["groundsChannel"] },
    { cite: { anchor: "evidentiality.md#evidence-clause", quote: "**Compare with:** a `bl-` noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`." }, untestable: "That the noun is who or what the claim came from: the solver reads that the claim has a source, and no question asks which." },
    { cite: { anchor: "evidentiality.md#carry-forward", quote: "- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame." }, given: "zalazun theyomazozon vudurul. … zalazun vezuvel.", follows: "zalazun vezuvel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["act"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "and", roles: ["act"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "and", roles: ["act"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "evidentiality.md#carry-forward", quote: "- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame." }, given: "zalazun theyomazozon vudurul. … zalazun vezuvel.", notFollows: "zalazun theyomazozon vezuvel.", answer: "unknown", yesFrom: "zalazun theyomazozon vudurul. zalazun vezuvel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["act"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "and", roles: ["act"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "and", roles: ["act"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "evidentiality.md#carry-forward", quote: "- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame." }, works: "zalazun … vudurul. yal zalazun vezuvel.", fill: [{ group: "channel" }] },
    { cite: { anchor: "evidentiality.md#carry-forward", quote: "- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame." }, works: "zalazun … vudurul. yam zalazun vezuvel.", fill: [{ group: "channel" }] },
    { cite: { anchor: "evidentiality.md#carry-forward", quote: "- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame." }, works: "zalazun … vudurul. yar zalazun vezuvel.", fill: [{ group: "channel" }] },
    { cite: { anchor: "evidentiality.md#carry-forward", quote: "- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame." }, untestable: "That a channel with no name joined on stops too: the solver is asked whether a claim holds and not what it rests on, so it says *yes* to `zalazun thebam vezuvel.` with `yal` and without it. The claims above try the frame of a holder's seam word, which it does tell apart." },
    { cite: { anchor: "evidentiality.md#deduction", quote: "Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds." }, given: "zalazun vabuvul … blarl zazozon vozumul.", follows: "zalazun vabuvul.", fill: [{ set: "overlay.evidential", root: "deduced", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#deduction", quote: "Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds." }, given: "zalazun vabuvul … blarl zazozon vozumul.", follows: "zazozon vozumul.", fill: [{ set: "overlay.evidential", root: "deduced", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#deduction", quote: "Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds." }, given: "zalazun vabuvul … blarl zazozon vozumul.", follows: "zalazun vabuvul thanam blarl zazozon vozumul.", fill: [{ set: "overlay.evidential", root: "deduced", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#deduction", quote: "Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds." }, given: "zalazun vabuvul … blarl zazozon vozumul.", notFollows: "zazozon vozumul thanam blarl zalazun vabuvul.", answer: "unknown", yesFrom: "zazozon vozumul thanam blarl zalazun vabuvul.", fill: [{ set: "overlay.evidential", root: "deduced", roles: ["stance"], plural: false }] },
    { cite: { anchor: "evidentiality.md#deduction", quote: "Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds." }, works: "zalazun … thanam blarl zahelan vozumul xam zazozon vudurul.", fill: [{ group: "verb" }] },
    { cite: { anchor: "evidentiality.md#deduction", quote: "Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds." }, works: "zalazun vabuvul … blarl zazozon vozumul.", fill: [{ group: "channel" }], leftOut: ["groundsChannel"] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon thevum … vowurol.", by: "handDepthChannel", fill: [{ group: "number", as: "stance", only: [{ said: "`th#N`", body: { plain: true, markers: ["ro"], digits: { min: 1 } } }] }] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon thugem … vowurol.", by: "handDepthChannel", fill: [{ group: "number", as: "stance", only: [{ said: "`th#N`", body: { plain: true, markers: ["ro"], digits: { min: 1 } } }] }] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon … thevum vowurol.", by: "handDepthChannel", fill: [{ group: "number", as: "stance", only: [{ said: "`th#N`", body: { plain: true, markers: ["ro"], digits: { min: 1 } } }] }] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon … throdol vowurol.", by: "handDepthChannel", fill: [{ group: "channel", only: [{ said: "with LIVE or MEMORY", roots: ["uge", "evu"] }] }] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, works: "zazozon … throdol vowurol.", fill: [{ group: "channel" }], leftOut: ["handDepthChannel"] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, works: "zazozon thebam … vowurol.", fill: [{ group: "number", as: "stance", only: [{ said: "`th#N`", body: { plain: true, markers: ["ro"], digits: { min: 1 } } }] }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, works: "zazozon … vowurol.", fill: [{ group: "channel", only: [{ said: "with LIVE or MEMORY", roots: ["uge", "evu"] }] }] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zalazun vabuvul theyom blarl zazozon thugem … vozumul.", by: "handDepthChannel", fill: [{ group: "number", as: "stance", only: [{ said: "`th#N`", body: { plain: true, markers: ["ro"], digits: { min: 1 } } }] }], pending: "the parser looks for a hand count beside LIVE and MEMORY in the main clause alone, so it takes one in a dependent sentence or in a member of a clause join" },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon vowurol xam zalazun thevum … vudurul.", by: "handDepthChannel", fill: [{ group: "number", as: "stance", only: [{ said: "`th#N`", body: { plain: true, markers: ["ro"], digits: { min: 1 } } }] }], pending: "the parser looks for a hand count beside LIVE and MEMORY in the main clause alone, so it takes one in a dependent sentence or in a member of a clause join" },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon th#1 ….", by: "handDepth", fill: [{ roles: ["verb"], root: "ayebe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon throbal ….", by: "handDepth", fill: [{ roles: ["verb"], root: "ayebe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "evidentiality.md#hand-depth", quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used." }, refused: "zazozon … throbal vowurol.", by: "handDepth", fill: [{ group: "channel" }] },
  ],
  summaries: {
    texts: [
      { anchor: "evidentiality.md#carry-forward", says: "The frame is yours: it covers only your own claims; another speaker's reply neither inherits nor ends it.", kind: "pending", why: "the engine keeps the frame per speaker (`carriedFrame` is `kept: speaker`, src/parse/discourse-slots.ts), but a witness is one speaker's text, so no row field can state a rule across two speakers" },
    ],
    order: [
      { anchor: "evidentiality.md#evidentiality", order: ["overlay.evidential.stance#seven-channels-each", "overlay.evidential.stance#direct-taught-earlier", "overlay.evidential.stance#reasoned-pattern-similar", "overlay.evidential.stance#received-reported-someone", "overlay.evidential.stance#internal-intuition-gut", "channelOffsetSign (src/grammar/knowing/core.ts)", "overlay.evidential.stance#channel-word-alone", "choose overlay.evidential.stance#heard-it-yourself", "choose overlay.evidential.stance#nothing-behind-claim"] },
      { anchor: "evidentiality.md#evidence-strength", order: ["overlay.evidential.stance#ending-on-channel", "overlay.evidential.stance#reliable-source-rumor", "overlay.evidential.stance#graded-per-channel", "overlay.evidential.stance#live-memory-could", "reader overlay.evidential.stance", "overlay.evidential.stance#strength-how-sure"] },
      { anchor: "evidentiality.md#hand-depth", order: ["handDepth#stance-number-with", "reader overlay.evidential.stance#channel-form-claim", "handDepth#one-step-removed", "handDepthChannel#with-reported-retelling", "reader overlay.evidential.stance#counts-hands-on", "handDepthChannel#not-used-with", "handDepth#endings-about-n", "overlay.evidential.stance#which-numbered-source", "handDepth#reliability-of-source"] },
      { anchor: "evidentiality.md#source", order: ["overlay.evidential.stance#source-who-or", "overlay.evidential.stance#speaker-or-document", "overlay.evidential.stance#after-channel-source", "reader overlay.evidential.stance", "overlay.evidential.stance#numbered-footnote-source", "overlay.evidential.stance#unnamed-source-according"] },
      { anchor: "evidentiality.md#forecast", order: ["hostedJob#forecast-claim-that (src/grammar/knowing/core.ts)", "hostedJob#always-names-what (src/grammar/knowing/core.ts)", "overlay.evidential.stance#in-question-channel", "overlay.evidential.stance#on-feeling-word", "overlay.evidential.stance#plan-what-you", "choose overlay.evidential.stance#nothing-behind-it"] },
      { anchor: "evidentiality.md#evidence-clause", order: ["stance.channel.grounds#grounds-fact-that", "stance.channel.grounds#three-reasoned-channels", "stance.channel.grounds#channel-ending-grades", "stance.channel.grounds#forecast-keep-offset", "stance.channel.grounds#grounds-are-asserted", "overlay.evidential.stance#channel-backs-whole", "overlay.may.stance (src/grammar/knowing/may.ts)", "overlay.evidential.stance#inferred-and-caused", "groundsChannel"] },
      { anchor: "evidentiality.md#carry-forward", order: ["resolve.carry.channel#frame-channel-on", "pending", "resolve.carry.channel#takes-it-your", "resolve.carry.channel#neither-takes-nor", "directiveChannel", "resolve.carry.channel#attitude-or-feeling", "resolve.carry.channel#not-ended-by", "resolve.carry.channel#channel-starts-or", "resolve.carry.channel#four-enders-any", "resolve.carry.channel#quote-keeps-its"] },
      { anchor: "evidentiality.md#deduction", order: ["stance.channel.grounds", "overlay.evidential.stance#hinge-between-channel", "overlay.evidential.stance#ending-how-far", "resolve.carry.channel", "overlay.evidential.stance#strong-clues-can", "overlay.evidential.stance#what-made-it"] },
    ],
  },
} satisfies GrammarFile;
