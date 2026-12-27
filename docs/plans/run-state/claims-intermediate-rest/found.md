# What the leaves of claims-intermediate-rest found

For `prose-claims.md#found` and the follow-ups (cluster C10 of the handoff). Each leaf wrote its own part; what a later step settled is not taken out.

## C1

### False
None.

### Pending
None.

### Follow-ups
- The solver reads no island with an `/h/` or `/th/` binder (`noRow unit:island`): after `zazozon { hogugem dodozel gerulol } vayebel.` it should say *yes* to `zazozon vayebel.`, and says *unknown*. scope-islands.md#scope-islands, word-reach.md#reach-sizes, word-reach.md#boxes.
- The solver leaves an island out of the outer join's list (`dropped joinSeries:and`): after `zazozon { zalazun zal } zam vowurol.` it says *unknown* to `zalazun vowurol.`.
- The solver has no row for `gul` on adjectives (`noRow joinSeries:not`): `zazozon gamezem gul.` and `zodozel gamezem gul vowurol.` are *beyond*, so `zodozel gerulol { gamezem gul } gal vowurol.` shows nothing of *not small*.
- The solver does not carry *every* over a hinge's `blarl`: after `zual gogozel vezuvel thahum blarl. zogozer guzemel.` it says *unknown* to `zual gogozel guzemel.`, and even to `zual gogozel vezuvel.` (`unused anaphor:content`).
- Looks wrong: after `zazozon hogugem vowurol.` (*Azozon possibly walks*) the solver says *yes* to `zazozon vowurol.`; after `zazozon vowurol thomam.` it says *unknown*.
- The solver drops a hosted list after `hewem`: `zazozon hewem blodozel bl@<Ann> bal vezuvel.` does not give `zazozon hewem blodozel vezuvel.` (`dropped joinSeries:and`).
- The solver has no answer to an adjective on a span: `z[odoze] gegol.` is *beyond* (`noRow unit:writingSpan`).
- The parser takes the marks in either order: `zazozon d^@~[onuren alazun] vayebel.` reads as `d~^@[onuren alazun]`; the page teaches only `~` before `^@`.
- `src/grammar/spans/words.ts`, row `overlay.mention.adjective`: its comment says `wegol z[odoze] gamezem.` is refused by no rejection id; the parser refuses it by `wNoHost`.
- `src/grammar/claim-checks.ts#holds`: a sentence that names `bl` alone can have no claim that passes, since a frame's `bl@<Ann>` or `bl…` is not taken to hold it (`PART` knows one-letter consonants and `th` only).

### Notes
- spans-as-words.md#span-noun, "Write `bl` before its bracket…": its 18 claims are written and hold on every word tried (tried by inserting them after round 1), and the reader's brief2 has them, but they are NOT in `src/grammar/spans/words.ts`, because the check of the form `bl` above fails them. Once `PART` takes `bl` and `gl`, insert them with `npx --no-install tsx tmp/scratch/put-claims.ts src/grammar/spans/words.ts tmp/scratch/draft-spans-bl.txt`, which lists the page as claimed too.

## C2

### False

- `number-markers.md#ending-marks-second-slot-after-pos` | A hedged named number (both `@` and `~`) is written with `@` only, as on spans. | A span takes both marks: `spans.md#exact-approximate-proper` says "`~` and `@` combine in either order", and `zahelan d~@[onuren alazun] vozuyel.` parses. | A hedged named number (both `@` and `~`) is written with `@` only, though a span takes both.
- `number-markers.md#marker-not-written-as-r-v` | A `_` label never takes a sign. | `zalazun d_-3 vayebel.` parses: `_-` is the negative label that `stacked-markers.md` (advanced) teaches, so *never* does not hold. | At this stage, a `_` label takes no sign.
- `number-markers.md#body` | A long value may be written as one run of digits, or split into groups …: each group after the first has exactly three. | It holds for an amount only. A label's comma splits fields (`d_555,123,4567`) and a rank's splits places (`g#2,3`), and both take groups of any length. | A long amount may be written …

Each wording was changed in the rows' quotes too, and the summaries now say "`@` only (a span takes both)" and "Long amounts:".

### Pending

None.

### Follow-ups

- Rejection ids: these word shapes are refused by the word grammar with no rejection id, so no claim can name the refusal. Each is a row marked `noWord` or a reserved shape: `number.writingMarkOne` (`d@~+3`), `number.resumeMarkAlone` (`d=~_7`), `number.labelUnsigned` (`g_+3`), `number.bareMarkerEnding` (`g+l`), `numeric.spelledBody` (`z+3xezuyol`), `number.codeComma` (`z_b,12`), `number.reserved.codeX` (`z_1xzy`), `number.reserved.letterMarker` (`g+b12`), `number.reserved.codeExponent` (`d_5e-`, `g_25%`). Also with no row: `gradoyoyezal`, `gredozayol`.
- The solver does not read a plural label as its run: `z_b0x vowurol.` leaves `z_b3 vowurol.` *unknown*, and `z_90x vowurol.` leaves `z_95 vowurol.` *unknown*. It says *yes* to `z_b0 vowurol.`
- The solver loses the count of a resumed number on a new noun: after `zazozon dogozelx g+3 vayebel. zalazun dogozelx g=+3 vayebel.`, `zalazun dogozelx gragel vayebel.` is *unknown* (the same with `grager`). With `dogozerx g=+3` it is *yes*, and with `d+3` / `d=+3` alone it is *yes*.
- The solver does not take *some number* from a stated one: `zalazun dragel vayebel.` leaves `zalazun drar vayebel.` *unknown*, though `drar` is *some number* in a statement.
- The solver drops the number's reading (`left … dropped lexReading:number`) in `zogozelx g~+ vehohel.`, `zogozelx gram vehohel.` and `zogozelx g+ vehohel.`, so the claims about `g~+` ask the solver with `d~+` instead.

### Notes

- `measures-and-percent.md` "Only a `ra` or `ru` number takes `yo` or `yu`." is left as it is: a `rua` bound on `/w/` takes them too (`w+-5%`), but `stacked-markers.md` (advanced) teaches that marker and states the exception there. A learner at this stage has no `rua`.
- `number-markers.md` "each group after the first has exactly three" is claimed for groups with no exponent. A group with one is taught in `digitless-exponents.md`.
- `src/grammar/word-groups.ts` has one new noun in `NO_GROUP_NOUNS`: `sign` (*no sign*).
- `src/grammar/fixtures/expand-rows.jsonl` was refreshed with `UPDATE_GOLDEN=1`, for the three changed quotes.

## C3

### False
- number-roles.md#number-as-degree | "Only the ordinal marker gives a new reading: `w#N` (N from 2) is the place on that scale" | the count marker gives one too with no digits (`zazozon wrar gelazem`, taught in the same section; `wrawul gelazem` *barely*) | "With digits, only the ordinal marker gives a new reading: …" (page, agent summary, the row's quote and agentText, the row golden); the page's table cell for `/w/` `+`, `-`, `_` now says "not used with digits: `w#N` alone gives a reading"

### Pending
None.

### Follow-ups
- `src/grammar/claim-checks.ts#writesForm`: a written number with its role letter and a capital (`w#N`, `th_N`, `th#N`) is never found in the words tried, since `writtenNumber` gives the number with no letter (`#3`). Four sentences of number-roles failed `npm run claims` for it alone, so their claims are held back in `tmp/scratch/draft-roles-held.txt` (43 claims) with the page's `claimedPages` line, until the user decides on the check. To put them in: `npx --no-install tsx tmp/scratch/put-claims.ts src/grammar/numbers/roles.ts tmp/scratch/draft-roles-held.txt`.
- Solver: `zazozon zol wrodol gelazem.` answers *no* to `zazozon zol wror gelazem.`, and the blank answers *no* to the number: `wror` is read as another place, not as a blank.
- Solver: `zalazun vowurol th_3.` has no row (`lexReading:number:stance`), so `? zalazun vowurol th_3.` is *beyond*; the same for `th_`, `throgel`, `thrar`, `thror`.
- Solver: `yel zalazun dodoram vrar.` and `yel zazozon vrer.` are *beyond* after `zalazun dodoram vradol.` / `zazozon v_12.` (`noRow blank`).
- Solver: `zazozon wrar gelazem.` drops `wrar`; `zazozon zuol wrodol gelazem.` is *beyond* (`joinSeries:rankLess`).
- Solver: the place on an adverb's scale is dropped (`unused shared:scale`): after `zazozon zol wrodol hadurom vowurol.`, `? zazozon zol hadurom vowurol.` is *unknown*, where the adjective `gelazem` gives *no*, and the sentence asked back is *beyond*. So the adverb of *the place on that scale* (number-roles.md#number-as-degree) has a parser's claim only.

### Notes
- *before `zol` or `zuol`* (number-roles.md#number-as-degree; comparative-arity.md#place-on-a-scale says the same): the parser also takes `zazozon zom wrodol gelazem.`, `zazozon zor wrodol gelazem.` and `zalazun dazozon dol wrodol gelazem vayebel.` I read `zol` as the join whatever its ending or letter, so no claim says these are refused.
- *The first group has at most three digits* (digitless-exponents.md#group-separator) is of thousands groups: a first group with an exponent may have more (`g+2700e3,860` parses). No claim says so.
- Number words that break a rule on their own (`wragel`, `wrer`, `th#1`) are in no group, so the claims hold them in the frame, with any name beside them.

## C4

### False
- `dated-channel.md#counting-from-now` | "`thevum` takes only a minus offset, and `thagom` takes only a plus offset:" | both take an offset of zero too (`zazozon thevum blazurom gramol vowurol.`), as *Now and today* teaches | "Of the two signs, `thevum` takes only minus, and `thagom` takes only plus:"
- `dated-channel.md#counting-from-now` | "RESIDUE, FORMER and the other stance words take no date; …" | WANT and a stance as-of take one (`zalazun thalom bl_#22,7 vudurul.`, `zalazun thenam bl_#22,7 vudurul.`), as the section's own agent summary says | "RESIDUE, FORMER and the other stance words take no date, apart from WANT and a stance as-of; …"
- `holder.md#what-the-holder-covers` | "A new `/x/` sentence is yours again unless it has its own seam word, …" | a new sentence on a linker or a topic word keeps the holder: `holder.md#naming-a-holder` and `evidentiality.md#carry-forward` say so, and so does the solver (`zalazun theyomazozon vudurul. xahol zazozon vowurol.` gives `zazozon theyomazozon vowurol.` and not `zazozon vowurol.`). Only a member of a clause join is yours again (`evidentiality.md#carry-forward`: a channel on one member is about that part alone) | "A clause joined on with an `/x/` [clause join](/joins#clause-joins) is yours again unless it has its own seam word, …"

### Pending
- `evidentiality.md#hand-depth` (in `tmp/scratch/draft-hand-depth.txt`, not in the grammar file yet) | `th#N` with LIVE or MEMORY is not used | the parser refuses it in the main clause alone, and takes it in a dependent sentence (`zalazun vabuvul theyom blarl zazozon thugem throdol vozumul.`) and in a member of a clause join (`zazozon vowurol xam zalazun thevum throdol vudurul.`). The comment on the row `handDepthChannel` says the scope is meant, so the user picks the side

### Follow-ups
- `src/grammar/claim-checks.ts#writesForm`: a written number with a role letter (`th#N`) is never found, since the number of `throdol` is read as `#2` with no letter; so no claim of a sentence that names one can pass
- solver: a clause join with a holder in one member has no row (`left … noRow clauseJoin`), so each member is *unknown*: `zalazun theyomazozon vudurul xam zazozon vowurol.` ? `zazozon vowurol.`
- solver: a channel's frame, source, offset and time are left out, so it says *yes* to too much: after `zalazun thebam blazozon vudurul.` to `zalazun thebam blahelan vudurul.`; after `zalazun thebam blugorum grogel vudurul.` to `… blugorum grugel …`; after `zazozon thevum blazurom gramol vowurol.` to `zazozon thebam blral vowurol.`; after `zalazun thebam vudurul. yal zalazun vezuvel.` to `zalazun thebam vezuvel.`
- solver: *yes* to `zuwen thagom blazurom grabal vudurul.` (tomorrow) after `zuwen thagom blazurom gramol vudurul.` (today)
- solver: a guess does not follow from itself: `zazozon thomam vowurol.` ? `zazozon thomam vowurol.` is *unknown*, with a date and without
- solver: a holder that is a kind (`zalazun theyomazozol vudurul.`) does not follow from itself, though `theyomazozon` does
- solver: a holder clause with a *because* sentence that has its own holder is left out: `zahelan theyomazozon vozumul thahum blarl zalazun thebamahelan vudurul.` ? `zahelan theyomazozon vozumul.`; so it can't be asked either whether a sentence after it is the first holder's again (`… vudurul. zazozon vowurol.` ? `zazozon theyomazozon vowurol.` is *unknown*)
- parser: `thomam blrel` is refused as a number label, though `dated-channel.md#counting-from-now` calls `blrel` a date (*at some date or time*) and MAY takes a date
- parser: a name of two parts is no holder (`zalazun theyomagebexazozon vudurul.` is a word the dictionary lacks), though the page lets any name be joined on
- parser: `-n` in the seam gets no message: `zalazun theyonazozon vudurul.` reads as an unlisted compound
- parser: MEMORY with a holder takes a hand count (`zazozon thevumalazun throdol vowurol.`), which may be meant, as how the holder knows

### Notes
- `evidentiality.md` is not listed as claimed: its hand-depth sentence names `th#N`, which `claim-checks.ts` can't find in any word, and a writer changes neither a check nor the wording for that. Its 9 claims (7 hold, 2 pending) wait in `tmp/scratch/draft-hand-depth.txt`, which also lists the page as claimed. With the check fixed, run `npx --no-install tsx tmp/scratch/put-claims.ts src/grammar/knowing/channels.ts tmp/scratch/draft-hand-depth.txt`. That `names th#N` line was the only failure left when they were in.

- After the merge, regenerate what the reworded quotes made stale: `npm run grammar-exceptions -- --write` (`docs/meta/grammar-exceptions.md`), and the read-by blocks of `dated-channel.md` and `holder.md`.

## C5

### False

- `in-clause-hooks.md#hook-resume` | "A hook with `-r` has no noun on its right, and no phrase on its left to pair with (it is not a same-role hook)." | a range hook on `-r` (`zazozon oer zahelan vowurol.`) has both, as `ranges.md#ranges` says | "A hook that points back with `-r` has no noun on its right, …" (also in two row cites: `hookResumeNoun`, `stackedPointBackBeforeVerb`)
- `in-clause-hooks.md#hook-resume` | "In short, a hook with `-r` looks for a landmark, whatever named it, takes the latest one, …" | a stacked one looks first for the latest landmark that its own vowels named, as the section says two sentences later: after `zodozel vezuvel ael blehohel. zogozel vezuvel al blohahal.`, the `aer` of `zahelan vezuvel aer.` is the chair | "In short, a one-vowel hook with `-r` looks for a landmark, …" (also in the cite of `hookJob.resume`)
- `in-clause-hooks.md#hook-resume` | "For the hooks on this page, every landmark is of their kind, whatever named it and whoever said it." (not one of the sentences left; it says the same) | the page also teaches the stacked hooks | "For the four hooks above, every landmark is of their kind, …" (also in the cite of `hookJob.resume`)

### Pending

- `in-clause-hooks.md#in-clause` | with `em`, B is one of several possible replacements, and with `el` it is the whole of it | the solver says yes to `zuvayal el zazozon vowurol.` after `zuvayal em zazozon vowurol.` (the same for `zazozon em zalazun vowurol.`), though it says unknown to `al`, `ol` and `ul` after `am`, `om` and `um`
- `in-clause-hooks.md#parallel-chains` | in a chain, C never applies to B alone: each later hook pairs with the chain's first A | after `el` or `em` the solver pairs the next hook with B: `zuvayal el zazozon ul zalazun vowurol.` gets yes to `zazozon ul zalazun vowurol.` (so does `zuvayal el zebezel ul zazozon vowurol.` to `zebezel ul zazozon vowurol.`), though plain `zuvayal el zazozon vowurol.` leaves it unknown, as does a chain that starts with `al`, `ol`, `ul`, `am`, `om` or `um`. The user rules which side changes: the page's rule may not be meant for an A that B replaces

### Follow-ups

- solver: a hook with `-r` and no landmark before it is left out (`unused hookJob:resume`), so nothing says that it names a place: `zalazun vehohel er.`, asked back, is `beyond`
- solver: a goodbye is left out (`noRow reading:greeting`), so no claim can say that a hook with `-r` looks no further back: `alazun. zodozel vezuvel al blohahal. alazun. zahelan vezuvel ar.`
- solver: with no verb, a hook with `-r` is not tied to its landmark: after `zazozon vowurol al blohahal. zalazun guzemel ar.`, `zalazun guzemel al blohahal.` is unknown, though the same with a verb (`zalazun vezuvel ar.`) is yes
- solver: the act does not reach a B that is a name with `-x`: after `zalazun al zagebenx vowurol.`, `zagebenx vowurol.` is unknown, though `zodozelx` in its place is yes
- solver: `/w/` on `al` is dropped (`dropped slot:nextDescriber`) in `zalazun wuzugom al zazozon vowurol.`, though it is kept on `ul`; `wal` on `ul` or `al` has no row (`noRow hookJob:clause`), so no claim can say that `zuvayal wal ul zazozon vuguyol.` does not say `zuvayal ul zazozon vuguyol.`
- solver: `ul` or `al` between two adjectives is not answered for a common noun: after `zuvayal gadamul al guzemel.`, `zuvayal guzemel.` is unknown (so is `zuvayal gadamul.`), though with `zazozon` it is yes
- solver: `al` between two adverbs is left out (`dropped hookJob:clause`) in `zuvayal vowurol hegalom al herulal.`
- solver: `zual ul zazozon vowurol.` has no row for `zual` (`noRow joinSeries:everythingBut`), so *everyone except Azozon* says nothing of anyone else
- solver, looks wrong: after `zazozon dodozel gragel al grazal vayebel.` it drops the hook and then says yes to `zazozon dodozel gragel oel grazal vayebel.`, a range that the page says `al` does not name

### Notes

- The row golden (`src/grammar/fixtures/expand-rows.jsonl`) is refreshed for the three reworded cites.
- `NO_GROUP` has a new line, `no landmark`.

## C6

### False

- `discourse-hooks.md#discourse` | *A hook on `-n` (`an`, `on`, `en`, `un`) has no reading in that place.* | A hook on `-n` does open a sentence when a `bl-` word follows it: `an blahelan zalazun vezuvel.` parses, as an extra noun. The page's next section already says this for `aol`. | *With no `bl-` word right after it, a hook on `-n` (`an`, `on`, `en`, `un`) has no reading in that place.*

### Pending

None.

### Follow-ups

- The solver does not say that a list of times under `hal` holds in any order: after `zazozon vowurol heyaham hanurul hal.`, `zazozon vowurol hanurul heyaham hal.` is *unknown*, not *yes*.
- After `zazozon vowurol herulal hanurul hal.`, the solver answers *unknown* to `zazozon vowurol herulal.` (should be *yes*) and to `zazozon vowurol hozulal.` and `zazozon vowurol hanurul hal.` (should be *no*).
- After `zazozon vowurol herulal hual.`, the solver answers *unknown* to `zazozon vowurol hanurul.` and `zazozon vowurol herulal hanurul hual.` (the second should be *yes*).
- The solver has no reading of these restrictors (`noRow lexReading:restrictor`): `ham`, `hel` / `hem`, `hael` / `haem`, `hul` / `hum`, `huel` / `huem`, `huam` with a list, the eight ranked ones, and those on `-r`. So `zazozon vowurol herulal hanurul hel.` leaves `zazozon vowurol hal.` open, where the page rules out *never*.
- The solver has no reading of any restrictor on `/w/` (`noRow slot:adj`): `zazozon wual guzemel.` does not give `zazozon guzemel.`

### Notes

- The message of `discourseHookCall` (`src/grammar/hooks/discourse.ts`) says that `an` `on` `en` `un` `aon` `aen` have no reading at the front of a sentence, without the `bl-` word. It is left as it is: its subject is *a discourse hook*, and the parser prints it only where no `bl-` word follows. The message of `hookDiscourseStack` leaves the `bl-` word out the same way.
- *Each of the eight ranks* went into `NO_GROUP` with its verb, since `sakes.md` has *each of the eight named sakes*.
- *With no occasion to list, use `hal`, `hual` or one of the `-r` words* keeps its claims on `/h/` alone. That a word such as `wel` needs an occasion on `/w/` too is said by the sentence *A word that needs an occasion on `/h/` needs one on `/w/` too*, which is no rule sentence, so it has no claim; the rejects of row `bareRestrictor` hold it.
- `src/grammar/fixtures/expand-rows.jsonl` changed with the row's quote.

## C7

### False

- `compound-families.md#which-family-is-this` | "A direction root takes only `e` after `th` as a reach vowel, and a direction with `th` and `e` needs its landmark in a `bl-` word" | `viewpoint.md` counts *up* and *down* (`abuho`, `oduho`) among the direction words, and they take any reach vowel and no landmark: `zodozel vehohel gabuhothul blohahal.` and `zodozel vehohel habuhothel.` parse. The rule is the eight arrow roots' (`labelReachArrow`) | "An arrow root, the root of a compass heading, takes only `e` after `th` as a reach vowel, and with `th` and `e` it needs its landmark in a `bl-` word". The row's cite, message and agent text and the page's agent summary say it too.

### Pending

- `viewpoint.md#landmark-facing` (5 claims: `/z/`, `/d/`, `/b/`, `bl-`, `/v/`) and `compound-families.md#which-family-is-this` (1 claim, `/z/`) | a word of an arrow root, `th` and `e` always takes a landmark in a `bl-` word | the parser refuses it without one on `/ɡ/`, `gl-` and `/h/` alone. It takes `zewuhothel vehohel.`, `zahelan dewuhothel vayebel.`, `zahelan vezuyol bewuhothel.`, `zahelan vehohel hazuhol blewuhothel.`, `zahelan vewuhothel.` (and `xewuhothel zahelan vowurol.`), where no `bl-` word can name one: `zewuhothel blohahal vehohel.` is refused (`blNoHost`). Options: refuse the word off `/ɡ/` and `/h/` (recommended, medium), or have the page say that it stands only there.
- `role-parts.md#reach` | a pointer with `-l` is a new one, which had no part in the earlier event | the solver gives the new one what was said of the first: after `zodozel gubulel vowurol. zwozel veruvol.` it says *yes* to `zodozel gubulel veruvol.` The same cause as the pending claims of `pronouns.md#a-new-one` (a red dog).

### Follow-ups

- The solver says *unknown* to `zahelan dwuhowurol vayebel.` after `zazozon vowurol. zahelan dwuher vayebel.`; the same for `dwuther` and `dwuthowurol`, `dwuwer` and `dwuwowurol`: a pointer to a quality of an event never gives the role compound that names the same quality.
- `dwuwer` finds no extent word: after `zazozon vowurol haburom. zahelan dwuwer vayebel.` the solver says *unknown* to `zahelan daburom vayebel.`, though it says *yes* after `dwuher`. The page gives extent words on `/h/` to the `h` pointer, so whether `dwuwer` should reach them is open.
- The solver leaves out a feeling word: `zanal guwathamel.` (`noRow lexReading:sake:adjective`) does not give `zanal guwatham.`, and `zazozon vowurol thuwathamel.` (`noRow lexReading:sake`) not even `zazozon vowurol.`
- The solver has no reading of a pair of reach vowels on a role word: `zazozon gwuozeduyol.` leaves `zazozon gwuzeduyol.` *unknown*, though the page says it means *is not acting as a teacher here*.
- `zazozon gwezeduyol balazun.` (a plain `/b/` after a role word) is refused as `shortReplyNoSentence`, whose message says nothing of the `bl-` word that would fix it.
- A gravity word takes every reach vowel (`gabuhothul`, `habuhothel`), read as an ordinary label: no page says what it means.

### Notes

- New groups `landmarkLateral` and `rootShaped`, and `no compound`, `no such word` in `NO_GROUP` (`src/grammar/word-groups.ts`).
- The golden `src/grammar/fixtures/expand-rows.jsonl` is refreshed for the row `labelReachArrow`. Left to the merge: the row blocks, the read-by block of `compound-families.md`, and the stamp of `viewpoint.md#landmark-facing` (its rule sentences are unchanged; only the message and the other page's cite moved).

### Follow-ups, added by the owner

- The solver takes a new-one pointer on `/d/` as no object it knows: after `zazozon dodozel vayebel. zahelan dwozel vayebel.` it answers *unknown* to `zahelan dwuzel vayebel.`, though `role-parts.md#reach` says that the two say the same (it answers *yes* for `zwozel` and `zwuzel`). So the claim that the reach vowel changes nothing on `-l` is tried under `/z/` alone.

## C8

### False

- `comparative-arity.md#frequency-scale` | Only digitless `hral` sets this scale; other number words do not rank how often. | The parser also takes `hram`, `hran` and `hrar` after a rank join, glossed *how often*, and a learner who has just met `gram` beside `gral` would try `hram`. | Only digitless `hral` sets this scale, whatever its ending; other number words do not rank how often. (Also in the two row quotes, the agent text and the agent summary.)

### Pending

- `notional.md#notional-as-if-framing` | Only a date goes in `/b/` right after NOTIONAL, and dated-channel.md#counting-from-now calls `blrel` a date with no digits | The parser refuses `zazozon theyum blrel vowurol.` (`hostedJob`, "a number label"), though it takes `zazozon thebam blrel vowurol.`. It refuses `blrel` the same way after MAY (`zazozon thomam blrel vowurol.`) and PLAN (`zazozon thagom blrel vowurol.`), where the pages allow a date too.

### Follow-ups

- Solver: does not read a number shared after a set join: `zogozelx zodozelx zal gral.` does not give `zogozelx gral.`
- Solver: `beyond` on a rank by amount with a verb: `zogozelx zodozelx zol gral vuzuvem.` asked back; without the verb it answers.
- Solver: `zazozon zalazun zol waburom gamahum.` does not give `zazozon zalazun zol gamahum.` (*slightly more* is not read as *more*); the claim lists it under `unanswered`.
- Solver: 60 of 120 say words with answer `u` after `uom` get *unknown* for the act: `zazozon vowurol uom hwadul.` does not give `zazozon vowurol.`, while `hwuvul` does.
- Solver: `zazozon vowurol thezem blerulal.` does not give `verulal.`; `thezem blarl verulal` does. contrary-to.md#contrary-to-holder says the rain is still a fact.
- Parser: `zazozon vowurol uom thomamalazun thagom.` is refused (`zoneKind`), though contrary-to.md#contrary-to-holder says a holder word is a channel or MAY with the name, and tells you to write one after `uom`.

### Notes

- A frame or a holder carries to the question, since a claim asks in the same turn: `zahelan theyum vozuyel.` gives *yes* to `zahelan vozuyel.`, and `zazozon theyomalazun vowurol.` to `zazozon vowurol.`. So a claim that the event is only imagined asks with a channel of its own, which ends the scene: `zahelan theyum vozuyel.` leaves `zahelan thanam vozuyel.` open, and the plain `zahelan vozuyel.` gives it.
- The pages' "in `/b/` right after" means a hosted `bl-` word: a plain `/b/` recipient (`zazozon theyum balazun vezuyol.`) is a sentence. The claims try `bl-` words, as those of the like sentences on other pages do.
- After `uom`, *yes* to a question with another plan or holder is right: contrary-to.md#contrary-to-stance says the question asks only whether the event happens. So no claim can show whose expectation it is.
- `residue-and-former.md`, `mirative.md` and `vague-amounts.md` are listed as claimed: none has a rule sentence left.

## C9

## C9: locative-relations, same-role-words, review-intermediate, of-relations

### False

None.

### Pending

- `locative-relations.md#locative-relations` | a plural fills the landmark whole, so *between trains* is between the trains together | after `zalazun vehohel hedam bledavolx.` the solver answers *yes* to `zalazun vehohel hedam bledavol.` (*between a train*), where *unknown* is right: it takes each train for a landmark of its own
- `same-role-words.md#same-role-words` | each later hook in a chain relates its phrase to A, not to B | after `zuvayal am zazozon al zalazun vowurol.` the solver answers *yes* to `zazozon al zalazun vowurol.`, and the same with `am`, `ol`, `om`, `uel` and `aol`: it keeps what the hook says of C, but not which phrase the hook goes with. With `ul`, `um`, `oel`, `ual` and `uol` it answers *unknown*, and with `el` and `em` *no*

### Follow-ups

- `locative-relations.md#locative-relations`: a role compound or a viewpoint lateral on `/ɡ/` after the second or a later landmark of a list is refused (`zalazun vehohel hedam bledavol blezahol gwazagebel bal.`, `… gagebethazozol bal.`, by `blNoHost`), and on the first item it takes the next `bl-` word as its own (`hedam bledavol gwazagebel blezahol bal`: the station goes with the adjective, so the list has one item). The parser means this (`RELATION_X`, src/parse/mark-context.ts: a role word, pointer, lateral, holder or sake word always takes a `bl-` word), but the page's agent summary names only a relation word or a number, and the page's prose names neither. The claims leave these words out by `blNoHost`. The message also blames `blezahol` and not the adjective.
- The solver leaves out the join of a landmark list, so it answers nothing about its items: after `zazozon vowurol hewem blahelan blalazun bal.`, `zazozon vowurol hewem blahelan.` is *unknown*, and so is `zalazun vehohel hedam blezahol bledavol bal.` after the same two landmarks the other way round.
- The solver leaves out an empty list as a landmark (`zazozon vowurol hewem blal.`) and does not fill a blank there (`yel zazozon vowurol hewem blar.` is *beyond*).
- The solver leaves out a landmark relation on a noun (`zazozon gohom blezahol vowurol.`).
- Closed *like* rules nobody out: after `zazozon hewel blahelan vowurol.` it answers *unknown* to `zazozon hewem blalazun vowurol.`, where *no* is right, and *unknown* to `zazozon hewem blahelan vowurol.`. The same for `ewel` and `ewem`.
- After `zalazun vuvuvul hanurul hual.` the solver answers *unknown* to `zalazun vuvuvul hanurul.` and to `zalazun vuvuvul hual.`, where *except at night* gives *no*, and *unknown* to `zalazun vuvuvul herulal.`. After `zalazun vuvuvul hual.` it answers *yes* to `zalazun vuvuvul hanurul hual.`. So it reads an exception as left open, which `restrictors.md` has claims for, and this page's *except at night* reads as ruled out. No claim here takes a side.
- The solver takes the strengths of a channel, and the endings of NOTIONAL, as one: it answers *yes* to `zalazun theyol vuvuvul.` after `zalazun theyom vuvuvul.`, and to `zalazun theyul vowurol.` after `zalazun theyum vowurol.`. WANT and DECISION it keeps apart.
- `locative-relations.md#locative-relations`: the parser takes a plain adjective ahead of the landmark (`zalazun vehohel hedam gelazem bledavolx.`, and `… hedam gelazem bledavol blezahol bal.`): the `bl-` words go with *big*, and `hedam` has no landmark. A learner who puts the adjective first, as English does, gets no message.
- `left-bound-adjectives.md#left-bound-adjectives` says that a `gl-` adjective describes the next noun, but the parser refuses it before a `bl-` noun (`zalazun vehohel hedam glelazem bledavolx.`, by `glNoNoun`), with a message that a noun must follow, though one does.
- The parser takes `zazozon vowurol hewem bar.` and `… hewem bal.`, with the join as a noun of its own and `hewem` with no landmark. A learner who forgets the `bl-` gets no message.

### Notes

- Asked again: after `zazozon { hogugem dedal } vayebel.` the solver leaves out the braces and says *beyond* or *unknown*. That follow-up is already written, so it is not above.
- `src/grammar/word-groups.ts`: *later hook* is the new group `laterHook`, and *later word* is in the new group `sameRoleWord`. The group `hook` is unchanged, so its stamp holds.
- A question after a NOTIONAL claim, in the same turn, stays in the imagined scene, so the claim that `theyum` does not say he walks asks with `thugem` (LIVE).
