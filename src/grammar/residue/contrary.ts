// The rows of contrary-to.md and mirative.md: what the engines do today (filled in P2 of grammar-tables-knowing-frames).
// The scope stage fills the `contrary` and `mirative` profiles and frame keys from these rows (scope-profiles.ts,
// scope.ts), its commute with a stance or intention elsewhere from the row's `operand`; the solver's pair guards read
// this file (translate-pairs.ts), and its zone check stays code (translate.ts `zoneOk`). Which words of yours the `uom`
// pair stands beside is the `contrary` family row's `composesWith` (translate-holder.ts, translate-sake.ts).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/residue/contrary.ts",
  constructions: [
    // `uom` + a stance (hook job `zone`, hook-jobs.ts; marked by `markContext`, mark-context.ts): the stance says what the
    // event goes against and no longer applies to the claim. What may follow `uom` stays code (`isZoneStance`,
    // classify.ts: an evidential, PLAN, DECISION or WANT overlay, a say word with answer `u` or `o`, hope `theguyom`
    // (`isZoneHope`)), enforced by `enforceZone` (enforce-structure.ts) with the rejection `zoneKind`, whose row is in-clause.ts.
    // The stance hosts a stand-in by the unit list's rule (`enforceHostedStandIn`, the row `standInHost`): a grounds
    // channel takes `blarl`, which the reader gives the channel as its hosted clause; the solver has no row for it yet.
    {
      id: "sentence.hookUnit.zone",
      shape: "placement",
      summary: "uom + a /th/ stance: the zone the event goes contrary to",
      slots: [{ kind: "hook", vowels: ["uo"], endings: ["m"], job: ["zone"] }],
      placement: {
        scope: "clause",
        positions: [
          { name: "hook", slot: { kind: "hook", vowels: ["uo"], endings: ["m"], job: ["zone"] }, min: 1, max: 1 },
          { name: "stance", slot: { letters: ["th", "h"] }, min: 1, max: 1 },
        ],
      },
      predicate: "isZoneStance",
      reads: { class: "frame:contrary", family: "contrary", classKey: "hookJob:zone", reach: "clause" },
      // The realizer writes the zone late in the body, or first when it covers another frame (`zoneFrame`), and
      // labels it `uom` with its stance words in order, a held one on its holder's seam (`zoneGloss`, details.ts).
      prefer: { preferSlot: "zones", realize: "zoneGloss" },
      solve: {
        fn: "zoneOf",
        table: {
          row: 63,
          title: "Contrary to a stance: `uom` and the stance the event goes against",
          keys: "`hookJob:zone` (frame:contrary) with one channel, PLAN, WANT, DECISION, hope or say word inside, or a holder on a channel or an intention",
          anchors: "`contrary-to.md#contrary-to-stance`",
          program:
            "`holds(against(T, Z)) :- on(Id).` beside the claim `holds(T)`, `Z` the zone's term: `plan(W)`, `want(W)` or `decision(W)` by the key (`ZONE_INTENTIONS`), `hope(W)` for `theguyom` (`zazozon vowurol uom theguyom.`: `against(owuro(z(azozo)),hope(sp(\"a\")))`), `channel(C, W)` for a channel, `say(..)` for a say word; `W` the speaker, or the holder's term. A holder with no channel or intention after it, a second stance inside, and a channel with grounds after `blarl` (`uom theyom blarl …`) stay left. **Beside another word of yours** the pair is written the same way and the word is read as it is without the pair: your own channel, stated or carried, goes to the notes (row 30, `zazozon vowurol uom thagom thebam.`), as do an attitude (row 54, `zazozon theguyom vowurol uom thagom.`) and MIRATIVE (row 71, `zazozon vowurol uom thagom themem.`), and your own motive word adds row 58's term (`zazozon vowurol uom thagom thudathum blalazun.`). Beside your own intention (row 56, `zazozon vowurol uom thebam thagom.`) no act is claimed, so the mark needs the act, as it does beside MAY: `holds(plan(T))` and `holds(against(T, Z)) :- holds(T), on(Id).` A question with `uom` asks only about the claim (`yel zazozon vowurol uom thagom.`), since the pair stays the asker's, whatever follows `uom` (a say word, `yel zazozon vowurol uom hwuvul.`, hope or a holder too): for the asked reading (`TranslateOptions.asked`) the translator writes the pair to `Translation.notes` and no `against` term. A command with it (`yol vowurol uom thagom.`) claims nothing, as any command, so the solver writes nothing for it: the host passes the pair through (`PASS_THROUGH`, `host.ts`)",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "The stance keeps its endings, so after `uom`, `thagor` is still a sketch of a plan, `thagom` an itinerary and `thagol` an atlas." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "Only the stance right after `uom` is what the event goes against." },
        {
          anchor: "contrary-to.md#contrary-to-stance",
          quote: "A stance anywhere else in the clause, MAY or a plan alike, still applies to the claim on its own, so neither it nor the `uom` pair covers the other, whichever comes first",
        },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "it still says what it says about the claim, and the event still goes against the stance after `uom`." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "The word after `uom` has to say something the event can go against, such as a plan." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "Hope is the one attitude that follows `uom`: *luckily* (`tholezem`) can't follow it." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "Hope says the outcome was still open when you hoped, so the walk is the outcome you hoped would not happen." },
        { anchor: "contrary-to.md#channel-zone", quote: "The pair names what the event goes against, and the channel then says nothing about how you know the claim." },
        { anchor: "contrary-to.md#channel-zone", quote: "MAY does not follow `uom`: it is not something the event could go against." },
        { anchor: "contrary-to.md#channel-zone", quote: "The three channels that take grounds, CLUES `theyom`, PATTERN `thubom` and DEDUCED `thanam`, keep them after `uom`." },
        { anchor: "contrary-to.md#channel-zone", quote: "Put `blarl` right after the channel, and the next sentence is the fact your expectation rested on" },
        { anchor: "contrary-to.md#channel-zone", quote: "No other stance after `uom` takes `blarl`." },
        { anchor: "contrary-to.md#contrary-to-say", quote: "Put `uom` right before the say word for that rule or refusal." },
        {
          anchor: "contrary-to.md#contrary-to-say",
          quote: "A yes only lifts a restriction, so no say word with answer `a` follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`).",
        },
      ],
      accept: [
        { text: "zazozon vowurol uom thagom.", teach: true },
        "zazozon vowurol uom thagor.",
        { text: "yol vowurol uom thagom.", teach: true },
        { text: "yel zazozon vowurol uom thagom.", teach: true },
        { text: "zazozon vowurol uom thagom thomam.", teach: true },
        "zazozon vowurol uom thagom thebam.",
        "zazozon vowurol uom thebam thagom.",
        { text: "zazozon theguyom vowurol uom thagom.", teach: true },
        "zazozon vowurol uom thagom thudathum blalazun.",
        "zazozon vowurol uom thagom themem.",
        { text: "uom thagom zual godozel vowurol.", teach: true },
        { text: "zazozon vowurol uom thebam.", teach: true },
        { text: "zazozon vowurol uom thabem.", teach: true },
        { text: "zazozon vowurol uom thubom.", teach: true },
        { text: "zazozon vowurol uom hwuvul.", teach: true },
        { text: "zazozon vowurol uom theguyom.", teach: true },
        { text: "zazozon vowurol uom theyom blarl zalazun vezuvel.", teach: true },
        "zazozon vowurol uom thubom blarl zalazun vezuvel.",
        "zazozon vowurol uom thanam blarl zalazun vezuvel.",
      ],
      reject: [
        { text: "zazozon vowurol uom thomam.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom tholezem.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom themem.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom hwuvam.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom hwudam.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom hwuzal.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom thebam blarl zalazun vezuvel.", rejection: "groundsChannel" },
        { text: "zazozon vowurol uom thagom blarl zalazun vezuvel.", rejection: "standInHost" },
        { text: "zazozon vowurol uom hwuvul blarl zalazun vezuvel.", rejection: "standInHost" },
        { text: "zazozon vowurol uom theyom blurl zalazun vezuvel.", rejection: "standInHost" },
      ],
      differ: [["zazozon vowurol thagom.", "zazozon vowurol uom thagom."]],
    },
    // A holder word in the zone followed by WANT, PLAN or DECISION (`HZoneHeld`, mark-context.ts): the plan the event goes
    // against is the holder's. The solver writes `against(E, plan(H))`; a holder on the zone's own channel is the zone row.
    {
      id: "sentence.hUnitRule.Held",
      idKey: "hookJob:zone",
      shape: "placement",
      summary: "WANT, PLAN, or DECISION after a holder zone of uom: the holder's intention the event goes against",
      slots: [{ letters: ["th"] }],
      placement: {
        scope: "clause",
        positions: [
          { name: "hook", slot: { kind: "hook", vowels: ["uo"], endings: ["m"], job: ["zone"] }, min: 1, max: 1 },
          { name: "holder", slot: { letters: ["th"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }, min: 1, max: 1 },
          { name: "intention", slot: { letters: ["th"] }, min: 1, max: 1 },
        ],
      },
      status: "allowed",
      cite: [
        { anchor: "contrary-to.md#contrary-to-holder", quote: "For someone else's plan, after `uom`, write the holder word, then the plan:" },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "A plan or a channel after `uom` is yours, unless a [holder](holder.md#naming-a-holder) word names someone else's." },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and its stance name an expectation the event goes against, so a holder there [owns only that expectation](holder.md#what-the-holder-covers): the event is still your claim." },
      ],
      accept: [{ text: "zazozon vowurol uom theyomalazun thagom.", teach: true }, { text: "zazozon vowurol uom thebamalazun.", teach: true }],
      reject: [],
      differ: [["zazozon vowurol uom theyomalazun thagom.", "zazozon vowurol uom thagom."]],
    },
    // MIRATIVE, one row per ending (`overlay.emem.th`, …). The reader gives it a frame, which solver row 71 writes to the
    // notes as row 54 does an attitude: the surprise is a remark of yours on the claim, and the claim is still yours.
    {
      id: "overlay.mirative.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.mirative" }],
      eachMember: true,
      memberId: "overlay.{member}.th",
      reads: { class: "frame:mirative", family: "mirative", classKey: "overlay:mirative:th", reach: "clause" },
      solve: {
        takes: ["overlay:mirative:th", "carry:channel"],
        rules: [],
        noRule: true,
        table: {
          row: 71,
          title: "MIRATIVE: the news surprised you, and the claim is still yours",
          keys: "`overlay:mirative:th` (frame:mirative)",
          anchors: "`mirative.md#mirative`",
          program:
            "The row the claim takes without the word, with MIRATIVE in `Translation.notes`: row 1 alone (`zalazun themem vudurul.`), row 30 beside your own channel, stated or carried (`zalazun thugem themel vowurol.`), row 54 beside an attitude (`zazozon theguyom themem vowurol.`), row 58 beside your own motive word (`zazozon themem vowurol thudathum blalazun.`), row 63 beside `uom` and its stance (`zazozon vowurol uom thagom themem.`). A question with it asks only about the claim (`yel themem vowurol zazozon.`), since the surprise stays the asker's. With a holder, stated or carried, the surprise is the holder's, which has no row; beside any other frame it stays left",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "mirative.md#mirative", quote: "Put the `/th/` word **`themem`**, called **MIRATIVE**, on the clause." },
        { anchor: "mirative.md#mirative", quote: "The ending says how firm the expectation was that the news overturned." },
        { anchor: "mirative.md#mirative", quote: "It says nothing about that, so add a [channel](evidentiality.md#evidentiality) beside it when you want to say that too." },
        {
          anchor: "mirative.md#mirative",
          quote: "MIRATIVE can't be a comparison [bar](bars.md#bars), the value you rank against, because it gives no expected value to rank against.",
        },
      ],
      accept: ["zalazun th{member} vudurul.", "zalazun thugem th{member} vowurol.", "yel th{member} vowurol zazozon.", "zazozon theguyom th{member} vowurol.", "zazozon th{member} vowurol thudathum blalazun.", { text: "zalazun themem vudurul.", teach: true }],
      // not a bar: `isBarStance` (classify.ts), enforced in enforce-structure.ts
      reject: [{ text: "zazozon th{member} zol bral vavurol.", rejection: "barKind" }],
      // each ending against every other
      differ: [["zalazun th{member} vudurul.", "zalazun th{other} vudurul."]],
    },
    // MIRATIVE on a command, request or prohibition: a walk over the clause's scope frames keyed on its act word
    // (`enforceDirectiveRemarks`, enforce-structure.ts), which no partner field states. A taught rule, so ruled.
    {
      id: "directiveMirative",
      shape: "predicate",
      rejection: "directiveMirative",
      predicate: "enforceDirectiveRemarks",
      status: "allowed",
      message: "a command, request or prohibition is not news, so MIRATIVE has nothing to overturn on it",
      cite: { anchor: "mirative.md#mirative", quote: "an order is not news, so it cannot run against what you expected." },
      accept: [{ text: "yel themem vowurol zazozon.", teach: true }, { text: "zalazun themem vudurul.", teach: true }],
      reject: ["yol themem vowurol.", "yum themem vowurol."],
    },
  ],
  families: [
    {
      family: "contrary",
      anchor: "contrary-to.md#contrary-to-stance",
      seat: "body",
      order: "text",
      traits: { reach: "operand", order: "none", layer: "remark", owner: "view" },
      remark: { anchor: "contrary-to.md#contrary-to-stance", quote: "In a question, `uom` and its stance stay yours and outside what is asked" },
      // `uom` and the stance or intention word right after it are one frame (the operand), so a stance or intention
      // elsewhere in the clause is a frame of its own and commutes with it (scope-profiles.ts, rule `operand`).
      operand: {
        families: ["stance", "intention"],
        cite: {
          anchor: "contrary-to.md#contrary-to-stance",
          quote: "A stance anywhere else in the clause, MAY or a plan alike, still applies to the claim on its own, so neither it nor the `uom` pair covers the other, whichever comes first",
        },
      },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["ability", "phase", "residue", "occasion"] }],
      forms: [{ key: "hookJob:zone", reach: "clause", anchor: "contrary-to.md#contrary-to-stance", note: "`uom` + the stance it holds as the opposing zone; that stance is the frame's `content`, not a frame on the claim. A holder word there (`contrary-to.md#contrary-to-holder`) gives the holder frame with its `party`, and its host stance, with that stance's own gloss, in the holder's `inner`: no word-shape order is kept inside the zone, so the host nests (rule 2)" }],
      boundaryColumn: "outerFrames",
      // The frame's word is the hook `uom`, not a `/th/` word, so a short reply keeps it (read-reply.ts `carries`; read
      // from the code, not probed).
      inShortReply: "carried",
      // MAY elsewhere in the clause still applies to the claim: `holds(may(E))` beside `against(E, plan(..))` (`zoneOk`,
      // translate.ts, one of MAY, a hinge, a universal or a restrictor). The scope stage's commute with the whole `stance`
      // family is the row's `operand`. Solver row 63 also stands beside your own channel, your own intention, an
      // attitude, your own motive word and MIRATIVE, each read as it is without the pair. With an act word: a question
      // asks only about the claim (the translator leaves the asked reading's pair in the notes, `framedReading`), and a
      // command, which claims nothing, is the host's (`PASS_THROUGH`, host.ts), as every command is; the solver has no
      // row for a question or command turn itself.
      composesWith: ["stance.may", "force", "stance.channel", "intention", "attitude", "sake", "mirative"],
    },
    {
      family: "mirative",
      anchor: "mirative.md#mirative",
      seat: "body",
      order: "text",
      traits: { reach: "clause", order: "text", layer: "remark", owner: "view", doubling: "free" },
      remark: { anchor: "mirative.md#mirative", quote: "In a question, the surprise is still yours." },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["say", "intention", "ability", "phase", "residue", "occasion"] }],
      forms: [{ key: "overlay:mirative:th", reach: "clause", anchor: "mirative.md#mirative" }],
      boundaryColumn: "outerFrames",
      // A `/th/` word drops from a short reply (read-reply.ts `carries`).
      inShortReply: "dropped",
      // No wrap: solver row 71 writes the surprise to the notes, so the claim, your channel beside it, an attitude or a
      // motive word are read as they are without it, and a question with it asks only about the claim.
      composesWith: ["force", "stance.channel", "attitude", "sake"],
    },
  ],
  // The scope stage derives the order of two remarks from the families' `remark` (escape each other, or escape the act
  // word), which does not name a pair for coverage; the families' `composesWith` names the pairs the solver reads, and
  // this row the one pair that is neither family's.
  pairExceptions: [
    {
      // Anchored on both pages, though neither family is this file's: in `zazozon theguyom vowurol thudathum blalazun.`
      // the attitude is data beside the claim and its motive term, in `Translation.notes` as row 54 writes it, and the
      // motive word is row 58's. It moves to the attitude or sake rows when a batch writes them.
      over: "attitude",
      under: "sake",
      rules: "data",
      cite: [{ anchor: "contrary-to.md#contrary-to-stance" }, { anchor: "mirative.md#mirative" }],
    },
  ],
  prose: {
    judged: ["contrary-to.md", "mirative.md"],
    noise: [
      {
        anchor: "contrary-to.md#contrary-to-stance",
        quote: "The question asks only whether the event happens, not anything about your plan.",
        why: "restates the `contrary` family's `remark`; a reading claim",
      },
      {
        anchor: "contrary-to.md#contrary-to-stance",
        quote: "*Although Alazun said no* goes against an event, so it is `thezem blarl` plus that sentence.",
        why: "advice on what to write",
      },
      { anchor: "contrary-to.md#contrary-to-say", quote: "Here `hwubum` is the recipient's no:", why: "a reading of an example" },
      {
        anchor: "contrary-to.md#contrary-to-say",
        quote: "A yes that was taken back is a no, so use the refusal",
        why: "advice on what to write; the form rule is `zoneKind`'s",
      },
      {
        anchor: "contrary-to.md#contrary-to-holder",
        quote: "[MAY](/knowing#may) right before `thezem` hedges only the expectation in the same way.",
        why: "a reading claim about the hinge `thezem`, whose rows are not this file's",
      },
      {
        anchor: "contrary-to.md#contrary-to-holder",
        quote: "Azozon still walks and the rain is still a fact; only *the rain would stop them* is a guess.",
        why: "a reading of an example",
      },
      {
        anchor: "contrary-to.md#intermediate-fix-it",
        quote: "A yes only lifts a restriction, so permission (`hwuvam`) sets nothing to go against.",
        why: "an exercise answer; the form rule is `zoneKind`'s",
      },
      {
        anchor: "mirative.md#mirative",
        quote: "Here `thugem` says you see the walk, and `themel` says you never expected it:",
        why: "a reading of an example",
      },
      {
        anchor: "mirative.md#mirative",
        quote: "so the question asks only about the claim.",
        why: "restates the `mirative` family's `remark`; a reading claim",
      },
      {
        anchor: "mirative.md#mirative",
        quote: "A channel you gave in an earlier sentence [carries forward](evidentiality.md#carry-forward): your later claims with no channel keep it.",
        why: "describes the channels' carry forward, which their family states",
      },
      {
        anchor: "mirative.md#intermediate-english-to-ageben",
        quote: "*Ahelan is walking, I see it, and I never expected that.*",
        why: "an exercise prompt",
      },
      {
        anchor: "mirative.md#intermediate-ageben-to-english",
        quote: "*The card left, I see it, and I never expected that.*",
        why: "an exercise answer",
      },
    ],
    pending: [],
  },
} satisfies GrammarFile;
