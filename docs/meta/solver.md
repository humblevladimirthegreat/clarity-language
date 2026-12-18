# Solver

<!-- retie: skip -->

The solver answers questions that take more than one step over a log: *does this follow*, *could this be*, *what clashes*, *what to give up*, *why not*, *what stands*. It translates the log's [readings](interpreter.md#terms) to a Clingo program and runs it with `clingo-wasm`; `src/interpret/solve-clingo.ts` is the only file that imports `clingo-wasm`, and it caches solved calls, since Clingo gives one program the same answer every time and a job often asks the same program again. The one-step matcher and its switches are the [interpreter's](interpreter.md#matching).

The grammar pages decide every reading, through the [classification table](interpreter.md#classification-table). A row copies what a grammar anchor and its classification row already say; it never decides a reading.

A solver fixture is `src/interpret/fixtures/solve-NAME.txt`: comment lines start `#`, and each entry is a `@ label` line, one Ageben line (a leading `Name: ` sets the speaker), and `= English`, with a blank line between entries. Every fixture reading has a row (`src/interpret/translate.test.ts`). The golden `solve-NAME.lp` beside a fixture is rewritten under `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`; read the diff of a regenerated golden before keeping it. A case that is still left, with no row, is not a fixture: it goes in `src/interpret/accounting.test.ts`.

## Adding a row

A new row is decided like any other change, by its [decision class](procedures/conducting.md#decision-classes); the class comes from what the row derives:

- **Autonomous** (*following the grammar*): its grammar anchor and classification row state the meaning; it adds no predicate to `RESERVED` and no inference (an entailment, a clash or a `neg`) that an existing row lacks, as when it repeats an existing row's pattern for another key of the same class; and `npm run sweep -- --diff` shows only its own `noRow` cleared, with no other fixture's golden `.lp` changed. The agent writes it with its fixture, test and table line.
- **Review later:** the anchor states the meaning in prose, and the row adds a predicate or an inference. The agent writes it in a commit of its own with a line of the agent decisions ledger ([settling a decision](procedures/conducting.md#settling-a-decision)); in an [audited epic](procedures/conducting.md#audited-runs), a line in `src/grammar/agent-rulings.tsv` instead, its target the row's table number. The tripwire: if another row's golden or a job's answer moves, the row is reverted and becomes blocking.
- **Blocking:** no grammar page and no classification row states the meaning; or the row changes the generic rules, the [encoding](#encoding), the switches, or what `SOLVE_FNS` must do; or it changes what an existing row derives for a fixture already in the tree.

A construction left with no row is reported, and stays in `src/interpret/accounting.test.ts`.

Every row keeps to the Clingo 5 and 6 common ground: no conditional literals in rule bodies, no `_` inside `not`, no integer division or modulo (`src/interpret/translate.test.ts`). The translator never walks the parse tree, since fitting is `match()`'s and step conditions are `src/interpret/steps.ts`'s. If a reading lacks what a row needs, the fix is a classification table row.

A row touches these places:

- **Module.** A pair of functions: `xOf(reading)` finds the construction and returns undefined, a `Why`, or what the row needs; `xRow(tr, …)` takes the `Translator` and writes the rules. A larger row gets its own `translate-<name>.ts`.
- **Dispatch.** One call in `Translator.reading()` in `src/interpret/translate.ts`; a row inside one term goes in `term()`.
- **Parts.** Every part the row reads is marked with `tr.use(…)`, and a nested reading it writes is pushed onto `tr.visited`, so the unused-parts check counts it; a row that returns early runs that check itself.
- **Name.** A new predicate name joins `RESERVED` in `src/interpret/translate-helpers.ts`, so a root with that name is written through `act/N`.
- **Test.** `src/interpret/translate-<name>.test.ts`.
- **Table.** The row's `solve` and its `table` line, with the next free number of the [translation table](#translation-table), on the grammar row it reads; a function the `solve` names joins `SOLVE_FNS` in `src/interpret/solve-fns.ts`.

## Encoding

- **One predicate.** A claim is `holds(T)` with every claim term inside it, and a classification is `holds(isa(X, K))`, so a step rule can name the kind as a variable; one `holds/1` keeps the rules one line each, and a predicate per root, which grounds faster, waits until a consumer needs the speed.
- **Denial is `holds(neg(T))`**, not `-holds(T)`: Clingo's strong negation forbids `holds(P), -holds(P)` in every world, so no `clash` atom could be derived.
- **Readings.** Every translated reading gets a fact `on(Id)` and every rule carries its `on(Id)`, so a job re-solves without a reading by swapping the fact for a choice.
- **Provenance.** Each rule has a twin `fired(Id, C)` with the same body, and a `used(Id, C, Premise)` for each `holds` literal in its body, so *why* is a walk over the answer set from a conclusion back to the readings.
- **Size.** The jobs refuse a program text too large for `clingo-wasm`, whose fixed WebAssembly stack the text is copied onto (`src/interpret/solve.test.ts`).

The generic rules are in every program. `fits(Q, P)` is a fact computed before solving: `match(Q, P)` succeeds, so P says at least Q.

```prolog
clash(P) :- holds(P), holds(neg(P)).
clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P).
holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).
holds(neg(P)) :- candidate(P), not holds(P), switch(closed).
```

## Translation table

`T[X]` is a universal's template with its member as `X`: Clingo cannot substitute into a stored term, so the template is emitted per reading as a rule over `X`.

The rows are the `solve` and `table` fields of the [grammar rows](grammar-tables.md), and `npm run solve-rows` prints them.

Membership and closed universal to instance always run in a solver job, since the pages state them as what the sentence says. `widen` stays a switch, named in the answer, since a compound's head is the lexicon's.

- **Ranks (row 17).** A rank one way and the other clash: `clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).`
- **Ties (row 24).** Only a closed tie clashes with a rank of its two members: `clash(tie(S, A, B, l)) :- holds(tie(S, A, B, l)), holds(more(S, A, B)).`
- **Places (row 32).** One member holds one place per scale, and a place below the top denies the top: `clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.` and `holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).`

### Holders and say words

Code and rows name these items by number (*Holders row 4*, *say row 6*).

- **Row 1. A holder's view** is `holds(view(H, T))`, never `holds(T)`. One holder's views clash through the generic rules, wrapped: `clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P))).` and its `fits` form; two holders differ in `H` and never clash, and a view never clashes with your claim (`src/interpret/solve.test.ts`).
- **Row 3. Who the holder is.** The reader gives the party (`Frame.party`), the term the word gets in a role, and the row switches on its kind.
- **Row 4. Inference inside one view.** The holder's own stated rules run inside the view, each term wrapped; your own rules and claims never reach a view.
- **Row 5. A say word** is `holds(say(Who, Part, Reach, Answer, Ending, T)) :- on(Id).` and no `holds(T)`: every say word is wrapped, consent too (`src/interpret/translate.test.ts`). The answers are `a` (permission), `o` (requirement), `u` (ban) and `e` (*their call*). Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`.
  - **Two say words in one clause** are each a say on the one act ([say reach](../grammar/intermediate/permission-consent.md#say-reach)): each writes its own `say` term over the same claim, the lines two turns would write, so they clash and rank as across turns, and the reader orders neither over the other. Only a plain say wrap on a statement takes a second one; beside a holder, MAY, a hinge, a universal, a restrictor or another wrap, or in a question, it is left `noRow`.
  - **A hinge over a say word:** rows 5 to 7 with the say term as the outcome and no conditional term.
  - **A say word over a hinge, because, MAY or a contrary zone** is data, one `say` term over the whole. No part holds, no MAY choice, no hinge rule.
- **Row 6. Which say words clash.** Same `Who`, `Part`, `Reach`, `Ending` and a fitting act, with answers `a` and `u`, or `o` and `u`: `clash(say(W, P, R, u, E, T)) :- holds(say(W, P, R, a, E, T)), holds(say(W, P, R, u, E, T)).`, the `o` line, and the `fits` forms.
- **Row 6. Which say word holds.** The `sayStands` job ranks the say words on a fitting act that do not clash, each keyed `s(I, Say)` by its reading and its term, so two say words of one clause rank as two. A later say with the opposite answer and the same `Who`, `Part`, `Reach`, `Ending` and act withdraws the earlier one, whichever is the ban, and so does the say repeated under `huvu-` (*no longer*, the phase word over the say word); say over phase, and `huvur` (*paused*), withdraw nothing.
- **Row 7. A requirement gives permission.** `holds(say(W, P, R, a, E, T)) :- holds(say(W, P, R, o, E, T)).` (`fired` id `requires`).
- **Row 8. A ban denies the matching permission.** `holds(neg(say(W, P, R, a, E, Q))) :- holds(say(W, P, R, u, E, T)), fits(T, Q).` and the plain form, `fired` id `bans`.
- **Row 9. An act against a stated say word.** `holds(against(T, say(W, P, R, u, E))) :- holds(T), holds(say(W, P, R, u, E, T)).` (`fired` id `against`): never a clash.

`requires`, `against`, `bans` and `widen` are the generic `fired` ids: each names a rule every program carries, not a reading.

### Because, fault and contrary-to

With MAY right before a *because* hinge, `holds(Out)` and `holds(Cond)` stay claimed; a gate `{ maybe(Id) } :- on(Id).` takes the link and its `fault` / `share` marker.

### MAY and *or*: worlds

MAY and *or* make several worlds, so MAY alone never makes anything follow (`src/interpret/solve.test.ts`).

- **A hinge over MAY:** the term `if(c(Id), may(o(Id)))`, held plainly, then row 5's forward rule as a choice, and no backward rule; `c(Id)` is the hinge's condition and `o(Id)` its outcome.
- **_Only if_ over MAY:** `onlyif(c(Id), may(o(Id)))` and row 6's forward rule, plain, since without the condition the outcome is not even possible, and no backward rule.
- **MAY on a hinge's condition.** A stated T gives `may(T)` by a rule inside each hinge with a MAY condition, not by one generic rule, which would loop `may(may(..))`.
- **The *or* bounds** are clash atoms plus plain rules, not hard constraints, so a log that breaks a bound keeps a world with a `clash` atom.
- **Clash-free worlds first.** `follows` and `couldBe` add `:- clash(P).` and solve; if no world is left, they answer from every world, where the log's own clash shows as `both`.

## What stands

Arguments are the log's readings, and a nested reading (a hinge's clause, a quote) belongs to its reading. For each clash, the readings whose `fired` gives its two sides attack each other, both ways. A clash's premises are not attacked. An open universal never fires against a stated denial, so it neither attacks nor is attacked.

`stands` labels each translated reading `in`, `out` (attacked by a reading that is in) or `undec`; the semantics are `grounded` (the default), `stable` or `preferred`. `in` is skeptical (in every extension), and `credulous` is brave (in some). With every attack mutual, grounded is exactly the unattacked readings (`src/interpret/solve.test.ts`), so the semantics differ only once a one-way attack exists.

## Jobs

`Translation.left` lists each reading left out whole (a frame with no row), as `unread` is; a job answers from the rest and returns the list. A reading with a part no row used (a frame, link, SHARED detail, blank or member list) is left out with reason `unused` and the parts named; a question with one answers `beyond` (`src/interpret/solve.test.ts`). The reason `fragment` is a verbless reading that makes no claim: a list in a phrase with no end mark, or a reading with no link that reaches anything. Host policies (group views, one-way attacks, fewest clashes, *not ruled out*, likelihood thresholds) wait for a consumer.

| Job | Promises |
|-----|----------|
| `follows` | An `Answer`, cautious: what holds in every world |
| `couldBe` | An `Answer`, brave: what holds in some world |
| `clashes` | The log's clashes, each with its atom and its readings in log order |
| `giveUp` | A smallest set of readings whose removal leaves a world with no clash |
| `stands` | Each reading's label, the attacks and the extensions ([What stands](#what-stands)) |
| `sayStands` | The say words that fit the act, which were withdrawn and which hold, and a verdict on the act ([holders and say words](#holders-and-say-words)) |
| `whyNot` | The smallest clash the claim joins, the claim itself left out |
| `fill` | What fills each blank of a fill question |

An `Answer`'s `verdict` is `yes`, `no`, `unknown`, `both` (the claim and its denial both follow), `beyond` (the question has a frame or part with no row, or is a fill question) or `refused` (the program is too large, or Clingo failed).

**How a question is answered.** A yes/no question goes in as one more reading. The rows translate it as they translate a statement, and the lines it writes are switched off: they are its **goal** (`Goal`, `src/interpret/solve-questions.ts`). So a frame with a statement row is asked inside the term that row writes, and a frame with no row leaves the question `beyond`, through the `left` entry its statement would get. A first-mention noun's facts stay on as a witness, an arbitrary member of its kind, and the witness carries no claim, so a claim with the same shape never answers itself (`src/interpret/solve.test.ts`).

- **An atom** of the goal is a fact the statement would assert, `holds(T) :- on(Id).` Inside the question's wrap (a holder's view, a say word) it is asked there, and beside the wrap plainly. T is held by an atom whose claim says at least T's claim ([matching](interpreter.md#matching), with the `widen` switch); a conditional by the fits between conditionals; a `then` step by its two members' claims; and a term with no claim of its own (a `cause`, a rank, a sake) by an atom of the same shape whose arguments say the same, both ways. `neg(T)` is asked as T with the answer flipped.
- **A rule** of the goal is any other line the question writes (a universal's rule, an `always` or a `never`). A reading holds it when it states the same rule, the same line but for the reading's id; a reading under MAY states its rule behind its gate, so it holds the rule only in the worlds where `maybe(Id)` does. A whole-list denial's rule asks about each item instead: *yes* when an item's denial holds or a stated denial covers the list, *no* when every item holds. A holder's channel (`via`) is not asked.
- **The verdict.** *Yes* when every part of the goal is held, in every world for `follows` and in some world for `couldBe`. *No* when an atom is ruled out (its denial holds), or when the goal clashes with the log: with every line of the question on, no clash-free world is left, or, where the log has none without it, a clash of every world rests on the question. That is how a *no K* fence answers an existence question, and a whole-list denial the list it denies. A wrapped question is never ruled out by its witness, which is outside the wrap. *Unknown* otherwise.
- **A turn person** in a question (*I*, *you*, *we*) is no one the log names, since a question has no turn. A speaker's term fits only its own turn's, so after `zuwen vowurol.` the question `yel zuwen vowurol.` is *unknown*, and so is a question whose term holds the speaker (a sake's stake, a say word's *who*).
- **A question with its own MAY** asks whether it could be so: it runs without the MAY, as `couldBe`, whichever job is called.

`src/interpret/solve-browser.ts` exports the same jobs, each loading its module on its first call (checked at each release, [what stops a deploy](releases.md#what-stops-a-deploy)). A page that imports them needs `build.target: 'es2022'` (or `'esnext'`) in the site's Vite config, since the `clingo-wasm` worker uses top-level await.

**Self-answer counts.** `npm run sweep` asks `follows` about every doc example the translator takes whole whose reading is a statement (no act word; a verb, a clause list, or a subject with a predicate). After the statement, its own yes/no question (`yel` before it, after the call when it opens with one, [questions](../grammar/beginner/questions.md#question)) should answer *yes*; after its denial (`vul` after a one-word verb, [negation](../grammar/beginner/joins.md#negation-u)), *no*. The sweep prints how many statements each check tried (`asserted`, `denied`; an example with no statement to deny, or one the parser reads only in its context, is skipped) and each miss by `<check>:<verdict>` and the reading's first frame key, the verdict `left` where the translator leaves out the turn before the question, and `error` where the parser rejects the question (`src/interpret/self-answer.ts`). `npm run sweep -- --texts KEY` lists the examples behind a key, a check or a `<check>:<verdict>`. A solver change proves itself with `npm run sweep -- --diff`: the misses it fixes fall, and none rises. A miss is counted under its check and key over every verdict: a question that leaves `beyond` because its frame gained a row, and is asked but not yet answered, moves its miss to another verdict's line of the same key (`asserted:beyond` to `asserted:unknown`, `denied:beyond` to `denied:left`), and that is no new miss.

The [loop](interpreter.md#the-host) may await a job through a host's verdict: `Host.verdict` may return a promise, and `run` awaits it before the turn's next reading (`src/interpret/run.test.ts`). The loop's default verdict stays synchronous and never calls the solver.

## CLI

`node scripts/reading.mjs` runs the jobs over a log file; its `--help` lists the commands.

`npm run sweep` is the translation accounting sweep, with the [self-answer counts](#jobs), `npm run sweep -- --save` writes its counts to `tmp/state/sweep-accounting.json`, and `npm run sweep -- --diff` compares the tree's counts with a base commit's (the fork from `main`, or `--base REF`), taken from the clone's shared store or computed once on a miss. A part key's classification row: [classification table](interpreter.md#classification-table).
