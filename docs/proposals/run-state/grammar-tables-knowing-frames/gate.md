# Gate numbers

## (1) After P3: rows per family (`grammar-rows --check FILE`, expanded)

| Family | File | Rows written in P3 | Rows expanded |
|---|---|---|---|
| knowing | `knowing/channels.ts` (KN2) | 9 | 28 |
| knowing | `knowing/moods.ts` (KN3) | 5 | 29 |
| knowing | `knowing/holder.ts` (KN4) | 2 | 29 (file total) |
| knowing | `knowing/say.ts` (KN4) | 6 | 9 (file total) |
| knowing | `knowing/core.ts`, `knowing/may.ts` (KN1, P2) | | 11, 5 |
| **knowing** | 6 files | 22 in P3 | **111** |
| **residue** | `residue/core.ts`, `contrary.ts`, `phase.ts` (P2) | 0 in P3 | **51** (7, 18, 26) |

All 23 grammar files: 486 rows, 0 findings; `--lint` 0; `--rulings` 5 lines, 0 problems.

## (2) Agent spend per unit (`npm run token-report -- --agent <ID>`)

| Unit | API calls | Weighted tokens | Peak context |
|---|---|---|---|
| KN2 | 53 | 0.6M | ~101k |
| KN3 | 41 | 0.4M | ~71k |
| KN4 | 53 | 0.5M | ~93k |

## After P4: the knowing engines

E1 moved 4 parser rules to rows and kept 9 predicates; E2 moved the `stance` profile, 5 frame keys and 2 classes, and kept the `say` profile and the `contrary-stance` exception; E3 moved nothing (no `solve` field). Spend from the completion notices: E1 47 calls, 89k subagent tokens, 6.1 min; E2 27 calls, 49k, 4.1 min; E3 5 calls, 20k, 0.3 min. `grammar-rows --check`: 23 files, 486 rows, 0 findings.

## After P5: the residue engines

E4 moved 2 parser rules to rows (`retiredNotYet` out of `RETIRED`, run by `enforceWordRejects`; `isZoneStance` into `PREDICATES` under `sentence.hookUnit.zone`) and kept 2 predicates (`isZoneStance`, `enforceDirectiveRemarks`) and the `constructions.ts` entry; E5 moved 11 frame keys and 5 profiles (`mirative`, `contrary`, `phase`, `residue`, `notional`), no class row, and kept the `contrary-stance` and `contrary-intention` exceptions; E6 added the residue `core.ts` and `contrary.ts` to the solver's pair guards and 5 `frameRefs` lines, moved no rule, and kept `zoneOk` and `readingFrames` as code. No difference found. Spend from the completion notices: E4 33 calls, 62k subagent tokens, 5.6 min; E5 26 calls, 45k, 4.7 min; E6 24 calls, 45k, 4.5 min. `grammar-rows --check`: 23 files, 486 rows, 0 findings; `engine-diff` 0, sweep unchanged, full verify 0 new.

## (3) After P5

### Differences per teaching H3

Summed from `rs1.md` to `rs3.md`, `kn1.md` to `kn4.md` and `e2.md` (the M files' differences are all logged again there, except `m2.md` items 2 and 3, which are not differences). E2's second item is counted here; the plan's running count of 38 left it out and counted `m2.md`'s three.

| Teaching H3 | Differences |
|---|---|
| `knowing.md#live-vs-memory` | 2 (KN1 1, E2 1) |
| `knowing.md#may` | 1 |
| `evidentiality.md#evidentiality`, `#forecast` | 1 |
| `evidentiality.md#evidence-clause` | 1 |
| `holder.md#what-the-holder-covers` | 2 |
| `dated-channel.md#counting-from-now` | 2 |
| `residue-and-former.md#residue` | 1 |
| `residue-and-former.md#former-climate` | 2 |
| `contrary-to.md#contrary-to-stance` | 6 |
| `mirative.md#mirative` | 4 |
| `contrary-to.md` and `mirative.md`, the `remark` escape `attitude×sake` | 1 |
| `notional.md#follow-up-endings-notional` | 1 |
| `already-still-yet.md#ever-never` | 1 |
| `already-still-yet.md#stage-of-change` | 1 |
| `permission-consent.md#say-words` | 1 |
| `permission-consent.md#consent` | 1 |
| **Total** | **28** over 15 H3s (RS1 4, RS2 11, RS3 2, KN1 4, KN2 2, KN3 0, KN4 3, E2 2; E1, E3 to E6 0) |

Merged with the M files' duplicates, they make the 29 items of `knowing-frames-rulings.md` (ideas folder); 16 of them are solver gaps.

### Predicates kept

- **Parser, knowing (E1, 9):** `enforceUnpicked` (`unpickedContent`), `enforceOffsets` (4 rows), `enforceStanceNumber` (`handDepth` ×2), `enforceHandDepthChannel` (×2), `enforceSayHost`, `enforceSaySpeaker`, `enforceDirectiveRemarks` (`directiveMay`, `directiveChannel`, `directiveMirative`), `enforceRetiredWord` (`retiredDeonticRoot`), and `retiredChannelRoot` as a `PREDICATES` entry. `unpickedHost` is still read from `data/word-slots.csv`.
- **Parser, residue (E4, 2):** `isZoneStance` (a `PREDICATES` entry under `sentence.hookUnit.zone`, with `enforceZone`'s channel-sign and stand-in checks beside it) and `enforceDirectiveRemarks`; `constructions.ts` keeps the `retiredNotYet` and `retiredChannelRoot` entries for their error text.
- **Scope stage and reader (E2, E5):** the `say` profile, the `EXCEPTIONS` entries `contrary-stance` and `contrary-intention`, and `detail:unpicked`.
- **Solver (E3, E6):** no rule moved. `mayChoice`, the holder host, `ownChannel`, the `stance.channel` member in `pairFrame`, `zoneOk` and `readingFrames` stay code, and solver rows 53 to 59 with them.

### Fields missing

Each holds back the rows named; the full list is in `grammar-tables-later-batches.md` (ideas folder).

| Field | Rows held back |
|---|---|
| A signed, nonzero number body, and the amount of the time measure hosted in the `/b/` | `channelOffsetSign` (3), `hingeOffsetWarrant`, the offset reader row: 5 |
| A partner or host slot that is any of several sets | `hingeOffsetWarrant`; makes `channelRankOffset` and `handDepthChannel` two rows each |
| A slot over some members of a set (`members` or `exceptMembers`) | `handDepthChannel`, `directiveChannel`; 12 phase rows written singly |
| A holder's host exempt on a slot, and a scope for the clause of a directive act word | `directiveMay`, `directiveChannel`, `directiveMirative`: 3 |
| A number body's value | `handDepth` (2) |
| A slot test for an ordinary content word | `unpickedContent` |
| A reader value that moves another word's value | the reading part of `overlay.ohevem.w` |
| A slot naming a list of closed roots | `retiredDeonticRoot` (and `retiredChannelRoot`) |
| Slot fields for the say family's part, reach and `-x`, and a scope for a statement whose clause holds the speaker | `saySpeaker`, `sayHost`, `reserved.sayPlural`: 3 |
| A hosted stand-in by its ending, read by a reader key | `stance.channel.grounds` names `hostedTerm` |
| A family-level pair exception in scope order | the scope side of `contrary×stance`, `contrary×intention` |
| A slot condition for what may follow `uom` | `sentence.hookUnit.zone` (`isZoneStance`) |
| A `solve` template for the knowing and zone rules | solver rows 53 to 59, `zoneOk` |
