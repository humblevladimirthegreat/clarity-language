# Ageben

Constructed language and tooling that encode psychologically useful distinctions into vocabulary and grammar (compassion / rationality / empowerment themes: gratitude, bias awareness, authentic choice). Unambiguous syntax supports computational tools; phonology aims to be easy to sing.

Always call the language **Ageben** (Clarity is a legacy name). Do not restate the English gloss from [`docs/grammar/introduction.md`](docs/grammar/introduction.md). The name is tied to the glasses root, [language-name.md](docs/meta/language-name.md). Grammar and in-scope editor blurbs show **only the current language**: current published spellings and current English names. No former-name notes or dual spellings, [present the current language only](docs/meta/grammar-docs.md#present-the-current-language-only).

**This file routes; it does not teach.** Never trust a form or meaning from memory or from this file, open the owning doc. What belongs here: [AGENTS.md policy](docs/meta/agents-md.md).

## Sources of truth

Each row names what the file owns. The file is the authority; this table is only a pointer.

### Grammar (learner-facing, `docs/grammar/`)

Stage pages sit in `beginner/`, `intermediate/`, or `advanced/` under `docs/grammar/`; locate one with `ls docs/grammar/*/NAME.md`. Within a band they are grouped into units, in `docs/grammar/.vitepress/lib/reading-order.json`.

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
| `speech-moves.md` | Turns, vocatives, interjections, continue, speech acts, the reusable vowel series; firm and soft (`firm-soft.md`); turn words, further: doubled and stacked acts, commands to be in a state, describing a call, rhetorical questions, quizzes (`more-turn-words.md`); tone marks, singling out a word, speech manner (`tone-marks.md`). |
| `dependents.md` | Next-sentence grammar: subordinators; continue overview, sentence linkers, what carries past a period (`sentence-linkers.md`); hinges on a degree or a noun (`more-hinges.md`); stand-in vowels, pointing back (`stand-in-vowels.md`); lexicalized stand-ins (`stand-in-roles.md`); nested dependents (`nested-dependents.md`). |
| `relations.md` | Hosted relation catalog: likeness (exactly like), exchange, proxy; of-relations (`of-relations.md`); locative relations (`locative-relations.md`); whose, social ties (`social-ties.md`); as-of (`as-of.md`); same-role words: before, after, while, like (`same-role-words.md`). |
| `hooks.md` | Prefix-less hooks: inside the clause, discourse glue, extra-noun; stacked extra-noun, abstract landmarks (`extra-noun-hooks.md`); hooks inside the clause: hooks between phrases, parallel chains, hook detail, point back (`in-clause-hooks.md`); ranges, including ranges of numbers (`ranges.md`); hook compounds, prefixes (`hook-compounds.md`); hooked joins (`hooked-joins.md`). |
| `discourse-hooks.md` | Opening a sentence with a hook (in fact, anyway), stacked hooks, other places these hooks sit; here, there, and somewhere (`here-there.md`). |
| `restrictors.md` | `/h/` / `/w/` restrictors, habitual, again; more occasions (`more-occasions.md`). |
| `joins.md` | Phrase and clause joins, fences, set vs rank; what a list word reaches: SHARED, respectively, fence nesting (`list-structure.md`); rank joins, everything but, in order (`rank-joins.md`); and/or, whole-list denial, set inventories, named phrases (`set-joins.md`); a whole kind: universals, domains, bound tags (`universals-domains.md`); join limits, role grid (`join-limits.md`). |
| `verb-and-stance-joins.md` | Joins on verbs and stances: verb-phrase, clause and stance joins; list verbs (`list-verbs.md`); join-relations (`join-relations.md`); clause sequence (`clause-sequence.md`). |
| `comparatives.md` | Comparatives, superlatives, equatives; ranking on any scale (`comparative-arity.md`); vague amounts (`vague-amounts.md`); stance bars (`stance-bars.md`). |
| `predication.md` | Classification, identity, lone object; how far a label reaches (`label-seams.md`); how a label holds: packaging, the same or basically the same (`label-reach.md`). |
| `causation.md` | if, only if, iff (condition hinges); fault (`fault.md`); because (`because-and-iff.md`); CAUSE, make (`cause.md`). |
| `sakes.md` | Sakes, met / unmet; ought for a sake (`ought-for-a-sake.md`); doing it for a sake: motive, attachment, whose stake (`for-a-sake.md`); bars: than planned, than usual, enough and too (`bars.md`). |
| `feelings.md` | Feelings: the six stacked urges, duration, whose stake, strength; speaker attitude; saying how you feel: body, label, feeling word, four urges (`how-you-feel.md`); permission, consent (`permission-consent.md`); thanks and sorry (`thanks-and-sorry.md`). |
| `intention.md` | Plan; try / fallback (`try.md`); want, saying you have decided (`want-and-decide.md`); ability / incapability, intention adverbs (`can-and-cant.md`). |
| `knowing.md` | MAY, live / memory; evidentiality (`evidentiality.md`); holder (`holder.md`); mood on one adjective (`mood-on-one-adjective.md`); dated channel (`dated-channel.md`); usually vs must (`usually-vs-must.md`). |
| `residue-and-former.md` | Residue / former; contrary to: plan, say words, channels, whose (`contrary-to.md`); it turns out (`mirative.md`); as if (`notional.md`); already / still / not yet / no longer (`already-still-yet.md`). |
| `word-reach.md` | How far a word reaches, closing Intermediate: reach sizes, earlier covers later and its exceptions, what gets into a box, whose a word is, what carries past a period and what ends it (synthesis; each rule's owning section teaches it). |
| `roles.md` | Role compounds; viewpoint laterals, landmark facing, gravity (`viewpoint.md`); role parts (`role-parts.md`). |
| `compounds.md` | Mid-word `x`, dictionary compounds; compound families (`compound-families.md`); conversation length (`conversation-length.md`); root tails (`root-tails.md`); tail suffixes (`tail-suffixes.md`). |
| `spans.md` | Span fences, asides; spans as words: mention, span nouns, `gl` spans, one of a title (`spans-as-words.md`); inside a quote: act words, topics (`quote-contents.md`); scope islands (`scope-islands.md`); editorial close, nesting (`span-nesting.md`). |
| `numbers.md` | Numerals; word shape, markers, endings, writing, letter codes (`number-markers.md`); number as verb, adverb, interjection, discourse, degree, stance (`number-roles.md`); end-relative, stacked markers (`stacked-markers.md`). |
| `digitless-exponents.md` | Digitless forms, exponents, a size without a count (hundreds, thousands), group separator; special values, just and soon, hyperbole, number as stance (`special-values.md`). |
| `measures-and-percent.md` | Measure phrases, percent, fractions; digit strings and time (`digit-strings.md`); initials (`initials.md`); rays, named ranges (`open-ranges.md`); generations: counting inside one level of a family or outline, kin (`generations.md`). |
| `numeric-derivation.md` | Numeric prefixes: number + `x` + root (advanced only); one rule, any free number body before `x`; tables for the limit bodies, quasi, the privative and `#0e`. |
| `review.md` | **Level reviews**: one `### Practice` per band (`review.md`, `review-intermediate.md`, `review-advanced.md`), last in each sidebar group; adds no forms and no words, [level reviews](docs/meta/translation-exercises.md#level-reviews). |
| `english.md` + `say-*.md` | **Saying it in Ageben** recipe track, keyed by English job. Outside stage order; stage pages never link to it, [recipe track](docs/meta/grammar-docs.md#recipe-track). New gap resolutions that add no form go here. |
| `claritish/` | **Claritish** on-ramp: closed Ageben words dropped into English, taught in lessons with a cheat sheet, flashcards and a journal editor. Adds no forms; never links into the grammar except the closing page, [Claritish track](docs/meta/claritish-style.md#claritish-track). |
| `cheat-sheets/` | **Cheat Sheets** sidebar: one printable lookup page per subsystem, plus letter meanings (vowels, consonants) and Ageben → English; each row links to its owning section. Tables between `<!-- generated -->` markers come from the data via `npm run cheat-sheet-blocks -- --write`; never edit them by hand. Adds no forms, [cheat sheets](docs/meta/procedures/cheat-sheets.md#cheat-sheets). |
| `terminology.md` | English names for grammatical features. Teaching pages do not link into it except [How to learn](docs/grammar/introduction.md#how-to-learn). |

### Data

| Source | Owns |
|--------|------|
| `data/lexicon-published.csv` | Published roots: each has a concrete sense and usually an emoji or pictograph seed, [seeds](docs/meta/procedures/lexicon.md#seeds-concrete-senses-and-pictographs). PoS and ending applied at use time. The `core` column is the core vocabulary order, [core vocabulary](docs/meta/procedures/lexicon.md#core-vocabulary-column). `kind` and `shape` spell a root's tail, and `size` steers a five-letter root's middle vowel, [root tails](docs/meta/procedures/lexicon.md#root-tails). |
| `data/lexicon-compounds.csv` | Dictionary compounds without mid-word `x`, with the same `core` column. |
| `src/grammar/forms/` | Form tables: every closed spelling set the two inventory CSVs do not hold, one table per set, each member with its job, which the engines read it by, [inventories](docs/meta/form-tables.md#inventories). |
| `data/lexicon-overlays.csv` | Closed overlay inventory and the anchor that teaches each row, [overlay kinds](docs/meta/parser-pipeline.md#overlay-kinds). New overlays attach to an existing published row. |
| `data/closed-words.csv` | Closed function words with a fixed English reading (pronouns, sentence linkers, polar and stance words, act words), each with the anchor section that teaches it; the closed-words cheat sheet reads it, [cheat sheets](docs/meta/procedures/cheat-sheets.md#cheat-sheets). |
| `data/sound-names.csv` | Digit syllables and letter names for the flashcard set notes, with the checkpoint that unlocks each group; `npm test` checks it against the tables in `numbers.md` and `letter-names.md`, [digit and letter names](docs/meta/flashcards.md#sound-names). |
| `data/claritish-triggers.csv` | Journal editor cues: the English patterns each Claritish lesson's gap names, their exclusions, flow, placement, and mirror wording, [cues](docs/meta/claritish-editor-data.md#cues). |
| `data/claritish-flows.json` | Journal editor question flows and slash commands: each answer names a Claritish cheat sheet cell, never a spelling, [flows](docs/meta/claritish-editor-data.md#flows). |
| `data/claritish-words.csv` | Journal editor word lists the cues name as `@list`: the trait words a label names, the emotion words a feeling names, and the degree words between, [word lists](docs/meta/claritish-editor-data.md#word-lists). |
| `data/claritish-keywords.csv` | Sounds-like keywords for the Claritish drop-in stems and sakes: forms, English keyword, scene; shown in each lesson's Sounds like column and on the cards, [sounds-like keywords](docs/meta/claritish-style.md#sounds-like-keywords). |
| `data/job-frequency.csv` | Frequency estimates of the design search: one row per classification key, its rate per 1,000 sentences with the run's lowest and highest, written by the paid run `npm run job-frequency`, [frequency](docs/meta/design-search.md#frequency). |
| `data/design-search-pins.json` | Pins of the design search: what no candidate may move, each with its `why`, [pins](docs/meta/design-search.md#pins). |
| `data/design-search-backtest.json` | Backtest tags of the design search: each entry under *Rejected alternatives* of `design-decisions.md` tagged `measurable`, `aims` or `not encodable`, a `measurable` one with its chosen and rejected candidates, [backtest](docs/meta/design-search.md#backtest). |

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
| `grammar-exceptions.md` | Every exception a grammar row states to its own rule, generated from the rows by `npm run grammar-exceptions`. |
| `feature-criteria.md` | The test a psychological feature must pass to enter the language. |
| `language-name.md` | Why the name is Ageben. |
| `site-redirects.md` | Public URL remaps. |
| `releases.md` | Deploying the site: release tags, `npm run release`, the `release` branch, and the hook that keeps AI sessions from releasing. |
| `meta-docs.md` | What belongs on a meta page, a procedure, or an agent definition, and what goes to code, tests or tool output instead; engine pages, record files, where a new sentence goes, what the build checks. |
| `agents-md.md` | What belongs in this file. |
| `wizard-game.md` | Wizard sandbox engine (`src/game/`): what it reads from the docs, writing game content as morph gloss, the world as an application (its tools and queries) and as a pack of the knowledge store, and its checks. |
| `interpreter.md` | Interpreter (`src/interpret/`): reading terms, classification table, reader rules, how every word is accounted for, links, discourse slots, boundaries, pair table, the log, matching, standing, statement kinds, evidence and labels, in force, action descriptions, which tools read readings and which the parse, equal readings, how to change it; hosts and knowledge views (`interpreter-hosts.md`). |
| `solver.md` | Solver (`src/interpret/solve.ts`, `translate.ts`): adding a row, the word test, encoding, translation table (holders and say words; because, fault and contrary-to; MAY and *or* worlds), what stands, CLI; jobs (`solver-jobs.md`). |
| `truth-check.md` | Checks of the solver's answers: the truth check (`src/truth-check/`), a `truth` on a row, pairs of rules, known wrong answers, when to run it; the laws (`src/solver-laws/`). |
| `realizer.md` | Realizer (`src/realize/`) and round trip (`src/round-trip/`): meaning view, canonical choices, code, variants, gaps; probes, reader fields (`round-trip.md`); `npm run round-trip`, `npm run spell-docs`, `npm run reader-fields`. |
| `ageben-spec.md` | Ageben Spec: software specs written in Ageben, the mapping, the `*.spec.ab` format, statement kinds, checks, `npm run spec` (`src/spec/`). |
| `ageben-plan.md` | Ageben Plan (`src/plan/`): plans written in Ageben, what a plan may hold, the plan reader, its refusals, what a method may hold and why none uses itself, why every plan ends, the state machine a plan makes, the most calls it can make. |
| `plan-executor.md` | Plan executor (`src/plan/`, `npm run plan`): the rehearsal of a plan, what it shows for each step and what it can't know, the code a plan is approved by, what a plan was made from and when that refuses it, the clock times of its waits, the driver that runs it, permission during a run, checked results, looking for the plan's goal at the end, stopping and going on later, plans over a folder of files, the record and the run's log in Ageben, the command. |
| `plan-planner.md` | Plan planner (`src/plan/`): looking ahead, which is trying a step on a trial copy of the facts (whether its needs hold, the copy after it), how a copy changes by the rule lines, what a fact of a copy is, the first copy (what the applications answer and a log says, and which is right), the search for the steps, which way it takes when several work, how it uses methods, standing instructions, a goal about every one of a set, a folder of files, a plan's text, what *no plan* means, how a copy and a plan are held to the wizard's world, `npm run plan -- make`. |
| `agent-permissions.md` | Agent permissions: an Ageben log as an agent's permission state, the check's input and output, the act and its action classes, the verdict table, the silence setting, the question to ask, read-back questions, the state as one text, `npm run permissions` (`src/agent/permissions/`). |
| `generic-ui.md` | Generic UI (`src/generic-ui/`): Ageben text that calls any application's functions, with no verbs of its own: manifests and the binding file, values and handles, a role the command describes and one query finds, two applications with one act (narrowing, then asking which), a set that its holder says, what each statement kind does, the gate on a person's command and on that query, foreseeing a step. |
| `generic-ui-adapters.md` | Generic UI adapters: how the host reaches an application, over the Model Context Protocol or in process; the stub servers, the filesystem server. |
| `structural-search.md` | Structural search (`src/search/`): an Ageben query over passages, its matches grouped by standing; what it never does, the result, the headings and their order, filters and counts, where it runs (`ask --grouped`), the grammar's examples as its second corpus. |
| `knowledge-store.md` | Knowledge store (`src/knowledge/`, `data/packs/`): facts, rules, tools, methods and policies as entries in morph gloss, the entry format, the typing table, packs and their files, the sidecar, the core pack and the review of a pack's roots against it, the taxonomy, an entry's hash and its versions, names on hashes, what uses an entry, the root index, candidates, a goal's slice and the rule map, run logs, derived results, the proposed layer, who confirms an entry and how, the admission gate. |
| `mind-map.md` | Mind map: what the map never does, and the drawing rules by which a passage's readings become the collapsible tree. |
| `argument-map.md` | Argument map (`src/argument/`): an exchange between two people and its text, what each person holds, when two claims are the same, the lists of where they agree and differ, the crux, open steps, the note to a turn's writer, the sake question, how an exchange ends, `npm run argument`. |
| `structure-highlighting.md` | Structure highlighting (`src/highlight/`): what it never does, the marks (join and clause fences, topic stretches, pronoun links) and where each comes from, word positions, `npm run highlight`; on grammar pages: which spans the build marks, one passage per blockquote, the markup and how the theme draws it; on the Inspect page: the browser path, a sentence that fails, the marks inside each word's box. |
| `design-search.md` | Design search (`scripts/design-search.ts`, `scripts/lib/design-search/`): the cost terms and their order, *not searchable* families, improvement and trade, the candidate file, frequency and robustness, the form space and its cell states, dimensions, pins, the Clingo program and its hard constraints, holes, the moves (the four it searches, the program's shape, the neighbourhood and its split, the loop with the oracle's check, the lists), the backtest and its tags, the audit (its passes, removing an exception, the report, ids and what is new), gaps, structural moves, feature mode (its routes, how each is found and confirmed, their order), building a candidate (`--build`, searched and structural), the dossier, the spending guard. |
| `grammar-tables.md` | Grammar tables (`src/grammar/`), the design authority: what a row holds and the functions that stay, the families with rows, statuses, cites and verdicts, section stamps, positions and scopes, claims (a page's sentence tried on every word it speaks of), the tools (`grammar-rows`, `unassigned-rows`, `grammar-sets`, `class-row`, `solve-rows`, `engine-diff`, `rejection-of`), how a change to a family with rows is made, and settling a difference between a page and an engine. |
| `form-tables.md` | Form tables (`src/grammar/forms/`, `src/forms/`): where every closed spelling is written, jobs, the code table and its types, the boundary (which code may read letters), the word grammar and what is generated in it. |
| `shape-rows.md` | Shape rows: the terms a word's shape is stated in, and the rows the word grammar's structural rules are generated from. |
| `forms-drill.md` | The forms drill (`npm run forms -- --drill`): what it measures, how it trades a set's members, its baseline. |
| `code-layout.md` | Source file size limits, failing loudly, workarounds and their markers, browser entries (no Node APIs in what the site bundles), splitting a file, `npm run deps`. |
| `hygiene-checks.md` | Checks whose findings block nothing (every size limit, repeated code, code smells): `npm run hygiene`, which nothing runs on its own, what belongs there, adding a check. |
| `full-check.md` | Checks too slow for a build (the whole truth check, the laws, a build with no cache): `npm run full-check`, which nothing runs on its own, what belongs there, the passes, finding the merge that broke one, adding or moving a check. |
| `testing.md` | Writing tests: test hooks and shard balance, lean tests, the test cost budget and its warnings. |
| `.runner/node_modules/story-runner/docs/project-settings.md` | The project's settings (`.runner/project.json`), the queue runner's facts about this repo: each setting with its default, starting a project (`init`, `doctor`), the checks and when each runs, placeholders, what a check may write as its result, adding, renaming or dropping a setting. |
| `model-providers.md` | One-shot model calls (`scripts/lib/models/`): the provider interface, `models.json`, tiers and aliases, prices, adding a provider, `npm run models`. |
| `.runner/node_modules/story-runner/docs/model-words.md` | The words that name the model of an agent session of the queue runner: tiers and aliases, `modelOverrides`. |
| `.runner/node_modules/story-runner/docs/run-recordings.md` | Recorded runs of the queue runner (`.runner/node_modules/story-runner/src/lib/run-recordings/`): the file format and its schema, events and acts, how a replay goes, marking a known fault, the scenes and what none covers, real runs from the store, `npm run record-runs`. |
| `optimization-ledger.md` | Every optimization applied from a retro to this repo's own files, its watch and status, and the open opportunities. One that changed the queue runner is in the runner's repository. |
| `TODO.md` (root) | The user's planned revisions. Agents read it and never edit it unasked. |

### Procedures (`docs/meta/procedures/`, and the queue runner's in `.runner/node_modules/story-runner/docs/`, not published)

Before doing one of these tasks, print its page's task table with `npm run -s procedure -- NAME` (the file's name without `.md`), then your task's sections with `npm run -s procedure -- NAME TASK`, and follow what they print: on the queue runner's pages, which hold for any project, it adds this project's rules (`.runner/rules/`). Each call ends with the sections it left out; pull one with `NAME#ID` when a step sends you to it. Each page is the authority for its steps; nothing here restates them.

No plan is written ahead: once a story (a part of a ready epic in `docs/backlog/epics/`, or a lone story) has a priority and is next in the product backlog, **phase owners** build it, each phase one session. Each owner works from the story and its **handoff** (`docs/plans/active/<id>.md`), the one file a phase passes to the next ([how a story is built](.runner/node_modules/story-runner/docs/planning.md#what-a-plan-holds)).

| Task | Page |
|------|------|
| Reading Ageben: parsing, meaning, doc examples by construction, a form from an English cue, `grammar-check` | `read-ageben.md` |
| English → Ageben suggestions, or changing and scoring the English helper | `english-helper.md` |
| Run a paid model eval of the English helper | `english-helper-eval.md` |
| Run the paid fresh-reader test (a model predicts from a section what the parser accepts) or the paid guess test (readers never told what a form means say what they take it for) | `fresh-reader.md` |
| Run a design search audit or `--gaps` and read its report, write a feature spec and read its routes, build the audit's top candidates and write one up as a dossier, run the paid frequency estimates, or estimate a job not yet in the language | `design-search.md` |
| Add, retitle, or respell a root or compound, move an overlay, edit `core`, number pegs | `lexicon.md`; when anything is respelled, also `retie.md` |
| Measure, peel, or move sittings and H3s | `restructure-sittings.md` |
| Add a cheat sheet, or change a sheet's tables or page breaks | `cheat-sheets.md` |
| Write or top up a checkpoint or level review, edit the drill allowlist | `drill-generation.md` |
| Write down an idea: a loose spec nobody has designed yet | `ideas.md` |
| Epics and stories: what each holds, the Definition of Ready and of Done, sizing in phases, the leaf cap | `planning.md` |
| Owning a phase of a story, in a run or as the session the user talks to: the work map, leaves, open decisions, checks, commits, the handoff, resuming. A leaf's worker skips it; its prompt is complete | `conducting.md`, with `decisions.md` (open decisions, their classes) and `final-phase.md` (the cut at the phase cap) |
| A whole story in one session, only when the user asks: launching each phase owner, phase reports | `runs.md` |
| A whole story built in this session's own context, with no phases (a session build), only when the user asks: everything the runner does for it | `session-builds.md` |
| The product backlog: stories, priorities, which story is next, refinement, turning down, follow-ups | `backlog.md`, with `refinement.md` (the refinement sitting, closing an epic, reviewing agent decisions) and `backlog-store.md` (the store and its doctor) |
| Write or edit a standing epic and its refills, audit a refill's stories | `standing-epics.md` |
| The backlog's stories unattended: the runner (`npm run run-queue`), its local page (`npm run runner-ui`), its settings, the ceiling, stops | `queues.md`, with `runner-ui.md`, `driver-session.md` (the session transport), `stops.md` (cuts and parks too) and `slots.md` (stories at once) |
| One story in the cloud with `npm run run-story` | `cloud-runs.md` |
| Measure another way of building a story against a run that built it: base, isolation, prompt, leak check, comparison | `implementation-experiments.md` |
| Apply a retro's optimizations, or read or edit the optimization ledger | `optimizations.md` |

## Tools and commands

- Node ≥ 24 (see `.nvmrc`). Run any `.ts` script or probe that imports from `src/` with `npx --no-install tsx <file>`, never plain `node` (`src/` imports `.js` paths, which only `tsx` maps to `.ts`), from `tmp/scratch/` with relative imports, never the scratchpad.
- Tests run with **`npm test`** (`--help` for flags), not a bare `tsx --test`, `npx vitest` (not installed) or `npx <tool>` for a tool the repo does not depend on; read the failure footer of `npm test` and `npm run build` instead of rerunning.
- **Never by hand:** root spellings come from [`npm run convert-word`](docs/meta/procedures/lexicon.md#respelling-a-row) and a respelling from `retie-docs`, a closed form's respelling from the map of [`npm run forms -- --map REV`](docs/meta/procedures/retie.md#closed-forms) and `retie-docs -- --forms`, a fragment's tag from [`npm run forms -- --tag-fragments --write`](docs/meta/grammar-docs.md#retie-safe-writing) (or its `--apply FILE` for a tag you pick from its candidates), the realizer tables from [`npm run realizer-tables -- --write`](docs/meta/realizer.md#code), a sentence's meaning from [`node scripts/parse.mjs --llm-prompt`](docs/meta/procedures/read-ageben.md#translating), and a count, list or rewrite (more than 5) of doc examples from [`node scripts/find.mjs`](docs/meta/procedures/read-ageben.md#find).
- **Batch Ageben probes:** gather every form a task will cite, test, or propose, then check them in one `parse.mjs` call (and one `reading.mjs` call), not one call per question, [batch per task](docs/meta/procedures/read-ageben.md#parsing).
- **Quiet verification:** `npm run verify` prints only the errors new since its `--baseline`; check a cluster or a leaf with `--changed` and leave a committed branch's check to its landing ([rebasing onto main](.runner/node_modules/story-runner/docs/conducting.md#rebasing-onto-main)), never a full verify for a Markdown-only change (`--help`).
- **Landing a branch:** a session's own branch lands with `npm run land` in its worktree, everything committed and in the background, never with a rebase, a verify and a `git merge` of its own (`--help`; [a session's own branch](.runner/node_modules/story-runner/docs/conducting.md#rebasing-onto-main)).
- **Unit worktrees:** a leaf runs in its own worktree from `npm run unit-worktree -- add <ID>`, and its prompt takes that path from `unit-worktree -- path <ID>`, never builds it (`--help`; [leaves and specialists](.runner/node_modules/story-runner/docs/conducting.md#running-with-subagents)).
- **Design search:** `npm run design-search -- --audit` reads the grammar as it stands and recommends changes in one ranking, unpaid and with no input, [audit](docs/meta/design-search.md#audit); `npm run design-search -- --cost` prints what the grammar costs, per term in order and never summed, for the whole language and each family (`--family`), or a candidate before and after (`--candidate FILE`), [cost](docs/meta/design-search.md#cost); `npm run design-search -- --feature FILE` returns the ways to implement the feature a spec names, cheapest first, [feature mode](docs/meta/design-search.md#feature).
- **Solver tooling:** use `npm run sweep` (`--help`), `npm run class-row` and `npm run solve-rows` ([tools](docs/meta/grammar-tables.md#tools)), never a one-off script, for the accounting sweep, the [classification table](docs/meta/interpreter.md#classification-table) and the [translation table](docs/meta/solver.md#translation-table). Otherwise extend an existing script, never write a parallel one.
- **Shell:** zsh: an unquoted `$VAR` of several paths is one argument.
- **No prettier** (no config; a hook denies it): match the surrounding formatting by hand.
- **JSON in `data/`:** edit by loading and saving, not by splicing lines, then run `npm run format-json`; the build checks it, [JSON format](docs/meta/claritish-editor-data.md#json-format).
- **Inbound links and page shape:** list links into a page or id with `npm run page-refs -- PAGE [--id ID]`, not grep, and read a grammar page's read-by block before renaming a heading id, reshaping a table or rewording practice ([read-by blocks](docs/meta/grammar-docs.md#read-by-blocks)).
- **After editing Markdown** under `docs/grammar/`, run **`npm run build`**, which has no separate lint command; other Markdown skips it ([marking Ageben](docs/meta/grammar-docs.md#marking-ageben)). Write `*a* / *b*`, not `*a*/*b*`; in bold text put forms in backticks only.
- **Files under `tmp/`** go in a tier folder, and one-off scripts, probes and dry runs in the session scratchpad or `tmp/scratch/`; code builds the paths with `tmpPath()` ([`src/tmp-paths.ts`](src/tmp-paths.ts)).
- **Large output:** grep or slice a file that a result says was saved as *Output too large*, list a long page's headings with `npm run -s outline -- <file>` (`--help` for flags) and read only the ranges you need, read a changed file's `git diff` instead of the file, and run a repo-wide grep with `-l` or `-c` first; a script's own output follows [script output](docs/meta/code-layout.md#script-output).
- **Agent summaries first:** for a grammar section's rules, read its agent summary (`npm run -s outline -- --summaries`; its scopes in `outline --help`), and its prose only where the summary leaves a question open ([agent summaries](docs/meta/grammar-docs.md#agent-summaries)).
- **Splitting code:** before splitting or moving code across files, measure with `npm run deps`; move top-level declarations, or class methods as functions (`--method`), with `npm run move-decl`, never by hand ([code layout](docs/meta/code-layout.md#splitting-a-file)).
- **Delegated searches:** when a search would read more than about 15k tokens and you need only its conclusion (a repo-wide rename sweep, where a rule is implemented), give it to an `Explore` subagent and keep the answer; research whose answer is a written report (an audit, a survey) goes to a `researcher` subagent. When the question turns on this conversation (what the user ruled out, choices already settled) and your context is well under the threshold, fork instead of briefing `Explore`; never fork for edits outside a worktree, nor for a specialist that needs a fresh context. Below that, read slices yourself. Why: [where the tokens go](.runner/node_modules/story-runner/docs/planning.md#where-the-tokens-go).
- **Bash permission classifier errors:** if a Bash call fails because the auto-mode classifier gave no verdict, retry it up to 5 times with backoff (1, 5, 25, 125, 625 s); if it still fails, stop and tell the user, with no workaround.

## Working rules

- **The grammar rows are the design authority** (`src/grammar/`, [grammar tables](docs/meta/grammar-tables.md)): language design work is a row change, made with the page that teaches it, through `introduction.md`, `purpose.md`, `clause.md` and the linked grammar docs (and `TODO.md` until absorbed). A page or an engine that differs from a row is settled on the row, [settling a difference](docs/meta/grammar-tables.md#settling).
- **Parser changes ship with grammar changes:** a change to what the parser accepts, rejects, or how it reads a form lands in the same change as the grammar-doc edit that teaches it, plus `unassigned-reserved.md` for a newly rejected spelling and `design-decisions.md` when the rejection has a reason beyond *no reading yet* ([a family with rows](docs/meta/grammar-tables.md#changing)).
- **Interpreter rows:** when the parser gains a construction, state its classification key on its grammar row (`reads.classKey`, or `idKey` where another row states the key's class) from its owning grammar section in the same change ([classification table](docs/meta/interpreter.md#classification-table)); the coverage test fails on an id with no key.
- **Orthography invariants** ([phonology](/phonology)): `th` is one letter written with two characters, and there is no `t`. No hyphen after the PoS letter. Native text is unicase lowercase; capitals only inside foreign / opaque payloads ([spans](/spans)). Named reference is marked by ending, not case. Prefer published lexicon roots when the gloss matches.
- **Example sentences** carry no leading assertion turn when it is omissible ([clause.md](/clause), [speech-moves.md](/speech-moves)).
- **Learner name slot:** **`SELF`** is the reader's own name, only where the name is the form (greeting, conversation-length bid, self-introduction); plain *I* is not the slot: [first person](docs/meta/grammar-docs.md#house-cast). The site fills it ([`src/learner-name.ts`](src/learner-name.ts)).
- **`TODO.md` is the user's:** never edit it, nor fold an item out of it, without the user's explicit go-ahead for that edit; log a grammar gap as a [follow-up](.runner/node_modules/story-runner/docs/backlog.md#follow-ups) and a speculative feature as an [idea](.runner/node_modules/story-runner/docs/ideas.md) instead.
- **Backlog and plans:** never link to a file under `docs/backlog/` or `docs/plans/` from anywhere; name it by filename in backticks, and cite an epic's or a lone story's section as `` `name.md#id` `` ([folders and links](.runner/node_modules/story-runner/docs/conducting.md#folder-and-links)).
- **A workaround is a finding:** when you shape code around what a function of ours does to its caller, fix the function or log it before you commit, and mark the workaround `// works around: <file>#<name>: <what it does>`; the build fails on a second one for the same function, [workarounds](docs/meta/code-layout.md#workarounds).
- **Moving files:** `git mv` a tracked file to move or rename it, and fix every link and path literal to it in the same change.
- **The queue runner is another repository's:** it is installed in `.runner/node_modules/story-runner/`, which nobody edits. Change it in a clone of its repository, push, then run `npm run update` here ([the runner's edge](docs/meta/code-layout.md#runner-edge)).
- **Beside the runner:** before the first edit, read `npm run -s run-queue -- --status`; while it says `running`, make every change in a worktree and land it with `npm run land` when done, never edit the main checkout (changes only under `docs/` outside `docs/grammar/` excepted, committed as soon as their checks pass), [a session beside the runner](.runner/node_modules/story-runner/docs/queues.md#beside-the-runner).
- **Commits made by AI:** commit your own work unasked, staging only your paths (never `git add -A` or `-a`), and before and after any tool's large `--write` so its diff stands alone, [fence automated rewrites](.runner/node_modules/story-runner/docs/conducting.md#fence-automated-rewrites).
- **End of run:** close a task (or a subagent's report) with a line or two naming anything that looked inefficient (a large read, a rerun, a search that went wide). Note it, without analysis or fixes.

# Evaluating ideas

Dev effort is not a con against an idea. Weigh options by their effect on the end user, unless the implementation is risky (a new library, or something an AI might implement incorrectly). For example, needing to update many cross-references is not a downside of a new language feature. Legacy learners are also not a concern - we have no current speakers, so learners needing to unlearn a changed grammar is not a downside.

A second way to say the same thing is not a downside either. If a form is intuitive and would arise naturally, allow it; ban an intuitive form only for a stated cost ([design-decisions](docs/meta/design-decisions.md)).
