// The rows of knowing.md and dated-channel.md: what the engines do today (filled in P2 of grammar-tables-knowing-frames).
// LIVE and MEMORY (`overlay.memory.stance`, `overlay.live.stance`) are named by the `overlay.evidential` set row of P3, not here.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/knowing/core.ts",
  wordRules: [
    {
      // The word right after `wohevem` (enforceUnpicked reads this rule's letters through `wordRuleAllows`); a join word and a stand-in are
      // their own pages' rules (enforceUnpicked, src/parse/enforce-word.ts).
      id: "unpickedHost",
      feature: "unpicked marker host",
      rejection: "unpickedHost",
      roles: ["stance", "adverb", "adjective", "nextDescriber"],
      endings: ["abstract"],
      status: "closed",
      decision: "D-85",
      message: "the unpicked marker `wohevem` goes right before a /th/, /h/, /ɡ/ or /w/ word whose ending it leaves unclaimed; never before a /y/ act word, since how firmly you hold your own act is yours to set",
      cite: [{
        anchor: "knowing.md#when-unsure",
        quote: "The marker never goes before an act word such as `yel`, since how firmly you hold your own act is yours to set.",
      }, { anchor: "knowing.md#when-unsure", quote: "Never before a `/y/` act word (how firmly you hold your act is yours to set)" }],
      accept: [{ text: "zahelan wohevem thomam vagamul.", teach: true }, "zahelan wohevem thevum vagamul.", "zahelan wohevem havem vagamul."],
      reject: ["zazozon wohevem yamul.", "zalazun wohevem vudurum."],
    },
  ],
  constructions: [
    // ---- the unpicked marker (knowing.md#when-unsure) ----
    {
      // The reader moves the next word's ending to the unpicked value (read-context.ts); `Reads.values` sets fixed
      // values only, so that part is not stated here (F5).
      id: "overlay.unpicked.nextDescriber",
      shape: "word",
      reader: "`w-UNPICKED` before a word in `-m` leaves that word's ending choice open: `z-X | [w-UNPICKED | th-MAY] | v-cry` = X may cry, said with no claim about what follows (MAY alone, not *we'll see*). It never adds a meaning of its own; drop it and the `-m` word reads as its usual middle.",
      slots: [{ roles: ["nextDescriber"], set: "overlay.unpicked" }],
      reads: {
        class: "detail:unpicked",
        classKey: "overlay:unpicked:nextDescriber",
        attaches: "word",
        classNote: "Right before an `-m` word: a detail of that word's frame (`details`), whose ending it leaves unclaimed: the reader moves the frame's `values.ending` to `values.unpicked`, so no rule reads the `-m` member (MAY's follow-up, a sake's horizon, a grade) and the frame reads as its bare host. Right before the tie `zoem` or a hooked join on `-m`: a detail of that join's part (`parts[i].details`), whose `values.ending` (and the list's, for its last join) moves to `values.unpicked`",
      },
      status: "allowed",
      cite: [
        { anchor: "knowing.md#when-unsure", quote: "The `-m` word keeps its place, and its ending no longer says which member you mean." },
        { anchor: "knowing.md#when-unsure", quote: "Only the follow-up is left open, so here the `-m` doesn't say *we'll see*." },
        { anchor: "knowing.md#when-unsure", quote: "(3) Not claiming even the `-m` reading: put the unpicked marker `wohevem` (`w` + joker root `oheve` + `-m`, abstract *wildcard*; gloss UNPICKED; cue: a joker stands in for any card) right before a word on `-m` whose ending picks from a set: `zahelan wohevem thomam vagamul.` = Ahelan may be crying, follow-up not said." },
      ],
      accept: [{ text: "zahelan wohevem thomam vagamul.", teach: true }],
      reject: [],
      differ: [["zahelan wohevem thomam vagamul.", "zahelan thomam vagamul."]],
    },
    {
      id: "unpickedEnding",
      shape: "partner",
      rejection: "unpickedEnding",
      slots: [{ roles: ["nextDescriber"], set: "overlay.unpicked" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["stance", "adverb", "adjective", "nextDescriber"], notEndings: ["abstract"] } },
      status: "closed",
      decision: "D-87",
      message: "the word after the unpicked marker `wohevem` ends in -m, the placeholder, and a stand-in beside `gohevem` / `glohevem` ends in -rm; with another ending you have picked, so drop the marker",
      cite: [
        {
          anchor: "knowing.md#when-unsure",
          quote: "It never goes before a word on another ending, such as `thomal`: if you mean *find out*, say `thomal` and leave the marker off.",
        },
        // The `/ɡ/` marker beside a stand-in not on `-rm` fails here too (`enforceUnpickedStandIn`, src/parse/enforce-word.ts).
        { anchor: "stand-in-vowels.md#stand-in", quote: "Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading." },
        { anchor: "knowing.md#when-unsure", quote: "or a word not on `-m` (`unpickedEnding`: the marker sits on the placeholder member)" },
      ],
      accept: [{ text: "zahelan wohevem thomam vagamul.", teach: true }, { text: "zazozon vezuyol darm gohevem zalazun vehohel.", teach: true }],
      reject: ["zahelan wohevem thomal vagamul.", "zahelan wohevem thomar vagamul.", "zazozon vezuyol darl gohevem zalazun vehohel."],
    },
    {
      // The next word's reading is *ordinary* (a content word, not an overlay or a closed member). Its site,
      // `enforceUnpicked` (src/parse/enforce-word.ts), runs this row after the join route and `unpickedEnding`; before
      // `unpickedEnding` for a degree word, which is ordinary whatever ending spells it (`wohalal`).
      id: "unpickedContent",
      shape: "partner",
      rejection: "unpickedContent",
      slots: [{ roles: ["nextDescriber"], set: "overlay.unpicked" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { reading: ["ordinary"] } },
      status: "closed",
      decision: "D-86",
      message: "the unpicked marker `wohevem` goes before a word whose ending picks from a set, such as MAY `thomam`; an ordinary noun or adjective's ending picks a sense, which is never left open",
      cite: [{
        anchor: "knowing.md#when-unsure",
        quote: "It never goes before an ordinary noun or adjective such as `welazem`, whose ending picks a sense of the word, not a stance.",
      }, { anchor: "knowing.md#when-unsure", quote: "an ordinary noun or adjective such as `welazem` (`unpickedContent`: the ending picks a sense)" }],
      accept: [{ text: "zahelan wohevem thomam vagamul.", teach: true }],
      reject: ["zalazun wohevem welazem gonumul.", "zalazun wohevem wohalal gonumul.", "zalazun wohevem gonumum."],
    },

    // ---- LIVE with MEMORY (knowing.md#live-vs-memory) ----
    {
      // LIVE and MEMORY in one clause, in either order and at any strength: the partner reads the `clause` scope, the
      // clause's own `/h/` unit words (`clauseScopeWords`, src/parse/enforce-structure.ts), so a clause-join member
      // and a dependent sentence are each read by themselves. A holder's seam word (`thevumazozon`) is the holder's
      // channel and no overlay word, so the row does not read it: their memory beside your LIVE is two people's grounds.
      id: "liveWithMemory",
      shape: "partner",
      rejection: "liveWithMemory",
      slots: [{ roles: ["stance"], set: "parser.MEMORY_CHANNELS" }],
      partner: { side: "both", need: "forbidden", adjacent: false, scope: "clause", slot: { roles: ["stance"], set: "parser.LIVE_CHANNELS" } },
      status: "allowed",
      message: "LIVE and MEMORY do not go on one claim: LIVE says the scene is in your senses as you speak, MEMORY that you remember sensing it",
      cite: [{ anchor: "knowing.md#live-vs-memory", quote: "Don't put both on one claim." }, { anchor: "knowing.md#live-vs-memory", quote: "Never both on one claim." }],
      accept: [{ text: "zazozon thugem vowurol.", teach: true }, { text: "zazozon thevum vowurol.", teach: true }, "zazozon thevum vowurol xam zalazun thugem vehohel."],
      reject: ["zazozon thevum thugem vowurol.", "zazozon thugem thevum vowurol.", "zazozon thevul thuger vowurol."],
    },

    // ---- offsets from now (dated-channel.md#counting-from-now, #now) ----
    {
      // MEMORY takes no `+` offset: the offset is the hosted `/b/`, or the amount after a `/b/` that is no number
      // (`amount`); a zero body is unsigned (`sign`). The offset is a number word (`family`): a noun with a signed numeric
      // prefix is a noun. Its site, `enforceChannelSign` (src/parse/enforce-structure.ts), runs this row.
      id: "channelOffsetSign",
      shape: "partner",
      rejection: "channelOffsetSign",
      slots: [{ roles: ["stance"], set: "parser.MEMORY_CHANNELS" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { family: ["number"], body: { sign: ["+"] } }, offset: true },
      status: "closed",
      decision: "D-10",
      message: "an offset may not go against its word's own time (MEMORY past, LIVE now, PLAN later), and zero has no sign",
      cite: [
        { anchor: "dated-channel.md#counting-from-now", quote: "One rule sets the sign: an offset may not go against the word's own time, and zero has no sign." },
        {
          anchor: "dated-channel.md#counting-from-now",
          quote: "`thevum` takes only a minus offset, and `thagom` takes only a plus offset:",
        },
        { anchor: "dated-channel.md#counting-from-now", quote: "A date is not counted from now, so it has no sign, and the sign rules above do not apply to it." },
        { anchor: "dated-channel.md#now", quote: "Zero has no sign, so by the [time rule](#counting-from-now) it goes against no word's time: the channels that leave the time free take it, and so do LIVE, MEMORY and PLAN." },
        { anchor: "knowing.md#live-vs-memory", quote: "`thevum` MEMORY: you remember sensing it → past." },
        { anchor: "knowing.md#live-vs-memory", quote: "Verbs have no past or future form, so the channel places the event in time: `zazozon thugem vowurol.` = is walking, I see it; `zazozon thevum vowurol.` = walked, I remember." },
        { anchor: "evidentiality.md#evidentiality", quote: "Only LIVE and MEMORY place the event in time" },
        { anchor: "dated-channel.md#counting-from-now", quote: "an offset may not go against the word's own time, and zero has no sign" },
        { anchor: "dated-channel.md#counting-from-now", quote: "`thevum` MEMORY `-` only" },
        { anchor: "dated-channel.md#counting-from-now", quote: "Wrong sign on a one-way word = not a sentence." },
        { anchor: "dated-channel.md#counting-from-now", quote: "A channel as a comparison bar takes the same offset, which dates the bar (`zazozon thevum blazurom grubal zol guzemel.` = sleepier than yesterday)." },
        { anchor: "dated-channel.md#counting-from-now", quote: "A date in the offset's place (`thebam bl_#22,7`) dates the event and the channel still says how you know: no sign, the sign rules do not apply." },
        { anchor: "dated-channel.md#now", quote: "Zero has no sign, so by the time rule (#counting-from-now) it fits every channel that leaves the time free, and LIVE, MEMORY and PLAN too" },
        { anchor: "knowing.md#live-vs-memory", quote: "Verbs have no past or future form, so these two channels also place the event in time: a LIVE claim is present, and a MEMORY claim is past." },
        { anchor: "evidentiality.md#evidentiality", quote: "LIVE and MEMORY also place the event in time: a LIVE claim is present, and a MEMORY claim is past." },
      ],
      accept: [
        { text: "zazozon thevum blugorum grugel vowurol.", teach: true },
        { text: "zazozon thevum blazurom gramol vowurol.", teach: true },
        "zazozon thevum bl_#22,7 vowurol.",
        "zazozon thevumalazun bl_#22,7 vowurol.",
        "zazozon thevum blrul gragel vowurol.",
        "zazozon vowurol uom thevum blrabaxezuyol.",
        // A channel as a bar takes the same offset, which dates the bar (dated-channel.md#counting-from-now).
        "zazozon thevum blazurom grubal zol guzemel.",
      ],
      reject: ["zazozon thevum blugorum gragel vowurol.", "zazozon thevum blazurom grabal zol guzemel."],
    },
    {
      // LIVE takes no signed offset; zero is unsigned, a redundant *right now* (F3).
      id: "channelOffsetSign.live",
      shape: "partner",
      rejection: "channelOffsetSign",
      slots: [{ roles: ["stance"], set: "parser.LIVE_CHANNELS" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { family: ["number"], body: { sign: ["+", "-"] } }, offset: true },
      status: "closed",
      decision: "D-10",
      cite: [
        { anchor: "dated-channel.md#counting-from-now", quote: "The time of LIVE `thugem` is now, so an offset of either sign goes against it, and only zero fits." },
        { anchor: "dated-channel.md#now", quote: "On LIVE it only repeats *now*, so `zazozon thugem blugorum gramol vowurol.` says no more than `zazozon thugem vowurol.`" },
        { anchor: "dated-channel.md#counting-from-now", quote: "After LIVE `thugem` the date is today's, since the scene is in view now" },
        { anchor: "knowing.md#live-vs-memory", quote: "`thugem` LIVE: in your senses as you speak, any sense (sight, sound, touch, an ache) → present" },
        { anchor: "knowing.md#live-vs-memory", quote: "Verbs have no past or future form, so the channel places the event in time: `zazozon thugem vowurol.` = is walking, I see it; `zazozon thevum vowurol.` = walked, I remember." },
        { anchor: "evidentiality.md#evidentiality", quote: "Only LIVE and MEMORY place the event in time" },
        { anchor: "dated-channel.md#counting-from-now", quote: "`thugem` LIVE only zero (a redundant *right now*)" },
        { anchor: "dated-channel.md#counting-from-now", quote: "after LIVE the date is today's (`zazozon thugem bl_#22,7 vowurol.`)" },
        { anchor: "dated-channel.md#now", quote: "LIVE `thugem` already = now in view → needs no offset (`zazozon thugem vowurol.`)." },
        { anchor: "knowing.md#live-vs-memory", quote: "Verbs have no past or future form, so these two channels also place the event in time: a LIVE claim is present, and a MEMORY claim is past." },
        { anchor: "evidentiality.md#evidentiality", quote: "LIVE and MEMORY also place the event in time: a LIVE claim is present, and a MEMORY claim is past." },
      ],
      accept: [
        { text: "zazozon thugem vowurol.", teach: true },
        { text: "zazozon thugem bl_#22,7 vowurol.", teach: true },
        "zazozon thugem blazurom gramol vowurol.",
        { text: "zazozon thugem blugorum gramol vowurol.", teach: true },
      ],
      reject: ["zazozon thugem blugorum grugel vowurol.", "zazozon thugem blazurom grabal vowurol."],
    },
    {
      // PLAN takes no `-` offset (F3).
      id: "channelOffsetSign.plan",
      shape: "partner",
      rejection: "channelOffsetSign",
      slots: [{ roles: ["stance"], set: "overlay.plan" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { family: ["number"], body: { sign: ["-"] } }, offset: true },
      status: "closed",
      decision: "D-10",
      cite: [
        {
          anchor: "dated-channel.md#counting-from-now",
          quote: "`thevum` takes only a minus offset, and `thagom` takes only a plus offset:",
        },
        { anchor: "dated-channel.md#counting-from-now", quote: "A date goes after any channel word, even after PLAN `thagom`, where it dates the planned act" },
        { anchor: "dated-channel.md#counting-from-now", quote: "PLAN `thagom` `+` only (`zuwen thagom blazurom grabal vudurul.`)" },
        { anchor: "dated-channel.md#counting-from-now", quote: "Wrong sign on a one-way word = not a sentence." },
        { anchor: "dated-channel.md#counting-from-now", quote: "It goes after any channel word and after PLAN (`zuwen thagom bl_#22,7 vudurul.` dates the planned act)" },
      ],
      accept: [{ text: "zuwen thagom blazurom grabal vudurul.", teach: true }, "zuwen thagom blazurom gramol vudurul.", { text: "zuwen thagom bl_#22,7 vudurul.", teach: true }],
      reject: ["zuwen thagom blazurom grubal vudurul.", "zuwen thagom blazurom grugel vudurul."],
    },
    {
      // An offset from now, zero included, goes only on the words of `except`, an allowlist: a channel word (or its
      // holder), PLAN, a stance as-of (`asOfOffset` reads its sign), a time hinge (`hingeOffsetWarrant` asks its
      // warrant), and WANT and exchange, whose own pages give a time measure in their `/b/` a reading (it dates WANT's
      // bar, stance-bars.md#who-sets-the-bar; it is a price after `heham`, measures-and-percent.md). On any other `/th/`
      // or `/h/` word (MAY, RESIDUE, a speaker attitude, MIRATIVE, a sake, say or condition word) the dated claim would
      // not say how you know it. The offset is a `+` / `-` number in the hosted `/b/` (digitless `blral`, `blrul`), or a
      // time unit with such an amount after it (`amountOn`); a count after another noun (`thudathum blodozel grazal`),
      // a date (`bl_#22,7`, `dateHost`) and an unsigned measure are no offset. Its sites, the `hUnit` case of
      // `structureVisitor` and `enforceBars` (src/parse/enforce-structure.ts), run this row on every clause's `/h/`
      // units and on a bar.
      id: "offsetHost",
      shape: "partner",
      rejection: "offsetHost",
      slots: [{ roles: ["stance", "adverb"] }],
      partner: {
        side: "after",
        need: "forbidden",
        adjacent: true,
        slot: { family: ["number"], body: { markers: ["ra", "ru"] } },
        offset: true,
        // The time units of measures-and-percent.md#stock-units: second, minute, hour, day, week, month, year (`intentionHost` names them too).
        amountOn: { roles: ["extraNoun"], endings: ["abstract"], roots: ["azero", "umuro", "ugoru", "azuro", "ogoro", "amalo", "ovuva"] },
        except: [
          { host: { overlayKind: ["evidential"] }, partner: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
          { host: { holderKind: ["evidential", "plan"] }, partner: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
          { host: { overlayKind: ["plan"] }, partner: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
          { host: { roots: ["ena", "uno"], endings: ["abstract", "resume"] }, partner: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
          { host: { roles: ["adverb"], roots: ["aru", "uvahu", "aba", "ala", "ero"] }, partner: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
          { host: { overlayKind: ["want"] }, partner: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
          { host: { overlayKind: ["exchange"] }, partner: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
        ],
      },
      status: "closed",
      decision: "D-10",
      advice: "Put the offset on a channel word, and keep the other word beside it (`zazozon thomam thebam blugorum grugel vowurol.`); a forecast takes a channel too (`verulal thabem blral.`).",
      message: "an offset from now (`blugorum grugel`, `blral`) goes only on a channel word, PLAN, a stance as-of, or a time hinge with its warrant, so a dated claim says how you know it",
      cite: [
        { anchor: "dated-channel.md#counting-from-now", quote: "An offset from now goes only on a channel word, PLAN, a stance as-of, or a time hinge in a clause that allows one, as described above; on any other stance word it is not a sentence, since the claim would be dated without saying how you know it." },
        { anchor: "dated-channel.md#counting-from-now", quote: "There is no bare *ago* word, so a dated claim always says how you know it." },
        { anchor: "dated-channel.md#counting-from-now", quote: "To date a MAY claim, put the offset on a channel word beside it" },
        { anchor: "dated-channel.md#dated-channel-sitting", quote: "so a dated claim always says how you know it" },
        { anchor: "evidentiality.md#forecast", quote: "Because a forecast needs a channel, it always says what it rests on; for a hunch, that channel is INTUITION." },
        { anchor: "evidentiality.md#evidentiality", quote: "A claim that something will happen is a **forecast**: a channel plus a later offset, so a forecast always says how you know." },
        { anchor: "evidentiality.md#evidentiality", quote: "forecast = channel + later offset" },
        { anchor: "evidentiality.md#forecast", quote: "forecast = a claim that something will happen = channel + `blral` right after it in `/b/` (plus sign, no digits: some time after now); no *will* word." },
        { anchor: "evidentiality.md#forecast", quote: "Always names what it rests on; a hunch → INTUITION" },
        { anchor: "feelings.md#speaker-attitude", quote: "Hope is not a way of knowing: *hopefully … will* needs an evidence channel as well (the later section on forecasts shows one)." },
        // Each refused word's own section, where its `/b/` is taught.
        { anchor: "for-a-sake.md#whose-stake", quote: "A time measure (an offset from now) or a date in a sake word's `/b/` = not a sentence" },
        { anchor: "for-a-sake.md#whose-stake", quote: "so a time measure such as *three hours ago*, or a date, isn't a sentence there" },
        { anchor: "permission-consent.md#permission", quote: "a time measure (an offset from now) or a date there = not a sentence" },
        { anchor: "permission-consent.md#permission", quote: "so a time measure such as *three hours ago*, or a date, isn't a sentence after a say word" },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "A time measure (an offset from now) or a date after a condition hinge = no condition, not a sentence" },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "so it isn't a sentence right after one of these hinges, `thahum` included" },
        { anchor: "dependents.md#hinges", quote: "the noun = the obstacle, an act or a thing; a time measure (an offset from now) or a date there = not a sentence." },
        { anchor: "dependents.md#hinges", quote: "so a time measure such as *three hours ago*, or a date, isn't a sentence there" },
        { anchor: "dependents.md#so-that", quote: "A time measure (an offset from now) or a date after `thovam` = not a sentence" },
        { anchor: "dependents.md#so-that", quote: "or a date, isn't a sentence after `thovam`" },
        { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "Hosted offset right after a channel: `blral` later, `blrul` earlier, no amount claimed" },
        { anchor: "dated-channel.md#counting-from-now", quote: "No bare *ago* word → a dated claim always says how you know it." },
        { anchor: "dated-channel.md#counting-from-now", quote: "Offset from now only on a channel word, PLAN, a stance as-of, or a time hinge with its warrant (WANT's bar and a price keep theirs, by their own pages)" },
        { anchor: "dated-channel.md#now", quote: "*now* / *today* = a channel with an offset of zero (`gramol`); no short *now* word, so *now* still says how you know it." },
        { anchor: "feelings.md#speaker-attitude", quote: "A counted noun such as *five dogs* has no job in `/b/` right after an attitude, so it isn't a sentence there." },
        { anchor: "digitless-exponents.md#a-number-with-no-digits", quote: "The example below hosts one on a word that says how you know something, there *from memory*. In that place the number is a time offset with no amount claimed:" },
        { anchor: "dated-channel.md#now", quote: "Ageben has no short *now* word: give the channel an offset of zero, with the number `gramol`, so the event is no time away from that moment." },
      ],
      accept: [
        { text: "zazozon thomam thebam blugorum grugel vowurol.", teach: true },
        "verulal thabem blral.",
        "zazozon haram vowurol.",
        "zazozon helam zol guzemel.",
        "zazozon theguyom thubom blral vowurol.",
        "zazozon thagom blral vowurol.",
        // A count after a noun that is no time unit is no offset: *for five dogs' sake*.
        "zazozon vowurol thudathum blodozel grazal.",
        "zanal thalom blugorum gragel zuol garolem.",
        "zazozon dubodal heham blugorum gradol varal.",
        "zazozon thebamazozon blral vowurol.",
      ],
      reject: [
        "zazozon haram blugorum grugel vowurol.",
        "zazozon helam blugorum grugel vowurol.",
        "zazozon thomam blugorum grugel vowurol.",
        "zazozon theyum blugorum grugel vowurol.",
        "verulal thomam blral.",
        "verulal theyum blral.",
        "zazozon thomam blugorum gramol vowurol.",
        "zazozon haram blrul vowurol.",
        "zazozon helam blazurom grubal zol guzemel.",
        "zazozon theguyom blral vowurol.",
        "zazozon thagebem blrul vowurol.",
        "zazozon themem blugorum grugel vowurol.",
        "zazozon havem blugorum grugel vowurol.",
        "zazozon vowurol thudathum blugorum grugel.",
        "zazozon hwuvam blugorum grugel vowurol.",
        "zazozon thahum blugorum grugel vowurol.",
        "zazozon th+70 blugorum grugel vowurol.",
        "zazozon vowurol thohem blugorum grugel.",
        "zazozon vowurol thoval blral.",
        "zazozon havem blral vowurol.",
      ],
    },
    {
      // A date (`bl_#22,7`, the `/b/` itself) dates the event, so it goes only on the words of `except`, an allowlist
      // of the words that place an event in time: a channel word (or its holder), PLAN, MAY, NOTIONAL, a time hinge, a
      // stance as-of, and WANT, whose `/b/` says when. RESIDUE and FORMER do not locate time, and the other `/th/` and
      // `/h/` words name no time for a date to fill (exchange `heham`'s `/b/` is the price; *because* `thahum` reads a
      // name there, and a date is no name). Its sites are `offsetHost`'s.
      id: "dateHost",
      shape: "partner",
      rejection: "dateHost",
      slots: [{ roles: ["stance", "adverb"] }],
      partner: {
        side: "after",
        need: "forbidden",
        adjacent: true,
        slot: { family: ["number"], body: { markers: ["roe"] } },
        except: [
          { host: { overlayKind: ["evidential"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
          { host: { holderKind: ["evidential", "plan"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
          { host: { overlayKind: ["plan"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
          { host: { overlayKind: ["may"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
          { host: { overlayKind: ["notional"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
          { host: { roles: ["adverb"], roots: ["aru", "uvahu", "aba", "ala", "ero"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
          { host: { roots: ["ena", "uno"], endings: ["abstract", "resume"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
          { host: { overlayKind: ["want"] }, partner: { family: ["number"], body: { markers: ["roe"] } } },
        ],
      },
      status: "closed",
      decision: "D-10",
      advice: "Date the event with a time hinge or `/h/` (`h_#22,7 zazozon vowurol.`, `zazozon vowurol harum bl_#22,7.`).",
      message: "a date in /b/ goes on a channel word, PLAN, MAY, NOTIONAL, a time hinge or an as-of word, where it dates the event; RESIDUE, FORMER and the other stance words take none",
      cite: [
        { anchor: "dated-channel.md#counting-from-now", quote: "After MAY `thomam`, and after NOTIONAL, a date dates the event too, since an absolute date needs no channel" },
        { anchor: "dated-channel.md#counting-from-now", quote: "RESIDUE, FORMER and the other stance words take no date; date the event with a time hinge or `h_#22,7` instead" },
        { anchor: "dated-channel.md#counting-from-now", quote: "RESIDUE, FORMER and the other stance words take none (a time hinge, an as-of word and WANT keep theirs)" },
        { anchor: "dated-channel.md#counting-from-now", quote: "A date goes after any channel word, even after PLAN `thagom`, where it dates the planned act" },
      ],
      accept: [
        { text: "zuwen thagom bl_#22,7 vudurul.", teach: true },
        { text: "zazozon vowurol harum bl_#22,7.", teach: true },
        "zazozon thenam bl_#22,7 vowurol.",
        { text: "zazozon thomam bl_#22,7 vowurol.", teach: true },
        "zazozon theyum bl_#22,7 vowurol.",
        "h_#22,7 zazozon vowurol.",
      ],
      reject: [
        "zazozon haram bl_#22,7 vowurol.",
        "zazozon helam bl_#22,7 vowurol.",
        "zazozon themem bl_#22,7 vowurol.",
        "zazozon havem bl_#22,7 vowurol.",
        "zazozon vowurol thudathum bl_#22,7.",
        "zazozon vowurol thohem bl_#22,7.",
      ],
    },
    {
      // A counted noun (`blodozel grazal`, *five dogs*) in the `/b/` of a word whose page gives it no job there. The words
      // are the ones left once each owning section's jobs for a `/b/` are taken out: a channel's source or grounds,
      // CAUSE's causer, a sake's stake, who says a say word, a hinge's or a relation's B, a price after exchange, an
      // ordinary `/h/` word's landmark. WANT, PLAN and DECISION have their own row (`intentionHost`). A time measure
      // (`blugorum grugel`) and a number that is itself the `/b/` raise `offsetHost` first, since the site
      // (`enforceOffsetHost`, src/parse/enforce-structure.ts) runs this row after it, on every clause's `/h/` units and on a bar.
      id: "countHost",
      shape: "partner",
      rejection: "countHost",
      slots: [
        { roles: ["adverb"], set: "overlay.residue" },
        { roles: ["adverb"], set: "overlay.formerClimate" },
        { roles: ["stance"], set: "overlay.may" },
        { roles: ["stance"], holderKind: ["may"] },
        { roles: ["stance"], set: "overlay.notional" },
        { roles: ["stance"], set: "overlay.mirative" },
        // a speaker attitude: a `/th/` word on an ordinary root, or a numeric `/th/` word (`th+70`)
        { roles: ["stance"], family: ["content"], reading: ["ordinary"] },
        { roles: ["stance"], family: ["number"] },
        { roles: ["adverb"], set: "overlay.phasal" },
        { roles: ["stance"], set: "overlay.phasal" },
        { roles: ["adverb"], set: "overlay.attempt" },
        { roles: ["adverb"], set: "overlay.ability" },
      ],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { family: ["number"], body: { markers: ["ra", "ru"] } }, offset: true },
      status: "open",
      note: "The count has no job in this word's `/b/`: no page gives it one, and no reading is guessable (*formerly five grams' worth* would be a guess).",
      advice: "Give the counted noun a role of its own (`zazozon helam dodozel grazal vayebel.`).",
      message: "a counted noun in /b/ goes only after a word whose page gives it a job there (a source, a stake, a price, a landmark); RESIDUE, FORMER, MAY, NOTIONAL, MIRATIVE, an attitude, a phase word, an attempt and the ability word give it none",
      cite: [
        { anchor: "residue-and-former.md#former-climate", quote: "A counted noun such as *five dogs* has no job in `/b/` right after either word, so it isn't a sentence there." },
        { anchor: "residue-and-former.md#former-climate", quote: "A counted noun (*five dogs*) in `/b/` right after RESIDUE or FORMER = not a sentence." },
        { anchor: "knowing.md#may", quote: "A counted noun such as *five dogs* has no job in `/b/` right after MAY, so it isn't a sentence there." },
        { anchor: "knowing.md#may", quote: "A counted noun (*five dogs*) in `/b/` right after MAY = not a sentence." },
        { anchor: "notional.md#notional-as-if-framing", quote: "A counted noun such as *five dogs* has no job in `/b/` right after NOTIONAL, so it isn't a sentence there." },
        { anchor: "notional.md#notional-as-if-framing", quote: "A counted noun (*five dogs*) in `/b/` right after NOTIONAL = not a sentence." },
        { anchor: "mirative.md#mirative", quote: "A counted noun such as *five dogs* has no job in `/b/` right after MIRATIVE, so it isn't a sentence there." },
        { anchor: "mirative.md#mirative", quote: "A counted noun (*five dogs*) in `/b/` right after MIRATIVE = not a sentence." },
        { anchor: "feelings.md#speaker-attitude", quote: "A counted noun such as *five dogs* has no job in `/b/` right after an attitude, so it isn't a sentence there." },
        { anchor: "feelings.md#speaker-attitude", quote: "A counted noun (*five dogs*) in `/b/` right after an attitude = not a sentence." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "A counted noun such as *five dogs* has no job in `/b/` right after any of these four words, so it isn't a sentence there." },
        { anchor: "already-still-yet.md#stage-of-change", quote: "A counted noun (*five dogs*) in `/b/` right after any of the four = not a sentence." },
        { anchor: "try.md#trying", quote: "A counted noun such as *five dogs* has no job in `/b/` right after `howam`, so it isn't a sentence there." },
        { anchor: "try.md#trying", quote: "A counted noun (*five dogs*) in `/b/` right after `howam` = not a sentence." },
        { anchor: "can-and-cant.md#ability-fallback", quote: "A counted noun such as *five dogs* has no job in `/b/` right after the special word on `/h/`, so it isn't a sentence there." },
        { anchor: "can-and-cant.md#ability-fallback", quote: "A counted noun (*five dogs*) in `/b/` right after the word on `/h/` = not a sentence." },
      ],
      accept: [
        "zazozon helam dodozel grazal vayebel.",
        // the words whose `/b/` has a job for the count: whose stake, the source, the causer, the price, the condition
        "zazozon vowurol thudathum blodozel grazal.",
        "zazozon vowurol thebam blodozel grazal.",
        "zazozon vowurol thewom blodozel grazal.",
        "zazozon danal heham bluberem grazal veham.",
        "zazozon vowurol thahum blodozel grazal.",
      ],
      reject: [
        "zazozon danal helam bluberem grazal veham.",
        "zazozon danal haram bluberem grazal veham.",
        "zazozon danal thomam bluberem grazal veham.",
        "zazozon danal thomamazozon bluberem grazal veham.",
        "zazozon danal theyum bluberem grazal veham.",
        "zazozon danal themem bluberem grazal veham.",
        "zazozon danal theguyom bluberem grazal veham.",
        "zazozon danal th+70 bluberem grazal veham.",
        "zazozon danal havem bluberem grazal veham.",
        "zazozon danal thelom bluberem grazal veham.",
        "zazozon danal howam bluberem grazal veham.",
        "zazozon danal hodaxam bluberem grazal veham.",
      ],
    },
    {
      // A rank number (`#`, `#-`) in the `/b/` right after a channel. Two rows, one per host set: a slot names one set.
      // The number is a number word (`family`): a noun with a rank prefix is a noun, the channel's source.
      id: "channelRankOffset",
      shape: "partner",
      rejection: "channelRankOffset",
      slots: [{ roles: ["stance"], set: "overlay.evidential" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["extraNoun"], family: ["number"], body: { markers: ["ro", "ruo"] } } },
      status: "open",
      note: "After a channel the number is the offset, a signed time measure; a rank counts no time from now.",
      advice: "Use a signed time measure (`blugorum grugel`); a label (`blrel`, `bl_#22,7`) or a measure stays, and so does any number after an as-of word (`henam blrogel`).",
      message: "a number in /b/ right after a channel word is the offset, a signed time measure (`blugorum grugel`); a rank number there (`blrol`, `blrogel`, `blruol`) has no reading",
      cite: [
        { anchor: "dated-channel.md#counting-from-now", quote: "Only a time measure is an offset." },
        { anchor: "dated-channel.md#counting-from-now", quote: "so a noun with a rank after it is a source too, and not an offset" },
        { anchor: "dated-channel.md#counting-from-now", quote: "offset = a time measure phrase in `/b/` right after a channel word: how far the event is from now." },
        { anchor: "dated-channel.md#counting-from-now", quote: "Any other noun in that `/b/` = the source (`zalazun thebam blazozon vudurul.`); a noun with a rank after it is a source too, no offset (`thebam blugorum grogel` = according to the third hour)." },
        { anchor: "dated-channel.md#counting-from-now", quote: "A weekday or month (a rank on a noun) would be a source there → a time hinge instead (`zazozon thebam vowurol herom blolerom grobal.` = I hear Azozon walks on Monday)." },
      ],
      accept: [
        // Any other noun in that `/b/` is the channel's source.
        "zalazun thebam blazozon vudurul.",
        "zazozon thebam blrel vowurol.",
        { text: "zazozon thebam bl_#22,7 vowurol.", teach: true },
        { text: "zazozon thevum blugorum grugel vowurol.", teach: true },
        "zazozon henam blrogel vowurol.",
        "zazozon thebam blrogexezuyol vowurol.",
        // The rank after a noun: the noun is the channel's source (*the third hour*), on a one-way channel too.
        "zazozon thebam blugorum grogel vowurol.",
        "zazozon thevum blugorum grogel vowurol.",
        "zazozon thebam vowurol herom blolerom grobal.",
      ],
      reject: [
        "zazozon thebam blrol vowurol.",
        "zazozon thebam blrogel vowurol.",
        "zazozon thevum blruol vowurol.",
        "zazozon thevum blrol zol guzemel.",
      ],
    },
    {
      id: "channelRankOffset.plan",
      shape: "partner",
      rejection: "channelRankOffset",
      slots: [{ roles: ["stance"], set: "overlay.plan" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["extraNoun"], family: ["number"], body: { markers: ["ro", "ruo"] } } },
      status: "open",
      note: "After PLAN the number is the offset, a signed time measure; a rank counts no time from now.",
      advice: "Use a signed time measure (`blazurom grabal`); a label (`bl_#22,7`) stays.",
      cite: { anchor: "dated-channel.md#counting-from-now", quote: "Only a time measure is an offset." },
      accept: [{ text: "zuwen thagom blazurom grabal vudurul.", teach: true }, "zuwen thagom bl_#22,7 vudurul."],
      reject: ["zuwen thagom blrol vudurul."],
    },
    {
      // A signed offset in a time hinge's `/b/` needs a directive act, PLAN or a channel of the clause's own. A slot names
      // one set (F4: any of directive act, channel, PLAN) and no number-body field says *signed, not zero* (F3), so the
      // rule stays code (enforceOffsets).
      id: "hingeOffsetWarrant",
      shape: "predicate",
      rejection: "hingeOffsetWarrant",
      slots: [{ roles: ["adverb"], set: "parser.ENFORCE_TIME_HINGES" }],
      predicate: "enforceOffsets",
      status: "closed",
      decision: "D-10",
      message: "a signed offset on a time hinge needs a command, request, prohibition, PLAN, or channel in its clause",
      cite: [
        {
          anchor: "dated-channel.md#counting-from-now",
          quote: "The hinge itself needs no channel, so a command can name a day without saying how anyone knows:",
        },
        { anchor: "dated-channel.md#counting-from-now", quote: "This works only in some clauses." },
        { anchor: "dated-channel.md#counting-from-now", quote: "its clause must be a command, request, prohibition or plan, or carry a channel of its own (a carried one does not count)" },
      ],
      accept: [
        { text: "yol vuhamum zawan harum blazurom grabal.", teach: true },
        { text: "zazozon thebam vowurol harum blazurom grabal.", teach: true },
        "zuwen thagom vowurol harum blazurom grabal.",
        "zazozon vowurol harum bl_#22,7.",
      ],
      // A channel carried from an earlier sentence does not count.
      reject: ["zazozon vowurol harum blazurom grabal.", "zazozon vowurol habam blazurom grugel.", "zazozon thebam vowurol. zazozon vowurol harum blazurom grabal."],
    },
  ],
  families: [
    {
      // The stance family: the channels and MAY. The scope stage takes its profile from this row (`{ fromRows: "stance" }`
      // in scope-profiles.ts); the solver reads no `stance` family row (translate-pairs.ts).
      family: "stance",
      anchor: "knowing.md#knowing",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view", doubling: "nest" },
      underForce: { anchor: "want-and-decide.md#whose-intention" },
      holderSeam: { anchor: "holder.md#what-the-holder-covers" },
      seamHost: true,
      self: true,
      textCites: [
        {
          cites: [{ anchor: "already-still-yet.md#stage-of-change" }],
          with: ["stance", "intention", "phase", "notional", "mirative", "sake", "attitude", "hinge"],
        },
        { cites: [{ anchor: "usually-vs-must.md#general-claims" }], with: ["binder", "occasion"] },
      ],
      members: [
        {
          id: "channel",
          member: "channel",
          traits: { layer: "ground", carry: "frame" },
          anchor: "evidentiality.md#evidence-clause",
          // Its layer ground derives its cases (traits.ts `groundCases`): it commutes with each remark and covers the hinge.
          // The hand count is its companion, in either order with one reading, as the remarks are.
          cases: [{ with: "stance", member: "handCount", order: "commutes", cites: [{ anchor: "evidentiality.md#hand-depth", quote: "The count goes before or after the channel, with one reading" }] }],
          caseCites: {
            attitude: [{ anchor: "evidentiality.md#evidence-clause" }],
            mirative: [{ anchor: "evidentiality.md#evidence-clause" }],
            sake: [{ anchor: "evidentiality.md#evidence-clause" }],
            hinge: [{ anchor: "evidentiality.md#evidence-clause" }, { anchor: "usually-vs-must.md#how-things-work" }],
          },
        },
      ],
      // A frame key's anchor is this row's, the section where a learner first meets the key's frame (`FamilyRow.forms`,
      // ../types.ts): LIVE and MEMORY teach the evidential on knowing.md, so `overlay:evidential:stance` is anchored there
      // while its set row (`overlay.evidential.stance`, channels.ts) sits on evidentiality.md, where the other channels are.
      forms: [
        { key: "overlay:evidential:stance", reach: "clause", anchor: "knowing.md#live-vs-memory", note: "On your own claim, row 1 with the frame in `notes` (D8); a stance number beside it goes to the notes too. A date (a `re` label: `bl_#22,7`, digitless `blrel`) hosted on a channel word stays the channel's hosted number and also gives the claim the detail `h_#22,7` gives (`adverb`, `lexReading:number`, the label's values, no words of its own), so the event carries the same absolute time either way; no sign rule applies (`dated-channel.md#counting-from-now`)" },
        { key: "overlay:evidential:nextDescriber", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", note: "adjective reach" },
        { key: "overlay:may:stance", reach: "clause", anchor: "knowing.md#may" },
        { key: "overlay:may:nextDescriber", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", note: "adjective reach" },
        { key: "joinSeries:and:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:rankMore:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:inOrder:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:everythingBut:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:rankLess:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:orExactlyOne:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:andOr:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:equalRank:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "joinSeries:anythingBut:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins" },
        { key: "lexReading:number:stance", reach: "clause", anchor: "number-roles.md#number-as-stance-by-marker" },
      ],
      boundaryColumn: "outerFrames",
      // A channel carries forward with its offset (carry.ts `CARRY_KEYS`, `overlay:evidential:stance` → `channel`); MAY does not.
      // The channel's own traits (`layer: ground`, `carry: frame`) carry it in `carriedFrame` (traits.ts `carriesOf`).
      carryCite: { anchor: "dated-channel.md#counting-from-now", quote: "your later claims with no channel keep it, and they keep its offset too" },
      // Its layer gives the other value; a `/th/` word drops (read-reply.ts `carries`).
      shortReply: { value: "dropped", cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "The speaker's own words are the act word (the word that names a statement, question, or command) and the `/th/` words" } },
    },
  ],
  prose: {
    judged: ["knowing.md", "dated-channel.md"],
    noise: [
      { anchor: "knowing.md#may", quote: "Saying that Alazun isn't leaving would settle it too, since MAY never claimed either.", why: "a reading claim (MAY claims neither side); no form is ruled out" },
      { anchor: "knowing.md#may", quote: "English *I think* has two uses, and only one of them is MAY.", why: "a note on English; no form is ruled out" },
      { anchor: "knowing.md#follow-up-endings-may", quote: "and many later endings reuse it", why: "the settled-to-passing grade is a reader key (overlay-grade.ts); no form is ruled out" },
      { anchor: "knowing.md#follow-up-endings-may", quote: "No ending is better than the others.", why: "advice on choosing an ending; no form is ruled out" },
      { anchor: "knowing.md#when-unsure", quote: "Sometimes you have to speak before you know every detail a sentence could carry.", why: "an introduction; no form is ruled out" },
      { anchor: "knowing.md#when-unsure", quote: "can always be left out, and then the sentence says nothing about that point", why: "the optional degree word is clause.md's rule; leaving a word out rules no form out" },
      { anchor: "knowing.md#when-unsure", quote: "If Alazun is angry and you can't tell how angry, say only that:", why: "advice before an example; no form is ruled out" },
      { anchor: "knowing.md#when-unsure", quote: "Some sets of endings have no middle.", why: "a note on other pages' ending sets; no form is ruled out" },
      { anchor: "knowing.md#live-vs-memory", quote: "Verbs have no past or future form, so these two channels also place the event in time", why: "a reading claim about LIVE and MEMORY (the time a channel gives); no form is ruled out" },
      { anchor: "knowing.md#live-vs-memory", quote: "MAY names no channel, because it gives no reason for thinking so.", why: "a reading claim; no form is ruled out" },
      { anchor: "knowing.md#live-vs-memory", quote: "LIVE covers every sense, not only sight: a sound in earshot, cold on your skin, an ache in your knee.", why: "a reading claim about LIVE; no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "The offset always dates the event, not the moment you learned about it.", why: "a reading claim (what the offset dates); no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "your later claims with no channel keep it, and they keep its offset too", why: "a reading claim, the carry of the stance family row (carry.ts); no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "Date the first sentence of a story, and the bare sentences after it happen then too", why: "a reading claim (the carried offset); no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "A date with no digits, `blrel`, is *at some date or time*", why: "a reading claim about a label; no form is ruled out" },
      { anchor: "dated-channel.md#now", quote: "Ageben has no short *now* word: give the channel an offset of zero", why: "a note on the lexicon and advice; the zero offset is backed by `channelOffsetSign`" },
      { anchor: "dated-channel.md#now", quote: "LIVE `thugem` already means *now in view*, so `zazozon thugem vowurol.` is *Azozon is walking, I can see it* with no offset.", why: "a reading claim; a missing offset rules no form out" },
    ],
    pending: [],
  },
  summaries: {
    judged: ["knowing.md", "dated-channel.md"],
    noise: [
      { anchor: "knowing.md#may", quote: "Most often `thomam` (*we'll see*).", why: "a note on which member is most used; no form is ruled out" },
      { anchor: "knowing.md#may", quote: "Matters most for painful guesses (rejection, blow, loss).", why: "advice on when to use MAY; no form is ruled out" },
      { anchor: "knowing.md#may", quote: "*I think* as a guess → MAY (test: *could be* fits in its place); *I think* as the act of thinking → verb `vevemel` (`zazozon vevemel.`).", why: "advice on translating English *I think*; no form is ruled out" },
      { anchor: "knowing.md#may", quote: "Noun `zomal` = a thought.", why: "a lexicon gloss of the root as a noun; no form rule" },
      { anchor: "knowing.md#follow-up-endings-may", quote: "None is better.", why: "advice on choosing an ending; no form is ruled out" },
      { anchor: "knowing.md#follow-up-endings-may", quote: "The order is the settled-to-passing scale (taught here first): `-l` settled (the question will be settled, not a firmer guess), `-m` the middle and most common reading, `-r` passing; later stance endings reuse it, each with its own gloss.", why: "names the scale the members' glosses follow, a memory aid (the grade is derived in code, overlay-grade.ts); no form is ruled out" },
      { anchor: "knowing.md#when-unsure", quote: "what to say when unsure.", why: "the section's topic; it states no rule" },
      { anchor: "knowing.md#when-unsure", quote: "(1) An optional word (such as degree `welazem` *very*): leave it out, and its point stays unstated: `zalazun gonumul.` claims the anger, how strong unstated.", why: "what a bare adjective claims, and advice to leave an optional word out when unsure; it rules out no form" },
      { anchor: "knowing.md#when-unsure", quote: "(2) An ending chosen from the `-l` / `-m` / `-r` set: use `-m`.", why: "advice on which ending to choose; every ending is accepted, so no form is ruled out" },
      { anchor: "knowing.md#when-unsure", quote: "On a scale such as settled-to-passing, `-m` is the middle and the likeliest value, so it's the best guess: `zazozon thomam vudurul.` (may be leaving, we'll see).", why: "the reason for the advice before it; no form is ruled out" },
      { anchor: "knowing.md#when-unsure", quote: "On a set with no middle, `-m` is the member that set's page names as the everyday one.", why: "a pointer to other pages' ending sets; no form is ruled out" },
      { anchor: "knowing.md#when-unsure", quote: "Pages that own an ending set state this for their set and link here.", why: "a note on other pages; it states no rule" },
      { anchor: "knowing.md#when-unsure", quote: "Plain `-m` stays the form when simply unsure.", why: "advice on which ending to choose; no form is ruled out" },
      { anchor: "knowing.md#ending-traits", quote: "on grammar words (stance words, pointers, pronouns) each ending brings one trait, so the ending predicts a new word's meaning.", why: "a learning aid: a trait names a pattern across readings each word's own row states, and later pages give its exceptions; no form is ruled out" },
      { anchor: "knowing.md#ending-traits", quote: "Pinned `-l`: fixed and exact; on a stance word the settled end (`thomal`), on a pointer a new one (`dwudel`).", why: "a learning aid over readings the MAY and role-pointer rows state; no form is ruled out" },
      { anchor: "knowing.md#ending-traits", quote: "Open `-m`: loose, the middle, maybe more (`thomam`); the one to say when unsure (#when-unsure).", why: "a learning aid over MAY's reading, and a pointer to #when-unsure; no form is ruled out" },
      { anchor: "knowing.md#ending-traits", quote: "Displaced `-r`, two rows: on a stance or act word, held only for now, the passing end of the settled-to-passing scale (`thomar`); on a word that refers, the content is not in this word but said earlier or left unsaid (resume `zodozer`, role pointers `zwuzer`, `zwuzur`).", why: "a learning aid over readings the MAY, resume and role-pointer rows state; no form is ruled out" },
      { anchor: "knowing.md#ending-traits", quote: "Designated `-n`: one fixed individual taken as one unit (name `zazozon`, special pronoun `zuwen`).", why: "a learning aid over readings the name and special-pronoun rows state; no form is ruled out" },
      { anchor: "knowing.md#ending-traits", quote: "Both rows of `-r` in one example: `zahelan dodozel vayebel. zodozer thomar vowurol.` A joint in the middle of a later word carries `-l` / `-m` / `-r` over unchanged, with the same trait.", why: "an example of the two `-r` readings, and a preview of later words with a joint, whose own pages state their endings; no form is ruled out" },
      { anchor: "knowing.md#ending-traits", quote: "A few later words read an ending against its trait; the page teaching each gives its reading.", why: "a pointer to later pages; no form is ruled out" },
      { anchor: "knowing.md#live-vs-memory", quote: "Nothing behind the claim → MAY (`thomam`).", why: "advice, a pointer to MAY for a claim with no channel; no form is ruled out" },
      { anchor: "knowing.md#live-vs-memory", quote: "Seeing as an act = verb `vayebel` (`zazozon thevum dunobal vayebel.` = Azozon saw a boot, as I remember); *I witnessed it* → MEMORY.", why: "a lexicon note (the verb *see*) and advice on translating English *I witnessed it*; no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "Signed: `-` earlier (`grugel`), `+` later (`gragel`): `zalazun thebam blugorum grugel vudurul.` = left three hours ago vs `zalazun thebam blugorum gragel vudurul.` = leaves in three hours.", why: "a gloss of what each sign means (earlier, later), with a pair of examples; no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "Dates the event, not the moment you learned about it.", why: "a reading claim (what the offset dates); no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "A carried channel keeps its offset → the bare sentences after it happen then too; a new offset sets a new time.", why: "a reading claim (the carried offset, the stance family's carry); no form is ruled out" },
      { anchor: "dated-channel.md#counting-from-now", quote: "Digitless `blrel` = at some date or time.", why: "a gloss of what a digitless label means; no form is ruled out" },
      { anchor: "dated-channel.md#now", quote: "The unit sets how wide *now* is: zero hours = right now (`zalazun theyom blugorum gramol vezuvel.`, `zazozon thebam blugorum gramol vozuyel.`), zero days = today (`zazozon thebam blazurom gramol vozuyel.`).", why: "a gloss of what the unit says (how wide *now* is), with examples; no form is ruled out" },
    ],
    pending: [
      { anchor: "knowing.md#may", quote: "A later plain sentence settles the guess, never contradicts it.", why: "the solver lets a later plain claim stand beside MAY (`zalazun thomam dahelan vudurul.` then `zalazun dahelan vudurul.`: no clash), but MAY's wrap (`mayChoice`) is solver code that no row field states, and no witness field checks that two claims stand together" },
    ],
  },
} satisfies GrammarFile;
