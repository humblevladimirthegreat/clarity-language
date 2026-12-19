---
{
  "epic": "follow-ups.md",
  "after": [
    "hygiene-split-resolve-read-test",
    "hygiene-dead-code-engine"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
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
Closes reader and realizer gaps the rulings and gap-classes stories found: list hooks, join words and role pronouns in the reader, frames a restrictor or an aside leaves unread, a restrictor's occasions in a shared list, the order of a hook over the subject and of a blank verb, terms and binders the realizer cannot write, spans and cites that spell with doubled brackets, and two body writers. Each part's change is settled, and the round trip and `engine-diff` decide when it holds.

Parts, in order: 1, interpreter reader: list hooks, join words and pronoun roots; 2, reader frames; 3, parser restrictor occasions; 4, realizer: an extra-noun hook whose landmark covers the subject; 5, realizer fill-ask order; 6, realizer terms and binders; 7, realizer spans and cites; 8, realizer writers.

## Part 1: interpreter reader: list hooks, join words and pronoun roots

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`lone-vul-after-place-claim`, phase 1): in `zazozon el blohahal al blezahol blul.` the reader keys the nested `al` as `unit:hook`, not `hookJob:extraNoun`, so the denial does not clash with `zazozon el blohahal al blezahol.` (`src/interpret/read.ts`, the extra-noun job, about line 383)
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 2): a join word on `-l` that a hinge or a relation hosts (`zazozon vowurol thahum blual.`) reads as a `thing` whose stem is its own spelling, with no binder frame, while in a role (`zual`) it is a list under its `joinSeries` frame; `buildHeadTerm` (`src/interpret/read-terms.ts`) falls through to `thing(word)`. The `-r` word there now reads as the list it is in a role.
- 2026-12-17 (`rulings-realizer-unread-forms`, phase 2): an unbound role compound on `-r` (`zwuzoguyor vowurol.`, glossed `z-←episode-agent-construct`) still stops the realizer on *a pronoun with no antecedent*: its bind is `role`, so `buildPronounTerm` (`src/interpret/read-terms.ts`) records no `root` for it, and `pronounLeaf` (`src/realize/terms-pronoun.ts`) would write it as the built word once it does. No doc example holds the form.
- 2026-12-17 (`engine-follow-ups-2026-12-16`, phase 1, leaf C2): the `Ctx.shares` doc comment (`src/interpret/read-context.ts` about line 254, *Each share term …*) should also say it holds `y` turn pointers, which `shareEvents` (`src/interpret/read-terms.ts`) now resolves to the reading their turn made.

**State at the refill:**
- Item 25: holds. `node scripts/reading.mjs 'zazozon el blohahal al blezahol blul.'` reads `detail place hookJob:extraNoun el of list blul(blohahal {adjective unit:hook al of blezahol})`, while `zazozon el blohahal al blezahol.` reads the nested hook as `{place hookJob:extraNoun al of blezahol}`; the probe of the two in one log prints `no clash`. The meaning is stated by the landed design of `lone-vul-after-place-claim` (`blul(blohahal {al of blezahol})`, *not at the house at the station*). Inside the list, the hook reaches the reader as a list member's adjective package: `itemTerm` (`src/interpret/read-terms.ts:520`) reads `pkg.adjs` through `adjDetail` (line 480), whose `wordKey` (`src/interpret/read-context.ts:48`, `case "hook"` at line 66) gives `unit:hook`; the plain landmark's hook goes through `readHook`'s extra-noun case (`src/interpret/read.ts:399`, `hookJob:${unit.job}` at line 404).
- Item 69: holds. `zazozon vowurol thahum blual.` reads `frame hinge … hosted blual` with the hosted term a `thing` whose stem is `{"spelling":"blual"}`. `buildHeadTerm` (`src/interpret/read-terms.ts:281`) reads a join word on `-r` with no items as the list at line 341 and falls through to `thing(word)` at line 345 for one on `-l`.
- Item 76: holds. `npm run -s realize -- view 'zwuzoguyor vowurol.'` stops on `gap:noRule anaphor:role: a pronoun with no antecedent (at pronounLeaf (terms-pronoun.ts:105) …)`. In `pronoun` (`src/interpret/read-terms.ts:25`; the item's `buildPronounTerm`), `known` (about line 69) records a `root` only for a content word or a `content` bind with a built word, never for bind `role`; `pronounLeaf` throws at `src/realize/terms-pronoun.ts:105` before its `term.bind === "role"` branch (line 106).
- Item 80: holds. The `Ctx.shares` doc comment (`src/interpret/read-context.ts:267`) reads *Each share term (pronouns.md#share), given its event once every reading is read*; `pronoun` pushes a `y` turn pointer there too (`src/interpret/read-terms.ts:98`), and `shareEvents` (line 117) resolves it to its turn's reading.

**The change.**
1. Item 25. Find where the parser hands a landmark list member's hook to the reader as an adjective package (`itemTerm`, `src/interpret/read-terms.ts:520`, `pkg.adjs`), and read a `hook`-family word there by its hook job as the plain landmark's is (`readHook`, `src/interpret/read.ts:399`): a detail keyed `hookJob:extraNoun` with its landmark hosted. If the parser gives the word no job inside the list, take the job the same word has outside it (`unit.job`) rather than a new key. Test in `src/interpret/read.test.ts` that the nested hook reads `hookJob:extraNoun`, and with `node scripts/reading.mjs probe` that the two sentences clash.
2. Item 69. In `buildHeadTerm` (`src/interpret/read-terms.ts:341`), read a join word on `-l` with no items, hosted by a hinge or a relation, as a role reads it (`zual` in a role: the list under its `joinSeries` frame, the frame on its own join word by `hostOnJoin`, line 652), not as `thing(word)`. Test in `src/interpret/read.test.ts` that the hinge's hosted term is a list with the `joinSeries:ua` frame.
3. Item 76. In `pronoun` (`src/interpret/read-terms.ts`, `known`, about line 69), record the built word's `root` (and `built`) for an unbound role compound on `-r`, as for a `content` bind; in `pronounLeaf` (`src/realize/terms-pronoun.ts`, about line 95), write a role pronoun with no antecedent as the built word, as the known `-r` branch above it does, before the throw at line 105. Test in `src/realize/terms-pronoun.test.ts` that `zwuzoguyor vowurol.` realizes.
4. Item 80. Extend the doc comment at `src/interpret/read-context.ts:267`: each share term, and each `y` turn pointer, which `shareEvents` resolves to the reading its turn made.

**Files:** `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/interpret/read.test.ts`, `src/realize/terms-pronoun.ts`, `src/realize/terms-pronoun.test.ts`.

## Part 2: reader frames

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): a restrictor whose hook points back (`hurxal`, hooked-joins.md#hooked-joins-time) records no landmark: its frame has no `hosted` and the reading no link, where a hooked join on a noun hosts the landmark pronoun (`bind: "landmark"`); the reader could set `hosted` to that pronoun, with the sentence *A restrictor whose hook points back hosts the landmark pronoun of the latest time landmark* in interpreter.md, and `restrictorPieces` (`src/realize/frames-occasion.ts`) accept it.
- 2026-12-17 (prose-in-step-judge-beginner phase 5): `zazozon vowurol w(zalazun vezuyol) thomam.` leaves its `w(…)` aside unread (`unplaced`), though spans.md#asides-th says `w(…)` goes on the next `/th/` word too (leaf C15c2).

**State at the refill:**
- Item 64: holds. `node scripts/reading.mjs 'zazozon vowurol halam blozulul. zawan vebal hurxal.'` (the example at `docs/grammar/advanced/hooked-joins.md:395`) gives `t:0.1` the frame `occasion lexReading:restrictor "hurxal"` with no `hosted` and no link, while `zerxual` in `hooked-joins.md:273` reads `bound word:hookedJoin zerxual of pronoun zerxual -> bluzahal` with `link anaphor anaphor:landmark`. The restrictor frame is made in `src/parse/scope.ts` (line 343 and line 539); the hooked-join binding is the *Hooked-join point-back* section of `src/parse/resolve.ts` (lines 1092-1196 today). `restrictorPieces` (`src/realize/frames-occasion.ts:53`) throws at line 61 when an `-r` hook comes with a `hosted`.
- Item 94: holds. `node scripts/reading.mjs 'zazozon vowurol w(zalazun vezuyol) thomam.'` gives `unread word.family.writingSpan unit:writingSpan "w(zalazun vezuyol)" (unplaced)`; the table row of `docs/grammar/beginner/spans.md:279` says `w(…)` comments on *the next `/ɡ/`, `/h/`, or `/th/` word*. The `/h/` case reads and trips (`zazozon w(zalazun vezuyol) hugowul vowurol.`, `trip: ok`). `frameDetails` (`src/interpret/read.ts:71`) keeps only a degree word before a sake frame and sends every other `/w/` detail before a frame word to `unread` as `unplaced` (line 75).

**The change.**
1. Item 94: in `frameDetails` (`src/interpret/read.ts:71`), keep a `w(…)` aside (`unit:writingSpan`) before a frame word as an aside detail of that frame, as the `/h/` case keeps it on its word; then make the stance-word writer (`placeStanceWords`, `src/realize/frames-stance.ts`) write a frame's aside right before its word, as the `/h/` aside is written. Check with `npm run -s realize -- view 'zazozon vowurol w(zalazun vezuyol) thomam.'`.
2. Item 64: where the restrictor frame is made (`src/parse/scope.ts:539`), give a restrictor whose hook ends in `-r` the `hosted` landmark pronoun that the hooked-join binding gives a noun's hooked join (the `bind: "landmark"` path of `src/parse/resolve.ts`, or of the file `hygiene-split-resolve-read-test` moves it to), so the reading has the `anaphor:landmark` link.
3. Item 64: in `restrictorPieces` (`src/realize/frames-occasion.ts:61`), accept an `-r` hook whose `hosted` is that landmark pronoun and write nothing for it (the hook alone points back); keep the throw for any other mismatch.
4. Item 64: add the sentence *A restrictor whose hook points back hosts the landmark pronoun of the latest time landmark.* to the restrictor section of `docs/meta/interpreter.md` (find it with `grep -n restrictor docs/meta/interpreter.md`), as the item words it.
5. Add a reader test for each (`src/interpret/read.test.ts` is over the size ceiling and split by `hygiene-split-resolve-read-test`; put them in the file it names for frames).

**Files:** `src/interpret/read.ts`, `src/realize/frames-stance.ts`, `src/parse/scope.ts`, `src/parse/resolve.ts` (or its split part), `src/realize/frames-occasion.ts`, `docs/meta/interpreter.md`, the reader test file.

## Part 3: parser restrictor occasions

**Items** (`docs/backlog/follow-ups.md`):

- `src/parse/scope.ts`: a restrictor right after the `/h/` word a list's join shares (`zazozon vowurol veruvol val herulal hal.`) gets no occasion list: `herulal` is the verb list's `shared` word and `hal` sits in its `sharedUnits`, and `restrictorOccasions` reads one unit list at a time, so the reader's frame holds no occasion though the words list one; `bareRestrictor` (`enforceListRestrictors`, `src/parse/enforce-structure.ts`) counts the shared word as the occasion meanwhile (found in `rulings-sakes-restrictors`).

**State at the refill:** holds. `npm run -s realize -- view 'zazozon vowurol veruvol val herulal hal.'` gives a view with no frames at all (`"frames":[]`), the realized text drops `hal` (`zazozon vowurol veruvol val herulal.`), and the trip is `skipped:unread shared:distribute`. `restrictorOccasions` (`src/parse/scope.ts:505`) walks one unit list back from each restrictor; `clauseFrames` (line 521) calls it on `clause.units` only (line 531), so a restrictor in a verb list part's `sharedUnits` (read at line 467) gets no frame, and the part's `shared` `/h/` word before it is never its occasion. The enforce layer already counts that word (`enforceListRestrictors`, `src/parse/enforce-structure.ts:475`, its `lead` argument; `enforceSharedRestrictors`, line 462), so the reading is the one `restrictors.md#only-when-never-hal` states.

**The change.**
1. Give `restrictorOccasions` (`src/parse/scope.ts:505`) an optional `lead: LexWord | undefined`, the `/h/` word a list's join shares right before the units, which starts the run of the first unit's restrictor as `enforceListRestrictors` does (`src/parse/enforce-structure.ts:475-483`).
2. In `clauseFrames` (`src/parse/scope.ts:521`), after line 531, also take the restrictor frames of each verb list part's `sharedUnits`, with the part's last `/h/` `shared` word (not a scale, `isScaleShared`) as `lead`, and build their occasion frames as the claim's are built from `occasions` below line 531.
3. Run `npm run -s realize -- view 'zazozon vowurol veruvol val herulal hal.'`: the view holds a `lexReading:restrictor` frame whose `occasions` hold `herulal`. If the realizer then still drops `hal`, add the restrictor to the shared adverbs it writes (`verbShared` links in `src/realize/claim.ts`, about line 255) only when the change is one line; otherwise note the realizer half as a new follow-up, since the reader's half alone fixes the reported gap.
4. Add a case to `src/parse/scope.test.ts`.

**Files:** `src/parse/scope.ts`, `src/parse/scope.test.ts`.

## Part 4: realizer: an extra-noun hook whose landmark covers the subject

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`rulings-realizer-variants-claims-frames`, phase 2): the realizer writes an extra-noun hook after the verb even when its landmark is a new member the reader puts over the subject, so `al bler zodozel vezuvel.`, `al blor zodozel vezuvel.` and `al blur zodozel vezuvel.` trip `different` (`slot:newMember`, path `0.order.0.over`); `al blar …` trips `ok` only because *something* commutes with a first mention (`isFirstMention`, `src/interpret/equal.ts`). The realizer's role ranks (`ranks`, `src/realize/claim.ts`) cover roles only, not a hook's landmark; `src/round-trip/trip-cache.test.ts` uses the first text as its `different` trip.

**State at the refill:** holds. `npm run -s realize -- view` writes `al bler zodozel vezuvel.` as `zodozel vezuvel al bler.` with `trip: different slot:newMember (path 0.order.0.over.hosted.kind)`, the same for `al blor …` and `al blur …` (`path 0.order.0.over.hosted.frames` for `blur`), and `al blar …` trips `ok`, since `isFirstMention` (`src/interpret/equal.ts:257`) counts a bare `-ar` new member as a first mention. `ranks` (`src/realize/claim.ts:44`) ranks roles only; the statement order (`STATEMENT_ORDER`, `src/realize/body-order.ts:69`) has a `detailsFront` position before the subject. `src/round-trip/trip-cache.test.ts:29` uses `al bler zodozel vezuvel.` as its `different` trip (expected at line 38).

**The change.**
1. In `src/realize/claim.ts`, where a claim's details take their positions, write an extra-noun hook in front of the roles (`detailsFront`, `src/realize/body-order.ts:69`) when the new member its landmark brings in sits over a role frame in `view.order` (the entry `ranks`, line 44, reads), so the order the reader saw survives; a hook whose member covers nothing keeps its place after the verb.
2. Test it in `src/realize/claim.test.ts` on the four sentences.
3. In `src/round-trip/trip-cache.test.ts:29`, replace `al bler zodozel vezuvel.` with a text that still trips `different` (find one with `npm run -s realize -- view`), so the test keeps its `different` case.

**Files:** `src/realize/claim.ts`, `src/realize/claim.test.ts`, `src/round-trip/trip-cache.test.ts`.

## Part 5: realizer fill-ask order

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`rulings-realizer-places`, phase 2): the realizer writes a fill-ask's `/v/` blank after the subject (`npm run -s realize -- view 'yel var zazozon.'` gives `yel zazozon var.`), where `questions.md#fill-ask` puts the blank first and shows `yel var zazozon. vowurol.` The row `ask.fillAsk` (`src/grammar/questions/core.ts`) now states the blank's place (`preferSlot: "lead"`) and `bodyPieces` (`src/realize/claim.ts`) reads it for a blank in the `z`, `d` or `b` role; a verb that is the blank is not a role and stays in the `verb` position. Write it first too, with `yel var zazozon.` as a teaching witness of the row and `yel zazozon var.` as a `same` pair, and lower the round-trip ratchets by what moves.

**State at the refill:** holds. `npm run -s realize -- view 'yel var zazozon.'` gives `yel zazozon var.` (trip `ok edge:force`). In `src/realize/claim.ts`, `asksRole` (line 386) and `blankRoles` (line 390) look at the roles only; `blankLead` (line 402) takes only role pieces, and `placeAt(core, BODY_POSITIONS, ["ask.fillAsk"], blankLead)` (line 426) places them where the row `ask.fillAsk` (`src/grammar/questions/core.ts:40`, `prefer: { preferSlot: "lead" }` at line 44) says. A blank verb (`claim.verb.kind === "blank"`) is written in the `verb` position. The row's cite (line 47) is *Put the blank first in the body, and the other words in their statement order after it.*

**The change.**
1. In `src/realize/claim.ts`, treat a blank verb as asked: when `blankFirst` holds and `claim.verb?.kind === "blank"`, take the verb's pieces out of the `verb` position and put them in `blankLead` (line 402) before the role blanks, so `placeAt` at line 426 writes them first; leave a blank verb of a command where it is (`actOrdered === "command"`, line 394).
2. In the row `ask.fillAsk` (`src/grammar/questions/core.ts:40`), add `{ text: "yel var zazozon.", teach: true }` to `accept` and `["yel var zazozon.", "yel zazozon var."]` to `same`.
3. Lower the ratchets by what moves: `npm run round-trip -- --lower` (`docs/meta/realizer.md`, *The ratchet*, step 4).

**Files:** `src/realize/claim.ts`, `src/grammar/questions/core.ts`, `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/realize/claim.test.ts`.

## Part 6: realizer terms and binders

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`rulings-realizer-gaps`, phase 4): the realizer cannot write a new one after a name (`zazozon vowurol. zwuzel veruvol.`: `npm run realize -- view` gives `gap:noRule slot:newMember: a new one after a name`, `pronounLeaf`, `src/realize/terms-pronoun.ts`), though pronouns.md#a-new-one reads it (*a new thing that name applies to*); writing the pointer with `.new`, as after a literal span, would spell it.
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): the `-n` branch of `lateralWord` (`src/realize/terms.ts`) falls back to a capitalized anchor (`?? …`) with no `// fallback:` marker.
- 2026-12-17 (`rulings-realizer-unread-forms`, phase 2): a tone mark on a two-vowel join (`?zual godozel vowurol.`) stops the realizer on *frame joinSeries:ua*: `binderListOf` (`src/realize/frames-binder.ts`) refuses a binder whose `inner` holds the join word's own tone frame, as `unspecifiedMemberOf` did before this story; a tone on its shared adjective (`zual ?godozel`) stops in `moodWord`.
- 2026-12-18 (`rulings-realizer-labels.md` phase 2): the realizer's fraction decision (`adjective` in `src/realize/terms.ts`, `endsBeforeFraction` in `src/realize/terms-thing.ts`, `isPlainCount` in `src/realize/numbers.ts`) is narrower than the glosser's `isFraction` / `isCountBefore` (`src/parse/morph-gloss.ts`): it takes no noun on **-ln**, no `ra` count, no range's far end count and no `/b/` noun of a hook as the word before a minus number. No doc example or variant has one today; one that does would be a `noSpell` gap on `g-minus-N`.
- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): the comment at `src/realize/frames-sake.test.ts:31` cites `feelings.md#how-strong`; the anchor is `#feeling-strength`.

**State at the refill:**
- Item 59: holds. `zazozon vowurol. zwuzel veruvol.` gives `gap:noRule slot:newMember: a new one after a name` at `pronounLeaf` (`src/realize/terms-pronoun.ts:78`, the throw at line 127); the parsed gloss is `z-←episode-agent.same.new`. Line 126 already writes `${pointerLeaf(values, pos)}.new` for a pointer after a literal span or a part.
- Item 68: holds. `lateralWord` (`src/realize/terms.ts:287`), line 299: `leaf("z", anchor, "n", tables)?.slice(2) ?? \`${anchor…}n\`` has no `// fallback:` marker.
- Item 78: holds. `?zual godozel vowurol.` stops with `gap:noRule joinSeries:ua: frame joinSeries:ua` (at `writeFrame`, `src/realize/frames.ts:135`), since `binderListOf` (`src/realize/frames-binder.ts:71`) refuses any inner frame but the join's own denial (line 79); `unspecifiedMemberOf` (line 89) takes the list's own `edge:tone` frame (lines 94-98). `zual ?godozel vowurol.` stops in `moodWord` (`src/realize/terms.ts:340`) with *a edge:tone frame on an adjective*.
- Item 121: holds; no doc example has a failing case today. The realizer's test is `isPlainCount` (`src/realize/numbers.ts:254`: marker `+`, ending `-l`), used by `adjective` (`src/realize/terms.ts:414`, line 417) and `endsBeforeFraction` (`src/realize/terms-thing.ts:61`: a plain noun on `-l`, or a plain count). The glosser's `isFraction` (`src/parse/morph-gloss.ts:230`) also takes a noun on `-ln`, and `isCountBefore` (line 241) a `ra` count.
- Item 117: holds. `src/realize/frames-sake.test.ts:31` cites `feelings.md#how-strong`; the heading is `### How strong {#feeling-strength}` (`docs/grammar/intermediate/feelings.md:237`).

**The change.**
1. Item 59. In `pronounLeaf` (`src/realize/terms-pronoun.ts:126`), write `${pointerLeaf(values, pos)}.new` for a pointer whose antecedent is a named thing too (`copied.kind === "thing" && copied.named`), as for a literal span, since a name has no noun to copy either (`pronouns.md#a-new-one`); fix the comment at lines 123-125 to say so. Add a case to `src/realize/terms-pronoun.test.ts`.
2. Item 68. In `lateralWord` (`src/realize/terms.ts:299`), drop the `?? …` and use `leafOf("z", anchor, "n", tables).slice(2)`, which throws on a miss (fail loudly: a capitalized anchor is no case a `// fallback:` reason allows). If `npm run engine-diff -- --diff` then shows a changed text, the fallback is in use: put it back with a `// fallback:` reason naming that case, and record the case in the handoff.
3. Item 78. In `binderListOf` (`src/realize/frames-binder.ts:79`), let an inner `edge:tone` frame that is the list's own frame pass, with the same `own` test as `unspecifiedMemberOf` (lines 96-97; share it as one helper in the file), so the join word writes the tone. In `moodWord` (`src/realize/terms.ts:340`), write an `edge:tone` frame on a list's shared adjective as the tone mark before the adjective (`tone-marks.md#showing-your-tone`), as on a noun. Add both texts to `src/realize/frames-binder.test.ts`.
4. Item 121. Make the realizer's word-before test the glosser's: extend `isPlainCount` (`src/realize/numbers.ts:254`) to a `ra` count, and `endsBeforeFraction` (`src/realize/terms-thing.ts:61`) and `adjective` (`src/realize/terms.ts:417`) to a noun on `-ln`, a range's far-end count and a hook's `/b/` noun, each where `isFraction` / `isCountBefore` (`src/parse/morph-gloss.ts:230`, `:241`) take it. Write one text per case whose gloss holds `g-minus-N` (check them in one `node scripts/parse.mjs` call) and add them to `src/realize/terms-thing.test.ts`, each spelling back.
5. Item 117. At `src/realize/frames-sake.test.ts:31`, cite `feelings.md#feeling-strength`.

**Files:** `src/realize/terms-pronoun.ts`, `src/realize/terms.ts`, `src/realize/frames-binder.ts`, `src/realize/numbers.ts`, `src/realize/terms-thing.ts`, `src/realize/terms-pronoun.test.ts`, `src/realize/frames-binder.test.ts`, `src/realize/terms-thing.test.ts`, `src/realize/frames-sake.test.ts`, the round-trip ratchet files (`src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`).

## Part 7: realizer spans and cites

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): the scan *is the whole gloss one bracketed unit* is written three times in the realizer (`scoped` in `src/realize/terms-clause.ts`, `insideOf` in `src/realize/realize.ts`, `labeled` in `src/realize/details-aside.ts`); one shared helper could replace them.
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): `citeGloss` (`src/realize/terms-quote.ts`) may write a doubled bracket for a cite whose sentence is one bracketed unit, as `asideDetail` did (`h-ASIDE[[in | bl-bank]]`); not probed.
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): a mention of several names probably does not spell, since `payloadGloss` (`src/realize/terms-literal.ts`) writes one name as a name and quotes the rest; `fragmentGloss` (`src/realize/terms-quote.ts`) could serve it. Seen in a probe of the spelling, the sentence not run.

**State at the refill:**
- Item 65: holds. The scan *is the whole gloss one bracketed unit* is `scoped` (`src/realize/terms-clause.ts:15`), `insideOf` (`src/realize/realize.ts:153`) and `labeled` (`src/realize/details-aside.ts:21`); `insideOf` returns the inside or `undefined`, the other two the inside or the gloss.
- Item 66: holds, probed. `zazozon d[al blabahal] vezuyol.` parses as `z-Azozon | d-CITE[in | bl-bank] | v-tell`, and the realizer writes `d-CITE[[in | bl-bank]]` (`gap:noSpell unit:writingSpan`): `citeGloss` (`src/realize/terms-quote.ts:30`) wraps the written sentence in a bracket at line 33 without unwrapping a sentence that is one unit.
- Item 67: holds, probed. `zazozon glegon d[onuren alazun] vegugum.` parses as `d-CITE[Onuren | Alazun]`, and the realizer writes `d-CITE["onuren alazun"]` (`gap:noSpell claim`); `zazozon glegon d[onuren] vegugum.` trips `ok`. `payloadGloss` (`src/realize/terms-literal.ts:41`) takes a plain cite as a name only for one word (`citedName`, line 50); `fragmentGloss` (`src/realize/terms-quote.ts:43`) already writes several names as `Onuren | Alazun`.

**The change.**
1. Item 65. Export one helper `bracketInside(gloss: string): string | undefined` from `src/realize/realize.ts` (today's `insideOf`, line 153, renamed), and make `scoped` (`src/realize/terms-clause.ts:15`) and `labeled` (`src/realize/details-aside.ts:21`) call it (`bracketInside(gloss) ?? gloss`). Move it to its own leaf module under `src/realize/` instead if `npm run -s deps -- --split` shows the new imports close a cycle.
2. Item 66. In `citeGloss` (`src/realize/terms-quote.ts:33`), write the sentence's inside when it is one bracketed unit (`bracketInside(written) ?? written`), as `labeled` does for an aside.
3. Item 67. In `payloadGloss` (`src/realize/terms-literal.ts:50`), take a plain cite as names when every word is a lowercase name that `spellsAs` its capital (`spellsAs`, line 56), and write them joined by ` | `, as `fragmentGloss` does (`src/realize/terms-quote.ts:44-46`).
4. Add the two probe texts to `src/realize/terms-quote.test.ts` and `src/realize/terms-literal.test.ts`, each tripping `ok`.

**Files:** `src/realize/realize.ts`, `src/realize/terms-clause.ts`, `src/realize/details-aside.ts`, `src/realize/terms-quote.ts`, `src/realize/terms-literal.ts`, `src/realize/terms-quote.test.ts`, `src/realize/terms-literal.test.ts`, the round-trip ratchet files (`src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`).

## Part 8: realizer writers

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`gap-classes-realizer-writers`, phase 1): the denied context variants of a hinge on a clause after `vul` (`zazozon vowurol vul halam blarl zalazun vehohel.`, dependents.md:451, and 10 more under `lexReading:standIn` in `npm run round-trip -- --variants --all-gaps`) are `noRule` *a standIn link*: the denial's hinge writes no stand-in word, so `standIns.skipUnwritten` (`src/realize/body-stand-in.ts`) files the clause. The hinge should write its `blarl` through the slots' `HostedWriters` (`src/realize/frames.ts`).
- 2026-12-18 (`gap-classes-realizer-writers`, phase 1): a span hook on `-n` with no second end names the whole verbless clause (`zazozon gadamul aon guzemel.` reads `NAME[[z-Azozon | g-tired] | taking-turns | g-sleepy]`, a variant of hooks.md:122), which no body rule writes: `rangeDetail` (`src/realize/details-range.ts`) files it as `noRule` *a span hook on -n that names a whole clause*.

**State at the refill:**
- Item 183: holds, at another site. `npm run -s realize -- view 'zazozon vowurol vul halam blarl zalazun vehohel.'` is still `gap:noRule lexReading:standIn`, but its detail is now *overlay:clause_hinge:\*:after that is not a plain content word*, at `plainWord (terms.ts:237) < shared (terms-list.ts:51) < sharedWord (lists.ts:191)`: the parser reads the denial as a one-verb list `vul(vowurol)` whose hinge is the list's shared frame (`reading.mjs` prints `claim verb list vul(vowurol) shared ordinary time overlay:clause_hinge:*:after halam`), and the list's `shared` writer (`src/realize/terms-list.ts:31`) writes only plain words. The same gap holds for `hahom` (`zazozon welazem hadurom vowurol vul hahom blarl zalazun veruvol.`, a `more-hinges.md` denial: `gap:noRule unit:h`, *overlay:clause_hinge:h that is not a plain content word*).
- Item 184: holds. `npm run -s realize -- view 'zazozon gadamul aon guzemel.'` is `gap:noRule hookJob:span`, thrown at `src/realize/details-range.ts:31`; the comment at lines 25-28 names the case.

**The change.**
1. Item 183: in the list's `shared` writer (`src/realize/terms-list.ts:31`), write a time hinge (`isTimeHinge`, `src/realize/details-hinge.ts:18`) with `timeHingeGloss` (line 38) and a hinge frame (`overlay:clause_hinge:th`, `:h`; `isHinge`, `src/realize/frames-hinge.ts:29`) with `hingeGloss` (line 49), each with its stand-in written through the slots' `HostedWriters` (`src/realize/frames.ts:71`) as the claim's own hinge is, so `[h-after | bl-that-clause]` follows the `vul`. Check the sentence's realization is the text itself.
2. Item 184: in `rangeDetail` (`src/realize/details-range.ts:31`), write a span hook on `-n` with no second end as a name over the whole verbless clause: the subject and its predicate before the hook, the hook's `-n` word, then the `/ɡ/` word, as the glosser brackets it (`NAME[[z-Azozon | g-tired] | taking-turns | g-sleepy]`). If the body order cannot place a name over the clause without a new body position, stop and report it as an open decision.
3. Add the two sentences as cases to the realizer tests that cover each site (`src/realize/terms-list.test.ts`, `src/realize/details-range.test.ts`), then `npm run round-trip -- --variants --lower` for the keys that fall.

**Files:** `src/realize/terms-list.ts`, `src/realize/details-range.ts`, `src/realize/terms-list.test.ts`, `src/realize/details-range.test.ts`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`.

## Definition of Done

- Part 1: `node scripts/reading.mjs 'zazozon el blohahal al blezahol blul.' 'zazozon vowurol thahum blual.'` shows `hookJob:extraNoun al` in the first and a list (no `"spelling":"blual"` stem) as the second's hosted term
- Part 1: `npm run -s realize -- view 'zwuzoguyor vowurol.'` prints a `realized` line and no `gap:noRule anaphor:role`
- Part 1: `npm test -- src/interpret/read.test.ts src/realize/terms-pronoun.test.ts`
- Part 1: `npm run engine-diff -- --diff` shows only these readings and trips moved
- Part 2: `node scripts/reading.mjs 'zazozon vowurol w(zalazun vezuyol) thomam.' 'zazozon vowurol halam blozulul. zawan vebal hurxal.'` shows no `unread` line and a `link anaphor anaphor:landmark "hurxal"`
- Part 2: `npm run -s realize -- view 'zazozon vowurol w(zalazun vezuyol) thomam.' 'zazozon vowurol halam blozulul. zawan vebal hurxal.'` prints `trip: ok` for each
- Part 2: `npm run engine-diff -- --diff`
- Part 3: `npm run -s realize -- view 'zazozon vowurol veruvol val herulal hal.' | grep -c occasions` prints at least 1
- Part 3: `npm test -- src/parse/scope.test.ts`
- Part 3: `npm run engine-diff -- --diff`
- Part 4: `npm run -s realize -- view 'al bler zodozel vezuvel.' 'al blor zodozel vezuvel.' 'al blur zodozel vezuvel.' 'al blar zodozel vezuvel.' | grep -c 'trip: ok'` prints 4
- Part 4: `npm test -- src/realize/claim.test.ts src/round-trip/trip-cache.test.ts`
- Part 4: `npm run engine-diff -- --diff`
- Part 5: `npm run -s realize -- view 'yel var zazozon.' | grep -c 'yel var zazozon'` prints at least 1
- Part 5: `npm test -- src/realize/claim.test.ts src/round-trip/round-trip-ratchet.test.ts`
- Part 5: `npm run engine-diff -- --diff`
- Part 6: `npm run -s realize -- view 'zazozon vowurol. zwuzel veruvol.' '?zual godozel vowurol.' 'zual ?godozel vowurol.' | grep -c 'gap:'` prints 0
- Part 6: `npm test -- src/realize/terms-pronoun.test.ts src/realize/frames-binder.test.ts src/realize/terms-thing.test.ts src/realize/frames-sake.test.ts src/round-trip/round-trip-ratchet.test.ts`
- Part 6: `npm run engine-diff -- --diff`
- Part 7: `npm run -s realize -- view 'zazozon d[al blabahal] vezuyol.' 'zazozon glegon d[onuren alazun] vegugum.' | grep -c 'trip: ok'` prints 2
- Part 7: `npm test -- src/realize/terms-quote.test.ts src/realize/terms-literal.test.ts src/realize/details-aside.test.ts src/round-trip/round-trip-ratchet.test.ts`
- Part 7: `npm run engine-diff -- --diff`
- Part 8: `npm run -s realize -- view 'zazozon vowurol vul halam blarl zalazun vehohel.' 'zazozon welazem hadurom vowurol vul hahom blarl zalazun veruvol.' 'zazozon gadamul aon guzemel.'` prints `trip: ok` for each
- Part 8: `npm test -- src/realize/terms-list.test.ts src/realize/details-range.test.ts`
- Part 8: `npm run round-trip -- --variants --check`
- `npm run verify -- --changed`
