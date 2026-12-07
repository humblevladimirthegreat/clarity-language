# Who knows what: per-party knowledge views over the log

**Status:** READY, 2026-12-02. Decided 2026-12-02 (user, recommendations applied): (1) the view gives `told` access from narration for the closed list of shapes the build's research finds, each with the channel its row names, counted only when the telling's reading is plain; (2) a said entry is a claim, never a belief; (3) a match bound through a pronoun into a turn outside the view is kept and marked `unseen`. When carried out, the rules live in a *Knowledge views* section of `docs/meta/interpreter.md` and this proposal is deleted. Plan `who-knows-what.md` landed 2026-12-07 (three phases; `src/interpret/view.ts`, `view-told.ts`, `view-spell.ts`, the reading CLI's `view` and `ask --as`; [interpreter.md](../../../meta/interpreter.md#knowledge-views) owns the result). Nothing of it is left unplanned; it is deleted once its story is done.

**Priority:** 4

**Related:** the log and matcher ([interpreter.md](../../../meta/interpreter.md): [the log](../../../meta/interpreter.md#the-log), [matching](../../../meta/interpreter.md#matching), [the host](../../../meta/interpreter.md#the-host), [the default verdict](../../../meta/interpreter.md#the-default-verdict)); code [log.ts](../../../../src/interpret/log.ts), [ask.ts](../../../../src/interpret/ask.ts), [match.ts](../../../../src/interpret/match.ts), [cli.ts](../../../../src/interpret/cli.ts), the shared readers [standing.ts](../../../../src/interpret/standing.ts) (`plain`, `commitment`), [evidence.ts](../../../../src/interpret/evidence.ts) (`evidenceOf`) and `actions.ts` (`readActions`), the realizer's [meaning view](../../../meta/realizer.md#meaning-view); grammar [vocative](/speech-moves#vocative), [past a period](/sentence-linkers#past-a-period), [evidentiality](/evidentiality#evidentiality), [second-hand and further](/evidentiality#hand-depth), [source](/evidentiality#source), [carrying a channel forward](/evidentiality#carry-forward), [holder](/holder#what-the-holder-covers). Consumers: `wizard-adventure.md` (witnesses, mysteries, `Entity.knows`), `knowledge-store.md`, `argument-map.md`, `ageben-agent.md`, `structural-search.md`.

**Depends on:** nothing unlanded. **Order:** spelling back a hand number (`th#N`) realizes only once `reading-realizer.md` lands its number unit (`lexReading:number:th` is a `noRule` gap today); until then [spell-back](#spell-back) declines with that gap.

**Design authority:** *none*. Tooling only: no form or reading changes, and the parser's accept / reject behavior does not change. Decisions 1 to 3 choose what the view counts as access and what it reports, not what any form means.

## Problem

The matcher answers what a text says: `ask(question, log)` finds the claims that fit and the frames each sits under (*reported by Azozon, denied*). It cannot answer who is in a position to know a claim. Questions about a conversation often turn on that: where will Alazun look for the book that Azozon moved while Alazun was out; could Ahelan have heard; does Azozon know that Alazun lied. The wizard needs the same for its characters (what a witness can tell you, and how they know it), the agent and the knowledge store need it for whose belief an entry is, and an argument map needs it to tell a disagreement from a gap in what each side was told.

## Goals

1. `view(log, party)`: the turns a party has access to, each with how they came by it, read from the text where the text says it and from the host where it does not.
2. `askView(question, view)`: the matcher run over one party's view, each match carrying the access and the **evidence** the party would mark, the channel, source and hand depth the [evidentiality](/evidentiality#evidentiality) pages give for that route.
3. A spell-back of a view match as an Ageben line under the party's own evidence, through the realizer, for the wizard's witnesses and the familiar's hints.
4. One shared module beside `ask.ts`, with a CLI that probes many conversations in one run.

## Non-goals

- **Presence from what the text says** (*Alazun left the hall*). Following locative claims to decide who was in the room needs inference over world state, which is the [solver](../../../meta/solver.md)'s; a host's witnesses cover the game meanwhile.
- **Belief.** The view says who had access to a claim, never that they believe it ([decision 2](#decisions)).
- Truth maintenance or retraction: the knowledge store and the solver own those.
- Reading a turn as the party would parse it alone. The log's one parse is the text's; a party's view selects from it.
- Adopting the view in the wizard, agent, knowledge store or argument map: each consumer's own proposal does that.
- Any new form, reading, or parser change.

## Design

### Parties

A **party** is a log speaker key plus the name it is called by. By default a speaker key that spells a name word (`alazun`) is called by that name, so a log written with Ageben names as speakers needs no map. A host passes `calledAs(term)` to map a call's party (through its antecedent, as `turnPersons` does) to a speaker key otherwise. A group call (`yazozonx`, [vocatives](/collectives)) reaches the named party; its associates have access only when the host lists them as witnesses.

### Access

Access is per turn, kept by the turn's index in the log, so turn persons and `listener(N)` ids stay as the whole log gives them.

| Access | Who | From |
|--------|-----|------|
| `said` | the turn's speaker | the log |
| `addressed` | each of the turn's addressees | `LogEntry.addressees`: the turn's own calls, else the speaker's last call, else the other of two speakers (decision D16 in `log.ts`; [past a period](/sentence-linkers#past-a-period): `zawan` in the next sentence is the one called, until the next call) |
| `heard` | a bystander who overheard the speech | the host: `Turn.witnesses`, `{ party, how: "heard" }` |
| `saw` | someone who saw what the turn reports (a narration line, a game event) | the host: `Turn.witnesses`, `{ party, how: "saw" }` |
| `told` | the receiver of a narrated telling | the text: the closed list of shapes U2 finds, when the telling's match is plain (`plain` in `standing.ts`) or, for a REPORTED source, when the source's `commitment` is `yes` ([decision 1](#decisions)) |

A turn that names no addressee (three speakers, no call yet) is its speaker's alone unless the host lists witnesses. This settles the idea's first question: the log already decides who a turn is for, and the grammar backs it.

### Evidence

Each match in a view carries the evidence the party would mark for it, by the [evidentiality](/evidentiality#evidentiality) rules. The speaker's channel is read with `evidenceOf` (`evidence.ts`) from the match's frame path, carried frames included ([carrying a channel forward](/evidentiality#carry-forward)): the entry whose `whose` is `speaker`, its `channel`, `source` and `hand`. The view reads no channel or number frame itself.

| Access | The speaker's channel on the reading (`evidenceOf`) | The party's evidence |
|--------|--------------------------------------|----------------------|
| `said` | any | the reading's own frames; nothing added |
| `addressed`, `heard` | LIVE or MEMORY | REPORTED, source the speaker, `th#2` ([second-hand](/evidentiality#hand-depth): told by someone who was there) |
| `addressed`, `heard` | REPORTED with `th#N` | REPORTED, source the speaker, `th#N+1` |
| `addressed`, `heard` | any other channel, or none | REPORTED, source the speaker, no hand number |
| `saw` | (the turn's words are a report of the event) | MEMORY |

A channel under a holder seam is the holder's, not the speaker's ([holder](/holder#what-the-holder-covers)), so a reading with a holder gets the *any other channel* row: `evidenceOf` marks that channel `whose: "holder"`.

### Asking a view

`askView(question, view, host, options)` runs `ask` over the whole log and keeps the matches whose top reading's turn the party has access to, each with its access and evidence. The question is read against the whole log (`readQuestion`), because it is the asker's question about the party, not the party's own. The verdict does not change: a consumer hands the view's matches to the [default verdict](../../../meta/interpreter.md#the-default-verdict) or its own.

- **Frames are never stripped.** A claim Azozon passed on from Ahelan stays under its REPORTED frame with Ahelan as source in Alazun's view, one remove deeper by the evidence table. This settles the idea's third question.
- **Stated belief stays apart.** What the text says someone believes ([holder](/holder)) is a claim in the log like any other; `ask` with a holder filter finds it. A holder claim that differs from what that holder's view answers is the false-belief case. The view supplies both sides and decides nothing.
- **Pronouns keep the log's binding.** A turn the party heard may resume a term from a turn they did not hear. The match stays, marked `unseen` with the turn the antecedent sits in ([decision 3](#decisions)), so a verdict or consumer can treat it as unknown.

Worked case, in English, house cast:

1. Azozon, calling Alazun: *The book is in the box.*
2. Azozon, calling Ahelan: *The book is on the shelf.*

`ask` over the whole log answers *where is the book?* with both places. Over `view(log, alazun)` it answers the box, `addressed`, with evidence REPORTED, source Azozon; over `view(log, ahelan)` the shelf. *Where does Alazun think the book is?* has no answer from the text: no holder claim says it, and the view is evidence for one, not a reading of one.

### Spell-back

`spellView(match)` builds the match reading's [meaning view](../../../meta/realizer.md#meaning-view) (`project`), replaces the speaker's channel, source and hand members with the party's evidence, and realizes it. *The book is in the box* in Alazun's view spells as the claim under `thebam blazozon` (*according to Azozon*). It declines, with a reason, when the reading is nested (not a top reading), is not a statement (`statementKind`, `src/interpret/kinds.ts`, gives other than `fact`), has a holder seam (an `evidenceOf` entry with `whose: "holder"`), or the realizer files a gap (the hand number, until `reading-realizer.md`'s number unit lands). Checked 2026-12-02: `zazozon thebam blazozon vudurul.` round-trips; `zazozon thebam blazozon throdol vudurul.` files `gap:noRule lexReading:number:th`.

### Where it lives

`src/interpret/view.ts` beside `ask.ts` (the idea's fifth question): every consumer asks the same thing, and a second copy would drift. Spell-back is `src/interpret/view-spell.ts`. The CLI is `reading.mjs`, beside its `log` and `ask` commands.

## Decisions
<a id="decisions"></a>

Decided by the user 2026-12-02, each the recommendation.

1. **Access the text states.** The view gives `told` access from narration for a closed list of shapes, each with the channel its row names: a telling with a receiver and a clause content (`zazozon vezuyol balazun darl zodozel veruvol.` gives Alazun the content), a REPORTED source (`thebam blazozon` gives Azozon a `said` entry), and perception verbs with a clause content, as the build's research finds them, each verb checked against its action description (the *tell* and *see* entries `readActions` reads). A telling counts only when its match is plain by the default verdict's test, the exported `plain` of `standing.ts`. A REPORTED source hands the claim to its source, so its match is never plain; it counts when `commitment(standingOf(path), { kind: "told", party })` is `yes` for that source. Why: stories are mostly narrated, so without it a view helps only dialogue logs, and a closed list with a grammar sentence per row keeps the view from guessing. Rejected: the tell verb alone; no text access at all. The research's table (shapes, verb roots, channels, counter-cases), each row with a grammar sentence behind it, is copied here when it lands.
2. **A plain statement is not its speaker's belief.** A said entry is a claim, never a belief; belief comes only from a holder or a stance. The exported `commitment` of `standing.ts` says at most what the text commits the speaker to, never what they believe; a holder's view is `commitment` with a `view` owner, read from a holder claim in the log like any other. Why: what is not stated stays empty, and *Azozon said* stays apart from *Azozon thinks*, the distinction the bias-awareness theme of [purpose](/purpose) rests on. Rejected: a firm plain statement marking belief.
3. **A pronoun bound into a turn the party missed.** Turn 1 (Azozon to Ahelan): *Alazun has a cat.* Turn 2 (Azozon to Alazun): *It is black.* In Alazun's view, *is Alazun's cat black?* still matches through the log's binding, marked `unseen` with the turn the antecedent sits in. Why: the binding is the text's and the match is real; the mark lets a verdict or consumer treat it as unknown. Rejected: no mark (overstates what the party knows); dropping the match (hides what the text says).

## Open decisions

None. A decision the user must settle, found during a run, goes here, and this proposal moves to `draft/`.
