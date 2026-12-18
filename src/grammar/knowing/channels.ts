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
      // (`overlay.ugem.th`, `overlay.evum.th`, anchored on knowing.md) included.
      id: "overlay.evidential.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.evidential" }],
      eachMember: true,
      memberId: "overlay.{member}.th",
      reads: { class: "frame:stance", family: "stance", classKey: "overlay:evidential:th", reach: "clause" },
      solve: [
        {
          takes: ["overlay:evidential:th", "lexReading:number:th", "carry:channel"],
          rules: [],
          noRule: true,
          table: {
            row: 30,
            title: "A channel on your own claim (R4c-8, D8)",
            keys: "`overlay:evidential:th` (frame:stance), `lexReading:number:th`; the `carriedFrame` link `carry:channel`",
            anchors: "`evidentiality.md#evidentiality`, `evidentiality.md#carry-forward`",
            program: "Row 1, with the channel, its `bl-` source and any stance number (`th_N`, `th#N`, `th@+95`, `th-e-`) in `Translation.notes`, when they are the reading's only frames (`zalazun thebam throgel vudurul.`). A later sentence the channel carries to keeps its own rows, its link used: a bare one is row 1 too, one with a restrictor row 1 under the restrictor's row (`zalazun thevum vudurul. zazozon hual vozuyel.`). Not row 19's likelihood: these name sources",
          },
        },
        {
          fn: "groundsOf",
          table: {
            row: 31,
            title: "Evidence clause: the grounds after `blarl` (R4c decision 6)",
            keys: "`overlay:evidential:th` with a hosted clause, `lexReading:standIn`",
            anchors: "`evidentiality.md#evidence-clause`",
            program: "Row 30 on the claim, row 1 on the grounds, and the data `holds(grounds(E, C)) :- on(Id).` (`zalazun vabuvul theyom blarl zazozon vozumul.`: `grounds(ozumu(z(azozo)), abuvu(z(alazu)))`), kept apart from `cause`. Grounds with a frame, a list or a clause join, a list in the claim, and a channel with no claim stay left",
          },
        },
        {
          takes: ["overlay:evidential:th"],
          rules: [],
          noRule: true,
          table: {
            row: 53,
            title: "Another channel inside a holder's view",
            keys: "`overlay:evidential:th` (frame:stance) that is not the seam word, under `xFamily:holder` whose seam word is a channel",
            anchors: "`holder.md#what-the-holder-covers`",
            program: "*Holders* row 1, `holds(view(H, T)) :- on(Id).` with the seam word's `via(Id, Channel)`; the other channel, with its `bl-` source, goes to `Translation.notes`, as row 30's does (`zalazun theyomazozon thugem vudurul.`). The holder's `composesWith` lists `stance.channel` and the seam channel over it is data (`src/grammar/holder.ts`; the slot is `translate-holder.ts`'s). MAY as the seam word, a stance number, grounds after the other channel's `blarl`, and a second such channel stay left",
          },
        },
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
        { anchor: "knowing.md#live-vs-memory", quote: "evidential = `/th/` stance word naming the channel a claim reached you through." },
        { anchor: "knowing.md#live-vs-memory", quote: "Screen or recording: `thugem` while you watch, `thevum` after, device as `bl-` partner (`thugem blugewel` / `thevum blugewel`)." },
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
      ],
      reject: [],
      // each member against every other
      differ: [["zazozon th{member} vowurol.", "zazozon th{other} vowurol."]],
    },
    {
      // `/th/` on the record or scroll root, any ending but `-n` (a test on the root, registered in enforce-rows.ts). No
      // slot field names a closed root, so the predicate names the code, as `retiredSomeone` does.
      id: "retiredChannelRoot",
      shape: "word",
      rejection: "retiredChannelRoot",
      slots: [{ letters: ["th"], notEndings: ["n"] }],
      predicate: "retiredChannelRoot",
      status: "closed",
      decision: "D-42",
      advice: "A record or document is REPORTED with the source in `/b/` (`zalazun thebam blazozon vudurul.`); footage is LIVE or MEMORY with the device in `/b/`, a schedule is PLAN, and a tale is NOTIONAL.",
      message: "/th/ on the record or scroll root is not a channel: a record or document is REPORTED with the source in /b/, footage is LIVE or MEMORY with the device in /b/, a schedule is PLAN, and a tale is NOTIONAL",
      cite: { anchor: "evidentiality.md#evidentiality", quote: "A document is REPORTED too: someone wrote it, so it reached you from someone else." },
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
        { letters: ["th"], family: ["number"], body: { markers: ["ro"], value: { max: 1 } } },
        { letters: ["th"], family: ["number"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } },
      ],
      status: "closed",
      decision: "D-38",
      advice: "First-hand is a channel word (`thugem`, `thevum`); count the hands from 2 (`throdol`).",
      message: "th#N counts the hands between the event and you, from 2 (th#2 second-hand, a secondary source); first-hand is a channel word",
      cite: { anchor: "evidentiality.md#hand-depth", quote: "with the rank marker after the channel: **`th#N`** (from 2) is *N-th hand*." },
      accept: ["zazozon thebam throdol vowurol.", "zazozon throdol vowurol."],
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
        { letters: ["th"], notEndings: ["r"], family: ["number"], body: { markers: ["ro"], digits: { min: 0, max: 0 } } },
        { letters: ["th"], endings: ["r"], family: ["number"], body: { markers: ["ro"], digits: { min: 0, max: 0 }, special: true } },
      ],
      status: "open",
      note: "Digitless `th#` would say only *passed on to me*, with no depth, and no job has asked for that.",
      advice: "Give the count (`throdol`), or ask it with the blank `thror` under a question.",
      cite: { anchor: "evidentiality.md#hand-depth", quote: "with the rank marker after the channel: **`th#N`** (from 2) is *N-th hand*." },
      accept: ["zazozon thror vowurol.", "zazozon thebam throdol vowurol."],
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
      slots: [{ letters: ["th"], set: "parser.MEMORY_CHANNELS" }],
      partner: { side: "both", need: "forbidden", adjacent: false, scope: "mainClause", slot: { letters: ["th"], family: ["number"], body: { markers: ["ro"] } } },
      status: "closed",
      decision: "D-41",
      advice: "A first-hand channel needs no count: drop `th#N` (`zazozon thevum vowurol.`).",
      message: "th#N counts hands between the event and you, so LIVE and MEMORY (first-hand channels) cannot take it",
      cite: {
        anchor: "evidentiality.md#hand-depth",
        quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used.",
      },
      accept: ["zazozon thevum vowurol.", "zazozon thebam throdol vowurol.", "zazozon thevum throgexezuyol vowurol."],
      reject: ["zazozon thevum throdol vowurol.", "zazozon thevur throgel vowurol."],
    },
    {
      id: "handDepthChannel.live",
      shape: "partner",
      rejection: "handDepthChannel",
      slots: [{ letters: ["th"], set: "parser.LIVE_CHANNELS" }],
      partner: { side: "both", need: "forbidden", adjacent: false, scope: "mainClause", slot: { letters: ["th"], family: ["number"], body: { markers: ["ro"] } } },
      status: "closed",
      decision: "D-41",
      advice: "A first-hand channel needs no count: drop `th#N` (`zazozon thugem vowurol.`).",
      cite: {
        anchor: "evidentiality.md#hand-depth",
        quote: "First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used.",
      },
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
      slots: [{ letters: ["th"], set: "overlay.evidential" }, { letters: ["b"], kind: "standIn" }],
      predicate: "hostedTerm",
      reads: { class: "link", classKey: "slot:grounds", classNote: "`blarl`: the next sentence is the content of the frame it hosts on (see [links](#links))" },
      // The realizer writes a channel with grounds last in the body, right before its clause (`placeStanceWords`,
      // frames-stance.ts), and a forecast's offset then the stand-in word as one `bl-` pair (`offsetGroundsOf`).
      prefer: { preferSlot: "grounds", realize: "offsetGroundsOf" },
      status: "allowed",
      cite: [
        { anchor: "evidentiality.md#evidence-clause", quote: "The main sentence stops after `blarl`, and the next sentence is the grounds" },
        { anchor: "evidentiality.md#evidence-clause", quote: "and after a reasoned channel it is your grounds." },
        { anchor: "evidentiality.md#evidence-clause", quote: "and no other channel takes `blarl`." },
      ],
      accept: [
        { text: "zalazun vabuvul theyom blarl zazozon vozumul.", teach: true },
        { text: "verulal theyol blarl zugalal gagulel.", teach: true },
        "zalazun vabuvul thanam blarl zazozon vozumul.",
        { text: "verulal thubol blral blarl zugalal gagulel.", teach: true },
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
      slots: [{ letters: ["th"], set: "overlay.evidential" }, { letters: ["b"], kind: "standIn" }],
      predicate: "enforceHostedStandIn",
      status: "allowed",
      message: "only the three reasoned channels take `blarl`, with your grounds in the next sentence: CLUES (`theyom`), PATTERN (`thubom`) and DEDUCED (`thanam`); a `bl-` noun after any other channel is its source",
      cite: [
        { anchor: "evidentiality.md#evidence-clause", quote: "and no other channel takes `blarl`." },
        { anchor: "evidentiality.md#evidence-clause", quote: "The three reasoned channels take grounds: CLUES (`theyom`, from clues), PATTERN (`thubom`, from cases that repeat) and DEDUCED (`thanam`, from premises)." },
      ],
      accept: [{ text: "zalazun vabuvul theyom blarl zazozon vozumul.", teach: true }, "zalazun vabuvul thubom blarl zazozon vozumul.", "zalazun vabuvul thanam blarl zazozon vozumul.", "zalazun thebam blazozon vudurul."],
      reject: ["zalazun vabuvul thebam blarl zazozon vozumul.", "zalazun vabuvul thugem blarl zazozon vozumul.", "zalazun vabuvul thabem blral blarl zazozon vozumul."],
    },

    // ---- carrying a channel forward (evidentiality.md#carry-forward) ----
    {
      // A later bare statement keeps the channel set on an earlier one: the reader gives it a `carriedFrame` link
      // (`carry:channel`) `to` the reading that set the channel, never a copied frame (`CARRY_ANCHOR`, read.ts; what
      // sets, reads and ends it is the `carriedFrame` discourse slot, src/parse/discourse-slots.ts). A holder's host
      // channel carries the same way, beside its `carry:holder`: the second slot is that host (a holder carries no
      // overlay; MAY as a host carries no channel).
      id: "resolve.carry.channel",
      shape: "reach",
      summary: "a channel carried to a later bare statement",
      dependsOn: "priorSentence",
      slots: [{ letters: ["th"], set: "overlay.evidential" }, { letters: ["th"], holderKind: ["evidential"], seam: "x" }],
      reads: { class: "link", classKey: "carry:channel", classNote: "A later bare statement keeps an earlier channel: a link `to` the reading that set it (see [links](#links))" },
      status: "allowed",
      cite: { anchor: "evidentiality.md#carry-forward", quote: "Once you put a channel on a claim, your later claims with no channel keep it." },
      accept: [{ text: "zazozon thebam vowurol. xalazun zalen vehohel.", teach: true }, "zalazun theyom vudurul. zazozon vehohel.", "zalazun theyomazozon vudurul. zalazun vehohel."],
      reject: [],
    },
    {
      // A channel other than REPORTED on the clause of a directive act (`parser.DIRECTIVE_ACTS`, `yur` included). A
      // holder's seam is exempt (`theyomalazun`), and no slot field leaves out the REPORTED members or a holder's host
      // (F2), so the rule stays code, shared with `directiveMay` and `directiveMirative` (enforceDirectiveRemarks,
      // src/parse/enforce-structure.ts).
      id: "directiveChannel",
      shape: "predicate",
      rejection: "directiveChannel",
      slots: [{ letters: ["th"], set: "overlay.evidential" }],
      predicate: "enforceDirectiveRemarks",
      status: "closed",
      decision: "D-77",
      advice: "An order is not a claim: soften it with the act word, and use REPORTED only for an order you pass on (`yol vowurol thebam.`).",
      message: "a command, request or prohibition is not a claim, so the only channel it takes is REPORTED, a relayed order; soften it with the act word",
      cite: [
        { anchor: "evidentiality.md#carry-forward", quote: "A command, request, or prohibition takes one channel, REPORTED: the order is someone else's, and you pass it on." },
        { anchor: "evidentiality.md#carry-forward", quote: "Every other channel has no reading on an order." },
      ],
      accept: [{ text: "yol vowurol thebam.", teach: true }, "yol vowurol thebal.", "yum vowurol thebar.", "yol zazozon theyomalazun vowurol."],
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
      { anchor: "evidentiality.md#carry-forward", quote: "Each takes no frame and does not end it.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "A channel starts or ends a frame only on the sentence's main clause.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "A frame that carries into a later statement covers everything that statement claims: every member of a clause join and, like a channel on its main clause, the inner sentences and [scope islands](scope-islands.md#scope-islands) inside it, as parts of that claim.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
      { anchor: "evidentiality.md#carry-forward", quote: "- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame.", why: "a reading claim about the carried frame (the `stance` row's `carries`, carry.ts); no form is ruled out" },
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
      { anchor: "evidentiality.md#intermediate-pick-one", quote: "*There are gray clouds, and there is rain if there are gray clouds; so there is rain, and you could write out every step.*", why: "a practice answer; no form is ruled out" },
      { anchor: "evidentiality.md#intermediate-pick-one", quote: "DEDUCED with **-l** means you could show every step; **-m** means you could name the premises and the rule.", why: "a practice answer; no form is ruled out" },
      { anchor: "evidentiality.md#intermediate-pick-one", quote: "**`throdol`** counts the hands the facts passed through before reaching you, never the steps of your reasoning.", why: "a practice answer; no form is ruled out" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
