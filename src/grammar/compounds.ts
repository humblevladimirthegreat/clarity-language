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
        { anchor: "conversation-length.md#conversation-length", quote: "a bid sits only on a named citation or a `/y/` call with `-n`; in a clause body, a name with `x`, a vowel and `-n` is not a word." },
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
        { anchor: "compounds.md#two-roots-one-word", quote: "two roots in one word with `x` between them = one thing: one role letter in front, one ending for the whole word, on the last root, as in any word of several roots; no ending on the root before `x` (`uwedal` + `ubudal` → `zuwedaxubudal` = peanut butter)." },
        { anchor: "compounds.md#two-roots-one-word", quote: "The last root = the kind of thing; the root before `x` specifies it (its field, an extra label): `zodozexohahal` = a dog house, `zohahaxodozel` = a house dog." },
        { anchor: "compounds.md#two-roots-one-word", quote: "The word fills one role under any role letter: `zazozon dodozexohahal vayebel.` = Azozon sees a dog house; `gagamaxolamal` = in love (the crush kind)." },
        { anchor: "compounds.md#two-roots-one-word", quote: "Two names join the same way: `zazozoxalazun` = one person." },
        { anchor: "compounds.md#one-thing-or-two", quote: "one thing → one word with `x` (`zuwedaxubudal`)" },
        { anchor: "compounds.md#one-thing-or-two", quote: "Contrast: `zazozon duwedaxubudal vumewel.` = Azozon finds peanut butter vs `zazozon duwedal dubudal dal vumewel.` = Azozon finds a peanut and butter; `zazozoxalazun vowurol.` = one person walks vs `zazozon zalazun zal vowurol.` = two people walk." },
        { anchor: "proper-names.md#multipart-names", quote: "Hyphenated name = one word: roots joined left to right with mid-word `x`, `-n` names the whole" },
        { anchor: "compound-families.md#families-by-shape", quote: "A full root after `x` → ordinary compound or hyphenated name (`zuwedaxubudal`, `zaloxolowon`)" },
        { anchor: "compound-families.md#families-by-shape", quote: "Contrast: `yazozoxon.` (a bid on Azozon's name) vs `yazozoxalazun.` (calls one person, Azozon-Alazun)." },
        { anchor: "compound-families.md#ordinary-compound-order", quote: "more pieces → another root with another `x` each time, roots in the order English uses in one word; one ending, at the end of the whole word." },
        { anchor: "compound-families.md#ordinary-compound-order", quote: "Sense compound: last root = the kind, each earlier root narrows it (`zodozexohahal` = a dog house, `zohahaxodozel` = a house dog; `gagamaxolamal`; `zahelan duwedaxubudaxagedel vayebel.` = Ahelan sees a peanut butter croissant)." },
        { anchor: "compound-families.md#ordinary-compound-order", quote: "Name (a person or a shop): roots = labels in order, none is the kind (`zogudaxedudaxowulan`); hyphenated names use the same order, first piece first." },
        { anchor: "compound-families.md#which-family-is-this", quote: "`x` = combine, head on the right (the piece after `x` is what the word is): a full root → ordinary compound, the kind in a sense compound (`zuwedaxubudal`), labels in order in a name (`zogudaxedudaxowulan`)" },
        { anchor: "compounds.md#one-thing-or-two", quote: "Joined with `x` they name one person, and as two words with a join they name two people" },
        { anchor: "proper-names.md#multipart-names", quote: "A **hyphenated name** (*Mary-Kate*, *Coffee-Tea*) is one word: roots join left to right with mid-word `x`, and `-n` names the whole." },
        { anchor: "compound-families.md#families-by-shape", quote: "When a full root follows `x`, the word is an ordinary compound." },
        { anchor: "compound-families.md#ordinary-compound-order", quote: "To narrow a compound further, or to build a hyphenated name from several labels, add another root with another `x`." },
        { anchor: "compound-families.md#which-family-is-this", quote: "With a full root after `x`, the word is an ordinary compound: in a word for a kind of thing that root is the kind (`zuwedaxubudal` *peanut butter*), and in a name the roots are labels in order (`zogudaxedudaxowulan`)." },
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
        { anchor: "conversation-length.md#conversation-length", quote: "bid = `x` + one vowel before `-n` on a greeting (your own name + period) or a call (their name under `/y/`)" },
        { anchor: "conversation-length.md#conversation-length", quote: "At arrival the vowel sets how long you expect the conversation to last: `a` open-ended (`SELFxan.` we can stay), `o` a few minutes (`yalazuxon.`), `e` one slot, one ask or comment (`alazuxen.`), `u` passing, just acknowledging and not opening a talk (`yalazuxun.`)." },
        { anchor: "conversation-length.md#conversation-length", quote: "Only one of these vowels per name; on a full name the vowel goes on the given name (`aloxon golowon.`), and a family name takes no bid (`x` + vowel on a `/ɡ/` word is ability)." },
        { anchor: "conversation-length.md#conversation-length", quote: "At departure, your own name with the reduced level says how soon you are leaving: `SELFxon.` leaving soon, `SELFxen.` about to leave, `SELFxun.` leaving right now; `a` has no departure reading." },
        { anchor: "conversation-length.md#conversation-length", quote: "In a text, a name's first bid = arrival; a bid from a name that already greeted = departure, on `o`, `e` or `u`." },
        { anchor: "conversation-length.md#conversation-length", quote: "A bid on `o`, `e` or `u` from a name that has already greeted is its departure." },
        { anchor: "conversation-length.md#conversation-length", quote: "The table gives `a` no departure reading, so there are three forms for leaving:" },
        { anchor: "conversation-length.md#conversation-length", quote: "The other person can answer with their own bid; the lesser bid sets the shared limit, `a` > `o` > `e` > `u`." },
        { anchor: "conversation-length.md#conversation-length", quote: "One scale throughout a conversation: a smaller level narrows the remaining time." },
        { anchor: "compound-families.md#families-by-shape", quote: "one vowel + the ending → the vowel's meaning depends on the word: on a name with `-n`, as a greeting or a call = conversation length (`yalazuxon.`)" },
        { anchor: "compound-families.md#which-family-is-this", quote: "on a name with `-n` as a conversation-length bid = how long you can talk (`yalazuxon.`)" },
        { anchor: "compound-families.md#families-by-shape", quote: "On a name with `-n`, said as a greeting or a call, the vowel says how long you can talk: `yalazuxon.` is *Alazun, I have a few minutes*." },
        { anchor: "compound-families.md#which-family-is-this", quote: "On a name with `-n`, said as a conversation-length bid, it's how long you can talk (`yalazuxon.`)" },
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
    judged: ["root-tails.md", "compounds.md", "conversation-length.md", "compound-families.md", "tail-suffixes.md"],
    noise: [
      { anchor: "root-tails.md#root-tails", quote: "Tail consonant = kind: `z` creatures, `y` people, `m` mind and feeling, `b` body and what goes on it, `v` doing, playing, moving, `h` places and fixtures, `l` nature and raw stuff, `d` food and drink, `w` tools, `g` signs and marks, `r` counting, time, money, `n` titles.", why: "a root's meaning hint; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", quote: "Echo: each tail consonant but `r` matches another use of its letter (role letters `z` `b` `v` `h` `d` `w` `g`; endings `m` `l` `n`, the content scale's three; `y` the call); the role letter changes with the role, the tail stays (`zogozel` / `dogozel`).", why: "a memory aid; no grammar reads a tail" },
      { anchor: "root-tails.md#root-tails", quote: "Tail vowel = job (`u` undoes, as on phonology.md#opposite-vowels): `a` holds or gathers, `o` order, `e` one whole thing, `u` takes away or works against.", why: "a root's meaning hint; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", quote: "Several jobs fit → `u`, then `a`, then `o`.", why: "how roots are coined; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", quote: "No job fits → outline (hollow `a`, long `o`, round or compact `e`, sharp `u`); feeling → which way it points (toward others `a` `azama` smile, toward someone's standing or what comes next `o` `ozemo` salute, inward `e` `ureme` relief); action → how it unfolds (with others `a` `ubuva` party, along a course `o` `eruvo` run, once on the spot `e` `aguve` cartwheel).", why: "how roots are coined; no grammar reads it" },
      { anchor: "root-tails.md#root-tails", quote: "Memory aid only: no grammar rule depends on the tail, and no root is built from one.", why: "says no grammar reads a tail" },
      { anchor: "root-tails.md#root-tails", quote: "Grammar-word roots: the tail describes the root's everyday thing, never the grammar meaning (`thezem`, same root as `ezel` *zebra*).", why: "a root's meaning hint; no grammar reads a tail" },
      { anchor: "compounds.md#two-roots-one-word", quote: "Cue: `x` ≈ plus.", why: "a memory cue" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "Right root = the kind of thing, so the word keeps that root's tail (`eboral`, `oheleboral`: `ra`).", why: "a gloss of what the entry names and a tail, a memory aid no grammar reads; no form is ruled out" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "A dictionary word exists → prefer it: the entry names the familiar kind; a hand-built `x` word is correct too and says only the literal pairing (`zohexeboral` = a bell on a door); pairing not in the dictionary → join with `x` or use two words.", why: "word-choice advice; the reader keys no value for a familiar kind" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "Cue: `m` ≈ meaning.", why: "a memory cue" },
      { anchor: "compounds.md#one-thing-or-two", quote: "count the things you mean.", why: "word-choice advice; no form is ruled out" },
      { anchor: "compounds.md#one-thing-or-two", quote: "Someone named from an event (*someone who teaches*) → a role compound.", why: "a pointer to role compounds, which roles.md teaches" },
      { anchor: "conversation-length.md#conversation-length", quote: "The four follow the size series (label-seams#size-series), most time at `a`, none at `u`.", why: "names the size-series order the bid vowels share, as a memory aid; each vowel's reading is the next sentence's, and no form is ruled out" },
      { anchor: "compound-families.md#ordinary-compound-order", quote: "Not this stack: a family name", why: "contrasts the stack with forms other sections teach (family names, laterals, handles, dictionary words); no form is ruled out" },
      { anchor: "compound-families.md#which-family-is-this", quote: "two seams, one meaning each; what follows the seam picks the variant.", why: "an overview of the section; the next sentences state each seam's rule" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "Tail vowel = same jobs as on a root, the job of the thing named (the left piece marks it out)", why: "a tail's meaning hint; no grammar reads it" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "Thing more specific than its tail → two full roots with a join letter", why: "how a dictionary entry is coined (two roots or a bare tail); no form is ruled out" },
    ],
    pending: [
      { anchor: "root-tails.md#root-tails", quote: "Tail = a root's last two letters, right before the word ending (`ogozel` → `ze`).", why: "a root's shape is the word grammar's and the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", quote: "A country name has no tail (`azabanan` Japan ends in `na` from the English sound, not a titles tail).", why: "the shape of a place-name root is the lexicon's; no field states it" },
      { anchor: "root-tails.md#root-tails", quote: "Middle vowel of a five-letter root ≈ size: `a` your size or bigger, `o` between your hand and you, `e` no bigger than your hand, `u` nothing measurable; a hint only; no meaning on a feeling root; a three-letter root has none.", why: "a root's shape (five letters or three) is the word grammar's, and no field states it; the size is a meaning hint no grammar reads" },
      { anchor: "root-tails.md#root-tails", quote: "Country and territory names have no tail.", why: "the shape of a place-name root is the lexicon's; no field states it" },
      { anchor: "compounds.md#two-roots-one-word", quote: "only a noun inside its stem takes `x`, before the event", why: "the role compound's shape is the word grammar's (the roles batch's construction); no field states it, and `zwuzowuroxodozel` parses with its last root read as the event" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "dictionary word = a word of two full roots listed as one entry: look it up; role letter + the entry's ending, as on any word (`zoheleboral` = a doorbell).", why: "a dictionary word is a lexicon row (`tables.compounds`); no field states one" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "Inside, the left root keeps its own ending, and that ending is the join: `-l` everyday sense (`ohel` + `eboral` → `oheleboral`; `anal` + `ayebel` → `analayebel` = read), `-m` abstract sense (`anam` + `urewel` → `anamurewel` = technology).", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "Last letter = ending of the whole entry.", why: "a lexicon entry's shape (`tables.compounds`), which letter is its join and which its ending; no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "A few entries end in a bare tail in place of a second root and have no join letter (`zebahehal` = bedroom: `ebahe` *bed* + `ha`).", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "compounds.md#words-you-look-up-not-build", quote: "Dictionary words (join letter, bare tail) are looked up, never built: `x` is the one way to build a compound.", why: "only the lexicon's rows are dictionary words (`zodozehal` is not in the lexicon); no field states it" },
      { anchor: "compound-families.md#families-by-shape", quote: "family = what stands on each side of the first `x` after the role letter, or of a mid-word `th`; the family says how to read the word.", why: "which `x` or `th` family a word is, is the word grammar's (`word.peggy`, first match); no field states it" },
      { anchor: "compound-families.md#families-by-shape", quote: "a root is ≥ 3 letters, so one or two vowels left of `x` are never a root.", why: "which `x` family a word is, is the word grammar's (`word.peggy`); no field states it" },
      { anchor: "compound-families.md#families-by-shape", quote: "only a noun inside its stem takes `x`.", why: "a role compound's stem shape is the word grammar's (the roles batch's construction); no field states it, and the parser reads the stem's last root as the event (`zwuzowuroxodozel`)" },
      { anchor: "compound-families.md#ordinary-compound-order", quote: "A role compound can take a stack as its stem (`zwuzodozexowurol` = someone who walks dogs) but is never one piece of a stack.", why: "a role compound inside a stack fails only the lexicon check (no rejection id), so no reject witness states it; the stack's pieces are the word grammar's" },
      { anchor: "compound-families.md#which-family-is-this", quote: "a role compound can take a compound as its stem but is never a piece of one.", why: "a role compound inside a stack fails only the lexicon check (no rejection id), so no reject witness states it; the stack's pieces are the word grammar's" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "tail suffix = a dictionary word that ends in a bare tail in place of a second root: role letter + five-letter left root + tail (kind consonant + job vowel) + ending, no join letter", why: "a lexicon entry's shape (`tables.compounds`); no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "Tail consonant = kind, any but nature `l`, mind `m`, counting `r` (those words take a full second root)", why: "a lexicon entry's shape (`tables.compounds`), which tail consonants a bare-tail entry may end in; no field states it" },
      { anchor: "tail-suffixes.md#tail-suffixes", quote: "Look these up; never add a tail to a root on the spot", why: "only the lexicon's rows are dictionary words (`zodozehal` is not in the lexicon); no field states it" },
    ],
  },
} satisfies GrammarFile;
