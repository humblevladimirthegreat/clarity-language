// The rows of generations.md (the numbers family): a rank with a generation, which counts the members of one level on
// `/x/`, `/h/`, `/v/` and `/y/` and names a relative by closeness on `/ɡ/` and the noun letters. The code asks these
// rows' slots which of the two a word is (src/parse/kin-number.ts).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/numbers/generations.ts",
  constructions: [
    {
      // The number has one exponent with digits, and no digit or one whole digit group: a comma (`x#2,3e1`) or a point
      // gives it no reading of its own here.
      id: "number.generation",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "member of a generation, counted",
      slots: [
        { roles: ["joiner", "adverb", "verb"], family: ["number"], body: { markers: ["ro"], special: true, exponent: {}, digits: { min: 0, max: 0 } } },
        { roles: ["joiner", "adverb", "verb"], family: ["number"], body: { markers: ["ro", "ruo"], exponent: {}, digit: { min: 0 }, tails: [] } },
        { roles: ["act"], notEndings: ["named"], family: ["number"], body: { markers: ["ro"], special: true, exponent: {}, digits: { min: 0, max: 0 } } },
        { roles: ["act"], notEndings: ["named"], family: ["number"], body: { markers: ["ro", "ruo"], exponent: {}, digit: { min: 0 }, tails: [] } },
      ],
      status: "allowed",
      cite: [
        { anchor: "generations.md#generation-counting", quote: "On a rank number the exponent is not a power of ten." },
        { anchor: "generations.md#generation-counting", quote: "On a letter that names or describes a person or a thing, it says how close a relative is, and on every other letter it counts:" },
        { anchor: "generations.md#generation-counting", quote: "With no mantissa there's no `ya` either, as in `xrowadol`." },
      ],
      agentText: [
        { anchor: "generations.md#generation-counting", says: "an exponent with digits on a rank number (`#` / `ro`{data-form=form.numberMarker.rank} from the start, `#-` / `ruo`{data-form=form.numberMarker.rankFromEnd} from the end) = a generation, not a power of ten (`g+3e2` = 300; `x#3e2` = 3rd point two levels deeper): how many generations from the outline point, version, or person in focus.", name: "exponent-with-digits" },
        { anchor: "generations.md#generation-counting", says: "The role letter picks the mantissa's job: on `/x/` `/h/` `/v/` `/y/` it counts members of that generation; on `/ɡ/` `/z/` `/d/` `/b/`, and on `/y/` with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, it says how close the relative is (#kin-generations).", name: "letter-picks-job" },
        { anchor: "generations.md#generation-counting", says: "Spoken like any exponent: `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} + exponent digits, then `ya`{data-form=form.numberWord.exponentEnd} + mantissa (`x#3e2` = `xrowadoyagel`, `x#3e-2` = `xrowudoyagel`); no mantissa → no `ya`{data-form=form.numberWord.exponentEnd} (`xrowadol`).", name: "spoken-like-any" },
        { anchor: "generations.md#generation-counting", says: "Exponent omitted = the focus's own level (`xrogel` 3rd point, `xruogel` 3rd from the end); `e0` names the current level outright: usually redundant (`x#3e0`), needed with no mantissa (`xrowamol` the point or points on the current level; a rank with no digits, `grol`, = only *some rank*).", name: "exponent-omitted-focus" },
        { anchor: "generations.md#generation-counting", says: "`/h/`, `/v/`, `/y/` the same when the series comes in levels; plain count of occasions → `h#N`.", name: "same-when-series" },
        { anchor: "generations.md#generation-counting", says: "Comma vs exponent on a rank: a comma = an absolute address, a place within a place (`g#2,3` seat 2 in row 3; digitless-exponents.md#nested-rank); an exponent = steps from the point in focus.", name: "comma-vs-exponent" },
      ],
      accept: [
        { text: "x#3e2 zalazun veruvol.", teach: true }, { text: "x#3e-2 zalazun veruvol.", teach: true }, "xrowadoyagel zalazun veruvol.",
        "xrowamol zalazun veruvol.", "xrowadol zalazun veruvol.", "x#-1e2 zalazun veruvol.", "x#0e0 zalazun veruvol.", "h#3e2 zazozon vowurol.", "zazozon v#3e2.", "y#3e2.", "yrowubal.",
      ],
      reject: ["xrowamoyal zalazun veruvol."],
      same: [["x#3e2 zalazun veruvol.", "xrowadoyagel zalazun veruvol."]],
      // The first of a level is not the level as a whole, as the closest relative is the relative.
      differ: [["x#3e2 zalazun veruvol.", "x#300 zalazun veruvol."], ["x#2,3 zalazun veruvol.", "x#2e3 zalazun veruvol."], ["x#1e-1 zalazun veruvol.", "x#e-1 zalazun veruvol."]],
      reader: { says: [
        { anchor: "generations.md#generation-counting", says: "`eK` = K steps deeper (nested deeper, descendants); `e-K` = K steps up (enclosing layer, ancestors).", name: "k-steps-deeper" },
        { anchor: "generations.md#generation-counting", says: "Counting: mantissa = which member of that generation, from the start or the end; no mantissa = the generation as a whole (before a digitless exponent the mantissa picks the kind of value instead: special-values.md#infinity-zero-and-hyperbole).", name: "mantissa-which-member" },
      ] },
    },
    {
      id: "number.kin",
      idKey: "wordFamily:number",
      shape: "word",
      summary: "kin number, a relative by generation and closeness",
      slots: [
        { roles: ["adjective", "subject", "object", "extraNoun"], family: ["number"], body: { markers: ["ro"], special: true, exponent: {}, digits: { min: 0, max: 0 } } },
        { roles: ["adjective", "subject", "object", "extraNoun"], family: ["number"], body: { markers: ["ro"], exponent: {}, digit: { min: 1 }, tails: [] } },
        { roles: ["act"], endings: ["named"], family: ["number"], body: { markers: ["ro"], special: true, exponent: {}, digits: { min: 0, max: 0 } } },
        { roles: ["act"], endings: ["named"], family: ["number"], body: { markers: ["ro"], exponent: {}, digit: { min: 1 }, tails: [] } },
      ],
      status: "allowed",
      cite: [
        { anchor: "generations.md#kin-generations", quote: "In Ageben a **kin number** names any blood relative by two things, the generation and how close the relative is." },
        { anchor: "generations.md#kin-generations", quote: "With no digit, the number names the closest." },
        { anchor: "generations.md#kin-generations", quote: "A closeness of 1 may be written out, and it changes nothing: `growubayabal` is a parent, as `growubal` is." },
        { anchor: "generations.md#kin-nouns", quote: "A kin number does that on `/z/`, `/d/`, or `/b/`, with no *person* word in front:" },
        { anchor: "generations.md#kin-nouns", quote: "On `/y/` only `-n` is a relative, and with another ending the number is a place you call out, as `yrodol` is." },
      ],
      agentText: [
        { anchor: "generations.md#kin-generations", says: "kin number = one number word for any blood relative: exponent = generation, mantissa = closeness, counted outward from the closest of that generation; no mantissa = 1 = the closest (`growubayabal` = `growubal`).", name: "kin-number-is" },
        { anchor: "generations.md#kin-generations", says: "Closest: `growudol` grandparent, `growubal` parent, `growamol` sibling, `growabal` child, `growadol` grandchild; 2: `growudoyadol` great-aunt / great-uncle, `growubayadol` aunt / uncle, `growamoyadol` first cousin, `growabayadol` niece / nephew, `growadoyadol` sibling's grandchild; 3: `growudoyagel` grandparent's first cousin, `growubayagel` parent's first cousin, `growamoyagel` second cousin, `growabayagel` first cousin's child, `growadoyagel` first cousin's grandchild.", name: "fifteen-words" },
        { anchor: "generations.md#kin-generations", says: "Birth order → ordinary rank right before the kin number, counted among those relatives (`zohoyol grodol growabal blazozon` 2nd child; `grobal` eldest, `gruobal` youngest).", name: "birth-order-rank" },
        { anchor: "generations.md#kin-generations", says: "In-law → through the spouse: `growubal blovobuyel gohuyam blazozon`.", name: "in-law-spouse" },
        { anchor: "generations.md#kin-nouns", says: "kin number on `/z/` `/d/` `/b/` = the relative as the noun (`zrowubal vowurol.` a parent walks); a plain number there stays an amount (`zragel vezuvel.`).", name: "kin-noun" },
        { anchor: "generations.md#kin-nouns", says: "Whose stays unsaid, never the speaker's by default; whose → a noun or name first, kin number on `/ɡ/` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zeyel growubal blazozon`): a kin noun hosts no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word.", name: "whose-noun-first" },
        { anchor: "generations.md#kin-nouns", says: "No `-x`{data-form=form.pluralMark.plural}: several = `zeyelx growubal blalazun`.", name: "no-plural" },
        { anchor: "generations.md#kin-nouns", says: "Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} that relative as the family counts it, adoption included; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} someone in that place who isn't strictly that relative (step-parent, *like a sibling*: `zalazun growamom blazozon.`); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the name you call them by (`zrowuban` Mom / Dad), a title after a name (`zalazun growubayadon` Aunt / Uncle Alazun), the call on `/y/` (`yrowuban`; on `/y/` with any other ending the number is a shouted place); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the relative already mentioned (`zrowubar`).", name: "kin-endings" },
      ],
      accept: [
        { text: "zalazun growamol blazozon vowurol.", teach: true }, { text: "zalazun g#2e-1 blazozon vowurol.", teach: true }, { text: "zazozon zalazun zal growamol.", teach: true },
        { text: "zohoyol grodol growabal blazozon vowurol.", teach: true }, { text: "growubayabal", teach: true },
        { text: "zrowubal vowurol.", teach: true }, { text: "zeyel growubal blazozon vowurol.", teach: true }, { text: "zalazun growamom blazozon.", teach: true },
        { text: "zrowuban vowurol.", teach: true }, { text: "yrowuban", teach: true }, { text: "zalazun g@#2e-1 vowurol.", teach: true }, { text: "zrowubal vowurol. zrowubar vehohel.", teach: true },
        "zalazun drowubal vayebel.", "zazozon vezuyol browubal.", "zeyel g#3e2 blazozon vowurol.", "yrowuban zazozon vowurol.",
      ],
      reject: ["zalazun growamoyal vowurol.", "zrowubalx vowurol."],
      same: [
        ["zeyel growubayabal blazozon vowurol.", "zeyel growubal blazozon vowurol."], ["zrowubayabal vowurol.", "zrowubal vowurol."],
        ["zeyel g#3e2 vowurol.", "zeyel growadoyagel vowurol."], ["zeyel g#3e-2 vowurol.", "zeyel growudoyagel vowurol."], ["zeyel g#e2 vowurol.", "zeyel growadol vowurol."],
      ],
      differ: [
        ["zeyel g#3e2 vowurol.", "zeyel g#300 vowurol."], ["zeyel g#2e-1 vowurol.", "zeyel g#e-1 vowurol."], ["zeyel growamol vowurol.", "zeyel grol vowurol."],
        ["zalazun g#1e0 blazozon vowurol.", "zalazun grobal blazozon vowurol."], ["zalazun growamom blazozon.", "zalazun growamol blazozon."], ["zrowuban vowurol.", "zrowubal vowurol."],
      ],
      reader: { says: [
        { anchor: "generations.md#kin-generations", says: "Closeness rule: go up from the person to the ancestor shared with the relative, then down to the relative; the smaller step count plus one = closeness (aunt: 2 up, 1 down → 2). In the person's own generation the two counts are equal and nothing is added (sibling 1, first cousin 2). It goes on past 3.", name: "closeness-rule" },
        { anchor: "generations.md#kin-generations", says: "No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject → each member is that relative of the others: `zazozon zalazun zal growamol.`", name: "no-word-after" },
        { anchor: "generations.md#kin-generations", says: "Anything whose generations branch reads the same way (versions of a document: `growubal` the version this one was made from).", name: "whatever-branches" },
      ] },
      choose: [
        { anchor: "generations.md#kin-generations", name: "non-kin", picks: [{ form: "not these forms, since they are not generations", when: "friends, bosses and other non-kin relations" }] },
      ],
    },
    // ---- the two bodies a kin number has no reading for (the free-number site, enforce-word.ts) ----
    {
      id: "number.reserved.kinFromEnd",
      shape: "word",
      rejection: "kinFromEnd",
      slotsList: "rejected",
      slots: [
        { roles: ["adjective", "subject", "object", "extraNoun"], family: ["number"], body: { markers: ["ruo"], exponent: {}, digit: { min: 0 }, tails: [] } },
        { roles: ["act"], endings: ["named"], family: ["number"], body: { markers: ["ruo"], exponent: {}, digit: { min: 0 }, tails: [] } },
      ],
      status: "open",
      note: "The digit of a kin number is a closeness, and there is no farthest relative to count back from.",
      advice: "For birth order, put an ordinary rank before the kin number (`zohoyol gruobal growabal blazozon`, the youngest child). On `/x/`, `/h/` and `/v/` the count from the end stays (`x#-1e2`).",
      message: "the digit of a kin number says how close the relative is, and there is no farthest one to count back from (`g#-1e0`); for birth order put an ordinary rank before the kin number (`zohoyol gruobal growabal blazozon`, the youngest child)",
      cite: [{ anchor: "generations.md#kin-generations", quote: "A kin number has no count from the end, because there is no farthest relative to count back from, and no digit `0`, because nobody is closer than the closest." }],
      agentText: [
        { anchor: "generations.md#kin-generations", says: "No reading for a count from the end (`#-` / `ruo`{data-form=form.numberMarker.rankFromEnd}) or a digit `0` on a kin number: no relative is the farthest, none closer than the closest.", name: "no-end-no-zero" },
      ],
      accept: ["x#-1e2 zalazun veruvol.", "h#-1e2 zazozon vowurol.", "zohoyol gruobal growabal blazozon vowurol."],
      reject: ["zalazun g#-1e0 blazozon vowurol.", "zeyel gruowadoyabal vowurol.", "z#-1e0 vowurol.", "y@#-1e0."],
    },
    {
      id: "number.reserved.kinZero",
      shape: "word",
      rejection: "kinZero",
      slotsList: "rejected",
      slots: [
        { roles: ["adjective", "subject", "object", "extraNoun"], family: ["number"], body: { markers: ["ro"], exponent: {}, digit: { min: 0, max: 0 } } },
        { roles: ["act"], endings: ["named"], family: ["number"], body: { markers: ["ro"], exponent: {}, digit: { min: 0, max: 0 } } },
      ],
      status: "open",
      note: "The digit of a kin number is a closeness, and none is closer than 1.",
      advice: "Leave the digit out for the closest relative (`growamol`, a sibling). On `/x/`, `/h/` and `/v/` the zeroth member stays (`x#0e0`).",
      message: "the digit of a kin number says how close the relative is, and none is closer than 1 (`g#0e0`); leave the digit out for the closest (`growamol`, a sibling)",
      cite: [
        { anchor: "generations.md#kin-generations", quote: "A kin number has no count from the end, because there is no farthest relative to count back from, and no digit `0`, because nobody is closer than the closest." },
        { anchor: "special-values.md#zero-exponent", quote: "On a noun or `/ɡ/` that digit does another job, and `0` has no reading there." },
      ],
      agentText: [
        { anchor: "generations.md#kin-generations", saidBy: "number.reserved.kinFromEnd#no-end-no-zero" },
        { anchor: "special-values.md#zero-exponent", saidBy: "number.exp.zero#on-rank-exponent (src/grammar/numbers/special-values.ts)" },
      ],
      accept: ["x#0e0 zalazun veruvol.", "zazozon gromowal vayebel.", "zeyel growamol blazozon vowurol."],
      reject: ["zalazun g#0e0 blazozon vowurol.", "zeyel g#0e-1 vowurol.", "z#0e0 vowurol.", "y@#0e0."],
    },
  ],
  prose: {
    judged: ["generations.md"],
    noise: [
      { anchor: "generations.md#generation-counting", quote: "with no mantissa the exponent is the only thing the number states", why: "a reading claim: `xrowamol` and `xrol` both parse" },
      { anchor: "generations.md#kin-generations", quote: "One rule gives every cell of the table, and it goes on past 3.", why: "a reading claim: how to work out a closeness" },
      { anchor: "generations.md#kin-generations", quote: "With no `bl-` word after a joined subject, each member is that relative of the others.", why: "a reading claim: `zazozon zalazun zal growamol.` parses" },
      { anchor: "generations.md#kin-generations", quote: "It counts only the relatives that number names", why: "a reading claim: what the ordinary rank counts" },
      { anchor: "generations.md#kin-nouns", quote: "A kin number takes no `-x`, as no number does.", why: "the rule is `numberPlural`'s, which rejects `zrowubalx`" },
      { anchor: "generations.md#kin-nouns", quote: "The four endings do what they do on [every number](/number-markers#number-endings):", why: "a reading claim; no form is ruled out" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "generations.md#generation-counting", quote: "On `/h/`, `/v/`, and `/y/`, generations work the same way when the series comes in levels (*for the 3rd time at level +2*, *place 3rd at level +2*, …)." }, works: "zazozon vowurol ….", fill: [{ roles: ["adverb"], family: ["number"], body: { markers: ["ro", "ruo"], exponent: { digits: { min: 1 } }, digit: { min: 1 } }, endings: ["concrete"], plural: false }] },
    { cite: { anchor: "generations.md#generation-counting", quote: "On `/h/`, `/v/`, and `/y/`, generations work the same way when the series comes in levels (*for the 3rd time at level +2*, *place 3rd at level +2*, …)." }, works: "zazozon ….", fill: [{ roles: ["verb"], family: ["number"], body: { markers: ["ro", "ruo"], exponent: { digits: { min: 1 } }, digit: { min: 1 } }, endings: ["concrete"], plural: false }] },
    { cite: { anchor: "generations.md#generation-counting", quote: "On `/h/`, `/v/`, and `/y/`, generations work the same way when the series comes in levels (*for the 3rd time at level +2*, *place 3rd at level +2*, …)." }, works: "… zazozon vowurol.", fill: [{ roles: ["act"], family: ["number"], body: { markers: ["ro", "ruo"], exponent: { digits: { min: 1 } }, digit: { min: 1 } }, endings: ["concrete"], plural: false }] },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "generations.md#generation-counting", order: ["number.generation#exponent-with-digits", "reader number.generation#k-steps-deeper", "number.generation#letter-picks-job", "reader number.generation#mantissa-which-member", "number.generation#spoken-like-any", "number.generation#exponent-omitted-focus", "number.generation#same-when-series", "number.generation#comma-vs-exponent"] },
      { anchor: "generations.md#kin-generations", order: ["number.kin#kin-number-is", "number.kin#fifteen-words", "reader number.kin#closeness-rule", "word.bl (src/grammar/clause/core.ts)", "reader number.kin#no-word-after", "number.kin#birth-order-rank", "number.reserved.kinFromEnd#no-end-no-zero", "number.kin#in-law-spouse", "reader number.kin#whatever-branches", "choose number.kin#non-kin"] },
      { anchor: "generations.md#kin-nouns", order: ["number.kin#kin-noun", "number.kin#whose-noun-first", "number.kin#no-plural", "number.kin#kin-endings"] },
    ],
  },
} satisfies GrammarFile;
