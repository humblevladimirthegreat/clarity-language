---
band: beginner
checkpoint:
  path: 16
  status: exists
  setting: a rehearsal
  introduces: >-
    Writing fences `[ ]` `( )` `< >`; **`~`/`@`**; PoS = outer slot; **aside** = `th(…)`; interior fragment or
    same-speech-act clause; when a span is required vs nativized word
  notes: >-
    `<>` loans **allowed** (this stage teaches them). Prefer one-token cites. The mention marker (`glegol`) is
    Intermediate
movedFrom:
  - from: /spans.html#beginner
  - from: /spans.html#exact-paraphrase-proper
    to: exact-approximate-proper
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #spans: 2 grammar row cites (src/grammar/)
- #writing: 4 construction homes, 2 interpreter classes, 1 frame key, 17 grammar row cites (src/grammar/)
- #exact-approximate-proper: 2 construction homes, 1 discourse slot cell, 19 grammar row cites (src/grammar/)
- #loans: 1 construction home, 1 interpreter class, 19 grammar row cites (src/grammar/)
- #y-spans: 2 rejections, 8 grammar row cites (src/grammar/)
- #asides-th: 1 construction home, 1 interpreter class, 7 boundary cells, 11 discourse slot cells, 21 grammar row cites (src/grammar/)
- #pos: 1 rejection, 20 grammar row cites (src/grammar/)
- #beginner-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- spans.md
-->

# Spans

Some parts of a sentence aren't ordinary Ageben words: a quote of what someone said, a word from another language, a comment in parentheses. Ageben sets such a part apart as a **span**: a role letter, then a pair of brackets around the words. The kind of bracket says what is inside, and the role letter says what the whole bracketed chunk does in the sentence (subject, object, verb, adverb, and so on), so the rest of the sentence reads as usual. A span exists only in writing: there’s no spoken word for its opening or closing bracket.

### Cite (`[…]`) {#writing}
<a id="writing-vs-speech"></a>
<!-- Agent summary: cite = role letter + `[…]` around quoted wording (what someone said, a title, a proverb as words). The whole span fills one role: `d[azozon]` = direct object of *said*. A quoted sentence keeps a role letter on each word inside; in the outer sentence the quote has only the letter before the bracket: `zazozon d[zalazun vezuvel] vezuyol.` = Azozon said "Alazun sleeps." A cite is a closed box: a word outside applies to the quote as a whole, never to the words inside, and nothing inside applies outside. Cue: `[…]` like quote marks. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #writing | rows 5ad414295484 | prose 7d558c189538 | confirmed by agent 2026-12-18, prose unchanged
rows: 9 (src/grammar/spans/core.ts)
family quote | seat body | order text | forms unit:writingSpan/nested
  in a short reply: carried
  boundary: outerFrames
family unknown | seat body | order text | forms lexReading:unknown/nested
  in a short reply: carried
  boundary: outerFrames
row sentence.npPackage.WritingSpan | placement | allowed
  template: [clause] span:*
  reads: structure | key wordFamily:writingSpan
  prefer: realizer quoteRoleWord
  also cites: spans.md#writing, quote-contents.md#topic-quotes, spans.md#writing, spans.md#writing, spans-as-words.md#span-noun, spans-as-words.md#span-noun, quote-contents.md#quote-acts, quote-contents.md#quote-acts, quote-contents.md#topic-quotes, span-nesting.md#close-forms-complete-editorial-close-all, spans-as-words.md#span-noun, quote-contents.md#quote-acts, span-nesting.md#close-forms-complete-editorial-close-all
  accept: zazozon d[azozon] vezuyol.
  teach: zazozon d[azozon] vezuyol. ; zazozon d[zalazun vezuvel] vezuyol. ; zalazun d[xodozel zalen gamezem] vezuyol. ; zalazun d[azozon] vezuyol. zahelan dwuder varuyol. ; zazozon d[abezum#] vezuyol. ; zazozon d[yel zalazun vowurol] vezuyol. ; zalazun d[yol vowurol] vezuyol. ; yel zazozon d[zalazun vowurol] vezuyol.
row token.writingSpan | word | allowed
  reads: structure | key wordFamily:writingSpan
  also cites: spans.md#loans, spans.md#writing, spans.md#loans, spans.md#loans
  accept: zazozon d[azozon] vezuyol.
  teach: zazozon d[azozon] vezuyol. ; zazozon d<kimchi> vayebel.
row token.writingSpanSlot | word | allowed
  reads: structure | key wordFamily:writingSpan
  solve: fn dropAsides | takes unit:writingSpan
  also cites: spans.md#asides-th, spans.md#asides-th, spans.md#asides-th, spans.md#asides-th, spans.md#asides-th
  accept: zazozon vezuvel th(odoze).
  teach: zodozel g(gerulol) vowurol. ; zazozon vowurol th(yel zalazun vezuvel).
row word.family.writingSpan | word | allowed
  reads: structure | key wordFamily:writingSpan
  also cites: spans.md#spans
  accept: zazozon d[azozon] vezuyol.
  teach: zazozon d[azozon] vezuyol. ; zazozon d<kimchi> vayebel.
row word.reading.unknown | word | allowed
  accept: zazozon d[azozon] vezuyol.
  teach: zazozon d[azozon] vezuyol.
row span.mark.~ | word | allowed
  reads: structure | key wordFamily:writingSpan
  also cites: spans.md#exact-approximate-proper, spans.md#exact-approximate-proper, spans.md#loans, spans.md#exact-approximate-proper, spans.md#exact-approximate-proper, spans.md#loans, spans.md#exact-approximate-proper, spans.md#exact-approximate-proper, spans.md#exact-approximate-proper, spans.md#exact-approximate-proper
  accept: zalazun d~[zazozon vozuyel] varuyol.
  teach: zalazun d~[zazozon vozuyel] varuyol. ; zahelan d~@[onuren alazun] vozuyel. ; zazozon d~<kimchi> vayebel.
row span.mark.@ | word | allowed
  reads: structure | key wordFamily:writingSpan
  also cites: spans.md#exact-approximate-proper, spans.md#loans, spans.md#exact-approximate-proper, spans.md#exact-approximate-proper, spans.md#exact-approximate-proper, spans.md#loans, spans.md#exact-approximate-proper, spans.md#exact-approximate-proper, proper-names.md#titled-phrases, spans-as-words.md#mention, proper-names.md#titled-phrases, spans-as-words.md#mention
  accept: zahelan d@[onuren alazun] vozuyel.
  teach: zahelan d@[onuren alazun] vozuyel. ; zahelan d~@[onuren alazun] vozuyel. ; zazozon d@<Sam> vayebel. ; zahelan d@[onuren] vozuyel. ; zazozon d@[onuren alazun] vegugum.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [what its brackets hold](clause.md#which-covers-which) · Order: [takes no part](clause.md#which-covers-which) · [Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

To quote wording (what someone said, a title, a proverb as words), write the role letter, then square brackets around the quoted words. That span is a **cite**, and the whole of it fills one role: *said “…”* is built like *said something*, with the quote where the object goes. (cue: `[…]` like quote marks)

The shortest quote is one word. You [greet](word-endings.md#greeting) someone by saying your own name, so Azozon’s hello is the word `azozon`, and a report of it quotes that word:

> `zazozon d[azozon] vezuyol.`
>
> z-Azozon | d-CITE[Azozon] | v-tell
>
> "Azozon said “Azozon.”" (hello)

The whole `d[azozon]` is the direct object (who or what is acted on): it’s what Azozon said. A quote can also be a whole Ageben sentence, and then each word inside starts with its own role letter, as in any sentence:

> `zazozon d[zalazun vezuvel] vezuyol.`
>
> z-Azozon | d-CITE[z-Alazun | v-sleep] | v-tell
>
> "Azozon said “Alazun sleeps.”"

The `z`{data-form=form.roleLetter.subject} and `v`{data-form=form.roleLetter.verb} inside the brackets are roles in the quoted sentence. In the outer sentence the quote has one letter, the `d`{data-form=form.roleLetter.object} before the bracket.

A cite is a closed box. A word in your sentence applies to the quote as a whole, never to the words inside it, and nothing inside the brackets applies to your sentence.

### Exact, approximate, proper {#exact-approximate-proper}
<a id="when-required"></a>
<!-- Agent summary: a mark goes after the role letter, right before the opening bracket. No mark = exact words (`d[zazozon vozuyel]`). `~` = approximate quote: the quoted person's own sentence as near as recalled, a few words perhaps wrong; whole meaning claimed, words only roughly; *I* inside = the person quoted, *you* inside = whoever they spoke to; use it when unsure of every word. Meaning only, in your own words → dependent clause (`darl` what they said, `derl` what they asked), no cite. `@` = proper: a work whose title has several words (song, proverb, book); the span means the work itself, and bare brackets quote the title as words. One-word name → usually an ordinary `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} word (`donuren`); `d@[onuren]` is also correct, only less usual, and needed when a role letter or an ending is part of the title. `~@` = the work, its title only roughly recalled; the two marks go in either order, `~@` the usual one. Words inside keep their usual endings. -->

English shows how closely a quote follows the original with extra words, such as *something like “…”* when you aren’t sure of every word. Ageben uses a mark after the role letter, right before the opening bracket. With no mark, you claim the **exact** words as they were said. The two marks are `~` for wording you recall only roughly and `@` for the title of a work.

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| *(none)* | exact | verbatim wording | bare brackets already quote; extra ink would hedge |
| **`~`** | approximate | roughly the words: a few may be wrong | `~` looks like “about / approximately” |
| **`@`** | proper | the work known by that title | `@` like a social media handle |

`~` makes an **approximate** quote, for when you aren’t sure of every word. Watch for the mark before the bracket:

> `zalazun d[zazozon vozuyel] varuyol.`
>
> z-Alazun | d-CITE[z-Azozon | v-sing] | v-write
>
> "Alazun wrote “Azozon sings.”"

> `zalazun d~[zazozon vozuyel] varuyol.`
>
> z-Alazun | d-CITE.about[z-Azozon | v-sing] | v-write
>
> "Alazun wrote something like “Azozon sings.”"

An approximate quote is still the quoted person’s own sentence, as an exact one is, so *I* inside it is the person quoted, and *you* is whoever they were talking to. You claim its whole meaning, and its words only roughly.

When you give only the meaning, in your own words, don’t quote at all. Use a [dependent clause](dependents.md#dependent-clauses), a whole sentence that fills one role in another: `darl` for what they said, `derl` for what they asked. Here you report what Alazun wrote without quoting it:

> `zalazun varuyol darl zazozon vozuyel.`
>
> z-Alazun | v-write | d-that-clause | z-Azozon | v-sing
>
> "Alazun wrote that Azozon sings."

`@` makes a **proper** span. It names a work whose title has several words, such as a song, a proverb, or a book, and the span then means the work itself. With bare brackets, the same words are a quote of the title. Compare what Ahelan sings:

> `zahelan d@[onuren alazun] vozuyel.`
>
> z-Ahelan | d-NAME.CITE[Onuren | Alazun] | v-sing
>
> "Ahelan sang Onuren Alazun."

> `zahelan d[onuren alazun] vozuyel.`
>
> z-Ahelan | d-CITE[Onuren | Alazun] | v-sing
>
> "Ahelan sang the words “Onuren Alazun.”"

A work or a person with a one-word name usually needs no span: the name is an ordinary `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} word, so *Ahelan sang Onuren* is usually `zahelan donuren vozuyel.` An `@` span is also correct, only less usual: `zahelan d@[onuren] vozuyel.` You need one when a role letter or an ending is part of the title itself. The mark belongs to the brackets, and the words inside keep their usual endings.

`~` and `@` combine in either order, and `~@` is the usual one. The span still names the work, so use the pair when you remember its title only roughly.

> `zahelan d~@[onuren alazun] vozuyel.`
>
> z-Ahelan | d-NAME.CITE.about[Onuren | Alazun] | v-sing
>
> "Ahelan sang that song called something like Onuren Alazun."

### Opaque and loan words {#loans}
<!-- Agent summary: opaque span = role letter + angle brackets around a word from another language, a bit of code, or any spelling that is not Ageben. The inside is taken exactly as spelled, never read as Ageben words; no letter after the closing bracket. Like a cite, a closed box: a word outside applies to the span as a whole, never to the spelling inside. Marks as on a cite: none = exact spelling, `~` = a word recalled only roughly, `@` = a name or title. Inside keeps the source's capital letters; Ageben letters outside are written lowercase, and a capital there reads as the same letter in lowercase. Lexicon has a matching root → the ordinary word (`dogozel`), no span. Outside a sentence: no role letter, only marks + brackets; in a sentence the span takes a role letter. Convention: a person or place you talk about → respell the name in Ageben (lexicon, follows the English sound); keep the span when the original spelling matters; the span stays allowed elsewhere, only less usual. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #loans | rows e1360bf6925f | prose 31cf2ce12ca3 | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/spans/core.ts)
row word.family.foreign | word | allowed
  reads: label | key wordFamily:foreign
  also cites: spans.md#loans, spans.md#loans, spans.md#loans, spans.md#y-spans, spans-as-words.md#written-only, spans.md#y-spans, spans-as-words.md#written-only
  accept: zazozon d<kimchi> vayebel.
  teach: zazozon d<kimchi> vayebel. ; zazozon d@<Sam> vayebel. ; y<Wow>. ; zalazun d<kimchi> varuyol.
-->

To use a word from another language, a bit of code, or any spelling that isn’t Ageben, write the role letter, then angle brackets around it. That span is **opaque**: the inside is taken exactly as spelled and isn’t read as Ageben words. Write no letter after the closing `>`. Like a cite, it is a closed box: a word in your sentence applies to the span as a whole, never to the spelling inside it.

> <code>zazozon d&lt;kimchi&gt; vayebel.</code>
>
> z-Azozon | d-OPAQUE["kimchi"] | v-see
>
> "Azozon saw kimchi." (a foreign word)

The marks are the same as on a cite. No mark gives the exact spelling, `~` goes on a word you recall only roughly, and `@` goes on a name or a title:

> <code>zazozon d@&lt;Sam&gt; vayebel.</code>
>
> z-Azozon | d-NAME.OPAQUE["Sam"] | v-see
>
> "Azozon saw Sam." (a foreign name)

> <code>zazozon d~&lt;kimchi&gt; vayebel.</code>
>
> z-Azozon | d-OPAQUE.about["kimchi"] | v-see
>
> "Azozon saw kimchi." (a foreign word, its spelling recalled only roughly)

Inside <code>&lt;&gt;</code>, keep the source’s capital letters when its writing system has them (<code>d&lt;NaCl&gt;</code>, <code>d@&lt;iPhone&gt;</code>). Write the Ageben letters outside the brackets in [lowercase](phonology.md). A capital there is read as the same letter in lowercase, as it is everywhere: <code>D&lt;kimchi&gt;</code> is <code>d&lt;kimchi&gt;</code>.

When the lexicon already has a matching root, write the ordinary word, not a span: *Azozon saw a cat* is `zazozon dogozel vayebel.`, with no span around an English *cat*.

On its own, outside a sentence, a foreign name or word is written with no role letter: only the marks and the brackets (<code>@&lt;Sam&gt;</code>), like other [citation forms](word-endings.md#citation-forms), which have no first letter either. In a sentence the span fills a role, so it takes a role letter (<code>z@&lt;Sam&gt;</code>).

When you talk about a person or a place, the usual choice is to respell the name: type it into the [lexicon](lexicon.md#respell) for an Ageben spelling that follows the English sound. Keep the span when the original spelling matters, such as a name you are spelling out for someone. The span is still correct anywhere else, only less usual.

### Calls and reactions (`/y/`) {#y-spans}
<!-- Agent summary: a span under `/y/` calls someone by a name of several words or a foreign one, or reacts with a foreign word. Only an opaque span or a cite goes there, and it takes a call's or a reaction's slot in the turn's opening (speech-moves#turn-edge), before the act word. `@` decides which, as the ending does on a native `/y/` word (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} calls, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} reacts): with `@` = a call to that person, `~@` for a name you are not sure of; without `@` = a foreign interjection, exact or, with `~`, the gist. A cite's words are read as Ageben and must be Ageben, unless `#` marks them as cut off or faulty; an opaque span's inside is kept as spelled, unread, so a cite suits an Ageben name or word (`y@[azozon alazun].` calls someone named *Azozon Alazun*), an opaque span a foreign one. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #y-spans | rows 546873e53c43 | prose 03f8393fdae1 | confirmed by agent 2026-12-22, prose changed
rows: 1 (src/grammar/spans/core.ts)
row ySpanType | word | open | rejects ySpanType
  slot: y span (
  note: A mention or an aside under `/y/`: a mention talks about a word and an aside comments on the sentence, so neither calls nor reacts.
  advice: Call or react with an opaque span or a cite (`y<Wow>.`, `y[odoze].`).
  also cites: spans.md#asides-th, spans-as-words.md#mention, spans.md#y-spans, spans.md#y-spans, spans.md#y-spans, spans.md#asides-th, spans-as-words.md#mention
  accept: y<Wow>.
  teach: y<Wow>. ; y@[azozon alazun]. ; y@<Sam>.
  reject: y(odoze).
-->

To call someone by a name of several words, or a foreign one (*Sam!*), or react with a foreign word (*Wow!*), put a span under `/y/`. Only an opaque <code>&lt;…&gt;</code> or a cite `[…]` goes there, and it takes the slot of a call or a reaction in the [opening of a turn](speech-moves.md#turn-edge), before the act word (the word that names a statement, question, or command).

On a native word under `/y/`, the ending says which of the two you mean: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} [calls](speech-moves.md#vocative) a person, and `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} gives a [reaction](speech-moves.md#interjections-reactions). On a span, the `@` mark says which. With it, the span calls the person:

> <code>y@&lt;Sam&gt;.</code>
>
> y-NAME.OPAQUE["Sam"]
>
> "Sam!" (calling Sam)

Without it, the span is a foreign interjection:

> <code>y&lt;Wow&gt;.</code>
>
> y-OPAQUE["Wow"]
>
> "Wow!" (the foreign word itself)

`~` goes on either one. <code>y~@&lt;Sam&gt;</code> calls someone whose name you aren’t sure of, and <code>y~&lt;Wow&gt;</code> gives the gist of a reaction where <code>y&lt;Wow&gt;</code> gives the exact word.

As everywhere on this page, the words in a cite `[…]` are read as Ageben, and the inside of an opaque span is kept as spelled, unread. A cite's words must be Ageben, unless `#` just inside its closing bracket marks them as cut off or faulty. So a cite suits a name or word that is Ageben, and an opaque span one that is foreign. Here the cite holds a two-word Ageben name:

> `y@[azozon alazun].`
>
> y-NAME.CITE[Azozon | Alazun]
>
> "Azozon Alazun!" (calling someone whose name is the phrase *Azozon Alazun*)

When a clause follows, the span still comes first, before the question word `yel`:

> <code>y@&lt;Sam&gt; yel zazozon vowurol.</code>
>
> y-NAME.OPAQUE["Sam"] | y-question | z-Azozon | v-walk
>
> "Sam, does Azozon walk?"

### Asides (`th(…)`) {#asides-th}
<a id="asides"></a>
<!-- Agent summary: aside = role letter + `(…)`, a side comment; the letter says what it comments on, and the aside sits where a word with that letter sits. `th(…)` = the whole sentence, anywhere a stance word may sit; `g(…)` = the noun before it; `w(…)` = the next `/ɡ/`, `/h/` or `/th/` word; `h(…)` = the action, anywhere an adverb may sit. `th(…)` remarks on the whole claim (what goes with it, why you say it: `zazozon vowurol th(zemem gelazem).` = a big surprise); `h(…)` adds a side detail of the action (how, where, when), as an adverb would. Unlike an adverb, `h(…)` usually goes after the verb: an aside may hold a whole clause (`h(zalazun vezuvel)`), and before the verb it would push the verb away from its subject. Never under `/y/` (an aside does not call or react) or `/z/`, `/d/`, `/b/`, `/v/` (it fills no role of the verb). Inside = ordinary Ageben, a fragment or a clause, a box of its own: only a pointer reaches in, pointing back to the outer sentence or the sentences before it, plus `zawan` inside = the same *you* as the sentence around it (same listener); nothing else crosses in either direction, and dropping the aside leaves the sentence's meaning the same. Own act word, a statement when none; a question inside is wondered aloud and a reply answers the outer sentence. `g(…)` adds to a noun the listener already has and does not pick out which one (a plain adjective or another sentence does). `w(…)` narrows the comment to one word: `zodozel w(zazozon vezuyol) gerulol vowurol.` = only the color is what Azozon says. One-word comment with nothing to package → a plain word (`zazozon vowurol hugowul.`); one word may still go in an aside: `h(hugowul)` = a droppable side comment; plain `hugowul` = part of the claim. *Because* → hinge word + `blarl`; a second name for the same person → identity. -->

To add a side comment in parentheses, write a role letter, then **`(`** … **`)`**. That span is an **aside**. The role letter says what the comment is about, and the aside sits where a word with that letter sits. (cue: round parentheses, as in English)

| Ageben | Comments on | Sits |
|--------|-------------|------|
| `th(…)` | the whole sentence | anywhere a [stance](clause.md#stance-th) word may sit |
| `g(…)` | the noun before it | right after that noun, like an [adjective](clause.md#adjectives-ɡ) |
| `w(…)` | the next `/ɡ/`, `/h/`, or `/th/` word | right before that word, like [*very*](clause.md#adjective-detail-w) |
| `h(…)` | the action | anywhere an [adverb](clause.md#adverbs-h) may sit |

Start with `th(…)`, the comment on the whole sentence. What goes inside is ordinary Ageben, either a fragment or a clause:

> `zazozon vowurol th(zemem gelazem).`
>
> z-Azozon | v-walk | th-ASIDE[z-amazement | g-big]
>
> "Azozon walks (a big surprise)."

> `zazozon vowurol th(zalazun vezuvel).`
>
> z-Azozon | v-walk | th-ASIDE[z-Alazun | v-sleep]
>
> "Azozon walks (Alazun is asleep)."

An aside is a box of its own, a remark apart from the sentence. Only a pronoun or other pointer reaches in: it may point back to the outer sentence or to the sentences before it. Nothing else from outside applies inside the parentheses, and nothing inside applies to the words outside. That’s why you can drop the aside and the sentence means the same. One more thing carries in, because the aside is still said to the same listener: `zawan` (*you*) in it is the same person as in the sentence around it.

The act word is part of this. An aside takes its own act word, which may differ from the outer sentence’s, and with none it’s a statement. A question in an aside is one you wonder aloud: nobody answers it, and a reply answers the outer sentence. Watch where the question word `yel` stands:

> `zazozon vowurol th(yel zalazun vezuvel).`
>
> z-Azozon | v-walk | th-ASIDE[y-question | z-Alazun | v-sleep]
>
> "Azozon walks (is Alazun asleep?)."

> `yel zazozon vowurol th(zalazun vezuvel).`
>
> y-question | z-Azozon | v-walk | th-ASIDE[z-Alazun | v-sleep]
>
> "Does Azozon walk (Alazun is asleep)?"

An aside comments. It doesn’t call anyone or react, so it never goes under `/y/`, and it fills no role of the verb, so it never goes under `/z/`, `/d/`, `/b/`, or `/v/`. With `g(…)`, `w(…)`, or `h(…)`, the comment is about one part of the sentence.

A `g(…)` aside adds something about the noun before it, a noun the listener already has. A plain adjective can do more: it can pick out which one you mean. Compare the red dog both ways:

> `zodozel gerulol vowurol.`
>
> [z-dog | g-red] | v-walk
>
> "A red dog walks."

> `zodozel g(gerulol) vowurol.`
>
> [z-dog | g-ASIDE[g-red]] | v-walk
>
> "The dog (it is red) walks."

A noun aside can hold a clause too. Here `zazozor` inside it points back to Azozon, as a pointer in an aside may:

> `zazozon g(zazozor vowurol) vozuyel.`
>
> [z-Azozon | g-ASIDE[z-←Azozon | v-walk]] | v-sing
>
> "Azozon, who walks, sings."

A `w(…)` aside narrows the comment to the one word after it. Put *so Azozon says* in a `th(…)` aside, and it’s about the whole sentence. Put it in a `w(…)` aside before `gerulol`, and only the color is what Azozon says:

> `zodozel gerulol vowurol th(zazozon vezuyol).`
>
> [z-dog | g-red] | v-walk | th-ASIDE[z-Azozon | v-tell]
>
> "A red dog walks (so Azozon says)."

> `zodozel w(zazozon vezuyol) gerulol vowurol.`
>
> [z-dog | [w-ASIDE[z-Azozon | v-tell] | g-red]] | v-walk
>
> "A (so Azozon says) red dog walks."

An `h(…)` aside adds a side detail of the action (how, where, when), as an adverb would, where `th(…)` adds a remark about the whole claim (what goes with it, why you say it). Here it says where the walking happens:

> `zazozon vowurol h(al blabahal).`
>
> z-Azozon | v-walk | h-ASIDE[in | bl-bank]
>
> "Azozon walks (in a bank)."

An `h(…)` aside may sit anywhere an adverb may, but unlike an adverb it usually goes after the verb: an aside may hold a whole clause, such as `h(zalazun vezuvel)`, and before the verb it would push the verb away from its subject.

A one-word comment needs no aside. Write a plain word with that role letter: `zazozon vowurol hugowul.` You may still put one word in an aside. `zazozon vowurol h(hugowul).` (*Azozon walks (quietly)*) gives *quietly* as a side comment that you could drop, where the plain `hugowul` is part of what you claim.

**For *because*, use:** a [hinge word and `blarl`](dependents.md#hinges), the pair that attaches a sentence as the reason.

**Compare with:** a second name for the same person uses [identity](predication.md#identity) (`gorel` with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word), which says two labels are one individual. To pick out *which* noun (*the guard who sits*), use a plain adjective or [another sentence](pronouns.md#resume-r), not a noun aside.

### A span's role in the sentence {#pos}
<!-- Agent summary: the letter before the bracket = the role of the whole span in the outer sentence; a span fills any role a word can, not only the object: `z@` + name = that person acts, `b@` + name = that person is told. Table = the eight role letters. A cite or an opaque span goes under every letter except `/th/`; an aside goes under `/ɡ/`, `/w/`, `/h/`, `/th/`; so `/th/` takes only an aside. Reason for the sets: a cite or opaque span fills a slot, as a word does, so it takes that slot's letter; an aside fills no slot, it comments, so it takes only the describing letters. Cite as the verb = the action is saying those words: `yul zalazun v[vezohul].` = don't say "stop", Alazun. Loan word = an opaque span in a verb, adjective, adverb or degree-word slot: the role letter says how the foreign word is used, the inside keeps its own spelling, and it sits where a native word with that letter sits. `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} + span = an extra noun that completes the host right before it, as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word does; the span reads as under any other letter: `bl@` + name after `gorel` = is the one with that name, `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} + a foreign word after `hewem` = like that thing (the foreign word as a noun). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #pos | rows 7aed1b4a5010 | prose f7f38e999e42 | confirmed by agent 2026-12-22, prose unchanged
rows: 5 (src/grammar/spans/core.ts)
row spanSlot.aside | word | allowed | rejects spanSlot
  slot: th|g|w|h
  prefer: slot detailsAfter | realizer asideDetail
  also cites: spans.md#pos, spans.md#asides-th, spans.md#pos, spans.md#asides-th, spans.md#asides-th, spans.md#asides-th, spans.md#pos, spans.md#pos, spans.md#asides-th, spans.md#asides-th
  accept: zazozon vowurol th(zemem gelazem).
  teach: zazozon vowurol th(zemem gelazem). ; zodozel g(gerulol) vowurol. ; zazozon vowurol h(hugowul). ; zodozel vezuvel th(zazozon vezuyol).
  reject: zazozon d(zalazun vezuvel) vayebel.
row spanSlot.cite | word | allowed | rejects spanSlot
  slot: z|d|b|v|g|h|w|x
  prefer: slot detailsBefore | realizer quoteVerbWord
  also cites: spans.md#pos, spans.md#pos, spans.md#pos, span-nesting.md#nesting, spans.md#pos, spans.md#pos, spans.md#pos, spans.md#pos, spans.md#pos, spans-as-words.md#written-only, quote-contents.md#topic-quotes, span-nesting.md#nesting, spans-as-words.md#written-only, quote-contents.md#topic-quotes
  accept: zazozon d[azozon] vezuyol.
  teach: yul zalazun v[vezohul]. ; zodozel g<rouge> vowurol. ; zazozon h<allegro> vowurol. ; zazozon d[ zalazun d<README> varuyol ] vezuyol. ; zalazun dazozon v<google>. ; zalazun d[odoze] varuyol. ; x@[onuren alazun] dalen vozuyel. ; x@<Sam> zalen vowurol.
  reject: zazozon vezuvel th[odoze].
row reserved.spanSlot | word | open | rejects spanSlot
  slot: z|d|b|v span ( ; th span [|<
  note: An aside under `/z/` `/d/` `/b/` `/v/` (`d(…)`), or a cite, opaque or mention under `/th/` (`th[…]`): an aside comments and fills no slot of the verb, and no job has asked for a quoted or foreign stance word.
  advice: Put an aside under `/th/`, `/ɡ/`, `/w/` or `/h/`, and a quoted or foreign phrase in a role slot, an aside or a `/y/` interjection.
  reject: zazozon d(zalazun vezuvel) vayebel.
row reserved.spanSlotTopicAside | word | open | rejects spanSlot
  slot: x span (
  note: An aside under `/x/` (`x(…)`): an aside comments and sets no topic.
  advice: Set a topic with a cite or opaque span (`x[odoze]`), not an aside.
  accept: x[odoze] zalen gamezem.
  reject: x(odoze) zazozon vezuvel.
row reserved.spanResume | word | open
  shape: [word] PoS:z|d|b|v|g|w|h|th|x|y span:[=]|(=)
  note: A span resume (`d[=]`): the shape is not guessable, and a span is an ordinary noun for role pointers (`dwuder`).
  advice: Resume a span with a role pointer, as any noun (`dwuder`).
  reject: zazozon d[=] vayebel.
-->

A span can fill any role a word can, not only the object. The letter before the bracket is the role of the whole span in the outer sentence, so ask what that chunk does there: the object of *said*, the subject of *is small*, and so on. Give a foreign name the `z`{data-form=form.roleLetter.subject} and that person does the talking, or give it the `b`{data-form=form.roleLetter.extraNoun} and that person is the one talked to:

> <code>z@&lt;Sam&gt; vezuyol bazozon.</code>
>
> z-NAME.OPAQUE["Sam"] | v-tell | b-Azozon
>
> "Sam talks to Azozon." (a foreign name)

> <code>zazozon vezuyol b@&lt;Sam&gt;.</code>
>
> z-Azozon | v-tell | b-NAME.OPAQUE["Sam"]
>
> "Azozon talks to Sam." (a foreign name)

The table goes through the eight [role letters](clause.md#role-letters) you know from single words (three for nouns, one for the verb, four for describing words) and shows a span under each.

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `/d/` | object | *said / wrote / saw “…”* (`d[azozon]`, <code>d&lt;kimchi&gt;</code>) | `d`{data-form=form.roleLetter.object} ≈ done to |
| `/z/` | subject | a foreign name as the subject (<code>z@&lt;Sam&gt;</code>) | `z`{data-form=form.roleLetter.subject} ≈ star (who it is about) |
| `/b/` | extra party | a foreign name as the recipient (<code>b@&lt;Sam&gt;</code>) | `b`{data-form=form.roleLetter.extraNoun} ≈ bolted on (the extra piece) |
| `/v/` | verb | echo the act as wording (`v[vezohul]`); a loan verb (<code>v&lt;google&gt;</code>) | `v`{data-form=form.roleLetter.verb} as in English *verb* |
| `/ɡ/` | adjective | a loan adjective (<code>g&lt;rouge&gt;</code>); an aside on the noun (`g(…)`) | `g`{data-form=form.roleLetter.adjective} ≈ grade (a rating of the noun) |
| `/w/` | extra detail | a loan degree word (<code>w&lt;molto&gt;</code>); an aside on the next word (`w(…)`) | `w`{data-form=form.roleLetter.nextDescriber} ≈ with (stuck to that host) |
| `/h/` | adverb | a loan adverb (<code>h&lt;allegro&gt;</code>); an aside on the action (`h(…)`) | `h`{data-form=form.roleLetter.adverb} starts *how* / *when* / *where* |
| `/th/` | stance | an aside on the sentence (`th(…)`) | `th`{data-form=form.roleLetter.stance} ≈ *think* (your side comment) |

You can learn the table by bracket kind. A cite or an opaque span goes under every letter except `/th/`. An aside goes under the four describing letters, `/ɡ/`, `/w/`, `/h/`, and `/th/`. So `/th/` is the one letter that takes only an aside.

The two sets follow from what each span does. A cite or an opaque span fills a slot, the way a word does, so it takes the letter of the slot it fills. An aside fills no slot: it comments on something, so it takes only the letters of words that describe, `/ɡ/`, `/w/`, `/h/`, and `/th/`.

> `zodozel vezuvel th(zazozon vezuyol).`
>
> z-dog | v-sleep | th-ASIDE[z-Azozon | v-tell]
>
> "The dog sleeps (so Azozon says)."

A cite can be the verb too, when the action is saying certain words. This prohibition tells Alazun not to say the word *stop*:

> `yul zalazun v[vezohul].`
>
> y-prohibition | z-Alazun | v-CITE[v-stop]
>
> "Don’t say “stop,” Alazun."

To use a foreign verb, adjective, adverb, or degree word (*googled*, *rouge*, *allegro*, *molto*), put an opaque span in that slot. That is a **loan word**: the role letter says how the foreign word is used, and the inside keeps its own spelling.

> <code>zalazun dazozon v&lt;google&gt;.</code>
>
> z-Alazun | d-Azozon | v-OPAQUE["google"]
>
> "Alazun googled Azozon." (a borrowed word)

> <code>zodozel g&lt;rouge&gt; vowurol.</code>
>
> [z-dog | g-OPAQUE["rouge"]] | v-walk
>
> "A rouge dog walks." (a borrowed word)

A loan word sits where a native word with its letter sits. So <code>w&lt;molto&gt;</code> goes right before the word it applies to, as `welazem` *very* does, and a loan adverb goes anywhere in the sentence:

> <code>zazozon h&lt;allegro&gt; vowurol.</code>
>
> z-Azozon | h-OPAQUE["allegro"] | v-walk
>
> "Azozon walks allegro." (a borrowed word)

A span can also be the [extra noun](clause.md#extra-nouns) that completes the word before it. Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before the bracket, as you write `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} on a word, and put the span right after its host. The span reads as it does under any other letter. With `@` it is the person or the work with that name, and with no mark it is the foreign word, used as a noun:

> <code>zagayul gorel bl@&lt;Sam&gt;.</code>
>
> z-guard | [g-IDENTITY | bl-NAME.OPAQUE["Sam"]]
>
> "The guard is Sam." (a foreign name)

> <code>zodozel vezuvel hewem bl&lt;koala&gt;.</code>
>
> z-dog | v-sleep | [h-like | bl-OPAQUE["koala"]]
>
> "The dog sleeps like a koala." (a foreign word)

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a rehearsal

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *dance* | `vudurol` | 🕺 |
| *stop* | `vezohul` | 🛑 |
| *quiet* | `ugowul` | 🔈 |
| *walk* | `vowurol` | 🚶 |
| *Egoren* | `egoren` | 🎸 from *guitar*: a dance's name |
| *Sam* | <code>@&lt;Sam&gt;</code> | a foreign name |
| *google* | <code>v&lt;google&gt;</code> | a loan verb |
| *Bravo* | <code>&lt;Bravo&gt;</code> | a foreign word |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *tell* | `vezuyol` |
| *write* | `varuyol` |
| *see* | `vayebel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon said “Azozon.”* (hello)

::: details Show answer
`zazozon d[azozon] vezuyol.`

z-Azozon | d-CITE[Azozon] | v-tell
:::

**2.** *Alazun wrote something like “Ahelan dances.”*

::: details Show answer
`zalazun d~[zahelan vudurol] varuyol.`

z-Alazun | d-CITE.about[z-Ahelan | v-dance] | v-write
:::

**3.** *Alazun talks to Sam.* (a foreign name)

::: details Show answer
<code>zalazun vezuyol b@&lt;Sam&gt;.</code>

z-Alazun | v-tell | b-NAME.OPAQUE["Sam"]
:::

**4.** *Don’t say “stop,” Azozon.*

::: details Show answer
`yul zazozon v[vezohul].`

y-prohibition | z-Azozon | v-CITE[v-stop]
:::

**5.** *Sam, does Azozon dance?*

::: details Show answer
<code>y@&lt;Sam&gt; yel zazozon vudurol.</code>

y-NAME.OPAQUE["Sam"] | y-question | z-Azozon | v-dance
:::

**6.** *Alazun walks quietly (Azozon is dancing).*

::: details Show answer
`zalazun vowurol hugowul th(zazozon vudurol).`

z-Alazun | v-walk | h-quiet | th-ASIDE[z-Azozon | v-dance]
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zalazun d@[egoren alazun] vayebel.`

::: details Show answer
z-Alazun | d-NAME.CITE[Egoren | Alazun] | v-see

*Alazun saw Egoren Alazun.* (the work)
:::

**2.** <code>zalazun degoren v&lt;google&gt;.</code>

::: details Show answer
z-Alazun | v-OPAQUE["google"] | d-Egoren

*Alazun googled Egoren.* (a borrowed word)
:::

**3.** `zahelan g(zahelar vudurol) vowurol.`

::: details Show answer
[z-Ahelan | g-ASIDE[z-←Ahelan | v-dance]] | v-walk

*Ahelan, who dances, walks.*
:::

**4.** <code>y&lt;Bravo&gt;.</code>

::: details Show answer
y-OPAQUE["Bravo"]

*Bravo!* (a foreign word)
:::

**5.** `zahelan d~@[egoren alazun] vudurol.`

::: details Show answer
z-Ahelan | d-NAME.CITE.about[Egoren | Alazun] | v-dance

*Ahelan danced the piece called something like Egoren Alazun.*
:::

**6.** `zahelan d[vezohul] vezuyol.`

::: details Show answer
z-Ahelan | d-CITE[v-stop] | v-tell

*Ahelan said “stop.”*
:::

#### Pick one {#beginner-pick-one}

**1.** *Ahelan danced Egoren Alazun.* (the dance) `zahelan d@[egoren alazun] vudurol.` or `zahelan d[egoren alazun] vudurol.`

::: details Show answer
`zahelan d@[egoren alazun] vudurol.`

z-Ahelan | d-NAME.CITE[Egoren | Alazun] | v-dance

**`@`** makes the span the work itself; bare brackets quote the words.
:::

**2.** *Azozon said “Alazun stops.”* `zazozon d[zalazun vezohul] vezuyol.` or `zazozon vezuyol th(zalazun vezohul).`

::: details Show answer
`zazozon d[zalazun vezohul] vezuyol.`

z-Azozon | d-CITE[z-Alazun | v-stop] | v-tell

What was said is the object, so it is a cite in `/d/`; an aside only comments on the sentence.
:::

#### Fix it {#beginner-fix-it}

**1.** *Alazun danced Egoren.* (a work with a one-word name) <!-- lint: error -->`zalazun d@[egoren] vudurol.`

::: details Show answer
`zalazun degoren vudurol.`

z-Alazun | d-Egoren | v-dance

A one-word name is an ordinary **-n** word; **`@[…]`** is for titles of several words.
:::
## See also

- Scope islands: [Scope islands](/scope-islands#scope-islands)
- Identity vs parenthetical comment: [Identity](predication.md#identity)
- Multipart names: [Multipart names](/proper-names#multipart-names)
- Titled phrases (hook / join / span): [Titled phrases (hook, join, span)](/proper-names#titled-phrases)
- Prefix-less citation outside a clause: [Writing a citation](word-endings.md#citation-forms)
