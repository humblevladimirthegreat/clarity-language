---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 4,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 24 follow-ups in what the parser accepts and refuses beside what the pages say, in its messages and glosses, and in two places of the pages and data.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: each item changes a grammar row with its parser and page, or leaves one as it is with a reason.

An item whose page does not say which side is right needs the user's ruling: it is sent on, with what was found, and not settled here ([settling a difference](../../meta/grammar-tables.md#settling)).

Three items of Part 2 (`claims-beginner`, `claims-intermediate-first`, `claims-intermediate-rest`) list refusals with no rejection id. Phase 1 looks for one change that gives every such refusal an id before it adds them one at a time.

Parts, in order: Part 1, Sentences the parser refuses or takes; Part 2, Refusals that name no rule or the wrong one; Part 3, The gloss; Part 4, Pages and data.

## Part 1: Sentences the parser refuses or takes

**Items:**

- 2026-12-24 (prose-claims-trial, phase 2): the dictionary compound `ohelebora` *doorbell* is refused on `/th/` (`thoheleboral`, `holderHost`), since its letters also cut as `thohel` and a holder's root; any other compound there reads (`thebahehal`). `holderSeamW` looks for a seam the same way on `/w/`.
- 2026-12-24 (`page-parser-differences`, phase 2): a role pointer on `o` can't point at a question's own blank: `yel zar dwuzor vayebel.` (*Who sees themself?*) is refused with `pointerUnbound`, where `zar dwuzor vayebel.` (*someone sees themself*) and `zazozon dwuzor vayebel.` parse. `anchorOf` in `src/parse/resolve-pointers.ts` leaves every blank out of a clause's fillers; for `o` the blank could stay in, since the pointer names whoever the answer is (`pronouns.md#themself`).
- 2026-12-24 (`page-parser-differences`, phase 2): a reply of `/w/` words is refused after a sentence-initial `xan` (`zazozon gelazem. xan wamezem.`, `wNoHost`), where `xan hanurul.` is a reply and `xezem wamezem.` parses: `crossOrClause` in `src/parse/grammar/clause-rules.ts` takes only a clause after the join.
- 2026-12-24 (`page-parser-differences`, phase 3): `zazozon zalazun hadurom zahelan zal vowurol.` is refused with `joinlessRun`, while `zazozon hadurom zalazun zahelan zal vowurol.` parses, and `join-limits.md#constraints` says an `/h/` or `/th/` word between two items doesn't end the list: the sentence grammar takes two nouns side by side only in a list its join closes, so an adverb after the second noun stops it. `npRunRule` in `src/parse/grammar/np-rules.ts` takes such a run before an island only; let it take one before `/h/` and `/th/` words too, for `mergeFloatingJoins` to fold, and measure the parser's heap.
- 2026-12-24 (`page-parser-differences`, phase 3): a verb list takes no island as an item (`zazozon vowurol { vehohel val } vam.`, `joinlessRun`), where a noun list and an adjective list do; `scope-islands.md#scope-islands` lets an island hold a `/v/` phrase. `mergeIslandJoins` in `src/parse/sentence-build.ts` folds noun lists only.
- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a join, or the word it shares, that ends a hook's phrase of `/th/` words: `zahelan vehohel hwuvul. zazozon vowurol uom thagom zel thomam.` leaves `zel`, and `zalazun vezuvel uom theyomazozon zaom thalom.` leaves `thalom`. Nobody checked whether the parser should accept such a sentence.
- 2026-12-25 (`solver-wrong-answers`, phase 5): the parser accepts a landmark after a restrictor with no hook (`zazozon vozuyel hual blozulul.`), and the reader hosts it on the restrictor, though `hooked-joins.md#hooked-joins-time` gives the landmark only to a hook (`haxual blozulul`). The solver reports it `noRow` since phase 5. Settle on the row whether the sentence parses.
- 2026-12-27 (`planner-look-ahead`, phase 2): a list of tags doesn't parse as a landmark. `zohel gedam bluzahal blurahal bal.` (*a door is between a school and a room*) reads, and `zohel gedam blwol blwel bal.` (*a door is between O and E*) is refused with *a bl- word completes the word right before it*. A kind noun with its tag in the list (`blurahal bwol blurahal bwel bal`) is refused too. No page was found that rules it out, so either the parser should take it or a page should say why not. The wizard's descriptions say *a door is in both O and E* instead.
- 2026-12-27 (`claims-beginner`, phase 1): the parser takes some words that a Beginner page rules out, and no claim holds them: `z_bx vowurol.`, though `digit-strings.md#plural-labels` gives `-x` only to a label with digits; `zovemerm vowurol.`, though the root `oveme` has no abstract (`word-endings.md#abstract-m`); `zazozon vowurol hezem.` and `zazozon vowurol thahum.` with no `blarl` (`dependents.md#hinges`); and `hagon`, the map root on `/h/` as a name, where `intention.md#plan` says not to put it there and leaves out no ending. Settle each on its row.
- 2026-12-27 (`claims-intermediate-first`, phase 1): the parser and an Intermediate page differ with no claim that holds it. It takes a greeting with a time offer as the opening of any sentence (`azozoxan zazozon vowurol.`), where `conversation-length.md#conversation-length` gives the offer a period of its own. It takes a sake word of two sake roots (`zewal guwaxawethal.`) that no page teaches. It takes the speaker's own say with `v` when it is named (`zuwen vowurol hwuvam bluwen.`), and refuses the say of a speaker who only owns something in the clause (`zazozon dodozel om bluwen vayebel hwevam.`, `saySpeaker`), both against `permission-consent.md`. It takes an adjective or an `/h/` word between `gorel` and its label, and gives the label to that word (`zalazun gorel gadamul blazozon.`, `label-reach.md`). It takes a plural kind after `blual` and refuses one after `zual` (`hewem blual godozelx`, `universals-domains.md#universals-domains-generics`). Settle each on its row.
- 2026-12-27 (`claims-intermediate-rest`, phase 1): the parser takes or refuses these beside what an Intermediate page says, with no claim that holds it. It takes `d^@~[onuren alazun]`, where `spans-as-words.md` puts `~` first; a number that starts at its point (`g+.5%`, `grayezayol`), of which no page speaks; `hewem bar` and `hedam gelazem bledavolx`, where the relation is left with no landmark and no message says so; and a gravity word with any reach vowel (`gabuhothul`), which no page reads. It refuses a holder of two parts (`theyomagebexazozon`), `uom thomamalazun` (`zoneKind`) though `contrary-to.md` tells you to write one, `glelazem` before a `bl-` noun (`glNoNoun`), and a role word or lateral on `/ɡ/` after a later landmark of a list, where the message blames the landmark. `gwezeduyol balazun` gets a message that does not name the `bl-` word that would fix it.
- 2026-12-27 (`claims-advanced`, phase 2): the parser takes some numbers beside what a page says, with no claim that holds it: an exponent with a zero in front (`zrawamogexezuyol`), where `numeric-derivation.md` has it 1 or more; `_-` with no digits as a prefix (`zruexubewal`, glossed `z-_--x-petri-dish`); the error bound `rua` on letters other than `/w/` (`zruabal vowurol.`, `zazozon hruabal vowurol.`, and with no digit `zruawal`), where `stacked-markers.md` makes it a `/w/` word; and `g+1,234e`, which it glosses `g-+-e-1,234` and not as a hyperbole of 1,234. `digitless-exponents.md#a-number-with-no-digits` says *Any marker may drop every digit group the same way*, and the error bound can't (`wrual grazal`): say which can, as `stacked-markers.md` now does. Settle each on its row.
- 2026-12-27 (`claims-advanced`, phase 2): the parser takes or refuses these beside what a page says of as-of words and spans, with no claim that holds it. It takes an as-of resume in a quote for a pair outside it (`zalazun henam bl_#22,7 vudurul. zahelan vezuyol d[zazozon henar vowurol].`), though a quote starts with nothing carried in; one inside its own pair's sentence (`zalazun vudurul henam blarl zazozon henar vezuyol.`); and an offset of two words on `/w/` (`zalazun wenam bazurom grubal gamahum vudurul.`), where `wenam brul` is refused by `asOfOffset`. It refuses `blrel` after WANT as a number label, which `rulings-pending-claims.md` has for NOTIONAL. In a cite it takes the `#` of `d<README#>` as spelling, where outside one it is the close mark, and `|` there closes an open scope island too (`d[ zalazun {vowurol |]`), though `span-nesting.md` speaks of spans alone. Settle each on its row.

**Files:** `src/parse/resolve-pointers.ts`, `src/parse/grammar/clause-rules.ts`, `src/parse/grammar/np-rules.ts`, `src/parse/sentence-build.ts`

## Part 2: Refusals that name no rule or the wrong one

**Items:**

- 2026-12-24 (`page-parser-differences`, phase 2): `zar vowurol. zwuzel vezuvel.` is refused with `pointerUnbound`, whose message says no earlier sentence has the role filled, but the cause is that *something* names no kind to copy: `bindPointer` in `src/parse/resolve-pointers.ts` leaves the pointer unbound, and `pointerNewSpecial` (`src/grammar/pronouns/pointers.ts`) says the cause better.
- 2026-12-27 (`claims-beginner`, phase 1): the parser refuses some sentences with no rejection id, so no row and no claim can name the rule, and the reader gets no advice: `yol yalazun vowurol.` and `yol y[odoze] vowurol.` say *expected EOF* (`firm-soft.md`, a call goes first), and `zwozeduyoxul` and `zwzeduyol` fail on their letters (`roles.md#one-time-or-a-practice`). A word whose root has no published abstract (`word-endings.md#abstract-m`) is refused with no id either.
- 2026-12-27 (`claims-beginner`, phase 1): the unpicked marker gets the wrong message in two places. `wohevem yel zazozon vowurol.` is refused by `unpickedJoin`, which talks of join words, where `unpickedHost` is the rule. `wohevem thoem` and `wohevem hoem` are refused by `wNoHost`, which says that a noun or a verb takes no `/w/` word, while `wohevem zoem` and `wohevem goem` parse.
- 2026-12-27 (`claims-intermediate-first`, phase 1): the parser refuses some spellings that an Intermediate page rules out with no rejection id, so no row and no claim can name the rule, and the reader gets no advice: `-rl` or `-rm` on a role pointer (`zwuzerl`), a say word (`hwavarl`), a hook (`arl`), a hooked join (`zaxarl`) or a word with a number before its root (`zragexezuyerl`), and `darthx`. `zazozon zalazun zal hehugom blahelan blogozel wubam blal vowurol.` and `zazozon vowurol veruvol thomam val.` get a message about the wrong word. The sentence starts with no id wait as `pending` claims (`prose-claims.md#found`).
- 2026-12-27 (`claims-intermediate-rest`, phase 1): what a claim can't say yet. A call, a reaction, a `/y/` span or a `/y/` number after the act word (`yel yrobal zahelan vowurol.`) is refused with no rejection id, as is a text that ends at `hezem` with no `blarl`, and every word in it is a word, so five reasons on `speech-moves.md`, `number-roles.md`, `spans.md` and `dependents.md` stay `untestable`: give the refusals ids, then turn the reasons into claims.

**Files:** `src/parse/resolve-pointers.ts`, `src/grammar/pronouns/pointers.ts`

## Part 3: The gloss

**Items:**

- 2026-12-24 (`page-parser-differences`, phase 4): a resumed word with a reach vowel glosses with no `←`, like a first mention (`zodozethul vowurol. zodozethur vezuvel.` gives `z-dog-th-episode` twice), and `zuwethur` after `zuwethul` *microphone* glosses as `z-speaker-th-episode`. A role compound glosses right (`zwuzuwer` is `z-←episode-agent-microphone`). The label is made in `src/parse/morph-gloss-labels.ts`.
- 2026-12-26 (`parser-gloss-follow-ups-2026-12-24`, phase 2): a `/ɡ/` word after a hosted list's join is read as the clause's predicate, not as the list's SHARED word: `zalazun hedam bledavol blezahol bal gelazem vehohel.` glosses `[h-between | [bl-train | bl-station | b-and]] | g-big | v-sit`, where `list-structure.md#a-word-for-the-whole-list` says a hosted list "reads as it does in a role". The join takes no adjective in the grammar (`closedTail` in `src/parse/grammar/modifier-rules.ts`), while an `om` there is SHARED (`sharedHookJoin`, `src/parse/scope.ts`).
- 2026-12-26 (retro of `parser-gloss-follow-ups-2026-12-24.md`): the gloss and the reader disagree on `hewethum`: since `parser-gloss-follow-ups-2026-12-24` `src/parse/morph-gloss-labels.ts` (line 731) glosses it as *like* with a reach, but `node scripts/reading.mjs 'zalazun hewethum blazozon vowurol.'` prints `detail adverb unit:adverb`, where `hewem` prints `detail likeness overlay:likeness:adverb`. Have the reader (`H_RELATION_KEYS` in `src/interpret/read.ts`, line 499, lists the keys) read the word with a label reach as the same relation.
- 2026-12-26 (`degree-word-any-frame`, phase 1): the morph gloss reads a `w(…)` aside before an `/h/` restrictor as its occasion, and the reader does not: `zazozon vowurol w(zazozon vezuyol) hual.` is glossed `h-always-except`, while its reading has the bare *always* with the aside on it, so the realizer's `h-always` does not spell back (`noSpell` in `npm run realize -- view`). An aside is a comment and no occasion (spans.md#asides-th), so the gloss should stay `h-always` (`src/parse/mark-context.ts`, `src/parse/morph-gloss.ts`).

**Files:** `src/parse/morph-gloss-labels.ts`, `src/parse/grammar/modifier-rules.ts`, `src/parse/scope.ts`, `src/interpret/read.ts`, `src/parse/mark-context.ts`, `src/parse/morph-gloss.ts`

## Part 4: Pages and data

**Items:**

- 2026-12-27 (`claims-intermediate-first`, phase 1): the pages differ on whether a say word (`hwazal`) is an intention adverb: `can-and-cant.md#intention-adverbs` calls every `/h/` word about the whole claim one, `terminology.md` counts a say word among them after `uom`, and so does the parser, while `permission-consent.md` says that a say word is *like* one.
- 2026-12-27 (`claims-intermediate-first`, phase 1): 23 of the 260 country and territory roots of `data/lexicon-published.csv` have no word for their people (`agango` Congo, `adamenegana` Dominica, `avadegana` Vatican City). Give one an abstract where there are such people.

**Files:** `data/lexicon-published.csv`

## Dropped

- *2026-12-25 (`solver-wrong-answers`, phase 5): the parser accepts a landmark after a restrictor with no hook*: `restrictors.md#time-after-restrictor` teaches it, a `bl-` noun for a time or an event right after the restrictor (`hual blerulal`, every time it rains), and the solver answers `zazozon vozuyel hual blozulul.` with *yes*, no `noRow`.
- *2026-12-24 (`page-parser-differences`, phase 4): a resumed word with a reach vowel glosses with no `←`*: already fixed, `zodozethur` glosses `z-←dog-th-episode`, `zuwethur` `z-←speaker-th-episode`.
- Of *2026-12-27 (`claims-intermediate-first`, phase 1): the parser and an Intermediate page differ*, the sake word of two sake roots: no page speaks of it, sent on to `rulings-parser-silent-pages.md`; and the greeting with a time offer that opens a sentence: `conversation-length.md#conversation-length` gives the offer a period of its own, while `stand-in-vowels.md#stand-in-back`, `in-clause-hooks.md#hook-resume` and `word-reach.md#past-the-period` say what a goodbye sentence can still point back to, which only such a sentence holds (their rows accept `alazuxan zawan vebal darth.`), sent on to the same idea.
- Of *2026-12-27 (`claims-intermediate-rest`, phase 1): the parser takes or refuses these*, the number that starts at its point, the gravity word with any reach vowel and `glelazem` before a `bl-` noun: sent on to `rulings-parser-silent-pages.md`.
- Of *2026-12-27 (`claims-advanced`, phase 2): the parser takes some numbers*, the exponent with a zero in front: sent on to `rulings-parser-silent-pages.md`; and `_-` with no digits as a prefix: `numeric-derivation.md#numeric-derivation` lets any free number body stand before `x`, and `zrexubewal` reads the same way.
- Of *2026-12-27 (`claims-advanced`, phase 2): the parser takes or refuses these beside what a page says of as-of words and spans*, `blrel` after WANT: `want-and-decide.md#whose-intention` rules out a number label there; the as-of resume in a quote: `quote-contents.md#topic-quotes` lets a cite start partway through someone's talk, so its pair may stand unquoted, and the parser takes `d[zazozon henar vowurol]` with no pair outside; and `#` and `|` beside `<…>` and an island: sent on to `rulings-parser-silent-pages.md`.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences are tests or claims, and a newly refused spelling is in `docs/meta/unassigned-reserved.md`
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each refusal of a fixed item has a rejection id whose message names its cause
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fixed item's words have a test of their gloss
- Part 4: every item is fixed, or listed under `## Dropped` with its reason
- Part 4: the pages agree on whether a say word is an intention adverb
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run claims` and `npm run round-trip -- --check` pass
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
