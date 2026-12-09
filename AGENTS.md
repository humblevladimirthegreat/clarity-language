# Ageben

Constructed language and tooling that encode psychologically useful distinctions into vocabulary and grammar (compassion / rationality / empowerment themes: gratitude, bias awareness, authentic choice). Unambiguous syntax supports computational tools; phonology aims to be easy to sing.

Always call the language **Ageben** (Clarity is a legacy name). Do not restate the English gloss from [`docs/grammar/introduction.md`](docs/grammar/introduction.md). The name is tied to the glasses root, [language-name.md](docs/meta/language-name.md). Grammar and in-scope editor blurbs show **only the current language**: current published spellings and current English names. No former-name notes or dual spellings, [present the current language only](docs/meta/grammar-docs.md#present-the-current-language-only).

**This file routes; it does not teach.** Never trust a form or meaning from memory or from this file, open the owning doc. What belongs here: [AGENTS.md policy](docs/meta/agents-md.md).

## Sources of truth

Each row names what the file owns. The file is the authority; this table is only a pointer.

### Grammar (learner-facing, `docs/grammar/`)

Stage pages sit in `beginner/`, `intermediate/`, or `advanced/` under `docs/grammar/`; locate one with `ls docs/grammar/*/NAME.md`. Within a band they are grouped into units, in `docs/grammar/.vitepress/lib/reading-order.ts`.

| Source | Owns |
|--------|------|
| `purpose.md` | Psychological purpose, limits, learner tour. Site home. |
| `introduction.md` | Name, design goals, learning path. |
| `clause.md` | **Source of truth** for one-clause grammar: role letters, default order, hosting; adjectives before the noun (`left-bound-adjectives.md`); leaving out who acts (`no-subject.md`); degree words (`very-and-slightly.md`); chaining (`longer-chains.md`). Other docs own their subsystems. |
| `phonology.md` | Phonology, rhythm and stress, thinking sounds; phonotactics, syllabic `l` (`phonotactics.md`); letter names (`letter-names.md`); voicing: singability, vowel pitch, speech edges, audible start (`singability.md`). |
| `word-endings.md` | Word endings, citation forms, greetings; proper names and titled phrases (`proper-names.md`); place-name roots (`place-name-roots.md`). |
| `pronouns.md` | Whole-stem resume, role pointers, special, and generic pronouns; resume, further: one sense of a root, cross-role recast (`resume-sense.md`); tag pronouns (`tag-pronouns.md`). |
| `topic.md` | Discourse topic, topic pronoun. |
| `plurality.md` | Plural, associative, address sets, clusivity; groups, further: collectives, each other, addressing several people (`collectives.md`). |
| `questions.md` | Yes/no and fill questions, polar particles; polar inventory, tags (`polar-inventory.md`). |
| `fill-ask-roles.md` | Fill-ask roles: how many items you list, blank in a dependent; what kind / when / where / whose / how / why (`fill-ask-jobs.md`). |
| `speech-moves.md` | Turns, vocatives, interjections, continue, speech acts, the reusable vowel series; firm and soft (`firm-soft.md`); turn words, further: doubled and stacked acts, commands to be in a state, describing a call, rhetorical questions, quizzes (`more-turn-words.md`); speech manner (`speech-manner.md`); tone marks, singling out a word (`tone-marks.md`). |
| `dependents.md` | Next-sentence grammar: subordinators; continue overview, sentence linkers, what carries past a period (`sentence-linkers.md`); hinges on a degree or a noun (`more-hinges.md`); stand-in vowels, pointing back (`stand-in-vowels.md`); lexicalized stand-ins (`stand-in-roles.md`); nested dependents (`nested-dependents.md`). |
| `relations.md` | Hosted relation catalog: likeness, exchange, proxy; of-relations (`of-relations.md`); exactly like (`exactly-like.md`); locative relations (`locative-relations.md`); whose, social ties (`social-ties.md`); as-of (`as-of.md`); same-role words: before, after, while, like (`same-role-words.md`). |
| `hooks.md` | Prefix-less hooks: inside the clause, discourse glue, extra-noun; stacked extra-noun (`extra-noun-hooks.md`); hooks inside the clause: hooks between phrases, parallel chains, hook detail, point back (`in-clause-hooks.md`); ranges, including ranges of numbers (`ranges.md`); abstract landmarks (`abstract-landmarks.md`); hook compounds, prefixes (`hook-compounds.md`); hooked joins (`hooked-joins.md`). |
| `discourse-hooks.md` | Opening a sentence with a hook (in fact, anyway), stacked hooks, other places these hooks sit; here, there, and somewhere (`here-there.md`). |
| `restrictors.md` | `/h/` / `/w/` restrictors, habitual, again; more occasions (`more-occasions.md`). |
| `joins.md` | Phrase and clause joins, fences, set vs rank; what a list word reaches: SHARED, respectively, fence nesting (`list-structure.md`); rank joins, everything but, in order (`rank-joins.md`); and/or, whole-list denial, set inventories (`set-joins.md`); a whole kind: universals, domains, bound tags (`universals-domains.md`); join limits, role grid (`join-limits.md`); named phrases (`named-phrases.md`). |
| `verb-and-stance-joins.md` | Joins on verbs and stances: verb-phrase, clause and stance joins; list verbs (`list-verbs.md`); join-relations (`join-relations.md`); clause sequence (`clause-sequence.md`). |
| `comparatives.md` | Comparatives, superlatives, equatives; ranking on any scale (`comparative-arity.md`); vague amounts (`vague-amounts.md`); stance bars (`stance-bars.md`). |
| `predication.md` | Classification, identity, lone object; how far a label reaches (`label-seams.md`); how a label holds: packaging, the same or basically the same (`label-reach.md`). |
| `causation.md` | if, only if, iff (condition hinges); fault (`fault.md`); because (`because-and-iff.md`); CAUSE, make (`cause.md`). |
| `sakes.md` | Sakes, met / unmet; ought for a sake (`ought-for-a-sake.md`); doing it for a sake: motive, attachment, whose stake (`for-a-sake.md`); bars: than planned, than usual, enough and too (`bars.md`). |
| `feelings.md` | Feelings: the six stacked urges, duration, whose stake, strength; speaker attitude; saying how you feel: body, label, feeling word, four urges (`how-you-feel.md`); permission, consent (`permission-consent.md`); thanks and sorry (`thanks-and-sorry.md`). |
| `intention.md` | Plan; try / fallback (`try.md`); want, saying you have decided (`want-and-decide.md`); ability / incapability, intention adverbs (`can-and-cant.md`). |
| `knowing.md` | MAY, live / memory; evidentiality (`evidentiality.md`); holder (`holder.md`); mood on one adjective (`universality.md`); dated channel (`dated-channel.md`); usually vs must (`usually-vs-must.md`). |
| `residue-and-former.md` | Residue / former; contrary to: plan, say words, channels, whose (`contrary-to.md`); it turns out (`mirative.md`); as if (`notional.md`); already / still / not yet / no longer (`already-still-yet.md`). |
| `word-reach.md` | How far a word reaches, closing Intermediate: reach sizes, earlier covers later and its exceptions, what gets into a box, whose a word is, what carries past a period and what ends it (synthesis; each rule's owning section teaches it). |
| `roles.md` | Role compounds; viewpoint laterals, landmark facing, gravity (`viewpoint.md`); role parts (`role-parts.md`). |
| `compounds.md` | Mid-word `x`, dictionary compounds; compound families (`compound-families.md`); conversation length (`conversation-length.md`); root tails (`root-tails.md`); tail suffixes (`tail-suffixes.md`). |
| `spans.md` | Span fences, asides; spans as words: mention, span nouns, `gl` spans, one of a title (`spans-as-words.md`); inside a quote: act words, topics (`quote-contents.md`); scope islands (`scope-islands.md`); editorial close, nesting (`span-nesting.md`). |
| `numbers.md` | Numerals; word shape, markers, endings, writing, letter codes (`number-markers.md`); number as verb, adverb, interjection, discourse, degree, stance (`number-roles.md`); end-relative, stacked markers (`stacked-markers.md`). |
| `digitless-exponents.md` | Digitless forms, exponents, a size without a count (hundreds, thousands), ambient magnitude, group separator; special values, just and soon, hyperbole, number as stance (`special-values.md`). |
| `measures-and-percent.md` | Measure phrases, percent, fractions; digit strings and time (`digit-strings.md`); initials (`initials.md`); rays, named ranges (`open-ranges.md`); generations: counting inside one level of a family or outline, kin (`generations.md`). |
| `numeric-derivation.md` | Numeric prefixes: number + `x` + root (advanced only); one rule, any free number body before `x`; tables for the limit bodies, quasi, the privative and `#0e`. |
| `review.md` | **Level reviews**: one `### Practice` per band (`review.md`, `review-intermediate.md`, `review-advanced.md`), last in each sidebar group; adds no forms and no words, [level reviews](docs/meta/translation-exercises.md#level-reviews). |
| `english.md` + `say-*.md` | **Saying it in Ageben** recipe track, keyed by English job. Outside stage order; stage pages never link to it, [recipe track](docs/meta/grammar-docs.md#recipe-track). New gap resolutions that add no form go here. |
| `claritish/` | **Claritish** on-ramp: closed Ageben words dropped into English, an intro page, eleven lessons, a bonus tone-marks lesson, a closing plug, a printable cheat sheet, an Anki flashcards download page, and a journal editor. Adds no forms; never links into the grammar except the closing page, [Claritish track](docs/meta/claritish-style.md#claritish-track). |
| `cheat-sheets/` | **Cheat Sheets** sidebar: one printable lookup page per subsystem, plus letter meanings (vowels, consonants) and Ageben → English; each row links to its owning section. Tables between `<!-- generated -->` markers come from the data via `npm run cheat-sheet-blocks -- --write`; never edit them by hand. Adds no forms, [cheat sheets](docs/meta/procedures/cheat-sheets.md#cheat-sheets). |
| `terminology.md` | English names for grammatical features. Teaching pages do not link into it except [How to learn](docs/grammar/introduction.md#how-to-learn). |

### Data

| Source | Owns |
|--------|------|
| `data/lexicon-published.csv` | Published roots: each has a concrete sense and usually an emoji or pictograph seed, [seeds](docs/meta/procedures/lexicon.md#seeds-concrete-senses-and-pictographs). PoS and ending applied at use time. The `core` column is the core vocabulary order, [core vocabulary](docs/meta/procedures/lexicon.md#core-vocabulary-column). `kind` and `shape` spell a root's tail, and `size` steers a five-letter root's middle vowel, [root tails](docs/meta/procedures/lexicon.md#root-tails). |
| `data/lexicon-compounds.csv` | Dictionary compounds without mid-word `x`, with the same `core` column. |
| `data/lexicon-overlays.csv` | Closed overlay inventory and the anchor that teaches each row, [overlay kinds](docs/meta/parser-pipeline.md#overlay-kinds). New overlays attach to an existing published row. |
| `data/closed-words.csv` | Closed function words with a fixed English reading (pronouns, sentence linkers, polar and stance words, act words), each with the anchor section that teaches it; the closed-words cheat sheet reads it, [cheat sheets](docs/meta/procedures/cheat-sheets.md#cheat-sheets). |
| `data/sound-names.csv` | Digit syllables and letter names for the flashcard set notes, with the checkpoint that unlocks each group; `npm test` checks it against the tables in `numbers.md` and `letter-names.md`, [digit and letter names](docs/meta/flashcards.md#sound-names). |
| `data/claritish-triggers.csv` | Journal editor cues: the English patterns each Claritish lesson's gap names, their exclusions, flow, placement, and mirror wording, [cues](docs/meta/claritish-editor-data.md#cues). |
| `data/claritish-flows.json` | Journal editor question flows and slash commands: each answer names a Claritish cheat sheet cell, never a spelling, [flows](docs/meta/claritish-editor-data.md#flows). |
| `data/claritish-words.csv` | Journal editor word lists the cues name as `@list`: the trait words a label names, the emotion words a feeling names, and the degree words between, [word lists](docs/meta/claritish-editor-data.md#word-lists). |
| `data/claritish-keywords.csv` | Sounds-like keywords for the Claritish drop-in stems and sakes: forms, English keyword, scene; shown in each lesson's Sounds like column and on the cards, [sounds-like keywords](docs/meta/claritish-style.md#sounds-like-keywords). |

### Editor notes (`docs/meta/`, not published)

| Source | Owns |
|--------|------|
| `grammar-docs.md` | Content and teaching policy for grammar pages, house cast, retie-safe writing, marking Ageben. |
| `doc-style.md` | Wording and voice. |
| `orientation-style.md` | Wording and voice for the two orientation pages, `purpose.md` and `introduction.md`. |
| `claritish-style.md` | The Claritish track (what it is, lesson shape, drop-ins, links, its cheat sheet, flashcards and journal editor), its wording and voice, the hyphenated English host, and what counts as a journal editor cue. |
| `claritish-editor-data.md` | File formats of the journal editor data: cue columns and pattern syntax, word lists, flow keys. |
| `flashcards.md` | Anki flashcard generator: packs and decks, unlocking and order, note types, overlay, ending, set and closed-word notes, keys and release tags, Claritish note rules, regenerating, the import check, publishing and data loaders. |
| `glosses.md` | Morph and free gloss rules. |
| `learning-levels.md` | Beginner / intermediate / advanced gates and the cross-doc path. |
| `translation-exercises.md` | Translation checkpoint policy. |
| `design-decisions.md` | Why a form or reading is deliberately absent, and rejected alternatives. Not a restatement of grammar pages; settled readings go on grammar pages, never here. |
| `unassigned-reserved.md` | Every spelling with no reading, marked open (no natural reading yet) or closed (by a design decision). Never linked from grammar pages. |
| `feature-criteria.md` | The test a psychological feature must pass to enter the language. |
| `language-name.md` | Why the name is Ageben. |
| `site-redirects.md` | Public URL remaps. |
| `releases.md` | Deploying the site: release tags, `npm run release`, the `release` branch, and the hook that keeps AI sessions from releasing. |
| `meta-docs.md` | What belongs on a meta page, a procedure, or an agent definition, and what goes to code, tests or tool output instead; engine pages, record files, where a new sentence goes, what the build checks. |
| `agents-md.md` | What belongs in this file. |
| `wizard-game.md` | Wizard sandbox engine (`src/game/`): what it reads from the docs, writing game content as morph gloss, and its checks. |
| `interpreter.md` | Interpreter (`src/interpret/`): reading terms, classification table, reader rules, links, discourse slots, boundaries, pair table, the log, matching, standing, statement kinds, evidence and labels, in force, action descriptions, the host contract, writing a host, knowledge views, which tools read readings and which the parse, equal readings, how to change it. |
| `solver.md` | Solver (`src/interpret/solve.ts`, `translate.ts`): adding a row, encoding, translation table (holders and say words; because, fault and contrary-to; MAY and *or* worlds), what stands, jobs, CLI. |
| `realizer.md` | Realizer (`src/realize/`) and round trip (`src/round-trip/`): meaning view, canonical choices, round trip (probes, reader fields), code, variants, gaps; `npm run round-trip`, `npm run spell-docs`, `npm run reader-fields`. |
| `ageben-spec.md` | Ageben Spec: software specs written in Ageben, the mapping, the `*.spec.ab` format, statement kinds, checks, `npm run spec` (`src/spec/`). |
| `mind-map.md` | Mind map: what the map never does, and the drawing rules by which a passage's readings become the collapsible tree. |
| `grammar-tables.md` | Grammar tables (`src/grammar/`): what a row holds and the functions that stay, the families with rows, statuses, cites and verdicts, positions and scopes, the tools (`grammar-rows`, `unassigned-rows`, `grammar-sets`, `class-row`, `solve-rows`, `engine-diff`, `rejection-of`), and how a change to a family with rows is made. |
| `code-layout.md` | Source file size limit and its lint, test hooks and shard balance, browser entries (no Node APIs in what the site bundles), splitting a file, `npm run deps`. |
| `optimization-ledger.md` | Every optimization applied from a retro, its watch and status, and the open opportunities. |
| `TODO.md` (root) | Planned revisions; fold into grammar docs as work proceeds. |

### Procedures (`docs/meta/procedures/`, not published)

Before doing one of these tasks, read its file in full, alone, with the Read tool, and follow it. Each file is the authority for its steps; nothing here restates them.

A **plan** is not an epic: a story, a part of a ready epic (`docs/backlog/epics/ready/`) or a lone story, becomes a plan (`docs/plans/ready/`, then `docs/plans/active/`) once it has a priority and is next in the product backlog, and a run builds the plan ([what a plan holds](docs/meta/procedures/planning.md#what-a-plan-holds)).

| Task | Read first |
|------|------------|
| Parse an Ageben sentence, work out what one means, search examples by construction, rewrite doc examples after a grammar change, find a form from an English cue, `grammar-check` after a parser rule change | `read-ageben.md` |
| English → Ageben suggestions, or changing and scoring the English helper | `english-helper.md` |
| Run a paid model eval of the English helper | `english-helper-eval.md` |
| Add, retitle, or respell a root or compound, move an overlay, edit `core`, number pegs | `lexicon.md`; when anything is respelled, also `retie.md` |
| Measure, peel, or move sittings and H3s | `restructure-sittings.md` |
| Add a cheat sheet, or change a sheet's tables or page breaks | `cheat-sheets.md` |
| Write or top up a checkpoint or level review, edit the drill allowlist | `drill-generation.md` |
| Write down an idea: a loose spec nobody has designed yet | `ideas.md` |
| Turn an idea into an epic, and a story into a plan: what each holds, cites, the Definition of Ready and of Done, phases and units, the plan section | `planning.md` |
| Conduct a plan as the session the user talks to: which decisions an agent may settle, workers, checks, commits, phases, resuming, consolidating. A worker running one unit skips it; its brief is complete | `conducting.md` |
| Run a whole plan in one session, only when the user asks: runner, conductors, phase budget check, agent decisions | `runs.md` |
| Write or edit a story, set an epic's or a story's priority, ask `npm run backlog -- next`, hold a refinement, turn down a story (`npm run backlog -- turn-down`), add a small follow-up (`docs/backlog/follow-ups.md`): the product backlog | `backlog.md` |
| Write or edit a standing epic and its refills, audit a refill's stories | `standing-epics.md` |
| Run the backlog's stories unattended with `npm run run-queue`, or watch and drive the runner from a local page with `npm run runner-ui`: starting, stopping and resuming, the settings file and the ceiling, stops | `queues.md` |
| Run one story in the cloud with `npm run run-story`: the routine, the launch, a held launch, the watcher and the landing | `cloud-runs.md` |
| Apply a retro's optimizations, or read or edit the optimization ledger | `optimizations.md` |

## Tooling notes

- Node ≥ 24 (see `.nvmrc`). Run any `.ts` script or probe that imports from `src/` with `npx --no-install tsx <file>`, never plain `node`: `src/` imports `.js` paths, which only `tsx` maps to the `.ts` files.
- Tests run with **`npm test`** (Node's built-in runner via `tsx --test`); one file with `npm test -- FILE`, one test with `--test-name-pattern=NAME` added. A hook refuses a bare `tsx --test` whose output reaches the transcript: a failed `assert.match` prints its whole input. `npm test` and `npm run build` end with a failure footer: each issue with `file:line`, the assertion or the fix, and the rule's `docs/meta/` anchor. Read it instead of rerunning; full output is in `tmp/logs/test-last.log` / `tmp/logs/build-last.log` (`BUILD_VERBOSE=1` prints it all). A test file registers `beforeEach` / `afterEach` inside a `describe`, never at its top level ([test hooks](docs/meta/code-layout.md#test-hooks)). Vitest is intentionally **not** installed, never run bare `npx vitest`. Use `npx --no-install <tool>` to check for a CLI; avoid bare `npx <tool>` for tools this repo does not depend on.
- Language design work goes through `introduction.md`, `purpose.md`, `clause.md` and the linked grammar docs (and `TODO.md` until absorbed). Do **not** treat any parser implementation as design authority until it matches the docs.
- **Parser changes ship with grammar changes:** a change to what the parser accepts, rejects, or how it reads a form lands in the same change as the grammar-doc edit that teaches it (the owning page, plus `unassigned-reserved.md` for a newly rejected spelling and `design-decisions.md` when the rejection has a reason beyond *no reading yet*). For a family whose rules are rows under `src/grammar/` (`grammar-tables.md`), the change is a row change with its regenerated views, and a rejected spelling's entry is its reservation row. Never change parser behavior without the matching grammar edit.
- **Interpreter rows:** when the parser gains a construction, state its classification key on its grammar row (`reads.classKey`, or `idKey` where another row states the key's class) from its owning grammar section in the same change ([classification table](docs/meta/interpreter.md#classification-table)); the coverage test fails on an id with no key.
- **Orthography invariants** ([phonology](/phonology)): `th` is one letter written with two characters, and there is no `t`. No hyphen after the PoS letter. Native text is unicase lowercase; capitals only inside foreign / opaque payloads ([spans](/spans)). Named reference is marked by ending, not case. Prefer published lexicon roots when the gloss matches.
- **Example sentences**: do not add a leading assertion turn to every example when it is omissible, see [clause.md](/clause) and [speech-moves.md](/speech-moves).
- **Learner name slot:** **`SELF`** is the reader's own name, only where the name is the form (greeting, conversation-length bid, self-introduction); plain *I* is not the slot: [first person](docs/meta/grammar-docs.md#house-cast). The site fills it ([`src/learner-name.ts`](src/learner-name.ts)).
- **Never by hand:** root spellings come from `npm run convert-word`, and a respelling goes through `retie-docs`, never a bulk replace ([lexicon editing](docs/meta/procedures/lexicon.md#respelling-a-row)). The realizer tables (`*.generated.ts`) come from `npm run realizer-tables -- --write`, never a hand edit ([the realizer's code](docs/meta/realizer.md#code)). Work out what an Ageben sentence means with `node scripts/parse.mjs --llm-prompt`, not by reading grammar pages ([reading Ageben](docs/meta/procedures/read-ageben.md#translating)). Count or list doc examples of a form or construction with `node scripts/find.mjs`, not grep ([searching by construction](docs/meta/procedures/read-ageben.md#find)). Rewrite the doc examples a grammar change breaks or changes (more than 5) with `find.mjs --from REV` and its edit flags, never by hand ([rewriting examples after a grammar change](docs/meta/procedures/read-ageben.md#rewrite-examples)).
- **Batch Ageben probes:** gather every form a task will cite, test, or propose, then check them in one `parse.mjs` call (and one `reading.mjs` call), not one call per question, [batch per task](docs/meta/procedures/read-ageben.md#parsing).
- **Quiet verification:** `npm run verify -- --baseline` saves the current build and test errors to `tmp/state/verify-baseline.json` (`--baseline --reuse` copies the last full verify's keys instead when only `docs/backlog/`, `docs/plans/` and `tmp/` changed since); `npm run verify` prints PASS/FAIL, only errors new since the baseline, and a resolved count; `--last` prints every new error of the last run again without building. `--allow-generate` counts checkpoint errors on allowlist **generate** rows as expected; `--fast` skips tests; `--changed` runs the checks inside a unit: changed pages and tests only (the whole corpus's `lint ageben` when checkpoint material changed), one job at a time; `--since REV` does the same for what a branch has committed since REV, so use `--since origin/main` after a commit or a rebase, never a full verify for a Markdown-only change. A scoped check runs `tsc` only when something other than Markdown changed and, outside a phase's units, the tests recorded as reading a changed doc (`npm run test-doc-reads` lists tests with no current record, `-- --write FILE…` records them). One heavy build (a full `verify`, `npm run build`, a full `npm test`, an `engine-diff` run that does not reuse its record, the queue runner's `npm ci` when a checkout's packages are out of step) runs at a time per conductor's checkout, about 2 minutes; a second there waits, a scoped check in that checkout or its unit worktrees waits for it, and it waits for their running scoped checks. Across every checkout of the clone (the main checkout, run worktrees, unit worktrees), at most `HEAVY_SLOTS` heavy builds (default 1) run at once; another waits for the first slot to free, and logs to `tmp/state/heavy-runs.jsonl`. A heavy build refuses to start inside a unit worktree: only the conductor runs one, in its own checkout. Full log in `tmp/logs/verify-last.log`.
- **Unit worktrees:** `npm run unit-worktree -- add|merge|remove|list|path <ID>…` runs a parallel unit in its own worktree under `tmp/worktrees/` (add, merge, remove, list, path; a run worktree's units are keyed `<run>.<ID>`, so a brief takes its path from `path`, never builds it), [a phase's units at once](docs/meta/procedures/conducting.md#running-with-subagents) (step 9).
- **Solver tooling:** `npm run sweep` is the translation accounting sweep (left readings by reason and key, `unused` by part key; `--save`, then `--diff` after a change; `--texts KEY …` lists the example texts behind a key). `npm run class-row -- KEY …` prints a part key's rows of the [classification table](docs/meta/interpreter.md#classification-table) with the grammar file and line that states each and its note, and `npm run solve-rows -- N …` a row of the [translation table](docs/meta/solver.md#translation-table). Never write a one-off script for either.
- **No prettier:** the repo has no prettier config, so prettier rewrites whole files in its default style and buries the edit. Match the surrounding code's formatting by hand; a hook (`scripts/hooks/deny-prettier.mjs`) denies any run of it.
- **JSON in `data/`:** edit by loading and saving, not by splicing lines, then run `npm run format-json`; the build checks it, [JSON format](docs/meta/claritish-editor-data.md#json-format).
- **Backlog and plans:** never link to a file under `docs/backlog/` or `docs/plans/` from anywhere; name it by filename in backticks, and cite an epic's or a lone story's section as `` `name.md#id` `` ([folders and links](docs/meta/procedures/conducting.md#folder-and-links)).
- **Moving files:** move or rename a tracked file with `git mv`, never by copying and deleting, so history follows it. Then fix every link and path literal to it in the same change.
- **Inbound links and page shape:** find links into a page or id with `npm run page-refs -- PAGE [--id ID]`, not grep; the build's `lint anchors` catches dead ones, and `retarget-id --page` takes `claritish/x.md`. Before renaming a heading id, reshaping a table, or rewording practice, read the page's generated read-by block, [read-by blocks](docs/meta/grammar-docs.md#read-by-blocks).
- **After editing Markdown** under `docs/grammar/`, run **`npm run build`**: no separate lint command. Other Markdown changes (`docs/meta/`, `docs/backlog/`, `docs/plans/`, root files, `.claude/agents/`) skip it; a broken link there is caught by the next build. The build checks emphasis syntax, forward links in stage pages (`npm run lint:forward-links`), wording rules (`npm run lint:prose`, [what the build checks](docs/meta/doc-style.md#what-the-build-checks)), Vue-illegal tags, proposal links, that Ageben in code spans parses and uses lexicon roots, morph glosses, checkpoint word banks and their core vocabulary, the terminology page, and dead URLs, details in [marking Ageben](docs/meta/grammar-docs.md#marking-ageben). Write `*a* / *b*`, not `*a*/*b*`; in bold text put forms in backticks only.
- **Commits made by AI:** commit before and after any tool's large `--write` so its diff stands alone, [fence automated rewrites](docs/meta/procedures/conducting.md#fence-automated-rewrites).
- **Files under `tmp/`** go in a tier folder, never at the top of `tmp/`. One-off scripts, probes and dry runs go in the session scratchpad, or `tmp/scratch/` when there is none; the build deletes anything there a week after its last write. Code builds these paths with `tmpPath()`; [`src/tmp-paths.ts`](src/tmp-paths.ts) owns the tiers and what each holds.
- **Large output:** when a result says *Output too large … saved to*, grep or slice the saved file; never read it whole. A script that can print a lot prints a summary on stdout and writes the full output to a file under `tmp/logs/` (via `tmpPath()`), naming the file in the summary; cap long lines with `clip()` from `scripts/lib/build-output.ts`. Before reading a long page or proposal, list its headings with line ranges (`npm run -s outline -- <file>`; on a `.ts` file it lists the declarations and class members, `--min-tokens N` keeps the big ones, and on a directory it lists files by size; `--exports` on a file or directory prints a code map: each file's header sentence, then one line per export with its doc comment's first sentence) and read the ranges you need, one file per call. A hook refuses a `cat` of more than 150 lines of Markdown under `docs/`. After a file you have read changes, read the change (`git diff`), not the file again. Run a repo-wide grep with `-l` or `-c` first.
- **Agent summaries first:** for a grammar section's rules, read its agent summary before its prose: `npm run -s outline -- --summaries` with a page, a directory, `--band NAME` or `--through PAGE` prints each heading's summary with its row block's `form` and `family` lines, in reading order. The build checks every summary form against its section ([agent summaries](docs/meta/grammar-docs.md#agent-summaries)). Read the prose only where the summary leaves a question open.
- **Splitting code:** before splitting or moving code across files, measure with `npm run deps`; move top-level declarations, or class methods as functions (`--method`), with `npm run move-decl`, never by hand ([code layout](docs/meta/code-layout.md#splitting-a-file)).
- **Delegated searches:** when a search would read more than about 15k tokens and you need only its conclusion (a repo-wide rename sweep, where a rule is implemented), give it to an `Explore` subagent and keep the answer; research whose answer is a written report (an audit, a survey) goes to a `researcher` subagent. Below that, read slices yourself. Why: [where the tokens go](docs/meta/procedures/planning.md#where-the-tokens-go).
- **End of run:** close a task (or a subagent's report) with a line or two naming anything that looked inefficient in the run, such as a large read, a rerun, or a search that went wide. Note it and move on; do not analyze it or propose fixes.
- **Bash permission classifier errors:** if a Bash call fails because the auto-mode classifier gave no verdict, retry the same call up to 5 times with exponential backoff (for example 1, 5, 25, 125, 625 seconds). If it still fails, stop working and tell the user. Do not switch to workarounds.

# Evaluating ideas

Dev effort is not a con against an idea. Weigh options by their effect on the end user, unless the implementation is risky (a new library, or something an AI might implement incorrectly). For example, needing to update many cross-references is not a downside of a new language feature. Legacy learners are also not a concern - we have no current speakers, so learners needing to unlearn a changed grammar is not a downside.

A second way to say the same thing is not a downside either. If a form is intuitive and would arise naturally, allow it; ban an intuitive form only for a stated cost ([design-decisions](docs/meta/design-decisions.md)).
