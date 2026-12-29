# Interpreter hosts

How a tool drives the [interpreter](interpreter.md) as a host: the host contract and its loop, writing a host, and the knowledge views a host fills. A host reads readings and never walks the parse tree for meaning ([parse or reading](interpreter.md#parse-or-reading)).

## The host

The contract is `Host<E>` in `src/interpret/host.ts`, where `E` is the host's entity; no consumer defines a second one. Every member is optional. Only `refer` is needed, and only for a command with roles, which is `beyond` without it. `refer`, a handler, `verdict`, `holds`, `told` and `accepts` may answer later, with a promise, so a step, a question or a dry run can wait on a call out of process; every other member answers at once. A host whose `refer` answers later gives `referent` too, since matching the log takes no referent from a promise.

`run` (`src/interpret/run.ts`) is the loop:

- **Order.** It dispatches a turn's readings one at a time, in order, and awaits each of the host's answers before the next call, so a turn's results do not depend on how long a call takes. A refused step whose handler answers later stops the rest of its sequence and starts its backup, as one that answers at once does (`src/interpret/run-ask.test.ts`). `plan` and the standing orders await `refer` the same way.
- **A command after one that was not done.** A command or *don't* that starts with `xan` or `xun` makes no host call when the command before it was not done ([sentence linkers](../grammar/intermediate/sentence-linkers.md#sentence-linkers)). It is `refused`, with no reply, and its `stoppedBy` names the command that could not be done, at the head of a chain of them (`src/interpret/then-stops.test.ts`). A question between the two is passed over, and so is the sentence of a stand-in, which belongs to its command; a statement between them stops nothing. One that opens a turn follows the last command of the turn before, unless another line was logged since, because a linker reads the sentence right before it. After a command that asks the person, it waits with the rest of the turn, and runs once the answer lets that command finish. A stopped standing order does not stand and a stopped withdrawal withdraws nothing, because neither was done. `plan` calls no handler, so it cannot tell what will be done: it names the command it follows as `after`.
- **The log.** A turn is logged whole or not at all (`src/interpret/run.test.ts`), but a turn that asks the person something is logged in parts, cut after the sentence that asked (`src/interpret/turn-parts.ts`).
- **Outcomes.** `parse`, `beyond`, `refused` and `ok` are distinct. *Unknown* on a yes / no question is `ok` with a *can't say* reply. A turn is `refused` when a step is refused and no backup catches it, and the steps already run stay done; every part the loop cannot read is found before anything runs, so a `beyond` turn runs nothing.
- **Pass-through.** A command runs only when every frame on it other than its force is on `PASS_THROUGH` (`src/interpret/host.ts`), since each row there cites the grammar section showing that its frame leaves what the command does unchanged. No host widens the list: it is a const and not a host member, and `accepts` only narrows.
- **Only logged.** A command or prohibition that the host's `onlyLogs` names is logged and runs nothing: it needs no handler and never stands as an order. It is for a host that reads its rules from the log.
- **Composing.** A command whose frames are on `PASS_THROUGH` or `COMPOSES`, and whose clause join is on `CLAUSE_JOINS`, runs as a tree of steps (`src/interpret/evaluate.ts`). Anything else on it keeps the turn `beyond`, with every part named, and a prohibition composes nothing. No host widens either list. The evaluator calls only `refer`, the yes / no question path and `handler`; it asks a condition exactly as a yes / no question is asked, each clause of *if A and B* as one of its own, and it walks no parse tree. A clause-join member's reading holds none of the turn's edge frames, which are on the sentence alone, so a step's `Action` holds the `sentence` it came from, and `refer` is given it: a host reads the act and the calls there, not on the member.
### Asking the person

A step that asks, and what becomes of the turn meanwhile:

- **The question.** A step can end the turn with a question, a `Question` (`src/interpret/host.ts`): `which` names its candidates, `may` asks yes or no. The loop asks *which one?* itself when a role refers to several, and a handler asks *which application?* or the permission check's *may I?* by returning `{ ok: false, ask }`. The turn is `refused`, with the question's `about` and the question under `asked`, and the sentences after the command wait with it on the session's `pending`. When more of the turn follows, the question names the act it is about (`yel velobal dar.`, *carry which one?*), as a short one would read as about the last sentence. A host asks *which one?* with `whichQuestion` (`src/interpret/reply.ts`), as the loop does.
- **A statement that asks.** `told` can ask as a handler does, for a host where a statement does something (*I carry the bell*), and the reply calls it again with the answers so far. Its turn, cut the same way, waits outside the log and enters it with the reply once every statement is told, so a statement that is refused or dropped was never logged. `conversation(session)` (`src/interpret/run.ts`) is the log the next turn is read in, the waiting turn included.
- **A question that names several.** `holds` can refuse a question, and with `which` the loop asks *which one?*. Nothing waits: the person asks again in short, the act word and the one meant (`yel zazozon.`), which reads as the question with that word put in ([short replies](../grammar/beginner/fill-ask-jobs.md#short-replies)). A bare `zazozon.` states the claim, as an answer does, so it is no reply to *which one?* here. With `ask`, the host gives the question to show (*which application?*), answered the same way.
- **Resuming.** The person's short reply resumes the command where it stopped, with the same referents, then the rest of its turn. A short reply reaches the sentence right before it, so the log is cut there: it ends with the sentence that asked, the reply comes next, and the rest of the turn is logged after it and read again there, so a later pronoun can resume the reply's noun. Only the reply's own words are taken from it, put into the step that asked, whichever clause of a join that is; a reply that says nothing in the asked role and no adjective answers nothing. For `which`, it is a [short reply](../grammar/beginner/fill-ask-jobs.md#short-replies) whose term in the asked role, referred, is one of the candidates (or the host's `pick` finds one; an adjective in the reply narrows the noun), and the handler is called again with that `answer`; for `may`, `yaol` calls it again, and `yuol` refuses the step without a call, which a backup catches. A question that follows a reply is answered after that reply. Any other turn that parses drops the command, with no host call and no backup, and the rest of its turn is logged and not run; a turn that does not parse keeps the question open. A reply is logged and not told. A step in a standing order's firing that asks is dropped, and the firing refused, since no turn of the person's gave it.
### Standing orders

- **Firing.** A **standing order** is a command that waits and runs its body each time its trigger comes true (`src/interpret/standing-orders.ts`). An order fires when its trigger turns true and not while it holds, so a lasting state fires it once (`src/interpret/standing-orders.test.ts`). An *always* with a bound (`haxual blozulul`) makes no standing order: no trigger ends an order at its bound, so the command is beyond.
- **The cap.** A turn has at most `MAX_FIRINGS` firings, a const no host changes. The cap is what guarantees that a turn ends, since an order that makes a new referent each time repeats nothing, and a depth limit does not bound the fan-out under *every*.

### The default verdict

With no host `verdict`, the loop's `defaultVerdict` counts a match only when it is **plain**, as `plain(match)` says: [standing](interpreter.md#standing) gives its path no step, it has no unsettled pair, and it went through no switch.

- A fill question gives the plain matches' bound blanks, then the held answers that hold, else *unknown*. The loop says a log term that names a person from the host to the asker, for a host's own verdict too: the asker is *you*, the host is *I*, anyone else is their name, and one the log has no name for is left out. A held leaf is already in the host's voice and stays as written.
- A yes / no question gives *no* for held state that does not hold with nothing else, *yes* for held state that holds or a plain match, else *unknown*.
- A framed match does not decide by default: counting one is a host's own verdict, which may read the match's standing through `commitment`.

## Writing a host

1. **Choose `E`**, the entity a role refers to. Give `refer` for any command with roles, and `referent` too when `E` is not a string or number, so `ask` can match by it. Give `members` when an *every* can say its things by what they are in, and only a call finds them.
2. **Give a `handler` per root** the host acts on, named by concrete sense and not by spelling. It gets the reading, the referred roles and `prohibition`, and returns effects or a `Refusal` with a reason the user sees.
3. **Give `told`** for what a statement does beyond being logged; a refusal keeps the turn out of the log, and a question asks the person first.
4. **Give `holds`** for live state the log does not hold, or a refusal when it cannot check the question. Key a fill answer by its blank's `at`, from `blankSites`.
5. **Give a `verdict`** only to count framed matches. It picks no order for an unsettled pair.
6. **Give `accepts`** to refuse parts the host cannot act on yet; it cannot make a command run that the loop holds `beyond`. It gets the session and the turn, so it can `plan` a command and refuse it before anything runs.
7. **Set `window`** when the transcript grows long: it is read again with each turn, and starts earlier when its first turn needs the one before it (*yes*, a short reply). Set `switches` when a match may widen or infer.
8. **Walk no parse tree** for meaning: [parse or reading](interpreter.md#parse-or-reading).

The wizard's engine is a host: `createGameHost` in `src/game/host.ts`.

## Knowledge views

A **knowledge view** is what one party of a conversation has access to in the log, and the evidence that party would mark for each claim (`src/interpret/view.ts`). It changes no reading and no verdict: it selects turns from the whole log and adds evidence to them. A **party** is a log speaker key, which a call's party reaches through `ViewOptions.calledAs`, filled by a host.

Access is `said` (the turn's speaker), `addressed` (its addressees), `heard` (a bystander who overheard, from the host), `saw` (someone who saw what the turn reports, from the host or the text) or `told` (the receiver of a narrated telling, from the text).

`askView` runs `ask` over the whole log and keeps the matches whose turn is in the view, since the question is the asker's about the party and not the party's own. The verdict does not change. Each of these is pinned by `src/interpret/view.test.ts`:

- **Frames are not stripped.** A claim passed on keeps its REPORTED frame, with its source, in the receiver's view.
- **Stated belief stays apart.** What the text says someone believes is a claim in the log like any other; the view supplies it beside what that holder's view answers, and decides nothing.
- **No belief.** The view says who had access to a claim, not that they believe it, since what is not stated stays empty.
- **Pronouns keep the log's binding.** A match that resumes a term from a turn the party does not have stays, marked `unseen` with that turn, since the binding is the text's and the mark keeps the match from overstating what the party knows.
- **A telling counts when it is plain.** A telling gives access only when `plain(match)` holds for it, so a telling that is denied, hedged, held by someone, asked, commanded or conditional gives none.
- **No receiver, no `told`.** A telling with no receiver gives the teller's `said` alone, and a verb with no action entry gives no access.

`told` access comes from the text for a closed list of shapes alone. The view reads their verbs and receiving roles from `ViewOptions.actions`, the [action descriptions](interpreter.md#action-descriptions), and not from a list of roots: stories are mostly narrated, and a list with a grammar section behind each row keeps the view from guessing.

| Term | Meaning |
|------|---------|
| **telling verb** | An action record whose *gives* makes the receiver hear the doer |
| **seeing verb** | An action record whose *gives* makes the doer have seen the content |
| **content** | The role that the record's calls fill with a clause; a telling takes a quote there too |
| **entries** | The receiver's entry is `told`; the teller and a REPORTED source get `said`, and the seer `saw`. Each carries the one content reading |

`recall` asks over a view past the window. It reads each turn alone, so its answer does not change when a turn leaves the window, and a resume stands for what the host's `Turn.referents` says and not for what it bound to. It is for turns a host writes itself, such as a game event.

`spellView` (`src/interpret/view-spell.ts`) spells a view match as an Ageben line under the party's own evidence, or declines with its reason. A channel it adds takes the ending for unsure strength, because the log does not say how strong the party's evidence is. A match whose entry carries a nested content reading declines as `nested`.
