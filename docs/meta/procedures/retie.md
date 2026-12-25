# Lexicon retie: known issues

<!-- retie: skip -->

Editors only. What a lexicon retie still leaves to a person, and how to find each case. The procedure itself is in [lexicon editing § respelling a row](lexicon.md#respelling-a-row); this page lists its limits. `npm run retie-docs -- --help` gives what it walks and each flag.

| Task | Load it with `npm run -s procedure -- retie <task>` when you |
|------|------|
| `retie` | run `retie-docs` after a respelling, or read what its run leaves to a person |
| `write-lexicon-test` | write a test that spells a root or rests on the lexicon |

## Before the retie {#before}
<!-- when: task=retie; runs=retie-docs -->

- **Seams the new spellings open.** After `convert-word --lexicon` and before the retie, run `npm test`: it runs the holder, compound and gloss-collision checks over the whole lexicon. A seam no rule names yet shows there as two forms with one gloss label. Fix it in placement, then rerun `convert-word --lexicon`.
- **Spelling-rule passes** (`j` → `y`) go before `convert-word --lexicon` or after the retie, never between: the map's old spellings must still parse.
- **Run the dry run first** and read every line marked `blocking`, `warning` and `review` before `--write`.
- **Commit around each `--write`.** Commit hand work before `convert-word --lexicon`, `retie-docs --write` and `rename-language --write`, and commit each tool's output on its own before the hand pass, so the mechanical diff stays reviewable and revertable, [fence automated rewrites](conducting.md#fence-automated-rewrites).
- **A map is applied once.** A map that was already applied stops the run before any collision check, a lexicon map and a forms map alike. A member of a closed set moved in its inventory is retied with `--forms` ([closed forms](#closed-forms)); closed grammar no inventory holds (the digit syllables) makes no map. A set whose spellings the engines do not read from its inventory yet (every set but the overlay sets) is respelled in its engine by hand first; its series-letter examples (join vowels, hook forms, number-marker speech, say slots, scope / stance / pointer / locus) can also be [rewritten with `find.mjs`](read-ageben.md#rewrite-examples).

## Closed forms {#closed-forms}
<!-- when: task=retie; runs=retie-docs -->

A closed form moves by an inventory edit (a form table under `src/grammar/forms/`, `data/closed-words.csv`, `data/lexicon-overlays.csv`). Commit the edit, then `npm run forms -- --map REV` with `REV` the commit before it writes the map between the two inventories to `tmp/state/forms-map.json`, one line per changed set. It first regenerates the word grammar from the tree's form tables (`grammar-sets -- --write`, then `generate:word`), since the retie reads what it writes with that grammar, and names each file it wrote: commit them with the edit. `npm run retie-docs -- --forms tmp/state/forms-map.json` is its dry run, and `--write` applies it, stamps the map as applied, and runs what the move makes stale (*What `--write` runs*, below); commit around it as above. It walks what a lexicon retie walks, less the form tables and `src/forms/`, which hold both spellings. In `data/` it respells a closed word's form, an overlay's sense form (read with its PoS letter), and a compound row by its parts: the stem as a word, and on a hook compound the cited ending in `join` and the hook in `right`. A closed word or overlay row that the edit itself moved keeps the spelling the edit gave it.

- **Whole words** in a code span, a fence line, an agent summary or a source literal that reads as Ageben are parsed with the word grammar of the inventory the map moves from, which still spells them (the tree's, with each moved member put back to its old spelling), and spelled from their parts under the map. So a say word, a hooked join, a name instance and a hook compound (`owurolul`, at its cited ending and at its hook) move as any word does. A word in such a span that holds a moved spelling and that neither that grammar nor the tree's reads (a wrong form a page shows on purpose) is a `review` line; a bare root, a word with a letter Ageben has not and a common English word are not listed. What a source literal reads as is under *Source, JSON and text files*, below. An HTML `<code>` body is read as a backtick span is, with its entities decoded, and a number word cited alone (`ragel`) as a word. A span that does not read as Ageben and would change is a `review` line, never rewritten; emphasised prose and comments in source are not walked.
- **Source, JSON and text files** (`src/forms/retie-source.ts`). A string literal or pattern is Ageben when the old word grammar reads its every word and one of them is no common English word, one word alone (`"yel"`) as well as a sentence. A literal of English-spelled words only (`"hal"`, `"al"`) is Ageben in a test or a grammar row that holds other Ageben; `on` and `an`, and a root's word, only when their own statement does. A word a tool or a job is named by (`warn`, `jobs: ["on"]`) stays. In a literal of any other kind, such as a gloss or a table row a test expects, the names move, and so does each Ageben word that is no English word. A row's `quote` moves as its page did, a bare ending in a row's `message` or `advice` (`takes -l / -m`) as the word endings do, a test's pattern on such a message with the message, and a heading id with the heading its file holds. JSON under `data/` and `src/` is read as source, and a `.gloss`, `.tsv` or `.txt` file by its lines and cells; generated files are left to their generators. Any other literal that would change is a `review` line. A literal that a test is not about is better named by its job ([naming a form by its job](../form-tables.md#by-id)).
- **Commands and English** in a code span, a heading's included, are never respelled, though the spelling of `run` reads as Ageben: a span of several words that holds an option (`--write`), or a word no grammar reads that is common English or has a letter Ageben has not (`npm`), and a tool's word alone (`TOOL_WORDS`, `src/forms/retie.ts`). A payload or a speaker's label in a sentence does not count. Any Ageben word such a span holds is a `review` line.
- **Names.** A name's gloss label and its English are both the name as spelled (`z-Azozon`, *Azozon*), as in a lexicon retie, and the word-bank check takes the English from the spelling. So when the map moves the `named` ending, each name that a respelled word spells moves everywhere it is written: prose, translations, word banks, morph lines, agent summaries and source literals. The language's own name stays ([the language name](#language-name)), and so does a name in a foreign payload.
- **Fragments** (a span that parses as no word, such as a bare ending) are respelled by their tags: `` `-r`{data-form=…} `` (the attribute names the set and the job) takes its member's new spelling, and one tagged `none` is never touched. A sequence tag, for a fragment that spells two forms in a row (`` `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} ``), respells each member part and keeps each quoted literal part (`'r'`, a letter no member owns). A part may be a written mark that spells the span's hyphen, as `-e-` is tagged the written minus, then the exponent-down `e-`; the parts then join to the span as written, not to its letters. An untagged fragment that spells a moved member is left as written and listed as `review`, and so is a span that spells a moved member's old form alone, such as a sense form named in a table. A tag whose member was spelled otherwise before the move is a `warning`: the page was already stale.
- **Blocking lines:** an old word or sense spelling that the word grammar of the inventory the map moves from cannot read, a member moved onto the old spelling of a member the tree removed, a moved word whose new spelling the pages already use for a word that does not move, and a map already applied.
- **What `--write` runs,** in this order (`FORMS_REGENERATE`, `scripts/lib/retie-forms.ts`), once the respelled files are written:
  1. `grammar-sets -- --write`, then `generate:word`. The rest load what these two write, so a failure here stops the run; it goes on past any later one.
  2. `grammar-exceptions`, `unassigned-rows`, `page-readers` and `cheat-sheet-blocks`, each with `--write`.
  3. The goldens: the solver programs of the `solve-*.txt` fixtures, and the expanded rows (`expand-rows.test.ts`).
  4. `grammar-rows -- --render --write`, last, since it stops on the section stamps.
- **What is left to run.** When a step failed, the retie exits 1 and its last lines name each command left, in order: fix what stopped it (its output is above), then run them. The section stamps nearly always leave the last step. When every step passed, run `npm run round-trip -- --lower`, then the checks [after the retie](#after).
- **Section stamps.** A respelled row witness changes its rows, so `grammar-rows -- --render --write` writes the blocks and stops on each section whose stamp they no longer match. Read each section, run the `npm run grammar-rows -- --confirm …` line it prints, then `npm run grammar-rows -- --render --write` again.
- **What the trade itself breaks.** The retie moves spellings only. An overlay's sense form ends in a graded ending (`-l` / `-m` / `-r`) and starts with its host root, so a trade between two members can fail the build on its own: the ending grades, the learning order of the ending, the hosted-overlay check. Those are design questions for the trade, not retie lines.
- **Not respelled:** a moved slot value inside a word no grammar reads (a `review` line), the join of a dictionary compound (the respeller reads its stem as one root, so its row and the pages keep it), the round-trip ratchet files under `src/round-trip/` (regenerate them with `npm run round-trip -- --lower`), and Markdown outside the walked folders (`src/spec/fixtures/*.findings.md`).
## The language name {#language-name}
<!-- when: task=retie; runs=rename-language -->

The name is the 👓 root + **-n**. `retie-docs` never respells it: not `ageben`, not *Ageben*, not the `ageben` fence tag, `lint:ageben`, file names or URLs. When 👓 moves, the dry run prints a language-name line. Then run **`npm run rename-language`** (dry run), then **`npm run rename-language -- --write`**, in the same change as the retie: `introduction.md` names the root beside the name, so until then it shows the new root beside the old name. Its `--help` gives what it respells and moves, and the flag that catches stragglers after the rename.

Published grammar pages keep their slugs, and the script leaves each page's `movedFrom` block as written ([site redirects](../site-redirects.md)).

## Pages the retie skips {#skipped}
<!-- when: task=retie -->

These keep their spellings on purpose and go stale after every retie. Never copy an example from one into a grammar page.

| Page | Why |
|------|-----|
| `docs/backlog/rejected/` | a past design, spelled as it was |
| [parser-pipeline.md](../parser-pipeline.md) | tooling notes; its Ageben only illustrates a CLI call |
| this page | its examples name old and new spellings |
| `TODO.md` | planning notes (never retied) |
| [cool-features.md](../cool-features.md) | a record of posts as they were made |
| [syntax-test-results.md](../syntax-test-results.md) | a dated log of test runs, spelled as they ran |

A page opts out with `<!-- retie: skip -->` on a line of its own ([retie-safe writing](../grammar-docs.md#retie-safe-writing)). Proposals and plans are retied. The story that asks for a respelling names the old spellings as old: put `<!-- retie: skip -->` on it before `--write`, or `--write` rewrites them.

## Docs: what to read after `--write` {#docs}
<!-- when: task=retie -->

- **Review items** are text the retie could not classify: a CLI call in code, coined forms in an epic or plan. Collisions found only in epics and plans are warnings, not blocks.
- **Forms that do not parse.** A rejected or reserved form (`gorxawahal`) is never rewritten: the map's new roots are often other rows' old roots, so a rewrite inside a word the parser cannot split could hit the wrong boundary. When one spells an old root, in a doc, a fixture, a comment or a string literal, the run lists it as a review item; respell it by hand. In a code span of solver encoding (`holds(`, `isa(`, `:-`), a token that is exactly an old root is a root id and is rewritten; a root inside a longer token is not.
- **Initials** ([initials.md § Initials](/initials#initials)) follow their title on the same page (`src/retie/initials.ts`): when a title root moves to one with another first consonant, the handle in every marker form, its morph copy, its 🔊 lines and the English capitals (*the NL*) move with it. Two titles on one page that share the old initials get a review line and no rewrite. Prose that names a letter's root (`n` from `ana`) is fixed by hand.
- **Examples that rest on a spelling coincidence** still parse and lint, so nothing reports them: two roots that shared a short stem, a full-root resume that was needed only because of a neighbor. Reread the [full-root resume](/pronouns#resume-r) examples after any retie.
- **Bare-resume warnings** (a resume that reads another root now) mean a resume in prose binds by its stem; the warning names the spelling that keeps the old reading when one exists.
- **Spans.** Every non-opaque span is Ageben and is retied word by word: a cite (`d[…]`, `d~[…]`), a nested cite, and each sentence inside one, punctuation and tone marks included. An opaque span (`d<kimchi>`) is foreign text and is never retied, its `OPAQUE["…"]` morph copy included, even after a mention marker. So a mention of an Ageben spelling is a cite (`glelel z[udozo]`), and `lint:ageben` fails an opaque payload spelled like Ageben (`native-opaque`).
- **Names.** A named word's English name follows its code in prose and morph lines, plural (*some Uzozens*) and shouted (*UZOZEN*) included. House-cast names follow from the closed roots, so they also move inside code (a morph example in backticks) and on a page with no code for them. In source comments, backticked Ageben is retied like a doc code span (`src/retie/comments.ts`); English there, house names included, is not: write the rule in a comment, not a house name. `lint:ageben` fails a capitalised name spelled like root + **-n** whose root is not in the lexicon (`stale-name`), on grammar pages and in `docs/meta/`; it cannot see an old name whose root another row has since taken.
- **Agent summaries** ([grammar-docs.md § Agent summaries](../grammar-docs.md#agent-summaries)) are respelled with their page: the body of an `<!-- Agent summary: … -->` comment is walked as the page's own prose and code, so its backticked forms are retied and parse-checked like any code span, its letter notation (`/th/`) stays, a prose word that spells an old root is a review item, and names and quoted payloads follow. Every other HTML comment is still copied unchanged.
- **Row blocks** are generated from the rows under `src/grammar/`, whose string literals the retie respells with the source: `--write` renders every block again from the respelled rows; never edit inside one.
- **IPA lines, syllable hints and inline spellings** follow the page's word changes (`src/retie/derived.ts`): a whole-line IPA (`/ ˈzʉ.zä.zo̞n /`), an italic hint whose letters spell a moved word (*o-wo-re-lul*), and `` `word` is `e` `ga` … `` when the names spell the word's old letters. IPA inside a table or prose is not touched, and a hint or spelling that was already wrong stays wrong: read the fixes the dry run lists.
- **Letter names.** A line in a fence after `<!-- retie: letter-names -->` is respelled from its word ([phonology.md § letter names](/letter-names#letter-names)); an inline spelling is the bullet above. Any other spelled-out word must be marked or fixed by hand.

## Tests {#tests}
<!-- when: task=retie, write-lexicon-test -->

`retie-docs` rewrites string literals, template pieces and regex literals in code, and tests that read the real lexicon move as a whole (fixture rows with their uses). It reties the solver and Spec fixtures like doc examples, each Ageben line a code span. A source file with `// retie: skip` on a line of its own is left out. A test takes it when it reads no lexicon and its spellings test closed grammar or word shapes, not roots (IPA, digit and number speech, span expansion, the word grammar). A test that parses or classifies against the lexicon never takes it. Tests whose case rests on the lexicon (an unpublished spelling, a possible compound split) pick their roots from it, so they pass after a retie. Only the retie tool's own tests on real roots (`src/retie/drift.test.ts`, parts of `src/retie/retie-tokens.test.ts`) still need a hand pass after `npm test`: `src/retie/` is never retied, so their fixtures stay put.

The `--write` run also lists test literals that spell an old root and that it only reports: a bare root in a test is read as that file's own fixture, so words on it stay as written. When the file means the real root, name it through `CLOSED` (`assert.equal(root, CLOSED.walk)`); then the next retie moves it.

A new test that rests on the lexicon should pick its roots and build its expectation from it (`CLOSED`, `loadDefaultTables()`, as `src/parse/lexicon-check.test.ts` picks an unlisted compound stem) or use its own tables (`createClassifyTablesFromRows`), so the next retie leaves it passing.

## After the retie {#after}
<!-- when: task=retie; runs=retie-docs -->

1. `npm run build`, `npm test`, `npm run grammar-check`.
2. Read the review list and warnings from the `--write` run.
3. Run `npm run rename-language` if 👓 moved ([language name](#language-name)), and do the [tests](#tests) pass.
