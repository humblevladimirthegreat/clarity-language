S2 survey: every place the scope stage, the reader and the solver branch on a tree position, and the tree sites each of the ten `PREFER_SLOTS` means; surveyed at commit `f55ab64f`.

Read-only. Tree terms follow `src/parse/types.ts`: an utterance's `left` (`LeftEdge`: `vocatives`, `interjections`, `polars`, `hook`, `moreHooks`, `leadForce`, `force`), its `bodies[b]` (`BodyClause`: `linker`, `topicMarker`, `clause`), a clause's `units[k]` (`Unit` kinds `np`, `vp`, `predicate`, `h`, `linker`, `hook`, `clauseCoord`, …), `clause.dependent`, an `NpCoord`'s `parts[p].items[i]`, a package's `adjs[]`, and a word's text index `word.at`. **k±1** is the neighbouring clause unit; **at+1** is the next word in text, across unit boundaries.

## 1. Position sites in the scope stage, the reader and the solver

Kinds: **abs** an absolute site (a fixed node and index); **rel** relative to a found node (a unit or word next to it); **ord** text order between two found nodes; **last** the last of a list.

### Scope stage (`src/parse/scope.ts`, `src/parse/classify.ts`)

| # | file:line | What it decides | Tree site tested | Kind |
|---|---|---|---|---|
| S1 | scope.ts:343-353 `newMemberHead` | the word a role phrase brings in as a new member | `NpCoord.parts[0].items[0].package.head`, or `parts[0].join` when `items` is empty | abs |
| S2 | scope.ts:367-374 `titledPhrases` | the phrases a titling hook names bring nothing in | `units[k]` = `hook` on `-n`, `k > 0`, `units[k+1]` exists; marks `units[k-1]` and `units[k+1]` when `np` | rel |
| S3 | scope.ts:387-395 `framedLandmarks` | a framed hook's landmark binds under the frame | `units[k]` = `hook` with a frame-word modifier, `units[k+1]` = `np` | rel |
| S4 | scope.ts:418-431 `restrictorOccasions` | an `/h/` restrictor's occasion list | `units[k]` = `h` restrictor; the run `units[j]`, `j = k-1 … 0`, while `h` on `/h/` and not a restrictor | rel (run to the left) |
| S5 | scope.ts:195-198 `mayRightBefore` | MAY's *right before* anchor kept on a pair | MAY frame word at `n`, a `/th/` frame word at `n+1` (`word.at`) | rel (at+1) |
| S6 | scope.ts:200, 230-232 `position`, `orderPair` | a `textOrder` pair case: earlier covers later | `word.at` of the two frame words; a tone frame at `tone.at - 0.5` | ord |
| S7 | scope.ts:206-210 `orderPair` | holder over the host its seam sits on (`wordShape`) | the same word: holder frame and `holderHost` frame on one `LexWord` (inside the word, the `-x` seam) | abs (word-internal) |
| S8 | scope.ts:472-492 `edgeFrames` | edge frames: calls, greeting bid, act words, reactions | `left.vocatives[]`, `left.leadForce`, `left.force`, `left.interjections[]` | abs |
| S9 | scope.ts:526-538 `collectClause` | one record per clause-join member; an earlier member's binders reach later ones | `units[k]` = `clauseCoord`: `coord.first`, then `coord.links[i].clause` in order | abs + ord |
| S10 | scope.ts:540-544 `collectClause` | a dependent is a nested record | `clause.dependent.clause` | abs |
| S11 | scope.ts:548, 554-575 `islandsIn` | scope islands and verb-list items are nested records | any `island` node or `itemUnits[]` under `clause.units` | abs (anywhere under) |
| S12 | scope.ts:637-655 `turnTones` | a sentence-initial rest tone frames the clause of its first colored body word, else the edge | tone `initial`; first word of `tone.words` under `utterance.bodies` | abs + ord |
| S13 | scope.ts:658-673 `isBareEdge`, `greetingHead` | a greeting: the named citation alone | `left` empty (no `force`, `leadForce`, `hook`, `vocatives`, `interjections`, `polars`), no `body.linker`, no `body.topicMarker`; `body.clause.units[0]` = `np`, its `parts[0].items[0].package.head` | abs |
| C1 | classify.ts:840-846 `markMentions` | a `gl-` word is the mention marker | flat word list: `words[i].gl` and `words[i+1]` a `writingSpan` | rel (at+1) |

### Reader (`src/interpret/read*.ts`)

| # | file:line | What it decides | Tree site tested | Kind |
|---|---|---|---|---|
| R1 | read.ts:261-279 `leftDetails` (called read.ts:349) | an `onLeft` hook describes the noun on its left | `units[k]` = `hook` with `onLeft`; `units[k-1]`, its last non-`/w/` word, skipping a noun package's `/ɡ/` adjectives | rel |
| R2 | read.ts:286-296 `titleLeft` (called read.ts:342) | what a `-n` hook titles with its landmark | `units[k]` = `hook` on `-n`; kind of `units[k-1]` (`vp` → `v`, `predicate` → `g`, `np` → its level, `h` → `h`) | rel |
| R3 | read.ts:350, 431-445 `pendingHook` | a hook's landmark | `units[k]` = `hook`; `units[k+1]` = `np` or `vp` hosts | rel |
| R4 | read.ts:360-366 `sharedHookList` | a hook right after a list's join word is SHARED | hook `word.at` = role list's `join.at + 1` | rel (at+1) |
| R5 | read.ts:382-389 `countedNumber` | a counted noun's number | `np` with one part, one package item, no join; `package.adjs.at(-1)` a number | last |
| R6 | read.ts:400-416, 426-429 `countedRange`, `readUnits` | a range on a counted noun | `units[i]` = `hook` job `span`; `units[i+1]` = `predicate` number; `units[i-1]` counted `np` (R5); `units[i-2]` = `hook` gives the landmark | rel (k-2 … k+1) |
| R7 | read.ts:617-625 `stackedHinge` | a `/th/` hinge with no `/b/` shares the next hinge's | hinge frame word at `n` with no `hosted`, hinge frame word at `n+1` | rel (at+1) |
| R8 | read.ts:646-652 `stackedNounHinge` | the same among a noun's `/ɡ/` details | detail word at `n`, detail word at `n+1` | rel (at+1) |
| R9 | read.ts:633-642 `groundsBinders` | a binder before a `blarl` takes its `grounds` link | binder `word.at` < the `blarl` word's `at` | ord |
| R10 | read.ts:784-790, 849 `edgeLinks` | polar and discourse-hook links, on the first body only | `left.polars[]`; `left.hook`, then `left.moreHooks[]` in text order; only `bodies[0]` (`bi === 0`) | abs + ord |
| R11 | read.ts:754-782, 848 `edgeDetails` | edge-word modifiers; a greeting bid hosts its name | `left.vocatives[i]` with `left.vocativeAdjs[i]`; `left.interjections[i]` with `left.interjectionMods[i]`; every body | abs |
| R12 | read.ts:1067-1069 `carryEnds` | which act word ends a carried frame | `left.leadForce ?? left.force` | abs |
| R13 | read.ts:509-515 (clause join) | members' readings and clause groups | `clauseCoord`: `terms[0]` for `first`, `terms[i+1]` for `links[i].clause` | abs + ord |
| R14 | read-context.ts:571-579 `unpick` | an unpicked marker moves to the frame after it | `unpicked` detail word at `n`, frame word at `n+1` | rel (at+1) |
| R15 | read-terms.ts:323-329 | a verbless clause's claim is its last predicate adjective | parser's `predicateAdjs(clause, pkg.adjs)`, `.at(-1)` | last |
| R16 | read-terms.ts:437-441 | a factor counts the last scale detail | `out[out.length-1]` among a join's details | last |
| R17 | read-terms.ts:553 | a tag on the last part of a coord | `part === coord.parts.at(-1)` | last |
| R18 | read-reply.ts:66-71 `lastMain` | the clause a reply with no blank applies to | last member of `claim.clauses` (a clause join), recursively | last |
| R19 | read-reply.ts:283-285 | a denial's join goes on the verb list's last part | `verb.parts[length-1]` | last |

### Solver (`src/interpret/translate-links.ts`)

| # | file:line | What it decides | Tree site tested | Kind |
|---|---|---|---|---|
| T1 | translate-links.ts:269-272 `thenRules` | row 50's `then(E1,E2)` per `xan` step | clause-join members `i-1`, `i` in order | ord |

The solver branches on no other tree position: *the claim before* a discourse hook (translate-links.ts:2-9, 126, 155) reaches it through the reader's link target (`discourseTo`, `prevTo`), a sentence id, not a tree site.

**Counts:** scope stage 14 (scope.ts 13, classify.ts 1); reader 19; solver 1. By kind (a site with two kinds counts in both): abs 12 (S7 word-internal), rel 13 (6 by `word.at + 1`: S5, C1, R4, R7, R8, R14), ord 7, last 6.

**Shape of the list.** Only the *abs* sites on `left.*`, `bodies[0]`, `units[0]` and `clauseCoord` members are the same kind of site as the parser's (`structureVisitor`: the utterance's left hooks, each clause's units, `clauseCoord`). The other 22 (13 rel, 3 ord only, 6 last) are *k±1* or *at+1* neighbours of a node found first (a hook, a restrictor, a hinge), a text-order test between two found words, or the last of a list. A `Position` vocabulary that names only absolute sites does not hold them; it would need an anchor plus an offset (`after: hook`, `before: restrictor`, `nextWord`).

## 2. The ten `PREFER_SLOTS` (`src/grammar/types.ts:214`)

**Who reads `preferSlot` today:** only `src/grammar/render.ts:125` (`preferString`, prose for the page block). No file under `src/realize/`, `src/interpret/` or `src/parse/` reads it. The realizer orders a body by its own closed lists in `src/realize/body-order.ts`: `BODY_POSITIONS` (25 named positions, :18-63; `STATEMENT_ORDER` :69, `VERB_FIRST_ORDER` :75) and `OPENING_POSITIONS` (7, :78-91; `OPENING_ORDER` :97), checked by `src/realize/body-order.test.ts:9-22`. Rows that set it: `src/grammar/discourse-hooks.ts:81` (`hook`), `src/grammar/holder.ts:22` (`afterRoles`), `src/grammar/join-relations.ts:82` (`beforeVerb`); `render.test.ts:24` (`beforeVerb`).

Realizer rows are `docs/meta/realizer.md` line numbers, the kind-1 / 1c rows of `m4-matcher-realizer.md` (lines re-checked at this commit for 50, 53, 54, 59, 66, 70, 71, 73, 78, 125).

| Slot | Tree sites it means | Realizer position (body-order.ts) | realizer.md rows | Rows in `src/grammar/` |
|---|---|---|---|---|
| `hook` | `left.hook`, `left.moreHooks[]` (the turn's opening hooks); in a body, `units[k]` = `hook` with job `discourse` | `OPENING_POSITIONS.front` (:83, `link-discourse.ts:18`) | 53, 95 | `discourse-hooks.ts:81` |
| `first` | `bodies[b].clause.units[0]` (first unit of the body, after `linker` / `topicMarker`) | `early`, `askedFirst`, `lead`, `blankPredicate`, `detailsFront` (:20-28) | 70, 82, 89 (and 49, 52, 1c) | none |
| `afterFirstPhrase` | `units[k+1]` after the first `np` / `predicate` the word joins; inside a predicate, after `adjs[0]` | `detailsLead` (:36), `predicate`'s same-role hook (:40, `claim.ts:240`) | 59, 60, 122 | none |
| `afterRoles` | after the last `np` unit of level `z` / `d` and before the `vp` unit: `units[k]`, `k` = last role index + 1 | `framedEarly`, `late` (:32-34, `body-frames.ts:13`) | 71, 73, 74, 76, 86, 88 | `holder.ts:22` |
| `beforeVerb` | `units[v-1]`, `v` the `vp` unit's index | `detailsBefore` (:38, `body-details.ts:12`) | 50, 66, 108, 147 | `join-relations.ts:82` |
| `afterVerb` | `units[v+1 …]`: after the `vp` and the `b` role | `after`, `detailsAfter`, `restrictors`, `resumes`, `detailHinges`, `hinges`, `says` (:42-55) | 64, 65, 80, 81, 87, 124 | none |
| `last` | the last unit of `clause.units` | `zones`, `stanceList`, `grounds`, `standInClause` (:56-62) | 67, 78, 79 | none |
| `beforeHost` | the word right before its host word (`at = host.at - 1`), in the host's unit: a tone mark, a `gl-` adjective, a `/w/` on a hook | `withAttached` (`claim.ts:214`); not a body position | 54, 102, 103, 125, 151 | none |
| `afterHost` | the word right after its host (`at = host.at + 1`): a `bl-` word after a channel, a built word, a hinge | inside the piece (`terms.ts:242, 505`); not a body position | 72, 84, 170 | none |
| `onSeam` | inside the host word: the `-x` seam of a `/th/` host (`LexWord` family `x`, `leftRoots` + seam) | the host's piece (`frames-stance.ts:52-83`); not a body position | 73, 105 | none (holder row says `afterRoles`, the host's place) |

Parse witnesses (`node scripts/parse.mjs --check-lexicon`, at this commit):

```
al zalazun vowurol.
  additionally | z-Alazun | v-walk
yal al zalazun vowurol.
  y-statement | additionally | z-Alazun | v-walk
zazozon han blalazun vowurol.
  z-Azozon | [h-including | bl-Alazun] | v-walk
zazozon vowurol han blalazun.
  z-Azozon | v-walk | [h-including | bl-Alazun]
han blalazun zazozon vowurol.
  [h-including | bl-Alazun] | z-Azozon | v-walk
zalazun theyomazozon vudurul.
  z-Alazun | th-CLUES-Azozon | v-departure
zazozon vowurol herulal hal.
  z-Azozon | v-walk | h-rain | h-only-when
alahexon.
  Alahen-minutes
ur bazozon zalazun vezuvel.
  ERROR ur: a resume hook (-r) points back and takes no noun on its right — in-clause-hooks.md#hook-resume
zazozon vowurol xam ur bazozon zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | [from.there | b-Azozon] | z-Alazun | v-walk]
```

The join relation on `/h/` parses at `first`, `beforeVerb` and `afterVerb`; its row prefers `beforeVerb`. The holder sits `onSeam` of a host that sits `afterRoles`: the one row that sets a slot names the host's place, not the holder's.

### What the slots are, in tree terms

- **Absolute in the body** (4): `first`, `last` (an index of `clause.units`), and `hook` (`left.hook`), the same kind of site as the parser's `structureVisitor` sites.
- **Relative to a role or the verb** (4): `afterFirstPhrase`, `afterRoles`, `beforeVerb`, `afterVerb`: a unit index found from another unit's kind (`np` level, `vp`). No parser enforce site and no reader site in section 1 tests these; the reader reads role and verb by kind, not by index.
- **Relative to a host word** (3): `beforeHost`, `afterHost` (`at ± 1`), `onSeam` (inside the word). These match the reader's *at+1* sites (R4, R7, R8, R14) and the scope stage's (S5, C1, S7) in shape, not in name.
- The realizer's own vocabulary is finer: 32 positions (25 body, 7 opening), each with its anchor; every `PREFER_SLOTS` value is a group of them, and three slots (`beforeHost`, `afterHost`, `onSeam`) are inside a piece, below the body positions.

## 3. One position list or two

Options:

1. **One list.** `at` on a slot rule and `preferSlot` name the same `Position` values. Gains one vocabulary to learn and one place to add a site. Costs: the list must hold both *where a check runs* (a node the walk visits: `left.hook`, `units[k]`, a `clauseCoord`, after a linker) and *where a form goes relative to roles, verb and host* (`afterRoles`, `beforeVerb`, `onSeam`), which share only `hook` and `first` today; and it would have to match `BODY_POSITIONS`, the realizer's working list, or be a third list beside it.
2. **Two lists.** `at` names walk sites (the parser's, from S1, plus the reader's abs sites above); `preferSlot` stays a placement vocabulary, best re-based on `BODY_POSITIONS` / `OPENING_POSITIONS` plus the three in-word slots, so that a row's slot is something the realizer can read.
3. **Two lists with a shared base.** One node vocabulary (`left.hook`, `body.first`, `unit`, `clauseCoord`, `word`) and an offset (`before`, `after`, `on`); `at` uses node + offset to say where a check runs, `preferSlot` uses anchor + offset (`verb`/`before`). Holds the 13 *rel* sites of section 1 too.

**Recommendation:** option 2, two lists **(medium)**. The ten slots overlap the run-site kind in two values (`hook`, `first`); seven are relative to roles, the verb or a host, which no enforce site and no reader branch tests, and the realizer already orders by its own 32-position list that `preferSlot` does not feed. Medium because S1's list is not yet beside this one: if S1 finds the parser's positions are mostly *k±1* neighbours (after a linker, before a clause join, after a hook), option 3 becomes the better fit, and that comparison settles it.

## Notes for later units

- `preferSlot` is read by no engine: a row's slot is prose only. Wiring it to the realizer means mapping each value onto `BODY_POSITIONS` (table in section 2) or replacing the vocabulary with those names; either is a data-format decision, not settled here.
- Two parse tests make the reader position-bound in ways a row would have to state: R6 reaches four units (`k-2 … k+1`), and R1 skips a noun package's `/ɡ/` adjectives before it takes the last word.
- `src/interpret/read.ts` is 1146 lines (over the 800 soft target, under the 1500 ceiling); `src/parse/classify.ts` is 930.
