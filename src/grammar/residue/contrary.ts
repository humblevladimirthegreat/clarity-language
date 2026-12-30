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
    // channel takes `blarl`, which the reader gives the channel as its hosted clause. Every other hosted word reads as in
    // the unit list too (`readHook`'s zone case, read-units.ts): a say word's `bl-` party, a channel's source, offset or date.
    {
      id: "sentence.hookUnit.zone",
      shape: "placement",
      summary: "uom + a /th/ stance: the zone the event goes contrary to",
      slots: [{ kind: "hook", vowels: ["closeBack"], endings: ["abstract"], job: ["zone"] }],
      placement: {
        scope: "clause",
        positions: [
          { name: "hook", slot: { kind: "hook", vowels: ["closeBack"], endings: ["abstract"], job: ["zone"] }, min: 1, max: 1 },
          { name: "stance", slot: { roles: ["stance", "adverb"] }, min: 1, max: 1 },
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
            "`holds(against(T, Z)) :- on(Id).` beside the claim `holds(T)`, `Z` the zone's term: `plan(W)`, `want(W)` or `decision(W)` by the key (`ZONE_INTENTIONS`), `hope(W)` for `theguyom` (`zazozon vowurol uom theguyom.`: `against(owuro(z(azozo)),hope(sp(\"a\")))`), `channel(C, W)` for a channel, `say(..)` for a say word, its `Who` the say word's `bl-` party (`zazozon vowurol uom hwuvum blalazun.`: `against(owuro(z(azozo)),say(alazu,v,close,close,m))`); `W` the speaker, or the holder's term. A channel's grounds after `blarl` are the fact the expectation rested on: claimed as row 1, with `holds(grounds(G, Z)) :- on(Id).` on the zone's term (`zazozon vowurol uom theyom blarl zalazun vezuvel.`: `grounds(ezuve(z(alazu)),channel(clues,W))`), under row 31's checks. A channel's source, offset or date, and PLAN's date, are row 93's facts, as without `uom` (`zazozon vowurol uom thevum bl_#22,7.`: the date dates the event). A holder with no channel or intention after it, and a second stance inside, stay left. **Beside another word of yours** the pair is written the same way and the word is read as it is without the pair: your own channel, stated or carried, goes to the notes (row 30, `zazozon vowurol uom thagom thebam.`), as do an attitude (row 54, `zazozon theguyom vowurol uom thagom.`) and MIRATIVE (row 71, `zazozon vowurol uom thagom themem.`), and your own motive word adds row 58's term (`zazozon vowurol uom thagom thudathum blalazun.`). Beside your own intention (row 56, `zazozon vowurol uom thebam thagom.`) no act is claimed, so the mark needs the act, as it does beside MAY: `holds(plan(T))` and `holds(against(T, Z)) :- holds(T), on(Id).` A question with `uom` asks only about the claim (`yel zazozon vowurol uom thagom.`), since the pair stays the asker's, whatever follows `uom` (a say word, `yel zazozon vowurol uom hwuvul.`, hope or a holder too): for the asked reading (`TranslateOptions.asked`) the translator writes the pair to `Translation.notes` and no `against` term. A command with it (`yol vowurol uom thagom.`) claims nothing, as any command, so the solver writes nothing for it: the host passes the pair through (`PASS_THROUGH`, `host.ts`)",
        },
      },
      truth: [
        { says: "{A} {P} uom thagom.", truth: { all: [{ does: "P", who: "A" }, { fact: "againstPlan", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "contrary-to.md#contrary-to", quote: "The question asks only whether the event happens, not anything about your plan." } }, cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "The second claims the walk: Azozon walks anyway." } },
        { says: "{A} {P} uom thebam.", truth: { all: [{ does: "P", who: "A" }, { fact: "againstReport", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "contrary-to.md#contrary-to", quote: "In a question, `uom` and its stance stay yours and outside what is asked, as a [speaker attitude](/feelings#speaker-attitude) does." } }, cite: { anchor: "contrary-to.md#channel-zone", quote: "The pair names what the event goes against, and the channel then says nothing about how you know the claim." } },
        { says: "{A} {P} uom theyom blarl {A} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "A" }, { fact: "againstClues", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "contrary-to.md#contrary-to", quote: "In a question, `uom` and its stance stay yours and outside what is asked, as a [speaker attitude](/feelings#speaker-attitude) does." } }, cite: { anchor: "contrary-to.md#channel-zone", quote: "Put `blarl` right after the channel, and the next sentence is the fact your expectation rested on, as in an [evidence clause](/evidentiality#evidence-clause):" } },
      ],
      status: "allowed",
      cite: [
        { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "The stance keeps its endings, so after `uom`, `thagor` is still a sketch of a plan, `thagom` an itinerary and `thagol` an atlas." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "Only the stance right after `uom` is what the event goes against." },
        {
          anchor: "contrary-to.md#contrary-to-stance",
          quote: "A stance anywhere else in the clause, MAY or a plan alike, still applies to the claim on its own, so neither it nor the `uom` pair covers the other, whichever comes first, as with `thomam` here:",
        },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "Any other comment of yours on the whole claim works the same way beside the pair, such as a channel, a [speaker attitude](/feelings#speaker-attitude), or a sake word on the clause: it still says what it says about the claim, and the event still goes against the stance after `uom`." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "The word after `uom` has to say something the event can go against, such as a plan." },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "Hope is the one attitude that follows `uom`: *luckily* (`tholezem`) can't follow it.", exceptionTo: "contrary-to.md#contrary-to-stance" },
        { anchor: "contrary-to.md#contrary-to-stance", quote: "Hope says the outcome was still open when you hoped, so the walk is the outcome you hoped would not happen." },
        { anchor: "contrary-to.md#channel-zone", quote: "The pair names what the event goes against, and the channel then says nothing about how you know the claim." },
        { anchor: "contrary-to.md#channel-zone", quote: "MAY does not follow `uom`: it is not something the event could go against." },
        { anchor: "contrary-to.md#channel-zone", quote: "The three channels that take grounds, CLUES `theyom`, PATTERN `thubom` and DEDUCED `thanam`, keep them after `uom`." },
        { anchor: "contrary-to.md#channel-zone", quote: "Put `blarl` right after the channel, and the next sentence is the fact your expectation rested on, as in an [evidence clause](/evidentiality#evidence-clause):" },
        { anchor: "contrary-to.md#channel-zone", quote: "No other stance after `uom` takes `blarl`." },
        { anchor: "contrary-to.md#contrary-to-say", quote: "Put `uom` right before the say word for that rule or refusal." },
        {
          anchor: "contrary-to.md#contrary-to-say",
          quote: "A yes only lifts a restriction, so no say word with answer `a` follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`).",
        },
        { anchor: "contrary-to.md#channel-zone", quote: "A channel after `uom` keeps its [source](/evidentiality#source) too, as it does without `uom`: a `bl-` noun right after the channel says who or what led you to expect otherwise." },
        { anchor: "dated-channel.md#counting-from-now", quote: "After `uom` and a channel or PLAN ([contrary to a channel](/contrary-to#channel-zone)), an offset or a date still dates the event, and the channel's own sign rule still holds:" },
      ],
      agentText: [
        { anchor: "contrary-to.md#contrary-to-stance", says: "hook `uom` *contrary to* right before a `/th/` stance word or an intention adverb → `uom` + that word = one unit, about just that word: it says what the event goes against and no longer applies to the claim: `zazozon vowurol thagom.` = I plan for Azozon to walk (no claim that the walk happens); `zazozon vowurol uom thagom.` = Azozon walks, contrary to my plan.", name: "hook-contrary-to" },
        { anchor: "contrary-to.md#contrary-to-stance", says: "The stance keeps its endings (`thagor` / `thagom` / `thagol`); a plan after `uom` is your own.", name: "stance-keeps-its" },
        { anchor: "contrary-to.md#contrary-to-stance", says: "On a command, request or prohibition = a reluctant or defiant order: `yol vowurol uom thagom.` In a question, `uom` + its stance stay yours and outside what is asked: `yel zazozon vowurol uom thagom.` Only the stance right after `uom` is what the event goes against; a stance or plan anywhere else in the clause still applies to the claim on its own, and neither it nor the `uom` pair covers the other: `zazozon vowurol uom thagom thomam.` = may be walking, contrary to my plan.", name: "on-command-request" },
        { anchor: "contrary-to.md#contrary-to-stance", says: "Before a fence (`uom thagom zual godozel vowurol.`) the pair still goes with each member.", name: "before-fence-pair" },
        { anchor: "contrary-to.md#contrary-to-stance", says: "The word after `uom` must say something the event can go against: a plan, a say word, a channel, or hope, the one speaker attitude there: `zazozon vowurol uom theguyom.` = Azozon walks, against my hopes (the outcome was still open); no other attitude (`tholezem`) follows `uom`.", name: "word-after-must" },
        { anchor: "contrary-to.md#contrary-to-stance", says: "Not a sake word → an unmet sake word on the clause: `zazozon vowurol thudathum blalazun.` ≠ *despite the rain* = `uom` or `thezem` + a noun in `/b/` (`zazozon vowurol uom blerulal.`); ≠ *although* + sentence = `thezem blarl` + that sentence (goes against an event; a stance word alone cannot fill the sentence after `blarl`).", name: "not-sake-word" },
        { anchor: "contrary-to.md#contrary-to-say", says: "`uom` right before a say word for a rule or a refusal → that word names what the event goes against and no longer applies to the claim: `zazozon vowurol hwuvul.` = the rules forbid Azozon to walk; `zazozon vowurol uom hwuvul.` = Azozon walks against the rules; `zazozon vezuyol balazun uom hwubum.` = Azozon tells Alazun, against Alazun's will (Alazun said no).", name: "right-before-say" },
        { anchor: "contrary-to.md#contrary-to-say", says: "No say word with answer `a`{data-form=form.vowelSeries.open} after `uom`, since a yes only lifts a restriction: not permission `hwuvam`, not consent `hwudam`, `hwuzal`.", name: "no-say-word" },
        { anchor: "contrary-to.md#contrary-to-say", says: "Answer `e`{data-form=form.vowelSeries.front} (their call) sets nothing to go against either.", name: "answer-their-call" },
        { anchor: "contrary-to.md#channel-zone", says: "a channel after `uom` → the pair names what the event goes against (what that source led you to expect), and the channel then says nothing about how you know the claim: `zazozon vowurol thebam.` = Azozon walks, so they say; `zazozon vowurol uom thebam.` = Azozon walks, contrary to what I was told; `zazozon vowurol uom thabem.` = against my gut.", name: "channel-after-pair" },
        { anchor: "contrary-to.md#channel-zone", says: "After `uom`: LIVE `thugem` = contrary to appearances; MEMORY `thevum` = contrary to what I remember; PATTERN `thubom` = contrary to habit, unusually (`zazozon vowurol uom thubom.`); CLUES `theyom` = contrary to my calculations; DEDUCED `thanam` = contrary to what follows, against what I deduced; REPORTED `thebam` = contrary to what I was told, contrary to legend; INTUITION `thabem` = against my gut.", name: "after-live-contrary" },
        { anchor: "contrary-to.md#channel-zone", says: "A channel that takes grounds keeps them after `uom`: `blarl` right after CLUES `theyom`, PATTERN `thubom` or DEDUCED `thanam` + the next sentence = the fact the expectation rested on (`zazozon vowurol uom theyom blarl zalazun vezuvel.` = Azozon walks, contrary to what I worked out from the fact that Alazun sleeps); no other stance after `uom` takes `blarl`.", name: "channel-that-takes" },
        { anchor: "contrary-to.md#channel-zone", says: "A channel after `uom` keeps its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} source as it does without `uom`: `zazozon vowurol uom thebam blalazun.` = Azozon walks, contrary to what Alazun told me.", name: "channel-after-keeps" },
        { anchor: "contrary-to.md#channel-zone", says: "MAY does not follow `uom`: not something the event could go against.", name: "may-does-not" },
        { anchor: "dated-channel.md#counting-from-now", says: "After `uom` and a channel or PLAN, an offset or a date still dates the event, under the channel's own sign rule (`zazozon vowurol uom thevum blazurom grubal.` = Azozon walked yesterday, contrary to what I remember)." },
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
        // The plan's third ending, the other channels after `uom`, and a refusal after it.
        "zazozon vowurol uom thagol.",
        "zazozon vowurol uom thugem.",
        "zazozon vowurol uom thevum.",
        "zazozon vowurol uom theyom.",
        "zazozon vowurol uom thanam.",
        { text: "zazozon vezuyol balazun uom hwubum.", teach: true },
        // The stance's hosted words (contrary-to.md#channel-zone, dated-channel.md#counting-from-now): a say word's party, a
        // channel's source, offset or date, PLAN's date.
        "zazozon vowurol uom hwuvum blalazun.",
        { text: "zazozon vowurol uom thebam blalazun.", teach: true },
        "zazozon vowurol uom thebam blawan.",
        { text: "zazozon vowurol uom thevum blazurom grubal.", teach: true },
        "zazozon vowurol uom thevum bl_#22,7.",
        "zazozon vowurol uom thagom bl_#22,7.",
      ],
      reject: [
        { text: "zazozon vowurol uom thomam.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom hwuvem.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom thudathum blalazun.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom tholezem.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom themem.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom hwuvam.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom hwudam.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom hwuzal.", rejection: "zoneKind" },
        { text: "zazozon vowurol uom thebam blarl zalazun vezuvel.", rejection: "groundsChannel" },
        { text: "zazozon vowurol uom thagom blarl zalazun vezuvel.", rejection: "standInHost" },
        { text: "zazozon vowurol uom hwuvul blarl zalazun vezuvel.", rejection: "standInHost" },
        { text: "zazozon vowurol uom theyom blurl zalazun vezuvel.", rejection: "standInHost" },
        { text: "zazozon vowurol uom thevum blazurom grabal.", rejection: "channelOffsetSign" },
        { text: "zazozon vowurol uom thagom blazurom grubal.", rejection: "channelOffsetSign" },
      ],
      differ: [
        ["zazozon vowurol thagom.", "zazozon vowurol uom thagom."],
        ["zazozon vowurol uom thagor.", "zazozon vowurol uom thagom."],
        ["zazozon vowurol thebam.", "zazozon vowurol uom thebam."],
      ],
      choose: [
        { anchor: "contrary-to.md#contrary-to-say", picks: [{ form: "the refusal: `zazozon vezuyol bahelan uom hwubum.`", when: "a yes taken back, which is a no" }, { form: "the promise in its own sentence after `thezem blarl` *although*: `zuwen vezuvel thezem blarl zuwen vowurol hwuzal.` = I sleep, although I promised to walk", when: "a broken promise" }] },
        { anchor: "contrary-to.md#channel-zone", picks: [{ form: "`uom thagom`", when: "*off schedule*, which goes against a plan" }] },
      ],
    },
    // A holder word in the zone followed by WANT, PLAN or DECISION (`HZoneHeld`, mark-context.ts): the plan the event goes
    // against is the holder's. The solver writes `against(E, plan(H))`; a holder on the zone's own channel is the zone row.
    {
      id: "sentence.hUnitRule.Held",
      idKey: "hookJob:zone",
      shape: "placement",
      summary: "WANT, PLAN, or DECISION after a holder zone of uom: the holder's intention the event goes against",
      slots: [{ roles: ["stance"] }],
      placement: {
        scope: "clause",
        positions: [
          { name: "hook", slot: { kind: "hook", vowels: ["closeBack"], endings: ["abstract"], job: ["zone"] }, min: 1, max: 1 },
          { name: "holder", slot: { roles: ["stance"], set: "parser.HOLDER_HOST_KINDS", seam: "x" }, min: 1, max: 1 },
          { name: "intention", slot: { roles: ["stance"] }, min: 1, max: 1 },
        ],
      },
      status: "allowed",
      cite: [
        { anchor: "contrary-to.md#contrary-to-holder", quote: "For someone else's plan, after `uom`, write the holder word, then the plan:" },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "With MAY there, the plan is your guess: `uom thomamalazun thagom` is *against a plan Alazun may have*." },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "A holder word alone after `uom` names whose view the event goes against." },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "A plan or a channel after `uom` is yours, unless a [holder](holder.md#naming-a-holder) word names someone else's." },
        { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." },
      ],
      agentText: [
        { anchor: "contrary-to.md#contrary-to-holder", says: "a plan or a channel after `uom` is yours unless a holder word names someone else's.", name: "plan-or-channel" },
        { anchor: "contrary-to.md#contrary-to-holder", says: "Someone else's plan = `uom` + holder word + plan: `zazozon vowurol uom theyomalazun thagom.` = Azozon walks, against Alazun's plan, as far as I can tell (vs `zazozon vowurol uom thagom.`, my plan); MAY as its seam word = a plan you guess at: `uom thomamalazun thagom`.", name: "someone-else-s" },
        { anchor: "contrary-to.md#contrary-to-holder", says: "A holder word alone after `uom` = whose view the event goes against: `zazozon vowurol uom thebamalazun.` = contrary to what I hear Alazun thinks.", name: "holder-on-channel" },
        { anchor: "contrary-to.md#contrary-to-holder", says: "The holder owns only that expectation and the event is still your claim.", name: "holder-owns-only" },
        { anchor: "contrary-to.md#contrary-to-holder", says: "*Despite* the rain, against someone else's expectation → the rain as its own sentence, then `uom` + holder: `verulal. zazozon vowurol uom theyomalazun.` ≠ a holder right before `thezem`, which covers the whole clause as anywhere (holder.md#what-the-holder-covers): `zazozon vowurol theyomalazun thezem blerulal.` = I gather Alazun thinks Azozon walks despite the rain.", name: "despite-rain-against" },
      ],
      accept: [{ text: "zazozon vowurol uom theyomalazun thagom.", teach: true }, { text: "zazozon vowurol uom thebamalazun.", teach: true }, { text: "verulal. zazozon vowurol uom theyomalazun.", teach: true }, "zazozon vowurol uom thomamalazun thagom.", "zazozon vowurol uom thomamalazun."],
      reject: [],
      differ: [
        ["zazozon vowurol uom theyomalazun thagom.", "zazozon vowurol uom thagom."],
        ["zazozon vowurol uom thebamalazun.", "zazozon vowurol uom thebam."],
      ],
    },
    // MIRATIVE, one row per ending (`overlay.mirative.stance`, …). The reader gives it a frame, which solver row 71 writes to the
    // notes as row 54 does an attitude: the surprise is a remark of yours on the claim, and the claim is still yours.
    {
      id: "overlay.mirative.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.mirative" }],
      hosted: [],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:mirative", family: "mirative", classKey: "overlay:mirative:stance", reach: "clause" },
      solve: {
        takes: ["overlay:mirative:stance", "carry:channel"],
        rules: [],
        noRule: true,
        table: {
          row: 71,
          title: "MIRATIVE: the news surprised you, and the claim is still yours",
          keys: "`overlay:mirative:stance` (frame:mirative)",
          anchors: "`mirative.md#mirative`",
          program:
            "The row the claim takes without the word, with MIRATIVE in `Translation.notes`: row 1 alone (`zalazun themem vudurul.`), row 30 beside your own channel, stated or carried (`zalazun thugem themel vowurol.`), row 54 beside an attitude (`zazozon theguyom themem vowurol.`), row 58 beside your own motive word (`zazozon themem vowurol thudathum blalazun.`), row 63 beside `uom` and its stance (`zazozon vowurol uom thagom themem.`). A question with it asks only about the claim (`yel themem vowurol zazozon.`), since the surprise stays the asker's. With a holder, stated or carried, the surprise is the holder's, which has no row; beside any other frame it stays left",
        },
      },
      truth: [
        { says: "{A} {P} themem.", truth: { all: [{ does: "P", who: "A" }, { fact: "unexpected", claim: { does: "P", who: "A" } }] }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "mirative.md#mirative", quote: "It's one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim." } }, cite: { anchor: "mirative.md#mirative", quote: "Add it to the plain `zalazun vudurul.`, *Alazun left*, and you also say the leaving was news you didn't expect." } },
      ],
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
      agentText: [
        { anchor: "mirative.md#mirative", says: "MIRATIVE = `/th/` stance word `themem` on the clause: the news ran against what you expected (*it turns out*, *to my surprise*): `zalazun themem vudurul.` vs plain `zalazun vudurul.` Ending = how firm the overturned expectation was, on the settled-to-passing scale: `themel` firm, locked in (`zalazun themel vudurul.` = I never expected that); `themem` ordinary, the middle and the one to use when unsure; `themer` a loose guess (`zalazun themer vudurul.` = as it happens).", name: "mirative-stance-word" },
        { anchor: "mirative.md#mirative", says: "Not a channel: says nothing about how you know, so add a channel beside it (`zalazun thugem themel vowurol.`).", name: "not-channel-says" },
        { anchor: "mirative.md#mirative", says: "In a question the surprise stays the speaker's and the question asks only about the claim (`yel themem vowurol zazozon.`); to ask whether the listener is surprised → the surprise as the verb (`yel zawan vemem darl zazozon vowurol.`).", name: "in-question-surprise" },
        { anchor: "mirative.md#mirative", says: "Does not end a carried channel: the news is still what you heard, and the surprise is yours (`zalazun thebam vudurul. zazozon themem vowurol.` = Alazun left, so they say; and Azozon walked, it turns out).", name: "does-not-end" },
        { anchor: "mirative.md#mirative", says: "Says unexpected, never good or bad: add a feeling word; MIRATIVE after `goyom` = the stimulus was unexpected (`zewal wawethamar goyom themem.`).", name: "says-unexpected-never" },
        { anchor: "mirative.md#mirative", says: "With a holder the surprise is the holder's (`zalazun themem theyomazozon vudurul.`). ≠ *even* (`wemem` before the hook `al`: the one unexpected member of a set, `zalazun wemem al zazozon vowurol.`); *surprisingly* on one adjective → `wemem` on `/w/` right before it (`zazozon wemem gadamul vowurol.`), a degree word (tired to an unexpected degree), not MIRATIVE on the adjective; *tired, which I didn't expect* → `themem` on the clause.", name: "with-holder-surprise" },
        { anchor: "mirative.md#mirative", says: "Never a comparison bar; never after `uom`; never on a command, request or prohibition.", name: "never-comparison-bar" },
        { anchor: "mirative.md#mirative", says: "Against expectation, one table of three: MIRATIVE `themem` (you are surprised by the news: `zazozon themem vowurol.`), `uom` + stance (the event goes against that plan, source or rule, surprised or not: `zazozon vowurol uom thabem.`), `thezem` (against the expectation that what the hinge names would stop it: `zazozon vowurol thezem blerulal.`).", name: "near-miss" },
        { anchor: "mirative.md#mirative", template: "hosted", name: "hosted" },
      ],
      accept: [
        "zalazun th{member} vudurul.",
        "zalazun thugem th{member} vowurol.",
        "yel th{member} vowurol zazozon.",
        "zazozon theguyom th{member} vowurol.",
        "zazozon th{member} vowurol thudathum blalazun.",
        { text: "zalazun themem vudurul.", teach: true },
        // a channel carried through it, a holder over it, and MIRATIVE after `goyom`
        { text: "zalazun thebam vudurul. zazozon themem vowurol.", teach: true },
        "zalazun th{member} theyomazozon vudurul.",
        { text: "zewal wawethamar goyom themem.", teach: true },
      ],
      // not a bar: `isBarStance` (classify.ts), enforced in enforce-structure.ts
      reject: [{ text: "zazozon th{member} zol bral vavurol.", rejection: "barKind" }],
      // each ending against every other, and against the plain claim
      differ: [
        ["zalazun th{member} vudurul.", "zalazun th{other} vudurul."],
        ["zalazun th{member} vudurul.", "zalazun vudurul."],
      ],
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
      cite: [{ anchor: "mirative.md#mirative", quote: "And leave it off a [command, request, or prohibition](/speech-moves#speech-act-beginner): an order is not news, so it cannot run against what you expected." }],
      agentText: [
        { anchor: "mirative.md#mirative", saidBy: "overlay.mirative.stance#never-comparison-bar" },
      ],
      accept: [{ text: "yel themem vowurol zazozon.", teach: true }, { text: "zalazun themem vudurul.", teach: true }],
      reject: ["yol themem vowurol.", "yum themem vowurol."],
    },
  ],
  families: [
    {
      family: "contrary",
      anchor: "contrary-to.md#contrary-to-stance",
      traits: { reach: "operand", order: "none", layer: "remark", owner: "view" },
      layerCite: { anchor: "contrary-to.md#contrary-to-stance", quote: "In a question, `uom` and its stance stay yours and outside what is asked, as a [speaker attitude](/feelings#speaker-attitude) does." },
      // `uom` and the stance or intention word right after it are one frame (the operand), so a stance or intention
      // elsewhere in the clause is a frame of its own and commutes with it (scope-profiles.ts, rule `operand`).
      operand: {
        families: ["stance", "intention"],
        cite: {
          anchor: "contrary-to.md#contrary-to-stance",
          quote: "A stance anywhere else in the clause, MAY or a plan alike, still applies to the claim on its own, so neither it nor the `uom` pair covers the other, whichever comes first, as with `thomam` here:",
        },
      },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["ability", "phase", "residue", "occasion"] }],
      forms: [{ key: "hookJob:zone", reach: "clause", anchor: "contrary-to.md#contrary-to-stance", note: "`uom` + the stance it holds as the opposing zone; that stance is the frame's `content`, not a frame on the claim. A holder word there (`contrary-to.md#contrary-to-holder`) gives the holder frame with its `party`, and its host stance, with that stance's own gloss, in the holder's `inner`: no word-shape order is kept inside the zone, so the host nests (rule 2)" }],
      boundaryColumn: "outerFrames",
      // Its layer gives the other value; its word is no `/th/` word, so it carries (read-reply.ts `carries`).
      shortReply: { value: "carried", cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "Everything else carries over: the verb, the nouns, the `/h/` words, and a denial with `vul`." } },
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
      traits: { reach: "clause", order: "text", layer: "remark", owner: "view", doubling: "free" },
      layerCite: { anchor: "mirative.md#mirative", quote: "In a question, the surprise is still yours." },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["say", "intention", "ability", "phase", "residue", "occasion"] }],
      forms: [{ key: "overlay:mirative:stance", reach: "clause", anchor: "mirative.md#mirative" }],
      boundaryColumn: "outerFrames",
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
        quote: "A yes that was taken back is a no, so use the refusal: `zazozon vezuyol bahelan uom hwubum.` To say you broke a promise, give the promise its own sentence after `thezem blarl` *although*:",
        why: "advice on what to write; the form rule is `zoneKind`'s",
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
        quote: "It's one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim.",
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
  claimedPages: ["contrary-to.md"],
  claims: [
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "A [plan](/intention#plan) after `uom` is your own, like any stance." }, works: "zazozon vowurol uom ….", fill: [{ group: "plan" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "A [plan](/intention#plan) after `uom` is your own, like any stance." }, works: "zazozon … vowurol.", fill: [{ group: "stance" }], leftOut: ["asOfIntroduceBound", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "stackedJoinResume", "missingLandmark"] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "A [plan](/intention#plan) after `uom` is your own, like any stance." }, untestable: "Whose a stance is, after `uom` or on its own: no question of the solver asks it." },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Any other comment of yours on the whole claim works the same way beside the pair, such as a channel, a [speaker attitude](/feelings#speaker-attitude), or a sake word on the clause: it still says what it says about the claim, and the event still goes against the stance after `uom`." }, given: "zazozon … vowurol uom thagom.", follows: "zazozon … vowurol.", fill: [{ group: "channel" }, { group: "feelingRoot", as: "stance" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Any other comment of yours on the whole claim works the same way beside the pair, such as a channel, a [speaker attitude](/feelings#speaker-attitude), or a sake word on the clause: it still says what it says about the claim, and the event still goes against the stance after `uom`." }, given: "zazozon … vowurol uom thagom.", follows: "zazozon vowurol uom thagom.", fill: [{ group: "channel" }, { group: "feelingRoot", as: "stance" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Any other comment of yours on the whole claim works the same way beside the pair, such as a channel, a [speaker attitude](/feelings#speaker-attitude), or a sake word on the clause: it still says what it says about the claim, and the event still goes against the stance after `uom`." }, works: "zazozon … vowurol uom thagom.", fill: [{ group: "sakeWord", as: "stance" }, { group: "openFeeling" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Any other comment of yours on the whole claim works the same way beside the pair, such as a channel, a [speaker attitude](/feelings#speaker-attitude), or a sake word on the clause: it still says what it says about the claim, and the event still goes against the stance after `uom`." }, given: "zazozon thuwatham vowurol uom ….", follows: "zazozon thuwatham vowurol.", fill: [{ group: "plan" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Any other comment of yours on the whole claim works the same way beside the pair, such as a channel, a [speaker attitude](/feelings#speaker-attitude), or a sake word on the clause: it still says what it says about the claim, and the event still goes against the stance after `uom`." }, given: "zazozon thuwatham vowurol uom ….", follows: "zazozon vowurol uom ….", fill: [{ group: "plan" }] },
    { cite: { anchor: "contrary-to.md#channel-zone", quote: "Put the channel after the hook `uom` (*contrary to*), the same way as a plan ([contrary to a stance](#contrary-to-stance)) or a ban ([say words after `uom`](#contrary-to-say))." }, works: "zazozon vowurol uom ….", fill: [{ group: "channel" }, { group: "plan" }, { group: "sayWord", only: [{ said: "a ban", answer: ["close"] }] }] },
    { cite: { anchor: "contrary-to.md#channel-zone", quote: "Put the channel after the hook `uom` (*contrary to*), the same way as a plan ([contrary to a stance](#contrary-to-stance)) or a ban ([say words after `uom`](#contrary-to-say))." }, given: "zazozon vowurol uom ….", follows: "zazozon vowurol.", fill: [{ group: "channel" }, { group: "plan" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, given: "zazozon vowurol uom ….", follows: "zazozon vowurol.", fill: [{ group: "want" }, { group: "decision" }, { group: "openFeeling", only: [{ said: "that word", root: "eguyo" }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, given: "zazozon vowurol uom ….", notFollows: "zazozon … vowurol.", answer: "unknown", yesFrom: "zazozon … vowurol.", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, given: "zazozon … vowurol.", notFollows: "zazozon vowurol.", answer: "unknown", yesFrom: "zazozon vowurol uom ….", fill: [{ group: "plan" }, { group: "openFeeling", only: [{ said: "that word", root: "eguyo" }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, given: "… vowurol hwuvul.", notFollows: "… vowurol.", answer: "unknown", yesFrom: "… vowurol uom hwuvul.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, given: "… vowurol uom hwuvul.", follows: "… vowurol.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, works: "zazozon uom … vowurol.", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }, { group: "channel" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, works: "zazozon uom … vowurol.", fill: [{ group: "sayWord" }], leftOut: ["zoneKind"] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, refused: "zazozon vowurol uom zalazun ….", by: "hookSameRole", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }, { group: "channel" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, untestable: "That a channel after `uom` no longer says how you know the claim: a question reads the claim without its channel either way." },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "`uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim." }, untestable: "Which plan, view or rule the event goes against: a question with `uom` asks only whether the event happens, as this section says, so the solver answers it alike whatever stands after `uom`." },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Only the stance right after `uom` is what the event goes against." }, given: "zazozon … vowurol uom thebam.", follows: "zazozon … vowurol.", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Only the stance right after `uom` is what the event goes against." }, given: "zazozon … vowurol uom thebam.", notFollows: "zazozon vowurol.", answer: "unknown", yesFrom: "zazozon vowurol uom ….", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Only the stance right after `uom` is what the event goes against." }, given: "zazozon vowurol uom thebam ….", notFollows: "zazozon vowurol.", answer: "unknown", yesFrom: "zazozon vowurol uom ….", fill: [{ group: "plan" }, { group: "decision" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Only the stance right after `uom` is what the event goes against." }, works: "zazozon … vowurol uom thagom.", fill: [{ group: "stance" }], leftOut: ["asOfIntroduceBound", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "stackedJoinResume", "missingLandmark"] },
    { cite: { anchor: "contrary-to.md#contrary-to-stance", quote: "Only the stance right after `uom` is what the event goes against." }, works: "zazozon vowurol uom thagom ….", fill: [{ group: "stance" }], leftOut: ["asOfIntroduceBound", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "stackedJoinResume", "missingLandmark"] },
    { cite: { anchor: "contrary-to.md#contrary-to-say", quote: "A yes only lifts a restriction, so no say word with answer `a`{data-form=form.vowelSeries.open} follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`)." }, refused: "zazozon vowurol uom ….", by: "zoneKind", fill: [{ group: "sayWord", only: [{ said: "with answer `a`", answer: ["open"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-say", quote: "A yes only lifts a restriction, so no say word with answer `a`{data-form=form.vowelSeries.open} follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`)." }, refused: "zazozon uom … vowurol.", by: "zoneKind", fill: [{ group: "sayWord", only: [{ said: "with answer `a`", answer: ["open"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-say", quote: "A yes only lifts a restriction, so no say word with answer `a`{data-form=form.vowelSeries.open} follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`)." }, refused: "zazozon vowurol uom … blalazun.", by: "zoneKind", fill: [{ group: "sayWord", only: [{ said: "with answer `a`", answer: ["open"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-say", quote: "A yes only lifts a restriction, so no say word with answer `a`{data-form=form.vowelSeries.open} follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`)." }, works: "zazozon vowurol ….", fill: [{ group: "sayWord", only: [{ said: "with answer `a`", answer: ["open"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-say", quote: "A yes only lifts a restriction, so no say word with answer `a`{data-form=form.vowelSeries.open} follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`)." }, works: "zazozon vowurol uom ….", fill: [{ group: "sayWord", only: [{ said: "A yes only", answer: ["close", "back"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-say", quote: "A yes only lifts a restriction, so no say word with answer `a`{data-form=form.vowelSeries.open} follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`)." }, untestable: "Why a yes is nothing an event goes against: no question of the solver asks what a yes lifts." },
    { cite: { anchor: "contrary-to.md#channel-zone", quote: "No other stance after `uom` takes `blarl`." }, works: "zazozon vowurol uom … blarl zalazun vezuvel.", fill: [{ group: "channel", only: [{ said: "No other", set: "overlay.evidential", roots: ["clues", "cluesStrong", "cluesWeak", "pattern", "patternStrong", "patternWeak", "deduced", "deducedStrong", "deducedWeak"] }] }] },
    { cite: { anchor: "contrary-to.md#channel-zone", quote: "No other stance after `uom` takes `blarl`." }, refused: "zazozon vowurol uom … blarl zalazun vezuvel.", by: "groundsChannel", fill: [{ group: "channel", only: [{ said: "No other", set: "overlay.evidential", roots: ["live", "liveStrong", "liveWeak", "memory", "memoryStrong", "memoryWeak", "reported", "reportedStrong", "reportedWeak", "intuition", "intuitionStrong", "intuitionWeak"] }] }] },
    { cite: { anchor: "contrary-to.md#channel-zone", quote: "No other stance after `uom` takes `blarl`." }, refused: "zazozon vowurol uom … blarl zalazun vezuvel.", by: "standInHost", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }, { group: "openFeeling", only: [{ said: "No other", root: "eguyo" }] }, { group: "sayWord", only: [{ said: "No other", answer: ["close", "back"] }] }, { group: "heldChannel", only: [{ said: "No other", leftRoots: ["uge", "evu", "eba", "abe"] }] }] },
    { cite: { anchor: "contrary-to.md#channel-zone", quote: "No other stance after `uom` takes `blarl`." }, refused: "zazozon vowurol uom … blarl zalazun vezuvel.", by: "zoneKind", fill: [{ group: "stance", only: [{ said: "No other", overlayKind: ["clause_hinge", "notional", "residue", "former_climate", "mirative", "attempt", "stimulus", "identity", "phasal", "cause", "may"] }] }, { group: "sakeWord", as: "stance" }, { group: "feelingWord", as: "stance" }, { group: "feelingRoot", as: "stance" }, { group: "number", as: "stance" }, { group: "sayWord", only: [{ said: "No other", answer: ["open", "front"] }] }] },
    { cite: { anchor: "contrary-to.md#channel-zone", quote: "No other stance after `uom` takes `blarl`." }, refused: "zazozon vowurol uom theyomalazun … blarl zalazun vezuvel.", by: "blNoHost", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "With MAY there, the plan is your guess: `uom thomamalazun thagom` is *against a plan Alazun may have*." }, works: "zazozon vowurol uom … thagom.", fill: [{ group: "holderWord", only: [{ said: "With MAY there", holderKind: ["may"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "With MAY there, the plan is your guess: `uom thomamalazun thagom` is *against a plan Alazun may have*." }, works: "… vowurol uom thomamalazun thagom.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "A holder word alone after `uom` names whose view the event goes against." }, works: "zazozon vowurol uom ….", fill: [{ group: "holderWord" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." }, given: "… vowurol uom theyomalazun thagom.", follows: "… vowurol.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." }, works: "zazozon vowurol uom … thagom.", fill: [{ group: "heldChannel" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." }, given: "… vowurol uom thebamalazun.", follows: "… vowurol.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." }, works: "zazozon vowurol uom ….", fill: [{ group: "heldChannel" }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." }, given: "… vowurol uom thebamalazun.", notFollows: "… thebamalazun vowurol.", answer: "unknown", yesFrom: "… thebamalazun vowurol.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." }, given: "… vowurol uom theyomalazun thagom.", notFollows: "… theyomalazun vowurol.", answer: "unknown", yesFrom: "… theyomalazun vowurol.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim." }, untestable: "That the holder owns the expectation: a question asks only whether the event happens, and leaves out whose plan or view stands after `uom`." },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." }, given: "zazozon vowurol … thezem blarl verulal.", follows: "zazozon vowurol.", fill: [{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." }, given: "zazozon vowurol … thezem blarl verulal.", follows: "verulal.", fill: [{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." }, given: "zazozon vowurol … thezem blarl verulal.", notFollows: "zazozon vowurol thezem blarl verulal.", answer: "unknown", yesFrom: "zazozon vowurol thezem blarl verulal.", fill: [{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." }, given: "zazozon vowurol … thezem blerulal.", follows: "zazozon vowurol.", fill: [{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." }, given: "… zazozon vowurol thezem blarl verulal.", notFollows: "zazozon vowurol.", answer: "unknown", yesFrom: "zazozon vowurol thezem blarl verulal.", fill: [{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }] },
    { cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." }, given: "… zazozon vowurol thezem blarl verulal.", notFollows: "verulal.", answer: "unknown", yesFrom: "zazozon vowurol thezem blarl verulal.", fill: [{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }] },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "contrary-to.md#contrary-to-stance", order: ["sentence.hookUnit.zone#hook-contrary-to", "sentence.hookUnit.zone#stance-keeps-its", "sentence.hookUnit.zone#on-command-request", "sentence.hookUnit.zone#before-fence-pair", "sentence.hookUnit.zone#word-after-must", "sentence.hookUnit.zone#not-sake-word"] },
      { anchor: "contrary-to.md#contrary-to-say", order: ["sentence.hookUnit.zone#right-before-say", "sentence.hookUnit.zone#no-say-word", "sentence.hookUnit.zone#answer-their-call", "choose sentence.hookUnit.zone"] },
      { anchor: "contrary-to.md#channel-zone", order: ["sentence.hookUnit.zone#channel-after-pair", "sentence.hookUnit.zone#after-live-contrary", "sentence.hookUnit.zone#channel-that-takes", "sentence.hookUnit.zone#channel-after-keeps", "choose sentence.hookUnit.zone", "sentence.hookUnit.zone#may-does-not"] },
      { anchor: "contrary-to.md#contrary-to-holder", order: ["sentence.hUnitRule.Held#plan-or-channel", "sentence.hUnitRule.Held#someone-else-s", "sentence.hUnitRule.Held#holder-on-channel", "sentence.hUnitRule.Held#holder-owns-only", "sentence.hUnitRule.Held#despite-rain-against", "overlay.although.stance (src/grammar/dependents/hinges.ts)"] },
      { anchor: "mirative.md#mirative", order: ["overlay.mirative.stance#mirative-stance-word", "overlay.mirative.stance#not-channel-says", "overlay.mirative.stance#in-question-surprise", "overlay.mirative.stance#does-not-end", "overlay.mirative.stance#says-unexpected-never", "overlay.mirative.stance#with-holder-surprise", "overlay.mirative.stance#never-comparison-bar", "overlay.mirative.stance#near-miss", "overlay.mirative.stance#hosted"] },
    ],
  },
} satisfies GrammarFile;
