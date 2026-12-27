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
      truth: [
        { says: "{A} godozex{K:}.", truth: { all: [{ isA: "K", who: "A" }, { fact: "labelled", claim: { isA: "K", who: "A" } }] }, cite: { anchor: "compounds.md#two-roots-one-word", quote: "The last root is the kind of thing, and the root before `x` specifies it, by its field or by an extra label." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "compounds.md#two-roots-one-word", quote: "In Ageben you write both roots in one word and put `x` between them." },
        { anchor: "compounds.md#two-roots-one-word", quote: "The root before `x` is written without an ending: `uwedal` *peanut* and `ubudal` *butter* make `uwedaxubudal`." },
        { anchor: "compounds.md#two-roots-one-word", quote: "The last root is the kind of thing, and the root before `x` specifies it, by its field or by an extra label." },
        { anchor: "compounds.md#two-roots-one-word", quote: "Two names join the same way: `zazozoxalazun` is one person, *Azozon-Alazun*." },
        { anchor: "compounds.md#one-thing-or-two", quote: "Joined with `x` they name one person, and as two words with a join they name two people: `zazozoxalazun vowurol.` is *Azozon-Alazun walks*, and `zazozon zalazun zal vowurol.` is *Azozon and Alazun walk*." },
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
      noTruth: [
        { why: "A bid is an offer of the speaker's own time, made with a greeting or a call. An offer is made or not made, and is not true or false.", line: 80 },
        { why: "The least bid is the limit the talkers keep to in their own talk. It is agreed by the bids and claims nothing of the world.", line: 81 },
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
        { anchor: "compound-families.md#which-family-is-this", quote: "On a name with `-n`, said as a conversation-length bid, it's how long you can talk (`yalazuxon.`); on a verb, an adjective or the special word `oda`, it's whether someone can (`vozuyexol`)." },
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
      { anchor: "root-tails.md#root-tails", quote: "Treat the size as a hint, because a few roots take another vowel to stay apart from a neighbor.", why: "a lexicon fact: the `size` column of the roots names the ones that do; no form is ruled out" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "The tail consonant can be any kind except three: nature `l`, mind `m` and counting `r`.", why: "a lexicon entry's shape, which no learner builds; the lexicon check holds it" },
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
      { anchor: "conversation-length.md#conversation-length", quote: "English *I can stay a while* or *I only have a minute* tells the other person how long you can talk.", why: "describes English, not a form" },
      { anchor: "conversation-length.md#intermediate-ageben-to-english", quote: "*I only have time for one thing.* / *I'm about to leave.*", why: "practice; an English gloss" },
      { anchor: "conversation-length.md#intermediate-pick-one", quote: "**`u`** says there is no time to talk; **`a`** would say you have time to stay.", why: "practice; a reading of one answer" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "The two letters already say what kind of thing the word names, so it needs no second root such as *person*.", why: "a meaning note; no form is ruled out" },
    ],
    pending: [
      { anchor: "root-tails.md#root-tails", quote: "Every root ends in a **tail**, its last two letters", why: "a root's shape is the word grammar's and the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", quote: "A country or territory name has no tail, because it's spelled from the English sound", why: "the shape of a place-name root is the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", quote: "A three-letter root, such as the `eze` of `ezel` *zebra*, has only two vowels and no middle vowel.", why: "a root's shape is the word grammar's; no field states it" },
      { anchor: "compound-families.md#families-by-shape", quote: "On the left of `x`, a root is at least three letters, so one or two vowels there are never a root.", why: "which `x` family a word is, is the word grammar's (word.peggy); no field states it" },
      { anchor: "compound-families.md#families-by-shape", quote: "Each opens with `w`, a reach vowel, and a part consonant, and only a noun inside its stem takes `x`.", why: "the role compound's shape is the word grammar's (the roles batch's construction)" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "A dictionary word is looked up, never built.", why: "only the lexicon's rows are dictionary words (`zodozehal` is not in the lexicon); no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "The left piece is always a five-letter root, and there is no join letter after it.", why: "a lexicon entry's shape; no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "you never add a tail to a root on the spot", why: "only the lexicon's rows are words (`zodozehal` is not in the lexicon); no field states it" },
    ],
  },
  claimedPages: ["compounds.md", "conversation-length.md", "root-tails.md"],
  claims: [
    { cite: { anchor: "compounds.md#two-roots-one-word", quote: "Two names join the same way: `zazozoxalazun` is one person, *Azozon-Alazun*." }, works: "… vowurol.", fill: [{ group: "compound", as: "subject", only: [{ said: "Two names", endings: ["named"] }] }, { group: "compound", as: "subject", only: [{ leftRoots: ["azozo"], rightRoots: ["alazu"], endings: ["named"], plural: false }] }] },
    { cite: { anchor: "compounds.md#two-roots-one-word", quote: "Two names join the same way: `zazozoxalazun` is one person, *Azozon-Alazun*." }, untestable: "That the two names are one person's: the solver counts nobody." },
    { cite: { anchor: "compound-families.md#families-by-shape", quote: "After any other root, a vowel or a stacked pair of vowels is a reach vowel, which says how much of a person's scenes the label covers: `gonumuthul` is *angry this time*." }, works: "zazozon ….", fill: [{ group: "labelReachWord", as: "adjective" }, { roles: ["adjective"], leftRoots: ["onumu"], stanceVowel: ["close"], endings: ["concrete"], plural: false, notGl: true, reading: ["ordinary"] }] },
    { cite: { anchor: "compound-families.md#families-by-shape", quote: "After any other root, a vowel or a stacked pair of vowels is a reach vowel, which says how much of a person's scenes the label covers: `gonumuthul` is *angry this time*." }, untestable: "How much of a person's scenes the label covers: no question of the solver asks what a word means." },
    { cite: { anchor: "compound-families.md#which-family-is-this", quote: "- After any other root, a vowel or a stacked pair says how far the label holds: a [label reach](/label-seams#reach-vowels) word such as `gonumuthul`." }, works: "zazozon ….", fill: [{ group: "labelReachWord", as: "adjective" }, { roles: ["adjective"], leftRoots: ["onumu"], stanceVowel: ["close"], endings: ["concrete"], plural: false, notGl: true, reading: ["ordinary"] }] },
    { cite: { anchor: "compound-families.md#which-family-is-this", quote: "- After any other root, a vowel or a stacked pair says how far the label holds: a [label reach](/label-seams#reach-vowels) word such as `gonumuthul`." }, untestable: "How far the label holds: no question of the solver asks what a word means." },
    { cite: { anchor: "compound-families.md#which-family-is-this", quote: "- After a direction root, a root says whose facing the direction is measured from: a [viewpoint lateral](viewpoint.md#a-side-of-a-facing-person) such as `gewuhothazozon`, where the root is Azozon's name." }, works: "zodozel … vezuvel.", fill: [{ group: "lateral", as: "adjective" }, { roles: ["adjective"], seam: "th", leftRoots: ["ewuho"], rightRoots: ["azozo"], endings: ["named"], plural: false, notGl: true }] },
    { cite: { anchor: "compound-families.md#which-family-is-this", quote: "- After a direction root, a root says whose facing the direction is measured from: a [viewpoint lateral](viewpoint.md#a-side-of-a-facing-person) such as `gewuhothazozon`, where the root is Azozon's name." }, untestable: "Whose facing the direction is measured from: the solver has no reading of a facing." },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, works: "zalon ….", fill: [{ group: "abilityWord", as: "adjective" }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, works: "alon ….", fill: [{ group: "abilityWord", as: "adjective", only: [{ said: "A family name", endings: ["named"] }] }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, works: "yalon ….", fill: [{ group: "abilityWord", as: "adjective", only: [{ said: "A family name", endings: ["named"] }] }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["olowo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, works: "… zalon vowurol.", fill: [{ roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, works: "… alon", fill: [{ roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, works: "… yalon.", fill: [{ roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["olowo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, given: "zazozon ….", follows: "zazozon hodaxal vozuyel.", fill: [{ roles: ["adjective"], notGl: true, leftRoots: ["ozuye"], stanceVowel: ["open"], endings: ["concrete"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A family name takes no bid, since `x` + vowel on a `/ɡ/` word is ability." }, untestable: "That a family name with the vowel offers no time: no question of the solver asks how long someone can talk." },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, works: "….", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { group: "word", as: "act", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: ["act"], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: ["act"], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: ["act"], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "z… vowurol.", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "zazozon d… vayebel.", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "zazozon vezuyol b….", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "zazozon vowurol hewem bl….", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "zazozon h… vowurol.", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "zazozon w… gelazem.", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "zazozon th… vowurol.", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "x… zazozon vowurol.", by: "abilitySlot", fill: [{ group: "word", as: "bare", only: [{ said: "A bid", reading: ["greeting"], stanceVowel: ["open", "back", "front", "close"] }] }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, refused: "y….", by: "abilitySlot", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, works: "zazozon ….", fill: [{ roles: ["verb"], leftRoots: ["azozo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["verb"], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["verb"], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["verb"], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["azozo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], notGl: true, leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, works: "… zalon vowurol.", fill: [{ roles: ["adjective"], gl: true, leftRoots: ["azozo"], stanceVowel: ["open"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["ability"], plural: false }, { roles: ["adjective"], gl: true, leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["ability"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, works: "….", fill: [{ group: "abilityWord", as: "bare" }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "A bid goes only on a named citation or a `/y/` call, with `-n`." }, untestable: "That a verb or an adjective with the vowel, or a citation with another ending, offers no time: each is read as what someone can do, and no question of the solver asks how long someone can talk." },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "The table gives `a` no departure reading, so there are three forms for leaving:" }, works: "azozon. zazozon vowurol. ….", fill: [{ roles: [], leftRoots: ["azozo"], stanceVowel: ["back"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["front"], endings: ["named"], reading: ["greeting"], plural: false }, { roles: [], leftRoots: ["azozo"], stanceVowel: ["close"], endings: ["named"], reading: ["greeting"], plural: false }] },
    { cite: { anchor: "conversation-length.md#conversation-length", quote: "The table gives `a` no departure reading, so there are three forms for leaving:" }, untestable: "That each of the three says you are leaving and that the one with `a` never does: the parser takes all four after a greeting, and no question of the solver asks whether someone is leaving." },
  ],
  summaries: {
    texts: [
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Right root = the kind of thing, so the word keeps that root's tail (`eboral`, `oheleboral`: `ra`{data-form=form.letter.approximant+form.letter.openVowel}).", name: "right-root-kind", kind: "noise", about: "lexicon", why: "a gloss of what the entry names and its tail, which no grammar reads; no form is ruled out" },
      { anchor: "compounds.md#one-thing-or-two", says: "count the things you mean.", name: "count-things-you", kind: "noise", about: "remark", why: "word-choice advice; no form is ruled out" },
      { anchor: "compound-families.md#which-family-is-this", says: "two seams, one meaning each; what follows the seam picks the variant.", kind: "noise", about: "remark", why: "an overview of the section; the next sentences state each seam's rule" },
      { anchor: "compounds.md#two-roots-one-word", says: "Not this: a role compound (`zwuzeduyol`: opens with `w`{data-form=form.wordMark.roleMarker}, a reach vowel and a part consonant; only a noun inside its stem takes `x`{data-form=form.wordMark.compoundSeam}, before the event: `zwuzodozexowurol veruvol.` = someone who walks dogs runs, `zwozodozexowurol` = a dog walker; the noun's part in the event is open, exact part → a hook or a second sentence); a word that starts with `x`{data-form=form.roleLetter.joiner} (continues the speech move); mid-word `th`{data-form=form.wordMark.reachSeam} (the second piece is your view: `guwathal`).", kind: "pending", why: "the role compound's shape is the word grammar's (the roles batch's construction); no field states it, and `zwuzowuroxodozel` parses with its last root read as the event" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "dictionary word = a word of two full roots listed as one entry: look it up; role letter + the entry's ending, as on any word (`zoheleboral` = a doorbell).", name: "dictionary-word-word", kind: "pending", why: "a dictionary word is a lexicon row (`tables.compounds`); no field states one" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Inside, the left root keeps its own ending, and that ending is the join: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday sense (`ohel` + `eboral` → `oheleboral`; `anal` + `ayebel` → `analayebel` = read), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract sense (`anam` + `urewel` → `anamurewel` = technology).", name: "inside-left-root", kind: "pending", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Last letter = ending of the whole entry.", name: "last-letter-ending", kind: "pending", why: "a lexicon entry's shape (`tables.compounds`), which letter is its join and which its ending; no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", says: "Dictionary words (join letter, bare tail) are looked up, never built: `x`{data-form=form.wordMark.compoundSeam} is the one way to build a compound.", name: "dictionary-words-join", kind: "pending", why: "only the lexicon's rows are dictionary words (`zodozehal` is not in the lexicon); no field states it" },
      { anchor: "compound-families.md#families-by-shape", says: "family = what stands on each side of the first `x`{data-form=form.wordMark.compoundSeam} after the role letter, or of a mid-word `th`{data-form=form.wordMark.reachSeam}; the family says how to read the word.", kind: "pending", why: "which `x` or `th` family a word is, is the word grammar's (`word.peggy`, first match); no field states it" },
    ],
    order: [
      { anchor: "compounds.md#two-roots-one-word", order: ["word.xFamily.compound#two-roots-in", "word.xFamily.compound#last-root-kind", "word.xFamily.compound#word-fills-one", "word.xFamily.compound#two-names-join", "pending"] },
      { anchor: "compounds.md#words-you-look-up-not-build", order: ["pending#dictionary-word-word", "pending#inside-left-root", "pending#last-letter-ending", "noise#right-root-kind", "word.family.content (src/grammar/endings.ts)", "choose word.xFamily.compound#dictionary-word-exists", "pending#dictionary-words-join"] },
      { anchor: "compounds.md#one-thing-or-two", order: ["noise#count-things-you", "word.xFamily.compound#two-things-two", "word.xFamily.compound#contrast-azozon-finds", "sentence.npPackage.adjectivePackage (src/grammar/clause/modifiers.ts)", "choose word.xFamily.compound#someone-named-from"] },
      { anchor: "root-tails.md#root-tails", order: ["root tail", "root kinds", "root stays", "root jobs", "root jobOrder", "root outline", "root noTail", "root sizes", "root noRule", "root grammarWords"] },
      { anchor: "compound-families.md#families-by-shape", order: ["pending", "token.greeting", "word.xFamily.compound#full-root-after", "word.xFamily.compound#contrast-bid-on", "word.xFamily.scope (src/grammar/predication/reach.ts)", "word.xFamily.role (src/grammar/roles/core.ts)"] },
      { anchor: "compound-families.md#ordinary-compound-order", order: ["word.xFamily.compound#more-pieces-another", "word.xFamily.compound#sense-compound-last", "word.xFamily.compound#name-person-or", "word.xFamily.compound#near-miss", "word.xFamily.role (src/grammar/roles/core.ts)"] },
      { anchor: "compound-families.md#which-family-is-this", order: ["noise", "word.xFamily.compound", "word.xFamily.scope (src/grammar/predication/reach.ts)", "word.xFamily.sake (src/grammar/sakes/core.ts)", "labelReachArrow (src/grammar/roles/core.ts)", "word.xFamily.role (src/grammar/roles/core.ts)"] },
      { anchor: "conversation-length.md#conversation-length", order: ["token.greeting#bid-one-vowel", "reader word.reading.greeting (src/grammar/endings.ts)", "token.greeting#at-arrival-vowel", "token.greeting#at-departure-your", "token.greeting#in-text-name", "token.greeting#other-person-can", "token.greeting#one-scale-throughout", "token.greeting#only-one-of", "word.reading.greeting (src/grammar/endings.ts)", "compounds.bidInClause"] },
      { anchor: "tail-suffixes.md#tail-suffixes", order: ["root suffix", "root suffixKinds", "root suffixJobs", "root suffixOrRoot", "root suffixLookup"] },
    ],
  },
} satisfies GrammarFile;
