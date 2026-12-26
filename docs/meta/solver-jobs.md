# Solver jobs

<!-- retie: skip -->

The questions the [solver](solver.md) answers over a log, each a job, and what each promises.

`Translation.left` lists each reading left out whole (a frame with no row), as `unread` is; a job answers from the rest and returns the list. A reading with a part no row used (a frame, link, SHARED detail, blank or member list) is left out with reason `unused` and the parts named; a question with one answers `beyond` (`src/interpret/solve.test.ts`). A line of reason `dropped` names a [part the program does not hold](solver.md#dropped-parts) of a reading that is in it, and makes no question `beyond`. The reason `fragment` is a verbless reading that makes no claim: a list in a phrase with no end mark, or a reading with no link that reaches anything. Host policies (group views, one-way attacks, fewest clashes, *not ruled out*, likelihood thresholds) wait for a consumer.

| Job | Promises |
|-----|----------|
| `follows` | An `Answer`, cautious: what holds in every world |
| `couldBe` | An `Answer`, brave: what holds in some world |
| `clashes` | The log's clashes, each with its atom and its readings in log order |
| `everyClash` | Every smallest clash among some of the log's readings. `clashes` gives one set for each atom of a one-world log, so of two sets that rest on one atom it gives one |
| `giveUp` | A smallest set of readings whose removal leaves a world with no clash |
| `stands` | Each reading's label, the attacks and the extensions ([What stands](solver.md#what-stands)) |
| `sayStands` | The say words that fit the act, which were withdrawn and which hold, and a verdict on the act ([holders and say words](solver.md#holders-and-say-words)) |
| `whyNot` | The smallest clash the claim joins, the claim itself left out |
| `fill` | What fills each blank of a fill question |

An `Answer`'s `verdict` is `yes`, `no`, `unknown`, `both` (the claim and its denial both follow), `beyond` (the question has a frame or part with no row, or is a fill question) or `refused` (the program is too large, or Clingo failed).

## How a question is answered

A yes/no question goes in as one more reading. The rows translate it as they translate a statement, and the lines it writes are switched off: they are its **goal** (`Goal`, `src/interpret/solve-questions.ts`). So a frame with a statement row is asked inside the term that row writes, and a frame with no row leaves the question `beyond`, through the `left` entry its statement would get. A first-mention noun's facts stay on as a witness, an arbitrary member of its kind, and the witness carries no claim, so a claim with the same shape never answers itself (`src/interpret/solve.test.ts`).

- **An atom** of the goal is a fact the statement would assert, `holds(T) :- on(Id).` Inside the question's wrap (a holder's view, a say word) it is asked there, and beside the wrap plainly. T is held by an atom whose claim says at least T's claim ([matching](interpreter.md#matching), with the `widen` switch); a conditional by the fits between conditionals, a universal's template only by a template over the same kind with the same members left out; a `then` step by its two members' claims; and a term with no claim of its own (a `cause`, a rank, a sake) by an atom of the same shape whose arguments say the same, both ways. An existence question (`vuzuvem`) is never answered by a claim about its own witness, and with a plain number only by another `vuzuvem` claim. `neg(T)` is asked as T with the answer flipped.
- **A rule** of the goal is any other line the question writes (a universal's rule, an `always` or a `never`). A reading holds it when it states the same rule, the same line but for the reading's id; a reading under MAY states its rule behind its gate, so it holds the rule only in the worlds where `maybe(Id)` does. A whole-list denial's rule asks about each item instead: *yes* when an item's denial holds or a stated denial covers the list, *no* when every item holds. A holder's channel (`via`) is not asked.
- **A list and a group** are matched by their parts, since their terms are keyed by the question's own id (`src/interpret/list-rules.ts`):
  - An *and* list is held as stated, or when each member's claim is, a paired list's members with their partners. Two lists with no *respectively* have no member rule, so members never answer them.
  - An *or* list is held by one reading, or one group that holds, whose list has the same items, in any order, under at least the same rules: *exactly one* answers *at least one*, never the other way round. An *and/or* list is held by any one item too.
  - A group (`grp(Key, K)`) is held by a group with the same items under the same rules, so *one of them* never answers *both*.
- **The verdict.** *Yes* when every part of the goal is held, in every world for `follows` and in one world together for `couldBe`. *No* when an atom is ruled out (its denial holds), or when the goal clashes with the log: with every line of the question on, no clash-free world is left, or, where the log has none without it, a clash of every world rests on the question. That is how a *no K* fence answers an existence question, and a whole-list denial the list it denies. A wrapped question is never ruled out by its witness, which is outside the wrap. *Unknown* otherwise.
- **Someone, world by world.** A question with *someone* or *something other than X* is also *yes* when each world holds it by a hit of its own: after *one of the two walks*, someone walks, though neither of them does in every world.
- **A turn person** in a question (*I*, *you*, *we*) is no one the log names, since a question has no turn. A speaker's term fits only its own turn's, so after `zuwen vowurol.` the question `yel zuwen vowurol.` is *unknown*, and so is a question whose term holds the speaker (a sake's stake, a say word's *who*). A caller may name who asks (`SolveOptions.asker`): a speaker, whose the question's *I* then is, or a turn of the log, whose *I*, *you* and *we* the question then takes. With a named asker, *everyone* and *nobody* take in the asker.
- **Its ids** are its own: `prepare` puts `?` before the question's id and the ids nested in it, so no sentence of the log is taken for it, whatever text name it was read under. A link to a sentence of the log keeps its target. A question that is the second sentence of a text, asked without the first, is asked as that sentence alone: its hook finds no sentence.
- **A question with its own MAY** asks whether it could be so: it runs without the MAY, as `couldBe`, whichever job is called. So its `always(T)` is held by a statement's `always(may(T))` too (`hual` over MAY), which holds no plain `hual` question.

`src/interpret/solve-browser.ts` exports the same jobs, each loading its module on its first call (checked at each release, [what stops a deploy](releases.md#what-stops-a-deploy)). The [Argument Map](argument-map.md#note) page loads it. A page that imports them needs `build.target: 'es2022'` (or `'esnext'`) in the site's Vite config, since the `clingo-wasm` worker uses top-level await, and `clingo-wasm` kept out of the packages the dev server bundles at its start, since a bundled copy cannot find its worker.

## Self-answer counts

`npm run sweep` asks `follows` about every doc example the translator takes whole whose reading is a statement (no act word; a verb, a clause list, or a subject with a predicate). After the statement, its own yes/no question (`yel` before it, after the call when it opens with one, [questions](../grammar/beginner/questions.md#question)) should answer *yes*; after its denial (`vul` after a one-word verb, [negation](../grammar/beginner/joins.md#negation-u)), *no*. The question is asked in the statement's own turn, so its *I*, *you* and *we* are the statement's. The sweep prints how many statements each check tried (`asserted`, `denied`; an example with no statement to deny, one the parser reads only in its context, or one whose question asks for a blank, as `har` after `yel` asks *when?*, is skipped) and each miss by `<check>:<verdict>` and the reading's first frame key, the verdict `left` where the translator leaves out the turn before the question, and `error` where the parser rejects the question (`src/interpret/self-answer.ts`). A solver change proves itself with `npm run sweep -- --diff`: the misses it fixes fall, and none rises. A miss counts under its check and key over every verdict, so one that only changes verdict (`asserted:beyond` to `asserted:unknown`, once its frame gains a row) is no new miss.

The [loop](interpreter-hosts.md#the-host) may await a job through a host's `verdict` (`src/interpret/run.test.ts`); its default verdict stays synchronous and never calls the solver.
