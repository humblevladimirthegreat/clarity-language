# Design search

The design search is a helper that measures what the grammar costs a learner and a speaker, and later proposes better slots for its forms. It changes no form and no reading: what it finds reaches the language only as an idea the user decides on. Its command is `npm run design-search`, and its code is `scripts/design-search.ts` with its library in `scripts/lib/design-search/`. It takes one mode at a time:

- `--cost` prints the [cost](#cost) terms, for the whole language, a family (`--family`) or a candidate (`--candidate FILE`).
- `--facts [FAMILY…]` writes the [form space](#form-space) of the families named, or of every family, as the Clingo [program](#program) to `tmp/out/design-search/facts.lp`. It prints each family's cells by state, each set with no cells and why, and each family that is *not searchable*.
- `--holes [FAMILY…]` lists the [paradigm holes](#holes).
- `--check FILE` checks a [candidate file](#candidate) against the hard constraints of the [program](#program). It prints each one the candidate breaks, a closed cell as *blocked by* its decision, and exits 1 when it breaks any.
- `--backtest` holds the cost order to the choices already made, the [backtest](#backtest).
- `--moves FAMILY [FAMILY]` prints the searched [moves](#moves) of one family, or two that share a position: its improvements, its trades, the improvements that are not robust, and those a pin or a closed cell blocked, at most `--limit N` of each (10 by default).
- `--audit [FAMILY…]`, the main mode, takes no input and puts the other modes' passes over the grammar as it stands into one report, the [audit](#audit); `--structural` adds the paid [structural](#structural) pass.
- `--gaps` lists the jobs that could become features, the [gaps](#gaps).
- `--feature FILE` returns the ways to implement a feature a spec names, cheapest first, [feature mode](#feature).

What a candidate breaks on the real engines is the [oracle](#oracle)'s to judge, `npm run engine-diff -- --forms FILE`.

## Cost
<a id="cost"></a>

A design's cost is a list of terms, compared in a fixed order and never summed. No term has a weight, and the report prints no total. `npm run design-search -- --cost` prints the terms for the whole language and for each family (a folder of `src/grammar/`, `familyOf`), the four ranked terms first and in their order, the two reported terms apart.

| Order | Term | Counted from |
|-------|------|--------------|
| 1 | **Exceptions** | each line of [grammar exceptions](grammar-exceptions.md) but the solver pairs, which are the solver's own rules and no exception a learner is taught; each trait key where a member row's `traits` differ from its family's; each unpredicted cell: a member of a set row that is written out by hand under its member id, or that the row gives its own `reads.toByMember`; each member that **departs** from a paradigm of its family ([dimensions](#dimensions)), counted against the base's paradigms, so a candidate is never paid for a pattern it breaks with fewer exceptions |
| 2 | **Rules** | each construction row as written whose status is `allowed` or `unruled`, so a set row that writes out a paradigm counts once; each word rule; each predicate function an allowed row names. A reservation row teaches no rule |
| 3 | **Inventory** | each closed word (a `closed.*` member); each member of every other inventory set ([inventories](form-tables.md#inventories): the `overlay.*` sets and the form tables but the `form.*` parts) whose spelling the letter cheat sheets (vowels, consonants) do not already teach |
| 4 | **Speaker cost** | the syllables of each member's spelling (one per vowel letter, one per syllabic `l`), times its rate ([frequency](#frequency)) |
| — | Listener cost (reported) | pairs of members of one set whose spellings are one letter apart (`th` is one letter), each pair weighed by the sum of its two members' rates |
| — | Singability (reported) | consonant clusters in the members' spellings |

The design carries the engines' whole inventory (`treeDesign`, `defaultFormInventory()`), the `form.*` parts included. The sets the search searches and the inventory term counts are one filter over it (`searchedSets`), which keeps those parts out.

Terms 1 to 3 are the learner's cost and term 4 the speaker's. The report's first line says what the speaker and listener cost are weighed by: how many keys the frequency file estimates, how many take their band's median, and how many forms no keyed row names. Its second line lists the keys *estimated by band*. A family line counts the members of each set its rows name, so the family lines need not add up to the whole-language line.

### Not searchable
<a id="not-searchable"></a>

A paradigm's **dimensions** say which exponent marks which value; they are what makes *predicts* countable. They come from the inventories (each member's set and job), the set rows, and the scope traits. A family with no set row, no `traits` on its frame families, and no row that names an inventory set states no dimension: `--cost` marks it *not searchable*, and its cells count under rules and inventory only, so its exceptions term is its lines of the exceptions list.

### Improvement and trade
<a id="verdict"></a>

A candidate is compared with its base term by term, in order, and the first ranked term that differs decides.

- **An improvement** lowers a term and raises none above it. It is ranked by the highest term it lowers, then by how much.
- **A trade** lowers a term by raising one above it, such as a shorter form bought with an exception. It is never ranked among improvements, and is listed apart with both sides shown.
- **Worse** raises a term and lowers none below it; **same** changes no ranked term.
- **The reported terms** rank nothing. A candidate that worsens one says so in its line.

### A candidate
<a id="candidate"></a>

`npm run design-search -- --cost --candidate FILE` scores a candidate against the tree, printing each term before and after and the verdict. The file is JSON, every key but `name` optional:

```json
{
  "name": "swap two join vowels",
  "trade": { "parser.JOIN_SERIES": { "and": "o", "rankMore": "a" } },
  "rows": { "remove": ["some.row.id"], "add": [{ "file": "src/grammar/joins/core.ts", "row": {} }] }
}
```

`trade` respells inventory members by set and job; `rows` removes written rows by id and adds rows to a grammar file. The candidate is counted by the same function as its base, and a set, job, row or file that does not exist fails the run.

A trade moves what the engines move (`inventoryMovedBy`, `src/forms/moved-inventory.ts`): every member of any set that takes its spelling from the same place as a traded one, and every member, closed word and overlay sense made of a moved part ([the forms drill](forms-drill.md#forms-drill)). So the swap above moves eight sets, the act words, the bare restrictors, the list verbs and the join relations among them, and each of them counts. Two traded sets that name one member move it once, and a trade that spells it two ways fails the run.

## Frequency
<a id="frequency"></a>

Frequency is a model's estimate, held in `data/job-frequency.csv`, one row per key of the [classification table](interpreter.md#classification-table). The file is written by a paid run, `npm run job-frequency`, which the [procedure](procedures/design-search.md) owns; `scripts/lib/design-search/frequency.ts` reads it.

| Column | Holds |
|--------|-------|
| `key` | the classification key |
| `rate` | the median estimate, in uses per 1,000 sentences ([which sentences](procedures/design-search.md#frequency-run)) |
| `low`, `high` | the lowest and highest of the run's estimates |
| `source` | `model`, or `corpus` once counts exist |
| `model`, `date` | what estimated it, and when |

- **A member's rate** is the largest rate among the keys of the rows whose slot names its set, with the member as its root or with no root (a set row counts as its member rows). Keys are coarser than jobs, so the largest is the use a speaker says most. The keys are read from the tree, so a candidate's respelled member keeps its job's rate. A member that no keyed row names takes the median of every row.
- **A key with no row** takes the median of its band's rows, the band of the section its class row cites, and the report lists it as *estimated by band*. A band with no row takes the median of every row, and a file with no row counts each form once. A missing row fails nothing.
- **Robust.** A move is robust only when it stays an improvement at every key's median, again with every rate at its `low`, and again at its `high` (`robustness`, `candidateRobustness` in `cost.ts`). A move that is not robust is listed apart and never built.

## The form space
<a id="form-space"></a>

The search reads a generated model of the closed forms, never the parser's code. The model comes from three things only: the design's [searched sets](#cost) ([inventories](form-tables.md#inventories)), the reservation rows (status `open` or `closed`), and the base parser's verdict on each spelling. `scripts/lib/design-search/form-space.ts` builds it family by family (`familySpace`).

- **A cell** is one spelling of one set in one position. A family's sets are the sets its rows name anywhere: a slot, a partner, a count, a template position or an exception.
- **The exponents.** A spelling splits into its **letter** (the consonants before its first vowel), its **ending** (the consonants after its last) and its **vowels** (what lies between, an inside consonant included, as in an overlay's `uge`). A set whose members are not spelled with letters (the written number markers) has no cells.
- **The space** of a set crosses each letter, vowels and ending its members spell. Where every member's vowels are of the vowel series, the vowels range over the whole series.
- **The position** is where the set's members sit in the **frame**: the first accept witness of an allowed row naming the set that spells a member and parses as it stands. A member may fill a whole word (`word`), the rest of a word after its letter (`afterLetter:th`, an overlay's sense form), the part between a word's letter and its ending (`middle:z`, a join word's series), or a word's end (`ending`). A set with no frame has no cells, and `--facts` says so.

### Cell states
<a id="cell-states"></a>

A cell takes the first of these states that holds:

| State | Holds when |
|-------|------------|
| *live* | a member of the set spells it; the cell carries the member's job, its keys, band and rate ([frequency](#frequency)) |
| *closed* | a `closed` reservation row of the family has a reject witness that is the probe or the spelling; the cell carries the row and its decision |
| *open* | an `open` reservation row of the family does, and the cell carries the row |
| *taken* | the spelling is a published root or a dictionary compound, alone or before an ending, or the base parser accepts the **probe**: the frame with the cell's spelling where its member stood |
| *free* | none of these: the parser rejects the probe and no row names it |

The parser is asked once per cell, one family at a time, and each cell keeps its probe, so a test can hold any cell to the parser's own verdict.

### Dimensions
<a id="dimensions"></a>

A paradigm's dimensions say which exponent marks which value ([not searchable](#not-searchable)). `scripts/lib/design-search/dimensions.ts` reads them two ways:

- **From the jobs** (`inferFromJobs`). For each exponent, the members that share the other two form a group, and the member whose job the others extend by camelCase words is the group's base. A value of the exponent counts when two groups or more give it the same suffix, and most of its groups agree: in `parser.HOOK_EXTRA_NOUN` the ending `n` is *named* (`inNamed`, `atNamed`), and `l` is plain. Each group's base job is its value on the other dimension. A member whose two values do not give its job **departs** from the paradigm (`overlay.phasal.notYetSure`).
- **From a literal table** beside the family's rows, where the jobs show nothing: `src/grammar/<family>/dimensions.ts`, or `src/grammar/<family>-dimensions.ts` for a family of one file, of type `DimensionTable` (`src/grammar/claim-types.ts`), listed in `DIMENSION_TABLES`. Each dimension names the exponents it reads and the English of each value, and a value of the ending alone is named by the ending's job (`named`, `named plural`). `checkTable` holds a table to its family: each set it names is a set of the family's rows, and each value is spelled by a member that stands in an accept witness of the family's rows. A member of the table's sets that a dimension gives no value departs.

A family with no paradigm either way is *not searchable*, and `familyDimensions` names why: its rows name no inventory set, or no job suffix and no table marks a value in its sets.

**The departure rule** (`departuresUnder`), which the [moves](#moves) program encodes word for word: a member is **described** when each dimension gives its spelling's exponents a value, and **predicted** when described and the tuple of those values names its job. Under a literal table every member that is not predicted departs; under a paradigm read off the jobs, only a described member that is not predicted. The rules a paradigm may be described by are its **rule variants** (`ruleVariants`): its own, and each with two values of one dimension trading the exponents that mark them. Its departures are the fewest over its variants (`departures`), so `--cost` and the moves program agree on every assignment, not only the current one.

### Pins
<a id="pins"></a>

What never moves is data, in `data/design-search-pins.json`, so adding or lifting a pin is a one-line change; `scripts/lib/design-search/pins.ts` reads it (`readPins`) and resolves it against a design (`resolvePins`). Each pin has a `why`, which a refusal prints.

| Pin | Holds |
|-----|-------|
| `phonotactics` | the phonotactics rules of the program ([phonotactics](../grammar/intermediate/phonotactics.md)) |
| `orthography` | every letter is a letter of the alphabet (`form.letter`): lowercase, `th` one letter, no `t` |
| `roleLetters` | the ten part-of-speech letters keep their meaning: every member spelled by `form.roleLetter` keeps its spelling, and no other job takes a role letter |
| `nameRoot` | the root the language's name is tied to (the published row of its `sense`) and the name, which no job takes |
| `claritish` | each form of the `forms` column of `data/claritish-keywords.csv`: no job takes one, and every member that sits in one at a place of the [form space](#form-space) keeps its spelling |
| `closed` | a *closed* cell: a move that needs one is *blocked by* its decision, and stops there; reopening it is the user's |

### The program
<a id="program"></a>

`scripts/lib/design-search/program.ts` writes the form space as a Clingo program: each cell as `cell(Family, Set, Position, Spelling, Letter, Vowels, Ending, State)`, each live cell's `job`, each closed cell's `decision`, the root or compound a live or taken cell is spelled on before its ending (`host`), every member of the sets, the letters, vowels, vowel stacks and word closes (the endings of `parser.WORD_ENDING_CONSTRUCTIONS`, with and without the plural `x`) from the design's inventory, and the pins. A candidate respells members by set and job, as a [candidate file](#candidate) does, and becomes `cand(Set, Job, Spelling)` with its letters.

Each hard constraint derives `refused(Kind, Set, Job, Detail)`, and one integrity constraint, `:- refused(_,_,_,_).`, leaves a breaking candidate no world:

| Kind | Refuses |
|------|---------|
| `orthography` | a letter outside the alphabet |
| `phonotactics` | three vowels in a row, two that are not a vowel stack, consonants side by side inside the vowels, more than one letter before the first vowel, an ending that closes no word |
| `taken` | a spelling whose cell is *taken*, with what took it: the base parser accepting its probe, or the root or compound it is. A spelling the parser accepts is not taken when a member leaves it in the same move and no other keeps it in the cell's place. Nor is another ending of a member's own host root or compound (an overlay sense's, a pronoun's), unless another member keeps that spelling in the place |
| `collision` | a spelling another member keeps, or two members given one spelling |
| `pin` | a pinned member respelled, or a pinned spelling given to another job |
| `blocked` | a spelling whose cell is *closed*, with its decision: *blocked by D-38* |

`checkCandidate` runs the program over the spaces of every searched set the trade [moves](#candidate), and over the role letters it moves, which only their pin concerns, each new spelling added to its set's space, without the integrity constraint, and returns every refusal.

### Holes
<a id="holes"></a>

A **hole** is an *open* or *free* cell that a paradigm's rules already predict, a feature a learner could guess. `scripts/lib/design-search/holes.ts` finds them (`findHoles`), and `--holes` lists them under their family and paradigm. A cell is a hole when:

- each of its [dimensions](#dimensions) gives its exponents a value;
- along each dimension it has a live **neighbour**, a live cell of the paradigm that shares every other dimension's value;
- its set spells no member with the job it predicts.

Each line gives the cell, its state (an *open* cell with its row) and position, and the **reading**: its values' English in the paradigm's order (`while, resume`). Where every value is a part of a job, as in a paradigm read off the jobs, it also gives the predicted job, the stem's job and the suffix (`whileResume`). The cell's cost terms follow. A predicted cell adds no exception, no rule and no inventory. To the speaker cost it adds its syllables times its **rate**, which is the rate a new member of its set would get: the largest rate of the keys every live member of the set has ([frequency](#frequency)). Whether a hole is worth having is the user's call. A job's own estimate, made from its English with a model, is the paid `npm run job-frequency -- --job ENGLISH --band BAND`, which no mode of `design-search` calls.

## Moves
<a id="moves"></a>

`scripts/lib/design-search/moves.ts` searches the moves that only respell members, one family at a time, or two that share a position. Clingo searches four:

| Move | Does |
|------|------|
| **Cell swap** | two live members of one set trade spellings |
| **Exponent swap** | every member of a paradigm whose key on one dimension is one of two values takes the cell with the other's key there, the rest of its spelling unchanged; a missing target cell rules the swap out |
| **Evict** | a live member takes a *free* cell of its set, and another member (or a fill job) takes its cell; that member's own cell is left free |
| **Fill** | a new job, with its rate and the tuple of values that names it, takes an *open* or *free* cell; only feature mode supplies one, so `--moves` searches no fill |

**The program** (`movesProgram`) is the form space's [program](#program) for the family's sets with these parts:

- **The facts:** each set's cells, each member's spelling, each paradigm's sets, its rule variants as the base rules and what each variant changes, each spelling's key on each dimension, and the tuple each job's name holds; each spelling's syllables and whether it is taught; each counted member's rate in thousandths, so the speaker term is exact.
- **The move:** one kind is chosen, then its set, its jobs and its cell, each a choice of its own, so the solver refutes a whole slice of the neighbourhood at once; `move/1` names it, `at/3` is each job's cell after it and `cand/3` each new spelling, from which the hard constraints derive their refusals. A spelling new to a set that a member of another set at the same position holds is a `collision` too. The parts are split because one choice over whole moves, with a `#sum` over their totals, made a hooks solve many times slower than the split does: a later change keeps the split, and changes the program's shape before Clingo's strategy.
- **The followers:** each member the engines move with a member that can move (`follows/4`, or `follows_as/6` when it takes another spelling), so a swap in one set counts, and is refused, in every set it moves. Two moves that respell the same members through different sets are listed once.
- **The description:** one rule variant is chosen for each paradigm the move touches, and each other keeps its fewest-departures variant. A move that respells two members changes a variant's departures by at most two each way, so it chooses among the variants within four of the fewest; for an exponent swap, `xbest/6` states the variant each paradigm has the fewest departures under after it. The departure rule of [dimensions](#dimensions) gives each departing member.
- **The levels:** every cost is an atom `cost(Level, Weight, Term)` under one `#minimize`: exceptions at level 4, rules at 3, inventory at 2, speaker cost at 1, which is Clingo's own lexicographic order. Each departure, closed word and pairing weighs 1; a member's speaker cost is its syllables times its rate.
- **The constants:** what no move changes is one atom per term: the listed exceptions, trait differences and unpredicted cells, the rules, and the inventory, speaker cost and departures of the sets and paradigms outside the run.

A test holds the program's terms for each searchable family's current assignment to what `--cost` prints for that family, and every listed move's terms are checked against `--cost`'s for the families after it, so a mismatch stops the run.

**The neighbourhood.** A run searches one family, or two families that share a position, with every other cell fixed. `clingo-wasm` fails on a program over about 1 MiB (`MAX_PROGRAM_BYTES`), so a run whose program would pass it is split (`splitRuns`): its sets are grouped so that every set of a paradigm, and every set that moves with another, stays together, the groups are packed into runs that each fit, each run holds the rest as constants, and the report's line after its count says so. A group that alone passes the limit stops the run.

**The loop** (`searchMoves`). Each list is solved for its optimum again and again. Each optimum goes to the oracle's check before any build (`checkCandidate`): a refusal goes back to the solver as a constraint on that spelling of that job, and a pin or closed-cell refusal also lists the move as blocked; a move that stands is kept and ruled out, until no move is left or the list is full. The lists:

- **Improvements:** moves below the current terms in the [order](#verdict). Each is then scored on the low and high estimates ([frequency](#frequency)), and one that does not stay an improvement on both is listed apart as *not robust*.
- **Trades:** for each term below exceptions, moves that lower it but are no improvement, each listed once.
- **Blocked:** improvements that only a pin or a closed cell refuses, each with what blocked it, such as *blocked by D-38*.
- **Fills**, given a fill job: its placements, best first.

Migration is no term: a move is never ranked lower for respelling many examples. `--moves` prints, for information, the count of doc examples each move respells, from one `node scripts/find.mjs --batch --count` over its members' old forms, each queried by where its set sits (`exampleQuery`): an overlay's sense form, a join word's series, a hook form at a word's end, or the whole word.

## The oracle
<a id="oracle"></a>

The oracle judges one candidate on the real engines. Its command is `npm run engine-diff -- --forms FILE`, given a [candidate file](#candidate), and its code is `scripts/lib/design-search/oracle.ts`, which the search calls in its own process.

1. **Before any build** it runs `checkCandidate` ([the program](#program)), which needs no engine run on the candidate. A new spelling whose cell is *taken* is refused with what took it, but for a member's own host root, and one that a `closed` reservation row names is *blocked by* its decision. The search calls this step on every candidate.
2. **Built** ([who builds a candidate](#building)), each sentence that `npm run engine-diff` records is respelled from the base inventory to the candidate's by the respeller (`src/forms/respell.ts`). The engines run on it under the candidate's tables, and its value is compared with its own record carried through the respelling, as the forms drill carries it. The base is recorded in the same run with every value kept whole, since a hashed value cannot be respelled. A text with a word the base word parser rejects, or one the move respells onto an act, stance or polar word, is counted as *skipped*, as the drill leaves it out.
3. **The sweep** (`scripts/lib/design-search/sweep.ts`) puts each moved member into every accept witness of each family whose rows name its set, wherever a member of the set stands. The moved sets are those the engines moved, a `form.*` set included; a role letter stands at the front of a word. It judges the witness with the member's old spelling there against its respelling, by their parse. It runs to a time budget (`--budget SECONDS`, 60 by default) and prints how many of its placements ran, so a cut-short sweep never reads as a full one.

| Verdict | Means |
|---------|-------|
| *same* | the respelled sentence gives what the old one gave, carried through the respelling |
| *changed* | it gives something else |
| *lost* | it no longer parses |
| *gained* | a sentence the base rejected now parses, and is none of the candidate's own accept witnesses (`rows.add`) |

A candidate passes with no *changed*, *lost* or *gained* line it did not declare. It declares one with the `declare` key of its file, a list of `{ "verdict": "changed", "text": "…" }` that gives each sentence as the base spells it, and a declared line is reported apart from the failures. The oracle prints the count per verdict, the sweep's share and counts, the dictionary compounds whose stems the move makes [split two ways](forms-drill.md#drill-trades), which fail nothing, five examples of each failure, then the declared lines, and exits 1 on a refusal or a failure.

### Who builds a candidate
<a id="building"></a>

- **A searched move** (a cell swap, an exponent swap, an eviction) changes only spellings. `buildCandidate` (`scripts/lib/design-search/build.ts`) turns its trade into the moves of the forms drill, which move every set [the trade takes along](#candidate), and makes the engines' tables and the respeller's inventory in memory, with no worktree and no model, so the search builds and judges as many as it needs in one process. A move on a set that the drill does not report as row-driven (`src/forms/drill-baseline.json`), or on a member that the drill holds back from its trade, is refused as *not buildable*, with the set's name and why.
- **A structural move** changes code. A `worker` agent builds it in a unit worktree from the proposal, and the oracle runs there.

Either way the oracle judges the result, and the search never trusts a build it did not check.

`npm run design-search -- --build N` (`scripts/lib/design-search/build-run.ts`) builds the top N candidates of the last audit. Each audit saves its buildable recommendations in ranking order to `tmp/state/design-search/candidates.json`: those with a candidate that only respells, a blocked one never. The file keeps the last run's structural proposals until a later `--structural` run replaces them. Each build writes its record to `tmp/state/design-search/builds/<id>.json` (`scripts/lib/design-search/build-record.ts`), which is what [the dossier](#dossier) reads. The record holds the whole language's terms before and after, the verdict, whether the move is robust, and the oracle's counts.

- **Searched, the default.** With no N it builds the top 3. Each build is `judgeCandidate` over the sentences `engine-diff` records, with a 60-second sweep, in one process, and no model is called.
- **Structural, with `--structural`.** It builds the last audit's structural proposals, and N is required: the call refuses without it, since each build is a paid worker. Each build makes a unit worktree (`unit-worktree add build-<id>`) and runs `claude -p --agent worker` there with the proposal (`workerBrief`). The worker writes the move into rows, engine code and pages, and its candidate file to `tmp/out/design-search/structural-candidate.json`. The worker leaves its changes uncommitted, and the script runs the oracle on that tree:
  - `engine-diff --diff` against the worktree's fork. Each line of its log is given the oracle's verdict (`differenceVerdict`: a parse that now accepts is *gained*, one that now rejects is *lost*, an added sentence *gained*, a removed one *lost*, the rest *changed*). A line the candidate's `declare` names, or a gained one among its own accept witnesses, is declared.
  - `engine-diff --forms FILE` as well, when the candidate also trades.

  A worker that writes no candidate file fails its build. The worktree stays for the dossier, and nothing is committed or merged into `main`.
- **Exit.** It exits 1 when any build fails or is not buildable.

A structural proposal whose build passed is printed as *built and passed* by later audits, never *unverified* (`proposalLine`).

## Backtest
<a id="backtest"></a>

Each entry under *Rejected alternatives* of [design decisions](design-decisions.md), one `###` heading, is a past choice between the design the tree holds and one turned down. `npm run design-search -- --backtest` holds the [cost](#cost) order to those choices. Its data is `data/design-search-backtest.json`, read by `scripts/lib/design-search/backtest.ts`: one entry per heading, with its tag and why. A test fails a heading with no tag, and a tag that names no heading.

| Tag | When | Scored |
|-----|------|--------|
| `measurable` | it was turned down for a cost a term counts (an exception, an extra rule, a closed word, a longer form) or for a collision, and a [candidate](#candidate) can state it | yes |
| `aims` | it was turned down for compassion, rationality or empowerment ([purpose](../grammar/purpose.md)) | no |
| `not encodable` | no candidate can state it, or no term counts what it was turned down for (a reading, word order, a pitch or a hand shape) | no |

- **The pair.** A `measurable` entry holds two candidates: `chosen`, the tree as it stands (a candidate with no change), and `rejected`, the alternative. A candidate respells the members a set has and adds or removes rows, so an alternative that would add or remove a member is `not encodable`. An alternative that adds an exception to a rule is written as an added row that holds the exception, so it also counts that row under rules.
- **Agreement.** The backtest agrees on an entry when the chosen design costs no more by the order: the rejected design, compared with the chosen one ([improvement and trade](#verdict)), is *worse*, a *trade* or the *same*. The report's first line gives how many of the `measurable` entries agree and how many entries each other tag left out; each pair follows on a line of its own.
- **A miss** is printed with both lists of terms. It means one of two things, and the report does not pick: the cost lacks a term, or the decision deserves a second look. A miss changes neither the cost nor the decision nor the tag: it is a finding for the user. A collision, for one, is a hard constraint of the [program](#program) and no term, so an alternative turned down for one can cost less.

The tags are judgments, each a line of the agent decisions ledger. A new heading under *Rejected alternatives* takes its tag in the same change.

## The audit
<a id="audit"></a>

`npm run design-search -- --audit` takes no input: it reads the grammar as it stands and recommends changes nobody asked about. Its code is `scripts/lib/design-search/audit.ts` (`runAudit`, `auditLines`). It runs these passes, and each recommendation names its pass:

| Pass | Recommends |
|------|------------|
| **slots** | each [move](#moves) `searchMoves` finds on each searchable family alone, in its four lists, at most `--limit N` of each (10 by default) |
| **exceptions** | each change that would remove an exception the [cost](#cost) counts ([below](#audit-exceptions)) |
| **holes** | each [hole](#holes) whose rate is at least the rate table's median, the rate a key with no row takes; the holes below it are counted and left out |
| **gaps** | each [gap](#gaps) |
| **structural** | only with `--structural`, and paid: a model's proposals ([below](#structural)) |

**Scope.** With no family the audit takes every searchable family, and its exceptions and gaps passes read the whole language. `--audit FAMILY…` takes only those families in every pass, and refuses one that is not searchable, with why. A full audit names each family it skipped as *not searchable*, with the reason, at the end of the report.

**The report**, in order:

1. The backtest's agreement, as `--backtest` prints it first ([backtest](#backtest)).
2. The families audited, and how many were skipped; the frequency note `--cost` opens with; and what is new against the run before.
3. **One ranking** of the slots and exceptions passes over every family together: improvements, then trades, then moves that are not [robust](#frequency), then what a pin or a closed cell blocked. Within each, a recommendation comes by the highest term it changes (a trade by the term it lowers), then by how much, then by id. Each line gives its id, its family, what it does and the terms it changes.
4. **Where the cost sits:** the families ranked by each learner term (exceptions, rules, inventory), each with its count.
5. The holes and the gaps, each a list of its own with ids: they lower no term, so they are not ranked.
6. The exceptions a closed row keeps, those no change removes, the count of changes the check before a build refused, the structural proposals when asked for, and the families not searchable.

**Ids.** An id is the pass and a hash of its key: `slots-` the move as the program names it, `exceptions-` the change and the exception's key (and the slot move it takes, or the route a *drop* names), `holes-` the spelling and set, `gaps-` the source and key. The same tree gives the same ids, and a key two families find is listed once, under the first.

**What is new.** The audit saves its ids to `tmp/state/design-search/audit.json`, under its scope (`all`, or the families named), with the ids of the run before. A run marks *new* each recommendation that the scope's last run did not make; a run whose ids equal the saved ones compares against the run before those, so the audit is repeatable: the same tree and the same frequency file give the same report. A structural proposal is not saved, since a model's reply differs from run to run.

### Removing an exception
<a id="audit-exceptions"></a>

The exceptions pass (`scripts/lib/design-search/exceptions.ts`, `exceptionsPass`) takes each exception the whole language's exceptions term counts, once (`countedExceptions`): an entry of the generated exceptions list, a member trait that differs from its family's, a set row's member written out, and a paradigm's departing cell. A paradigm several families name is counted under the first. It tries three changes:

- **Move it**, for a departing cell: respell it to the spelling its paradigm predicts (a swap when that spelling is live), or take a slot move the search found after which the paradigm predicts it.
- **Allow it**, for the other three kinds: remove the listed exception so its rule holds, give the member its family's trait, or read the written-out member as its set row predicts. Each lowers the exceptions term by one, and a member with a row of its own the rules term too. Allowing a departing cell would evict its job, which is the slots pass's eviction, so the pass does not try it.
- **Drop it**, for a departing cell: remove it when another set of the family holds the same job and its paradigm predicts it, naming that route.

Every change lowers the exceptions term, which reads no rate, so each is an improvement and robust. Each goes to the check before a build: one that only a pin or a closed cell refuses is listed as blocked, with what blocked it, and one that another hard constraint refuses is left out and counted. An exception whose row is `closed`, or whose frame pair names a `decision`, is never a recommendation: the report says which decision keeps it, and that it costs one exception. A departure whose job no tuple of its paradigm names has no change, and is listed as such.

### Gaps
<a id="gaps"></a>

`npm run design-search -- --gaps` lists jobs that could become feature specs (`scripts/lib/design-search/gaps.ts`, `treeGaps`), each line naming its source, sorted by source and then key:

| Source | A gap |
|--------|-------|
| `realizer` | a construction row's `gap`, and each key of the round trip's gap table, `tmp/state/round-trip-gaps.json`, which `npm run round-trip -- --all-gaps --json` writes |
| `english-helper` | each case the last [English helper eval](procedures/english-helper-eval.md) failed (`wrong`, `no-parse`, `unreadable`; `partly` is no failure), from `tmp/state/english-helper-eval/report.md`, else its latest dated report |
| `recipe` | a section of a `recipeTables` page (`src/page-contracts.ts`) with a recipe whose Ageben has at least twice the syllables of its English, and at least 4 more: how many of its recipes are long, the average over all of them, and under it each long one |
| `open-row` | an *open* reservation row, with its note |

English syllables come from the CMU dictionary; a word it lacks needs a line in `CMU_OVERRIDES` (`src/cmu-lookup.ts`), an Ageben name aside. A recipe's length counts its own words (`countedForm`): numbers in either language count as they are said, and a [house cast](grammar-docs.md#house-cast) name the English does not say is left out, since it only fills a slot of the example (`blazozon` in the recipe for *mother*). Other example words, such as the cats of *too many cats*, do count.

A missing round-trip table or eval report is a note in the report, not an error: its source then lists nothing.

### Structural moves
<a id="structural"></a>

A move that changes order, hosting, reach, or which word class carries a feature, or that merges or splits two paradigms, is not searched. With `--structural`, the audit asks a model for such moves (`scripts/lib/design-search/structural.ts`) on the three families in its scope that cost most by the ranked terms in order, among those with construction rows. Each call reads one family's terms, its construction rows trimmed to their shape, slots and first witnesses, and its exceptions. The calls go through the [spending guard](#spending): the estimate is printed first, and over the cap the audit refuses and exits 1 unless `--over-cap` is given. A proposal is printed as *unverified* until `--build --structural` builds it and the oracle passes it ([who builds a candidate](#building)). The tests read a recorded reply, `scripts/lib/design-search/structural-reply.json`, and call no model.

## Feature mode
<a id="feature"></a>

`npm run design-search -- --feature FILE` (`scripts/lib/design-search/feature.ts`, `runFeature`) takes a feature spec and returns its routes. How to write a spec and read the report is [its procedure](procedures/design-search.md#feature-search). It calls no model: the job's rate is the spec's `rate:`, or the median of its band's rows in the [frequency](#frequency) file.

| Route | Comes from | Adds |
|-------|------------|------|
| **Already sayable** | for each example, the English helper's analysis: each suggestion whose form is a whole sentence, and each doc example whose English says every word of the example. A candidate is confirmed when `verifyDraft` (`src/english-helper/verify.ts`) finds no parse error, no unknown word, no content word the English did not suggest and no missing holder, and the reader leaves nothing unread; the shortest confirmed one stands for the example | no exception, rule or inventory; speaker the median syllables of the confirmed examples times the rate |
| **A hole** | each [hole](#holes) of the searched families whose values, `plain` left out, are each among the spec's `values:` or words of its job | no exception, rule or inventory; speaker its syllables times the rate |
| **A fill** and **an eviction** | the [moves](#moves) search with the job as its fill job, only its placements (`fillsOnly`), one search per set: with `values:`, the sets of each paradigm in which they give a tuple (a dimension they name no value of takes its plain value), the job named by that tuple; else every set that can move, the job unpredicted. A set two families share is searched under the first | what the move changes in its family's ranked terms; when the family's terms count no member of the set, the job's syllables times the rate are added to speaker |

A fill into a cell a matched hole names is listed once, as the hole. A tuple a paradigm already names is no fill, and the report notes it.

- **The order.** Routes sort by their ranked terms in the [cost order](#cost), the first that differs deciding, and the order of the table breaks a tie, so a recipe comes before a form that costs the same.
- **The criteria.** The report ends with each `##` criterion of [feature criteria](feature-criteria.md) as an unchecked box. The tool judges none of them.
- **A spec that lacks a part** (`parseSpec`) fails with exit 1, each problem named.

## Spending
<a id="spending"></a>

Every paid step calls one guard, `guardSpend` in `scripts/lib/design-search/spending.ts`, before its first call.

- **The estimate first.** It prints the step's estimated cost in dollars. Every step priced from its prompts (the frequency run's `estimateCost`, the structural audit's `estimateStructural`, the simulated learner's `estimateLearner`) calls one estimator, `estimateCallUsd`. It counts each call's input as a fixed overhead (`CALL_OVERHEAD`) plus the system prompt and prompt at `CHARS_PER_TOKEN` characters a token, and its output as the step's own allowance. A cold `claude -p` call writes its whole input to the hour-long cache, so the input is priced as that write, at twice the input rate. The output is priced at its weight, at the model's rate from the table `npm run token-report` uses (`INPUT_USD_PER_TOKEN`), and each call adds what the CLI spends on a helper model besides, a share that grows with the prompt (`helperUsd`).
- **The call log.** Each attempt of a paid call, a reply that then fails to parse included, appends one line to `tmp/state/design-search/calls.jsonl` (`logCall`): the step, the model, the date, the call's estimated input and output tokens, the CLI's raw `usage` (with its cache-write TTL split), `num_turns`, the cost and the attempt's number. The estimator's constants are fitted from it: compare billed input, cache writes and output with the estimate's, line by line. The overhead and the characters a token can be told apart only from calls of two prompt sizes, so a refit logs a small fixture and one of a full batch's size.
- **The cap.** Under `SPENDING_CAP_USD` ($100) the step proceeds. Above it the guard refuses, naming the estimate, unless the call carries `--over-cap`. The cap is that one constant.
- **After the run** the step prints what it spent beside what it estimated (`spentLine`).
- **A structural build's estimate** is N times the mean of the real costs recorded in `tmp/state/design-search/build-costs.json`, to which each build adds its cost as it ends (`recordBuildCost`). Before any build has recorded one, it is N times the prior `STRUCTURAL_BUILD_PRIOR_USD` ($20). Its N has no default.
- **The simulated learner's estimate** prices the draft call and the fresh-reader call from their prompts (`estimateLearner`), through the same estimator.

## Dossier
<a id="dossier"></a>

`npm run design-search -- --dossier ID` (`scripts/lib/design-search/dossier.ts`) writes one [built](#building) candidate up as an idea file, `docs/backlog/ideas/design-search-<id>.md`. It refuses an ID with no build record, and a file already there, so it never overwrites an idea the user may have edited. The file has the shape of an idea: its **Status:** line is `IDEA` and the date. It holds, in order:

- the move in a sentence and the route that led to it;
- each cost term before and after, the verdict (improvement or trade), and whether the move is robust;
- the oracle's counts per verdict, the sweep's coverage, and the failure lines;
- how it lands. A structural move gives the lines its worktree changes under `docs/grammar/` and the diff that holds them. A searched move (`scripts/lib/design-search/landing.ts`) gives:
  - **the edits**: for each moved member, the file, set and job that spell it (its spelling root, `spellingRoot`), the old spelling and the new, and the members of other sets that move with it;
  - **the commands**: `forms -- --map` and `retie-docs -- --forms`, by [closed forms](procedures/retie.md#closed-forms);
  - **the count**: every place that retie would respell once the edits are in (pages, fixtures, data, row witnesses and tests), for every set the trade moves. It is the retie's own walk (`walkForms`) under the map the edits would give, so it leaves out the edits themselves;
- the design decisions it touches (`touchedDecisions`: a backtest entry trading the same sets or rows, and a *closed* row naming a moved spelling or set) and the pins and *closed* cells near it (`nearbyLimits`);
- the draft: the inventory change, the row change, and a structural move's branch and cost;
- **the simulated learner** (`scripts/lib/design-search/learner.ts`), only with `--learner`. A model drafts the teaching paragraph and two examples that the [easy to use](feature-criteria.md#easy-to-use) criterion asks for. The fresh reader then predicts from that draft alone, with no reading path. The dossier gives the draft and the share of the candidate's witnesses that the reader gave as accepted sentences. The witnesses are the sweep's placements respelled, plus the candidate's own accept witnesses; a structural candidate has only its own. Without `--learner`, the section says it did not run;
- the [feature criteria](feature-criteria.md), unanswered, last.

`--dossier` alone calls no model. `--learner` is paid: the estimate goes through the [guard](#spending), and the learner refuses inside a run, by the fresh-reader test's own rule. The dossier writes that one file and nothing else: no priority and no epic.
