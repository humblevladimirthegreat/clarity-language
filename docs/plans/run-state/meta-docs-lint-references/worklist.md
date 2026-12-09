# Worklist: the dead references of `npm run -s lint:meta-docs`

The 21 findings of the references group on the tree at the end of phase 1: `paths` 13, `commands` 0, `flags` 0, `identifiers` 1, `code-cites` 7. One section per phase 2 unit, by the files the unit may edit. Each line is `file:line | rule | span | fix`: *fix* is the current target where phase 1's triage saw one, else `?` with what the triage found.

## B1: the flat pages, `ageben-spec.md` to `grammar-tables.md` (5)

```
docs/meta/doc-style.md:306 | paths | ../grammar/word-endings.md | ../grammar/beginner/word-endings.md (a sample link in quoted prose; a meta page renders on GitHub, where the flat path is dead)
docs/meta/grammar-docs.md:467 | paths | ../examples/ | ? (the folder was deleted with no successor: delete the sentence)
docs/meta/grammar-docs.md:621 | paths | ../examples/ | ? (the folder was deleted with no successor: delete the table row)
docs/meta/grammar-tables.md:3 | paths | data/word-slots.csv | ? (the sentence says the file is gone: delete the clause)
docs/meta/grammar-tables.md:3 | paths | src/parse/constructions.ts | ? (the sentence says the file is gone: delete the clause)
```

## B2: the flat pages, `interpreter.md` to `wizard-game.md` (3)

```
docs/meta/realizer.md:303 | identifiers | values.unfilled | ? (no member `unfilled` is declared)
docs/meta/translation-exercises.md:37 | paths | ../examples/ | ? (the folder was deleted with no successor: delete the table row)
docs/meta/translation-exercises.md:51 | paths | ../examples/ | ? (the folder was deleted with no successor: end the item at *Single sentences*)
```

## B3: the procedures, with `AGENTS.md` and `.claude/agents/` (6)

In a procedure (4), for the unit to fix:

```
docs/meta/procedures/drill-generation.md:8 | paths | docs/grammar/questions.md | docs/grammar/beginner/questions.md
docs/meta/procedures/drill-generation.md:20 | paths | docs/grammar/joins.md | docs/grammar/beginner/joins.md
docs/meta/procedures/drill-generation.md:57 | paths | docs/examples/ | ? (the folder was deleted with no successor: drop it from the list)
docs/meta/procedures/read-ageben.md:47 | paths | docs/examples | ? (the folder was deleted; `scripts/retie-docs.ts` line 54 and `scripts/regloss-docs.ts` line 16 still name it as a default path: drop it from the sentence only)
```

In `AGENTS.md` and an agent definition (2), for the unit to report as exact old and new text:

```
.claude/agents/checkpoint-writer.md:21 | paths | docs/examples/ | ? (the folder was deleted with no successor: end the sentence at *never a later sitting*)
AGENTS.md:148 | paths | docs/proposals/ | docs/backlog/ (the proposals moved into the backlog)
```

## B4: the cites in `src/` (5)

```
src/grammar/expand.ts:96 | code-cites | design-decisions.md#id | ? (a placeholder for a cite's shape, not a target; `design-decisions.md#<id>` is not read as a cite)
src/grammar/numbers/roles.ts:156 | code-cites | unassigned-reserved.md § Number markers on `/w/` | ? (no heading of `unassigned-reserved.md` names number markers)
src/grammar/types.ts:52 | code-cites | design-decisions.md#id | ? (the same placeholder as `src/grammar/expand.ts` line 96)
src/parse/morph-gloss-tables.ts:39 | code-cites | glosses.md § Specials | glosses.md § Senses are separate roots (its *Special pronouns* paragraph, `docs/meta/glosses.md` line 219)
src/parse/morph-gloss.ts:469 | code-cites | glosses.md § Say words | glosses.md § Round trip (its *Say words* item, `docs/meta/glosses.md` line 327; the *Say words* heading of `unassigned-reserved.md` is on reserved forms, not on the gloss)
```

## B5: the cites in `scripts/` (2)

```
scripts/optimization-ledger.ts:4 | code-cites | optimization-ledger.md#ledger | optimizations.md#ledger (`docs/meta/procedures/optimizations.md`, the anchor tag under *The ledger*)
scripts/optimize.ts:2 | code-cites | optimization-ledger.md#launcher | optimizations.md#launcher (`docs/meta/procedures/optimizations.md`, the anchor tag under *The launcher*)
```
