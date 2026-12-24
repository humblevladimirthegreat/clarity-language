// The rows of special-values.md (the numbers family): special values (a digitless exponent with no mantissa), zero ×
// exponent, hyperbole and the shortfall, as the engines read them today. The classes come from `digitlessExpClass`
// (construction-trace.ts), so the `body` facts of each class stay in the run-state file's Fields, not in the slot.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/special-values.ts",
  constructions: [
    // ---- the digitless-exponent classes (`NUMBER_FEATURE_CONSTRUCTIONS`): written one by one, since the members'
    // homes span six files ----
    {
      id: "number.exp.landmark",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "digitless exponent e / e-",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.landmark" }],
      status: "allowed",
      cite: [
        { anchor: "special-values.md#special-values", quote: "With nothing before the empty exponent, the number names a special value: plus or minus infinity, last place, the start place, or an amount a hair over or under." },
        { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "In Ageben you say them with a number word whose exponent mark, **`wa`** or **`wu`**, has no exponent digits after it." },
        { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "A word has only one such group, and that group takes no percent closer." },
        { anchor: "special-values.md#the-umpteenth-place-toward-the-end-or-the-start", quote: "Digitless `e` / `e-` sits in its own group, and no `ye` / `yo` / `yu` is stacked in that group." },
        { anchor: "special-values.md#hyperbole", quote: "What comes before the empty exponent sets which of the [three kinds of value](#infinity-zero-and-hyperbole) a word is. With no mantissa, `grawal` is infinity." },
      ],
      agentText: [
        { anchor: "special-values.md#special-values", says: "No mantissa + digitless `wa`{data-form=form.numberWord.exponentUp}/`wu`{data-form=form.numberWord.exponentDown} = special value; marker × exponent gives six: `grawal` +∞, `gruwal` −∞, `growal` last place, `grawul` arbitrarily small but finite (a hair over zero), `gruwul` just short (a hair under; *almost* against a target), `growul` start place (onset first; numbered 1st = `grobal`).", name: "no-mantissa-digitless" },
        { anchor: "special-values.md#special-values", says: "Same on `/z/` `/d/` `/b/`.", name: "same-on" },
        { anchor: "special-values.md#special-values", says: "Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} exact (default); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on `wa`{data-form=form.numberWord.exponentUp} → arbitrarily large but finite / near last place; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on `wu`{data-form=form.numberWord.exponentDown} → soft small / *nearly* / near first place; unsure whether you mean the extreme itself → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (knowing.md#when-unsure); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (same marker + exponent polarity).", name: "endings-exact-default" },
        { anchor: "special-values.md#special-values", says: "Time offset after a channel word: `blruwul` *just*, `blrawul` *about to*, `blrawum` *soon*, `blruwum` *recently*.", name: "time-offset-after" },
        { anchor: "special-values.md#special-values", says: "`/v/` `/h/`: `vrawal` / `vruwal` increase / decrease without bound, `vrawul` / `vruwul` nudge up / down; `hrawal` unboundedly many times; `hrawul` *barely* vs `hruwul` *almost* (margin by a hair; *barely X* says X, *almost X* says not X), `hrawum` / `hruwum` = felt effort; `vrowal` come in last, `hrowal` for the last time, `hrowul` for the first time (onset; counted first = `hrobal`).", name: "increase-decrease-without" },
        { anchor: "special-values.md#special-values", says: "`/y/` cheers: `yrawal`, `yruwal` *Down without end!* (a drop with no floor), `yrowal` *Finally!*, `yrowul` onset, `yruwul` *So close!*, `yrawul` *Just made it!*, each with a soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} form; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = a call to the one named by the value (`yrawan`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = an earlier cheer's value again (`yrawar`, after a number to resume).", name: "cheers-down-without" },
        { anchor: "special-values.md#hyperbole", says: "Not hyperbole: no mantissa → `grawal` +∞ / `growal` last place; mantissa classes stated once in the page lead (linked back); digitful exponent `g+1e9` → real power of ten; from the end → marker `#-`." },
        { anchor: "special-values.md#special-values", says: "Pretend *as if* is not these: mood `eyu`.", name: "pretend-as-if" },
      ],
      accept: [
        { text: "zogozelx grawal vuzuvem.", teach: true }, "zazozon growal vayebel.", { text: "yruwal.", teach: true }, "yruwam.", { text: "yrawan.", teach: true }, { text: "yrawal. yrawar.", teach: true }, { text: "growal", teach: true },
        "zodozel growul vowurol.", "zazozon grawul vayebel.", "zogozelx gruwal vuzuvem.", "zrawal vuzuvem.", "zazozon drowul vayebel.", "zanal brawul vuzuvem.",
        "zogozelx grawam vuzuvem.", "zogozelx grawan vuzuvem.", "zogozelx grawal vuzuvem. zogozelx grawar vuzuvem.", "theyom blrawul verulal.", "theyom blrawum verulal.",
        "zalazun degewam vrawal.", "zalazun degewam vruwal.", "zalazun degewam vrawul.", "zazozon hrawal vowurol.", "zazozon hrawul vehohel.", "zazozon hrawum vehohel.",
        "zazozon vrowal.", "zazozon hrowal vowurol.", "zazozon hrowul vowurol.", "yrawal.", "yrowal. zazozon vehohel.", "yrowul.", "yrawul.", "yrawam.",
      ],
      reject: ["zazozon grawayol vayebel.", "zazozon grawayezal vayebel."],
      reader: { says: [
        { anchor: "special-values.md#special-values", says: "`wa`{data-form=form.numberWord.exponentUp} far / `wu`{data-form=form.numberWord.exponentDown} near, stated once here for all three classes: landmark far / near end, zero × exponent total / seed scale, hyperbole huge / tiny or late / early.", name: "far-near-stated" },
      ] },
    },
    {
      id: "number.exp.zero",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "zero × exponent 0e / ±0eK",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.zero" }],
      status: "allowed",
      cite: [
        { anchor: "special-values.md#zero-exponent", quote: "In Ageben you pair the **mantissa `0`** with an exponent: a digitless one, or an exponent with digits." },
        { anchor: "special-values.md#zero-exponent", quote: "Whatever its role letter, such a word reads as the number zero reads there, with its place stated." },
        { anchor: "special-values.md#zero-exponent", quote: "So `g#0e0` is the zeroth of the current generation, and `g#0e-1` the zeroth of the generation above." },
      ],
      agentText: [
        { anchor: "special-values.md#zero-exponent", says: "Mantissa `0` + digitless exponent = stressed zero, stronger than plain `gramol`.", name: "mantissa-digitless-exponent" },
        { anchor: "special-values.md#zero-exponent", says: "`gramowal` absolute zero, `gramowul` sterile, `grumowal` absolute residue, `grumowul` micro-residue; same on `/z/` `/d/` `/b/`.", name: "absolute-zero-sterile" },
        { anchor: "special-values.md#zero-exponent", says: "Mantissa `0` + exponent with digits (`g+0eK`, `g-0eK`) = an ordinary number: `+0eK` zero measured to the 10ᴷ place (`g+0e-1` zero to the tenths, `g+0e0` zero to the ones), `-0eK` residue at that precision, not zero but too small for that place to show (`g-0e-1`); on any role letter it reads as zero reads there, with its place stated.", name: "mantissa-exponent-with" },
        { anchor: "special-values.md#zero-exponent", says: "On a rank the exponent with digits is a generation, not a place (generations page, later; named in words, no link): mantissa `0` = zeroth member of that generation (`g#0e0` zeroth of the current generation, `g#0e-1` zeroth of the generation above).", name: "on-rank-exponent" },
        { anchor: "special-values.md#zero-exponent", says: "`/v/`: `vramowal` annihilate, `vrumowal` leave irreducible residue.", name: "annihilate-leave-irreducible" },
        { anchor: "special-values.md#zero-exponent", says: "`/h/`: `hramowal` zero times, totally; applicability *never* = restrictor `hal`.", name: "zero-times-totally" },
        { anchor: "special-values.md#zero-exponent", says: "`/y/`: `yramowal` *Annihilate!*, `yrumowal` *Residue stands!*, `yrumowul` *A trace remains!* (micro-residue).", name: "annihilate-residue-stands" },
        { anchor: "special-values.md#zero-exponent", says: "Rank: `gromowal` rank annihilated / disqualified, unplaceable (not `gromol` numbered zeroth, `#e-` origin landmark, `#e0` current generation, `+0e` scalar absolute zero); `v#0e` disqualify, `h#0e` for a struck turn, `y#0e` *Disqualified!*, `x#0e` (`xromowal`) *Struck:* = a point taken off the list (drop the point just made = hook `ur`); under `/x/` it is the one zero with a digitless exponent: the amounts `xramowal`, `xrumowul` are not words (a wiped amount numbers no item).", name: "rank-rank-annihilated" },
        { anchor: "special-values.md#zero-exponent", says: "Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hedges; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as on special values.", name: "soft-hedges-as" },
        { anchor: "special-values.md#zero-exponent", says: "Near miss: `grawamol` (`mo`{data-form=form.digit.zero} after `wa`{data-form=form.numberWord.exponentUp}) = ones decade band, ordinary bare OoM.", name: "near-miss-after" },
      ],
      accept: [
        "zogozelx gramowal vuzuvem.",
        "zogozelx grawubayamol vuzuvem.",
        { text: "vramowal.", teach: true },
        "zogozelx g+0e-2 vuzuvem.",
        "zazozon g+0e0 vayebel.",
        "zazozon v+0e0.",
        "zazozon vayebel h+0e0.",
        "y+0e0.",
        { text: "yrumowul.", teach: true },
        { text: "xromowal zazozon vayebel.", teach: true },
        "xrawubayamol zazozon vayebel.",
        "zazozon g#0e0 vayebel.",
        "zazozon g#0e-1 vayebel.",
        "zalelx grumowal vuzuvem.",
        "zalelx gramowul vuzuvem.",
        "zalelx grumowul vuzuvem.",
        "zramowal vuzuvem.",
        "zazozon dramowal vayebel.",
        "zogozelx g-0e-1 vuzuvem.",
        "zalazun degewam vrumowal.",
        "zazozon hramowal vehohel.",
        "yramowal.",
        "zodozel gromowal vowurol.",
        "zalelx gramowam vuzuvem.",
        "zalelx gramowan vuzuvem.",
        "zalelx gramowal vuzuvem. zalelx gramowar vuzuvem.",
      ],
      reject: [],
      reader: { says: [
        { anchor: "special-values.md#zero-exponent", says: "Marker: `ra`{data-form=form.numberMarker.plus} wipe, `ru`{data-form=form.numberMarker.minus} residue that will not wipe.", name: "marker-wipe-residue" },
        { anchor: "special-values.md#zero-exponent", says: "Exponent: digitless `wa`{data-form=form.numberWord.exponentUp} total, digitless `wu`{data-form=form.numberWord.exponentDown} at seed / grain scale.", name: "exponent-digitless-total" },
      ] },
    },
    {
      id: "number.exp.hyperbole",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "mantissa + digitless exponent (1e)",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.hyperbole" }],
      status: "allowed",
      cite: [{ anchor: "special-values.md#hyperbole", quote: "For a joking exaggeration (*a gazillion*, *the umpteenth*), write nonzero mantissa digits and then a digitless `wa` or `wu`." }],
      agentText: [
        { anchor: "special-values.md#hyperbole", says: "Nonzero mantissa + digitless `wa`{data-form=form.numberWord.exponentUp}/`wu`{data-form=form.numberWord.exponentDown} = hyperbole.", name: "nonzero-mantissa-digitless" },
        { anchor: "special-values.md#hyperbole", says: "Amount: `grabawal` *one gazillion*, `g+1e-` *one gazillionth*, `grubawal` *minus one gazillion*; the mantissa counts the gazillions.", name: "amount-one-gazillion" },
        { anchor: "special-values.md#hyperbole", says: "Rank: `grobawal` *the umpteenth* (comic late place), `g#1e-` comic early place; the place is still finite.", name: "rank-umpteenth-comic" },
        { anchor: "special-values.md#hyperbole", says: "Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} committed, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} hedged (`grabawam` *about a gazillion*), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} proper name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume and keep the mantissa (`g=+1e`; `g=+e` resumes +∞).", name: "endings-committed-hedged" },
        { anchor: "special-values.md#hyperbole", says: "Same on `/z/` `/d/` `/b/` and on `/v/` `/h/` `/y/` `/x/`: `hrabawal` *a gazillion times*, `hrobawal` *for the gazillionth time*.", name: "same-on-and" },
        { anchor: "special-values.md#hyperbole", says: "The digitless exponent sits in its own group: no `ye`{data-form=form.numberWord.decimalPoint} / `yo`{data-form=form.numberWord.percent} / `yu`{data-form=form.numberWord.percentagePoints} stacked in it.", name: "digitless-exponent-sits" },
      ],
      accept: [
        { text: "zogozelx grabawal vuzuvem.", teach: true }, "zogozelx g+1e- vuzuvem.", "zogozelx grubawal vuzuvem.", "zogozelx g+3e vuzuvem.", "zodozel grobawal vowurol.",
        "zodozel g#1e- vowurol.", "zogozelx grabawam vuzuvem.", "zogozelx g@+1e vuzuvem.", "zogozelx grabawal vuzuvem. zogozelx g=+1e vuzuvem.", "zazozon hrobawal vehohel.",
        "zazozon hrabawal vehohel.", "zrabawal vuzuvem.", "zalazun degewam vrabawal.", "yrabawal.", "xrobawal zazozon vayebel.",
      ],
      reject: ["zogozelx grabawayol vuzuvem."],
    },
    {
      id: "number.exp.shortfall",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "just-short -e-",
      slots: [{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.shortfall" }],
      // Row 94 serves *almost* (this row's `ru` + `wu`) and *barely* (`ra` + `wu`) on `/h/` and `/w/`.
      solve: {
        fn: "marginRows",
        rules: [
          { when: "almost", head: "holds(neg(M))", body: ["holds(T)", "on(Id)"], kind: "holds" },
          { when: "barely", head: "holds(M)", body: ["holds(T)", "on(Id)"], kind: "holds" },
          { when: "almostMark", head: "holds(almost(E, M))", body: ["on(Id)"], kind: "holds" },
          { when: "barelyMark", head: "holds(barely(E, M))", body: ["on(Id)"], kind: "holds" },
          { when: "notAlways", head: "clash(always(T))", body: ["always(T)", "on(Id)"], kind: "clash" },
          { when: "notAlwaysFits", head: "clash(always(P))", body: ["always(P)", "fits(T, P)", "on(Id)"], kind: "clash" },
          { when: "notNever", head: "clash(never(T))", body: ["never(T)", "on(Id)"], kind: "clash" },
          { when: "notNeverFits", head: "clash(never(P))", body: ["never(P)", "fits(P, T)", "on(Id)"], kind: "clash" },
        ],
        table: {
          row: 94,
          title: "The shortfall: almost, barely",
          keys: "`lexReading:number` whose number is `-e-` or `+e-`, on `/h/`, or on `/w/` before the claim's adverb, its predicate adjective or its restrictor",
          anchors: "`special-values.md#special-number-as-verb-and-adverb`",
          program: "*Almost* and *barely* on the claim (`zazozon hruwul vehohel.`), or on `/w/` before its adverb or its predicate adjective (`zazozon wruwul gonumul.`): the claim's term T keeps the word, and M, the claim without it, follows wherever T holds. *Almost*: `holds(neg(M)) :- holds(T), on(Id).`, so *does Azozon sit?* is *no*, and it clashes with a claim that he does. *Barely*: `holds(M) :- holds(T), on(Id).`, so the answer is *yes*. The step runs under MAY in the worlds that hold T, as a hinge's outcome, for each member of a joined subject, and inside a holder's view for the holder (`view(H, neg(M))`). It writes nothing from a denied T, nor under a say word, an intention or an ability. `match()` keeps a claim with *almost* from answering a question without it, so under a say word, and for an adjective on a role's noun (`zodozel wruwul gonumul vowurol.`: another dog may be angry), the plain question is *unknown*. Before a bare restrictor the word is measured against the restrictor, E its ending. *Almost always* (`wruwul hual`): `holds(almost(E, always(T))) :- on(Id).`, a clash with `always(T)` and with *always* of any claim that says at least T, and neither T nor its denial, so *does Azozon always walk?* is *no* and *does Azozon walk?* is *unknown*. *Almost never* (`wruwul hal`): the same over `never(T)`. *Hardly ever* (`wrawul har`): `holds(barely(E, sometimes(T))) :- on(Id).` and the clash with *never*. *Barely always* (`wrawul hual`): row 15's *always*, with `barely(E, always(T))` beside it. A restrictor with the word is read alone or inside a holder's view. Listed occasions, *usually* (`huam`), *barely never* and *almost sometimes* stay left",
        },
      },
      status: "allowed",
      cite: [{ anchor: "special-values.md#special-referential", quote: "`gruwul` is the last of the six: the negative marker `ru` plus the digitless negative exponent `wu`, with no mantissa." }, { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "After *Azozon barely sits* the answer is *yes*, and after *Azozon almost sits* it is *no*." }, { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "*Almost always* falls short of *always*, so there are times when Azozon doesn't walk, and `zazozon vowurol hual.` is not true." }, { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "*Hardly ever* is a hair over *sometimes*, so it is not *never*: Azozon does walk now and then." }, { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "In the same way, *almost never* (`wruwul hal`) is not *never*." }, { anchor: "special-values.md#special-values", quote: "The pair also goes right before a [restrictor](restrictors.md#only-when-never-hal), as a degree word does: `zazozon vowurol wruwul hual.` is *Azozon almost always walks*, and `zazozon vowurol wrawul har.` is *Azozon hardly ever walks*. Here the margin is measured against the restrictor." }, { anchor: "special-values.md#special-values", quote: "A claim that holds all but a hair is stance, so the word goes on `/th/`: **`thruwul`** is *virtually* or *practically*, and **`thruwum`** is *more or less*." }],
      agentText: [
        { anchor: "special-values.md#special-values", says: "Before a restrictor, measured against it: `wruwul hual` *almost always* = not always (whether any one time counts is left open), `wruwul hal` *almost never* = not never, `wrawul har` *hardly ever* = a hair over *sometimes*, so not never.", name: "before-restrictor-measured" },
        { anchor: "special-values.md#special-values", says: "`/th/`: `thruwul` *virtually* (claim a hair short of exact; `hruwul` = event fell short), `thruwum` *more or less*.", name: "virtually-claim-hair" },
      ],
      accept: [
        "zazozon gruwul vayebel.", { text: "zazozon thevum blruwul vowurol.", teach: true }, { text: "zazozon thruwul vehohel.", teach: true }, "zodozel thruwum vowurol.",
        { text: "zazozon hruwul vehohel.", teach: true }, { text: "zazozon vowurol wruwul hual.", teach: true }, "zazozon hruwum vehohel.", "zalazun degewam vruwul.", "yruwul.",
      ],
      reject: [],
    },

    // ---- a special value on `#-` (the free-number site, enforce-word.ts) ----
    {
      // A digitless exponent with no digit group (bands `e3` and hyperbole `1e` included) on `#-`; the free-number site
      // (enforce-word.ts) runs this row. The slot names no letter, so it also picks out
      // the `/x/` words of the row below, with the same rejection. The kind twin is
      // `numeric.reserved.rankFromEndSpecial` (numeric-prefixes.ts), which the numeric-prefix site runs.
      id: "number.reserved.fromEndSpecial",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      slots: [{ family: ["number"], body: { markers: ["ruo"], digits: { min: 0, max: 0 }, special: true } }],
      status: "open",
      note: "Counting from the end flips which landmark the form points at, so no reading is guessable.",
      advice: "Count from the end with digits (`g#-3e3`), or use the special value on `ra`, `ru` or `ro` (`growal`).",
      message: "a special value (no digits, then `wa` or `wu`) takes the marker `ra`, `ru` or `ro` (`grawal`, `gruwul`, `growal`); with `ruo` (`gruowal`, `g#-e`, `gruowamol`, `vruomowal`, `gruobawal`) or `rue` (`gruewal`, `g_-e`) it has no reading, and `rue` takes no exponent after digits either (`g_-3e`, `g_-5e3`); nor does a date, `roe`, take a digitless exponent, with digits before it or not (`groewal`, `g_#e`, `h_#22,7e`)",
      cite: [{ anchor: "special-values.md#special-values", quote: "With nothing before the empty exponent, the number names a special value: plus or minus infinity, last place, the start place, or an amount a hair over or under." }, { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", quote: "`#-` counts back within the same generation, among peers at one level, so it takes no digitless exponent and has no landmark or special value of its own: the two ends are already `#e` and `#e-`." }],
      agentText: [
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", saidBy: "numeric.reserved.rankFromEndSpecial (src/grammar/numeric-prefixes.ts)" },
      ],
      accept: ["zazozon g#-3e3 vayebel.", "zazozon gruowamoyabal vayebel.", "zazozon gruol vayebel.", "zazozon gruor vayebel."],
      reject: [
        "zazozon gruowal vayebel.",
        "zazozon gruowul vayebel.",
        "zazozon g#-e vayebel.",
        "zazozon g~#-e- vayebel.",
        "yruowul.",
        "vruomowal.",
        "zazozon gruowamol vayebel.",
        "zazozon g#-e3 vayebel.",
        "zazozon gruobawal vayebel.",
      ],
    },
    {
      // The `/x/` half of the hand entry on `#-` / `rue`; the `rue` half (`xruewal`) is the row
      // `number.reserved.negativeLabelSpecial` below. The same code as the row above.
      id: "number.reserved.discourseFromEnd",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      slots: [{ roles: ["joiner"], family: ["number"], body: { markers: ["ruo"], digits: { min: 0, max: 0 }, special: true } }],
      status: "open",
      note: "Counting from the end has no far landmark of its own: the two ends are `#e` and `#e-`.",
      advice: "Mark the last or the starting point with `xrowal` or `xrowul`, or count from the end with digits (`xruobal`).",
      cite: [{ anchor: "special-values.md#special-number-as-discourse", quote: "End-relative discourse points use `x#-N`" }, { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", quote: "`#-` counts back within the same generation, among peers at one level, so it takes no digitless exponent and has no landmark or special value of its own: the two ends are already `#e` and `#e-`. That holds on a plain rank, on an `/x/` point, and in front of a root, where a number becomes a prefix in a later lesson." }],
      agentText: [
        { anchor: "stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo", saidBy: "numeric.reserved.rankFromEndSpecial (src/grammar/numeric-prefixes.ts)" },
      ],
      accept: ["xrowal zazozon vayebel.", "xruobal zazozon vayebel."],
      reject: ["xruowal zazozon vayebel.", "x#-e zazozon vayebel."],
    },
    {
      // A digitless exponent on a date, on any role letter: with no digit group (`_#e`, `_#e-`, `_#0e`, `_#1e`, `_#e3`)
      // or after the date's digits (`_#22,7e`). The page names three markers for the special values, and a date has
      // no end to name and no amount to exaggerate. The kind twin is `numeric.body.calendarMarker`
      // (numeric-prefixes.ts), which reserves every `roe` body before a kind.
      id: "number.reserved.dateSpecial",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      slots: [{ family: ["number"], body: { markers: ["roe"], special: true } }, { family: ["number"], body: { markers: ["roe"], tails: ["wa", "wu"] } }],
      status: "open",
      note: "A date names a day by its fields, so it has no far or near end and no amount to exaggerate, and no reading is guessable.",
      advice: "Write the date with its digits alone (`h_#22,7`), or the special value on `ra`, `ru` or `ro` (`growal`).",
      cite: [{ anchor: "special-values.md#special-values", quote: "A date, `roe`, takes no digitless exponent, so `groewal` is not a word either." }],
      agentText: [
        { anchor: "special-values.md#special-values", says: "Not words: `gruewal` (`rue`{data-form=form.numberMarker.negativeLabel} takes no exponent or letter), `groewal` (a date, `roe`{data-form=form.numberMarker.labelRank}, takes no digitless exponent), `h_#22,7e3` (nor an exponent with digits)." },
      ],
      accept: ["h_#22,7 zazozon vowurol.", "zazozon growal vayebel."],
      reject: [
        "zazozon groewal vayebel.",
        "zazozon groewul vayebel.",
        "zazozon g_#e vayebel.",
        "zazozon g~_#e- vayebel.",
        "zazozon g_#0e vayebel.",
        "zazozon g_#1e vayebel.",
        "zazozon g_#e3 vayebel.",
        "zazozon vayebel h_#22,7e.",
        "zazozon g_#3e- vayebel.",
        "x_#e zazozon vayebel.",
        "y_#e.",
        "zazozon thebam bl_#e vowurol.",
      ],
    },
    {
      // An exponent with its own digits on a date, on any role letter and whatever the date's fields (`_#5e3`,
      // `_#0e3`, `_#22,7e3`). The digitless exponent is the row above. The kind twin is `numeric.body.calendarMarker`
      // (numeric-prefixes.ts), which reserves every `roe` body before a kind.
      id: "number.reserved.dateExponent",
      shape: "word",
      rejection: "dateExponent",
      slotsList: "rejected",
      slots: [{ family: ["number"], body: { markers: ["roe"], exponent: {} } }],
      status: "open",
      note: "A date's fields are a day, a month and a year, and no page says which of them an exponent would scale, so no reading is guessable.",
      advice: "Write the date's fields with their digits alone (`h_#22,7`), and the year as one group (`h_#22,7,2026`).",
      message: "a date, `roe`, takes no exponent with digits (`g_#5e3`, `h_#22,7e3`): write its fields with their digits alone (`h_#22,7`, `h_#22,7,2026`)",
      cite: [{ anchor: "special-values.md#special-values", quote: "Nor does a date take an exponent with digits, so `h_#22,7e3` is not a word." }],
      accept: ["h_#22,7 zazozon vowurol."],
      reject: [
        "zazozon g_#5e3 vayebel.",
        "zazozon g_#0e3 vayebel.",
        "zazozon vayebel h_#22e3.",
        "zazozon vayebel h_#22,7e3.",
        "zazozon thebam bl_#22,7e3 vowurol.",
      ],
    },
    {
      // D-61, widened to the label below zero: any exponent on `_-`, on any role letter. The slots are a digitless
      // exponent with no digit group (`_-e`, `_-e-`, `_-0e`, `_-1e`, `_-e3`), a digitless tail after digits (`_-3e`) and
      // an exponent with digits (`_-5e3`). `_-` takes no letters (D-62), so its `e` is no code character either.
      id: "number.reserved.negativeLabelSpecial",
      shape: "word",
      rejection: "specialValueMarker",
      slotsList: "rejected",
      prefixTwin: "numeric.reserved.negativeLabelSpecial",
      slots: [{ family: ["number"], body: { markers: ["rue"], special: true } }, { family: ["number"], body: { markers: ["rue"], tails: ["wa", "wu"] } }, { family: ["number"], body: { markers: ["rue"], exponent: {} } }],
      status: "closed",
      decision: "D-61",
      advice: "Write the label below zero with its digits alone (`g_-1`), or the special value on `ra`, `ru` or `ro` (`growal`).",
      cite: [{ anchor: "special-values.md#special-values", quote: "The label below zero, `rue`, takes neither an exponent nor a letter, so `gruewal` is not a word." }],
      agentText: [
        { anchor: "special-values.md#special-values", saidBy: "number.reserved.dateSpecial" },
      ],
      accept: ["zazozon debebul g_-1 vozedal.", "zazozon debebul g_e vozedal."],
      reject: ["xruewal zazozon vayebel.", "x_-e zazozon vayebel.", "zazozon gruewal vayebel.", "zazozon g_-e vayebel.", "zazozon g_-e- vayebel.", "zazozon g_-0e vayebel.", "zazozon g_-1e vayebel.", "y_-e.", "zazozon g_-3e vayebel.", "zazozon g_-3e- vayebel.", "zazozon g_-5e3 vayebel."],
    },
    // ---- `/x/` amounts that number no point (the free-number site, enforce-word.ts) ----
    {
      // D-96: a wiped amount under `/x/` (`x+0e`, `x-0e`, `x+0e-`, `x-0e-`), on any ending. The rank annihilated
      // (`xromowal`) and a zero with exponent digits (`x+0e-1`) are witnesses of `number.exp.zero`.
      id: "number.reserved.discourseZeroAmount",
      shape: "word",
      rejection: "discourseZeroAmount",
      slotsList: "rejected",
      slots: [{ roles: ["joiner"], family: ["number"], body: { markers: ["ra", "ru"], tails: ["mowa", "mowu"] } }],
      status: "closed",
      decision: "D-96",
      advice: "Mark a struck point with `xromowal`, or number the point (`xrobal`).",
      message: "under /x/ a zero with a digitless exponent is the struck point (xromowal); a wiped amount (xramowal, xrumowul) numbers no point",
      cite: [{ anchor: "special-values.md#ordinal-rank-annihilated-0e", quote: "Under `/x/`, the struck point is the one zero with a digitless exponent: the amount forms `xramowal` and `xrumowul` are not words there, because a wiped amount numbers no item." }, { anchor: "special-values.md#zero-exponent", quote: "Under `/x/`, the struck point is the one zero with a digitless exponent: the amount forms `xramowal` and `xrumowul` are not words there, because a wiped amount numbers no item." }],
      agentText: [
        { anchor: "special-values.md#zero-exponent", saidBy: "number.exp.zero#rank-rank-annihilated" },
      ],
      accept: [{ text: "xromowal zazozon vayebel.", teach: true }, "xrawubayamol zazozon vayebel.", "xramol zazozon vayebel."],
      reject: ["xramowal zazozon vayebel.", "xrumowal zazozon vayebel.", "xramowul zazozon vayebel.", "xrumowul zazozon vayebel.", "xramowam zazozon vayebel.", "x+0e zazozon vayebel."],
    },
    {
      // D-97: an amount landmark under `/x/` (`x+e`, `x-e`, `x+e-`), on any ending; `x-e-` (`xruwul`, *just before
      // that:*) is the one that stays, and a band (`x+e3`) or a hyperbole (`x+1e`) has another tail.
      id: "number.reserved.discourseAmountLandmark",
      shape: "word",
      rejection: "discourseAmountLandmark",
      slotsList: "rejected",
      slots: [
        { roles: ["joiner"], family: ["number"], body: { markers: ["ra"], digits: { min: 0, max: 0 }, tails: ["wa", "wu"] } },
        { roles: ["joiner"], family: ["number"], body: { markers: ["ru"], digits: { min: 0, max: 0 }, tails: ["wa"] } },
      ],
      status: "closed",
      decision: "D-97",
      advice: "Mark the last or the starting point with `xrowal` or `xrowul`, a step back with `xruwul`, or number the point (`xrobal`).",
      message: "under /x/ a special value marks the last point (xrowal), the starting point (xrowul) or a step back (xruwul); an unbounded or hair-over amount (xrawal, xruwal, xrawul) places no point",
      cite: [{ anchor: "special-values.md#special-number-as-discourse", quote: "It is the one amount landmark with a discourse form: `xrawal`, `xruwal` and `xrawul` are not words, because a list label places one point, and an unbounded or hair-over amount places no point." }, { anchor: "special-values.md#special-values", quote: "It is the one amount landmark with a discourse form: `xrawal`, `xruwal` and `xrawul` are not words, because a list label places one point, and an unbounded or hair-over amount places no point." }],
      agentText: [
        { anchor: "special-values.md#special-values", says: "`/x/`: `xrowal` *Finally:*, `xrowul` *Starting with:*, `xruwul` *just before that:* (the one amount landmark under `/x/`: `xrawal`, `xruwal`, `xrawul` are not words, an unbounded or hair-over amount places no point); numbered *firstly* = `xrobal`; marker with no number: `xral` = a corroborating point (backs up an earlier one), `xrul` = an independent point (a new line of support) (`xral zazozon veruvol.` = Corroborating: Azozon runs.); extra items → hook `al`; digitful exponent on `#` under `/x/` counts outline levels (`x#3e2`; taught on the later generations page, named in words, no link)." },
      ],
      accept: [{ text: "xruwul zodozel vowurol.", teach: true }, "xrowal zazozon vayebel.", "xrabawal zazozon vayebel."],
      reject: ["xrawal zazozon vayebel.", "x+e zazozon vayebel.", "xruwal zazozon vayebel.", "x-e zazozon vayebel.", "xrawul zazozon vayebel.", "xrawam zazozon vayebel.", "xruwam zazozon vayebel.", "xrawan zazozon vayebel."],
    },
  ],
  prose: {
    judged: ["special-values.md"],
    noise: [
      { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "Digitless means no power digits after that mark.", why: "a definition of *digitless*; the form is number.exp.landmark's" },
      { anchor: "special-values.md#infinity-zero-and-hyperbole", quote: "A code has no magnitude, so it takes no exponent.", why: "a reading claim: `g_5e3` and `g_e` are accepted as codes (D-61)" },
      { anchor: "special-values.md#special-referential", quote: "The endings on a special value with no mantissa:", why: "the lead of a table" },
      { anchor: "special-values.md#special-referential", quote: "With no unit, they fill the [signed time offset](/dated-channel#counting-from-now), the number right after a channel word that counts time from now.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "As on any `ra` verb, the object is what changes, or the subject when there is no object:", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "With `wa` there is no bound on it:", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-discourse", quote: "A point can also carry its marker with no number.", why: "a permission: the digitless marker is accepted" },
      { anchor: "special-values.md#zero-exponent-number-as-verb-and-adverb", quote: "The *never* that is a restrictor is a different word, `hal`.", why: "points to another word" },
      { anchor: "special-values.md#hyperbole", quote: "With no mantissa, `grawal` is infinity.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#the-umpteenth-place-toward-the-end-or-the-start", quote: "The place is still finite, because this is only exaggeration.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#special-number-as-stance", quote: "put a digitless special, zero × exponent, or hyperbole on the [stance](/number-roles#number-as-stance-by-marker) letter `/th/`", why: "advice; the stance forms are number-roles.md's" },
      { anchor: "special-values.md#special-number-as-stance", quote: "The digitless infinity isn't an estimate: it says the claim is certain and allows no exceptions.", why: "a reading claim; no form is ruled out" },
      { anchor: "special-values.md#advanced-ageben-to-english", quote: "*There are absolutely no clouds.*", why: "*no* is in a gloss" },
    ],
    pending: [],
  },
  summaries: {
    texts: [
      { anchor: "special-values.md#special-values", says: "`wa`{data-form=form.numberWord.exponentUp} far / `wu`{data-form=form.numberWord.exponentDown} near, stated once here for all three classes: landmark far / near end, zero × exponent total / seed scale, hyperbole huge / tiny or late / early.", name: "far-near-stated", kind: "noise", about: "reading", why: "a gloss of what `wa` and `wu` mean in each class; no form is ruled out", home: "reader number.exp.landmark#far-near-stated" },
      { anchor: "special-values.md#zero-exponent", says: "Marker: `ra`{data-form=form.numberMarker.plus} wipe, `ru`{data-form=form.numberMarker.minus} residue that will not wipe.", name: "marker-wipe-residue", kind: "noise", about: "reading", why: "a gloss of what `ra` and `ru` mean on a zero; no form is ruled out", home: "reader number.exp.zero#marker-wipe-residue" },
      { anchor: "special-values.md#zero-exponent", says: "Exponent: digitless `wa`{data-form=form.numberWord.exponentUp} total, digitless `wu`{data-form=form.numberWord.exponentDown} at seed / grain scale.", name: "exponent-digitless-total", kind: "noise", about: "reading", why: "a gloss of what digitless `wa` and `wu` mean on a zero; no form is ruled out", home: "reader number.exp.zero#exponent-digitless-total" },
      { anchor: "special-values.md#special-number-as-stance", says: "Plain numbers stay estimates: `th+100`, `thramol`.", kind: "noise", about: "reading", why: "a reading claim: a plain number on `/th/` is an estimate; no form is ruled out", home: "reader number.pos.stance (src/grammar/numbers/roles.ts)" },
    ],
    order: [
      { anchor: "special-values.md#special-values", order: ["number.exp.landmark#no-mantissa-digitless", "number.reserved.dateSpecial", "noise#far-near-stated", "number.exp.landmark#same-on", "number.exp.landmark#endings-exact-default", "number.exp.landmark#time-offset-after", "number.exp.landmark#increase-decrease-without", "number.reserved.degreeCount (src/grammar/numbers/roles.ts)", "number.exp.shortfall#before-restrictor-measured", "number.exp.shortfall#virtually-claim-hair", "number.exp.landmark#cheers-down-without", "number.reserved.discourseAmountLandmark", "number.exp.landmark#pretend-as-if"] },
      { anchor: "special-values.md#zero-exponent", order: ["number.exp.zero#mantissa-digitless-exponent", "noise#marker-wipe-residue", "noise#exponent-digitless-total", "number.exp.zero#absolute-zero-sterile", "number.exp.zero#mantissa-exponent-with", "number.exp.zero#on-rank-exponent", "number.exp.zero#annihilate-leave-irreducible", "number.exp.zero#zero-times-totally", "number.exp.zero#annihilate-residue-stands", "number.exp.zero#rank-rank-annihilated", "number.exp.zero#near-miss-after", "number.exp.zero#soft-hedges-as"] },
      { anchor: "special-values.md#hyperbole", order: ["number.exp.hyperbole#nonzero-mantissa-digitless", "number.exp.hyperbole#amount-one-gazillion", "number.exp.hyperbole#rank-umpteenth-comic", "number.exp.landmark", "number.exp.hyperbole#endings-committed-hedged", "number.exp.hyperbole#same-on-and", "number.exp.hyperbole#digitless-exponent-sits"] },
      { anchor: "special-values.md#special-number-as-stance", order: ["number.reserved.stanceLikelihoodRange#digitless-special-zero (src/grammar/numbers/roles.ts)", "number.reserved.stanceLikelihoodRange#certain-no-exceptions (src/grammar/numbers/roles.ts)", "noise"] },
    ],
  },
} satisfies GrammarFile;
