---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [
    "simplify-hooks-relations-restate"
  ],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "grammar",
  "audit": "review"
}
---
Finish the command wording the bounded evaluator left on the grammar pages: agent summaries that name the command readings, how the two ways to end a standing order differ, when to pick *only if* over *if* on a command, and a plain word for what makes an `/h/` word an occasion.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`bounded-evaluator.md` P4): "the Agent summary comments of `causation.md` `#if` and `#only-if`, `clause-sequence.md` `#clause-sequence`, and `joins.md` `#and-lists-a`, `#everything-ua` and `#clause-joins` do not name the command readings P1 added to those sections."
- 2026-12-07 (`bounded-evaluator.md` P4): "`already-still-yet.md#stage-of-change` and `restrictors.md#always-hual` teach two ways to end a standing order (`yul vowurol.`, `yol huvum vowurol.`) without saying that the prohibition also forbids the act from then on while *no longer* only ends the order (`interpreter.md`, *Standing orders*); `causation.md#only-if` does not say when to pick `thebem blarl` over `thohem blarl` on a command."
- 2026-12-08 (`scope-traits-reading-changes.md` P1): "`restrictors.md#only-when-never-hal` reads circularly (*they'd be its occasions, because a restrictor's list is the whole run of occasion words on `/h/` right before it*); the page needs a plain word for *content word* (now only in its agent summary) to say what makes an `/h/` word an occasion."

**State at the refill (2026-12-08):** the first item holds only in part. The summaries of `causation.md#if` (`docs/grammar/beginner/causation.md` line 21; it names *command + if limits the instruction to that case*) and `clause-sequence.md#clause-sequence` (*an act word on `/y/` goes before the first clause only*, `yol vehohel xan vowurol.`) already name their command readings; `causation.md#only-if` (line 134; the body at section line 48 says *On a command, `thebem blarl` reads as `thohem blarl` does*) and `joins.md#clause-joins` (the body says *a command asks for each clause in it*, `yol vehohel xam vowurol.`) do not. In `joins.md#and-lists-a` and `#everything-ua` no command reading shows in the sections' own text before their first subheading; check their subsections. The second item holds: `already-still-yet.md` line 149 and `restrictors.md` line 147 (and line 365, under *Listed occasions*) each give one way to end the order, and `docs/meta/interpreter.md` *Standing orders* (line 744; *Withdrawn*, about line 766) says `yul vowurol.` runs as any prohibition does while `yol huvum vowurol.` is `ok`, logged, nothing run. The third holds: `restrictors.md` line 80 still reads as quoted, and *content word* is only in the summary at line 31.

**The change.**

1. Add the command reading to the agent summary of `causation.md#only-if` (a command + `thebem blarl` checks the condition once, as `thohem blarl` does) and `joins.md#clause-joins` (a command asks for each clause; the join says how, `xam` in order). For `joins.md#and-lists-a` and `#everything-ua`, find the command reading P1 added (`git log -S 'yol' -- docs/grammar/beginner/joins.md`); if the section or a subsection teaches one, name it in the summary that covers it; if none is there now, leave the summary.
2. In `already-still-yet.md` (line 149) and `restrictors.md` (line 147, and the note at line 365), say both ways and how they differ, in one sentence each page: `yul vowurol.` ends the order and forbids walking from then on; `yol huvum vowurol.` only ends the order, leaving walking allowed. Link the other page's way rather than teach it twice.
3. In `causation.md#only-if` (section line 48), say when to pick `thebem blarl` on a command: since it reads as `thohem blarl` does on a command, say that the two give the same instruction there and either may be used, or name the difference if `interpreter.md` or the rows give one (check `src/grammar/` rows citing `causation.md#only-if` and the `COMPOSES` rows before writing; this is a statement of the current reading, not a new one).
4. In `restrictors.md` line 80, replace the circular clause with what makes an `/h/` word an occasion, in a plain word for *content word* (for example *a word from the lexicon rather than a grammar word*, as `docs/grammar/terminology.md` line 341 frames *content word*; or link the term there if the page's stage allows the link, checked with `npm run -s lint:forward-links -- --from restrictors.md --to terminology.md`). Put the same word into the summary at line 31 if it differs.
5. If a reworded sentence is quoted by a row (`grep -rn` the old sentence under `src/grammar/`, for example `src/grammar/restrictors/core.ts`), change the quote in the same edit. Run `npm run -s grammar-rows -- --prose causation.md joins.md already-still-yet.md restrictors.md` after the edits and fix any line that does not say `0 with no verdict`.

**Files:** `docs/grammar/beginner/causation.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/beginner/restrictors.md`, and the `src/grammar/` row file of any quoted sentence (likely `src/grammar/restrictors/core.ts`). `simplify-hooks-relations-restate` edits `restrictors.md` too; whichever lands second rebases.

**Definition of Done:** `npm run -s grammar-rows -- --prose causation.md joins.md already-still-yet.md restrictors.md` says `0 with no verdict` for each; `npm run -s grammar-rows -- --check` passes; `node scripts/parse.mjs --check-lexicon 'yul vowurol.' 'yol huvum vowurol.' 'yol vowurol thebem blarl zalazun vehohel.'` glosses each with no error; `npm run verify -- --changed` passes; `npm run build` clean.
