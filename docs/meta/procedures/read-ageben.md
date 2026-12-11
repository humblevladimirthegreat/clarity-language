# Reading and searching Ageben

Editors only. How to parse an Ageben sentence, work out what it means, search the docs for a construction, and find a form from an English cue. Wrapped by the `read-ageben` skill.

| Task | Load it with `npm run -s procedure -- read-ageben <task>` when you |
|------|------|
| `parse` | parse Ageben sentences, check a draft against the reading order, or see what the interpreter reads |
| `translate` | work out what an Ageben sentence means in English |
| `search-examples` | count or list the doc examples of a construction, or write the query a rewrite will use |
| `rewrite-examples` | rewrite doc examples with `find.mjs`, as after a grammar change |
| `find-form` | look for the Ageben form of an English phrase, as before logging a grammar gap |
| `grammar-check` | changed the sentence grammar's rules or `markContext` |

## Parsing {#parsing}
<!-- when: task=parse; runs=reading -->

Run **`node scripts/parse.mjs '<sentence>'`** directly (not `npm run parse` or `tsx src/parse/cli.ts`). It rebuilds automatically when `src/` changes (`--help` never does), and each call is slow to start, so put every sentence in one call: several quoted inputs, or `-` for one input per line on stdin. `--help` lists its flags: `--check-lexicon` to fail on unknown words, `--at PAGE[#ID]` to check a draft for that section against the reading order, `--json` to debug the parser. Unknown flags are rejected so they are not parsed as Ageben.

**Batch per task, not per question.** In design work, gap analysis, or an answer that cites Ageben, collect every form the task will rely on before running anything: the examples you will quote, each candidate reading or rewrite, the counterexamples, and each form in a write-up (a chat answer, an idea, a proposal), none of which the build checks. Then probe them all in one `parse.mjs` call, and the same set in one `reading.mjs` call when the readings matter. Probe again only what surprised you. Each call is slow to start, and each separate probe costs a turn that carries the whole context again. A form you could have listed at the start belongs in the first batch.

Run **`npm run -s reading -- '<sentence>'`** (or `node scripts/reading.mjs`) when you need to see what the interpreter reads rather than what a sentence means: each clause's frames, scope order, claim, links, and anything it could not place. Use it for interpreter and host work and for checking a frame or a table row; use `parse.mjs --llm-prompt` ([translating to English](#translating)) to work out what a sentence means.

## Translating to English {#translating}
<!-- when: task=translate -->

Run **`node scripts/parse.mjs --llm-prompt '<sentence>'`** and follow the prompt it prints. It is self-contained: how to read the morph gloss, the tags and constructions that sentence uses, and the closest doc examples with their English. Use it instead of reading grammar pages to work out what a sentence means.

It is built from the docs, so where it and a grammar page disagree, the page wins: fix the prompt's source (core in [`src/parse/llm-prompt.ts`](../../../src/parse/llm-prompt.ts), `reader` notes on the rows under [`src/grammar/`](../../../src/grammar/)). `npm run llm-eval` scores it on doc pairs; it calls models and costs money, so run it only when asked.

## Searching examples by construction {#find}
<!-- when: task=search-examples -->

Grep is fine for a fixed spelling. For grammar questions use **`node scripts/find.mjs`**; its `--help` lists every key, every flag, and how a construction ID is built. A listing's sample of hits is usually enough: use `--count` for only the count, and `--all` or `--json` only when you need every hit.

**Many queries.** Each run parses every doc example, so for more than a few queries write them into one file and run `node scripts/find.mjs --batch FILE`, never a shell loop over `find.mjs`: the docs are parsed once and every query matched against them.

**Order and clause.** Several query flags match anywhere in the example, so two `--construction` flags can match across clauses; use `--seq … --same-clause` when they must share one.

**Frames.** `frame=`, `reach=` and the scope flags read the [reader's](../interpreter.md) readings, not the parse. A tone mark's frame sits on no word; find tone marks by construction (`--construction 'tone.*'`).

**Measuring a scope decision.** Run `--diff HEAD` after a scope change, before committing, to see what the change flipped, and use the count as the decision's cost; once the docs are rewritten, the same run checks that the rewrites landed.

### Rewriting matched examples {#find-rewriting}
<!-- when: task=rewrite-examples -->

**Rewriting.** `find.mjs`'s `--map` and the edit flags rewrite matched words; with no `--write` a run is a dry run that lists each change. `--write` patches the Ageben spans and regenerates their morph glosses. `--from REV` plans the edits on the parse at `REV`, so a query can name forms the working tree no longer parses. Term numbers in `--order`, `--insert-before`, `--insert-after` and `--delete` skip `...`, and `--order` names each term once. An insert is joined with the separator the span uses between those two words, a space unless it shows another; `--delete` takes the following separator, or the preceding one at the span's end. With `--tests`, assertions next to a rewritten literal stay as they are.

**Never rewritten.** An example that is wrong on purpose is matched and listed but never rewritten: one struck out inside a `~~` pair on one line, a literal under `src/grammar/` equal to a rejected spelling (a reject witness or reservation row), and every example on `unassigned-reserved.md` and `design-decisions.md`.

**Free glosses to check.** A rewrite changes the Ageben and its morph gloss, not the English next to it. Read each example listed under *check the free gloss* and fix the English by hand where the meaning moved.

Series-letter examples are not a retie: use `find.mjs --map`; `retie-docs` still will not catch them.

### Rewriting examples after a grammar change {#rewrite-examples}
<!-- when: task=rewrite-examples -->

When a grammar change breaks or changes more than 5 doc examples and the edit can be written with `find.mjs`'s flags, the rewrite goes through `find.mjs`, never by hand. Hand edits are only for what the tool reports it could not do: its reviews, the broken examples it lists, and the free glosses to check. An epic or plan that changes a form records the measured count and the exact rewrite command.

1. Measure: run `node scripts/find.mjs QUERY --count` and record the count.
2. Make the grammar and parser change in the working tree.
3. Dry run the edit with `--from HEAD`, which still holds the parser from before the change, and read its changes, reviews and free glosses.
4. Commit the hand-made work. Then run the same command with `--write`, its `--from` naming the commit before the grammar change, and commit its output alone, with the command in the message ([fence automated rewrites](conducting.md#fence-automated-rewrites)).
5. Run `--from REV` with no edit flag, where `REV` is the commit before the grammar change, and fix what it lists, with the reviews and free glosses, by hand in the next commit.

## Finding a form from an English cue {#find-english}
<!-- when: task=find-form; runs=find-english -->

Run **`node scripts/find-english.mjs '<phrase>'`** before logging a grammar gap, and log the phrases you tried in the gap row. It searches the grammar docs and the published roots by English and prints the taught form, grouped by owning section; `--help` lists its flags.

To go further, from an English sentence to suggested roots and sections, use the English helper ([running the helper](english-helper.md#running)).

## One tree per sentence {#grammar-check}
<!-- when: task=grammar-check; edits=src/parse/sentence-grammar.ts, src/parse/mark-context.ts; runs=grammar-check -->

After changing `src/parse/sentence-grammar.ts` (rules) or `src/parse/mark-context.ts` (`markContext`), run **`npm run grammar-check`** (not part of `npm test`). It fails on any `GATE`, LR(1) conflict, or doc sentence with two trees; turn a new choice into structure or a token mark, never a gate.
