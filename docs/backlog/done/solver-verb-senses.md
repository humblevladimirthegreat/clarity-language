---
{
  "epic": "solver-testing.md",
  "after": [],
  "related": [
    "solver-noun-endings"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Fixes a wrong answer with no report: the solver writes a verb as its root alone, so a verb on `-m` and the same verb on `-l` are one act, though "The ending picks the sense as always" (`predication.md#in-progress`). *Azozon struggles* answers *Azozon fights* with *yes*.

**Cause:** the act's term is the root's name. `claim` in `src/interpret/translate.ts` takes the functor from `thingKind` (`src/interpret/translate-numeric.ts`), which reads no ending. The same key is used by `closedVerbs` (`src/interpret/translate-closed.ts`), which takes the other sense for the listed verb and shuts nothing out, by `Translator.verbs`, and by `underWaySection` (`src/interpret/translate-under-way.ts`), whose comment says that a term holds the root alone.

Found 2026-12-25 by `event-roots-walking-walks` and run again the same day. The root `uvuvu` is *fight* on `-l` and *struggle* on `-m`:

| Said | Asked | Answer today | Should be |
|------|-------|--------------|-----------|
| `zazozon vuvuvum.` | `zazozon vuvuvul.` | *yes* | *unknown* |
| `zazozon vuvuvul.` | `zazozon vuvuvum.` | *yes* | *unknown* |
| `zazozon vuvuvum vul.` | `zazozon vuvuvul.` | *no* | *unknown* |
| `zazozon vuvuvum. zazozon vuvuvul vul.` | what clashes | the two | nothing |
| `zazozon vuvuvum val.` | `zazozon vuvuvul.` | *yes* | *no*, as `zazozon vowurol val.` answers `zazozon vozuyel.` |
| `zazozon guvuvum.` | `zazozon vuvuvul.` | *yes* | *unknown* |
| `zazozon guvuvum.` | `zazozon vuvuvum.` | *yes* | *yes* |
| `zazozon zalazun zal vuvuvum.` | `zalazun vuvuvul.` | *yes* | *unknown* |
| `zual vuvuvum.` | `zazozon vuvuvul.` | *yes* | *unknown* |
| `zazozon vuvuvum. zalazun vuvuvur.` | `zalazun vuvuvul.` | *yes* | *unknown* |
| `zazozon vuvuvum. zalazun vuvuvur.` | `zalazun vuvuvum.` | *yes* | *yes* |

`zazozon vadurom.` ? `zazozon vadurol.` and `zazozon voyobam.` ? `zazozon voyobal.` are *yes* too, so the fault is every root's with two senses and not this one's. A verb on `-r` has the sense of the word it resumes. The noun half is `solver-noun-endings`'s, and nouns and verbs both go through `thingKind`: whichever story lands second uses the name for a sense that the first one chose.

## Definition of Done

- Each row of the table above is a solver test with the answer in its last column, and so are the *dash* and *bag* pairs, both ways round.
- `npm run engine-diff -- --diff` changes only sentences with a verb or an event on `-m`, or one that resumes it, and the handoff names each kind of change.
- `npm run truth-check` and `npm run solver-laws -- --jobs 9` pass.
- `npm run round-trip -- --check` passes.
- `npm run verify -- --since origin/main` passes.
