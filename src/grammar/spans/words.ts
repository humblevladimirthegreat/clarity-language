// The rows of spans-as-words.md and quote-contents.md (the spans family): spans read as words, and quotes;
// what the engines do today (filled in P2 of grammar-tables-spans-causation).
//
// The mention marker is the `overlay.mention` set (`egol`, `egon`) on `/ɡ/`. `markMentions` (classify.ts) reads a `gl-`
// word as the marker only right before a writing span; anywhere else the spelling stays the ordinary word, because the root
// is *letters*: a span is already letters, so *lettered* on it can only pick out its spelling. No slot field
// picks out a span, so the rule stays code, named as each row's `predicate` (run-state R2, Fields). The two members read
// differently (MENTION, NAME.MENTION) and each has its own sentence, so each is a plain row. The span mark `^@` is a
// token with no parser set, so `span.mark.^@` is a plain `word` row with no slot, as `span.mark.@` and `span.mark.~`.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/spans/words.ts",
  constructions: [
    // ---- the mention marker (`spans-as-words.md#mention`) ----
    {
      id: "overlay.mention.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.mention", root: "mention" }],
      predicate: "markMentions",
      reads: { class: "structure", edge: "lexReading:mention", classKey: "overlay:mention:adjective", classNote: "fills a `literal` term" },
      status: "allowed",
      cite: [
        { anchor: "spans-as-words.md#mention", quote: "To talk about a word or phrase itself, as a spelling (*the word “odoze” is small*), put the **mention marker** before a span." },
        { anchor: "spans-as-words.md#mention", quote: "It isn't a quote of what someone said either; for that, use a [cite](/spans#writing) with no marker." },
        { anchor: "spans-as-words.md#mention", quote: "Use `glegol` for an ordinary word or phrase." },
        { anchor: "spans-as-words.md#mention", quote: "The marker is read as a marker only when it stands directly before a span." },
        { anchor: "spans-as-words.md#mention", quote: "The reason is its root: `ego` is *letters*, and a span is already a string of letters, so *lettered* on a span can only pick out its spelling." },
        { anchor: "spans-as-words.md#mention", quote: "Before any other noun the same spelling is the ordinary adjective *lettered*: in `glegol zodozel vowurol.` it describes a dog with letters on it." },
        { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." },
      ],
      agentText: [
        { anchor: "spans-as-words.md#mention", says: "mention marker (the *letters* root `ego` as a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective) directly before a span = the word or phrase as spelling: about the letters, not their meaning, not a quote.", name: "mention-marker-letters" },
        { anchor: "spans-as-words.md#mention", says: "`glegol` = word or phrase as spelling; `glegon` = a name as spelling.", name: "word-or-phrase" },
        { anchor: "spans-as-words.md#mention", says: "Span = cite when the spelling is Ageben, opaque when not; marker + span fills a role like a noun: `glegol z[odoze] gamezem.` = the word \"odoze\" is small, `zodozel gamezem.` = a dog is small.", name: "span-cite-when" },
        { anchor: "spans-as-words.md#mention", says: "Marker only directly before a span, because the root is *letters*: a span is already letters, so *lettered* on it can only pick out its spelling; before any other noun the same spelling = ordinary adjective *lettered* (`glegol zodozel vowurol.` = a dog with letters on it); `glegon` the same for a name's spelling.", name: "marker-only-directly" },
        { anchor: "spans-as-words.md#mention", saidBy: "ySpanType (src/grammar/spans/core.ts)" },
      ],
      accept: [{ text: "glegol z[odoze] gamezem.", teach: true }, { text: "glegol z[zazozon vozuyel] gamezem.", teach: true }, { text: "glegol z<kimchi> gamezem.", teach: true }],
      // a `/w/` word before a span is no marker (`wNoHost`)
      reject: ["wegol z[odoze] gamezem."],
      differ: [
        // a mention against a plain cite
        ["glegol z[odoze] gamezem.", "z[odoze] gamezem."],
        // the marker before a span against the ordinary *lettered* before a noun
        ["glegol z[odoze] gamezem.", "glegol zodozel gamezem."],
        ["glegol z[odoze] gamezem.", "glegon z[odoze] gamezem."],
      ],
      choose: [
        { anchor: "spans-as-words.md#mention", picks: [{ form: "*the word …* or *the phrase …*, the Ageben spelling kept", when: "the English for a mention" }] },
      ],
    },
    {
      id: "overlay.nameMention.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.mention", root: "nameMention" }],
      predicate: "markMentions",
      reads: { class: "structure", edge: "lexReading:mention", classKey: "overlay:mention:adjective" },
      status: "allowed",
      cite: [
        { anchor: "spans-as-words.md#mention", quote: "To talk about a word or phrase itself, as a spelling (*the word “odoze” is small*), put the **mention marker** before a span." },
        { anchor: "spans-as-words.md#mention", quote: "Use `glegon` when the spelling is a name." },
        { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" },
        { anchor: "spans-as-words.md#mention", quote: "`glegon` works the same way for a name: on a span it can only pick out the name's spelling." },
      ],
      agentText: [
        { anchor: "spans-as-words.md#mention", saidBy: "overlay.mention.adjective#word-or-phrase" },
        { anchor: "spans-as-words.md#mention", saidBy: "span.mark.@ (src/grammar/spans/core.ts)" },
      ],
      accept: [{ text: "zazozon glegon d[onuren] vegugum.", teach: true }],
      reject: [],
      // the name as spelling against the work or person
      differ: [["zazozon glegon d[onuren] vegugum.", "zazozon donuren vegugum."]],
    },
    {
      // The marker's lexical reading, the second class key the marker word carries (`lexReading:mention`, beside its
      // overlay key). The trace names an overlay word by its overlay id, so no construction id carries this key.
      id: "word.reading.mention",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.mention" }],
      predicate: "markMentions",
      reads: {
        class: "structure",
        classKey: "lexReading:mention",
        classNote: "Fills a `literal` term. A cite `[…]` after the marker spells Ageben, so the term's `content` holds its words read as their own text, as a quote's `readings` are, where they parse as one; a root's bare spelling (`glegol z[odoze]`) and an opaque span have no `content` and are not `unread`",
      },
      status: "allowed",
      cite: [
        { anchor: "spans-as-words.md#mention", quote: "To talk about a word or phrase itself, as a spelling (*the word “odoze” is small*), put the **mention marker** before a span." },
        { anchor: "spans-as-words.md#mention", quote: "That is a **mention**, and it is about the letters rather than what they mean." },
      ],
      accept: [{ text: "glegol z[odoze] gamezem.", teach: true }, { text: "zazozon glegon d[onuren] vegugum.", teach: true }, { text: "glegol z[zazozon vozuyel] gamezem.", teach: true }],
      reject: [],
      prefer: { realize: "literalRoleWord" },
    },
    {
      // A mention marker before the topic span of a sentence's `/x/` word (`bodyClauseRule`, clause-rules.ts).
      id: "sentence.bodyClause.topicMarker",
      shape: "placement",
      summary: "mention marker before a topic span",
      at: ["sentenceStart"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "topicMarker", slot: { roles: ["adjective"], set: "overlay.mention" }, min: 0, max: 1 },
          { name: "linker", slot: { kind: "linker" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      reads: {
        class: "link",
        classKey: "body:topicMarker",
        classNote: "Sets the topic later pronouns follow; the `topic` link carries the marker's `root` (`ego`), `ending` and `gloss` (`glegol` MENTION, `glegon` NAME.MENTION; `spans-as-words.md#mention`)",
      },
      status: "allowed",
      cite: [
        { anchor: "spans-as-words.md#mention", quote: "A marker before a topic span works the same way:" },
        { anchor: "quote-contents.md#topic-quotes", quote: "A word as spelling takes the mention marker first: `glegol x[odoze] zalen gamezem.` is *Now, about the word “odoze”: it is small.*" },
      ],
      agentText: [
        { anchor: "spans-as-words.md#mention", says: "Before a topic span it works the same: `glegol x[odoze] zalen gamezem.`" },
      ],
      accept: [{ text: "glegol x[odoze] zalen gamezem.", teach: true }, "glegon x[odoze] zalen gamezem.", "glegol x[odoze]."],
      reject: [],
      // The marker is written with the topic span, in the place of the sentence's one `/x/` word (src/realize/link-topic-marker.ts).
      prefer: { preferSlot: "linker" },
      differ: [["glegol x[odoze] zalen gamezem.", "x[odoze] zalen gamezem."]],
    },

    // ---- one of a title (`spans-as-words.md#one-of-a-title`) ----
    {
      // The mark is lexed with the span (tokens.ts); the trace names it per `family.marks`. Its one rejection, `^@` on
      // `/ɡ/ /v/ /h/ /w/ /th/`, is `nameInstanceSlot`, homed on proper-names.md.
      id: "span.mark.^@",
      idKey: "wordFamily:writingSpan",
      shape: "word",
      summary: "^@ one thing the span's name applies to",
      status: "allowed",
      cite: [
        { anchor: "spans-as-words.md#one-of-a-title", quote: "For one thing that name applies to (one phone, one copy of a book, one performance of a song), write **`^@`** where the `@` goes instead." },
        { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" },
        { anchor: "proper-names.md#name-instance--ln", quote: "A foreign name in a span uses the fence mark `^@` for the same job ([spans](/spans#when-required))." },
      ],
      agentText: [
        { anchor: "proper-names.md#name-instance--ln", says: "Foreign name in a span → fence mark `^@`." },
        { anchor: "spans-as-words.md#one-of-a-title", says: "a span with `@` = the work or product itself; `^@` in place of `@` = one thing that name applies to (one phone, one copy of a book, one performance of a song).", name: "span-with-work" },
        { anchor: "spans-as-words.md#one-of-a-title", says: "The span's form of the `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} ending; like `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} it brings a new thing into the conversation.", name: "span-s-form" },
        { anchor: "spans-as-words.md#one-of-a-title", says: "Two-row table: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`dazozon`) ↔ `@`, `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} (`dazozoln`) ↔ `^@`.", name: "two-row-table" },
        { anchor: "spans-as-words.md#one-of-a-title", says: "`d@[onuren alazun]` = the named work; `d^@[onuren alazun]` = one copy or performance of it; `d~^@[onuren alazun]` = one copy of a work titled roughly that.", name: "named-work-one" },
        { anchor: "spans-as-words.md#one-of-a-title", says: "Same marks on an opaque span: the iPhone → an iPhone.", name: "same-marks-on" },
      ],
      noTeaching: {
        "proper-names.md#name-instance--ln": "The section names the span mark `^@` in prose only, pointing to spans; its examples are `-ln` words.",
      },
      accept: [{ text: "zalazun d^@<iPhone> vayebel.", teach: true }, "zahelan d^@[onuren alazun] vayebel.", "zahelan d~^@[onuren alazun] vayebel."],
      reject: [],
      differ: [
        ["zalazun d@<iPhone> vayebel.", "zalazun d^@<iPhone> vayebel."],
        ["zahelan d@[onuren alazun] vayebel.", "zahelan d^@[onuren alazun] vayebel."],
      ],
    },

    // `~` after `^@`: the word grammar gives no word (`WritingMarks`, shape-rows.ts).
    {
      id: "reserved.spanMarkOrder",
      shape: "word",
      noWord: true,
      wordShape: {
        parts: [
          { optional: { seq: [{ name: "PoS", set: "form.roleLetter" }, { optional: { name: "hosted", set: "form.wordMark", jobs: ["hosted"] } }] } },
          { repeat: { name: "before", set: "form.writingMark", notJobs: ["nameInstance"] }, min: 0 },
          { name: "instance", set: "form.writingMark", jobs: ["nameInstance"] },
          { repeat: { name: "after", set: "form.writingMark", notJobs: ["abstract"] }, min: 0 },
          { name: "approximate", set: "form.writingMark", jobs: ["abstract"] },
          { name: "span", rest: true },
        ],
      },
      status: "open",
      note: "`~` goes before `^@`, never after it.",
      advice: "Write `d~^@[…]` for `d^@~[…]`.",
      cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" },
      accept: ["zalazun varuyol d~^@[onuren alazun].", "zalazun varuyol d@~[onuren alazun]."],
      reject: ["zalazun varuyol d^@~[onuren alazun].", "zalazun d^@~<iPhone> vayebel."],
    },

    // ---- a topic word inside an aside (`enforceAsides`, enforce.ts) ----
    // The outer parse reads a span as one word, so the rule reads each aside's words after the sentence is resolved, at
    // any depth of asides; a cite's words are the quoted speaker's, and are not read for it. A topic word is an `/x/`
    // word that sets a topic (an introduce or a return, topic.md#topic): a sentence linker, a clause join and the topic
    // pronoun stay allowed inside, and so do *next* and *by the way*, which set none.
    {
      id: "asideTopic",
      shape: "predicate",
      rejection: "asideTopic",
      predicate: "enforceAsides",
      status: "allowed",
      message: "an aside starts with your topic and takes no topic word of its own: set a topic at the start of your own sentence",
      cite: [{ anchor: "quote-contents.md#topic-quotes", quote: "It starts with your topic, and a topic word is not allowed inside it." }, { anchor: "topic.md#topic", quote: "It never follows a clause join and never sits inside a dependent or an aside." }, { anchor: "topic.md#topic-dependents", quote: "An aside uses your stretch and never changes the topic." }],
      agentText: [
        { anchor: "quote-contents.md#topic-quotes", says: "Aside: starts with your topic, no topic words inside." },
        { anchor: "topic.md#topic", saidBy: "linkerMidSentence (src/grammar/dependents/linkers.ts)" },
        { anchor: "topic.md#topic-dependents", says: "An aside uses your stretch, never changes the topic; real side topic → end the sentence, `xavedam`." },
      ],
      noTeaching: {
        "topic.md#topic": "topic.md#topic and #topic-dependents state that no topic word goes in an aside with no aside among their examples; quote-contents.md#topic-quotes teaches the rule with the row's witness.",
        "topic.md#topic-dependents": "topic.md#topic and #topic-dependents state that no topic word goes in an aside with no aside among their examples; quote-contents.md#topic-quotes teaches the rule with the row's witness.",
      },
      accept: [
        "xodozel zazozon vowurol th(zalen gamezem).",
        "zazozon vowurol th(xugorom zalazun vezuvel).",
        "zazozon vowurol th(xromowal zalazun vezuvel).",
        "zazozon vowurol th(zalazun vezuvel xal zahelan vowurol).",
        { text: "zalazun d[xodozel zalen gamezem] vezuyol.", teach: true },
      ],
      reject: [
        "zazozon vowurol th(xodozel zalen gamezem).",
        "zazozon vowurol th(xodozel).",
        "zazozon vowurol th(x[odoze] zalen gamezem).",
        "zazozon vowurol th(glegol x[odoze] zalen gamezem).",
        "zazozon vowurol th(zalazun vezuvel. xodozel zalen gamezem).",
        "zodozel g(xodozel zalen gamezem) vowurol.",
        "zazozon dodozel vayebel th(xodozer zalen gamezem).",
        "zazozon vowurol th(zemem th(xodozel zalen gamezem) gelazem).",
      ],
    },
  ],
  prose: {
    judged: ["spans-as-words.md", "quote-contents.md"],
    noise: [
      { anchor: "spans-as-words.md#spans-as-words", quote: "A span is written only, with no spoken form of its own.", why: "how a span is said aloud; no written form is ruled out" },
      { anchor: "spans-as-words.md#written-only", quote: "When you read a sentence aloud, a span has no spoken form of its own: there is no word for its open or close, and no spoken resume for it.", why: "how a span is said aloud; no written form is ruled out" },
    ],
    pending: [
      { anchor: "spans-as-words.md#span-noun", quote: "A span on `/v/` (`v[vezohul]`) has no resume pronoun.", why: "the engine differs: no whole-stem resume of a span parses (`v[=]`), but the reader takes the event pointer `dwuver` back to a span on `/v/` (`zalazun v[vezohul]. zahelan dwuver vayebel.`)" },
      { anchor: "quote-contents.md#quote-acts", quote: "Your act word and your stance words are about your claim that the words were said, never about the words themselves, and the reach of an [*every*](/joins#everything-ua) phrase stops at the cite.", why: "the holder family's `quote` boundary cell (knowing/holder.ts) and `QUOTE_ACTS` (boundaries.ts) run it, but a boundary cell's cite holds no quote, so no row quotes it (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "A cite is a closed box, so a topic never carries into it or out of it.", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "The inside of a cite starts with no topic, no [tags](tag-pronouns.md#naming-with-a-tag), and its own targets for [role pointers](/pronouns#role-pointers), and may open with a topic word of its own:", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "A `zalen` in it, with no `/x/` word inside the brackets, is then that speaker's topic, which the cite doesn't show.", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "It is never your topic:", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
    ],
  },
  claimedPages: ["spans-as-words.md", "quote-contents.md"],
  claims: [
    { cite: { anchor: "spans-as-words.md#mention", quote: "Before any other noun the same spelling is the ordinary adjective *lettered*: in `glegol zodozel vowurol.` it describes a dog with letters on it." }, worksIn: "glelazem … vowurol.", soWorksIn: "glegol … vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "Before any other noun the same spelling is the ordinary adjective *lettered*: in `glegol zodozel vowurol.` it describes a dog with letters on it." }, works: "glegol zodozel ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon` works the same way for a name: on a span it can only pick out the name's spelling." }, worksIn: "zazozon glegol d[…] vayebel.", soWorksIn: "zazozon glegon d[…] vayebel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon` works the same way for a name: on a span it can only pick out the name's spelling." }, worksIn: "zazozon glegol d<…> vayebel.", soWorksIn: "zazozon glegon d<…> vayebel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon` works the same way for a name: on a span it can only pick out the name's spelling." }, given: "zazozon glegon d[…] vayebel.", notFollows: "zazozon d… vayebel.", answer: "unknown", yesFrom: "zazozon d… vayebel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon` works the same way for a name: on a span it can only pick out the name's spelling." }, given: "zazozon glegon d<…> vayebel.", notFollows: "zazozon d… vayebel.", answer: "unknown", yesFrom: "zazozon d… vayebel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon` works the same way for a name: on a span it can only pick out the name's spelling." }, untestable: "That the spelling is what it picks out: the solver reads the span and the word before it as one name, and says nothing of what it names." },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "A cite takes `^@` the same way, for one copy or one performance of a titled work." }, works: "zazozon d^@[…] vayebel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "A cite takes `^@` the same way, for one copy or one performance of a titled work." }, works: "zazozon d^@<…> vayebel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "A cite takes `^@` the same way, for one copy or one performance of a titled work." }, given: "zazozon d^@[onuren alazun] ….", notFollows: "zazozon d@[onuren alazun] ….", answer: "unknown", yesFrom: "zazozon d@[onuren alazun] ….", fill: [{ roles: ["verb"], root: "ayebe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "A cite takes `^@` the same way, for one copy or one performance of a titled work." }, untestable: "That it is one copy or one performance of the work: the solver tells the span from the title without `^`, and no question asks which of the two it is." },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" }, given: "zazozon glegon d[onuren] ….", notFollows: "zazozon donuren ….", answer: "unknown", yesFrom: "zazozon donuren ….", fill: [{ roles: ["verb"], root: "egugu", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" }, given: "zazozon donuren ….", notFollows: "zazozon glegon d[onuren] ….", answer: "unknown", yesFrom: "zazozon glegon d[onuren] ….", fill: [{ roles: ["verb"], root: "egugu", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" }, given: "zazozon glegon d[onuren] ….", notFollows: "zazozon d@[onuren] ….", answer: "unknown", yesFrom: "zazozon d@[onuren] ….", fill: [{ roles: ["verb"], root: "egugu", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" }, given: "glegon z[onuren] ….", notFollows: "zonuren ….", answer: "unknown", yesFrom: "zonuren ….", fill: [{ roles: ["adjective"], root: "ameze", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" }, works: "… glegon d[onuren] vegugum.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" }, given: "zazozon glegon d[onuren] ….", follows: "zazozon glegon d<onuren> ….", fill: [{ roles: ["verb"], root: "egugu", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" }, given: "zazozon glegon d[onuren] ….", notFollows: "zazozon glegon d[alazun] ….", answer: "unknown", yesFrom: "zazozon glegon d[alazun] ….", fill: [{ roles: ["verb"], root: "egugu", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "The reason is its root: `ego` is *letters*, and a span is already a string of letters, so *lettered* on a span can only pick out its spelling." }, given: "glegol z[odoze] ….", notFollows: "zodozel ….", answer: "unknown", yesFrom: "zodozel ….", fill: [{ roles: ["adjective"], root: "ameze", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "The reason is its root: `ego` is *letters*, and a span is already a string of letters, so *lettered* on a span can only pick out its spelling." }, given: "glegol zodozel ….", follows: "zodozel gegol ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "The reason is its root: `ego` is *letters*, and a span is already a string of letters, so *lettered* on a span can only pick out its spelling." }, works: "glegol z[…] gamezem.", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "The reason is its root: `ego` is *letters*, and a span is already a string of letters, so *lettered* on a span can only pick out its spelling." }, works: "glegol z<…> gamezem.", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "The reason is its root: `ego` is *letters*, and a span is already a string of letters, so *lettered* on a span can only pick out its spelling." }, untestable: "That a span is a string of letters, so that *lettered* there can only pick out its spelling: the solver has no answer to whether a span has letters on it (`z[odoze] gegol.`)." },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "… z[odoze] gamezem.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "joinDetail", "unpickedHost"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "… z<kimchi> gamezem.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "joinDetail", "unpickedHost"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "zazozon … d[onuren] vegugum.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "joinDetail", "unpickedHost"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "wegol … gamezem.", by: "wNoHost", fill: [{ group: "word", as: "subject" }], leftOut: ["joinDetail"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "zazozon wegol … vayebel.", by: "wNoHost", fill: [{ group: "word", as: "object" }], leftOut: ["joinDetail"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "zazozon … dodozel vayebel.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "joinDetail", "unpickedHost"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, works: "zazozon … gelazem.", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "bareRestrictor", "wJoinRelation", "degreePlaceShape", "asOfIntroduceBound", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "likenessIntroduceModel", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, works: "zazozon … helazem vowurol.", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "bareRestrictor", "wJoinRelation", "degreePlaceShape", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, works: "zazozon vowurol … thelazem.", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "bareRestrictor", "wJoinRelation", "degreePlaceShape", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "zazozon vezuyol … b[odoze].", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "joinDetail", "unpickedHost"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "zazozon vezuyol wegol ….", by: "wNoHost", fill: [{ group: "word", as: "extraNoun" }], leftOut: ["joinDetail"] },
    { cite: { anchor: "spans-as-words.md#mention", quote: "A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun." }, refused: "… x[odoze] zalen gamezem.", by: "linkerMidSentence", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "wJoinRelation", "unpickedHost"] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon hewem bl@<Sam> b@<Ann> bal ….", by: "blListItem", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon hewem blodozel b@<…> bal vezuvel.", by: "blListItem", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon hewem blodozel b[…] bal vezuvel.", by: "blListItem", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon hewem blodozel b<…> blogozel bal vezuvel.", by: "blListItem", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon hewem b@<…> blodozel bal vezuvel.", by: "blNoHost", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon vezuvel … bl@<Sam> b@<Ann> bal.", by: "blListItem", fill: [{ group: "hook" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon hewem bl@<Sam> … bal vezuvel.", by: "blListItem", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, worksIn: "zazozon hewem bl@<Sam> bl… bal vezuvel.", soWorksIn: "zazozon hewem bl@<Sam> bl@<Ann> bl… bal vezuvel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon … bl@<Sam> b@<Ann> bal vezuvel.", by: "blListItem", fill: [{ group: "relationRoot", as: "adverb" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon … bl@<Sam> b@<Ann> bal vezuvel.", by: "blListItem", fill: [{ group: "joinRelation", as: "adverb" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zazozon … bl@<Sam> b@<Ann> bal vezuvel.", by: "blListItem", fill: [{ group: "ofRelation", as: "adverb" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zodozel … bl@<Sam> b@<Ann> bal vezuvel.", by: "blListItem", fill: [{ group: "relationRoot", as: "adjective" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zodozel … bl@<Sam> b@<Ann> bal vezuvel.", by: "blListItem", fill: [{ group: "joinRelation", as: "adjective" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." }, refused: "zodozel … bl@<Sam> b@<Ann> bal vezuvel.", by: "blListItem", fill: [{ group: "ofRelation", as: "adjective" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" }, works: "zazozon d~^@[…] vayebel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" }, works: "zazozon d~^@<…> vayebel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" }, refused: "zazozon d^@~[…] vayebel.", by: "noWord", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" }, refused: "zazozon d^@~<…> vayebel.", by: "noWord", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" }, works: "zazozon d~[…] vezuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" }, given: "zazozon d~^@[onuren alazun] ….", notFollows: "zazozon d@[onuren alazun] ….", answer: "unknown", yesFrom: "zazozon d@[onuren alazun] ….", fill: [{ roles: ["verb"], root: "ayebe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, goes before `^@`, as in the last row:" }, untestable: "That `~` marks wording you recall only roughly: the solver answers the same with it and without it." },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon hewem bl@<Ann> … bal vezuvel.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon hewem … bl@<Ann> blogozel bal vezuvel.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon hewem bl… bl@<Ann> bal vezuvel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon hewem bl[…] blodozel bl<…> bal vezuvel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon vezuvel … bl@<Ann> blodozel bal.", fill: [{ group: "hook" }], leftOut: ["hookResumeNoun", "genitiveHost"] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon vezuvel … blodozel bl@<Ann> blogozel bal.", fill: [{ group: "hook" }], leftOut: ["hookResumeNoun", "genitiveHost"] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon vezuvel … blodozel bl@<Ann> bal.", fill: [{ group: "hook" }], leftOut: ["hookResumeNoun", "genitiveHost"] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, refused: "zazozon hewem blodozel … blogozel bal vezuvel.", by: "blListItem", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, refused: "zazozon hewem … blodozel bal vezuvel.", by: "blNoHost", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon … bl@<Ann> blodozel bal vezuvel.", fill: [{ group: "relationRoot", as: "adverb" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon … bl@<Ann> blodozel bal vezuvel.", fill: [{ group: "joinRelation", as: "adverb" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zazozon … bl@<Ann> blodozel bal vezuvel.", fill: [{ group: "ofRelation", as: "adverb" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zodozel … bl@<Ann> blodozel bal vezuvel.", fill: [{ group: "relationRoot", as: "adjective" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zodozel … bl@<Ann> blodozel bal vezuvel.", fill: [{ group: "joinRelation", as: "adjective" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, works: "zodozel … bl@<Ann> blodozel bal vezuvel.", fill: [{ group: "ofRelation", as: "adjective" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, refused: "zazozon hewem blodozel … bal vezuvel.", by: "blListItem", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, refused: "zazozon vezuvel … blodozel bodozel bal.", by: "blListItem", fill: [{ group: "hook" }] },
    { cite: { anchor: "spans-as-words.md#span-noun", quote: "Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:" }, refused: "zazozon vezuvel … bodozel blodozel bal.", by: "blNoHost", fill: [{ group: "hook" }] },
  ],
  summaries: {
    texts: [
      { anchor: "spans-as-words.md#written-only", says: "a span is written only: no word for its open or close, no spoken resume; aloud, say the words inside it and say its marks as words.", kind: "noise", about: "sound", why: "a rule of sound: the parser reads written forms, so no written form is ruled out" },
      { anchor: "spans-as-words.md#span-noun", says: "A span on `/v/` (`v[vezohul]`) has no resume pronoun.", kind: "pending", why: "the engine differs: no whole-stem resume of a span parses (`v[=]`), but the reader takes the event pointer `dwuver` back to a span on `/v/` (`zalazun v[vezohul]. zahelan dwuver vayebel.`)" },
      { anchor: "quote-contents.md#quote-acts", says: "The cite is a closed box (spans#writing), a speech act of its own; the rest of your sentence stays outside: your act word and stance words are about your claim that the words were said, never about the words themselves (`thevemem zazozon d[zalazun vowurol] vezuyol.` = you doubt the saying, not the walking; `zazozon d[thevemem zalazun vowurol] vezuyol.` = the doubt is in Azozon's words); the reach of an *every* phrase stops at the cite.", kind: "pending", why: "the quote box's traits: the holder family's `quote` boundary cell (knowing/holder.ts) and `QUOTE_ACTS` (boundaries.ts) run it, but a boundary cell's cite holds no quote, and no row field states what a box lets in, such as an *every* phrase's reach (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", says: "a cite is a closed box, so a topic never carries into it or out of it.", name: "cite-is-closed", kind: "pending", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", says: "Inside a cite: no topic at the start, no tags, its own targets for role pointers; it may open with a topic word of its own (`zalazun d[xodozel zalen gamezem] vezuyol.` = Alazun said, \"Now, about the dog: it is small.\"); a `zalen` in a cite with no `/x/` word = the quoted speaker's unshown topic (`zalazun d[zalen gamezem] vezuyol.` = Alazun said, \"It is small.\", never your topic); an `/x/` word in front of your sentence does not set the quoted topic.", name: "inside-cite-no", kind: "pending", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it, and a tag or pointer from outside leaves the cite's words unread (`quoteParse`) rather than rejected; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", says: "When the cite ends, your own topic and tags are as they were.", name: "when-cite-ends", kind: "pending", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic or a tag reaches (run-state R2, Fields)" },
    ],
    order: [
      { anchor: "quote-contents.md#quote-acts", order: ["sentence.npPackage.WritingSpan#quoted-question-or (src/grammar/spans/core.ts)", "sentence.npPackage.WritingSpan#azozon-said-does (src/grammar/spans/core.ts)", "pending"] },
      { anchor: "quote-contents.md#topic-quotes", order: ["pending#cite-is-closed", "pending#inside-cite-no", "pending#when-cite-ends", "sentence.npPackage.WritingSpan (src/grammar/spans/core.ts)", "asideTopic", "spanSlot.cite (src/grammar/spans/core.ts)"] },
      { anchor: "spans-as-words.md#written-only", order: ["noise", "spanSlot.cite (src/grammar/spans/core.ts)", "word.family.foreign (src/grammar/spans/core.ts)"] },
      { anchor: "spans-as-words.md#mention", order: ["overlay.mention.adjective#mention-marker-letters", "overlay.mention.adjective#word-or-phrase", "overlay.mention.adjective#span-cite-when", "choose overlay.mention.adjective", "span.mark.@ (src/grammar/spans/core.ts)", "overlay.mention.adjective#marker-only-directly", "ySpanType (src/grammar/spans/core.ts)", "sentence.bodyClause.topicMarker"] },
      { anchor: "spans-as-words.md#span-noun", order: ["sentence.npPackage.WritingSpan#span-fills-role (src/grammar/spans/core.ts)", "sentence.npPackage.WritingSpan#same-for-loan (src/grammar/spans/core.ts)", "pointer.new (src/grammar/pronouns/pointers.ts)", "pointerUnbound#aside-gives-role (src/grammar/pronouns/pointers.ts)", "pointerUnbound#tag-assigned-inside (src/grammar/pronouns/pointers.ts)", "pointerUnbound#pointer-reaches-span (src/grammar/pronouns/pointers.ts)", "pending", "word.bl (src/grammar/clause/core.ts)"] },
      { anchor: "spans-as-words.md#gl-spans", order: ["word.gl#span-on-can (src/grammar/clause/modifiers.ts)", "glNoNoun (src/grammar/clause/modifiers.ts)", "word.gl#works-for-loan (src/grammar/clause/modifiers.ts)", "word.gl#aside-before-noun (src/grammar/clause/modifiers.ts)", "word.gl#near-miss (src/grammar/clause/modifiers.ts)"] },
      { anchor: "spans-as-words.md#one-of-a-title", order: ["span.mark.^@#span-with-work", "span.mark.^@#span-s-form", "span.mark.^@#two-row-table", "span.mark.^@#named-work-one", "span.mark.^@#same-marks-on"] },
    ],
  },
} satisfies GrammarFile;
