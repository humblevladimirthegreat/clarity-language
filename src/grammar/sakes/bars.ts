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
      id: "sentence.subjectCoordPart.bar",
      shape: "placement",
      summary: "/th/ stance word as a rank fence's bar",
      reader: {
        prompt: "A `th-` word (or an intention `h-` word) inside a ranking bracket, right before the rank word, is what the item is ranked against: `[z-X | th-plan-itinerary | z-rank/more | b-later] | v-departure` = X leaves later than planned; a pattern there = than usual (`rank/less | g-strength` = less strong than usual); a permission there = than allowed. The same word outside the bracket covers the whole sentence.",
        says: [
          { anchor: "vague-amounts.md#vague-amounts", says: "The bar is never dropped: single-item `zogozelx zol gral` = the most cats (a superlative).", name: "bar-is-never" },
          { anchor: "stance-bars.md#who-sets-the-bar", says: "On a rank join an event root on `/ɡ/` = the scale, how well the act goes." },
          { anchor: "stance-bars.md#ranking-a-kind", says: "Open `zuam` = people of that kind, as a rule.", name: "open-people-of" },
          { anchor: "stance-bars.md#ranking-a-kind", says: "`zazozon thubom zol hral vabezum.` = Azozon makes mistakes more often than usual vs `zuam gwuzadamul thubom zol hral vabezum.` = tired people make mistakes more often than usual.", name: "azozon-makes-mistakes" },
        ],
      },
      slots: [{ roles: ["stance", "adverb"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { roles: ["subject"] }, min: 1, max: 1 },
          { name: "bar", slot: { roles: ["stance", "adverb"] }, min: 1, max: 1 },
          { name: "join", slot: { roles: ["subject"], set: "parser.BAR_SERIES", endings: ["concrete", "abstract"] }, min: 1, max: 1 },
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
        { anchor: "bars.md#channel-bars", quote: "Right before the rank join, as a comparison's [bar](#bars), the channel stands for that expectation, not for how you know the claim." },
        { anchor: "bars.md#sake-bars", quote: "In Ageben the need is a sake, and you write a met sake word on `/th/` as the [bar](#bars) right before a rank join." },
        { anchor: "vague-amounts.md#vague-amounts", quote: "Ageben always names what you measure against. That is a [bar](bars.md#bars), right before the rank join." },
        { anchor: "stance-bars.md#ranking-a-kind", quote: "To rank one kind against another, keep one kind as the item and put the other in the PATTERN bar's `/b/`." },
        { anchor: "stance-bars.md#who-sets-the-bar", quote: "You name them with a `/b/` word after the bar, and by the [owner rule](/bars#bars) that `/b/` works as it does on the clause." },
        { anchor: "stance-bars.md#which-bar", quote: "In Ageben each one is a [bar](/bars#bars), the stance word right before the rank join, and the bar rule you learned there says which stances can be one." },
        { anchor: "stance-bars.md#which-bar", quote: "After the comparison, the same word is a stance on the whole claim again, as with [any bar](/bars#bars), and here that stance is how you know it." },
      ],
      agentText: [
        { anchor: "bars.md#bars", says: "bar = a `/th/` stance word, or an intention adverb on `/h/` that sets a level (`zazozon dodelx hodaxal doel gral vozedal.` = as many strawberries as possible), in the second name's place right before a rank join: the value that stance sets, what you rank against; there it is not a stance on the whole sentence.", name: "bar-stance-word" },
        { anchor: "bars.md#bars", says: "`zazozon thagom zol bral vavurol.` = later than planned; `zuol` below the bar (`zazozon thagom zuol bral vavurol.` = earlier than planned); `zoel` at the bar (`zazozon dodelx thagom doel gral vozedal.` = as many strawberries as planned); the open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} joins work too (`doem` = about as many as planned); the bar keeps its own ending.", name: "later-than-planned" },
        { anchor: "bars.md#bars", says: "Same word after the fence = a stance on the whole claim, and one ranked name = a superlative: `zazozon zol bral vavurol thagom.` = I plan for Azozon to arrive last.", name: "same-word-after" },
        { anchor: "bars.md#bars", says: "Owner rule: a bar takes its owner as its stance does on a clause: a holder fused onto a channel bar; a holder word right before a PLAN or WANT bar; a `/b/` right after the bar = the source of REPORTED, the person on a say word, whose cases make a PATTERN, whose stake a sake is; the owner covers only the bar, the ranking stays yours.", name: "owner-rule-bar" },
        { anchor: "bars.md#bars", says: "A hook and its `/b/` on the ranked item go right before the bar (`zanal em bluwen thagom zol garolem.`).", name: "hook-and-its" },
        { anchor: "bars.md#channel-bars", says: "After the comparison the same word is the claim's channel again (`zazozon zol guzemel thubom.` = the sleepiest, going by the pattern).", name: "after-comparison-same" },
        { anchor: "bars.md#channel-bars", says: "A holder on the bar = whose expectation you rank against (`zazozon thabemalazun zol guzemel.` = than Alazun expected); it covers only the bar, the ranking is still your claim.", name: "holder-on-bar" },
        { anchor: "bars.md#sake-bars", says: "A named sake = which need sets the limit (`zedudal thobatham zol gohamul.` = too hot to be safe); whose stake = a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the bar (`zedudal thobatham blalazun zol gohamul.`).", name: "named-sake-which" },
        { anchor: "bars.md#sake-bars", says: "Time scale: *too late* `zazozon thudatham zol bral vavurol.`, *too early* `zazozon thudatham zuol bral vavurol.` The same met word after the fence is about the whole claim (`zedudal zol gohamul thobatham` = the tea is the hottest, and that serves my health).", name: "time-scale-too" },
        { anchor: "vague-amounts.md#vague-amounts", says: "`thubom` with no `/b/` = than usual for the same person or thing, or the usual case in the situation; `thubom` + a `/b/` word = than is usual for those people or things (`zazozon thubom bleyelx zol hral vowurol.` = more often than people usually do).", name: "with-no-than" },
        { anchor: "vague-amounts.md#vague-amounts", says: "`thubom` after the comparison = the channel of the whole claim (`zazozon zol hral vowurol thubom.` = Azozon walks the most often, going by the pattern).", name: "after-comparison-channel" },
        { anchor: "stance-bars.md#which-bar", says: "bar = a stance word in the second name's place before a rank join, standing for the value that stance sets; any stance that sets a value can be one, with its own endings and meaning.", name: "bar-stance-word" },
        { anchor: "stance-bars.md#which-bar", says: "`zazozon thevum zol gelazem.` = bigger than I remember; after the comparison the same word is a stance on the claim: `zazozon zol gelazem thevum.` = the biggest, as I remember.", name: "bigger-than-i" },
        { anchor: "stance-bars.md#who-sets-the-bar", says: "the bar's `/b/` works as on the clause.", name: "bar-s-works" },
        { anchor: "stance-bars.md#who-sets-the-bar", says: "REPORTED → the source (`zanal thebam blalazun zuol gagebem.` = than Alazun said).", name: "reported-source-than" },
        { anchor: "stance-bars.md#who-sets-the-bar", says: "A say word over the act (`hwuvom`, `hwuvam`) → the person who demands or grants (`zohahal hwuvom blalazun zoel gabobem.` = as strong as Alazun demands; `zedudal hwuvam blalazun zol gral.` = more tea than Alazun allows).", name: "say-word-over" },
        { anchor: "stance-bars.md#who-sets-the-bar", says: "PATTERN → whose cases set the pattern, the population compared against (`zazozon thubom blwozeluyolx zol gozuyel.` = sings well for a learner); no `/b/` → the ranked item's own usual level, or the usual case in the situation (`zazozon thubom zol gozuyel.`).", name: "pattern-whose-cases" },
        { anchor: "stance-bars.md#ranking-a-kind", says: "One kind against another: one kind as the item, the other in the PATTERN bar's `/b/` (`zuam gwuzunuvem thubom bleyelx gadamum zol hemebom vuzubal.` = rested people work more successfully than exhausted people)." },
        { anchor: "bars.md#bars", says: "A name before the rank join = someone you rank against (`zazozon zalazun zol guzemel`).", name: "near-miss" },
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
        { text: "zedudal hwuvam blalazun zol gral.", teach: true },
        "zazozon thubom blalazun zol guzemel.",
        { text: "zazozon thubom bleyelx zol hral vowurol.", teach: true },
        { text: "zuam gwuzunuvem thubom bleyelx gadamum zol hemebom vuzubal.", teach: true },
        { text: "zohahal hwuvom blalazun zoel gabobem.", teach: true },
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
      choose: [
        { anchor: "bars.md#channel-bars", picks: [{ form: "the PLAN bar `thagom`", when: "*than scheduled*" }] },
        { anchor: "bars.md#sake-bars", picks: [{ form: "the unspecified sake `uda` (`thudatham`)", when: "the sake is not named" }] },
      ],
    },
    {
      id: "sentence.objectCoordPart.bar",
      shape: "placement",
      summary: "/th/ stance word as a rank fence's bar",
      reader: "A `th-` word (or an intention `h-` word) inside a ranking bracket, right before the rank word, is what the item is ranked against: `[z-X | th-plan-itinerary | z-rank/more | b-later] | v-departure` = X leaves later than planned; a pattern there = than usual (`rank/less | g-strength` = less strong than usual); a permission there = than allowed. The same word outside the bracket covers the whole sentence.",
      slots: [{ roles: ["stance", "adverb"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { roles: ["object"] }, min: 1, max: 1 },
          { name: "bar", slot: { roles: ["stance", "adverb"] }, min: 1, max: 1 },
          { name: "join", slot: { roles: ["object"], set: "parser.BAR_SERIES", endings: ["concrete", "abstract"] }, min: 1, max: 1 },
        ],
      },
      at: ["beforeJoin"],
      reads: { class: "frame:bar", family: "bar", classKey: "slot:bar", reach: "nested" },
      status: "allowed",
      cite: [
        { anchor: "bars.md#bars", quote: "The fence can rank an object or a recipient the same way. Its join then starts with that role's letter, `dol` or `bol`, and the scale word follows the join as usual: `gral` for an amount, `hral` for how often." },
        { anchor: "bars.md#bars", quote: "The open `-m` forms of the rank joins take a bar too." },
        { anchor: "bars.md#bars", quote: "An [intention adverb](/can-and-cant#intention-adverbs) that sets a level can be the bar in the same place." },
      ],
      agentText: [
        { anchor: "bars.md#bars", saidBy: "sentence.subjectCoordPart.bar#later-than-planned" },
        { anchor: "bars.md#bars", says: "Object or recipient fence the same way (`zazozon dodelx thagom dol gral vozedal.`, `zazozon vezuyol balazun thagom bol hral.`)." },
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
      id: "sentence.extraNounCoordPart.bar",
      shape: "placement",
      summary: "/th/ stance word as a rank fence's bar",
      reader: "A `th-` word (or an intention `h-` word) inside a ranking bracket, right before the rank word, is what the item is ranked against: `[z-X | th-plan-itinerary | z-rank/more | b-later] | v-departure` = X leaves later than planned; a pattern there = than usual (`rank/less | g-strength` = less strong than usual); a permission there = than allowed. The same word outside the bracket covers the whole sentence.",
      slots: [{ roles: ["stance", "adverb"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "bar", slot: { roles: ["stance", "adverb"] }, min: 1, max: 1 },
          { name: "join", slot: { roles: ["extraNoun"], set: "parser.BAR_SERIES", endings: ["concrete", "abstract"] }, min: 1, max: 1 },
        ],
      },
      at: ["beforeJoin"],
      reads: { class: "frame:bar", family: "bar", classKey: "slot:bar", reach: "nested" },
      status: "allowed",
      cite: [
        { anchor: "bars.md#bars", quote: "The fence can rank an object or a recipient the same way. Its join then starts with that role's letter, `dol` or `bol`, and the scale word follows the join as usual: `gral` for an amount, `hral` for how often." },
      ],
      agentText: [
        { anchor: "bars.md#bars", saidBy: "sentence.objectCoordPart.bar" },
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
        { anchor: "vague-amounts.md#vague-amounts", quote: "To choose the bar, ask what you measure against: `thubom` for more or less than usual, and a sake bar for more or less than is needed." },
        { anchor: "stance-bars.md#which-bar", quote: "By that rule, any other stance that sets a value can be the bar too, with its own endings and meaning." },
        { anchor: "stance-bars.md#limits-and-hopes", quote: "Only these stances set a value. A [cause or condition hinge](/causation), [MAY](/knowing#may), [MIRATIVE](/mirative#mirative), [DECISION](/want-and-decide#decision), and [ATTEMPT](/try#trying) do not, so none of them is a bar." },
        { anchor: "stance-bars.md#limits-and-hopes", quote: "A requirement as the bar is the demand, and a tie meets it. A permission is the limit, and rank `zol` goes over it." },
      ],
      agentText: [
        { anchor: "bars.md#bars", says: "The rule: a stance that sets a value, in the second name's place before `zol` / `zuol` / `zoel`, is the bar; it keeps its endings; after the fence it is a clause stance again; one item against one bar: no second name, no second bar." },
        { anchor: "bars.md#channel-bars", says: "a channel right before the rank join = the comparison's bar: what that channel led you to expect, not how you know the claim (`zazozon thubom zol guzemel.` = sleepier than usual).", name: "channel-right-before" },
        { anchor: "bars.md#channel-bars", says: "Bars: `thugem` LIVE *than it looks* (`zanal thugem zol garolem.`), `thevum` MEMORY *than I remember*, `thubom` PATTERN *than usual*, `theyom` CLUES *than calculated*, `thebam` REPORTED *than advertised* / *than the stories say* (`zanal thebam zol garolem.`), `thabem` INTUITION *than I expected* (`zazozon thabem zol guzemel.`).", name: "bars-live-than" },
        { anchor: "bars.md#channel-bars", says: "MAY gives no expected value → cannot be a bar.", name: "may-gives-no" },
        { anchor: "bars.md#sake-bars", says: "*enough* / *too* = a met sake word on `/th/` as the bar right before a rank join: it stands for what that sake needs, and the join compares the amount with it.", name: "enough-too-met" },
        { anchor: "bars.md#sake-bars", says: "`zoel` reaches it = *enough* (`zedudal thudatham zoel gral vuzuvem.`); `zol` past it = *too much* (`zedudal thudatham zol gral vuzuvem.`); `zuol` short of it = *not enough* (`zedudal thudatham zuol gral vuzuvem.`).", name: "reaches-it-enough" },
        { anchor: "bars.md#sake-bars", says: "Only a met sake word is a bar: an unmet (`thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close}), advice (`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}) or motive (`tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back}) word sets no level.", name: "only-met-sake" },
        { anchor: "bars.md#sake-bars", says: "The bar keeps its time-horizon ending = how long the payoff has to last: `thudathal` *enough to last* (`zedudal thudathal zoel gral vuzuvem.`), `thudatham` *enough* (the one to use when unsure), `thudathar` *enough for now* (`zedudal thudathar zoel gral vuzuvem.`).", name: "bar-keeps-its" },
        { anchor: "bars.md#sake-bars", says: "A quality as the scale → *ADJ enough* / *too ADJ* (`zedudal thudatham zoel gohamul.`, `zedudal thudatham zol gohamul.`).", name: "quality-as-scale" },
        { anchor: "vague-amounts.md#vague-amounts", says: "Than usual → PATTERN `thubom`: `zogozelx thubom zol gral vuzuvem.` = there are many cats (more than usual), `zuol` = few (`zogozelx thubom zuol gral vuzuvem.`); `zazozon thubom zol hral vowurol.` = often, `zuol` = rarely; `zazozon thubom zol bral vavurol.` = late, `zuol` = early.", name: "than-usual-pattern" },
        { anchor: "vague-amounts.md#vague-amounts", says: "Against a need or a limit → a met sake bar (`thudatham`): `zol` too much (`zedudal thudatham zol gral vuzuvem.`), `zoel` enough (`zedudal thudatham zoel gral vuzuvem.`), `zuol` not enough; with `bral`, `zol` too late, `zuol` too early (*too soon*) (`zazozon thudatham zuol bral vavurol.`).", name: "against-need-or" },
        { anchor: "stance-bars.md#which-bar", saidBy: "sentence.subjectCoordPart.bar#bar-stance-word" },
        { anchor: "stance-bars.md#which-bar", says: "Bars: met sake (`thudatham`, `thobatham`) what the sake needs; a channel (`thugem`, `thevum`, `thubom`, `theyom`, `thebam`, `thabem`) what that source led you to expect; FORMER `helam` how it used to be (also *increasingly*); NOTIONAL `theyum` the imagined case; PLAN `thagom`; WANT `thalol` / `thalom` / `thalor` the level wanted; ABIL `hodaxal`; requirement `hwuvol` / `hwuvom` / `hwuvor`; permission `hwuval` / `hwuvam` / `hwuvar`; consent `hwudam`; speaker attitude `theguyom`, `thewemum`.", name: "bars-met-sake" },
        { anchor: "stance-bars.md#which-bar", says: "The ending keeps its job: channel = evidence strength, each ending its trait (knowing.md#ending-traits): pinned `thubol` = than they reliably are (`zazozon thubol zol guzemel.`), open `thubom` = than usual (`zazozon thubom zol guzemel.`), displaced `thubor` = than the few cases so far; WANT = how long the wanting lasts, `thalom` when unsure.", name: "ending-keeps-its" },
        { anchor: "stance-bars.md#limits-and-hopes", says: "ABIL: `oda` as the bar = the limit of what can be done; a tie against `hodaxal` = *as … as possible* (`zalazun hodaxal zoel hadurom vowurol.`); the ability vowel = how fixed the limit is: `zubobal hodaxol zol gral.` = the job is more than can be done for now, `zubobal hodaxul zol gral.` = more than could ever be done.", name: "abil-as-bar" },
        { anchor: "stance-bars.md#limits-and-hopes", says: "Requirement as the bar = the demand, a tie meets it (`zohahal hwuvol zoel gabobem.`); permission = the limit, `zol` goes over it (`zedudal hwuval zol gral.`).", name: "requirement-as-bar" },
        { anchor: "stance-bars.md#limits-and-hopes", says: "The say word's ending says whose say, as on a sentence: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} a rule, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a person said so, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} custom or what is tolerated (`zohahal hwuvor zoel gabobem.` = as strong as is customary; `hwuvar` = than tolerated).", name: "say-word-s" },
        { anchor: "stance-bars.md#limits-and-hopes", says: "Consent `hwudam` = the agreed terms (`zedudal hwudam zol gral.` = more tea than agreed).", name: "consent-agreed-terms" },
        { anchor: "stance-bars.md#limits-and-hopes", says: "Speaker attitude as the bar = the case hoped for or feared (`zanal theguyom zol gagebem.`, `zanal thewemum zuol gagebem.`).", name: "speaker-attitude-as" },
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
        { text: "zubobal hodaxul zol gral.", teach: true },
        { text: "zubobal hodaxol zol gral.", teach: true },
        { text: "zalazun hodaxal zoel hadurom vowurol.", teach: true },
        { text: "zanal thewemum zuol gagebem.", teach: true },
        { text: "zanal theguyom zol gagebem.", teach: true },
        { text: "zedudal hwudam zol gral.", teach: true },
        { text: "zedudal hwuval zol gral.", teach: true },
        { text: "zohahal hwuvor zoel gabobem.", teach: true },
        { text: "zohahal hwuvol zoel gabobem.", teach: true },
        { text: "zazozon thubol zol guzemel.", teach: true },
        "zazozon helam zol guzemel.",
        "zazozon theyum zol guzemel.",
        "zanal thalol zuol garolem.",
        "zanal thalom zuol garolem.",
        "zanal thalor zuol garolem.",
        "zazozon thubor zol guzemel.",
        "zohahal hwuvom zoel gabobem.",
        "zedudal hwuvar zol gral.",
      ],
      differ: [
        ["zazozon thubol zol guzemel.", "zazozon thubom zol guzemel."],
        ["zazozon thubor zol guzemel.", "zazozon thubom zol guzemel."],
        ["zanal thalol zuol garolem.", "zanal thalom zuol garolem."],
        ["zohahal hwuvol zoel gabobem.", "zohahal hwuvor zoel gabobem."],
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
      id: "reserved.barKind",
      cite: [
        { anchor: "bars.md#bars", quote: "A stance that sets no value can't be a bar. MAY weighs how sure you are, a cause or condition hinge gives a reason, ATTEMPT commits to an act, and a ban or *their call* on a [say word](/permission-consent#say-words) says who may act." },
        { anchor: "stance-bars.md#limits-and-hopes", quote: "Only these stances set a value." },
        { anchor: "stance-bars.md#limits-and-hopes", quote: "A want sets the level wanted, but a decision or an attempt commits to an act and sets no level, so *more than decided* is the [plan](/intention#plan-predict) bar `thagom`: `zazozon thagom zol bral vavurol.` *Azozon arrives later than planned* is also how you say *later than decided*." },
      ],
      agentText: [
        { anchor: "bars.md#bars", says: "A stance that sets no value is never a bar (MAY, a cause or condition hinge, ATTEMPT, a ban, *their call*; of the sake words only a met one is a bar, #sake-bars)." },
        { anchor: "stance-bars.md#limits-and-hopes", says: "Only these stances set a value: a cause or condition hinge, MAY, MIRATIVE, DECISION, ATTEMPT are never bars; *more than decided* = the plan bar `thagom`." },
      ],
      shape: "predicate",
      complementOf: "barKind",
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
        { text: "zazozon thahum zol bral vavurol.", rejection: "barKind" },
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
        { anchor: "bars.md#bars", quote: "So a holder word right before a PLAN or WANT bar is not a second bar: it is that bar's owner (`zazozon theyomalazun thagom zol bral vavurol.`, *Azozon arrives later than Alazun planned*)." },
        { anchor: "stance-bars.md#who-sets-the-bar", quote: "It covers only that pair, so the want is Alazun's and the ranking is still your claim." },
        { anchor: "stance-bars.md#ranking-a-kind", quote: "Write the [universal fence](/universals-domains#universals-domains-generics) first, then the bar: the whole closed fence counts as the one ranked item, the way an inner list sits inside an outer one ([fence nesting](/list-structure#fence-nesting))." },
      ],
      agentText: [
        { anchor: "bars.md#bars", saidBy: "barKind" },
        { anchor: "bars.md#bars", says: "So a holder word right before a PLAN or WANT bar is no second bar (`zazozon theyomalazun thagom zol bral vavurol.` = later than Alazun planned)." },
        { anchor: "stance-bars.md#who-sets-the-bar", says: "WANT takes no `/b/` person: someone else's wants → a holder on the clause, and the whole comparison is then theirs (`zanal thalom zuol garolem theyomalazun.` = I gather Alazun finds the book lighter than they wanted); a holder word right before the WANT or PLAN bar covers only that pair, so the ranking stays yours (`zanal theyomalazun thalom zuol garolem.` = lighter than Alazun wanted, as far as I can tell)." },
        { anchor: "stance-bars.md#ranking-a-kind", says: "the ranked item can be a whole kind: universal fence first, then the bar; the whole closed fence counts as the one ranked item (as an inner list inside an outer one)." },
      ],
      accept: [{ text: "zazozon thagom zol bral vavurol.", teach: true }, { text: "zazozon theyomalazun thagom zol bral vavurol.", teach: true }, "zazozon thagom zol bral vavurol thagom.", { text: "zuam gwuzadamul thubom zol hral vabezum.", teach: true }, { text: "zanal theyomalazun thalom zuol garolem.", teach: true }],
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
      complementOf: "barCount",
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
      // Its layer gives the other value; a `/th/` word drops (read-reply.ts `carries`).
      shortReply: { value: "dropped", cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "The speaker's own words are the act word (the word that names a statement, question, or command) and the `/th/` words, which say how the speaker stands to the claim, as `thomam` *maybe* does." } },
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
  claims: [
    { cite: { anchor: "stance-bars.md#which-bar", quote: "The other channels work the same way, each with its own expectation: `thugem` *than it looks*, `thubom` *than usual*, `theyom` *than calculated*, `thebam` *than advertised*, `thabem` *than I expected*." }, works: "zanal … zuol gagebem.", fill: [{ group: "channel" }] },
    { cite: { anchor: "stance-bars.md#which-bar", quote: "The other channels work the same way, each with its own expectation: `thugem` *than it looks*, `thubom` *than usual*, `theyom` *than calculated*, `thebam` *than advertised*, `thabem` *than I expected*." }, works: "zanal thebam zuol ….", fill: [{ group: "adjective", as: "adjective" }] },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "bars.md#bars", order: ["sentence.subjectCoordPart.bar#bar-stance-word", "sentence.subjectCoordPart.bar#later-than-planned", "sentence.subjectCoordPart.bar#same-word-after", "barKind", "reserved.barKind", "sentence.subjectCoordPart.bar#owner-rule-bar", "barCount", "sentence.objectCoordPart.bar", "sentence.subjectCoordPart.bar#hook-and-its", "sentence.subjectCoordPart.bar#near-miss"] },
      { anchor: "bars.md#channel-bars", order: ["barKind#channel-right-before", "sentence.subjectCoordPart.bar#after-comparison-same", "barKind#bars-live-than", "barKind#may-gives-no", "choose sentence.subjectCoordPart.bar", "sentence.subjectCoordPart.bar#holder-on-bar"] },
      { anchor: "bars.md#sake-bars", order: ["barKind#enough-too-met", "barKind#reaches-it-enough", "choose sentence.subjectCoordPart.bar", "barKind#only-met-sake", "barKind#bar-keeps-its", "barKind#quality-as-scale", "sentence.subjectCoordPart.bar#named-sake-which", "sentence.subjectCoordPart.bar#time-scale-too"] },
    ],
  },
} satisfies GrammarFile;
