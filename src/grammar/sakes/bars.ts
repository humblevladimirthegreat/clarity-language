// The rows of bars.md (the sakes family): the comparison bars and the bar family row;
// what the engines do today (filled in P2 of grammar-tables-sakes-restrictors).
//
// Three groups. The bar slots: a stance word right before a rank join of `parser.BAR_SERIES` (`npJoinRule`,
// np-rules.ts, `LABEL: "bar"` under each role's list part; marked by `barTypeAt`, mark-context.ts), read as a `bar`
// frame nested in its fence (class key `slot:bar`). The two checks on a bar (`enforceBars`, enforce-structure.ts):
// which stance can be a bar (`isBarStance`, classify.ts) and one item against one bar; no field states either, so
// each row names its code, with a reservation row beside it for what the check rejects. The `bar` family row.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/sakes/bars.ts",
  constructions: [
    // ---- the bar: a stance word right before a rank join ----
    {
      id: "sentence.zCoordPart.bar",
      shape: "placement",
      summary: "/th/ stance word as a rank fence's bar",
      reader: "A `th-` word (or an intention `h-` word) inside a ranking bracket, right before the rank word, is what the item is ranked against: `[z-X | th-plan-itinerary | z-rank/more | b-later] | v-departure` = X leaves later than planned; a pattern there = than usual (`rank/less | g-strength` = less strong than usual); a permission there = than allowed. The same word outside the bracket covers the whole sentence.",
      slots: [{ letters: ["th", "h"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { letters: ["z"] }, min: 1, max: 1 },
          { name: "bar", slot: { letters: ["th", "h"] }, min: 1, max: 1 },
          { name: "join", slot: { letters: ["z"], set: "parser.BAR_SERIES", endings: ["l", "m"] }, min: 1, max: 1 },
        ],
      },
      at: ["beforeJoin"],
      reads: { class: "frame:bar", family: "bar", classKey: "slot:bar", reach: "nested" },
      // The realizer writes a holder-seam bar from its `slot:bar` frame's gloss and party (`th-INTUITION-Alazun`), not the
      // bar thing's stem (`barLeaf`, terms.ts).
      prefer: { realize: "barLeaf" },
      status: "allowed",
      cite: [
        { anchor: "bars.md#bars", quote: "In Ageben you write the `/th/` stance word where the second name would go, right before the rank join (`zol` in *more than*). In that place the stance word is called the **bar**." },
        { anchor: "bars.md#bars", quote: "A join closes everything before it, so the bar is inside the comparison and says what you rank against. There it doesn't give your stance on the whole sentence." },
        { anchor: "bars.md#bars", quote: "`zol` puts Azozon above the bar. Of the other rank joins, `zuol` puts the ranked item below the bar, and `zoel` puts it at the bar." },
        { anchor: "bars.md#bars", quote: "The owner covers only the bar, so the ranking is still your claim." },
        { anchor: "bars.md#bars", quote: "in the second name's place right before a rank join: the value that stance sets, what you rank against; there it is not a stance on the whole sentence" },
        { anchor: "bars.md#bars", quote: "`zuol` below the bar (`zazozon thagom zuol bral vavurol.` = earlier than planned)" },
        { anchor: "bars.md#bars", quote: "Same word after the fence = a stance on the whole claim" },
        { anchor: "bars.md#bars", quote: "Owner rule: a bar takes its owner as its stance does on a clause: a holder fused onto a channel bar; a holder word right before a PLAN or WANT bar; a `/b/` right after the bar = the source of REPORTED, the person on a say word, whose cases make a PATTERN, whose stake a sake is" },
        { anchor: "bars.md#bars", quote: "A hook and its `/b/` on the ranked item go right before the bar (`zanal em bluwen thagom zol garolem.`)." },
        { anchor: "bars.md#channel-bars", quote: "After the comparison the same word is the claim's channel again (`zazozon zol guzemel thubom.` = the sleepiest, going by the pattern)." },
        { anchor: "bars.md#channel-bars", quote: "A holder on the bar = whose expectation you rank against (`zazozon thabemalazun zol guzemel.` = than Alazun expected); it covers only the bar, the ranking is still your claim." },
        { anchor: "bars.md#sake-bars", quote: "whose stake = a `bl-` word right after the bar (`zedudal thobatham blalazun zol gohamul.`)" },
        { anchor: "bars.md#sake-bars", quote: "The same met word after the fence is about the whole claim (`zedudal zol gohamul thobatham` = the tea is the hottest, and that serves my health)" },
        { anchor: "vague-amounts.md#vague-amounts", quote: "`thubom` + a `/b/` word = than is usual for those people or things (`zazozon thubom bleyelx zol hral vowurol.` = more often than people usually do)" },
        { anchor: "vague-amounts.md#vague-amounts", quote: "`thubom` after the comparison = the channel of the whole claim (`zazozon zol hral vowurol thubom.` = Azozon walks the most often, going by the pattern)." },
      ],
      accept: [
        { text: "zazozon thagom zol bral vavurol.", teach: true },
        { text: "zazozon thagom zuol bral vavurol.", teach: true },
        { text: "zazozon thabem zol guzemel.", teach: true },
        { text: "zazozon thabemalazun zol guzemel.", teach: true },
        { text: "zazozon theyomalazun thagom zol bral vavurol.", teach: true },
        "zazozon hwuvam zol bral vavurol.",
        "zazozon thobatham zol bral vavurol.",
        { text: "zanal em bluwen thagom zol garolem.", teach: true },
        { text: "zedudal thobatham blalazun zol gohamul.", teach: true },
        "zedudal thebam blalazun zol gohamul.",
        "zedudal hwuvam blalazun zol gral.",
        "zazozon thubom blalazun zol guzemel.",
        { text: "zazozon thubom bleyelx zol hral vowurol.", teach: true },
      ],
      reject: [{ text: "zanal thagom em bluwen zol garolem.", rejection: "joinlessRun" }],
      differ: [
        ["zazozon thagom zol bral vavurol.", "zazozon zol bral vavurol thagom."],
        ["zazozon thagom zol bral vavurol.", "zazozon thagom zuol bral vavurol."],
        ["zazozon thubom zol guzemel.", "zazozon zol guzemel thubom."],
        ["zedudal thobatham zol gohamul.", "zedudal zol gohamul thobatham."],
        ["zazozon thabem zol guzemel.", "zazozon thabemalazun zol guzemel."],
        ["zazozon thubom zol hral vowurol.", "zazozon zol hral vowurol thubom."],
      ],
    },
    {
      id: "sentence.dCoordPart.bar",
      shape: "placement",
      summary: "/th/ stance word as a rank fence's bar",
      reader: "A `th-` word (or an intention `h-` word) inside a ranking bracket, right before the rank word, is what the item is ranked against: `[z-X | th-plan-itinerary | z-rank/more | b-later] | v-departure` = X leaves later than planned; a pattern there = than usual (`rank/less | g-strength` = less strong than usual); a permission there = than allowed. The same word outside the bracket covers the whole sentence.",
      slots: [{ letters: ["th", "h"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { letters: ["d"] }, min: 1, max: 1 },
          { name: "bar", slot: { letters: ["th", "h"] }, min: 1, max: 1 },
          { name: "join", slot: { letters: ["d"], set: "parser.BAR_SERIES", endings: ["l", "m"] }, min: 1, max: 1 },
        ],
      },
      at: ["beforeJoin"],
      reads: { class: "frame:bar", family: "bar", classKey: "slot:bar", reach: "nested" },
      status: "allowed",
      cite: [
        { anchor: "bars.md#bars", quote: "The fence can rank an object or a recipient the same way. Its join then starts with that role's letter, `dol` or `bol`, and the scale word follows the join as usual: `gral` for an amount, `hral` for how often." },
        { anchor: "bars.md#bars", quote: "The open `-m` forms of the rank joins take a bar too." },
        { anchor: "bars.md#bars", quote: "An [intention adverb](/can-and-cant#intention-adverbs) that sets a level can be the bar in the same place." },
        { anchor: "bars.md#bars", quote: "`zoel` at the bar (`zazozon dodelx thagom doel gral vozedal.` = as many strawberries as planned); the open `-m` joins work too (`doem` = about as many as planned)" },
        { anchor: "bars.md#bars", quote: "Object or recipient fence the same way (`zazozon dodelx thagom dol gral vozedal.`, `zazozon vezuyol balazun thagom bol hral.`)." },
      ],
      accept: [
        { text: "zazozon dodelx thagom dol gral vozedal.", teach: true },
        { text: "zazozon dodelx thagom doel gral vozedal.", teach: true },
        "zazozon dodelx thagom doem gral vozedal.",
        { text: "zazozon dodelx hodaxal doel gral vozedal.", teach: true },
      ],
      reject: [],
    },
    {
      id: "sentence.bCoordPart.bar",
      shape: "placement",
      summary: "/th/ stance word as a rank fence's bar",
      reader: "A `th-` word (or an intention `h-` word) inside a ranking bracket, right before the rank word, is what the item is ranked against: `[z-X | th-plan-itinerary | z-rank/more | b-later] | v-departure` = X leaves later than planned; a pattern there = than usual (`rank/less | g-strength` = less strong than usual); a permission there = than allowed. The same word outside the bracket covers the whole sentence.",
      slots: [{ letters: ["th", "h"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { letters: ["b"] }, min: 1, max: 1 },
          { name: "bar", slot: { letters: ["th", "h"] }, min: 1, max: 1 },
          { name: "join", slot: { letters: ["b"], set: "parser.BAR_SERIES", endings: ["l", "m"] }, min: 1, max: 1 },
        ],
      },
      at: ["beforeJoin"],
      reads: { class: "frame:bar", family: "bar", classKey: "slot:bar", reach: "nested" },
      status: "allowed",
      cite: [
        { anchor: "bars.md#bars", quote: "The fence can rank an object or a recipient the same way. Its join then starts with that role's letter, `dol` or `bol`, and the scale word follows the join as usual: `gral` for an amount, `hral` for how often." },
        { anchor: "bars.md#bars", quote: "Object or recipient fence the same way (`zazozon dodelx thagom dol gral vozedal.`, `zazozon vezuyol balazun thagom bol hral.`)." },
      ],
      accept: [{ text: "zazozon vezuyol balazun thagom bol hral.", teach: true }],
      reject: [],
    },

    // ---- which stance can be a bar (`isBarStance`, classify.ts; raised by `enforceBars`) ----
    // A stance that sets a value: an evidential, former-climate, notional, PLAN, WANT or ability overlay, a say word
    // answering `a` or `o`, a met sake with no horizon, a holder on one of those, a content root on `/th/`. No slot
    // states it over several sets plus the say answer and the sake stance (run-state R3, Fields).
    {
      id: "barKind",
      shape: "predicate",
      rejection: "barKind",
      predicate: "isBarStance",
      status: "allowed",
      message: "a bar is a stance that sets a value: a met sake, a channel, FORMER, NOTIONAL, PLAN, WANT, ability, permission, requirement, consent, or a speaker attitude",
      cite: [
        { anchor: "bars.md#bars", quote: "A stance that sets a value, in the second name's place right before `zol`, `zuol` or `zoel`, is the bar." },
        { anchor: "bars.md#bars", quote: "A stance that sets no value can't be a bar." },
        { anchor: "bars.md#bars", quote: "None of them fixes a level to rank against." },
        { anchor: "bars.md#channel-bars", quote: "MAY sets [no value](#bars), so it is never a bar." },
        { anchor: "bars.md#sake-bars", quote: "Of the sake words, only a met one stands for what the sake needs. An unmet word (`thu`), a word of advice (`the`) and a motive word (`tho`) set no level, so none of them can be a bar." },
        { anchor: "bars.md#bars", quote: "a stance that sets a value, in the second name's place before `zol` / `zuol` / `zoel`, is the bar" },
        { anchor: "bars.md#channel-bars", quote: "a channel right before the rank join = the comparison's bar: what that channel led you to expect, not how you know the claim (`zazozon thubom zol guzemel.` = sleepier than usual)." },
        { anchor: "bars.md#channel-bars", quote: "Bars: `thugem` LIVE *than it looks* (`zanal thugem zol garolem.`), `thevum` MEMORY *than I remember*, `thubom` PATTERN *than usual*, `theyom` CLUES *than calculated*, `thebam` REPORTED *than advertised* / *than the stories say* (`zanal thebam zol garolem.`), `thabem` INTUITION *than I expected* (`zazozon thabem zol guzemel.`)." },
        { anchor: "bars.md#channel-bars", quote: "MAY gives no expected value → cannot be a bar." },
        { anchor: "bars.md#sake-bars", quote: "*enough* / *too* = a met sake word on `/th/` as the bar right before a rank join: it stands for what that sake needs, and the join compares the amount with it." },
        { anchor: "bars.md#sake-bars", quote: "`zoel` reaches it = *enough* (`zedudal thudatham zoel gral vuzuvem.`); `zol` past it = *too much* (`zedudal thudatham zol gral vuzuvem.`); `zuol` short of it = *not enough* (`zedudal thudatham zuol gral vuzuvem.`)." },
        { anchor: "bars.md#sake-bars", quote: "Only a met sake word is a bar: an unmet (`thu`), advice (`the`) or motive (`tho`) word sets no level." },
        { anchor: "bars.md#sake-bars", quote: "The bar keeps its time-horizon ending = how long the payoff has to last" },
        { anchor: "bars.md#sake-bars", quote: "A quality as the scale → *ADJ enough* / *too ADJ* (`zedudal thudatham zoel gohamul.`, `zedudal thudatham zol gohamul.`)." },
        { anchor: "vague-amounts.md#vague-amounts", quote: "Than usual → PATTERN `thubom`: `zogozelx thubom zol gral vuzuvem.` = there are many cats (more than usual), `zuol` = few (`zogozelx thubom zuol gral vuzuvem.`); `zazozon thubom zol hral vowurol.` = often, `zuol` = rarely; `zazozon thubom zol bral vavurol.` = late, `zuol` = early." },
        { anchor: "vague-amounts.md#vague-amounts", quote: "Against a need or a limit → a met sake bar (`thudatham`): `zol` too much (`zedudal thudatham zol gral vuzuvem.`), `zoel` enough (`zedudal thudatham zoel gral vuzuvem.`), `zuol` not enough; with `bral`, `zol` too late, `zuol` too early (*too soon*) (`zazozon thudatham zuol bral vavurol.`)." },
      ],
      accept: [
        { text: "zazozon thagom zol bral vavurol.", teach: true },
        { text: "zazozon thabem zol guzemel.", teach: true },
        "zazozon thobatham zol bral vavurol.",
        "zazozon hwuvam zol bral vavurol.",
        { text: "zazozon dodelx hodaxal doel gral vozedal.", teach: true },
        { text: "zedudal thudatham zoel gral vuzuvem.", teach: true },
        { text: "zazozon thubom zol guzemel.", teach: true },
        { text: "zanal thugem zol garolem.", teach: true },
        { text: "zanal thebam zol garolem.", teach: true },
        "zanal thevum zol garolem.",
        "zanal theyom zol garolem.",
        { text: "zedudal thudatham zol gral vuzuvem.", teach: true },
        { text: "zedudal thudatham zuol gral vuzuvem.", teach: true },
        { text: "zedudal thudathal zoel gral vuzuvem.", teach: true },
        { text: "zedudal thudathar zoel gral vuzuvem.", teach: true },
        { text: "zedudal thudatham zoel gohamul.", teach: true },
        { text: "zedudal thudatham zol gohamul.", teach: true },
        { text: "zogozelx thubom zuol gral vuzuvem.", teach: true },
        { text: "zazozon thubom zol hral vowurol.", teach: true },
        { text: "zazozon thubom zol bral vavurol.", teach: true },
        { text: "zazozon thudatham zuol bral vavurol.", teach: true },
      ],
      reject: [
        { text: "zazozon thomal zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon hwuvul zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thobathum zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thobathem zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thobathom zol bral vavurol.", rejection: "barKind" },
      ],
    },
    {
      id: "reserved.barKind", cite: [{ anchor: "bars.md#bars", quote: "A stance that sets no value is never a bar (MAY, a cause or condition hinge, ATTEMPT, a ban, *their call*; of the sake words only a met one is a bar, #sake-bars)." }],
      shape: "predicate",
      rejection: "barKind",
      predicate: "isBarStance",
      status: "open",
      note: "A stance that sets no value as a bar: clause hinges, MAY, MIRATIVE, DECISION, ATTEMPT, RESIDUE, CAUSE, a say word's no or *their call*, and an unmet, prescription or motive sake word. None sets a level to rank against: a decision or an attempt commits to an act, a ban or a refusal only says no, *their call* sets nothing, and of the sake words only a met one stands for what the sake needs.",
      advice: "*Than decided* is PLAN (`thagom`).",
      site: "bars.md#bars",
      accept: ["zazozon thagom zol bral vavurol."],
      reject: [
        { text: "zazozon hwuvul zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon hwudum zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon hwuvem zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thomal zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon themem zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thogel zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thewom zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thohem zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon howam zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thobathum zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thobathem zol bral vavurol.", rejection: "barKind" },
        { text: "zazozon thobathom zol bral vavurol.", rejection: "barKind" },
      ],
    },

    // ---- one item against one bar (`enforceBars`, enforce-structure.ts) ----
    // After every bar passed `barKind`: at most one bar, and with a bar at most one other item in the list part. A
    // holder word right before a PLAN or WANT bar is folded into that bar (`barItems`, sentence-build.ts), so it is no
    // item. No count reads `listPart` or picks out a bar item (run-state R3, Fields).
    {
      id: "barCount",
      shape: "predicate",
      rejection: "barCount",
      predicate: "enforceBars",
      status: "allowed",
      message: "a rank fence ranks one item against one bar; with a bar there is no second comparee, noun or bar",
      cite: [
        { anchor: "bars.md#bars", quote: "A bar fence ranks one item against one bar: with a bar, there is no second name and no second bar." },
        { anchor: "bars.md#bars", quote: "A bar takes its owner the way its stance does on a clause." },
        { anchor: "bars.md#bars", quote: "So a holder word right before a PLAN or WANT bar is not a second bar: it is that bar's owner" },
        { anchor: "bars.md#bars", quote: "one item against one bar: no second name, no second bar" },
        { anchor: "bars.md#bars", quote: "So a holder word right before a PLAN or WANT bar is no second bar (`zazozon theyomalazun thagom zol bral vavurol.` = later than Alazun planned)." },
      ],
      accept: [{ text: "zazozon thagom zol bral vavurol.", teach: true }, { text: "zazozon theyomalazun thagom zol bral vavurol.", teach: true }, "zazozon thagom zol bral vavurol thagom."],
      // The holder word makes the plan Alazun's: the bar reads with a holder frame inside it.
      differ: [["zazozon theyomalazun thagom zol bral vavurol.", "zazozon thagom zol bral vavurol."]],
      reject: [
        { text: "zazozon thagom thubom zol bral vavurol.", rejection: "barCount" },
        { text: "zazozon zalazun thagom zol bral vavurol.", rejection: "barCount" },
      ],
    },
    {
      id: "reserved.barCount",
      shape: "predicate",
      rejection: "barCount",
      predicate: "enforceBars",
      status: "open",
      note: "A bar fence ranks one item against one bar, so a second item has nothing to rank against. A holder word right before a PLAN or WANT bar is that bar's holder and no second comparee; a holder word before any other bar, or after the bar, is still a second bar.",
      advice: "Put a second comparee in its own sentence.",
      site: "bars.md#bars",
      accept: ["zazozon theyomalazun thagom zol bral vavurol."],
      reject: [
        { text: "zazozon thagom thubom zol bral vavurol.", rejection: "barCount" },
        { text: "zazozon zalazun thagom zol bral vavurol.", rejection: "barCount" },
        { text: "zazozon thagom theyomalazun zol bral vavurol.", rejection: "barCount" },
        { text: "zazozon theyomalazun thubom zol bral vavurol.", rejection: "barCount" },
      ],
    },
  ],
  families: [
    {
      family: "bar",
      anchor: "bars.md#bars",
      // `bar` has no profile (`PROFILE_TABLE`, scope-profiles.ts): `seat` and `order` are required and read by nothing.
      traits: { reach: "operand", order: "none", layer: "claim", owner: "view" },
      // Never in a pair (interpreter.md); `NEVER_PAIRS` (scope.ts, equal.ts) is still a literal that reads no row
      // (run-state R3, Fields).
      never: true,
      // The bar form's own reach (`nested`) is the engine's; its badge takes the ranking it sits in, so the member
      // states it (trait-badge.ts `badgeHeadings`).
      members: [{ id: "bar", keys: ["slot:bar"], anchor: "bars.md#bars", traits: { reach: "operand" } }],
      forms: [{ key: "slot:bar", reach: "nested", anchor: "bars.md#bars", note: "Inside the rank fence: covers only the ranking, so it nests (rule 2) and is never in a pair. A holder word right before a PLAN or WANT bar (`theyomalazun thalom`) is a holder frame in the bar frame's `inner`, with its host stance nested in it as after `uom`; no holder frame reaches the clause" }],
      boundaryColumn: "outerFrames",
      // A `/th/` word drops from a short reply (read-reply.ts `carries`; read from the code, not probed).
      inShortReply: "dropped",
    },
  ],
  prose: {
    judged: ["bars.md"],
    noise: [
      {
        anchor: "bars.md#bars",
        quote: "English *more than planned* and *later than planned* rank one thing against a value that a stance sets: the plan sets how much and when, and no second person is in the comparison.",
        why: "It explains the English comparison; it states no rule on forms.",
      },
    ],
    pending: [
      {
        anchor: "bars.md#channel-bars",
        quote: "With no holder the expectation is yours:",
        why: "Whose expectation a bar with no holder ranks against is a reading that no row field states.",
      },
    ],
  },
  summaries: {
    judged: ["bars.md"],
    noise: [
      { anchor: "bars.md#bars", quote: "A name before the rank join = someone you rank against (`zazozon zalazun zol guzemel`).", why: "It contrasts the ordinary comparison of two names, which comparatives.md teaches; no form is ruled out." },
      { anchor: "bars.md#channel-bars", quote: "*Than scheduled* = the PLAN bar `thagom`.", why: "It maps an English phrasing onto the PLAN bar, a form the bar rows accept; no form is ruled out." },
      { anchor: "bars.md#sake-bars", quote: "Sake not named → the unspecified sake `uda` (`thudatham`).", why: "It says which sake word to write when no sake is named; every met sake word is accepted as a bar, so no form is ruled out." },
    ],
    pending: [],
  },
} satisfies GrammarFile;
