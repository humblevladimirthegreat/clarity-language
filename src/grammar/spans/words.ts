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
      id: "overlay.egol.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.mention", root: "egol" }],
      predicate: "markMentions",
      reads: { class: "structure", edge: "lexReading:mention", classKey: "overlay:mention:g", classNote: "fills a `literal` term" },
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
      accept: [{ text: "glegol z[odoze] gamezem.", teach: true }, { text: "glegol z[zazozon vozuyel] gamezem.", teach: true }, { text: "glegol z<kimchi> gamezem.", teach: true }],
      // a `/w/` word before a span is no marker (word grammar, no rejection id)
      reject: ["wegol z[odoze] gamezem."],
      differ: [
        // a mention against a plain cite
        ["glegol z[odoze] gamezem.", "z[odoze] gamezem."],
        // the marker before a span against the ordinary *lettered* before a noun
        ["glegol z[odoze] gamezem.", "glegol zodozel gamezem."],
        ["glegol z[odoze] gamezem.", "glegon z[odoze] gamezem."],
      ],
    },
    {
      id: "overlay.egon.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.mention", root: "egon" }],
      predicate: "markMentions",
      reads: { class: "structure", edge: "lexReading:mention", classKey: "overlay:mention:g" },
      status: "allowed",
      cite: [
        { anchor: "spans-as-words.md#mention", quote: "To talk about a word or phrase itself, as a spelling (*the word “odoze” is small*), put the **mention marker** before a span." },
        { anchor: "spans-as-words.md#mention", quote: "Use `glegon` when the spelling is a name." },
        { anchor: "spans-as-words.md#mention", quote: "`glegon d[onuren]` is only the name:" },
        { anchor: "spans-as-words.md#mention", quote: "`glegon` works the same way for a name: on a span it can only pick out the name's spelling." },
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
      slots: [{ letters: ["g"], set: "overlay.mention" }],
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
      taughtAt: "spans-as-words.md#mention",
      at: ["sentenceStart"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "topicMarker", slot: { letters: ["g"], set: "overlay.mention" }, min: 0, max: 1 },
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
        { anchor: "topic.md#topic", quote: "A topic is set by an `/x/` word at the start of a sentence: `/x/`, then the thing the talk is about, then its ending." },
        { anchor: "spans-as-words.md#mention", quote: "A marker before a topic span works the same way:" },
      ],
      noTeaching: {
        "topic.md#topic": "The row is the mention marker before a topic span, taught at spans-as-words.md#mention, which shows its witness; topic.md#topic only states where the /x/ word goes, before that marker is taught.",
      },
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
        { anchor: "spans-as-words.md#one-of-a-title", quote: "`~`, the mark for wording you recall only roughly, can go before `^@`, as in the last row:" },
        { anchor: "proper-names.md#name-instance--ln", quote: "Foreign name in a span → fence mark `^@`." },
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

    // ---- a topic word inside an aside (`enforceAsideTopics`, enforce.ts) ----
    // The outer parse reads a span as one word, so the rule reads each aside's words after the sentence is resolved, at
    // any depth of asides; a cite's words are the quoted speaker's, and are not read for it. A topic word is an `/x/`
    // word that sets a topic (an introduce or a return, topic.md#topic): a sentence linker, a clause join and the topic
    // pronoun stay allowed inside, and so do *next* and *by the way*, which set none.
    {
      id: "asideTopic",
      shape: "predicate",
      rejection: "asideTopic",
      predicate: "enforceAsideTopics",
      status: "allowed",
      message: "an aside starts with your topic and takes no topic word of its own: set a topic at the start of your own sentence",
      cite: [{ anchor: "quote-contents.md#topic-quotes", quote: "It starts with your topic, and a topic word is not allowed inside it." }, { anchor: "topic.md#topic", quote: "Place: sentence start in your own talk or a quote; never after a clause join, in a dependent or an aside." }, { anchor: "topic.md#topic-dependents", quote: "An aside uses your stretch, never changes the topic; real side topic → end the sentence, `xavedam`." }, { anchor: "topic.md#topic-dependents", quote: "An aside uses your stretch and never changes the topic." }],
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
      { anchor: "spans-as-words.md#span-noun", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), the label you choose for a person or thing, does not hold outside a cite or an aside it was assigned in, and a pointer outside never reaches a word inside one.", why: "restates the reach of tags and pointers that tag-pronouns.md and the pronouns family teach; no rule of this page" },
    ],
    pending: [
      { anchor: "spans-as-words.md#span-noun", quote: "A span on `/v/` (`v[vezohul]`) has no resume pronoun.", why: "the spans hand entry with no spelling, which stays by hand (plan Open decision 3); no form to write as a witness" },
      { anchor: "quote-contents.md#quote-acts", quote: "Your act word and your stance words are about your claim that the words were said, never about the words themselves, and the reach of an [*every*](/joins#everything-ua) phrase stops at the cite.", why: "the holder family's `quote` boundary cell (knowing/holder.ts) and `QUOTE_ACTS` (boundaries.ts) run it, but a boundary cell's cite holds no quote, so no row quotes it (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "A cite is a closed box, so a topic never carries into it or out of it.", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "The inside of a cite starts with no topic, no [tags](tag-pronouns.md#naming-with-a-tag), and its own targets for [role pointers](/pronouns#role-pointers), and may open with a topic word of its own:", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "A `zalen` in it, with no `/x/` word inside the brackets, is then that speaker's topic, which the cite doesn't show.", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
      { anchor: "quote-contents.md#topic-quotes", quote: "It is never your topic:", why: "the scope stage's quote cells (`QUOTE_TOPICS`, boundaries.ts) run it; no row field states where a topic reaches (run-state R2, Fields)" },
    ],
  },
} satisfies GrammarFile;
