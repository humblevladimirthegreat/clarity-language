// The rows of root-tails.md, compounds.md, compound-families.md, conversation-length.md and tail-suffixes.md (the
// compounds family): what the engines do today (filled in P2 of grammar-tables-compounds-pronouns).
//
// Which `x` family a word is, the stack order and a root's shape are the word grammar's (`word.peggy`: the order
// `HookPrefix / ValueCompound / LateralCompound / AbilityCompound / NumericPrefix / OrdinaryCompound`), and the
// dictionary compounds and tail suffixes are lexicon rows: no row states them, and their absolutes are pending.
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/compounds.ts",
  wordRules: [
    {
      // The bid of conversation-length.md in a clause body: the parser raises `abilitySlot` (enforce-word.ts, letters
      // v g), whose row (intention/ability.ts) cites the section too. The page states the rule, so the row is `allowed`
      // and its rejection is ruled. No slot field says *x + one vowel*, so the row names the ending only.
      id: "compounds.bidInClause",
      feature: "a conversation-length bid (name + x + vowel + -n) in a clause body",
      rejection: "abilitySlot",
      endings: ["named"],
      cite: [
        { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." },
        { anchor: "conversation-length.md#conversation-length", quote: "In a clause body, a name with `x`, a vowel, and `-n` is not a word." },
      ],
      agentText: [
        { anchor: "conversation-length.md#conversation-length", says: "Near misses: on a verb or adjective `x`{data-form=form.wordMark.compoundSeam} + vowel is ability; a sake word takes `th`{data-form=form.wordMark.reachSeam} + vowel (`guwathal`); a bid sits only on a named citation or a `/y/` call with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; in a clause body, a name with `x`{data-form=form.wordMark.compoundSeam}, a vowel and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is not a word." },
      ],
      accept: [{ text: "alazuxen.", teach: true }, { text: "yalazuxon.", teach: true }, "zalazun dazozon vayebel."],
      reject: ["zalazun dazozoxon vayebel.", "dazozoxan"],
    },
  ],
  constructions: [
    // ---- compounds.md#two-roots-one-word ----
    // Every word with a mid-word `x` (an ordinary compound, a stack, an ability word, a numeric or hook prefix) traces
    // this family; which `x` family it is, is the word grammar's. No slot field says *a mid-word `x`*. A seam word
    // written with none (a sake word, a reach vowel, a lateral, a holder, a role compound, a role pointer) traces its
    // `word.xFamily.*` id alone (`X_SPELLED`, construction-trace.ts), so this row's home is the section that teaches `x`.
    {
      id: "word.family.x",
      shape: "word",
      summary: "mid-word x compound",
      slots: [{}],
      reads: { class: "structure", classKey: "wordFamily:x", classNote: "Read by its `xFamily`" },
      status: "allowed",
      cite: [
        { anchor: "compounds.md#two-roots-one-word", quote: "In Ageben you write both roots in one word and put `x` between them." },
      ],
      accept: [{ text: "zazozon dodozexohahal vayebel.", teach: true }, { text: "gagamaxolamal", teach: true }, "zazozoxalazun vowurol.", "zrawaxolamal vayebel.", "alazuxen."],
      reject: [],
    },
    // The reader also sets `built: "compound"` (read-context.ts, BUILT_X); not written as `values`, as numeric-prefixes.ts
    // does. The solver's compound head (row 12, `compoundHeads` in steps.ts: the last right root, then the lexicon's
    // compound rows) is a step behind the `widen` switch, which no `solve` template states.
    {
      id: "word.xFamily.compound",
      shape: "word",
      summary: "ordinary x compound",
      placement: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { roles: ["subject", "object", "extraNoun", "verb", "adjective", "nextDescriber", "adverb", "stance", "act", "joiner"] }, min: 0, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { name: "x", spell: ["x"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "ending", endings: ["concrete", "abstract", "named", "resume", "nameInstance"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      reads: { class: "label", classKey: "xFamily:compound" },
      solve: {
        fn: "Translator.finish",
        table: {
          row: 12,
          title: "Compound head (switch `widen`)",
          keys: "step `compoundHeads`",
          anchors: "`compounds.md#two-roots-one-word`",
          program: "`head(C, H).` facts and the generic widen rule; it runs only from compound to head",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "compounds.md#two-roots-one-word", quote: "In Ageben you write both roots in one word and put `x` between them." },
        { anchor: "compounds.md#two-roots-one-word", quote: "The root before `x` is written without an ending: `uwedal` *peanut* and `ubudal` *butter* make `uwedaxubudal`." },
        { anchor: "compounds.md#two-roots-one-word", quote: "The last root is the kind of thing, and the root before `x` specifies it, by its field or by an extra label." },
        { anchor: "compounds.md#two-roots-one-word", quote: "Two names join the same way: `zazozoxalazun` is one person, *Azozon-Alazun*." },
        { anchor: "compounds.md#one-thing-or-two", quote: "Joined with `x` they name one person, and as two words with a join they name two people" },
        { anchor: "proper-names.md#multipart-names", quote: "A **hyphenated name** (*Mary-Kate*, *Coffee-Tea*) is one word: roots join left to right with mid-word `x`, and `-n` names the whole." },
        { anchor: "compound-families.md#families-by-shape", quote: "When a full root follows `x`, the word is an ordinary compound." },
        { anchor: "compound-families.md#ordinary-compound-order", quote: "To narrow a compound further, or to build a hyphenated name from several labels, add another root with another `x`." },
        { anchor: "compound-families.md#which-family-is-this", quote: "With a full root after `x`, the word is an ordinary compound: in a word for a kind of thing that root is the kind (`zuwedaxubudal` *peanut butter*), and in a name the roots are labels in order (`zogudaxedudaxowulan`)." },
      ],
      agentText: [
        { anchor: "compounds.md#two-roots-one-word", says: "two roots in one word with `x`{data-form=form.wordMark.compoundSeam} between them = one thing: one role letter in front, one ending for the whole word, on the last root, as in any word of several roots; no ending on the root before `x`{data-form=form.wordMark.compoundSeam} (`uwedal` + `ubudal` → `zuwedaxubudal` = peanut butter).", name: "two-roots-in" },
        { anchor: "compounds.md#two-roots-one-word", says: "The last root = the kind of thing; the root before `x`{data-form=form.wordMark.compoundSeam} specifies it (its field, an extra label): `zodozexohahal` = a dog house, `zohahaxodozel` = a house dog.", name: "last-root-kind" },
        { anchor: "compounds.md#two-roots-one-word", says: "The word fills one role under any role letter: `zazozon dodozexohahal vayebel.` = Azozon sees a dog house; `gagamaxolamal` = in love (the crush kind).", name: "word-fills-one" },
        { anchor: "compounds.md#two-roots-one-word", says: "Two names join the same way: `zazozoxalazun` = one person.", name: "two-names-join" },
        { anchor: "compounds.md#one-thing-or-two", says: "Two things → two words; *and* between them → a join closing the list (`zohowel zurewel zam` = a hammer and a wrench); one thing → one word with `x`{data-form=form.wordMark.compoundSeam} (`zuwedaxubudal`); one familiar kind already in the dictionary → that entry, no `x`{data-form=form.wordMark.compoundSeam} (`zerulalogobal` = raincoat, `zoheleboral` = doorbell).", name: "two-things-two" },
        { anchor: "compounds.md#one-thing-or-two", says: "Contrast: `zazozon duwedaxubudal vumewel.` = Azozon finds peanut butter vs `zazozon duwedal dubudal dal vumewel.` = Azozon finds a peanut and butter; `zazozoxalazun vowurol.` = one person walks vs `zazozon zalazun zal vowurol.` = two people walk.", name: "contrast-azozon-finds" },
        { anchor: "compound-families.md#families-by-shape", says: "A full root after `x`{data-form=form.wordMark.compoundSeam} → ordinary compound or hyphenated name (`zuwedaxubudal`, `zaloxolowon`); a root is ≥ 3 letters, so one or two vowels left of `x`{data-form=form.wordMark.compoundSeam} are never a root.", name: "full-root-after", pending: "which `x` family a word is, is the word grammar's (`word.peggy`); no field states it" },
        { anchor: "compound-families.md#families-by-shape", says: "Contrast: `yazozoxon.` (a bid on Azozon's name) vs `yazozoxalazun.` (calls one person, Azozon-Alazun).", name: "contrast-bid-on" },
        { anchor: "compound-families.md#ordinary-compound-order", says: "more pieces → another root with another `x`{data-form=form.wordMark.compoundSeam} each time, roots in the order English uses in one word; one ending, at the end of the whole word.", name: "more-pieces-another" },
        { anchor: "compound-families.md#ordinary-compound-order", says: "Sense compound: last root = the kind, each earlier root narrows it (`zodozexohahal` = a dog house, `zohahaxodozel` = a house dog; `gagamaxolamal`; `zahelan duwedaxubudaxagedel vayebel.` = Ahelan sees a peanut butter croissant).", name: "sense-compound-last" },
        { anchor: "compound-families.md#ordinary-compound-order", says: "Name (a person or a shop): roots = labels in order, none is the kind (`zogudaxedudaxowulan`); hyphenated names use the same order, first piece first.", name: "name-person-or" },
        { anchor: "compound-families.md#which-family-is-this", says: "`x`{data-form=form.wordMark.compoundSeam} = combine, head on the right (the piece after `x`{data-form=form.wordMark.compoundSeam} is what the word is): a full root → ordinary compound, the kind in a sense compound (`zuwedaxubudal`), labels in order in a name (`zogudaxedudaxowulan`); a single vowel + ending → a grade of the piece before it: on a name with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} as a conversation-length bid = how long you can talk (`yalazuxon.`), on a verb, an adjective or `oda` = ability (`vozuyexol`)." },
        { anchor: "proper-names.md#multipart-names", says: "Hyphenated name = one word: roots joined left to right with mid-word `x`{data-form=form.wordMark.compoundSeam}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the whole (`zaloxolowon`, `zaloxolowon golowon`, `zogudaxedudan`)." },
        { anchor: "compound-families.md#ordinary-compound-order", says: "Not this stack: a family name (a separate `/ɡ/` word after the given name: `zaloxolowon golowon`); a viewpoint lateral (`th`{data-form=form.wordMark.reachSeam} joins the direction and whose facing counts: `gewuhothazozon`; the second root is a point of view, not a kind); a short office handle (one root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}); a dictionary compound (one listed word, not a list you extend: `zoheleboral`).", name: "near-miss" },
      ],
      accept: [
        { text: "zazozon dodozexohahal vayebel.", teach: true },
        { text: "zazozon duwedaxubudal vumewel.", teach: true },
        { text: "gagamaxolamal", teach: true },
        "zazozoxalazun vowurol.",
        "zazozon dodozexohahaxanal vayebel.",
        "odozexohahal.",
        { text: "zaloxolowon vowurol.", teach: true },
        { text: "zuwedaxubudal", teach: true },
        { text: "yazozoxalazun.", teach: true },
        { text: "zahelan duwedaxubudaxagedel vayebel.", teach: true },
        { text: "zogudaxedudaxowulan", teach: true },
      ],
      reject: ["zuwedalxubudal"],
      differ: [
        ["yazozoxalazun.", "yazozoxon."],
        ["zazozon dodozexohahal vayebel.", "zazozon dohahaxodozel vayebel."],
        ["zazozon duwedaxubudal vumewel.", "zazozon duwedal dubudal dal vumewel."],
        ["zazozoxalazun vowurol.", "zazozon zalazun zal vowurol."],
      ],
      choose: [
        { anchor: "compounds.md#words-you-look-up-not-build", name: "dictionary-word-exists", picks: [{ form: "that word, since its entry names the familiar kind (a hand-built `x`{data-form=form.wordMark.compoundSeam} word is correct too and says only the literal pairing: `zohexeboral` = a bell on a door)", when: "a dictionary word exists" }, { form: "join with `x`{data-form=form.wordMark.compoundSeam}, or use two words", when: "the pairing is not in the dictionary" }] },
        { anchor: "compounds.md#one-thing-or-two", name: "someone-named-from", picks: [{ form: "a role compound", when: "someone named from an event (*someone who teaches*)" }] },
      ],
    },
    // ---- conversation-length.md#conversation-length ----
    // A bid is an ability-family word (`AbilityCompound`, xFamily ability) whose `-n` with no role letter, or under /y/,
    // is a greeting token (tokens.ts). No slot field says *x + one vowel* or *no role letter*. With no letter the reader
    // keys it `reading:greeting` (frame force), under /y/ `edge:vocative` (frame call), two classes that other families'
    // rows hold, so `reads` names no key. Its value: the same speaker's later bid, which the resolve stage reads as a
    // goodbye, is a departure (`bid: departure`) on `o`, `e` or `u`; on `a` it gets none and reads as an ordinary bid.
    {
      id: "token.greeting",
      idKey: "lexReading:greeting",
      shape: "word",
      summary: "conversation-length bid (citation + x + vowel + -n)",
      slots: [{ endings: ["named"] }],
      reads: { class: "frame:force", values: { bid: "departure", scale: "open>back>front>close" } },
      solve: [
        {
          fn: "bidRow",
          rules: [{ head: "holds(bid(Who, V, N))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
          table: {
            row: 80,
            title: "A bid offers how much time its greeter has",
            keys: "`reading:greeting` (frame force) with a stance vowel, alone in its sentence",
            anchors: "`conversation-length.md#conversation-length`",
            program: "`holds(bid(Who, V, N)) :- on(Id).`, `Who` the name the bid greets with (`azozoxan.`: `bid(azozo,open,4)`), the speaker word's `sp(\"…\")` for `uwexun.`, `V` the vowel's job, and `N` its place on the size series, `open` 4, `back` 3, `front` 2, `close` 1 (the row's `reads.values.scale`). A departure (`azozon. zazozon vowurol. azozoxon.`) is a bid on the same scale. Left: a bid with a frame, detail, link or claim of its own; a call with a vowel (`yalazuxon.`) stays its call's, R4a-8",
          },
        },
        {
          fn: "bidRow",
          rules: [
            { head: "holds(narrowed(N))", body: ["holds(bid(W, V, N))", "holds(bid(X, U, M))", "M < N", "on(Id)"], kind: "holds", trace: "Id" },
            { head: "holds(limit(V))", body: ["holds(bid(W, V, N))", "not holds(narrowed(N))", "on(Id)"], kind: "holds", trace: "Id" },
          ],
          table: {
            row: 81,
            title: "The least bid of a conversation is its limit",
            keys: "`reading:greeting` (frame force) with a stance vowel, alone in its sentence",
            anchors: "`conversation-length.md#conversation-length`",
            program: "Beside row 80's term, under each bid's `on(Id)`: `holds(narrowed(N)) :- holds(bid(W, V, N)), holds(bid(X, U, M)), M < N.` and `holds(limit(V)) :- holds(bid(W, V, N)), not holds(narrowed(N)).`, so the lesser of two parties' bids is the shared limit (`azozoxan. alazuxen.`: `limit(front)`), and a later, lower bid narrows it while a higher one leaves it (`azozoxan. alazuxen. azozoxun.`: `limit(close)`; `azozoxen. alazuxan.`: `limit(front)`). Left: the log's conversations are not told apart, so a bid before a goodbye still counts after it",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "conversation-length.md#conversation-length", quote: "A name with this vowel is a **bid**: your offer of how much time you have." },
        { anchor: "conversation-length.md#conversation-length", quote: "A name takes only one of these vowels." },
        { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." },
        { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." },
        { anchor: "conversation-length.md#conversation-length", quote: "A bid on `o`, `e` or `u` from a name that has already greeted is its departure." },
        { anchor: "conversation-length.md#conversation-length", quote: "The table gives `a` no departure reading, so there are three forms for leaving:" },
        { anchor: "compound-families.md#families-by-shape", quote: "On a name with `-n`, said as a greeting or a call, the vowel says how long you can talk: `yalazuxon.` is *Alazun, I have a few minutes*." },
        { anchor: "compound-families.md#which-family-is-this", quote: "On a name with `-n`, said as a conversation-length bid, it's how long you can talk (`yalazuxon.`)" },
      ],
      agentText: [
        { anchor: "compound-families.md#families-by-shape", says: "`x`{data-form=form.wordMark.compoundSeam} rows, by what follows `x`{data-form=form.wordMark.compoundSeam}: one vowel + the ending → the vowel's meaning depends on the word: on a name with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, as a greeting or a call = conversation length (`yalazuxon.`); on a verb, an adjective or the special word `oda` = ability (`vozuyexol`)." },
        { anchor: "compound-families.md#which-family-is-this", saidBy: "word.xFamily.compound" },
        { anchor: "conversation-length.md#conversation-length", says: "bid = `x`{data-form=form.wordMark.compoundSeam} + one vowel before `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a greeting (your own name + period) or a call (their name under `/y/`): your offer of how much time you have; about the conversation, not a grade of the person.", name: "bid-one-vowel" },
        { anchor: "conversation-length.md#conversation-length", says: "At arrival the vowel sets how long you expect the conversation to last: `a`{data-form=form.vowelSeries.open} open-ended (`SELFxan.` we can stay), `o`{data-form=form.vowelSeries.back} a few minutes (`yalazuxon.`), `e`{data-form=form.vowelSeries.front} one slot, one ask or comment (`alazuxen.`), `u`{data-form=form.vowelSeries.close} passing, just acknowledging and not opening a talk (`yalazuxun.`).", name: "at-arrival-vowel" },
        { anchor: "conversation-length.md#conversation-length", says: "At departure, your own name with the reduced level says how soon you are leaving: `SELFxon.` leaving soon, `SELFxen.` about to leave, `SELFxun.` leaving right now; `a`{data-form=form.vowelSeries.open} has no departure reading.", name: "at-departure-your" },
        { anchor: "conversation-length.md#conversation-length", says: "In a text, a name's first bid = arrival; a bid from a name that already greeted = departure, on `o`{data-form=form.vowelSeries.back}, `e`{data-form=form.vowelSeries.front} or `u`{data-form=form.vowelSeries.close}.", name: "in-text-name" },
        { anchor: "conversation-length.md#conversation-length", says: "The other person can answer with their own bid; the lesser bid sets the shared limit, `a`{data-form=form.vowelSeries.open} > `o`{data-form=form.vowelSeries.back} > `e`{data-form=form.vowelSeries.front} > `u`{data-form=form.vowelSeries.close}.", name: "other-person-can" },
        { anchor: "conversation-length.md#conversation-length", says: "One scale throughout a conversation: a smaller level narrows the remaining time.", name: "one-scale-throughout" },
        { anchor: "conversation-length.md#conversation-length", says: "Only one of these vowels per name; on a full name the vowel goes on the given name (`aloxon golowon.`), and a family name takes no bid (`x`{data-form=form.wordMark.compoundSeam} + vowel on a `/ɡ/` word is ability).", name: "only-one-of" },
      ],
      accept: [{ text: "alazuxen.", teach: true }, { text: "yalazuxon.", teach: true }, "azozoxan. alazuxen.", { text: "yalazuxun.", teach: true }, { text: "aloxon golowon.", teach: true }, "azozon. zazozon vowurol. azozoxon.", "azozon. zazozon vowurol. azozoxan."],
      reject: ["alazuxexon."],
      // The vowel is the bid's own value (`values.stanceVowel`), so each of the four reads apart.
      differ: [["alazuxen.", "yalazuxen."], ["alazuxan.", "alazuxon."], ["alazuxon.", "alazuxen."], ["alazuxen.", "alazuxun."]],
    },
  ],
  prose: {
    judged: ["root-tails.md", "compounds.md", "compound-families.md", "conversation-length.md", "tail-suffixes.md"],
    noise: [
      { anchor: "root-tails.md#root-tails", quote: "So learn each kind from the **Echo** column, for example `h` for places because `/h/` says where, and learn `r` on its own, because it has no echo.", why: "learning advice; no form is ruled out" },
      { anchor: "root-tails.md#root-tails", quote: "No rule of grammar depends on either one, and you never build a root from its tail: you learn each root as a word.", why: "says no grammar reads a tail" },
      { anchor: "root-tails.md#root-tails", quote: "When no job fits, go by the thing's outline: hollow `a`, long `o`, round or compact `e`, sharp `u`.", why: "how roots are coined; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", quote: "In every kind but feelings, it usually says how big the thing is compared with you.", why: "a root's meaning hint; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", quote: "Feelings have no size, so the middle `e` of `evemu` *fear* has no meaning.", why: "a root's meaning hint; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", quote: "The `w` says a tool, the last `e` says one whole thing, and the middle `e` says it's no bigger than your hand.", why: "an example's gloss" },
      { anchor: "root-tails.md#beginner-practice", quote: "The new words are animals, so use each tail to remember which root is which; no grammar reads it.", why: "practice instructions" },
      { anchor: "compounds.md#compounds", quote: "If the dictionary lists the word, you look it up, and it has no `x`; if it doesn't, you can build the word yourself by putting `x` between the two roots.", why: "page overview; the rules are in its sections" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "The entry names the familiar kind, while a word you build with `x` says only the literal pairing", why: "word-choice advice; the reader keys no value for a familiar kind" },
      { anchor: "compounds.md#one-thing-or-two", quote: "One thing doesn't always take an `x`.", why: "word-choice advice; both forms parse" },
      { anchor: "compounds.md#beginner-fix-it", quote: "`zohexeboral` is a correct word, but it says only the literal pairing, *a bell on a door*.", why: "practice; the word parses" },
      { anchor: "compound-families.md#families-by-shape", quote: "You've built words from two roots joined with `x`, and you've looked up dictionary words that have no `x`.", why: "a recap of earlier pages" },
      { anchor: "compound-families.md#ordinary-compound-order", quote: "It has no `x`, so it is not this stack.", why: "a contrast note on another form" },
      { anchor: "compound-families.md#which-family-is-this", quote: "A direction root takes only `e` after `th` as a reach vowel, and a direction with `th` and `e` needs its landmark in a `bl-` word", why: "restates `labelReachArrow` and `landmarkLateralBound`, whose rule is viewpoint.md#landmark-facing's" },
      { anchor: "conversation-length.md#conversation-length", quote: "English *I can stay a while* or *I only have a minute* tells the other person how long you can talk.", why: "describes English, not a form" },
      { anchor: "conversation-length.md#intermediate-ageben-to-english", quote: "*I only have time for one thing.* / *I'm about to leave.*", why: "practice; an English gloss" },
      { anchor: "conversation-length.md#intermediate-pick-one", quote: "**`u`** says there is no time to talk; **`a`** would say you have time to stay.", why: "practice; a reading of one answer" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "The two letters already say what kind of thing the word names, so it needs no second root such as *person*.", why: "a meaning note; no form is ruled out" },
    ],
    pending: [
      { anchor: "root-tails.md#root-tails", quote: "Every root ends in a **tail**, its last two letters", why: "a root's shape is the word grammar's and the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", quote: "A country or territory name has no tail, because it's spelled from the English sound", why: "the shape of a place-name root is the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", quote: "A three-letter root, such as the `eze` of `ezel` *zebra*, has only two vowels and no middle vowel.", why: "a root's shape is the word grammar's; no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "A few dictionary words end in a bare tail in place of a second root, and those have no join letter.", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "compound-families.md#families-by-shape", quote: "On the left of `x`, a root is at least three letters, so one or two vowels there are never a root.", why: "which `x` family a word is, is the word grammar's (word.peggy); no field states it" },
      { anchor: "compound-families.md#families-by-shape", quote: "Each opens with `w`, a reach vowel, and a part consonant, and only a noun inside its stem takes `x`.", why: "the role compound's shape is the word grammar's (the roles batch's construction)" },
      { anchor: "compound-families.md#ordinary-compound-order", quote: "but is never one piece of a stack.", why: "the stack's pieces are the word grammar's; also the open role-compound entry of unassigned-reserved.md (roles batch)" },
      { anchor: "compound-families.md#which-family-is-this", quote: "After a sake root, letters that look like a root are always that tail.", why: "the sake-tail split is the word grammar's; no field states it" },
      { anchor: "compound-families.md#which-family-is-this", quote: "so the word is the sake word `guwatham` with a feeling tail, never a lateral.", why: "the sake-tail split is the word grammar's; no field states it" },
      { anchor: "compound-families.md#which-family-is-this", quote: "A [role compound](/roles#role-compounds) can take a compound as its stem, but it is never one piece of another compound.", why: "the stack's pieces are the word grammar's; also the open role-compound entry of unassigned-reserved.md (roles batch)" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "A dictionary word is looked up, never built.", why: "only the lexicon's rows are dictionary words (`zodozehal` is not in the lexicon); no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "The left piece is always a five-letter root, and there is no join letter after it.", why: "a lexicon entry's shape; no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "you never add a tail to a root on the spot", why: "only the lexicon's rows are words (`zodozehal` is not in the lexicon); no field states it" },
    ],
  },
  summaries: {
    texts: [
      { anchor: "root-tails.md#root-tails", says: "Tail consonant = kind: `z`{data-form=form.letter.alveolarFricative} creatures, `y`{data-form=form.letter.palatalGlide} people, `m`{data-form=form.letter.labialNasal} mind and feeling, `b`{data-form=form.letter.labialStop} body and what goes on it, `v`{data-form=form.letter.labiodentalFricative} doing, playing, moving, `h`{data-form=form.letter.glottalFricative} places and fixtures, `l`{data-form=form.letter.lateral} nature and raw stuff, `d`{data-form=form.letter.alveolarStop} food and drink, `w`{data-form=form.letter.labialGlide} tools, `g`{data-form=form.letter.velarStop} signs and marks, `r`{data-form=form.letter.approximant} counting, time, money, `n`{data-form=form.letter.alveolarNasal} titles.", name: "tail-consonant-kind", kind: "noise", about: "lexicon", why: "a root's meaning hint; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", says: "Echo: each tail consonant but `r`{data-form=form.letter.approximant} matches another use of its letter (role letters `z`{data-form=form.roleLetter.subject} `b`{data-form=form.roleLetter.extraNoun} `v`{data-form=form.roleLetter.verb} `h`{data-form=form.roleLetter.adverb} `d`{data-form=form.roleLetter.object} `w`{data-form=form.roleLetter.nextDescriber} `g`{data-form=form.roleLetter.adjective}; endings `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the content scale's three; `y`{data-form=form.roleLetter.act} the call); the role letter changes with the role, the tail stays (`zogozel` / `dogozel`).", name: "echo-each-tail", kind: "noise", about: "lexicon", why: "a memory aid; no grammar reads a tail" },
      { anchor: "root-tails.md#root-tails", says: "Tail vowel = job (`u`{data-form=form.vowelSeries.close} undoes, as on phonology.md#opposite-vowels): `a`{data-form=form.letter.openVowel} holds or gathers, `o`{data-form=form.letter.backVowel} order, `e`{data-form=form.letter.frontVowel} one whole thing, `u`{data-form=form.letter.closeVowel} takes away or works against.", name: "tail-vowel-job", kind: "noise", about: "lexicon", why: "a root's meaning hint; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", says: "Several jobs fit → `u`{data-form=form.letter.closeVowel}, then `a`{data-form=form.letter.openVowel}, then `o`{data-form=form.letter.backVowel}.", name: "several-jobs-fit", kind: "noise", about: "lexicon", why: "how roots are coined; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", says: "No job fits → outline (hollow `a`{data-form=form.letter.openVowel}, long `o`{data-form=form.letter.backVowel}, round or compact `e`{data-form=form.letter.frontVowel}, sharp `u`{data-form=form.letter.closeVowel}); feeling → which way it points (toward others `a`{data-form=form.letter.openVowel} `azama` smile, toward someone's standing or what comes next `o`{data-form=form.letter.backVowel} `ozemo` salute, inward `e`{data-form=form.letter.frontVowel} `ureme` relief); action → how it unfolds (with others `a`{data-form=form.letter.openVowel} `ubuva` party, along a course `o`{data-form=form.letter.backVowel} `eruvo` run, once on the spot `e`{data-form=form.letter.frontVowel} `aguve` cartwheel).", name: "no-job-fits", kind: "noise", about: "lexicon", why: "how roots are coined; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", says: "Memory aid only: no grammar rule depends on the tail, and no root is built from one.", name: "memory-aid-only", kind: "noise", about: "lexicon", why: "says no grammar reads a tail" },
      { anchor: "root-tails.md#root-tails", says: "Grammar-word roots: the tail describes the root's everyday thing, never the grammar meaning (`thezem`, same root as `ezel` *zebra*).", name: "grammar-word-roots", kind: "noise", about: "lexicon", why: "a root's meaning hint; no grammar reads a tail" },
      { anchor: "compounds.md#two-roots-one-word", says: "Cue: `x`{data-form=form.wordMark.compoundSeam} ≈ plus.", kind: "noise", about: "cue", why: "a memory cue", home: "cue form.wordMark.compoundSeam" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Right root = the kind of thing, so the word keeps that root's tail (`eboral`, `oheleboral`: `ra`{data-form=form.letter.approximant+form.letter.openVowel}).", name: "right-root-kind", kind: "noise", about: "lexicon", why: "a gloss of what the entry names and a tail, a memory aid no grammar reads; no form is ruled out" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "A dictionary word exists → prefer it: the entry names the familiar kind; a hand-built `x`{data-form=form.wordMark.compoundSeam} word is correct too and says only the literal pairing (`zohexeboral` = a bell on a door); pairing not in the dictionary → join with `x`{data-form=form.wordMark.compoundSeam} or use two words.", name: "dictionary-word-exists", kind: "noise", about: "advice", why: "word-choice advice; the reader keys no value for a familiar kind", home: "choose word.xFamily.compound#dictionary-word-exists" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Cue: `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ meaning.", name: "cue-meaning", kind: "noise", about: "cue", why: "a memory cue", home: "cue parser.WORD_ENDING_CONSTRUCTIONS.abstract" },
      { anchor: "compounds.md#one-thing-or-two", says: "count the things you mean.", name: "count-things-you", kind: "noise", about: "remark", why: "word-choice advice; no form is ruled out" },
      { anchor: "compounds.md#one-thing-or-two", says: "Someone named from an event (*someone who teaches*) → a role compound.", name: "someone-named-from", kind: "noise", about: "advice", why: "a pointer to role compounds, which roles.md teaches", home: "choose word.xFamily.compound#someone-named-from" },
      { anchor: "conversation-length.md#conversation-length", says: "The four follow the size series (label-seams#size-series), most time at `a`{data-form=form.vowelSeries.open}, none at `u`{data-form=form.vowelSeries.close}.", kind: "noise", about: "reading", why: "names the size-series order the bid vowels share, as a memory aid; each vowel's reading is the next sentence's, and no form is ruled out", home: "reader word.reading.greeting (src/grammar/endings.ts)" },
      { anchor: "compound-families.md#which-family-is-this", says: "two seams, one meaning each; what follows the seam picks the variant.", kind: "noise", about: "remark", why: "an overview of the section; the next sentences state each seam's rule" },
      { anchor: "tail-suffixes.md#tail-suffixes", says: "Tail vowel = same jobs as on a root, the job of the thing named (the left piece marks it out): `a`{data-form=form.letter.openVowel} holds or is a group (`zebahehal`, `zebezezal`, `zahavayal` crew), `o`{data-form=form.letter.backVowel} follows an order or path (`zorahohol` = corridor), `e`{data-form=form.letter.frontVowel} one thing marked by the left piece (the `ye`{data-form=form.letter.palatalGlide+form.letter.frontVowel} words), `u`{data-form=form.letter.closeVowel} takes away or works against (`zohohuwul` drill, `zonumuyul` enemy).", name: "tail-vowel-same", kind: "noise", about: "lexicon", why: "a tail's meaning hint; no grammar reads it" },
      { anchor: "tail-suffixes.md#tail-suffixes", says: "Thing more specific than its tail → two full roots with a join letter (`zebahehal` = a bedroom vs `zebahelohahal` = a dormitory, ends in *house*; `zoheleboral` = a doorbell, ends in *bell*).", name: "thing-more-specific", kind: "noise", about: "lexicon", why: "how a dictionary entry is coined (two roots or a bare tail); no form is ruled out" },
      { anchor: "root-tails.md#root-tails", says: "Tail = a root's last two letters, right before the word ending (`ogozel` → `ze`{data-form=form.letter.alveolarFricative+form.letter.frontVowel}).", name: "tail-root-s", kind: "pending", why: "a root's shape is the word grammar's and the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", says: "A country name has no tail (`azabanan` Japan ends in `na`{data-form=form.letter.alveolarNasal+form.letter.openVowel} from the English sound, not a titles tail).", name: "country-name-has", kind: "pending", why: "the shape of a place-name root is the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", says: "Middle vowel of a five-letter root ≈ size: `a`{data-form=form.letter.openVowel} your size or bigger, `o`{data-form=form.letter.backVowel} between your hand and you, `e`{data-form=form.letter.frontVowel} no bigger than your hand, `u`{data-form=form.letter.closeVowel} nothing measurable; a hint only; no meaning on a feeling root; a three-letter root has none.", name: "middle-vowel-of", kind: "pending", why: "a root's shape (five letters or three) is the word grammar's, and no field states it; the size is a meaning hint no grammar reads" },
      { anchor: "root-tails.md#root-tails", says: "Country and territory names have no tail.", name: "country-and-territory", kind: "pending", why: "the shape of a place-name root is the lexicon's; no field states it" },
      { anchor: "compounds.md#two-roots-one-word", says: "Not this: a role compound (`zwuzeduyol`: opens with `w`{data-form=form.wordMark.roleMarker}, a reach vowel and a part consonant; only a noun inside its stem takes `x`{data-form=form.wordMark.compoundSeam}, before the event: `zwuzodozexowurol veruvol.` = someone who walks dogs runs, `zwozodozexowurol` = a dog walker; the noun's part in the event is open, exact part → a hook or a second sentence); a word that starts with `x`{data-form=form.roleLetter.joiner} (continues the speech move); mid-word `th`{data-form=form.wordMark.reachSeam} (the second piece is your view: `guwathal`).", kind: "pending", why: "the role compound's shape is the word grammar's (the roles batch's construction); no field states it, and `zwuzowuroxodozel` parses with its last root read as the event" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "dictionary word = a word of two full roots listed as one entry: look it up; role letter + the entry's ending, as on any word (`zoheleboral` = a doorbell).", name: "dictionary-word-word", kind: "pending", why: "a dictionary word is a lexicon row (`tables.compounds`); no field states one" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Inside, the left root keeps its own ending, and that ending is the join: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday sense (`ohel` + `eboral` → `oheleboral`; `anal` + `ayebel` → `analayebel` = read), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract sense (`anam` + `urewel` → `anamurewel` = technology).", name: "inside-left-root", kind: "pending", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Last letter = ending of the whole entry.", name: "last-letter-ending", kind: "pending", why: "a lexicon entry's shape (`tables.compounds`), which letter is its join and which its ending; no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "A few entries end in a bare tail in place of a second root and have no join letter (`zebahehal` = bedroom: `ebahe` *bed* + `ha`{data-form=form.letter.glottalFricative+form.letter.openVowel}).", name: "few-entries-end", kind: "pending", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Dictionary words (join letter, bare tail) are looked up, never built: `x`{data-form=form.wordMark.compoundSeam} is the one way to build a compound.", name: "dictionary-words-join", kind: "pending", why: "only the lexicon's rows are dictionary words (`zodozehal` is not in the lexicon); no field states it" },
      { anchor: "compound-families.md#families-by-shape", says: "family = what stands on each side of the first `x`{data-form=form.wordMark.compoundSeam} after the role letter, or of a mid-word `th`{data-form=form.wordMark.reachSeam}; the family says how to read the word.", kind: "pending", why: "which `x` or `th` family a word is, is the word grammar's (`word.peggy`, first match); no field states it" },
      { anchor: "compound-families.md#ordinary-compound-order", says: "A role compound can take a stack as its stem (`zwuzodozexowurol` = someone who walks dogs) but is never one piece of a stack.", kind: "pending", why: "a role compound inside a stack fails only the lexicon check (no rejection id), so no reject witness states it; the stack's pieces are the word grammar's" },
      { anchor: "tail-suffixes.md#tail-suffixes", says: "tail suffix = a dictionary word that ends in a bare tail in place of a second root: role letter + five-letter left root + tail (kind consonant + job vowel) + ending, no join letter (`zahuyayel` = a friend: `ahuya` *hug* + `ye`{data-form=form.letter.palatalGlide+form.letter.frontVowel}, a person known by hugs).", name: "tail-suffix-dictionary", kind: "pending", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", says: "Tail consonant = kind, any but nature `l`{data-form=form.letter.lateral}, mind `m`{data-form=form.letter.labialNasal}, counting `r`{data-form=form.letter.approximant} (those words take a full second root); same left piece, two kinds: `zohahayel` = a resident, `zohahazel` = a pet.", name: "tail-consonant-kind", kind: "pending", why: "a lexicon entry's shape (`tables.compounds`), which tail consonants a bare-tail entry may end in; no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", says: "Look these up; never add a tail to a root on the spot; to join two meanings yourself → `x`{data-form=form.wordMark.compoundSeam} (`zodozexohahal` = a dog house), the one way to build a compound.", name: "look-these-up", kind: "pending", why: "only the lexicon's rows are dictionary words (`zodozehal` is not in the lexicon); no field states it" },
    ],
    order: [
      { anchor: "compounds.md#two-roots-one-word", order: ["word.xFamily.compound#two-roots-in", "word.xFamily.compound#last-root-kind", "word.xFamily.compound#word-fills-one", "word.xFamily.compound#two-names-join", "pending", "noise"] },
      { anchor: "compounds.md#words-you-look-up-not-build", order: ["pending#dictionary-word-word", "pending#inside-left-root", "pending#last-letter-ending", "noise#right-root-kind", "pending#few-entries-end", "noise#dictionary-word-exists", "pending#dictionary-words-join", "noise#cue-meaning"] },
      { anchor: "compounds.md#one-thing-or-two", order: ["noise#count-things-you", "word.xFamily.compound#two-things-two", "word.xFamily.compound#contrast-azozon-finds", "sentence.npPackage.gPackage (src/grammar/clause/modifiers.ts)", "noise#someone-named-from"] },
      { anchor: "root-tails.md#root-tails", order: ["pending#tail-root-s", "noise#tail-consonant-kind", "noise#echo-each-tail", "noise#tail-vowel-job", "noise#several-jobs-fit", "noise#no-job-fits", "pending#country-name-has", "pending#middle-vowel-of", "noise#memory-aid-only", "pending#country-and-territory", "noise#grammar-word-roots"] },
      { anchor: "compound-families.md#families-by-shape", order: ["pending", "token.greeting", "word.xFamily.compound#full-root-after", "word.xFamily.compound#contrast-bid-on", "word.xFamily.scope (src/grammar/predication/reach.ts)", "word.xFamily.role (src/grammar/roles/core.ts)"] },
      { anchor: "compound-families.md#ordinary-compound-order", order: ["word.xFamily.compound#more-pieces-another", "word.xFamily.compound#sense-compound-last", "word.xFamily.compound#name-person-or", "word.xFamily.compound#near-miss", "pending"] },
      { anchor: "compound-families.md#which-family-is-this", order: ["noise", "word.xFamily.compound", "word.xFamily.scope (src/grammar/predication/reach.ts)", "word.xFamily.lateral (src/grammar/roles/core.ts)"] },
      { anchor: "conversation-length.md#conversation-length", order: ["token.greeting#bid-one-vowel", "noise", "token.greeting#at-arrival-vowel", "token.greeting#at-departure-your", "token.greeting#in-text-name", "token.greeting#other-person-can", "token.greeting#one-scale-throughout", "token.greeting#only-one-of", "word.reading.greeting (src/grammar/endings.ts)", "compounds.bidInClause"] },
      { anchor: "tail-suffixes.md#tail-suffixes", order: ["pending#tail-suffix-dictionary", "pending#tail-consonant-kind", "noise#tail-vowel-same", "noise#thing-more-specific", "pending#look-these-up"] },
    ],
  },
} satisfies GrammarFile;
