# KN1: core knowing rows (knowing.md, dated-channel.md)

Rows in `src/grammar/knowing/core.ts`. Each difference below is logged, not acted on: the row follows the engine. Repro lines run `node scripts/parse.mjs --check-lexicon` in the KN1 worktree.

## knowing.md

### Live vs memory {#live-vs-memory}

- **D1** Page (agent summary): *Never both on one claim.* `'zazozon thevum thugem vowurol.'` → `z-Azozon | th-MEMORY | th-LIVE | v-walk` (accepted). No row states the count (a `count` over `clause`, slot `overlay.evidential` `th`, max 1, would); LIVE and MEMORY rows are P3's `overlay.evidential` set row.

### MAY {#may}

- **D4** (not a page sentence) D-77 lists the directive acts as `yol`, `yom`, `yor`, `yul`, `yum`; the parser's set `parser.DIRECTIVE_ACTS` adds `yur` (*hold off*). `'yur thomam vowurol.'` → `ERROR thomam: a command, request or prohibition is not a claim, so MAY has no reading on it — knowing.md#may` (rejected `directiveMay`). knowing.md names no act list (*a command, request, or prohibition*), and no grammar page lists the directive acts without `yur` as a set.

## dated-channel.md

### Counting from now {#counting-from-now}

- **D2** *RESIDUE and FORMER do not locate time, so they take no offset.* `'zazozon haram blugorum grugel vowurol.'` → `z-Azozon | [h-RESIDUE | [bl-hour | g-minus-three]] | v-walk`; `'zazozon helam blugorum grugel vowurol.'` → `z-Azozon | [h-FORMER | [bl-hour | g-minus-three]] | v-walk` (both accepted). The same for *a dated claim always says how you know it* (this H3 and #dated-channel-sitting) against MAY and NOTIONAL, and against D-10 (*every offset from now sits on an evidential, a forecast or a PLAN*): `'zazozon thomam blugorum grugel vowurol.'` → `z-Azozon | [th-MAY | [bl-hour | g-minus-three]] | v-walk`; `'zazozon theyum blugorum grugel vowurol.'` → `z-Azozon | [th-NOTIONAL | [bl-hour | g-minus-three]] | v-walk` (accepted). Judged `prose.pending` (3 sentences).
- **D3** *LIVE `thugem` takes no offset of either sign.* `'zazozon thugem blugorum gramol vowurol.'` → `z-Azozon | [th-LIVE | [bl-hour | g-zero]] | v-walk` (accepted; `offsetSign` treats zero as unsigned). #now says *Zero has no sign, so the one-way words take it too* and that LIVE *needs* no offset, so this may be no difference: the page does not say whether LIVE takes zero.

## Fields

- **F1** a slot test for *ordinary content word* (the word's `reading` is `ordinary`). Holds back `unpickedContent` (predicate `enforceUnpicked`).
- **F2** an exemption for a holder's host frame on a slot (`yol thomamazozon vowurol.` is accepted). Holds back `directiveMay` (predicate `enforceDirectiveRemarks`); also `directiveMirative`, `directiveChannel`.
- **F3** a signed, nonzero number body, and *the amount of the time measure hosted in the `/b/`* (offset vs source). Holds back `channelOffsetSign` (3 rows: MEMORY, LIVE, PLAN; predicate `enforceOffsets`) and `hingeOffsetWarrant`.
- **F4** a partner slot that is any of several sets (directive act, channel, PLAN). Holds back `hingeOffsetWarrant`; makes `channelRankOffset` two rows (evidential, PLAN).
- **F5** a reader value that moves another word's value (`values.ending` → unpicked, read-context.ts). Holds back the reading part of `overlay.ohevem.w`.
