---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Written at the user's request of 2026-12-24. User decision, 2026-12-24: a sentence of a grammar page that states a rule gets a **claim**, typed data that the build runs as a test, and this story tries it on the sentences that say one thing works like another.

**Design authority:** [grammar tables](../../meta/grammar-tables.md), which gains a section on claims as **Design** below says. No form gains or loses a reading: a false claim whose fix is more than wording stays `pending` ([settling a difference](../../meta/grammar-tables.md#settling)).

Effort is `xhigh` because a claim narrower than its sentence passes every check unseen.

## Problem

The build parses every example on a page, but not what the sentence around it says. A row's witness proves one example, and a section stamp proves that someone looked again after a row changed. Two sentences passed both and are false, each shown with an example that works:

- [Topic](../../grammar/intermediate/topic.md#topic) says *A topic word takes the same adjectives and hooks as any noun* and shows a hook. `node scripts/parse.mjs --rejections "xodozel gadamul zalen vezuvel."` → `predicateBeforeNoun`; `"xodozel ul blarl zalen vezuvel."` → `shortReplyNoSentence`, where `zodozel ul blarl vezuvel.` parses.
- [Sentence linkers](../../grammar/intermediate/sentence-linkers.md#continue-x-overview) says that `xel`, `xem`, `xer` and `xen` can't start a sentence and to *Join the clauses in one sentence instead*, and shows `xen`. `node scripts/parse.mjs --rejections "zazozon vowurol xer zalazun vezuyol."` → `clauseJoinSeries`. The message and the advice of `choiceJoinOpens` (`src/grammar/dependents/linkers.ts`) say the same.

A quote is weaker than it looks, too. The cite check looks for the quote's words anywhere in the section, so a quote may stop inside a sentence, and an exception added after it goes unseen. Of the 2,035 different quotes that rows take from stage pages, 345 are part of a sentence.

## Goals

- A sentence that says more than the grammar does fails the build.
- A new word or a new member of a set is tested against every claim about its group, with no edit to the claim.
- The user can judge from the trial whether every rule sentence should have a claim.

## Design

### A claim

A grammar file gains `claims`, beside `prose`. It holds literals only, as the rest of the file does, so the respelling tools carry it. The kinds:

```ts
/** A sentence with one gap. */
type Frame = `${string}…${string}`;
/** What goes in the gap: one word, or two or more in a row. */
type Fill = WordSlot | readonly [WordSlot, WordSlot, ...WordSlot[]];

type Claim = { cite: Cite } & (
  | { works: Frame; fill: Fill[] }
  | { refused: Frame; by: RejectionId; fill: Fill[] }
  | { worksIn: Frame; soWorksIn: Frame; fill: Fill[] }
  | { given: Frame; follows: string; fill: Fill[] }
  | { untestable: string }
);
```

| Kind | Holds when |
|---|---|
| `works` | the parser accepts the frame with every fill |
| `refused` | the parser refuses the frame with every fill, each time with the rejection `by` names |
| `worksIn`, `soWorksIn` | every fill the first frame accepts, the second accepts |
| `given`, `follows` | the solver says `follows` follows from the frame with every fill |
| `untestable` | never run: the reason says why no parser or solver can check the sentence |

- **`WordSlot` is the rows' `Slot`** (`src/grammar/types.ts`), matched by `slotMatches` (`src/parse/slot-match.ts`), so *every adjective* means what it means to the parser. It is typed more tightly: with a `set`, `roots` takes only that set's jobs (`SetJobs`, `src/grammar/jobs.generated.ts`), so a misspelled member fails `tsc`.
- **No functions.** A function would hide the words a claim tries, and the respelling tools could not reach them.
- **The words tried** are every member of the closed sets, and for open roots the words the pages' examples use. `worksIn` drops a fill its first frame refuses, since the sentence says nothing about it.
- **One sentence may have several claims**, and one claim may quote several sentences that follow each other.

The two sentences above, as claims:

```ts
{ cite: { anchor: "topic.md#topic", quote: "A topic word takes the same adjectives and hooks as any noun (…)." },
  worksIn: "zodozel … vezuvel.", soWorksIn: "xodozel … zalen vezuvel.",
  fill: [{ roles: ["adjective"] }, [{ kind: "hook" }, { roles: ["extraNoun"], bl: true }]] },
{ cite: { anchor: "sentence-linkers.md#continue-x-overview", quote: "The `e` joins `xel`, `xem`, `xer` and `xen` can't start a sentence." },
  refused: "zazozon vowurol. … zalazun vezuyol.", by: "choiceJoinOpens",
  fill: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne"], roles: ["joiner"] }] },
```

A prototype of 2026-12-24 with this type gave 373 of 389 adjectives and 8 of 123 hook phrases (all with `blarl`) as breaking the first, and none of the four joins as breaking the second. `xer` alone breaks the same fill in `works: "zazozon vowurol … zalazun vezuyol."`.

### What keeps a claim honest

- **Whole sentences.** A claim's quote is one or more whole sentences of its section, as `splitSentences` (`src/lint/grammar-absolutes.ts`) cuts them. A quote that stops inside a sentence fails, so an exception added to the sentence breaks the claim.
- **No empty pass.** A fill that finds no word to try fails, and so does a `worksIn` whose first frame accepts none.
- **Every form the sentence names** is among the words tried or in a frame.
- **A group for a group.** A sentence with *any*, *every*, *all* or *the same … as* needs a fill that picks out a group, not one root.

### The sentences of the trial

The sentences of the stage pages that hold a form and one of these phrases: *takes the same*, *works the same*, *the same way*, *just like*, *like any*, *as any*, *any other*, or *same* before *adjectives*, *endings*, *rules* or *words*. There were 159 on 74 pages on 2026-12-24. The sentences about `e` joins above come with them.

### A false claim

- **Its fix is wording:** the page says something wider than the grammar, and the rules of [settling a difference](../../meta/grammar-tables.md#settling) leave the grammar as it is. The sentence changes, with a row's message or advice that says the same.
- **Its fix would change what the parser accepts or how a form reads:** the claim stays, marked `pending` with its reason, and the report names which side looks wrong and why. The topic word with an adjective is one of these: *now, about the tired dog* is a natural thing to say, so the parser may be the side to change, and that is the user's to decide.

### Not in this story

- A claim for every rule sentence, or a rule that a new sentence needs one. The report says whether to go on.
- A model that writes a claim from the sentence alone, to compare with the stored one. It is a paid run, so it is the user's to start.

## Definition of Done

- A grammar file can hold `claims` of the five kinds, typed as **A claim** says, and `npm run grammar-rows -- --lint` accepts them as literals. A type test shows that a loose string for a fill, a misspelled role, a frame with no gap, a job its set lacks and an unknown rejection id each fail `tsc`.
- The build runs every claim of the first three kinds, and `npm test` or the build runs every claim the solver answers. A claim that fails prints its sentence, how many words were tried, and the first few that break it.
- A test shows that a claim fails when its quote stops inside a sentence, and when an exception is added to the sentence it quotes.
- A test shows that a claim fails when its fill finds no word to try.
- A test shows that a claim fails when its sentence names a form that none of its words or frames holds, and when a sentence about a whole group has a fill of one root.
- A test shows that a closed-form respelling (`retie-docs -- --forms`) respells a claim's frames.
- `npm run grammar-rows -- --claims [PAGE|BAND…]` lists the trial's sentences with the claims of each, and those with none.
- Every sentence that list names has a claim, or an `untestable` reason that says what about it no tool can check.
- Every claim that is false is fixed in the wording or marked `pending`, as **A false claim** says, and a `pending` claim that comes true fails until its mark is taken off.
- [Topic](../../grammar/intermediate/topic.md#topic) and [Sentence linkers](../../grammar/intermediate/sentence-linkers.md#continue-x-overview) say nothing that the two claims above show to be false, except where a `pending` claim holds the sentence for the user. The message and the advice of `choiceJoinOpens` give no advice that the parser refuses for a word they name.
- `docs/meta/grammar-tables.md` has a section on claims: the kinds, what keeps one honest, `pending`, and when a sentence is `untestable`. `docs/meta/grammar-docs.md` says to claim in prose only what the examples or a claim show.
- The idea `docs/backlog/ideas/prose-claims-everywhere.md` holds the trial's result: how many sentences got each kind, each false claim with its fix or the side that looks wrong, the time the claims add to the build, and a recommendation on claims for every rule sentence and on whole-sentence quotes for rows.
- `npm run engine-diff -- --diff` shows no text whose reading changed.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
