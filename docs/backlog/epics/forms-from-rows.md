# Forms from rows: every closed spelling stated once, so a spelling move is a data edit

**Status:** READY, 2026-12-19. User decisions 2026-12-17: (1) the engine is changed so that a move of a closed spelling can be tried with no hand-written code change, and the grammar pages may be migrated for it; (2) rules that are still code (order, hosting, reach) stay out, since a structural move is built by a model in the epic `design-search.md`. User decision (2026-12-17), forms-from-rows.md, decision 1: Both, staged. (a) is built in this epic as story forms-word-grammar, and the design search waits only on that. (b) follows as the epic's last story, forms-word-shapes, which the design search does not wait on: it first classifies each structural rule by whether a shape row can state it and reports, and it proves the generated grammar with a differential test against the hand-written parser beside a zero engine-diff. User decision (2026-12-17), forms-from-rows.md, decision 2: (a). Pages stay readable in source for editors and agents, and the build still fails a fragment the tool could not respell, so nothing goes stale unseen. (b) is the safest against staleness but makes every page that names an ending harder to write and to review. (c) leaves a hand pass after every move, which is what this epic removes. User decision (2026-12-17), forms-from-rows.md, decision 3: (a) Every fragment keeps its spelling and carries a tag naming its set and job, an attribute on the span (`` `-r`{data-form=SET.JOB} ``). A tool writes the tags, the retie respells by tag, and the build fails a missing tag or a spelling that differs from its tag's. User decision (2026-12-19), forms-from-rows.md, decision 4: (a). On a page a family file judges, a bare letter is nearly always a role letter, a force vowel or an ending named in prose, and the pages that teach letters as sounds (`phonology`, `letter-names`, `terminology`) are left to hand tags in every option. Each tag the rule writes is a `review` line, so a sound mention tagged as a form shows in the dry run before `--write`. The risk is decision 3's own: a wrong tag on two members spelled alike passes every check until they move apart, and (c) puts that judgment on about 7,400 hand tags rather than on a few hundred review lines. (b) is safer for bare letters but leaves most of the hand work in place. User decision (2026-12-19), forms-from-rows.md, decision 5: (b) The number body is generated too: about 45 more rows, form tables for its glyphs (written markers, writing marks, percents, exponent glyphs), the spoken-written twin of each marker as a member value, and its folds as named functions. User decision (2026-12-19), forms-from-rows.md, decision 6: (a) A sequence tag names each part in order, joined by `+` (`` `bl-`{data-form=form.roleLetter.extraNoun+…} ``): a part is a member's `SET.JOB`, or letters no member owns, written as a literal part. The retie respells each member part under the map, and the build check compares the parts' joined spelling with the fragment's letters, the hyphen aside.

**Related:** [grammar tables](../../meta/grammar-tables.md) ([rows](../../meta/grammar-tables.md#rows), [tools](../../meta/grammar-tables.md#tools)), [retie](../../meta/procedures/retie.md), [retie-safe writing](../../meta/grammar-docs.md#retie-safe-writing), [rewriting examples after a grammar change](../../meta/procedures/read-ageben.md#rewrite-examples), [realizer](../../meta/realizer.md), [code layout](../../meta/code-layout.md); data `data/closed-words.csv`, `data/lexicon-overlays.csv`, `data/sound-names.csv`; code `src/forms/word.peggy`, `src/parse/classify.ts`, `src/parse/default-tables.ts`, `src/parse/slot-match.ts`, `src/parse/construction-sets.ts`, `src/closed-roots.ts`, `src/grammar/sets.generated.ts`, `scripts/grammar-sets.ts`, `scripts/engine-diff.ts`, `scripts/spell-docs.ts`; the epics `design-search.md`, `trait-tables.md` and `prose-in-step.md`; the idea `grammar-tables-leftovers.md`.

**Order:** the epic `design-search.md` reads the inventories and calls the respeller, so its stories wait on story `forms-word-grammar`; none waits on the word-shape stories (`forms-shape-terms` to `forms-number-shapes` in the table below).

**Areas:** `language`

**Design authority:** none. No spelling, reading, rejection or message changes. Every generated file equals what is written today, and `npm run engine-diff -- --diff` gives zero differences after each story.

## Problem

A closed form is any spelling that is not a lexicon root: a pronoun, a linker, an overlay sense, a join vowel, an ending, a role letter, a digit syllable. To try a different spelling for one, an editor changes it in several places by hand, and the parser only follows when the last of them is found. Measured 2026-12-17:

1. **Three kinds of place hold the spellings.** The row sets (`src/grammar/sets.generated.ts`) are built from three sources: 33 sets from the two data files (`closed.<kind>` from the 60 rows of `data/closed-words.csv`, `overlay.<kind>` from the 251 rows of `data/lexicon-overlays.csv`), and 52 `parser.<NAME>` sets, each an export of hand-written parser code spread over about a dozen files. The word grammar, `src/forms/word.peggy` (1,062 lines, 81 rules), holds its own copy of the letters, endings, series and codas, and its own digit table.
2. **Engine code spells forms as strings.** 151 string literals in 41 engine files spell a form of the two data files (88 in `src/parse/`, 37 in `src/interpret/`), 45 of the 169 forms. A set such as `MEMORY_CHANNELS` in `src/parse/enforce-structure.ts` lists three spellings that the overlay file also holds. The series and letters of the `parser.*` sets are not in that count, and are spelled the same way.
3. **Most forms have no id.** Code can name a form without spelling it only through a `job`. 16 of the 60 closed words and 20 of the 251 overlay rows have one.
4. **No tool respells a closed form.** `retie-docs` takes lexicon respellings only: *a respelling of closed grammar in `src/` makes no map* ([before the retie](../../meta/procedures/retie.md#before)). Examples are rewritten construction by construction with `find.mjs`, and row witnesses, tests and prose by hand.
5. **The engines read the default inventory at import.** `createClassifyTables` takes the lexicon files as text, so the tables can be built from another inventory. Module-level sets built from literals cannot.

So a tool cannot ask *what if these two forms traded places?* without a branch, a hand edit of engine code and a rebuild. The epic `design-search.md` asks that question thousands of times.

## Goals

1. Each closed spelling is written as the source in one inventory, and every other copy is generated from it or rewritten by one tool.
2. Engine code names a closed form by its set and job, never by its spelling, and a lint keeps it so.
3. The engines run on an inventory given to them, so two inventories can be compared in one process.
4. A drill proves it: with the members of a set traded among themselves and every example respelled to match, each example reads as before.
5. A closed-form respelling of rows, pages, data and tests is one command, as a lexicon retie is.

## Non-goals

- **Any change to the language.** Nothing here respells a form. The drill trades forms in memory only.
- **Lexicon roots.** They already have one source and a retie.
- **Sentence rules held as code.** The 58 functions that rows name, 42 of them waiting on a field, stay as the idea `grammar-tables-leftovers.md` has them. A candidate that changes one is a structural move.
- **Moving the data files.** `data/closed-words.csv` and `data/lexicon-overlays.csv` stay where they are and stay the source for their forms.
- **Tables on grammar pages.** A table that lists an inventory is generated or checked by the stories of the epic `prose-in-step.md`.

## Inventories
<a id="inventories"></a>

An **inventory** is the one place a set's spellings are written. After this epic there are two kinds, and nothing else is a source.

| Kind | Holds | Where |
|------|-------|-------|
| **Data file** | closed words and overlay senses | `data/closed-words.csv`, `data/lexicon-overlays.csv`, as today |
| **Form table** | every other closed spelling: role letters, endings, plural and seam letters, join and stand-in series, codas, hook forms and prefixes, number markers, digit syllables | literal files under `src/grammar/forms/`, one per set |

- **A form table** holds literals only, as a grammar file does, and the same lint checks it. Each member is a spelling and a job.
- **Sorting the 52.** A `parser.*` set whose members are spellings becomes a form table, and its export in the parser reads the table. A set whose members are construction ids or kinds is no inventory and is left alone. The story lists each set with its verdict.
- **Every member has a job,** unique within its set: the `job` column is filled on every row of both data files, and a form table states one for each member. A job is an English id in camelCase and never contains the spelling. `npm run grammar-sets` fails a member with none.
- **What a member is made of.** Some sets hold whole words, some stems, some single letters, and a whole word may be built from a stem of one set and an ending of another. The drill story measures this per set and never assumes it. A set whose members share a part with another set states the part, so the spelling is still written once.
- **`data/sound-names.csv`** stays the flashcards' file. Its digit syllables are checked against the digit form table, as they are checked against the page tables today.

The site bundles the parser, so the forms module and the form tables use no Node API ([code layout](../../meta/code-layout.md)).

## Naming a form by its id
<a id="by-id"></a>

Engine code asks for a form's job, or for the form of a job, and holds no spelling.

- **One module** gives the lookups, on top of `membersOf` in `src/grammar/sets.generated.ts`: the form of a set's job, the job of a set's form, and a set's members by job. Each throws on a miss ([fail loudly](../../meta/code-layout.md#fail-loudly)).
- **Each literal goes.** A set of spellings in code becomes a list of jobs, and a comparison with a spelling becomes a comparison of jobs. Closed roots are already named by emoji in `src/closed-roots.ts`; that stays.
- **The lint.** The build fails on a string literal in engine code that equals a member of a spelling set, outside the inventories, generated files and tests. A line that must spell one (an IPA table, a message that quotes a form) carries `// form: <reason>`. A one- or two-letter member also matches ordinary strings, so the lint story measures the false matches and sets the shortest length it checks; below that, the [drill](#drill) is the check.

### An inventory given to the engines
<a id="injectable"></a>

The parser, the reader, the solver and the realizer each run on the inventory they are given, and on the default when given none. No module computes a value from the default inventory when it is imported. A test runs two inventories in one process, one after the other and interleaved, and requires each to give what it gives alone; the solver's calls are asynchronous, so the test interleaves those too.

## The word grammar
<a id="word-grammar"></a>

`src/forms/word.peggy` has two kinds of rule. An **inventory rule** lists spellings (`Pos`, `Ending`, `JoinSeries`, `StandInCoda`, `Onset`, the digit table in its preamble). A **structural rule** says how parts combine (`prefixedWord`, `RoleCompound`, `hookedJoin`).

- **Inventory rules are generated** from the form tables, between markers in the file, by a mode of `npm run grammar-sets`; the build fails when a block is stale. Alternatives are written longest first, which is the order the hand-written rules keep today.
- **Structural rules stay hand-written,** and name no spelling: the build fails on a letter literal in `word.peggy` outside a generated block, unless its line carries the `form:` mark.
- **In memory.** For an inventory other than the default, the word parser is generated in the process from the same template, with no file written.
- **The proof** is the record of `npm run engine-diff`: zero differences against the hand-written grammar, and `src/forms/word.test.ts` unchanged and passing.

Generating the inventory rules is the first of two stages (decision 1).

### Word shapes from rows
<a id="word-shapes"></a>

The second stage generates the structural rules too, so that a new shape of word is a row change. It is the epic's last six stories (decision 5), from `forms-shape-terms` to `forms-number-shapes`, and nothing in the epic `design-search.md` waits on them.

- **Classify first.** Before any generator is written, the story sorts each structural rule of `word.peggy` into one of three: a **shape row** can state it (a sequence of parts, each a set or a letter class, with the analysis field each part fills); it needs a **priority**, because it wins over another shape only by coming first; or it must stay a **named function**, because a predicate or an action computes what no field holds. Measured 2026-12-17 by a rough count: about 228 actions, 13 code predicates and about 30 lookaheads. The classification is the story's first phase report, with the count in each class.
- **A shape row** is a literal in a grammar file, as every row is. It states the parts in order, what each part contributes to the word's analysis, and its priority where it has one. The `wordShape` templates of the reservation rows, which a second matcher lays over raw letters today (`src/forms/word-shape.ts`), are stated in the same terms, so a word's shape has one description.
- **A named function** is held as the [functions that stay](../../meta/grammar-tables.md#functions-that-stay) are: a key with its reason, named by the row that needs it.
- **Order is stated, never implied.** Where two shape rows can match one string, each states its priority, and the check fails two overlapping shapes that state none.
- **The proof is two checks.** `npm run engine-diff -- --diff` gives zero differences. And a differential test runs the hand-written parser and the generated one side by side, over every string of the word alphabet up to a length the story sets by its run time and over a sample of longer strings drawn from the shapes themselves, and requires the same analysis or the same rejection for each. The hand-written grammar is kept in the tree for that test until the story lands, and is deleted in its last commit.
- **Stopping short is allowed.** A rule the classification puts with the named functions stays hand-written in a template the generator fills around. The story lands when every rule is generated or named with its reason, not when none is left.

## The respeller
<a id="respeller"></a>

Everything that moves a spelling rests on one function: given a text and two inventories, it writes the text as the second inventory spells it.

- **By parse, not by string.** It parses each word under the first inventory, which gives every part its set and job, and spells the word under the second. A two-letter form that is a hook in one place and a series in another is never confused, because the parse says which it is.
- **Word by word.** It needs each word's analysis and nothing of the sentence's meaning, so a gap in the realizer does not stop it.
- **It must be total.** A test spells every word of the doc examples and the row witnesses under the default inventory and requires the same letters back. A word it cannot spell fails by name; `npm run spell-docs` already lists doc glosses that do not spell, and starts the list.
- **What it leaves** is a span that parses as no word: a bare ending, a series vowel, a letter named in prose. Those are [fragments](#fragments).

## The drill
<a id="drill"></a>

`npm run forms -- --drill [SET…]` is the measure of the whole epic, and it is built first, as a report.

1. For one set, it builds an inventory in which each member takes the next member's spelling. No spelling is new, so nothing can collide; only the meanings have moved.
2. It respells every row witness and every doc example that uses the set.
3. It runs the engines on the respelled text under the traded inventory, and on the original under the default.
4. The set is **row-driven** when every reading, solver result and realization is equal across the two, and every reject witness is still rejected with the same rejection.

- **The report** gives one line per set: row-driven, or the count of sentences that differ with the first three. A sentence differs when some code still reads the old spelling, so the report is the work list for [naming a form by its id](#by-id) and [the word grammar](#word-grammar).
- **The first run** is committed in the story's handoff as the baseline: how many of the sets are row-driven before anything is changed.
- **When the epic is done,** every spelling set is row-driven. `npm test` then runs the drill on a sample of sets within the [test cost budget](../../meta/testing.md), and the full drill stays a command.
- **A trade the rows forbid.** Where a member's own row says its spelling carries a second job (an ending that also marks who is resumed), trading it changes a reading by rule. The drill trades only among members that differ in the one job, and the report names each member it held back and the row that says why.

## Respelling closed forms everywhere
<a id="retie"></a>

`retie-docs` gains a closed-form mode. `npm run forms -- --map REV` writes the map between the inventories of `REV` and of the tree, and `npm run retie-docs -- --forms MAP` applies it with the [respeller](#respeller) to everything a lexicon retie walks: row witnesses, grammar pages, data files that spell a form, and tests. Its dry run, its `blocking`, `warning` and `review` lines and its skip markers work as they do for a lexicon retie, and the procedure page's line that closed grammar makes no map is replaced by this mode's limits.

### Fragments
<a id="fragments"></a>

A backtick span on a grammar page that is a whole word, phrase or sentence is respelled by parse. A **fragment** is a span that parses as no word, such as an ending or a series vowel named in prose, and the respeller cannot tell which set it belongs to from its letters.

**Measured 2026-12-17** by story `forms-retie` (`npx --no-install tsx scripts/lint-ageben-docs.ts --fragments`): 9,056 fragment spans on the grammar pages, 6,450 in prose and 2,606 in agent summaries. 633 are a member of exactly one of the sets their section's rows use. 5,446 spell exactly one form of any set. 1,644 spell no set member (`bl-` 538, `the` 89). 2,568 sit on pages no family file judges (`phonotactics`, `terminology`, `letter-names` the most).

Every fragment carries a tag (decision 3):

- **The tag.** The span keeps its spelling and takes an attribute naming its set and job: `` `-r`{data-form=SET.JOB} ``. The site renders `<code data-form="…">-r</code>`, so the learner sees what they see today, and an editor or agent reading the source still reads `-r`. A fragment that names no form (a letter taught as a sound, a sound cluster) is tagged `none`. A fragment in an agent summary takes the same tag.
- **Two forms in one span** (decision 6). A fragment that spells two forms in a row, such as `bl-` (the role letter `b` and `l`) or `-rx` (an ending and `x`), takes a sequence tag that names each part in order, joined by `+`: a member's `SET.JOB`, or letters no member owns as a literal part. The retie respells each member part, and the build compares the parts' joined spelling with the fragment's letters.
- **The retie respells by tag.** A tagged fragment is respelled as its tag's member under the map, and one tagged `none` is never touched. Nothing is worked out from the section at retie time, so a section that later gains a set changes no fragment.
- **The build checks each tag.** It fails a fragment with no tag, a tag that names no member of the inventory, and a fragment whose letters differ from its tag's member's spelling. The last catches a page left stale after an inventory edit, and a tag that names the wrong member when the two are spelled differently.
- **A tool writes the tags.** `npm run forms -- --tag-fragments` tags each fragment its section decides: its section's one set when that set holds it, else the one form of any set it spells. A fragment that spells two forms and none of its section's, and every fragment on a page no family file judges, is tagged by someone reading its sentence. Writers write a plain `` `-r` ``, and the build's message for an untagged fragment names the command and the candidate tags.
- **What a tag cannot catch.** A tag that names the wrong one of two members spelled alike today passes every check until the two move apart. A hand tag is where that can happen.

## What this gives the design search

A move that only changes spellings is then an inventory, a value in memory. The epic `design-search.md` builds and judges such a candidate in one process, with no worktree, no worker agent and no paid step, and a change that lands is one inventory edit and one `retie-docs -- --forms` run.

## What lands where

[Grammar tables](../../meta/grammar-tables.md) gains a section on inventories, form tables and the drill. [Retie](../../meta/procedures/retie.md) gains the closed-form mode. [Retie-safe writing](../../meta/grammar-docs.md#retie-safe-writing) gains the fragment rule and the tag. `AGENTS.md` gains a row for the form tables and the `forms` command.

## Stories

In priority order. Each cites its section above.

| Story | Builds |
|-------|--------|
| `forms-drill` | [The respeller](#respeller) and its totality test, [the drill](#drill) as a report, `npm run forms`, the baseline |
| `forms-inventories` | [Inventories](#inventories): a job on every member of both data files, the 52 sets sorted, the form tables, `grammar-sets` reading them |
| `forms-by-id` | [Naming a form by its id](#by-id): the lookups, each literal replaced, the lint, [an inventory given to the engines](#injectable); the drill passes for the data-file sets |
| `forms-word-grammar` | [The word grammar](#word-grammar): the generated blocks, the literal check, generation in memory; the drill passes for every set |
| `forms-code-table` | The sets read by code as one table: the code reader, the slot readers and `spellCode` come from its rows (`word-code-per-set.md`); areas `language`, `engine` |
| `forms-retie` | [Respelling closed forms everywhere](#retie): the map, the `retie-docs` mode, the fragment count, fragments respelled by their tags; areas `language`, `tooling` |
| `forms-fragment-tags` | [Fragments](#fragments): the tag read by every tool and the site, the tagger and its `--write`; areas `language`, `tooling` |
| `forms-fragment-hand-tags` | [Fragments](#fragments): the sequence tag (decision 6), the tagger's hand-tag input, the hand tags on what the tagger leaves; areas `language`, `tooling` |
| `forms-fragment-check` | [Fragments](#fragments): the build check, sequence tags included, the notes on the tag; areas `language`, `tooling` |
| `forms-fixed-codes` | The ending set's members named by their jobs, never by the tree's letters, so a trade of endings committed to a form table builds (decision 1 of `forms-fragment-trial.md#open-decisions`, built by decision 1 of `forms-fixed-codes.md#open-decisions`); areas `engine`, `tooling` |
| `forms-trade-retie-gaps` | The gaps the trial of `forms-fragment-trial` found that no other story holds: the retie respells the data inventories and hook compounds and runs `grammar-exceptions`, a trade's steps regenerate the word grammar, one spelling of a name label and the oracle's expected side, the ending's last letter tests (decision 3 of `forms-fragment-trial.md#open-decisions`); areas `engine`, `tooling` |
| `forms-fragment-trial` | The two tool fixes the trial's steps needed: `forms --map` reads a written form table, and `retie-docs --forms --write` moves the heading ids a respelled heading spells; cut by the user (decision 4 of `forms-fragment-trial.md#open-decisions`), the trial moved to `forms-tree-trade-trial`; area `tooling` |
| `forms-tree-trade-trial` | [Fragments](#fragments): the trial retie of two word endings, after `forms-fixed-codes` names the endings by their jobs, and `forms-job-closed-sets` and `forms-trade-retie-gaps` close what the second trial found; area `tooling` |
| `forms-trade-old-words` | [Respelling closed forms everywhere](#retie): the retie reads a page's old words under the inventory the map moves from, so a say word, a hooked join, a name instance and a hook compound are respelled; areas `engine`, `tooling` |
| `forms-trade-page-spans` | [Respelling closed forms everywhere](#retie): commands in code spans left alone, sentences in HTML `<code>` and lone number words respelled, one rule for a name's English; areas `language`, `tooling` |
| `forms-trade-source-text` | [Respelling closed forms everywhere](#retie): one-word literals, names in gloss text and JSON, prose verdicts, rejection messages and the tests of `src/forms/` follow a trade; areas `engine`, `tooling` |
| `forms-trade-generators` | [Respelling closed forms everywhere](#retie): `grammar-sets --write` settles after the data files are respelled, and the retie runs or names every generator and golden a trade makes stale; area `tooling` |
| `forms-trade-ending-tests` | [Naming a form by its id](#by-id): the ending letters read by a regular expression outside the parser, the lint that finds one, the round trip's hook variants; areas `engine`, `tooling` |
| `forms-trade-oracle` | [What this gives the design search](#what-this-gives-the-design-search): the oracle takes a trade of endings whose members sit on a host root, and its expected side leaves English gloss labels alone; area `tooling` |
| `forms-tree-trade-trial-2` | [Fragments](#fragments): the trial retie of the two word endings again, after the six `forms-trade-*` stories above; area `tooling` |
| `forms-trade-retie-gaps-2` | [Respelling closed forms everywhere](#retie): what the fourth run of the trial found the retie leaves: a row's quote of a page that shares its file name, a claim's `said`, reject witnesses, capitalized and elided words, and two pages' wrong tags; areas `language`, `engine`, `tooling` |
| `forms-trade-inner-endings` | [Naming a form by its id](#by-id): an ending inside a word read by its job: a holder's host, and the hook's ending in four reserved word shapes, so the oracle passes the trade again; areas `language`, `engine` |
| `forms-trade-compound-joins` | [Respelling closed forms everywhere](#retie): the join of a dictionary compound follows its ending (its decision 1); areas `language`, `engine`, `tooling` |
| `forms-tree-trade-trial-3` | [Fragments](#fragments): the trial retie of the two word endings again, after the three stories above; area `tooling` |
| `forms-trade-oracle-compounds` | [What this gives the design search](#what-this-gives-the-design-search): the oracle judges a trade of the endings under tables whose dictionary compounds have moved their join too, and a test that fails when the respeller gains a move the tables lack; area `tooling` |
| `forms-trade-retie-gaps-3` | [Respelling closed forms everywhere](#retie): what the fifth run of the trial found the retie leaves: the claim stamps it does not name, a wrong form a test quotes outside its row, an Ageben word inside `« »`; area `tooling` |
| `forms-trade-test-spellings` | [Naming a form by its id](#by-id): the tests that fail on a traded tree though their code is right, since they spell a wrong form, a join or an ending by its letter; area `tooling` |
| `forms-tree-trade-trial-4` | [Fragments](#fragments): the trial retie of the two word endings again, after the three stories above; area `tooling` |
| `forms-trade-retie-gaps-4` | [Respelling closed forms everywhere](#retie): what the sixth run of the trial found the retie leaves: a word that is English too in a template with a payload gap, a literal all between `« »`, a two-letter hook alone in engine code, a test that holds both spellings; areas `tooling`, `engine` |
| `forms-tree-trade-trial-5` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-5` | [Respelling closed forms everywhere](#retie): what the seventh run of the trial found the retie leaves without a word about it: an Ageben word that is English too, or a short one, in a text no grammar reads whole, and the hooks written bare in a row's message; area `tooling` |
| `forms-tree-trade-trial-6` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-6` | [Respelling closed forms everywhere](#retie): what the eighth run of the trial found the retie leaves: a word written round a gap in a claim's frame, and, with no line, a solver term in a row, a hook alone in English, a wrong form, a syllable hint and Ageben quoted in “ ”; area `tooling` |
| `forms-tree-trade-trial-7` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-7` | [Respelling closed forms everywhere](#retie): what the ninth run of the trial found the retie leaves: two of its own tests that hold on one tree only, a name's gloss label outside a morph line, and, with no line, a sidebar title and a wrong form in a source literal; area `tooling` |
| `forms-tree-trade-trial-8` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-8` | [Respelling closed forms everywhere](#retie): what the tenth run of the trial found the retie leaves, all but one in the grammar rows' claims: a hook compound written up to its hook, a root a word group leaves out by its letters, a bare ending in a group's phrase, a name in a foreign span, and a test's array of endings; areas `tooling`, `engine` |
| `forms-tree-trade-trial-9` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-9` | [Respelling closed forms everywhere](#retie): what the eleventh run of the trial found the retie leaves: a test's pattern that names an ending by its letters, an `on` in a row line a test quotes, and, failing nothing, a syllable hint and IPA in a row, a bare ending with `x`, the notes of the two word lists in `data/`, an ending after a payload, and a test's template that writes one; area `tooling` |
| `forms-tree-trade-trial-10` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-10` | [Respelling closed forms everywhere](#retie): what the twelfth run of the trial found left: the label of a dictionary compound that is a name, act words spelled in a pattern of the truth check, an `on` a test writes in English text, and, failing nothing, a syllable named alone in a row, a bare ending as a link's text and two in tests, and two examples that are wrong today; areas `engine`, `tooling` |
| `forms-tree-trade-trial-11` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-11` | [Respelling closed forms everywhere](#retie): what the thirteenth run of the trial found left, none of it a failure: a name the site builds with a letter, a bare ending in a page's heading, in a message of the code, in a row's `feature` and alone in a test, a seam named by its letters, a leftovers list that shows none of these, and the endings in bold on the grammar pages (its decision 1); areas `engine`, `learner`, `tooling` |
| `forms-tree-trade-trial-12` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; area `tooling` |
| `forms-trade-retie-gaps-12` | [Respelling closed forms everywhere](#retie): what the fourteenth run of the trial found left, none of it a failure: a name in the English helper's tests that no Ageben word spells, a bare ending in the backtest's data, one in bold inside a code span, and one alone in a test; areas `engine`, `tooling` |
| `forms-tree-trade-trial-13` | [Fragments](#fragments): the trial retie of the two word endings again, after the story above; no priority since 2026-12-29, as a pass of the full check takes its place (`ageben-marked-in-tests`); area `tooling` |
| `forms-trade-vowel-gaps` | [Respelling closed forms everywhere](#retie): what a trade of two series vowels found that no trade of the endings can: a generated table that picks its series by letters, a bare vowel in a closed word's cue, and tests that name a series by its letters; areas `engine`, `tooling` |
| `forms-job-series` | The series and series-ending sets named by their jobs, as `forms-fixed-codes` does the ending set; areas `engine`, `tooling` |
| `forms-job-role-letters-words` | The role letters named by their jobs, as `forms-fixed-codes` does the ending set: a word's role, typed as its job; areas `engine`, `tooling` |
| `forms-job-role-letters-structure` | The role letters named by their jobs: the parse tree's unit kinds, fence levels and other fields that hold one; areas `engine`, `tooling` |
| `forms-job-role-letters-rows` | The role letters named by their jobs: the rows' slots and the classification and id keys; areas `engine`, `tooling` |
| `forms-job-role-letters-close` | The role letters named by their jobs: the gloss leaves, what a learner is shown, and the trade test; areas `engine`, `tooling` |
| `forms-spelling-code-types` | A word part's spelling and its code as two types, so that reading a form against the wrong inventory does not compile ([the drill](#drill)'s late-found fault); areas `engine`, `tooling` |
| `forms-words-as-parts` | A word the realizer or the glosser builds as a sequence of codes, spelled once, in place of a string of codes the respeller parses again ([the drill](#drill)); areas `engine`, `tooling` |
| `forms-opaque-codes` | Codes as opaque values and one boundary that spells them, so the engines inside read no spelling, and a per-set boundary test in `npm test` ([the drill](#drill)); areas `engine`, `tooling` |
| `drill-compare-passes-corpus-growth` | [The drill](#drill): its compare passes when only the count of doc examples grew, so the stories after it prove no spelling moved with one drill; area `tooling` |
| `forms-vowel-series-codes` | [The drill](#drill): `form.vowelSeries` as a set with codes the drill trades, and the word tree's seam vowels read by job; areas `engine`, `tooling` |
| `forms-composed-members` | [Inventories](#inventories): a form table member made of other sets' parts, so a trade of a part moves every member built from it; the vowel series as the one source of its vowels, and the hook grid read from the parts; areas `engine`, `tooling` |
| `forms-no-copied-tables` | [Inventories](#inventories): the join series' jobs in camelCase and its copy gone, the range ends' markers named by job; areas `engine`, `tooling` |
| `forms-subsets-as-job-lists` | [Inventories](#inventories): the form tables that spell nothing and keep another set's jobs as lists of jobs or a filter on a part; areas `engine`, `tooling` |
| `forms-drill-moves-by-parts` | [The drill](#drill): one rule moves every member and closed word that holds a traded part, in place of one a case; areas `engine`, `tooling` |
| `forms-drill-at-boundary` | The merge runs the full drill only when a run branch changes the boundary of `forms-opaque-codes` ([the drill](#drill)); area `workflow` |
| `forms-job-closed-sets` | The closed-word, overlay-sense, pronoun and hook sets named by their jobs, as `forms-fixed-codes` does the ending set; areas `engine`, `tooling` |
| `forms-degree-words` | The degree words' meaning stated once: read by their form-table job, or held back from the drill's trade with the row that says why (its decision 1), so the drill's one set that differs is settled; areas `language`, `engine`, `tooling` |
| `forms-shape-terms` | [Word shapes from rows](#word-shapes): the shape terms, the `wordShape` templates stated in them, one matcher |
| `forms-word-shapes` | [Word shapes from rows](#word-shapes): the classification, the word-shape rows and their functions, the overlap check |
| `forms-words-spelled-once` | A word built from codes spelled in one step, the respeller's word step, under the tables' inventory, in place of a `spellCode` / `spellFront` at each builder ([the drill](#drill)); areas `language`, `engine` |
| `forms-word-diff` | [Word shapes from rows](#word-shapes): the differential harness, proven on reordered grammars |
| `forms-word-gen-compounds` | [Word shapes from rows](#word-shapes): the generator, the x-word families generated |
| `forms-word-gen-words` | [Word shapes from rows](#word-shapes): the other word shapes generated |
| `forms-number-shapes` | [Word shapes from rows](#word-shapes): the number body as rows, its glyph tables, the generator extended to it (decision 5) |

## Open decisions

1. **How much of the word grammar is generated.** The epic `design-search.md` searches moves that trade or fill spellings within the shapes the word grammar already has. A move that needs a new shape of word is structural, and a model builds it. So the question is whether generating the structural rules too is worth its risk.
   - (a) Only the inventory rules are generated, between markers, and the structural rules stay hand-written with no spelling in them.
   - (b) The whole word grammar is generated from the rows, so a new word shape is a row change as well.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It covers every move the solver searches, and its proof is a zero `engine-diff`. Under (b) the rows would need fields for how parts combine, the generator would have to reproduce 81 rules and their actions exactly, and a wrong word grammar corrupts every reading; the gain is that a model no longer hand-edits the grammar for a new shape, which is rare. (b) can follow as its own epic once (a) has shown which rules are left.
   **Settled by:** the count, after story `forms-word-grammar`, of structural rules a design-search suggestion has asked to change.

   **User decision (2026-12-17):** Both, staged. (a) is built in this epic as story forms-word-grammar, and the design search waits only on that. (b) follows as the epic's last story, forms-word-shapes, which the design search does not wait on: it first classifies each structural rule by whether a shape row can state it and reports, and it proves the generated grammar with a differential test against the hand-written parser beside a zero engine-diff.

2. **How a fragment on a page is tied to its form.** A fragment is a backtick span that parses as no word, such as a bare ending. The learner sees the same page under every option; they differ in what an editor writes and in what can go stale.
   - (a) A fragment resolves by its section's sets, and only one that does not resolve takes a mark: an HTML comment after it naming its set and job, as a `<!-- gloss: … -->` line follows its Ageben.
   - (b) Every fragment is written as a reference to its set and job, and the site renders the spelling. No fragment can go stale, and no fragment is readable in the page's source.
   - (c) Fragments stay plain, and the closed-form retie lists each one for a hand pass.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). Pages stay readable in source for editors and agents, and the build still fails a fragment the tool could not respell, so nothing goes stale unseen. (b) is the safest against staleness but makes every page that names an ending harder to write and to review. (c) leaves a hand pass after every move, which is what this epic removes.
   **Settled by:** the story's count of fragments that do not resolve unmarked; a count in the thousands would favour (b).

   **User decision (2026-12-17):** (a). Pages stay readable in source for editors and agents, and the build still fails a fragment the tool could not respell, so nothing goes stale unseen. (b) is the safest against staleness but makes every page that names an ending harder to write and to review. (c) leaves a hand pass after every move, which is what this epic removes.

3. **How a fragment is tied to its form, after the count.** Story `forms-retie` counted 9,056 fragments, of which 633 resolve by their section's sets ([fragments](#fragments)). Under decision 2's answer, most of the rest would be worked out again from letters and section at every retie, or take a hand mark, and decision 2's *Settled by* said a count in the thousands favours its (b). This decision replaces decision 2's answer.
   - (a) Every fragment keeps its spelling and carries a tag naming its set and job, an attribute on the span (`` `-r`{data-form=SET.JOB} ``). A tool writes the tags, the retie respells by tag, and the build fails a missing tag or a spelling that differs from its tag's.
   - (b) Decision 2's (b): every fragment is a reference to its set and job, and the site renders the spelling.
   - (c) Decision 2's (a), widened as story `forms-retie` proposed: a fragment resolves by its section's sets or by the one form of any set it spells, and only the rest take a comment mark.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). The source stays readable, as decision 2 wanted. Each fragment's set is recorded once, not worked out at every retie, and the build compares each spelling with its tag, which catches a stale page that (b) hides in the source. It costs a tag on every fragment, which a tool writes for most of them.

   **User decision (2026-12-17):** (a) Every fragment keeps its spelling and carries a tag naming its set and job, an attribute on the span (`` `-r`{data-form=SET.JOB} ``). A tool writes the tags, the retie respells by tag, and the build fails a missing tag or a spelling that differs from its tag's.

4. **Which form a single-letter fragment is tagged with.** Decision 3's tagger tags a fragment its section's one set holds, else the one form of any set it spells. Story `forms-word-grammar` then added the alphabet as a form table (`form.letter`, `src/grammar/forms/letter.ts`), so a fragment of one letter now spells that letter as well as the form it names. Measured 2026-12-19 (`npx --no-install tsx scripts/lint-ageben-docs.ts --fragments`, log `tmp/logs/fragments.tsv`): of 9,073 fragments, the section rule tags 633 and the any-set rule 1,036; 6,370 spell several forms, and 5,790 of those spell a letter and exactly one other form (3,042 an ending, `-r` as `form.letter.approximant` or `parser.WORD_ENDING_CONSTRUCTIONS.resume`; 1,462 a role letter; 1,286 a force vowel); 2,969 of the 5,790 are hyphened. Under the rule as written, story `forms-fragment-hand-tags` tags about 7,400 fragments by hand, not the few thousand its size of 3 was set for.
   - (a) The tagger sets `form.letter` aside as a candidate: a fragment that spells a letter and exactly one other form takes the other form's tag, printed as a `review` line as the any-set rule's tags are. A letter named as a sound is still tagged `none` by hand, as [fragments](#fragments) says, and a page no family file judges is still left to hand tags. About 580 fragments that spell several forms are left, with the 1,034 that spell none.
   - (b) Only a hyphened fragment sets the letter aside, since a hyphen marks a part of a word and never a letter alone (`-r` takes the ending's tag). The 2,969 hyphened fragments are tagged; about 3,400 bare letters (`z`, `o`) are left to hand tags.
   - (c) The rule stays as decision 3 states it, and story `forms-fragment-hand-tags` is resized for about 7,400 hand tags and split by page groups.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). On a page a family file judges, a bare letter is nearly always a role letter, a force vowel or an ending named in prose, and the pages that teach letters as sounds (`phonology`, `letter-names`, `terminology`) are left to hand tags in every option. Each tag the rule writes is a `review` line, so a sound mention tagged as a form shows in the dry run before `--write`. The risk is decision 3's own: a wrong tag on two members spelled alike passes every check until they move apart, and (c) puts that judgment on about 7,400 hand tags rather than on a few hundred review lines. (b) is safer for bare letters but leaves most of the hand work in place.

   **User decision (2026-12-19):** (a). On a page a family file judges, a bare letter is nearly always a role letter, a force vowel or an ending named in prose, and the pages that teach letters as sounds (`phonology`, `letter-names`, `terminology`) are left to hand tags in every option. Each tag the rule writes is a `review` line, so a sound mention tagged as a form shows in the dry run before `--write`. The risk is decision 3's own: a wrong tag on two members spelled alike passes every check until they move apart, and (c) puts that judgment on about 7,400 hand tags rather than on a few hundred review lines. (b) is safer for bare letters but leaves most of the hand work in place.

5. **The number body under word shapes from rows.** Story `forms-word-shapes` sorted the 80 structural rules of `src/forms/word.peggy` (its phase 1, 2026-12-19): 14 frame rules the generator writes itself, 37 shape rows, 20 shape rows with a priority, and 9 named functions (the span payload scanner and the hook-compound split). 22 of the rules are the number body inside a number word or a numeric prefix: the written and spoken stems, code bodies, mantissas, exponents, percents and digitless tails. Each can be stated as a row, 12 of them with a priority, and they name 3 of the functions that stay (`foldDigitlessTail`, `foldBareExponent`, `codeFieldsOk`). The reservation rows' `wordShape` templates already treat a number body as one part, `body`, read through `probe_numberStem`.
   - (a) The number body stays hand-written in the template as two part kinds, the written and the spoken stem, which the word-shape rows (`freeNumber`, `numberCitation`, `NumericPrefix`) name as the templates name `body`; its 22 rules are listed with the functions that stay, with the reason that a number body is the templates' own `body` part, a sub-language of digits, glyphs and folds that no word-shape move reaches.
   - (b) The number body is generated too: about 45 more rows, form tables for its glyphs (written markers, writing marks, percents, exponent glyphs), the spoken-written twin of each marker as a member value, and its folds as named functions.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). A design-search move that needs a new word shape adds a compound family, a prefix or a body, never a new way to write a number. The number body holds 12 of the 20 priorities and the three folds, so it carries most of the risk of a generated grammar that differs on a string no example holds, and (a) saves about two of the story's phases (6 against 8). (b) makes a new number shape a row change, which nothing asks for yet.

   **User decision (2026-12-19):** (b) The number body is generated too: about 45 more rows, form tables for its glyphs (written markers, writing marks, percents, exponent glyphs), the spoken-written twin of each marker as a member value, and its folds as named functions.

6. **A fragment that spells two forms in a row.** Measured 2026-12-19 by `npm run forms -- --tag-fragments` (log `tmp/logs/forms-tag-fragments.log`), after story `forms-fragment-tags`: of the 3,929 fragments the tagger leaves, about 520 are two forms written as one span: `bl-` 458 and `gl-` 41 (a role letter and `l`), `thu` and `tha` (the role letter `th` and a vowel), `-rx`, `-lx` and `-nx` (an ending and `x`), `ruwu` and `rawa` (a marker and an exponent word). A tag names one member, and [fragments](#fragments) had `bl-` tagged `none` as a cluster, so a trade of role letters would leave each of them in its old spelling with no check failing.
   - (a) A sequence tag names each part in order, joined by `+` (`` `bl-`{data-form=form.roleLetter.extraNoun+…} ``): a part is a member's `SET.JOB`, or letters no member owns, written as a literal part. The retie respells each member part under the map, and the build check compares the parts' joined spelling with the fragment's letters, the hyphen aside.
   - (b) Each is tagged `none`, and a trade leaves it stale with nothing to show it.
   - (c) Each is rewritten on its page as its parts or as a whole example word, so every span is one member; the rendered text changes.

   **Class:** blocking, Weaker checks.
   **Recommendation (high):** (a). It keeps every closed spelling on the pages moving with its inventory, the epic's goal, with no change to what the learner reads. (b) leaves about 520 spans stale after a trade with no check failing, and (c) is a prose pass over many pages that changes the rendered text.

   **User decision (2026-12-19):** (a) A sequence tag names each part in order, joined by `+` (`` `bl-`{data-form=form.roleLetter.extraNoun+…} ``): a part is a member's `SET.JOB`, or letters no member owns, written as a literal part. The retie respells each member part under the map, and the build check compares the parts' joined spelling with the fragment's letters, the hyphen aside.
