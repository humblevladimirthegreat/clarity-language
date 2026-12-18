// The rows of holder.md: what the engines do today (filled in P3 of the pilot).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/knowing/holder.ts",
  constructions: [
    {
      // The seam word: a host (an evidential or MAY `/th/` overlay), its own `-l` / `-m` / `-r` as the seam,
      // then whose view the clause gives. `predicate` is the one rule here that stays code: the holder over the host
      // its seam sits on, fixed by word shape (`orderPair`, src/parse/scope.ts).
      id: "word.xFamily.holder",
      shape: "word",
      summary: "holder seam",
      reader: "`th-TAG-X` (a stance tag joined to a person X, or `←X`, one already named): the sentence gives that person's view, and the tag says how the speaker knows it. `th-CLUES-X` = I gather X thinks …; `th-MAY-X` = maybe X thinks …. Every other `th-` word in that sentence (a want, plan, decision, or feeling) is then X's, not the speaker's: `th-WANT-these-days | th-CLUES-X` = I gather X wants …; a feeling word with `th-CLUES-listener` = it sounds like you feel that. With `th-CLUES-interlocutors` the view is one the speaker claims you both share: `z-interlocutors | th-CLUES-interlocutors | th-WANT-these-days | v-walk` = I gather we both want to walk. In a question, the holder asks how the listener can tell: `y-question | z-X | v-walk | th-CLUES-X | th-WANT-these-days` = can you tell whether X wants to walk? A speaker attitude (`th-hope`) stays the speaker's after a holder.",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }],
      predicate: "orderPair",
      reads: { class: "frame:holder", family: "holder", classKey: "xFamily:holder", reach: "clause" },
      // The matcher fits a holder filter to a path frame by its party, as any term: through the antecedent, by the
      // host's referent when both sides resolve, else by root. The frame's ending is the party's and is left out
      // (`filterValues`, src/interpret/ask.ts); the host stance compares its seam letter as its ending, and fits only a
      // stance with the same holder, so a question with no holder is not answered by a held reading (`sameHolder`).
      compare: ["byReferent", "byRoot"],
      // The realizer writes the seam word after the roles and before the verb, the words in the order they cover each
      // other, and does not write a carried holder again (`carry:holder`, with its host's `carry:channel`). A holder that
      // takes only the *although* hinge's expectation goes right before `thezem` (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late", implied: "carried", realize: "placeStanceWords" },
      solve: [
        {
          takes: ["xFamily:holder", "carry:holder"],
          rules: [{ head: "holds(view(H, T))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
        },
        {
          fn: "wrapOf",
          rules: [{ head: "via(Id, Channel)", body: ["on(Id)"], kind: "via" }],
          table: {
            row: 57,
            title: "A holder's intention",
            keys: "an intention frame (row 56) under `xFamily:holder` whose seam word is a channel",
            anchors: "`holder.md#holder-plans-and-motives`, `want-and-decide.md#whose-intention`",
            program: "`holds(W(H, T)) :- on(Id).` with the seam word's `via(Id, Channel)`; no `W(T)` of yours and no `holds(T)` (`zazozon thebamazozon thagom vowurol.`: `plan(azozo,owuro(z(azozo)))`). The holder over intention pair is the rule and the seam channel over it data (`src/grammar/holder.ts`). MAY as the seam word, a carried holder, a second intention, any other frame, and a list claim stay left",
          },
        },
        {
          fn: "wrapOf",
          table: {
            row: 70,
            title: "A holder's view of an imagined scene",
            keys: "`overlay:notional:th` (row 45) beside `xFamily:holder` whose seam word is a channel, in either text order, and nothing else; the `carriedFrame` links `carry:holder` and `carry:notional` to one reading",
            anchors: "`notional.md#follow-up-endings-notional`, `holder.md#what-the-holder-covers`",
            program: "`holds(view(H, view(notional(Id), T))) :- on(Id).` with the seam word's `via(Id, Channel)`: the holder's view covers the scene, so the imagining is the holder's (`zalazun theyomazozon theyum vudurul.`: `view(azozo,view(notional(\"t:0.0\"),uduru(z(alazu))))`). No `holds(T)`, no `view(H, T)` (the holder does not think it happened) and no `view(notional(Id), T)` of yours, so *did Alazun leave?* and *does Azozon gather that Alazun left?* are *unknown*. The holder over notional pair is the rule and the seam channel over NOTIONAL data (`src/grammar/knowing/holder.ts`). A later bare sentence that carries both from that reading takes the same wrap. MAY as the seam word, any other frame beside the two, and a carried pair on a sentence with a frame stay left",
          },
        },
      ],
      status: "allowed",
      cite: [
        {
          anchor: "holder.md#naming-a-holder",
          quote: "Keep the channel's own last letter (`-l`, `-m`, or `-r`) and write the name straight after it: `theyom` plus `azozon` is `theyomazozon`.",
        },
        // `theyonazozon` reads only as an unlisted compound, which the row check counts as rejected (second sitting).
        { anchor: "holder.md#naming-a-holder", quote: "The name keeps its own `-n` at the end, and `-n` is never a seam." },
        // The generic pronoun's own rule (pronouns.md#generic-pronoun) holds in the seam.
        { anchor: "holder.md#naming-a-holder", quote: "The generic pronoun takes no `-x`." },
        // `theguyomazozon` reads only as an unlisted compound, which the row check counts as rejected (second sitting); the
        // parser raises no rejection, so the witness sits here, not on the parser's `holderHost` row.
        { anchor: "holder.md#what-the-holder-covers", quote: "and `theguyom` *hopefully* is still your hope." },
        { anchor: "holder.md#naming-a-holder", quote: "holder = whose view the sentence gives: their name joined onto a channel or MAY after that word's own last letter (the seam: `-l` / `-m` / `-r`): `theyom` + `azozon` → `theyomazozon`." },
        { anchor: "holder.md#naming-a-holder", quote: "`zalazun theyomazozon vudurul.` = I gather Azozon thinks Alazun left, vs no holder `zalazun theyom vudurul.` (your own claim)." },
        { anchor: "holder.md#naming-a-holder", quote: "Other hosts: `zalazun thebamazozon vudurul.` (I hear), `zalazun thomamazozon vudurul.` (maybe)." },
        { anchor: "holder.md#naming-a-holder", quote: "Holder ≠ source: `zalazun thebam blazozon vudurul.` = according to Azozon, the claim stays yours." },
        { anchor: "holder.md#naming-a-holder", quote: "The seam letter keeps its meaning: evidence strength on a channel (`theyolazozon` strong clues, `thebarazozon` rumor; `-m` when unsure of the strength), follow-up ending on MAY (`thomarazozon`); the name keeps its `-n`, never a seam." },
        { anchor: "holder.md#naming-a-holder", quote: "Holder word ending: `-n` a name; `-r` someone already named (`zazozon vowurol. zalazun theyomazozor vudurul.`); `-x` after the ending = the person and their associates (`theyomazozonx`); `-lx` on a kind of person = some people of that kind (`theyomeyelx`); unnamed holder = the kind of person (`theyomeyel` someone)." },
        { anchor: "holder.md#naming-a-holder", quote: "The topic pronoun (`theyomalen`) and the generic pronoun (`theyomeyen`, no `-x`) can be the holder." },
        { anchor: "holder.md#holder-plans-and-motives", quote: "someone else's plan = a holder + PLAN: `zazozon thagom vowurol.` (I plan for Azozon to walk) vs `zazozon thebamazozon thagom vowurol.` (I hear Azozon plans to walk); the seam word says how you know what they plan; the holder and the one who acts can differ (`zazozon theyomalazun thagom vowurol.`)." },
        { anchor: "holder.md#holder-plans-and-motives", quote: "The seam word keeps its `/b/` source like any channel" },
        { anchor: "holder.md#holder-plans-and-motives", quote: "with a holder, the holder's motive, before or after the seam word: `zazozon vezuyol thawethom theyomazozon.`" },
        { anchor: "holder.md#what-the-holder-covers", quote: "the seam word is yours wherever it sits" },
        { anchor: "holder.md#what-the-holder-covers", quote: "The rest of the clause, before or after the seam word, is the holder's" },
        { anchor: "holder.md#what-the-holder-covers", quote: "MAY joined to the name = your guess (`zalazun thomamazozon vudurul.`) vs MAY as its own word under the holder = the holder's guess (`zalazun theyomazozon thomam vudurul.`)." },
        { anchor: "holder.md#what-the-holder-covers", quote: "Stay yours: pronouns (`uwen`), speech moves, speaker attitudes (`theguyom`)." },
        { anchor: "holder.md#what-the-holder-covers", quote: "A channel with a holder still takes its own `/b/`: with `blral` the event is later, the view is now (`zalazun thebamazozon blral vudurul.` = I hear Azozon expects Alazun to leave)." },
      ],
      accept: [
        { text: "zalazun theyomazozon vudurul.", teach: true },
        { text: "zalazun thebamazozon vudurul.", teach: true },
        { text: "zalazun thomamazozon vudurul.", teach: true },
        { text: "zalazun theyolazozon vudurul.", teach: true },
        { text: "zalazun thebarazozon vudurul.", teach: true },
        { text: "zalazun thomarazozon vudurul.", teach: true },
        "zalazun vudurul theyomazozon.",
        { text: "zazozon vowurol. zalazun theyomazozor vudurul.", teach: true },
        { text: "zalazun theyomazozonx vudurul.", teach: true },
        { text: "zalazun theyomeyelx vudurul.", teach: true },
        { text: "zalazun theyomeyel vudurul.", teach: true },
        "zalazun theyomawan vudurul.",
        { text: "xazozon theyomalen zalazun vudurul.", teach: true },
        { text: "theyomeyen zalazun vudurul.", teach: true },
        { text: "zalazun theyomazozon vudurul. zalazun vezuvel.", teach: true },
        { text: "zazozon vowurol theyomalazun thezem blerulal.", teach: true },
        // Someone else's plan, with its seam word's own `/b/`; the words a holder covers; an attitude that stays yours.
        { text: "zazozon thebamazozon thagom vowurol.", teach: true },
        "zazozon theyomalazun thagom vowurol.",
        "zazozon thebalazozon blogorol thagom vezuyol.",
        "zahelan thebamazozon vozumul thahum blarl zalazun vabuvul.",
        "zahelan vozuyel thobathel blwuzor theyomazozon.",
        "zanal guwatham theyomazozon.",
        "zalazun theyomazozon thugem vudurul.",
        "zazozon vowurol thul thevumazozon.",
        "zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.",
        "zazozon vowurol theguyom theyomalazun.",
        { text: "zalazun thebamazozon blral vudurul.", teach: true },
      ],
      reject: [
        "theyomeyenx zalazun vudurul.",
        "zalazun theyomeyenx vudurul.",
        "zalazun theyonazozon vudurul.",
        "zalazun theguyomazozon vudurul.",
        { text: "zalazun theyomwar vudurul.", rejection: "holderSeamW" },
        { text: "zalazun theyomuwen vudurul.", rejection: "holderSeamSpeaker" },
      ],
      same: [
        ["zalazun theyomazozon vudurul.", "zalazun vudurul theyomazozon."],
        ["zazozon vezuyol thawethom theyomazozon.", "zazozon vezuyol theyomazozon thawethom."],
        ["xazozon theyomalen zalazun vudurul.", "xazozon zalazun theyomalen vudurul."],
        ["zalazun thomam theyomazozon vudurul.", "zalazun theyomazozon thomam vudurul."],
        ["zalazun theyomazozon vudurul. zalazun theyomazozon vezuvel.", "zalazun theyomazozon vudurul. zalazun vezuvel."],
      ],
      differ: [
        ["zalazun theyomazozon vudurul.", "zalazun theyom vudurul."],
        ["zalazun thebamazozon vudurul.", "zalazun thebam blazozon vudurul."],
        ["zalazun thomamazozon vudurul.", "zalazun theyomazozon thomam vudurul."],
        ["zalazun theyomazozon vudurul.", "zalazun theyolazozon vudurul."],
      ],
    },
    {
      // A later bare statement keeps the holder set on an earlier one: the reader gives it a `carriedFrame` link
      // (`carry:holder`, beside its host's `carry:channel`) `to` the reading that set the holder, never a copied frame
      // (`CARRY_ANCHOR`, read.ts; the `carriedFrame` discourse slot, src/parse/discourse-slots.ts). On MAY the holder
      // carries and the MAY does not (the pending cite below).
      id: "resolve.carry.holder",
      shape: "reach",
      summary: "a holder carried to a later bare statement",
      dependsOn: "priorSentence",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }],
      reads: { class: "link", classKey: "carry:holder", classNote: "A later bare statement keeps an earlier holder: a link `to` the reading that set it (see [links](#links))" },
      status: "allowed",
      cite: [{ anchor: "holder.md#naming-a-holder", quote: "After a holder, your bare claims go on giving that person's view, until a new frame, so you can tell a stretch of the story as they see it." }, { anchor: "holder.md#naming-a-holder", quote: "A holder's seam word is a ground frame, as a channel is (evidentiality#carry-forward): your later statements keep it until a new frame, a question skips it; on MAY the holder carries, the MAY (part of the claim) covers only its own sentence." }],
      accept: ["zalazun theyomazozon vudurul. zalazun vehohel.", "zalazun thomamazozon vudurul. zalazun vehohel.", { text: "zalazun theyomazozon vudurul. zalazun vezuvel.", teach: true }],
      reject: [],
      // A question skips the holder, and on MAY only the holder carries: the MAY stays in its own sentence.
      differ: [
        ["zalazun theyomazozon vudurul. yel zalazun vezuvel.", "zalazun theyomazozon vudurul. yel zalazun theyomazozon vezuvel."],
        ["zalazun thomamazozon vudurul. zalazun vezuvel.", "zalazun thomamazozon vudurul. zalazun thomamazozon vezuvel."],
      ],
    },
    {
      id: "holderSeamW",
      shape: "word",
      rejection: "holderSeamW",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"] }],
      predicate: "isHolderSeamW",
      status: "allowed",
      message: "a tag is never a holder: the seam letter before `w` would end a syllable mid-word (D-56); for a holder you don't name, name the kind of person (`theyomeyel`)",
      cite: [{
        anchor: "holder.md#naming-a-holder",
        quote: "never goes in the seam, since the seam letter before its `w` would end a syllable mid-word.",
      }, { anchor: "holder.md#naming-a-holder", quote: "No tag in the seam." }],
      accept: [{ text: "zalazun theyomeyel vudurul.", teach: true }],
      reject: ["zalazun theyomwar vudurul."],
    },
    {
      id: "holderSeamSpeaker",
      shape: "word",
      rejection: "holderSeamSpeaker",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"], seam: "x" }],
      slotsList: "rejected",
      status: "allowed",
      message: "the speaker is never a holder: your own view needs no seam (D-68); for exclusive *we*, make the group the subject (`zuwenx thalom`), and name others as holder (`theyomazozonx`)",
      cite: [{ anchor: "holder.md#what-the-holder-covers", quote: "You are never the holder, because your own view needs no seam." }, { anchor: "holder.md#what-the-holder-covers", quote: "Interlocutors as holder = a view you claim you both share, on any host (`zayan theyomayan thagom vowurol.`)" }, { anchor: "holder.md#what-the-holder-covers", quote: "You are never the holder." }],
      accept: ["zalazun theyomazozonx vudurul.", "zalazun theyomawan vudurul.", { text: "zayan theyomayan thagom vowurol.", teach: true }, "zawan vebal hal thevumayan."],
      reject: ["zalazun theyomuwen vudurul."],
    },
    {
      // A seam on a `/th/` overlay that is no holder host. Where the seam sits depends on a lexicon lookup of each cut of
      // the root, as for `holderSeamW`.
      id: "holderHost",
      shape: "word",
      rejection: "holderHost",
      slots: [{ letters: ["th"], endings: ["l", "m", "r"] }],
      predicate: "isNonHostSeam",
      status: "allowed",
      message: "only an evidential or MAY stance takes a holder seam (`theyomazozon`, `thebamazozon`); other /th/ stances (`thagom`, `themem`, `theyum`) take none: someone else's plan goes through a holder (`theyomazozon thagom`)",
      messageAt: "holder.md#naming-a-holder",
      cite: [
        { anchor: "holder.md#what-the-holder-covers", quote: "Only the seven channels and MAY take a holder" },
        {
          anchor: "holder.md#what-the-holder-covers",
          quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on",
        },
      ],
      accept: ["zalazun theyomazozon vudurul.", { text: "zalazun thomamazozon vudurul.", teach: true }, "zazozon thebamazozon thagom vowurol."],
      reject: [
        { text: "zalazun thagomazozon vudurul.", rejection: "holderHost" },
        { text: "zalazun thememazozon vudurul.", rejection: "holderHost" },
      ],
    },
    {
      // Reserved: NOTIONAL takes no holder seam; an imagined view is your own.
      id: "reserved.holderHostNotional",
      shape: "word",
      rejection: "holderHost",
      slots: [{ letters: ["th"], endings: ["l", "m", "r"] }],
      slotsList: "rejected",
      status: "open",
      note: "A holder on NOTIONAL (an imagined scene as someone else sees it) has no reading yet.",
      accept: [],
      reject: ["zalazun theyumazozon vudurul."],
    },
    {
      // One seam word per clause: a second holder word anywhere in the same clause, not in a dependent inside it.
      id: "holderTwice",
      shape: "partner",
      rejection: "holderTwice",
      slots: [{ letters: ["th"], seam: "x" }],
      partner: { side: "both", need: "forbidden", adjacent: false, slot: { letters: ["th"], seam: "x" }, scope: "clause" },
      dependsOn: "clause",
      status: "allowed",
      message: "a clause has one holder: for two people's views, use two clauses",
      cite: [{
        anchor: "holder.md#what-the-holder-covers",
        quote: "Each clause has one holder, which covers the clause and any dependent sentence inside it.",
      }, { anchor: "holder.md#what-the-holder-covers", quote: "One holder per clause: it covers the clause and any dependent sentence inside it" }],
      accept: [
        "zalazun theyomazozon vudurul.",
        "zalazun theyomazozon vudurul. zalazun thebamalazun vezuvel.",
        { text: "wawethum goyom zarl zalazun wawethum goyom theyomazozon.", teach: true },
      ],
      reject: [
        { text: "zalazun theyomazozon thebamalazun vudurul.", rejection: "holderTwice" },
        { text: "zalazun theyomazozon vudurul theyomalazun.", rejection: "holderTwice" },
      ],
    },
    {
      // Reserved: a role pointer in a holder seam. Its stem opens with `w`, as a tag's does (D-56).
      id: "reserved.holderSeamPointer",
      shape: "word",
      rejection: "holderSeamW",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "design-decisions.md#pointers-in-a-seam",
      advice: "Resume the person instead (`theyomazozor`).",
      accept: [],
      reject: ["zalazun theyomwuzer vudurul."],
    },
    {
      // Reserved: a role pointer as a viewpoint lateral's facing anchor; the `thw` cluster gives no word.
      id: "reserved.holderSeamPointer.lateral",
      shape: "word",
      noWord: true,
      // A viewpoint lateral (direction root, mid-word `th`, anchor, ending) whose anchor is a pointer stem, opening with `w`.
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "y", "x"] }, min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { name: "seam", spell: ["th"], min: 1, max: 1 },
          { name: "pointer", spell: ["w"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
        ],
      },
      status: "closed",
      decision: "design-decisions.md#pointers-in-a-seam",
      advice: "Resume the person instead (`hewuhothazozor`).",
      accept: [],
      reject: ["zalazun howuhethwuzer vudurul."],
    },
    {
      // Reserved: a tag in a holder seam.
      id: "reserved.holderSeamTag",
      shape: "word",
      rejection: "holderSeamW",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-56",
      accept: [],
      reject: ["zalazun theyomwar vudurul."],
    },
    {
      // Reserved: the speaker in a holder seam.
      id: "reserved.holderSeamSpeaker",
      shape: "word",
      rejection: "holderSeamSpeaker",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"], seam: "x" }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-68",
      advice: "Your own view needs no holder.",
      accept: [],
      reject: ["zalazun theyomuwen vudurul.", "zalazun theyomuwenx vudurul."],
    },
  ],
  families: [
    {
      family: "holder",
      anchor: "holder.md#naming-a-holder",
      traits: { reach: "clause", order: "covers", layer: "ground", owner: "view", carry: "frame" },
      orderCite: {
        anchor: "holder.md#what-the-holder-covers",
        quote: "Each clause has one holder, which covers the clause and any dependent sentence inside it.",
      },
      underForce: { anchor: "holder.md#what-the-holder-covers", quote: "the sentence is still your turn" },
      forms: [{ key: "xFamily:holder", reach: "clause", anchor: "holder.md#naming-a-holder", note: "Fixed by word shape: the seam sits on its stance; `party` is the holder, marked `named` on `-n` / `-ln` as the same name in a role is, and on `-r` (\"someone already named\", read as the name it resumes). The topic pronoun is a pronoun with the topic it is bound to as its antecedent (`topic.md#topic-pronoun`); the listener is the listener term, as `zawan` is in a role" }],
      boundaryColumn: "holder",
      boundaryCells: [
        { nested: "member", verdict: "blocks", cite: { anchor: "joins.md#clause-joins" } },
        { nested: "standInDependent", verdict: "passes", via: "nesting", cite: { anchor: "holder.md#what-the-holder-covers" } },
        { nested: "slotDependent", verdict: "passes", via: "nesting", cite: { anchor: "holder.md#what-the-holder-covers" } },
        { nested: "grounds", verdict: "passes", via: "link", cite: { anchor: "holder.md#what-the-holder-covers" } },
        { nested: "island", verdict: "passes", via: "nesting", cite: { anchor: "holder.md#what-the-holder-covers" } },
        { nested: "quote", verdict: "blocks", cite: { anchor: "quote-contents.md#quote-acts" } },
        { nested: "aside", verdict: "blocks", cite: { anchor: "spans.md#asides-th" } },
      ],
      carries: {
        slot: "carriedFrame",
        cite: {
          anchor: "holder.md#naming-a-holder",
          quote: "After a holder, your bare claims go on giving that person's view, until a new frame",
        },
      },
      // The seam word is the speaker's own, so a short reply drops it with the act word; a reply that keeps the holder's
      // view says a seam word of its own (holder.md#what-the-holder-covers, fill-ask-jobs.md#short-replies).
      inShortReply: "dropped",
      wrap: [{ kind: "view", premises: "wrapped" }],
      // Another channel is how the holder knows, and an attitude is still yours (holder.md#what-the-holder-covers): each
      // goes to the notes.
      composesWith: ["force", "polarity", "hinge", "binder", "occasion", "say", "stance.channel", "attitude"],
    },
  ],
  pairExceptions: [
    {
      // MAY as the seam word: your guess at the holder's view, a choice outside the view. In scope order the holder
      // covers the host its seam sits on (`orderPair`), though the term writes MAY outside the view.
      over: "holder",
      under: { anyOf: ["stance.may"], seam: true },
      rules: [
        { head: "{ holds(view(H, T)) }", body: ["on(Id)"], kind: "choice" },
        { head: "holds(may(view(H, T)))", body: ["on(Id)"], kind: "holds", trace: "Id" },
      ],
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "Joined to the name it is your guess about Azozon's view" },
    },
    {
      // MAY as its own word under a holder: the holder's guess, a term inside the view, with no choice.
      over: "holder",
      under: "stance.may",
      rules: [{ head: "holds(view(H, may(T)))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "As a word of its own under a holder, it is Azozon's guess" },
    },
    {
      // A channel as the seam word: data beside the view (`via`), outside the term.
      over: "holder",
      under: { anyOf: ["stance.channel"], seam: true },
      rules: "data",
      cite: { anchor: "holder.md#naming-a-holder", quote: "CLUES says how you know that Azozon thinks so" },
    },
    {
      // An intention under a holder is the holder's (one slot, the first of plan, want or decision): `W` is the
      // intention's own name, `plan`, `want` or `decision` by its key (`ZONE_INTENTIONS`). Neither your intention nor the
      // act holds; the seam channel is `via` data beside it.
      over: "holder",
      under: "intention",
      rules: [{ head: "holds(W(H, T))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
      cite: { anchor: "holder.md#holder-plans-and-motives", quote: "With a seam word in the clause, the plan is the holder's" },
    },
    {
      // A motive word under a holder: the act and the stake are the holder's, `Who` the `bl-` party, else the holder.
      over: "holder",
      under: "sake",
      rules: [
        { head: "holds(view(H, T))", body: ["on(Id)"], kind: "holds", trace: "Id" },
        { head: "holds(view(H, sake(T, Who, S, V, E)))", body: ["on(Id)"], kind: "holds", trace: "Id" },
      ],
      cite: {
        anchor: "holder.md#what-the-holder-covers",
        quote: "A sake word or a feeling word under a holder gives the holder's stake and the holder's feeling",
      },
    },
    {
      // Row 59: a holder whose seam word is right before `thezem` (marked `values.reach: "expectation"` when the reading
      // copies its scope) takes only the hinge's expectation; the event and the obstacle stay your claim. A holder
      // elsewhere in the clause wraps all three, as the holder's view over a hinge does.
      over: "holder",
      under: "hinge.although",
      rules: [{ head: "holds(view(H, although(Cond, Out)))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
      cite: {
        anchor: "holder.md#what-the-holder-covers",
        quote: "a holder right before it gives the holder only the hinge's expectation",
      },
    },
    { over: "holder", under: "mirative", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "contrary", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "ability", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "phase", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "residue", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    {
      // A holder with NOTIONAL in its clause, in either text order: the holder's view covers the imagined scene, so the
      // imagining is the holder's. `S` is the supposition's holder, `notional(Id)`, as NOTIONAL alone writes it; neither
      // the event nor the holder's belief in it holds. The agent's ruling of 2026-12-16 (rulings-knowing-frames item 25).
      over: "holder",
      under: "notional",
      rules: [{ head: "holds(view(H, view(S, T)))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
      cite: { anchor: "notional.md#follow-up-endings-notional", quote: "The holder's view covers the imagined scene, so the imagining is theirs" },
    },
    {
      // The seam word over a frame the holder owns (the scope stage's seam cases): a channel's `via` is data beside the
      // view, which holds the frame under it as the holder's composesWith says; so is it beside another channel, and
      // beside an intention, a motive word or NOTIONAL, whose terms the holder's own pairs write.
      over: { anyOf: ["stance.channel"], seam: true },
      under: { anyOf: ["polarity", "occasion", "binder", "stance.channel", "intention", "sake", "notional"] },
      rules: "data",
      cite: { anchor: "holder.md#naming-a-holder", quote: "CLUES says how you know that Azozon thinks so" },
    },
    {
      // The seam word over a frame the holder has no row for: the holder's own pair leaves the reading.
      over: { anyOf: ["stance.channel", "stance.may"], seam: true },
      under: { anyOf: ["mirative", "ability", "phase", "residue"] },
      rules: "noRow",
      cite: { anchor: "holder.md#what-the-holder-covers" },
    },
    {
      // MAY as the seam word over an intention, a motive word or NOTIONAL: your guess at the holder's plan, reason or
      // imagining has no row.
      over: { anyOf: ["stance.may"], seam: true },
      under: { anyOf: ["intention", "sake", "notional"] },
      rules: "noRow",
      cite: { anchor: "holder.md#what-the-holder-covers" },
    },
    {
      // MAY as the seam word over another channel has no row.
      over: { anyOf: ["stance.may"], seam: true },
      under: "stance.channel",
      rules: "noRow",
      cite: { anchor: "holder.md#what-the-holder-covers" },
    },
    {
      // MAY as the seam word over a hinge: your guess at a holder's conditional has no row (a channel seam over a hinge
      // composes, as the holder over a hinge does).
      over: { anyOf: ["stance.may"], seam: true },
      under: "hinge",
      rules: "noRow",
      cite: { anchor: "holder.md#what-the-holder-covers" },
    },
  ],
  // How the frames these pairs name are written: a stance frame by its member, any other by its family (a hinge then by
  // the member of the hinge row its gloss names, `hinge.if`).
  frameRefs: [
    { family: "holder", ref: "holder" },
    { family: "say", ref: "say" },
    { family: "hinge", ref: "hinge" },
    { family: "stance", ref: "stance" },
    { family: "stance", member: "may", ref: "stance.may" },
    { family: "stance", member: "channel", ref: "stance.channel" },
    { family: "notional", ref: "notional" },
    { family: "attitude", ref: "attitude" },
    { family: "intention", ref: "intention" },
    { family: "sake", ref: "sake" },
    { family: "mirative", ref: "mirative" },
    { family: "contrary", ref: "contrary" },
    { family: "residue", ref: "residue" },
    { family: "occasion", ref: "occasion" },
    { family: "force", ref: "force" },
    { family: "phase", ref: "phase" },
  ],
  prose: {
    judged: ["holder.md"],
    noise: [
      { anchor: "holder.md#whose-view", quote: "so you never report someone's mind without saying how you know it", why: "the page's summary of the holder seam; the form rule is `holderHost`'s" },
      { anchor: "holder.md#naming-a-holder", quote: "A holder has no root of its own to remember", why: "a learning remark; no form is ruled out" },
      { anchor: "holder.md#naming-a-holder", quote: "This is the only way to name a holder, so you can never report someone's view without saying how you know it.", why: "a design remark; the form rule is `holderHost`'s" },
      { anchor: "holder.md#naming-a-holder", quote: "and `-r` when you could only gesture at it", why: "a reading of the grade, not a rule on forms" },
      { anchor: "holder.md#naming-a-holder", quote: "your later statements with no channel of their own keep it, and a question skips it", why: "describes carry forward, which the family's `carries` states" },
      { anchor: "holder.md#naming-a-holder", quote: "Every holder so far was a name on `-n`.", why: "a remark on the examples so far" },
      { anchor: "holder.md#what-the-holder-covers", quote: "works the same way: the holder makes it someone else's feeling", why: "*no* names a feeling kind; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "A standalone stance join such as `thul` *no judgment* goes to the holder too", why: "*no* is the gloss of `thul`; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "Here *no judgment* is Azozon's, like any other stance word under the holder.", why: "*no* is the gloss of `thul`; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "To take no view yourself, say it in a sentence of its own, with no holder.", why: "advice on what to write" },
      { anchor: "holder.md#what-the-holder-covers", quote: "With no holder you assert that fact.", why: "a reading claim; no form is ruled out" },
      { anchor: "holder.md#what-the-holder-covers", quote: "so a sweeping *never* or *always* covers only the times you both remember", why: "the absolutes are quoted English; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "You can't know the listener's memory, only claim the view is shared", why: "a reading claim about MEMORY" },
      { anchor: "holder.md#what-the-holder-covers", quote: "The first sake word has no holder, so it is yours.", why: "a reading claim about an example" },
      { anchor: "holder.md#intermediate-ageben-to-english", quote: "Ahelan told, and Azozon takes no view on it", why: "an exercise answer" },
      { anchor: "holder.md#intermediate-ageben-to-english", quote: "is Azozon's, not yours", why: "an exercise answer" },
      { anchor: "holder.md#intermediate-pick-one", quote: "the plan stays yours", why: "an exercise answer" },
    ],
    pending: [
      {
        anchor: "holder.md#naming-a-holder",
        quote: "A holder on MAY carries too, but MAY itself is part of the claim, so it covers only its own sentence.",
        why: "no field states it: the family's `carries` has no field for a seam host whose own frame stops at its sentence while the holder it hosts carries",
      },
      {
        anchor: "holder.md#what-the-holder-covers",
        quote: "a dependent with its own seam word switches holder for that sentence only",
        why: "no field states it: the family's `carries` has no field for where a carried holder stops (a dependent's own seam word)",
      },
      {
        anchor: "holder.md#what-the-holder-covers",
        quote: "a holder right before it gives the holder only the hinge's expectation",
        why: "the `holder` × `hinge.although` pair exception states its rules, but a pair exception runs no witness (translate-although.test.ts checks the row)",
      },
      {
        anchor: "holder.md#what-the-holder-covers",
        quote: "A holder on such a word owns only that expectation, and the event stays your claim.",
        why: "no field states it: each instance has its own row (the `holder` × `hinge.although` pair exception, the contrary family's held template), and no field names the expectation words as one kind",
      },
    ],
  },
  summaries: {
    judged: ["holder.md"],
    noise: [
      { anchor: "holder.md#naming-a-holder", quote: "The only way to name a holder, so a report of someone's view always says how you know it.", why: "a design remark: it rules out no form beyond `holderHost`'s, which the section's *Only the seven channels and MAY* sentence states" },
      { anchor: "holder.md#what-the-holder-covers", quote: "The holder's view is their view now.", why: "a reading claim about when the view holds, which no form marks; the next sentence states the form (a channel's own `/b/` beside a holder)" },
      { anchor: "holder.md#what-the-holder-covers", quote: "Near misses: upset *for* someone = your feeling about their stake (`thunathulam blazozon.`); *on behalf of* = proxy `hanem`; a `/b/` on permission or consent = who granted or agreed openly; a dictionary compound = a listed word.", why: "glosses near misses against a holder; each form is its own family's row, and none is a holder" },
    ],
    pending: [
      { anchor: "holder.md#what-the-holder-covers", quote: "Grounds after `blarl` on the seam word itself = yours, and you assert them (`zalazun vabuvul theyomazozon blarl zahelan vozumul.`).", why: "the solver leaves the seam word's grounds unread (`left unused lexReading:standIn`), so *did Ahelan scream?* is unknown, where the same grounds on a channel with no holder answer yes" },
      { anchor: "holder.md#what-the-holder-covers", quote: "Exception, one rule for expectation words: a holder on a word that names an expectation the event goes against owns only that expectation, and the event stays your claim", why: "the `holder` × `hinge.although` pair exception states the `thezem` case, but a pair exception runs no witness, and no field names the expectation words as one kind" },
    ],
  },
} satisfies GrammarFile;
