// The rows of spans.md and span-nesting.md (the spans family): the span kinds, marks, slots and closing brackets;
// what the engines do today (filled in P2 of grammar-tables-spans-causation).
//
// No slot picks a span: `kind` has no `writingSpan`, and no set part holds the word families, so the span tokens,
// families and marks are `word` rows with no slot (as `tone.mark.*`). `classKeyOf` reads `token.writingSpan`,
// `token.writingSpanSlot`, `npPackage.WritingSpan` and every `span.*` id as `wordFamily:writingSpan` (classes.ts).
// `unit:writingSpan` (family `quote`) is the form of the family row below, written as `bar`'s row is: its seat, order,
// boundary column and short-reply cell are read by nothing.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/spans/core.ts",
  constructions: [
    // ---- a span as one role of the outer sentence ----
    {
      id: "sentence.npPackage.WritingSpan",
      shape: "placement",
      summary: "written span as a noun",
      placement: {
        scope: "clause",
        positions: [{ name: "span", slot: {}, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "wordFamily:writingSpan", classNote: "Read by `unit:writingSpan`" },
      status: "allowed",
      cite: [
        { anchor: "spans.md#writing", quote: "To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words." },
        { anchor: "spans.md#writing", quote: "That span is a **cite**, and the whole of it fills one role: *said “…”* is built like *said something*, with the quote where the object goes." },
        // The reader parses a cite's words from nothing (`quoteReadings`, read-terms.ts), so the `-r` in the last accept
        // witness has no antecedent (read.test.ts); no pair can show it, since a resume never compares as its antecedent.
        { anchor: "quote-contents.md#topic-quotes", quote: "A `-r` inside a cite can't point back to a word outside it, because the quoted words were said before the surrounding sentence existed." },
        { anchor: "spans-as-words.md#span-noun", quote: "A span fills a role like any noun, so a [role pointer](/pronouns#role-pointers) for that role can point back to it, as it would to a person." },
        { anchor: "quote-contents.md#quote-acts", quote: "So a quoted question or command keeps its own [act word](/speech-moves#speech-act-statement-question-command) inside the cite, `yel` for a question or `yol` for a command, the same way it keeps a tone mark. The outer sentence is still your claim (*said*), and the act word belongs to the quoted talk." },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "An editorial span still counts as quoted: a [role pointer](/pronouns#role-pointers), which points back by naming a part played in an earlier event, can reach it as it reaches any cite." },
      ],
      agentText: [
        { anchor: "spans.md#writing", says: "The whole span fills one role: `d[azozon]` = direct object of *said*.", name: "whole-span-fills" },
        { anchor: "spans.md#writing", says: "A quoted sentence keeps a role letter on each word inside; in the outer sentence the quote has only the letter before the bracket: `zazozon d[zalazun vezuvel] vezuyol.` = Azozon said \"Alazun sleeps.\"", name: "quoted-sentence-keeps" },
        { anchor: "quote-contents.md#quote-acts", says: "a quoted question or command keeps its own act word inside the cite (as it keeps a tone mark); the outer sentence is still your claim.", name: "quoted-question-or" },
        { anchor: "quote-contents.md#quote-acts", says: "`zazozon d[yel zalazun vowurol] vezuyol.` = Azozon said, \"Does Alazun walk?\"; `zalazun d[yol vowurol] vezuyol.` = Alazun said, \"Walk!\"; `yel zazozon d[zalazun vowurol] vezuyol.` = you ask whether Azozon said it.", name: "azozon-said-does" },
        { anchor: "quote-contents.md#topic-quotes", says: "A `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} inside a cite cannot point back to a word outside it." },
        { anchor: "spans-as-words.md#span-noun", says: "a span fills a role like any noun → a role pointer for that role can point back to it: `zalazun d[azozon] vezuyol. zahelan dwuder varuyol.` = Ahelan wrote that (the quote) down.", name: "span-fills-role" },
        { anchor: "spans-as-words.md#span-noun", says: "Same for a loan word or any other span.", name: "same-for-loan" },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "An editorial span still counts as quoted: a role pointer can reach it as it reaches any cite." },
      ],
      accept: [
        { text: "zazozon d[azozon] vezuyol.", teach: true },
        "zazozon d<kimchi> vayebel.",
        { text: "zazozon d[zalazun vezuvel] vezuyol.", teach: true },
        "xazozon zalazun d[zazozor vowurol] vezuyol.",
        { text: "zalazun d[xodozel zalen gamezem] vezuyol.", teach: true },
        // A role pointer points back to a span as to any noun in that role (spans-as-words.md#span-noun).
        { text: "zalazun d[azozon] vezuyol. zahelan dwuder varuyol.", teach: true },
        "zazozon d<kimchi> vayebel. zalazun dwuder vayebel.",
        // An editorial span is still a cite a role pointer reaches (span-nesting.md#close-forms-complete-editorial-close-all).
        { text: "zazozon d[abezum#] vezuyol.", teach: true },
        "zazozon d[abezum#] vezuyol. zalazun dwuder vezuyol.",
        // A quoted question or command keeps its own act word inside the cite (quote-contents.md#quote-acts).
        { text: "zazozon d[yel zalazun vowurol] vezuyol.", teach: true },
        { text: "zalazun d[yol vowurol] vezuyol.", teach: true },
        { text: "yel zazozon d[zalazun vowurol] vezuyol.", teach: true },
      ],
      reject: [],
      // the act word inside the cite is the quoted speaker's; in front of the sentence it is yours
      differ: [["zazozon d[yel zalazun vowurol] vezuyol.", "yel zazozon d[zalazun vowurol] vezuyol."]],
      prefer: { realize: "quoteRoleWord" },
    },
    // A cite `[…]` or an opaque `<…>` span is one token; an aside `(…)` is `token.writingSpanSlot`.
    {
      id: "token.writingSpan",
      shape: "word",
      summary: "written span as a noun",
      reads: { class: "structure", classKey: "wordFamily:writingSpan" },
      status: "allowed",
      cite: [
        { anchor: "spans.md#writing", quote: "To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words." },
        { anchor: "spans.md#loans", quote: "To use a word from another language, a bit of code, or any spelling that isn’t Ageben, write the role letter, then angle brackets around it." },
      ],
      agentText: [
        { anchor: "spans.md#writing", says: "cite = role letter + `[…]` around quoted wording (what someone said, a title, a proverb as words)." },
        { anchor: "spans.md#loans", says: "opaque span = role letter + angle brackets around a word from another language, a bit of code, or any spelling that is not Ageben.", name: "opaque-span-role" },
        { anchor: "spans.md#loans", says: "Outside a sentence: no role letter, only marks + brackets; in a sentence the span takes a role letter.", name: "outside-sentence-no" },
      ],
      accept: [{ text: "zazozon d[azozon] vezuyol.", teach: true }, { text: "zazozon d<kimchi> vayebel.", teach: true }],
      reject: [],
      choose: [
        { anchor: "spans.md#asides-th", picks: [{ form: "a hinge word + `blarl`", when: "*because*" }, { form: "identity", when: "a second name for the same person" }] },
      ],
    },
    {
      id: "token.writingSpanSlot",
      shape: "word",
      summary: "written span in a non-noun slot",
      taughtAt: "spans.md#asides-th",
      reads: { class: "structure", classKey: "wordFamily:writingSpan" },
      status: "allowed",
      cite: [
        { anchor: "spans.md#writing", quote: "To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words." },
        { anchor: "spans.md#asides-th", quote: "To add a side comment in parentheses, write a role letter, then **`(`** … **`)`**." },
        { anchor: "spans.md#asides-th", quote: "That’s why you can drop the aside and the sentence means the same." },
      ],
      agentText: [
        { anchor: "spans.md#asides-th", says: "aside = role letter + `(…)`, a side comment; the letter says what it comments on, and the aside sits where a word with that letter sits.", name: "aside-role-letter" },
        { anchor: "spans.md#asides-th", says: "Inside = ordinary Ageben, a fragment or a clause, a box of its own: only a pointer reaches in, pointing back to the outer sentence or the sentences before it, plus `zawan` inside = the same *you* as the sentence around it (same listener); nothing else crosses in either direction, and dropping the aside leaves the sentence's meaning the same.", name: "inside-ordinary-ageben" },
        { anchor: "spans.md#asides-th", says: "Own act word, a statement when none; a question inside is wondered aloud and a reply answers the outer sentence.", name: "own-act-word" },
      ],
      solve: {
        fn: "dropAsides",
        takes: ["unit:writingSpan"],
        table: {
          row: 65,
          title: "An aside: a side comment, which the sentence means the same without, and a clause in it a statement of its own",
          keys: "`unit:writingSpan` (detail `aside`: `th(…)`, `h(…)`, `ɡ(…)`, `gl(…)`, `w(…)`)",
          anchors: "`spans.md#asides-th`",
          program: "The rows of the sentence with the aside dropped, with the same lines (`zazozon vowurol th(zalazun vezuvel).`: `holds(owuro(z(azozo))) :- on(\"t:0.0\").`), and the aside goes to `Translation.notes`. A clause in the aside with no act word, or with a statement's, is a reading of its own, of the same speaker and turn, right after its sentence's and by the rows it would take said by itself (`on(\"t:0.0/a2:0.0\")`, `holds(ezuve(z(alazu)))`): no frame of the sentence reaches it, and none of its own reaches out. One with no row is left under its own id, and the sentence keeps its lines. These derive nothing: a fragment (`h(hugowul)`; a new noun with an adjective too, `th(zemem gelazem)`), an aside with another act word (`th(yel zalazun vezuvel)`), the asides of the question being asked, and, since no page says who states it there, an aside in a sentence nobody claims: a quote, a content (`darl`), the condition of a hinge, a clause of an *or* or a *neither* list, and the reason of a *because* that is itself asked, held or said to be possible. `translate()` takes every aside out of the log's readings before the first row and puts them back after the last, and `match()` asks nothing for an aside in a query. An aside that is the clause's predicate (`zodozel g(gerulol).`), an aside whose words do not parse, and every cite stay left",
        },
      },
      truth: [
        { says: "yal {A} {P} th({B} {Q}).", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }] }, cite: { anchor: "spans.md#asides-th", quote: "An aside takes its own act word, which may differ from the outer sentence’s, and with none it’s a statement." } },
        { says: "{A} {P} th(yel {B} {Q}).", truth: { all: [{ does: "P", who: "A" }, { open: { does: "Q", who: "B" } }] }, cite: { anchor: "spans.md#asides-th", quote: "A question in an aside is one you wonder aloud: nobody answers it, and a reply answers the outer sentence." } },
      ],
      noTeaching: {
        "spans.md#writing": "Its spans.md#writing cite is the sentence that introduces a span with the bare cite; an aside is taught later, at spans.md#asides-th, where the witness stands, so #writing can show none.",
      },
      accept: ["zazozon vezuvel th(odoze).", "zazozon w(zazozon vezuyol) gerulol dodozel vayebel.", { text: "zodozel g(gerulol) vowurol.", teach: true }, { text: "zazozon vowurol th(yel zalazun vezuvel).", teach: true }],
      reject: [],
    },
    {
      id: "word.family.writingSpan",
      shape: "word",
      summary: "written span",
      reads: { class: "structure", classKey: "wordFamily:writingSpan" },
      status: "allowed",
      cite: [
        { anchor: "spans.md#writing", quote: "To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words." },
        { anchor: "spans.md#spans", quote: "Ageben sets such a part apart as a **span**: a role letter, then a pair of brackets around the words." },
      ],
      accept: [{ text: "zazozon d[azozon] vezuyol.", teach: true }, { text: "zazozon d<kimchi> vayebel.", teach: true }, "zazozon vezuvel th(odoze)."],
      reject: [],
    },
    // Every span word is listed with this reading. Its frame row, `lexReading:unknown`, is the form of the family row
    // `unknown` below (empty anchor). It is a frame row, so this row states no `reads`.
    {
      id: "word.reading.unknown",
      idKey: "lexReading:unknown",
      shape: "word",
      summary: "unclassified root",
      status: "allowed",
      cite: { anchor: "spans.md#writing", quote: "To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words." },
      accept: [{ text: "zazozon d[azozon] vezuyol.", teach: true }, "zazozon vezuvel th(odoze)."],
      reject: [],
    },

    // ---- the marks before the bracket (`~` approximate, `@` proper); no parser set holds them ----
    {
      id: "span.mark.~",
      shape: "word",
      summary: "~ approximate span",
      taughtAt: "spans.md#exact-approximate-proper",
      // The reader keeps the mark on the span (`marks: "~"`, read-context.ts `spanValues`): a `~` cite claims the meaning
      // and its words only roughly, a cite with no mark the exact words (the `differ` pair). The solver reads neither yet:
      // it leaves every turn with a cite (`noRow unit:writingSpan`).
      reads: { class: "structure", classKey: "wordFamily:writingSpan", values: { marks: "~" } },
      status: "allowed",
      cite: [
        { anchor: "spans.md#writing", quote: "To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words." },
        { anchor: "spans.md#exact-approximate-proper", quote: "The two marks are `~` for wording you recall only roughly and `@` for the title of a work." },
        { anchor: "spans.md#exact-approximate-proper", quote: "`~` makes an **approximate** quote, for when you aren’t sure of every word." },
        { anchor: "spans.md#loans", quote: "No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:" },
        // `~` and `@` go in either order and read alike (the `same` pair): the reader holds the marks `~` first.
        { anchor: "spans.md#exact-approximate-proper", quote: "`~` and `@` combine in either order, and `~@` is the usual one." },
        { anchor: "spans.md#exact-approximate-proper", quote: "With no mark, you claim the **exact** words as they were said." },
      ],
      agentText: [
        { anchor: "spans.md#exact-approximate-proper", says: "a mark goes after the role letter, right before the opening bracket.", name: "mark-goes-after" },
        { anchor: "spans.md#exact-approximate-proper", says: "No mark = exact words (`d[zazozon vozuyel]`).", name: "no-mark-exact" },
        { anchor: "spans.md#exact-approximate-proper", says: "`~` = approximate quote: the quoted person's own sentence as near as recalled, a few words perhaps wrong; whole meaning claimed, words only roughly; *I* inside = the person quoted, *you* inside = whoever they spoke to; use it when unsure of every word.", name: "approximate-quote-quoted" },
        { anchor: "spans.md#exact-approximate-proper", says: "`~@` = the work, its title only roughly recalled; the two marks go in either order, `~@` the usual one.", name: "work-its-title" },
        { anchor: "spans.md#loans", says: "Marks as on a cite: none = exact spelling, `~` = a word recalled only roughly, `@` = a name or title." },
      ],
      noTeaching: {
        "spans.md#writing": "Its spans.md#writing cite is the sentence that introduces the bare cite; the marks are taught in the next section, spans.md#exact-approximate-proper, where the witnesses stand, so #writing can show none.",
      },
      accept: [{ text: "zalazun d~[zazozon vozuyel] varuyol.", teach: true }, { text: "zahelan d~@[onuren alazun] vozuyel.", teach: true }, "zazozon d@~[onuren alazun] vayebel.", { text: "zazozon d~<kimchi> vayebel.", teach: true }],
      reject: [],
      same: [["zahelan d~@[onuren alazun] vozuyel.", "zahelan d@~[onuren alazun] vozuyel."]],
      differ: [["zalazun d[zazozon vozuyel] varuyol.", "zalazun d~[zazozon vozuyel] varuyol."]],
      choose: [
        { anchor: "spans.md#exact-approximate-proper", picks: [{ form: "a dependent clause (`darl` what they said, `derl` what they asked), no cite", when: "the meaning only, in your own words" }] },
      ],
    },
    {
      id: "span.mark.@",
      shape: "word",
      summary: "@ proper span",
      taughtAt: "spans.md#exact-approximate-proper",
      reads: { class: "structure", classKey: "wordFamily:writingSpan" },
      status: "allowed",
      cite: [
        { anchor: "spans.md#writing", quote: "To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words." },
        { anchor: "spans.md#exact-approximate-proper", quote: "The two marks are `~` for wording you recall only roughly and `@` for the title of a work." },
        { anchor: "spans.md#loans", quote: "No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:" },
        // A one-word `@` cite is a form, only less usual than the plain `-n` word (`zahelan d@[onuren] vozuyel.`)
        { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },
        { anchor: "proper-names.md#titled-phrases", quote: "A span is named at its fence, the `@` mark; a span exists only in writing, and aloud you say its marks as words." },
        { anchor: "spans-as-words.md#mention", quote: "A cite with `@` is the work itself, and that span is for a title of several words (`d@[onuren alazun]`)." },
      ],
      agentText: [
        { anchor: "spans.md#exact-approximate-proper", saidBy: "span.mark.~#mark-goes-after" },
        { anchor: "spans.md#exact-approximate-proper", says: "`@` = proper: a work whose title has several words (song, proverb, book); the span means the work itself, and bare brackets quote the title as words.", name: "proper-work-whose" },
        { anchor: "spans.md#exact-approximate-proper", says: "One-word name → usually an ordinary `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} word (`donuren`); `d@[onuren]` is also correct, only less usual, and needed when a role letter or an ending is part of the title.", name: "one-word-name" },
        { anchor: "spans.md#exact-approximate-proper", says: "Words inside keep their usual endings.", name: "words-inside-keep" },
        { anchor: "spans.md#loans", saidBy: "span.mark.~" },
        { anchor: "proper-names.md#titled-phrases-hook-join-span", says: "Span: the fence, `@`, written only (`zahelan d@[onuren alazun] vozuyel.`)." },
        { anchor: "spans-as-words.md#mention", says: "`glegon d[onuren]` = only the name, even a one-word name; `donuren` = Onuren (the work or person); `d@[onuren alazun]` = the work, a span for a title of several words." },
      ],
      noTeaching: {
        "spans.md#writing": "Its spans.md#writing cite is the sentence that introduces the bare cite; the marks are taught in the next section, spans.md#exact-approximate-proper, where the witnesses stand, so #writing can show none.",
      },
      accept: [
        { text: "zahelan d@[onuren alazun] vozuyel.", teach: true },
        { text: "zahelan d~@[onuren alazun] vozuyel.", teach: true },
        { text: "zazozon d@<Sam> vayebel.", teach: true },
        { text: "zahelan d@[onuren] vozuyel.", teach: true },
        { text: "zazozon d@[onuren alazun] vegugum.", teach: true },
        "zahelan d@[zonuren] vozuyel.",
      ],
      reject: [],
    },

    // ---- an opaque span: a loan or foreign spelling ----
    {
      id: "word.family.foreign",
      shape: "word",
      summary: "foreign / opaque payload",
      reads: { class: "label", classKey: "wordFamily:foreign", classNote: "A loan or opaque payload: a `literal` term" },
      status: "allowed",
      cite: [
        { anchor: "spans.md#loans", quote: "That span is **opaque**: the inside is taken exactly as spelled and isn’t read as Ageben words." },
        // `lowerNative` (span-scan.ts) lowers every capital outside `<…>` before a word is read, as phonology.md teaches.
        { anchor: "spans.md#loans", quote: "A capital there is read as the same letter in lowercase, as it is everywhere: <code>D&lt;kimchi&gt;</code> is <code>d&lt;kimchi&gt;</code>." },
        { anchor: "spans.md#y-spans", quote: "As everywhere on this page, the words in a cite `[…]` are read as Ageben, and the inside of an opaque span is kept as spelled, unread." },
        { anchor: "spans-as-words.md#written-only", quote: "Use <code>&lt;…&gt;</code> when the inside is foreign, code, or a name you do not want read as Ageben:" },
      ],
      agentText: [
        { anchor: "spans.md#loans", says: "The inside is taken exactly as spelled, never read as Ageben words; no letter after the closing bracket.", name: "inside-is-taken" },
        { anchor: "spans.md#loans", says: "Inside keeps the source's capital letters; Ageben letters outside are written lowercase, and a capital there reads as the same letter in lowercase.", name: "inside-keeps-source" },
        { anchor: "spans.md#y-spans", says: "A cite's words are read as Ageben and must be Ageben, unless `#` marks them as cut off or faulty; an opaque span's inside is kept as spelled, unread, so a cite suits an Ageben name or word (`y@[azozon alazun].` calls someone named *Azozon Alazun*), an opaque span a foreign one." },
        { anchor: "spans-as-words.md#written-only", says: "Only difference: inside read as Ageben (cite) or not (opaque: foreign, code, a name not to be read as Ageben)." },
      ],
      accept: [{ text: "zazozon d<kimchi> vayebel.", teach: true }, { text: "zazozon d@<Sam> vayebel.", teach: true }, "zazozon D<kimchi> vayebel.", { text: "y<Wow>.", teach: true }, { text: "zalazun d<kimchi> varuyol.", teach: true }],
      reject: [],
      same: [["zazozon D<kimchi> vayebel.", "zazozon d<kimchi> vayebel."]],
      differ: [
        // the capitals inside the brackets are the spelling
        ["zazozon d<Kimchi> vayebel.", "zazozon d<kimchi> vayebel."],
        // the same letters read as Ageben in a cite and unread in an opaque span (spans-as-words.md#written-only)
        ["zazozon d[azozon] vezuyol.", "zazozon d<azozon> vezuyol."],
      ],
      choose: [
        { anchor: "spans.md#loans", name: "lexicon-has-matching", picks: [{ form: "the ordinary word (`dogozel`), no span", when: "the lexicon has a matching root" }] },
        { anchor: "spans.md#loans", name: "convention-person-or", picks: [{ form: "by convention the name respelled in Ageben (in the lexicon, following the English sound)", when: "a person or place you talk about" }, { form: "the span, which stays allowed elsewhere, only less usual", when: "the original spelling matters" }] },
      ],
    },

    // ---- which letter a span goes under (`enforceSpanSlot`, enforce-word.ts) ----
    // Two rows, one for an aside span and one for a cite, mention or opaque span. No slot field tells an
    // aside from a cite, so the site picks the row by the span's bracket. A span under `/y/` is `ySpanType`'s; an aside
    // under `/x/` mid-sentence fails `linkerMidSentence` first.
    {
      id: "spanSlot.aside",
      shape: "word",
      rejection: "spanSlot",
      seats: ["stance", "adjective", "nextDescriber", "adverb"],
      status: "allowed",
      message: "an aside goes only under /th/ /ɡ/ /w/ /h/; a cite, mention or opaque span fills a content slot (/z/ /d/ /b/ /v/ /ɡ/ /h/) or /w/, or sets the topic under /x/",
      cite: [
        { anchor: "spans.md#pos", quote: "An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`." },
        { anchor: "spans.md#pos", quote: "So `/th/` is the one letter that takes only an aside." },
        { anchor: "spans.md#asides-th", quote: "An aside comments. It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." },
        { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." },
        { anchor: "spans.md#asides-th", quote: "An `h(…)` aside may sit anywhere an adverb may, but unlike an adverb it usually goes after the verb: an aside may hold a whole clause, such as `h(zalazun vezuvel)`, and before the verb it would push the verb away from its subject." },
      ],
      agentText: [
        { anchor: "spans.md#asides-th", says: "`th(…)` = the whole sentence, anywhere a stance word may sit; `g(…)` = the noun before it; `w(…)` = the next `/ɡ/`, `/h/` or `/th/` word; `h(…)` = the action, anywhere an adverb may sit.", name: "whole-sentence-anywhere" },
        { anchor: "spans.md#asides-th", says: "Unlike an adverb, `h(…)` usually goes after the verb: an aside may hold a whole clause (`h(zalazun vezuvel)`), and before the verb it would push the verb away from its subject.", name: "unlike-adverb-usually" },
        { anchor: "spans.md#asides-th", says: "Never under `/y/` (an aside does not call or react) or `/z/`, `/d/`, `/b/`, `/v/` (it fills no role of the verb).", name: "never-under-aside" },
        { anchor: "spans.md#asides-th", says: "One-word comment with nothing to package → a plain word (`zazozon vowurol hugowul.`); one word may still go in an aside: `h(hugowul)` = a droppable side comment; plain `hugowul` = part of the claim.", name: "one-word-comment" },
        { anchor: "spans.md#pos", says: "A cite or an opaque span goes under every letter except `/th/`; an aside goes under `/ɡ/`, `/w/`, `/h/`, `/th/`; so `/th/` takes only an aside.", name: "cite-or-opaque" },
        { anchor: "spans.md#pos", says: "Reason for the sets: a cite or opaque span fills a slot, as a word does, so it takes that slot's letter; an aside fills no slot, it comments, so it takes only the describing letters.", name: "reason-for-sets" },
      ],
      accept: [{ text: "zazozon vowurol th(zemem gelazem).", teach: true }, { text: "zodozel g(gerulol) vowurol.", teach: true }, "zazozon w(zazozon vezuyol) gerulol dodozel vayebel.", { text: "zazozon vowurol h(hugowul).", teach: true }, "zazozon h(hugowul) vowurol.", { text: "zodozel vezuvel th(zazozon vezuyol).", teach: true }, "zazozon th(zemem gelazem) vowurol."],
      reject: ["zazozon d(zalazun vezuvel) vayebel.", "z(odoze) vezuvel.", "zazozon b(odoze) dodozel vayebel.", "zazozon v(odoze).", "x(odoze) zazozon vezuvel."],
      // an aside on `/h/` says the same before the verb and after it; the realizer writes it after: an aside may hold a
      // whole clause, which before the verb would push the verb away from its subject
      same: [["zazozon h(hugowul) vowurol.", "zazozon vowurol h(hugowul)."]],
      prefer: { preferSlot: "detailsAfter", realize: "asideDetail" },
    },
    {
      id: "spanSlot.cite",
      shape: "word",
      rejection: "spanSlot",
      seats: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "nextDescriber", "joiner"],
      status: "allowed",
      cite: [
        { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`." },
        { anchor: "spans.md#pos", quote: "A span can fill any role a word can, not only the object." },
        { anchor: "spans.md#pos", quote: "A cite or an opaque span fills a slot, the way a word does, so it takes the letter of the slot it fills." },
        { anchor: "spans.md#pos", quote: "So `/th/` is the one letter that takes only an aside." },
        { anchor: "span-nesting.md#nesting", quote: "The same nest works with the opaque span as the subject, <code>d[ z&lt;…&gt; ]</code>, or inside a cite of wording you recall only roughly, <code>d~[ d&lt;…&gt; ]</code>." },
        { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." },
        { anchor: "quote-contents.md#topic-quotes", quote: "A cite or opaque span can also be a topic word itself, under `/x/`: a titled work, a word as spelling (with the mention marker before it), or a foreign name." },
      ],
      agentText: [
        { anchor: "spans.md#pos", says: "the letter before the bracket = the role of the whole span in the outer sentence; a span fills any role a word can, not only the object: `z@` + name = that person acts, `b@` + name = that person is told.", name: "letter-before-bracket" },
        { anchor: "spans.md#pos", saidBy: "spanSlot.aside#cite-or-opaque" },
        { anchor: "spans.md#pos", saidBy: "spanSlot.aside#reason-for-sets" },
        { anchor: "spans.md#pos", says: "Cite as the verb = the action is saying those words: `yul zalazun v[vezohul].` = don't say \"stop\", Alazun.", name: "cite-as-verb" },
        { anchor: "spans.md#pos", says: "Loan word = an opaque span in a verb, adjective, adverb or degree-word slot: the role letter says how the foreign word is used, the inside keeps its own spelling, and it sits where a native word with that letter sits.", name: "loan-word-opaque" },
        { anchor: "quote-contents.md#topic-quotes", says: "A cite or opaque span can itself be a topic word under `/x/`: a titled work (`x@[onuren alazun] dalen vozuyel.`), a word as spelling with the mention marker before it (`glegol x[odoze] zalen gamezem.`), or a foreign name." },
        { anchor: "spans-as-words.md#written-only", says: "Cite `[…]` and opaque (angle brackets) work the same apart from what is inside: same role letters in the same places, same `~` / `@` marks, same topic and `/y/` rules." },
        { anchor: "span-nesting.md#nesting", says: "A cite wraps an opaque span the same way (the quoted sentence's object a file name in `<…>`); the same nest works under `~`." },
      ],
      accept: [
        "zazozon d[azozon] vezuyol.",
        "z@<Sam> vezuyol.",
        "zazozon b@<Sam> vezuyol.",
        { text: "yul zalazun v[vezohul].", teach: true },
        { text: "zodozel g<rouge> vowurol.", teach: true },
        "zazozon vowurol h<allegro>.",
        "zazozon vowurol w<molto> hugowul.",
        "x[odoze] zalen gamezem.",
        "zazozon d[ z<abc> vezuvel ] vezuyol.",
        "zazozon d~[ d<abc> vayebel ] vezuyol.",
        { text: "zazozon h<allegro> vowurol.", teach: true },
        { text: "zazozon d[ zalazun d<README> varuyol ] vezuyol.", teach: true },
        { text: "zalazun dazozon v<google>.", teach: true },
        // a cite and an opaque span take the same letters (spans-as-words.md#written-only)
        { text: "zalazun d[odoze] varuyol.", teach: true },
        "x<kimchi> zalen gamezem.",
        // a titled work or a foreign name as the topic (quote-contents.md#topic-quotes)
        { text: "x@[onuren alazun] dalen vozuyel.", teach: true },
        { text: "x@<Sam> zalen vowurol.", teach: true },
      ],
      reject: ["zazozon vezuvel th[odoze].", "zazozon vezuvel th<abc>.", "zazozon vezuvel glegol th[odoze]."],
      // a loan adverb says the same before the verb and after it; the realizer writes it before, where a native adverb goes
      same: [["zazozon vowurol h<allegro>.", "zazozon h<allegro> vowurol."]],
      prefer: { preferSlot: "detailsBefore", realize: "quoteVerbWord" },
    },
    // § Spans: the hand entries' spellings, `open`.
    {
      id: "reserved.spanSlot",
      shape: "word",
      rejection: "spanSlot",
      slots: [{ roles: ["subject", "object", "extraNoun", "verb"], bracket: ["("] }, { roles: ["stance"], bracket: ["[", "<"] }],
      slotsList: "rejected",
      status: "open",
      note: "An aside under `/z/` `/d/` `/b/` `/v/` (`d(…)`), or a cite, opaque or mention under `/th/` (`th[…]`): an aside comments and fills no slot of the verb, and no job has asked for a quoted or foreign stance word.",
      advice: "Put an aside under `/th/`, `/ɡ/`, `/w/` or `/h/`, and a quoted or foreign phrase in a role slot, an aside or a `/y/` interjection.",
      cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`.", exceptionTo: "spanSlot.cite" },
      accept: [],
      reject: [
        "zazozon d(zalazun vezuvel) vayebel.",
        "z(odoze) vezuvel.",
        "zazozon b(odoze) dodozel vayebel.",
        "zazozon v(odoze).",
        "zazozon vezuvel th[odoze].",
        "zazozon vezuvel th<abc>.",
        "zazozon vezuvel glegol th[odoze].",
      ],
    },
    {
      // At the sentence start; mid-sentence (`zazozon x(odoze) vezuvel.`) `linkerMidSentence` comes first.
      id: "reserved.spanSlotTopicAside",
      shape: "word",
      rejection: "spanSlot",
      slots: [{ roles: ["joiner"], bracket: ["("] }],
      slotsList: "rejected",
      status: "open",
      note: "An aside under `/x/` (`x(…)`): an aside comments and sets no topic.",
      advice: "Set a topic with a cite or opaque span (`x[odoze]`), not an aside.",
      cite: { anchor: "spans.md#pos", quote: "An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`." },
      accept: ["x[odoze] zalen gamezem."],
      reject: ["x(odoze) zazozon vezuvel."],
    },
    {
      // The word grammar gives no word for `d[=]`.
      id: "reserved.spanResume",
      shape: "word",
      noWord: true,
      // A span letter, then a span whose content is `=` (`<=>` is an opaque payload, and parses).
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter" },
          { name: "span", glyph: ["[=]", "(=)"] },
        ],
      },
      status: "open",
      note: "A span resume (`d[=]`): the shape is not guessable, and a span is an ordinary noun for role pointers (`dwuder`).",
      advice: "Resume a span with a role pointer, as any noun (`dwuder`).",
      site: "spans.md#pos",
      accept: [],
      reject: ["zazozon d[=] vayebel."],
    },

    // ---- a span under `/y/` (`enforceWord`, enforce-word.ts: a `/y/` span whose bracket is `(`) ----
    // No slot names the word before a span, so a mention marker before a `/y/` span is raised by `enforceTurnWordMods`
    // (enforce-structure.ts), on a call or a reaction, before `turnWordBare`: that rule's message, about describing words,
    // would mislead. A described cite with no marker (`welazem y[odoze].`) stays `turnWordBare`'s.
    {
      id: "ySpanType",
      shape: "word",
      rejection: "ySpanType",
      slots: [{ roles: ["act"], bracket: ["("] }],
      slotsList: "rejected",
      status: "open",
      note: "A mention or an aside under `/y/`: a mention talks about a word and an aside comments on the sentence, so neither calls nor reacts.",
      advice: "Call or react with an opaque span or a cite (`y<Wow>.`, `y[odoze].`).",
      message: "a span under /y/ is opaque <…> or a cite […]; a mention or an aside is not a call or a reaction",
      cite: [
        { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." },
        { anchor: "spans.md#asides-th", quote: "An aside comments. It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." },
        { anchor: "spans-as-words.md#mention", quote: "A mention marker does not go under `/y/`, because a call or a reaction is not about a spelling." },
      ],
      agentText: [
        { anchor: "spans.md#y-spans", says: "a span under `/y/` calls someone by a name of several words or a foreign one, or reacts with a foreign word.", name: "span-under-calls" },
        { anchor: "spans.md#y-spans", says: "Only an opaque span or a cite goes there, and it takes a call's or a reaction's slot in the turn's opening (speech-moves#turn-edge), before the act word.", name: "only-opaque-span" },
        { anchor: "spans.md#y-spans", says: "`@` decides which, as the ending does on a native `/y/` word (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} calls, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} reacts): with `@` = a call to that person, `~@` for a name you are not sure of; without `@` = a foreign interjection, exact or, with `~`, the gist.", name: "decides-which-as" },
        { anchor: "spans.md#asides-th", saidBy: "spanSlot.aside#never-under-aside" },
        { anchor: "spans-as-words.md#mention", says: "No marker under `/y/`; a `/w/` word is never a marker." },
      ],
      accept: [{ text: "y<Wow>.", teach: true }, "y[odoze].", { text: "y@[azozon alazun].", teach: true }, { text: "y@<Sam>.", teach: true }, "y~@<Sam>.", "y~<Wow>."],
      // `@` makes a `/y/` span a call (`edge:vocative`); without it the span is a reaction (`edge:interjection`)
      differ: [["y@<Sam>.", "y<Sam>."]],
      reject: ["y(odoze).", "y(zalazun vezuvel).", "glegol y[odoze].", "glegon y[odoze].", "glegol y<abc>.", "glegol y@<Sam>.", "glegon y@[azozon alazun].", "welazem glegol y[odoze]."],
    },

    // ---- a closing bracket with no span to close: after a close-all `|`, or with none open (`enforceSpanClosers`,
    // enforce.ts: on the text, before any word exists) ----
    {
      id: "closedSpanBracket",
      shape: "predicate",
      rejection: "closedSpanBracket",
      predicate: "enforceSpanClosers",
      status: "allowed",
      message: "a closing bracket needs an open span to close: none is open here, or a close-all `|` before it has closed every span still open, whatever its brackets (`d[ azozon th(hugowul |]`)",
      cite: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "**`|`** closes every span still open around it at once, so you don't have to write one closing bracket for each." },
        { anchor: "span-nesting.md#closing-and-nesting-spans", quote: "Two marks written just inside a span's closing bracket change how it closes: one keeps faulty wording as said, and one closes every open span at once." },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "A closing bracket normally ends one span, with its wording complete." },
        { anchor: "span-nesting.md#nesting", quote: "The spans nest, and each one closes with its own bracket." },
        { anchor: "span-nesting.md#nesting", quote: "With `|` you can leave out the inner bracket." },
      ],
      agentText: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "a closing bracket normally ends one span, wording complete (`d[…]`).", name: "closing-bracket-normally" },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "Two written marks go just inside the closing bracket.", name: "two-written-marks" },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "`#` = editorial: the wording is kept as written but is cut off, trails off or is faulty (`zazozon d[abezum#] vezuyol.` = Azozon said \"flaw…\").", name: "editorial-wording-is" },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "`|` = closes every span still open around it at once, no closing bracket for each (`d[…|]`).", name: "closes-every-span" },
        { anchor: "span-nesting.md#nesting", says: "spans nest when one sits inside another (a quote that contains a parenthetical, a cite wrapping an opaque span); each one closes with its own bracket (`zazozon d[ th(hugowul) azozon ] vezuyol.`: `)` closes the aside, `]` the cite).", name: "spans-nest-when" },
        { anchor: "span-nesting.md#nesting", says: "With `|` just inside the outer bracket, the inner bracket can be left out: `zazozon d[ azozon th(hugowul |] vezuyol.` (`|` closes the aside and the cite).", name: "with-just-inside" },
      ],
      accept: [
        "zazozon d[azozon th(hugowul |] vezuyol.",
        { text: "zazozon d[abezum#|] vezuyol.", teach: true },
        "zazozon d[azozon th(hugowul)] vezuyol.",
        { text: "zazozon d[abezum#] vezuyol.", teach: true },
        // Nested spans each close with their own bracket, or `|` closes both (span-nesting.md#nesting).
        { text: "zazozon d[ th(hugowul) azozon ] vezuyol.", teach: true },
        { text: "zazozon d[ azozon th(hugowul |] vezuyol.", teach: true },
      ],
      // The last: the cite's bracket while the aside is still open.
      reject: ["zazozon d[azozon th(hugowul |]) vezuyol.", "d[ azozon ] ]", "zazozon d[azozon] ] vezuyol.", "zazozon d[azozon] ) vezuyol.", "zazozon ] vezuyol.", "zazozon d[ th(hugowul] azozon ) vezuyol."],
      // `#` keeps the wording as written but marks it cut off or faulty (span-nesting.md#close-forms-complete-editorial-close-all).
      differ: [["zazozon d[abezum#] vezuyol.", "zazozon d[abezum] vezuyol."]],
    },

    // ---- both close marks in the wrong order, `|` before `#` just inside a closing bracket (`enforceSpanClosers`,
    // enforce.ts: on the text, before a cite's inside could be kept as unread wording) ----
    {
      id: "closeMarkOrder",
      shape: "predicate",
      rejection: "closeMarkOrder",
      predicate: "enforceSpanClosers",
      status: "allowed",
      message: "`#` goes before `|` just inside a closing bracket: write `d[…#|]`, not `d[…|#]`",
      cite: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "To use both marks, write `#` first, then `|`:" },
      ],
      agentText: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "Both: `#` first, then `|` (`d[…#|]`)." },
      ],
      accept: [{ text: "zazozon d[abezum#|] vezuyol.", teach: true }, "zazozon d[ azozon th(hugowul #|] vezuyol."],
      reject: ["zazozon d[abezum|#] vezuyol.", "zazozon d[ azozon th(hugowul |#] vezuyol."],
    },

    // ---- a doubled or stray close mark among a cite's or an aside's words (`enforceCiteInsides`, enforce.ts: on the
    // text, before a cite's inside could be kept as unread wording) ----
    {
      id: "closeMarkStray",
      shape: "predicate",
      rejection: "closeMarkStray",
      predicate: "enforceCiteInsides",
      status: "closed",
      decision: "design-decisions.md#cite-wording",
      advice: "Write each close mark once, just inside the closing bracket (`d[abezum#]`), and quote a foreign word in `<…>`.",
      message: "a close mark is `#`, `|` or `#|`, written once just inside the closing bracket: a doubled `#` or a stray `|` among the words closes nothing, with `#` or without",
      cite: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "Each mark is written once, just inside the closing bracket, so a doubled `#` or a stray `|` among the words is refused, with `#` or without." },
      ],
      agentText: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "Each mark once, just inside the bracket: a doubled `#` or a stray `|` among the words is refused, with `#` or without." },
      ],
      accept: [{ text: "zazozon d[abezum#] vezuyol.", teach: true }, "zazozon d[abezum#|] vezuyol.", "zazozon d[ azozon th(hugowul |] vezuyol."],
      reject: ["zazozon d[abezum##] vezuyol.", "zazozon d[abezum#|#] vezuyol.", "zazozon d[abe|zum] vezuyol.", "zazozon d[abe#zum#] vezuyol.", "zazozon vowurol th(hugowul##)."],
    },

    // ---- a cite's words that are no Ageben with no editorial `#` (`enforceCiteInsides`, enforce.ts): a word the word
    // grammar refuses is a bare spelling of a well-formed root (`isAgebenRootShape`), as a mention spells a word ----
    {
      id: "citeNotAgeben",
      shape: "predicate",
      rejection: "citeNotAgeben",
      predicate: "enforceCiteInsides",
      status: "closed",
      decision: "design-decisions.md#cite-wording",
      advice: "Mark faulty or cut-off wording `#` (`d[tree#]`), or quote a foreign word in `<…>` (`d<tree>`).",
      message: "a cite's words are Ageben unless `#` just inside its closing bracket marks them as cut off or faulty: mark faulty wording `#`, or quote a foreign word in `<…>`",
      messageAt: "spans.md#y-spans",
      // span-nesting first: the row's reserved-forms entry goes under Spans, with `closeMarkStray`
      cite: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "`#` is how faulty wording goes into a cite: without it, a cite's words must be Ageben." },
        { anchor: "spans.md#y-spans", quote: "A cite's words must be Ageben, unless `#` just inside its closing bracket marks them as cut off or faulty.", exceptionTo: "spans.md#writing" },
      ],
      agentText: [
        { anchor: "spans.md#y-spans", saidBy: "word.family.foreign" },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "`#` is how faulty wording goes into a cite: without it, a cite's words must be Ageben." },
      ],
      accept: [
        "zazozon d[tree#] vezuyol.",
        "zazozon d[abez#] vezuyol.",
        "zazozon d[abezum] vezuyol.",
        // a bare spelling of a well-formed root, in the lexicon or not, as a mention spells a word
        "glegol z[odoze] gamezem.",
        "y[odoze].",
        "zalazun d[obobo] varuyol.",
        // Ageben words that are no sentence stay the reader's (`fragmentParts`)
        "zazozon d[onuren alazun] vezuyol.",
        "y@[azozon alazun].",
        "zazozon d<tree> vezuyol.",
        // a bare `>`, which `<…>` cannot hold, stands as written, each foreign word beside it in its own `<…>`
        // (say-people-places.md#literal-content)
        "zahelan d[ d<count> > d<1> ] vezuyol.",
      ],
      reject: ["zazozon d[tree] vezuyol.", "zahelan d[hello > there] vezuyol.", "zahelan d[count > 1] vezuyol.", "zazozon d[abez] vezuyol.", "y[Wow].", "zazozon d[ zalazun d[tree] vezuyol #] vezuyol."],
    },
    {
      // The same for an aside (`enforceCiteInsides`, enforce.ts). Words that are Ageben and no sentence, `th(yul)`, are
      // refused by the row that refuses them alone (`enforceAsides`, enforce.ts).
      id: "asideNotAgeben",
      shape: "predicate",
      rejection: "asideNotAgeben",
      predicate: "enforceCiteInsides",
      status: "closed",
      decision: "design-decisions.md#cite-wording",
      advice: "Write a foreign word in `<…>` inside the aside (`th(<tree>)`), or mark faulty or cut-off wording `#` (`th(tree#)`).",
      message: "an aside's words are Ageben unless `#` just inside its closing bracket marks them as cut off or faulty: write a foreign word in `<…>` inside the aside (`th(<tree>)`), or mark faulty wording `#`",
      cite: [
        { anchor: "spans.md#asides-th", quote: "What goes inside is ordinary Ageben, either a fragment or a clause:" },
        { anchor: "spans.md#asides-th", quote: "Words that aren't a sentence or a fragment on their own don't work in an aside either." },
        { anchor: "spans.md#asides-th", quote: "A foreign word keeps its own <code>&lt;…&gt;</code> inside the parentheses: <code>zazozon vowurol th(&lt;tree&gt;).</code>" },
      ],
      agentText: [
        { anchor: "spans.md#asides-th", says: "Words that are no sentence and no fragment alone are none in an aside; a foreign word there keeps its own opaque span: <code>zazozon vowurol th(&lt;tree&gt;).</code>" },
      ],
      accept: [
        "zazozon vowurol th(<tree>).",
        "zazozon vowurol th(tree#).",
        "zazozon vowurol th(yul#).",
        "zazozon vezuvel th(odoze).",
        { text: "zazozon vowurol th(zemem gelazem).", teach: true },
        { text: "zazozon vowurol th(zalazun vezuvel).", teach: true },
      ],
      reject: ["zazozon vowurol th(tree).", "zodozel g(tree) vowurol.", "zazozon d[ azozon th(tree) ] vezuyol."],
    },
  ],
  families: [
    {
      family: "quote",
      anchor: "spans.md#writing",
      // `quote` has no profile (`PROFILE_TABLE`, scope-profiles.ts): `seat` and `order` are required and read by nothing.
      // Layer claim: a quote is what the clause says was said; owner view: the words belong to whoever the clause reports.
      traits: { reach: "span", order: "none", layer: "claim", owner: "view" },
      // Never in a pair (interpreter.md, `NEVER_PAIRS` in scope.ts).
      never: true,
      forms: [{ key: "unit:writingSpan", reach: "nested", anchor: "spans.md#writing", note: "A cite fills one role; its words are a nested reading that keeps its own act word and frames (`quote-contents.md#quote-acts`, `evidentiality.md#carry-forward`). Loan, opaque and mention spans are `literal` terms (`spans.md#loans`); an aside (`th(…)`, `ɡ(…)`, `w(…)`, `h(…)`) is an `aside` detail whose content is the aside's own readings, a nested reading of kind `aside` that keeps its own act word, a statement when it has none (`spans.md#asides-th`). The span's frame, `literal` term or `aside` detail carries in `values` its `bracket` (`[`, `<`, `(`), its `marks` (`~`, `@`, `^@`), an editorial `close` just inside a cite's or aside's bracket (`#`, `|`; `span-nesting.md#close-forms-complete-editorial-close-all`), its ending and its letter as `pos` (for an aside, what it comments on), and `side: \"gl\"` for a `/ɡ/` span before its noun (`gl(…)`, `gl<…>`; `spans-as-words.md#gl-spans`), absent after it; a span with no readings to hold its words (an opaque reaction `y<…>`, a loan on a describing letter `h<…>`) carries them as `values.payload` on its frame, and a topic span (`x[odoze]`) on its `linker` link (`spans.md#exact-approximate-proper`, `spans.md#pos`, `spans.md#y-spans`)" }],
      boundaryColumn: "outerFrames",
    },
    {
      family: "unknown",
      anchor: "spans.md#writing",
      // `unknown` has no profile (`PROFILE_TABLE`, scope-profiles.ts): `seat` and `order` are required and read by nothing.
      // Layer claim and owner view, as for `quote`: the unread words belong to whoever the clause reports.
      traits: { reach: "span", order: "none", layer: "claim", owner: "view" },
      // Never in a pair (interpreter.md, `NEVER_PAIRS` in scope.ts).
      never: true,
      // The key's page has no section for it: its anchor stays empty, as in the classification table.
      forms: [{ key: "lexReading:unknown", reach: "nested", anchor: "", note: "Also an `unread` entry" }],
      boundaryColumn: "outerFrames",
    },
  ],
  prose: {
    judged: ["spans.md", "span-nesting.md"],
    noise: [
      { anchor: "spans.md#spans", quote: "A span exists only in writing: there’s no spoken word for its opening or closing bracket.", why: "how a span is said; no form is ruled out" },
      { anchor: "spans.md#exact-approximate-proper", quote: "English shows how closely a quote follows the original with extra words, such as *something like “…”* when you aren’t sure of every word.", why: "*every* is about English; no form is ruled out" },
      { anchor: "spans.md#exact-approximate-proper", quote: "When you give only the meaning, in your own words, don’t quote at all.", why: "advice to use a dependent clause (`darl`) instead; no form is ruled out" },
      { anchor: "spans.md#exact-approximate-proper", quote: "The span still names the work, so use the pair when you remember its title only roughly.", why: "when to use `~@` (`span.mark.~`, `span.mark.@`); no form is ruled out" },
      { anchor: "spans.md#loans", quote: "When the lexicon already has a matching root, write the ordinary word, not a span: *Azozon saw a cat* is `zazozon dogozel vayebel.`, with no span around an English *cat*.", why: "advice on choosing a root over a loan; no form is ruled out" },
      { anchor: "spans.md#loans", quote: "On its own, outside a sentence, a foreign name or word is written with no role letter: only the marks and the brackets (<code>@&lt;Sam&gt;</code>), like other [citation forms](word-endings.md#citation-forms), which have no first letter either.", why: "a citation form outside a sentence, which the sentence grammar does not parse; no sentence form is ruled out" },
      { anchor: "spans.md#loans", quote: "The span is still correct anywhere else, only less usual.", why: "a usage convention (respelling a name); no form is ruled out" },
      { anchor: "spans.md#asides-th", quote: "A one-word comment needs no aside.", why: "advice: `zazozon vowurol h(hugowul).` parses (`spanSlot.aside`); no form is ruled out" },
      { anchor: "spans.md#beginner-pick-one", quote: "What was said is the object, so it is a cite in `/d/`; an aside only comments on the sentence.", why: "a practice answer's meaning; no form is ruled out" },
      { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "Only one span is open here, so that one is what `|` closes.", why: "the reading of one example (`d[abezum#|]`, a `closedSpanBracket` witness); no form is ruled out" },
      { anchor: "span-nesting.md#advanced-english-to-ageben", quote: "*Ahelan said “flaw…”* (the quote trails off; close every open bracket at once)", why: "a practice prompt; no form is ruled out" },
      { anchor: "span-nesting.md#advanced-what-changes", quote: "Both quotes trail off; with **`|`**, the closer also shuts every span still open.", why: "a practice answer; the rule is `closedSpanBracket`" },
    ],
    pending: [
      { anchor: "spans.md#exact-approximate-proper", quote: "You claim its whole meaning, and its words only roughly.", why: "a reading of `~`: the solver leaves every turn with a cite (`noRow unit:writingSpan`), so no row reads it" },
      { anchor: "spans.md#loans", quote: "Write no letter after the closing `>`.", why: "`zazozon d<kimchi>l vayebel.` fails in the word grammar with no rejection id, so no row can name it" },
      { anchor: "spans.md#asides-th", quote: "Put it in a `w(…)` aside before `gerulol`, and only the color is what Azozon says:", why: "what a `w(…)` aside comments on: the solver takes every aside out of its sentence (translation row 65), so no row reads which word one is about" },
      { anchor: "spans.md#writing", quote: "A word in your sentence applies to the quote as a whole, never to the words inside it, and nothing inside the brackets applies to your sentence.", why: "the quote box's traits (word-reach.md#boxes): the scope stage's quote cells (`QUOTE_ACTS`, `QUOTE_TOPICS`, boundaries.ts) run it; no row field states what a box lets in" },
      { anchor: "spans.md#loans", quote: "Like a cite, it is a closed box: a word in your sentence applies to the span as a whole, never to the spelling inside it.", why: "the inside of an opaque span is no Ageben (`word.family.foreign`), so nothing can reach it; no row field states what a box lets in" },
      { anchor: "spans.md#asides-th", quote: "Only a pronoun or other pointer reaches in: it may point back to the outer sentence or to the sentences before it.", why: "the aside box's traits (word-reach.md#boxes): the holder family's `aside` boundary cell (knowing/holder.ts) blocks the rest; no row field states what a box lets in" },
    ],
  },
  claims: [
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "The two marks are `~` for wording you recall only roughly and `@` for the title of a work." }, works: "zalazun d~[…] varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "The two marks are `~` for wording you recall only roughly and `@` for the title of a work." }, works: "zalazun d~[zazozon …] varuyol.", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "The two marks are `~` for wording you recall only roughly and `@` for the title of a work." }, works: "zahelan d@[…] vozuyel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "The two marks are `~` for wording you recall only roughly and `@` for the title of a work." }, works: "zahelan d@[onuren …] vozuyel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "The two marks are `~` for wording you recall only roughly and `@` for the title of a work." }, untestable: "How well you recall the wording, and that `@` names the work and not its words: the solver does not yet read a cite with no `@`." },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "`~` makes an **approximate** quote, for when you aren’t sure of every word." }, works: "zalazun d~[…] varuyol.", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "`~` makes an **approximate** quote, for when you aren’t sure of every word." }, works: "zalazun d~[zazozon …] varuyol.", fill: [{ group: "word", as: "verb" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "`~` makes an **approximate** quote, for when you aren’t sure of every word." }, untestable: "How sure you are of each word: no question of the solver asks it." },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." }, works: "zahelan d… vozuyel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." }, works: "zahelan d@[…] vozuyel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." }, worksIn: "zahelan donuren ….", soWorksIn: "zahelan d@[onuren] ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "subject" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "object" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "extraNoun" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "verb" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "adjective" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "adverb" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "stance" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "nextDescriber" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "act" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "joiner" }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  works: "zahelan d@[…] vozuyel.", fill: [{ group: "contentWord", as: "bare", only: [{ said: "an ending is part of the title itself", endings: ["concrete", "abstract", "resume"] }] }] },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." },  untestable: "Which of the two is usual, which is advice, and that such a title needs the span. With no span the parser does refuse a title with a role letter of its own, but by no rejection id, and a claim of a refusal must name one. It takes a title on another ending for a common noun, which the solver does not yet tell from a title: it takes no name in a span for the same name as a word." },
    { cite: { anchor: "spans.md#exact-approximate-proper", quote: "A work or a person with a one-word name usually needs no span: the name is an ordinary `-n` word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself." }, untestable: "That the word and the span name the same work: the solver does not yet take a name in a span for the same name as a word." },
    { cite: { anchor: "spans.md#loans", quote: "No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:" }, works: "zazozon d<…> vayebel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#loans", quote: "No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:" }, works: "zazozon d~<…> vayebel.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#loans", quote: "No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:" }, works: "zazozon d@<…> vayebel.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans.md#loans", quote: "No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:" }, given: "zazozon d<…> vayebel.", notFollows: "zazozon d@<…> vayebel.", answer: "unknown", yesFrom: "zazozon d@<…> vayebel.", fill: [{ group: "name", as: "bare" }], pending: "the solver reads a foreign name (`@`) and a foreign word as the same thing" },
    { cite: { anchor: "spans.md#loans", quote: "No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:" }, untestable: "How well you recall the spelling: no question of the solver asks it." },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, works: "y<…> yol vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, works: "y[…] yol vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, works: "y@<…> yol vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, works: "y@[…] yol vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, works: "yalazun y<…> yol vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, works: "yalazun y[…] yol vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, refused: "y(…) yol vowurol.", by: "ySpanType", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, refused: "y(zalazun …) yol vowurol.", by: "ySpanType", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, refused: "zazozon y<…> vowurol.", by: "turnMidSentence", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." }, refused: "zazozon y[…] vowurol.", by: "turnMidSentence", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#y-spans", quote: "Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command)." },  untestable: "That it can't come after the act word: the parser does refuse one there, but by no rejection id, and a claim of a refusal must name one." },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "y(…) zalazun vowurol.", by: "ySpanType", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "z(…) vowurol.", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "zalazun d(…) varuyol.", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "zalazun varuyol b(…).", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "zazozon v(…).", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "y(zalazun …) zalazun vowurol.", by: "ySpanType", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "z(zalazun …) vowurol.", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "zalazun d(zalazun …) varuyol.", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "zalazun varuyol b(zalazun …).", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#asides-th", quote: "It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`." }, refused: "zazozon v(zalazun …).", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "z[…] vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "z<…> vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zalazun d[…] varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zalazun d<…> varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zalazun varuyol b[…].", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zalazun varuyol b<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon v[…].", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon v<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zodozel g[…] vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zodozel g<…> vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon w[…] gelazem vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon w<…> gelazem vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon vowurol h[…].", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon vowurol h<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "x[…] zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "x<…> zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "y[…] zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "y<…> zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "zazozon vowurol th[…].", by: "spanSlot", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "zazozon vowurol th<…>.", by: "spanSlot", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zodozel g(zalazun …) vowurol.", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon w(zalazun …) gelazem vowurol.", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon vowurol h(zalazun …).", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, works: "zazozon vowurol th(zalazun …).", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "z(zalazun …) vowurol.", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "zalazun d(zalazun …) varuyol.", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "zalazun varuyol b(zalazun …).", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "zazozon v(zalazun …).", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "x(zalazun …) zalazun vowurol.", by: "spanSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside." }, refused: "y(zalazun …) zalazun vowurol.", by: "ySpanType", fill: [{ group: "verb" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, works: "zodozel g(…) vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, works: "zazozon w(…) gelazem vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, works: "zazozon vowurol h(…).", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, works: "zazozon vowurol th(…).", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, refused: "z(…) vowurol.", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, refused: "zalazun d(…) varuyol.", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, refused: "zalazun varuyol b(…).", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, refused: "zazozon v(…).", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, refused: "x(…) zalazun vowurol.", by: "spanSlot", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, refused: "y(…) zalazun vowurol.", by: "ySpanType", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans.md#pos", quote: "An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`." }, untestable: "That it comments on something: the solver takes every aside out of its sentence." },
    { cite: { anchor: "spans.md#pos", quote: "With `@` it is the person or the work with that name, and with no mark it is the foreign word, used as a noun:" }, works: "zagayul gorel bl@<…>.", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "With `@` it is the person or the work with that name, and with no mark it is the foreign word, used as a noun:" }, works: "zagayul gorel bl@[…].", fill: [{ group: "name", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "With `@` it is the person or the work with that name, and with no mark it is the foreign word, used as a noun:" }, works: "zodozel vezuvel hewem bl<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans.md#pos", quote: "With `@` it is the person or the work with that name, and with no mark it is the foreign word, used as a noun:" }, given: "zodozel vezuvel hewem bl<…>.", notFollows: "zodozel vezuvel hewem bl@<…>.", answer: "unknown", yesFrom: "zodozel vezuvel hewem bl@<…>.", fill: [{ group: "name", as: "bare" }], pending: "the solver reads a foreign name (`@`) and a foreign word as the same thing" },
    { cite: { anchor: "spans.md#pos", quote: "With `@` it is the person or the work with that name, and with no mark it is the foreign word, used as a noun:" }, untestable: "That it is the one with that name: the solver does not yet take a name in a span for the same name as a word." },
    { cite: { anchor: "quote-contents.md#quote-acts", quote: "So a quoted question or command keeps its own [act word](/speech-moves#speech-act-statement-question-command) inside the cite, `yel` for a question or `yol` for a command, the same way it keeps a tone mark." }, worksIn: "… vowurol zalazun.", soWorksIn: "zazozon d[… vowurol zalazun] vezuyol.", fill: [{ group: "firmAct" }] },
    { cite: { anchor: "quote-contents.md#quote-acts", quote: "So a quoted question or command keeps its own [act word](/speech-moves#speech-act-statement-question-command) inside the cite, `yel` for a question or `yol` for a command, the same way it keeps a tone mark." }, worksIn: "! … ;zalazun %vayebel &hadurom ?dodozel.", soWorksIn: "zazozon d[! … ;zalazun %vayebel &hadurom ?dodozel] vezuyol.", fill: [{ group: "firmAct" }] },
    { cite: { anchor: "quote-contents.md#quote-acts", quote: "So a quoted question or command keeps its own [act word](/speech-moves#speech-act-statement-question-command) inside the cite, `yel` for a question or `yol` for a command, the same way it keeps a tone mark." }, untestable: "How a tone mark says the words is for whoever reads them aloud: the solver has no reading of one." },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "z<…> vowurol.", soWorksIn: "z[…] vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "z[…] vowurol.", soWorksIn: "z<…> vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun d<…> varuyol.", soWorksIn: "zalazun d[…] varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun d[…] varuyol.", soWorksIn: "zalazun d<…> varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun varuyol b<…>.", soWorksIn: "zalazun varuyol b[…].", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun varuyol b[…].", soWorksIn: "zalazun varuyol b<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon vowurol al bl<…>.", soWorksIn: "zazozon vowurol al bl[…].", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon vowurol al bl[…].", soWorksIn: "zazozon vowurol al bl<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon v<…>.", soWorksIn: "zazozon v[…].", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon v[…].", soWorksIn: "zazozon v<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zodozel g<…> vowurol.", soWorksIn: "zodozel g[…] vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zodozel g[…] vowurol.", soWorksIn: "zodozel g<…> vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon w<…> gelazem vowurol.", soWorksIn: "zazozon w[…] gelazem vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon w[…] gelazem vowurol.", soWorksIn: "zazozon w<…> gelazem vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon vowurol h<…>.", soWorksIn: "zazozon vowurol h[…].", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zazozon vowurol h[…].", soWorksIn: "zazozon vowurol h<…>.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "x<…> zalazun vowurol.", soWorksIn: "x[…] zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "x[…] zalazun vowurol.", soWorksIn: "x<…> zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "y<…> zalazun vowurol.", soWorksIn: "y[…] zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "y[…] zalazun vowurol.", soWorksIn: "y<…> zalazun vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun d~<…> varuyol.", soWorksIn: "zalazun d~[…] varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun d~[…] varuyol.", soWorksIn: "zalazun d~<…> varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun d@<…> varuyol.", soWorksIn: "zalazun d@[…] varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "zalazun d@[…] varuyol.", soWorksIn: "zalazun d@<…> varuyol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "gl<…> zodozel vowurol.", soWorksIn: "gl[…] zodozel vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, worksIn: "gl[…] zodozel vowurol.", soWorksIn: "gl<…> zodozel vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, refused: "zazozon th[…] vowurol.", by: "spanSlot", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#written-only", quote: "`[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules." }, refused: "zazozon th<…> vowurol.", by: "spanSlot", fill: [{ group: "noun", as: "bare" }] },
  ],
  summaries: {
    texts: [
      { anchor: "spans.md#writing", says: "A cite is a closed box: a word outside applies to the quote as a whole, never to the words inside, and nothing inside applies outside.", kind: "pending", why: "the quote box's traits (word-reach.md#boxes): the scope stage's quote cells (`QUOTE_ACTS`, `QUOTE_TOPICS`, boundaries.ts) run it; no row field states what a box lets in" },
      { anchor: "spans.md#loans", says: "Like a cite, a closed box: a word outside applies to the span as a whole, never to the spelling inside.", kind: "pending", why: "the inside of an opaque span is no Ageben (`word.family.foreign`), so nothing can reach it; no row field states what a box lets in" },
      { anchor: "spans.md#asides-th", says: "`th(…)` remarks on the whole claim (what goes with it, why you say it: `zazozon vowurol th(zemem gelazem).` = a big surprise); `h(…)` adds a side detail of the action (how, where, when), as an adverb would.", name: "remarks-on-whole", kind: "pending", why: "what a `th(…)` or `h(…)` aside comments on: the reader attaches both alike, as an `aside` detail of the clause (`zazozon vowurol th(hugowul).` and `zazozon vowurol h(hugowul).` differ only in the letter), and the solver takes every aside out of its sentence (translation row 65), so no row reads it" },
      { anchor: "spans.md#asides-th", says: "`g(…)` adds to a noun the listener already has and does not pick out which one (a plain adjective or another sentence does).", name: "adds-to-noun", kind: "pending", why: "the reader binds the noun as a new member, as with no aside (`zodozel g(gerulol) vowurol.`: `binder slot:newMember`), and the solver takes the aside out of its sentence (translation row 65); no row reads the noun as one the listener already has" },
      { anchor: "spans.md#asides-th", says: "`w(…)` narrows the comment to one word: `zodozel w(zazozon vezuyol) gerulol vowurol.` = only the color is what Azozon says.", name: "narrows-comment-to", kind: "pending", why: "what a `w(…)` aside comments on: the solver takes every aside out of its sentence (translation row 65), so no row reads which word one is about" },
      { anchor: "span-nesting.md#nesting", says: "Each span keeps its own box (word-reach#boxes) when nested; an aside inside a cite is part of the quoted words, the quoted speaker's remark, and nothing from your sentence reaches it (the cite is closed).", kind: "pending", why: "the quote box's traits (word-reach.md#boxes): the scope stage's quote cells (`QUOTE_ACTS`, `QUOTE_TOPICS`, boundaries.ts) run it; no row field states what a box lets in" },
    ],
    order: [
      { anchor: "spans.md#writing", order: ["token.writingSpan", "sentence.npPackage.WritingSpan#whole-span-fills", "sentence.npPackage.WritingSpan#quoted-sentence-keeps", "pending"] },
      { anchor: "spans.md#exact-approximate-proper", order: ["span.mark.~#mark-goes-after", "span.mark.~#no-mark-exact", "span.mark.~#approximate-quote-quoted", "choose span.mark.~", "span.mark.@#proper-work-whose", "span.mark.@#one-word-name", "span.mark.~#work-its-title", "span.mark.@#words-inside-keep"] },
      { anchor: "spans.md#loans", order: ["token.writingSpan#opaque-span-role", "word.family.foreign#inside-is-taken", "pending", "span.mark.~", "word.family.foreign#inside-keeps-source", "choose word.family.foreign#lexicon-has-matching", "token.writingSpan#outside-sentence-no", "choose word.family.foreign#convention-person-or"] },
      { anchor: "spans.md#y-spans", order: ["ySpanType#span-under-calls", "ySpanType#only-opaque-span", "ySpanType#decides-which-as", "word.family.foreign"] },
      { anchor: "spans.md#asides-th", order: ["token.writingSpanSlot#aside-role-letter", "spanSlot.aside#whole-sentence-anywhere", "pending#remarks-on-whole", "spanSlot.aside#unlike-adverb-usually", "spanSlot.aside#never-under-aside", "token.writingSpanSlot#inside-ordinary-ageben", "asideNotAgeben", "token.writingSpanSlot#own-act-word", "pending#adds-to-noun", "pending#narrows-comment-to", "spanSlot.aside#one-word-comment", "choose token.writingSpan"] },
      { anchor: "spans.md#pos", order: ["spanSlot.cite#letter-before-bracket", "spanSlot.aside#cite-or-opaque", "spanSlot.aside#reason-for-sets", "spanSlot.cite#cite-as-verb", "spanSlot.cite#loan-word-opaque", "word.bl (src/grammar/clause/core.ts)"] },
      { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", order: ["closedSpanBracket#closing-bracket-normally", "closedSpanBracket#two-written-marks", "closedSpanBracket#editorial-wording-is", "closedSpanBracket#closes-every-span", "closeMarkOrder", "citeNotAgeben", "closeMarkStray", "sentence.npPackage.WritingSpan"] },
      { anchor: "span-nesting.md#nesting", order: ["closedSpanBracket#spans-nest-when", "spanSlot.cite", "pending", "closedSpanBracket#with-just-inside"] },
    ],
  },
} satisfies GrammarFile;
