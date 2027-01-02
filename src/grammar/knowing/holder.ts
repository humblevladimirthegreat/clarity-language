// The rows of holder.md: what the engines do today (filled in P3 of the pilot).
import type { GrammarFileWith } from "../types.js";

export const grammar: GrammarFileWith<"constructions" | "families" | "pairExceptions"> = {
  file: "src/grammar/knowing/holder.ts",
  constructions: [
    {
      // The seam word: a host (an evidential or MAY `/th/` overlay), its own `-l` / `-m` / `-r` as the seam,
      // then whose view the clause gives. `predicate` is the one rule here that stays code: the holder over the host
      // its seam sits on, fixed by word shape (`orderPair`, src/parse/scope.ts).
      id: "word.xFamily.holder",
      shape: "word",
      summary: "holder seam",
      reader: {
        prompt: "`th-TAG-X` (a stance tag joined to a person X, or `←X`, one already named): the sentence gives that person's view, and the tag says how the speaker knows it. `th-CLUES-X` = I gather X thinks …; `th-MAY-X` = maybe X thinks …. Every other `th-` word in that sentence (a want, plan, decision, or feeling) is then X's, not the speaker's: `th-WANT-these-days | th-CLUES-X` = I gather X wants …; a feeling word with `th-CLUES-listener` = it sounds like you feel that. With `th-CLUES-interlocutors` the view is one the speaker claims you both share: `z-interlocutors | th-CLUES-interlocutors | th-WANT-these-days | v-walk` = I gather we both want to walk. In a question, the holder asks how the listener can tell: `y-question | z-X | v-walk | th-CLUES-X | th-WANT-these-days` = can you tell whether X wants to walk? A speaker attitude (`th-hope`) stays the speaker's after a holder.",
        says: [
          { anchor: "holder.md#what-the-holder-covers", says: "The holder's view is their view now.", name: "holder-s-view" },
        ],
      },
      slots: [{ roles: ["stance"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }],
      // The seam keeps its host's `/b/`: a channel's source, offset and date. A holder on MAY has no job for one.
      hosted: [
        { when: { holderKind: ["evidential"] }, jobs: ["source", "offset", "date"] },
        { when: { holderKind: ["may"] }, jobs: [] },
      ],
      predicate: "orderPair",
      reads: { class: "frame:holder", family: "holder", classKey: "xFamily:holder", reach: "clause" },
      // The matcher fits a holder filter to a path frame by its party, as any term: through the antecedent, by the
      // host's referent when both sides resolve, else by root. The frame's ending is the party's and is left out
      // (`filterValues`, src/interpret/ask.ts); the host stance compares its seam letter as its ending, and fits only a
      // stance with the same holder, so a question with no holder is not answered by a held reading (`sameHolder`).
      compare: ["byReferent", "byRoot"],
      // The realizer writes the seam word after the roles and before the verb, the words in the order they cover each
      // other, and does not write a carried holder again (`carry:holder`, with its host's `carry:channel`).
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
            keys: "`overlay:notional:stance` (row 45) beside `xFamily:holder` whose seam word is a channel, in either text order, and nothing else; the `carriedFrame` links `carry:holder` and `carry:notional` to one reading",
            anchors: "`notional.md#follow-up-endings-notional`, `holder.md#what-the-holder-covers`",
            program: "`holds(view(H, view(notional(Id), T))) :- on(Id).` with the seam word's `via(Id, Channel)`: the holder's view covers the scene, so the imagining is the holder's (`zalazun theyomazozon theyum vudurul.`: `view(azozo,view(notional(\"t:0.0\"),uduru(z(alazu))))`). No `holds(T)`, no `view(H, T)` (the holder does not think it happened) and no `view(notional(Id), T)` of yours, so *did Alazun leave?* and *does Azozon gather that Alazun left?* are *unknown*. The holder over notional pair is the rule and the seam channel over NOTIONAL data (`src/grammar/knowing/holder.ts`). A later bare sentence that carries both from that reading takes the same wrap. MAY as the seam word, any other frame beside the two, and a carried pair on a sentence with a frame stay left",
          },
        },
      ],
      truth: [
        { says: "{A} {P} theyom{B:}.", truth: { all: [{ fact: "holds", who: "B", claim: { does: "P", who: "A" } }, { fact: "clues", claim: { fact: "holds", who: "B", claim: { does: "P", who: "A" } } }] }, asks: { truth: { fact: "holds", who: "B", claim: { does: "P", who: "A" } }, cite: { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one." } }, cite: { anchor: "holder.md#what-the-holder-covers", quote: "It says how you know about the holder's view: you inferred it, heard it, or guess it. You claim nothing about whether the holder is right, and nothing about your own view." } },
        { says: "{A} {P} thomam{B:}.", truth: { may: { fact: "holds", who: "B", claim: { does: "P", who: "A" } } }, cite: { anchor: "holder.md#naming-a-holder", quote: "With REPORTED you heard about their view, and with MAY you're guessing at it:" } },
        { says: "{A} {P} thebam{B:} thagom.", line: 57, truth: { all: [{ fact: "intends", who: "B", claim: { does: "P", who: "A" } }, { fact: "told", claim: { fact: "intends", who: "B", claim: { does: "P", who: "A" } } }] }, cite: { anchor: "holder.md#holder-plans-and-motives", quote: "With a seam word in the clause, the plan is the holder's, and the seam word says how you know what they plan." } },
        { says: "{A} {P} theyom{B:} theyum.", line: 70, truth: { all: [{ fact: "imagines", who: "B", claim: { does: "P", who: "A" } }, { fact: "clues", claim: { fact: "imagines", who: "B", claim: { does: "P", who: "A" } } }] }, cite: { anchor: "notional.md#follow-up-endings-notional", quote: "The holder's view covers the imagined scene, so the imagining is theirs:" } },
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
        { anchor: "holder.md#what-the-holder-covers", quote: "Pronouns, speech moves, and [speaker attitudes](feelings.md#speaker-attitude) stay yours: `uwen` is still you, the sentence is still your turn, and `theguyom` *hopefully* is still your hope." },
        { anchor: "holder.md#holder-plans-and-motives", quote: "The seam word keeps its `/b/` source like any channel." },
        { anchor: "holder.md#what-the-holder-covers", quote: "The seam word still covers both claims and the link between them." },
      ],
      agentText: [
        { anchor: "holder.md#naming-a-holder", says: "holder = whose view the sentence gives: their name joined onto a channel or MAY after that word's own last letter (the seam: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): `theyom` + `azozon` → `theyomazozon`.", name: "holder-whose-view" },
        { anchor: "holder.md#naming-a-holder", says: "`zalazun theyomazozon vudurul.` = I gather Azozon thinks Alazun left, vs no holder `zalazun theyom vudurul.` (your own claim).", name: "i-gather-azozon" },
        { anchor: "holder.md#naming-a-holder", says: "Other hosts: `zalazun thebamazozon vudurul.` (I hear), `zalazun thomamazozon vudurul.` (maybe).", name: "other-hosts-i" },
        { anchor: "holder.md#naming-a-holder", says: "Holder ≠ source: `zalazun thebam blazozon vudurul.` = according to Azozon, the claim stays yours.", name: "holder-source-according" },
        { anchor: "holder.md#naming-a-holder", says: "The seam letter keeps its meaning: evidence strength on a channel (`theyolazozon` strong clues, `thebarazozon` rumor; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} when unsure of the strength), follow-up ending on MAY (`thomarazozon`); the name keeps its `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, never a seam.", name: "seam-letter-keeps" },
        { anchor: "holder.md#naming-a-holder", says: "Holder word ending: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a name; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} someone already named (`zazozon vowurol. zalazun theyomazozor vudurul.`); `-x`{data-form=form.pluralMark.plural} after the ending = the person and their associates (`theyomazozonx`); `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} on a kind of person = some people of that kind (`theyomeyelx`); unnamed holder = the kind of person (`theyomeyel` someone).", name: "holder-word-ending" },
        { anchor: "holder.md#naming-a-holder", says: "The topic pronoun (`theyomalen`) and the generic pronoun (`theyomeyen`, no `-x`{data-form=form.pluralMark.plural}) can be the holder.", name: "topic-pronoun-and" },
        { anchor: "holder.md#holder-plans-and-motives", says: "someone else's plan = a holder + PLAN: `zazozon thagom vowurol.` (I plan for Azozon to walk) vs `zazozon thebamazozon thagom vowurol.` (I hear Azozon plans to walk); the seam word says how you know what they plan; the holder and the one who acts can differ (`zazozon theyomalazun thagom vowurol.`).", name: "someone-else-s" },
        { anchor: "holder.md#holder-plans-and-motives", says: "The seam word keeps its `/b/` source like any channel; a schedule = a plan known from a record, not a forecast, the record in `/b/`: `zazozon thebalazozon blogorol thagom vezuyol.` Aim: `thovam` alone = your aim (`zazozon vowurol thovam blarl zazozon vehohel.`); with a holder in the clause it is the holder's, wherever the hinge sits: `zazozon thebamazozon vowurol thovam blarl zazozon vehohel.` Motive word alone = what the act serves for you, not why the actor does it (`zazozon vezuyol thawethom.`); with a holder, the holder's motive, before or after the seam word: `zazozon vezuyol thawethom theyomazozon.`", name: "seam-word-keeps" },
        { anchor: "holder.md#what-the-holder-covers", says: "the seam word is yours wherever it sits: it says how you know the holder's view (inferred, heard, guessed), with no claim that the holder is right and none about your own view.", name: "seam-word-is" },
        { anchor: "holder.md#what-the-holder-covers", says: "The rest of the clause, before or after the seam word, is the holder's: the event (you do not assert it); MAY, CAUSE hinges (`zahelan thebamazozon vozumul thahum blarl zalazun vabuvul.`), *so that*, PLAN, prescription (`zahelan vozuyel thobathel blwuzor theyomazozon.`); sake and feeling words with their endings; a `/ɡ/` sake's *my* reading (`zanal guwatham theyomazozon.`); another channel = how the holder knows (`zalazun theyomazozon thugem vudurul.`); a standalone stance join such as `thul` (`zazozon vowurol thul thevumazozon.`; your own *no judgment* → a sentence of its own, no holder); the grounds after another channel's `blarl` (the holder's, not asserted by you: `zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.`).", name: "rest-of-clause" },
        { anchor: "holder.md#what-the-holder-covers", says: "MAY joined to the name = your guess (`zalazun thomamazozon vudurul.`) vs MAY as its own word under the holder = the holder's guess (`zalazun theyomazozon thomam vudurul.`).", name: "may-joined-to" },
        { anchor: "holder.md#what-the-holder-covers", says: "A seam word right before a *because* or *although* hinge still covers both claims and the link (`zazozon vowurol theyomalazun thezem blerulal.` = I gather Alazun thinks Azozon walks despite the rain).", name: "seam-word-right" },
        { anchor: "holder.md#what-the-holder-covers", says: "Stay yours: pronouns (`uwen`), speech moves, speaker attitudes (`theguyom`).", name: "stay-yours-pronouns" },
        { anchor: "holder.md#what-the-holder-covers", says: "A channel with a holder still takes its own `/b/`: with `blral` the event is later, the view is now (`zalazun thebamazozon blral vudurul.` = I hear Azozon expects Alazun to leave).", name: "channel-with-holder" },
        { anchor: "holder.md#what-the-holder-covers", says: "Near misses: upset *for* someone = your feeling about their stake (`thunathulam blazozon.`); *on behalf of* = proxy `hanem`; a `/b/` on permission or consent = who granted or agreed openly; a dictionary compound = a listed word.", name: "near-misses-upset" },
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
        // A hyphenated name as the holder is one word: its roots after the seam join with `x` (proper-names.md#multipart-names).
        "zazozon theyomagebexazozon vowurol.",
        "zazozon theyomuwexazozon vowurol.",
        "zagebexazozon vudurul. zazozon theyomagebexazozor vowurol.",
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
        ["zazozon vowurol theyomalazun thezem blerulal.", "zazozon theyomalazun vowurol thezem blerulal."],
        ["zazozon vowurol theyomalazun thahum blerulal.", "zazozon theyomalazun vowurol thahum blerulal."],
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
      shape: "binding",
      summary: "a holder carried to a later bare statement",
      dependsOn: "priorSentence",
      slots: [{ roles: ["stance"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }],
      reads: { class: "link", classKey: "carry:holder", classNote: "A later bare statement keeps an earlier holder: a link `to` the reading that set it (see [links](#links))" },
      status: "allowed",
      cite: [{ anchor: "holder.md#naming-a-holder", quote: "After a holder, your bare claims go on giving that person's view, until a new frame, so you can tell a stretch of the story as they see it." }],
      agentText: [
        { anchor: "holder.md#naming-a-holder", says: "A holder's seam word is a ground frame, as a channel is (evidentiality#carry-forward): your later statements keep it until a new frame, a question skips it; on MAY the holder carries, the MAY (part of the claim) covers only its own sentence." },
      ],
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
      slots: [{ roles: ["stance"], set: "parser.HOLDER_HOST_KINDS" }],
      predicate: "isHolderSeamW",
      status: "allowed",
      message: "a tag is never a holder: the seam letter before `w` would end a syllable mid-word (D-56); for a holder you don't name, name the kind of person (`theyomeyel`)",
      cite: [{
        anchor: "holder.md#naming-a-holder",
        quote: "A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w` would end a syllable mid-word.",
      }],
      agentText: [
        { anchor: "holder.md#naming-a-holder", says: "No tag in the seam." },
      ],
      accept: [{ text: "zalazun theyomeyel vudurul.", teach: true }],
      reject: ["zalazun theyomwar vudurul.", "zalazun theyomwan vudurul."],
    },
    {
      id: "holderSeamSpeaker",
      shape: "word",
      rejection: "holderSeamSpeaker",
      slots: [{ roles: ["stance"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }],
      slotsList: "rejected",
      status: "allowed",
      message: "the speaker is never a holder: your own view needs no seam (D-68); for exclusive *we*, make the group the subject (`zuwenx thalom`), and name others as holder (`theyomazozonx`)",
      cite: [{ anchor: "holder.md#what-the-holder-covers", quote: "You are never the holder, because your own view needs no seam." }, { anchor: "want-and-decide.md#whose-intention", quote: "You are never a holder yourself: your own view needs no holder." }],
      agentText: [
        { anchor: "holder.md#what-the-holder-covers", says: "Interlocutors as holder = a view you claim you both share, on any host (`zayan theyomayan thagom vowurol.`); on MEMORY, a sweeping *never* / *always* covers only the times you both remember (`zawan vebal hal thevumayan.`).", name: "interlocutors-as-holder" },
        { anchor: "holder.md#what-the-holder-covers", says: "You are never the holder.", name: "you-are-never" },
      ],
      accept: ["zalazun theyomazozonx vudurul.", "zalazun theyomawan vudurul.", { text: "zayan theyomayan thagom vowurol.", teach: true }, "zawan vebal hal thevumayan.", { text: "zayan theyomayan thalom vowurol.", teach: true }],
      reject: ["zalazun theyomuwen vudurul."],
    },
    {
      // A seam on a `/th/` overlay that is no holder host. Where the seam sits depends on a lexicon lookup of each cut of
      // the root, as for `holderSeamW`.
      id: "holderHost",
      shape: "word",
      rejection: "holderHost",
      slots: [{ roles: ["stance"], endings: ["concrete", "abstract", "resume"] }],
      predicate: "isNonHostSeam",
      status: "allowed",
      message: "only an evidential or MAY stance takes a holder seam (`theyomazozon`, `thebamazozon`); other /th/ stances (`thagom`, `themem`, `theyum`) take none: someone else's plan goes through a holder (`theyomazozon thagom`)",
      messageAt: "holder.md#naming-a-holder",
      cite: [
        { anchor: "holder.md#what-the-holder-covers", quote: "Only the seven channels and MAY take a holder: they are the ways you can have access to someone else's view." },
        {
          anchor: "holder.md#what-the-holder-covers",
          quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`).",
        },
      ],
      agentText: [
        { anchor: "holder.md#what-the-holder-covers", says: "Only the seven channels and MAY take a holder; their own words → a cite." },
      ],
      // A dictionary compound whose letters also cut as a seam reads as itself (`ohelebora` *doorbell*, `agebexazozo`).
      accept: ["zalazun theyomazozon vudurul.", { text: "zalazun thomamazozon vudurul.", teach: true }, "zazozon thebamazozon thagom vowurol.", "zalazun thoheleboral vudurul.", "zalazun thagebexazozon vudurul."],
      reject: [
        { text: "zalazun thagomagebexazozon vudurul.", rejection: "holderHost" },
        { text: "zalazun thagomazozon vudurul.", rejection: "holderHost" },
        { text: "zalazun thememazozon vudurul.", rejection: "holderHost" },
      ],
    },
    {
      // Reserved: NOTIONAL takes no holder seam; an imagined view is your own.
      id: "reserved.holderHostNotional",
      shape: "word",
      complementOf: "holderHost",
      slots: [{ roles: ["stance"], endings: ["concrete", "abstract", "resume"] }],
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
      slots: [{ roles: ["stance"], seam: "x" }],
      partner: { side: "both", need: "forbidden", adjacent: false, slot: { roles: ["stance"], seam: "x" }, scope: "clause" },
      dependsOn: "clause",
      status: "allowed",
      message: "a clause has one holder: for two people's views, use two clauses",
      cite: [{
        anchor: "holder.md#what-the-holder-covers",
        quote: "Each clause has one holder, which covers the clause and any dependent sentence inside it.",
      }, { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only.", exceptionTo: "family holder" }, { anchor: "word-reach.md#whose-it-is", quote: "A dependent with a seam word of its own switches the holder for that sentence only." }],
      agentText: [
        { anchor: "holder.md#what-the-holder-covers", says: "One holder per clause: it covers the clause and any dependent sentence inside it, except grounds on the seam word (yours); a clause joined on with an `/x/` clause join is yours again unless it has its own seam word; a dependent with its own seam word switches holder for that sentence only." },
        { anchor: "word-reach.md#whose-it-is", says: "A dependent with a seam word of its own switches the holder for that sentence only (`wawethum goyom zarl zalazun wawethum goyom theyomazozon.`: the first sake word is the speaker's, the second the holder's)." },
      ],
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
      complementOf: "holderSeamW",
      slots: [{ roles: ["stance"], set: "parser.HOLDER_HOST_KINDS" }],
      slotsList: "rejected",
      status: "closed",
      decision: "design-decisions.md#pointers-in-a-seam",
      advice: "Resume the person instead (`theyomazozor`).",
      accept: [],
      reject: ["zalazun theyomwuzer vudurul.", "zalazun theyomwuzen vudurul."],
    },
    {
      // Reserved: a role pointer as a viewpoint lateral's facing anchor; the `thw` cluster gives no word.
      id: "reserved.holderSeamPointer.lateral",
      shape: "word",
      noWord: true,
      // A viewpoint lateral (direction root, mid-word `th`, anchor, ending) whose anchor is a pointer stem, opening with `w`.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", notJobs: ["stance"] },
          { name: "ROOT", root: true },
          { name: "seam", set: "form.wordMark", jobs: ["reachSeam"] },
          { name: "pointer", set: "form.wordMark", jobs: ["roleMarker"] },
          { name: "ROOT", root: true },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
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
      complementOf: "holderSeamW",
      slots: [{ roles: ["stance"], set: "parser.HOLDER_HOST_KINDS" }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-56",
      accept: [],
      reject: ["zalazun theyomwar vudurul.", "zalazun theyomwan vudurul."],
    },
    {
      // Reserved: the speaker in a holder seam.
      id: "reserved.holderSeamSpeaker",
      shape: "word",
      complementOf: "holderSeamSpeaker",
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
      agentText: [
        { anchor: "word-reach.md#earlier-covers-later", says: "**covers**: a holder's seam word covers its whole clause wherever it sits (`zalazun theyomazozon thugem vudurul.`)." },
      ],
      orderCite: {
        anchor: "holder.md#what-the-holder-covers",
        quote: "Each clause has one holder, which covers the clause and any dependent sentence inside it.",
      },
      underForce: { anchor: "holder.md#what-the-holder-covers", quote: "Pronouns, speech moves, and [speaker attitudes](feelings.md#speaker-attitude) stay yours: `uwen` is still you, the sentence is still your turn, and `theguyom` *hopefully* is still your hope." },
      forms: [{ key: "xFamily:holder", reach: "clause", anchor: "holder.md#naming-a-holder", note: "Fixed by word shape: the seam sits on its stance; `party` is the holder, marked `named` on `-n` / `-ln` as the same name in a role is, and on `-r` (\"someone already named\", read as the name it resumes). The topic pronoun is a pronoun with the topic it is bound to as its antecedent (`topic.md#topic-pronoun`); the listener is the listener term, as `zawan` is in a role" }],
      boundaryColumn: "holder",
      boundaryCells: [
        { nested: "member", verdict: "blocks", cite: { anchor: "joins.md#clause-joins" } },
        { nested: "standInDependent", verdict: "passes", via: "nesting", cite: { anchor: "holder.md#what-the-holder-covers" } },
        { nested: "slotDependent", verdict: "passes", via: "nesting", cite: { anchor: "holder.md#what-the-holder-covers" } },
        { nested: "grounds", verdict: "passes", via: "link", only: "the grounds on a second channel; those on the seam word are yours", cite: { anchor: "holder.md#what-the-holder-covers", quote: "Under a holder, the grounds on a second channel are what the holder goes by, and you do not assert them:" } },
        { nested: "island", verdict: "passes", via: "nesting", cite: { anchor: "holder.md#what-the-holder-covers" } },
        { nested: "quote", verdict: "blocks", cite: { anchor: "quote-contents.md#quote-acts" } },
        { nested: "aside", verdict: "blocks", cite: { anchor: "spans.md#asides-th" } },
      ],
      // Its traits (`layer: ground`, `carry: frame`) carry it in `carriedFrame` (traits.ts `carriesOf`).
      carryCite: {
        anchor: "holder.md#naming-a-holder",
        quote: "After a holder, your bare claims go on giving that person's view, until a new frame, so you can tell a stretch of the story as they see it.",
      },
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
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "Joined to the name it is your guess about Azozon's view, as in `zalazun thomamazozon vudurul.`, *maybe Azozon thinks Alazun left*." },
    },
    {
      // MAY as its own word under a holder: the holder's guess, a term inside the view, with no choice.
      over: "holder",
      under: "stance.may",
      rules: [{ head: "holds(view(H, may(T)))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "As a word of its own under a holder, it is Azozon's guess:" },
    },
    {
      // A channel as the seam word: data beside the view (`via`), outside the term.
      over: "holder",
      under: { anyOf: ["stance.channel"], seam: true },
      rules: "data",
      cite: { anchor: "holder.md#naming-a-holder", quote: "Now the leaving is what Azozon thinks, and CLUES says how you know that Azozon thinks so." },
    },
    {
      // An intention under a holder is the holder's (one slot, the first of plan, want or decision): `W` is the
      // intention's own name, `plan`, `want` or `decision` by its key (`ZONE_INTENTIONS`). Neither your intention nor the
      // act holds; the seam channel is `via` data beside it.
      over: "holder",
      under: "intention",
      rules: [{ head: "holds(W(H, T))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
      cite: { anchor: "holder.md#holder-plans-and-motives", quote: "With a seam word in the clause, the plan is the holder's, and the seam word says how you know what they plan." },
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
        quote: "A sake word or a feeling word under a holder gives the holder's stake and the holder's feeling:",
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
      cite: { anchor: "notional.md#follow-up-endings-notional", quote: "The holder's view covers the imagined scene, so the imagining is theirs:" },
    },
    {
      // The seam word over a frame the holder owns (the scope stage's seam cases): a channel's `via` is data beside the
      // view, which holds the frame under it as the holder's composesWith says; so is it beside another channel, and
      // beside an intention, a motive word or NOTIONAL, whose terms the holder's own pairs write.
      over: { anyOf: ["stance.channel"], seam: true },
      under: { anyOf: ["polarity", "occasion", "binder", "stance.channel", "intention", "sake", "notional"] },
      rules: "data",
      cite: { anchor: "holder.md#naming-a-holder", quote: "Now the leaving is what Azozon thinks, and CLUES says how you know that Azozon thinks so." },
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
      { anchor: "holder.md#whose-view", quote: "To report what someone else thinks or feels, you join their name onto the word that says how you know their view, so you never report someone's mind without saying how you know it.", why: "the page's summary of the holder seam; the form rule is `holderHost`'s" },
      { anchor: "holder.md#naming-a-holder", quote: "A holder has no root of its own to remember: the name is attached to the word that says how you know.", why: "a learning remark; no form is ruled out" },
      { anchor: "holder.md#naming-a-holder", quote: "This is the only way to name a holder, so you can never report someone's view without saying how you know it.", why: "a design remark; the form rule is `holderHost`'s" },
      { anchor: "holder.md#naming-a-holder", quote: "On a channel it is the [evidence strength](evidentiality.md#evidence-strength): `-l` when you could show your evidence, `-m` when you could describe it, and `-r` when you could only gesture at it.", why: "a reading of the grade, not a rule on forms" },
      { anchor: "holder.md#naming-a-holder", quote: "A holder's seam word is a [ground frame](evidentiality.md#carry-forward), as a channel is: your later statements with no channel of their own keep it, and a question skips it.", why: "describes carry forward, which the family's `carries` states" },
      { anchor: "holder.md#naming-a-holder", quote: "Every holder so far was a name on `-n`.", why: "a remark on the examples so far" },
      { anchor: "holder.md#what-the-holder-covers", quote: "A [feeling with no object](how-you-feel.md#feeling-no-object) works the same way: the holder makes it someone else's feeling.", why: "*no* names a feeling kind; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "A standalone stance join such as `thul` *no judgment* goes to the holder too:", why: "*no* is the gloss of `thul`; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "Here *no judgment* is Azozon's, like any other stance word under the holder.", why: "*no* is the gloss of `thul`; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "To take no view yourself, say it in a sentence of its own, with no holder.", why: "advice on what to write" },
      { anchor: "holder.md#what-the-holder-covers", quote: "With no holder you assert that fact.", why: "a reading claim; no form is ruled out" },
      { anchor: "holder.md#what-the-holder-covers", quote: "On MEMORY this is the history you both know, so a sweeping *never* or *always* covers only the times you both remember:", why: "the absolutes are quoted English; a reading claim" },
      { anchor: "holder.md#what-the-holder-covers", quote: "You can't know the listener's memory, only claim the view is shared, and the listener can answer with a memory of their own.", why: "a reading claim about MEMORY" },
      { anchor: "holder.md#what-the-holder-covers", quote: "The first sake word has no holder, so it is yours.", why: "a reading claim about an example" },
      { anchor: "holder.md#intermediate-ageben-to-english", quote: "*As Azozon remembers it, Ahelan told, and Azozon takes no view on it.* (the *no view* is Azozon's, not yours)", why: "an exercise answer" },
      { anchor: "holder.md#intermediate-pick-one", quote: "With Azozon only as the `/b/` source, the plan stays yours: *according to Azozon, I plan for Azozon to tell*.", why: "an exercise answer" },
    ],
    pending: [
      {
        anchor: "holder.md#naming-a-holder",
        quote: "A holder on MAY carries too, but MAY itself is part of the claim, so it covers only its own sentence.",
        why: "no field states it: the family's `carries` has no field for a seam host whose own frame stops at its sentence while the holder it hosts carries",
      },
    ],
  },
  claimedPages: ["holder.md"],
  claims: [
    { cite: { anchor: "holder.md#holder-plans-and-motives", quote: "The seam word keeps its `/b/` source like any channel." }, worksIn: "zazozon thebal … vezuyol.", soWorksIn: "zazozon thebalazozon … vezuyol.", fill: [{ group: "landmark" }], firstLeavesOut: ["topicUnbound", "groundsChannel", "tagUnbound", "numberResumeUnbound", "channelRankOffset", "resumeSenseName"] },
    { cite: { anchor: "holder.md#holder-plans-and-motives", quote: "The seam word keeps its `/b/` source like any channel." }, works: "zazozon … blogorol vezuyol.", fill: [{ group: "channel" }] },
    { cite: { anchor: "holder.md#holder-plans-and-motives", quote: "The seam word keeps its `/b/` source like any channel." }, works: "zazozon … blogorol vezuyol.", fill: [{ group: "heldChannel" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, refused: "zazozon …azozon vowurol.", by: "holderHost", fill: [{ group: "fixedStance", only: [{ said: "Any other", overlayKind: ["plan", "want", "decision", "clause_hinge", "notional", "residue", "former_climate", "mirative", "attempt", "stimulus", "identity", "phasal", "cause"] }] }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, works: "zazozon thebamazozon … vowurol.", fill: [{ group: "plan" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, works: "zazozon …azozon thagom vowurol.", fill: [{ group: "channel" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, untestable: "That the plan in `thebamazozon thagom` is someone else's: no question of the solver asks whose a plan is." },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, refused: "zazozon …azozon vowurol.", by: "notInDictionary", fill: [{ group: "contentWord", as: "stance", only: [{ said: "Any other", family: ["content"], plural: false }] }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, refused: "zazozon …azozon vowurol.", by: "sakeEnding", fill: [{ group: "sakeWord", as: "stance" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, refused: "zazozon …azozon vowurol.", by: "noWord", fill: [{ group: "number", as: "stance" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, refused: "zazozon …azozon vowurol.", by: "notInDictionary", fill: [{ group: "joinWord", as: "stance", only: [{ said: "Any other", roots: ["and", "rankMore", "orExactlyOne", "not"] }] }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`)." }, refused: "zazozon …azozon vowurol.", by: "noWord", fill: [{ group: "joinWord", as: "stance", only: [{ said: "Any other", roots: ["andOr", "inOrder", "equalRank", "anythingBut", "everythingBut", "rankLess"] }] }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, refused: "zalazun thomam … vudurul.", by: "hostedJob", fill: [{ group: "name", as: "hosted" }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, refused: "zalazun … blahelan vudurul.", by: "hostedJob", fill: [{ set: "overlay.may", root: "mayFindOut", roles: ["stance"], plural: false }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }, { set: "overlay.may", root: "mayWhoKnows", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, refused: "zalazun …azozon blahelan vudurul.", by: "hostedJob", fill: [{ set: "overlay.may", root: "mayFindOut", roles: ["stance"], plural: false }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }, { set: "overlay.may", root: "mayWhoKnows", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, works: "zalazun thebam … vudurul.", fill: [{ group: "name", as: "hosted" }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, refused: "zalazun thomamazozon … vudurul.", by: "hostedJob", fill: [{ group: "landmark" }], leftOut: ["standInHost"] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, refused: "zalazun thomam… blahelan vudurul.", by: "hostedJob", fill: [{ roles: [], root: "azozo", endings: ["named"], plural: false }, { roles: [], root: "alazu", endings: ["named"], plural: false }, { roles: [], root: "ahela", endings: ["named"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, refused: "zalazun thomamazozon … grugel vudurul.", by: "hostedJob", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, refused: "zalazun thomamazozon bl_#22,7 ….", by: "hostedJob", fill: [{ group: "verb" }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "MAY itself takes no [source](evidentiality.md#source), so a name in `/b/` right after `thomam` isn't a sentence, and nothing goes in `/b/` right after a holder on MAY." }, works: "zalazun thomam… vudurul.", fill: [{ roles: [], root: "azozo", endings: ["named"], plural: false }, { roles: [], root: "alazu", endings: ["named"], plural: false }, { roles: [], root: "ahela", endings: ["named"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The name keeps its own `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} at the end, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is never a seam." }, works: "zalazun theyom… vudurul.", fill: [{ roles: [], root: "azozo", endings: ["named"], plural: false }, { roles: [], root: "alazu", endings: ["named"], plural: false }, { roles: [], root: "ahela", endings: ["named"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The name keeps its own `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} at the end, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is never a seam." }, works: "zalazun …azozon vudurul.", fill: [{ group: "channel" }, { set: "overlay.may", root: "mayFindOut", roles: ["stance"], plural: false }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }, { set: "overlay.may", root: "mayWhoKnows", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The name keeps its own `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} at the end, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is never a seam." }, given: "zalazun theyomazozon ….", follows: "zalazun theyomazozon vudurul.", fill: [{ roles: ["verb"], root: "uduru", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The name keeps its own `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} at the end, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is never a seam." }, untestable: "That `-n` is no seam: the parser refuses `theyonazozon` by no rule, since it takes it for a word that no dictionary lists, and no claim can say how a word is read." },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w`{data-form=form.wordMark.roleMarker} would end a syllable mid-word." }, refused: "zalazun …wal vudurul.", by: "holderSeamW", fill: [{ group: "channel" }, { set: "overlay.may", root: "mayFindOut", roles: ["stance"], plural: false }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }, { set: "overlay.may", root: "mayWhoKnows", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w`{data-form=form.wordMark.roleMarker} would end a syllable mid-word." }, refused: "zalazun …wen vudurul.", by: "holderSeamW", fill: [{ group: "channel" }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w`{data-form=form.wordMark.roleMarker} would end a syllable mid-word." }, refused: "zalazun …wom vudurul.", by: "holderSeamW", fill: [{ group: "channel" }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w`{data-form=form.wordMark.roleMarker} would end a syllable mid-word." }, refused: "zazozon zwul vowurol. zalazun …wur vudurul.", by: "holderSeamW", fill: [{ group: "channel" }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w`{data-form=form.wordMark.roleMarker} would end a syllable mid-word." }, given: "zazozon zwul …. zwur vudurul.", follows: "zazozon vudurul.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w`{data-form=form.wordMark.roleMarker} would end a syllable mid-word." }, untestable: "The reason, that the seam letter would end a syllable mid-word: it is about how the word would be said." },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The generic pronoun takes no `-x`{data-form=form.pluralMark.plural}." }, refused: "zalazun …eyenx vudurul.", by: "genericPlural", fill: [{ group: "channel" }, { set: "overlay.may", root: "mayFindOut", roles: ["stance"], plural: false }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }, { set: "overlay.may", root: "mayWhoKnows", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The generic pronoun takes no `-x`{data-form=form.pluralMark.plural}." }, works: "zalazun …eyen vudurul.", fill: [{ group: "channel" }, { set: "overlay.may", root: "may", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The generic pronoun takes no `-x`{data-form=form.pluralMark.plural}." }, refused: "zeyenx ….", by: "genericPlural", fill: [{ group: "verb" }] },
    { cite: { anchor: "holder.md#naming-a-holder", quote: "The generic pronoun takes no `-x`{data-form=form.pluralMark.plural}." }, works: "zalazun theyom…x vudurul.", fill: [{ roles: [], root: "azozo", endings: ["named"], plural: false }, { roles: [], root: "alazu", endings: ["named"], plural: false }, { roles: [], root: "ahela", endings: ["named"], plural: false }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, works: "zalazun theyomazozon vudurul xam zahelan … vowurol.", fill: [{ group: "heldChannel" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, works: "zalazun theyomazozon vudurul … zahelan vowurol.", fill: [{ group: "joinWord", as: "joiner" }], leftOut: ["clauseJoinSeries"] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, refused: "zalazun theyomazozon … vudurul.", by: "holderTwice", fill: [{ group: "heldChannel" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, works: "zahelan theyomazozon vozumul thahum blarl zalazun … vudurul.", fill: [{ group: "heldChannel" }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, given: "zahelan vozumul … blarl zalazun theyomazozon vudurul.", follows: "zalazun theyomazozon vudurul.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, given: "zahelan vozumul … blarl zalazun theyomazozon vudurul.", follows: "zahelan vozumul.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, given: "zahelan vozumul … blarl zalazun theyomazozon vudurul.", notFollows: "zahelan theyomazozon vozumul.", answer: "unknown", yesFrom: "zahelan theyomazozon vozumul.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, given: "zahelan vozumul … blarl zalazun theyomazozon vudurul.", notFollows: "zalazun vudurul.", answer: "unknown", yesFrom: "zalazun vudurul.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, given: "zahelan vozumul … blarl zalazun theyomazozon vudurul. zazozon vowurol.", follows: "zazozon vowurol.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, given: "zahelan vozumul … blarl zalazun theyomazozon vudurul. zazozon vowurol.", notFollows: "zazozon theyomazozon vowurol.", answer: "unknown", yesFrom: "zazozon theyomazozon vowurol.", fill: [{ set: "overlay.clauseHinge", root: "because", roles: ["stance"], plural: false }] },
    { cite: { anchor: "holder.md#what-the-holder-covers", quote: "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only." }, untestable: "Whose view a joined clause gives when a clause beside it has a holder: the solver has no row for a clause join with a holder in it, so it answers *unknown* to each clause." },
  ],
  summaries: {
    texts: [
      { anchor: "holder.md#naming-a-holder", says: "The only way to name a holder, so a report of someone's view always says how you know it.", kind: "noise", about: "remark", why: "a design remark: it rules out no form beyond `holderHost`'s, which the section's *Only the seven channels and MAY* sentence states" },
    ],
    order: [
      { anchor: "holder.md#naming-a-holder", order: ["word.xFamily.holder#holder-whose-view", "word.xFamily.holder#i-gather-azozon", "noise", "word.xFamily.holder#other-hosts-i", "word.xFamily.holder#holder-source-according", "hostedJob (src/grammar/knowing/core.ts)", "word.xFamily.holder#seam-letter-keeps", "resolve.carry.holder", "word.xFamily.holder#holder-word-ending", "holderSeamW", "word.xFamily.holder#topic-pronoun-and"] },
      { anchor: "holder.md#holder-plans-and-motives", order: ["word.xFamily.holder#someone-else-s", "word.xFamily.holder#seam-word-keeps"] },
      { anchor: "holder.md#what-the-holder-covers", order: ["word.xFamily.holder#seam-word-is", "word.xFamily.holder#rest-of-clause", "stance.channel.grounds (src/grammar/knowing/channels.ts)", "word.xFamily.holder#may-joined-to", "word.xFamily.holder#seam-word-right", "holderSeamSpeaker#interlocutors-as-holder", "word.xFamily.holder#stay-yours-pronouns", "holderSeamSpeaker#you-are-never", "reader word.xFamily.holder#holder-s-view", "word.xFamily.holder#channel-with-holder", "holderTwice", "reading.shortReply (src/grammar/fill-ask.ts)", "holderHost", "word.xFamily.holder#near-misses-upset"] },
    ],
  },
};
