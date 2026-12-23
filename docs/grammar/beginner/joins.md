---
band: beginner
checkpoint:
  path: 13
  status: exists
  setting: a market stall
  introduces: >-
    Right-close fence; set vs rank vowels; **-l** vs **-m**; list / single-item / standalone starter forms; negation
    **`u`{data-form=parser.JOIN_SERIES.not}**; unspecified **-r** as *something* (not fill-ask), and **-rx** as *some of them*
  notes: >-
    No hooks, no restrictor `/h/` join readings, no comparatives SHARED scale as the point (that is comparatives)
movedFrom:
  - from: /coordination.html
    note: Public URL after renaming coordination.md to joins.md. Keep hash fragments; browsers preserve them on 301 and on
      the build stub.
  - from: /joins.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- generated tables (1): each table between this marker and its closing `/generated` marker is written from the source the marker names by `npm run cheat-sheet-blocks -- --write`, so it is edited only through that source (scripts/cheat-sheet-blocks.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #joins: 5 grammar row cites (src/grammar/)
- #and-lists-a: 13 construction homes, 1 interpreter class, 18 grammar row cites (src/grammar/)
- #right-close: 8 construction homes, 2 rejections, 3 interpreter classes, 37 grammar row cites (src/grammar/)
- #choice-e: 1 construction home, 1 interpreter class, 6 grammar row cites (src/grammar/)
- #standalone-phrase: 4 construction homes, 13 grammar row cites (src/grammar/)
- #negation-u: 5 construction homes, 1 interpreter class, 1 frame key, 15 grammar row cites (src/grammar/)
- #everything-ua: 1 construction home, 2 interpreter classes, 2 frame keys, 1 pair-table rule, 5 boundary cells, 22 grammar row cites (src/grammar/)
- #new-member-in-a-statement: 1 grammar row cite (src/grammar/)
- #new-member-in-a-command: 1 grammar row cite (src/grammar/)
- #rank-o: 1 construction home, 1 interpreter class, 7 grammar row cites (src/grammar/)
- #unspecified-member-r-phrase: 1 construction home, 3 rejections, 21 grammar row cites (src/grammar/)
- #clause-joins: 3 construction homes, 2 rejections, 1 interpreter class, 2 boundary cells, 33 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 1 grammar row cite (src/grammar/)
- #beginner-ageben-to-english: 2 grammar row cites (src/grammar/)
- #beginner-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- joins.md
-->

# Joins
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #joins | rows b51b735d42f4 | prose aa1fadc4acdd | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/joins/lists.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row join.series | word | allowed | each member of parser.JOIN_SERIES
  slot: {parser.JOIN_SERIES}
  also cites: joins.md#joins, proper-names.md#multipart-names, proper-names.md#multipart-names
  accept: zazozon zalazun z{member}l vowurol.
  teach: zodozel zogozel zal ; zalon zolowon zal
row token.join | word | allowed
  slot: z|d|b|v|g|w|h|th|x {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  also cites: joins.md#and-lists-a, joins.md#unspecified-member-r-phrase, joins.md#unspecified-member-r-phrase
  accept: zodozel zogozel zal vowurol.
  teach: zodozel zogozel zal ; zodozel gonumul gelazem gal vowurol.
-->

When English fills one role with several things (*a dog and a cat*, *walks and runs*), Ageben writes those items in a row and then one join word after them. That last word is how you know the list has ended. This pattern of items, then the join, is called a **right-close fence**. The join starts with the same role letter as the items (`z`{data-form=form.roleLetter.subject} for subjects, `v`{data-form=form.roleLetter.verb} for verbs, `x`{data-form=form.roleLetter.joiner} for whole clauses).

Sometimes you only care that the items belong together, with no ranking among them (*and*, *or*, *not*): that is a **set**. Sometimes you care which item comes first (*X first*, *A before B*): that is a **rank**.

The join's vowel says how the items combine: `a`{data-form=parser.JOIN_SERIES.and} means all of them together (*and*), `e`{data-form=parser.JOIN_SERIES.or-exactly-one} means one of them (*or*), `u`{data-form=parser.JOIN_SERIES.not} means none of them (*not*), and `o`{data-form=parser.JOIN_SERIES.rank/more} means the same items, ranked. A rank says which item matters more. It doesn't give an item a numbered place in a count.

<a id="join-series"></a>
Each of these four vowels has a short name, and together the names make the **join series**: `a`{data-form=parser.JOIN_SERIES.and} add (*and*), `o`{data-form=parser.JOIN_SERIES.rank/more} rank, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} pick one, `u`{data-form=parser.JOIN_SERIES.not} undo (*not*). You've met the series twice already. The [act words](speech-moves.md#speech-act-beginner) follow it: `yal` adds a claim, `yol` ranks one action as the thing to do, `yel` asks for one answer picked from the options, and `yul` undoes the action. The [pointer vowels](pronouns.md#role-pointers) follow it too, beside their own cues: `a`{data-form=form.letter.openVowel} *add another* (the other one), `o`{data-form=form.letter.backVowel} *own* (this sentence), `e`{data-form=form.letter.frontVowel} *pick the one* (the latest), `u`{data-form=form.letter.closeVowel} *not said* (unsaid).

Word families you meet later use the same four names, so when a new family swaps these four vowels, try the join series first.

A join can also have two of these vowels stacked in a pair, and the **stack rule** says how to read the pair. A pair with `u`{data-form=parser.JOIN_SERIES.not} first inverts the other vowel: `u`{data-form=parser.JOIN_SERIES.not} then `a`{data-form=parser.JOIN_SERIES.and} undoes *add*, so `ua`{data-form=parser.JOIN_SERIES.everything-but} is *everything but*, which *Everything* below teaches. Any other pair combines its two vowels.


### And-lists (`a`{data-form=parser.JOIN_SERIES.and})
<!-- Agent summary: *and* = every item, then one join with vowel `a`{data-form=parser.JOIN_SERIES.and} after the last item (once, never between the items). The join's first letter = the items' role letter: `zodozel zogozel zal`, `vowurol veruvol vam.` Ending: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = these are the only items; open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = other members may exist, shown as *(and possibly more)*; unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. The whole list fills one role, so a role pointer back to that role points to the whole group: `zazozon zalazun zal vowurol. zwuzer vehohel.` = both sit. Command + a list in one role = the act once for each member, in the order listed; the order says who goes first, not who matters more (`yol vehohel zazozon zalazun zal.` = Azozon sits, then Alazun). Cue: `a`{data-form=parser.JOIN_SERIES.and} ≈ add; same `a`{data-form=form.letter.openVowel} as the root tail of a thing that holds or gathers. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #and-lists-a | rows 1a52fab4498b | prose 37f6c9193e06 | confirmed by agent 2026-12-22, prose unchanged
rows: 9 (src/grammar/joins/lists.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row joinSeries.and | word | allowed
  slot: root and {parser.JOIN_SERIES}
  reads: structure | key joinSeries:and
  solve: fn Translator.members
  solve: fn Translator.verbJoin
  also cites: joins.md#and-lists-a, joins.md#standalone-phrase, joins.md#standalone-phrase, restrictors.md#only-when-never-hal, collectives.md#associate-set-resolution, restrictors.md#only-when-never-hal, collectives.md#associate-set-resolution
  accept: zodozel zogozel zal vowurol.
  teach: zazozon zalazun zal vowurol. zwuzer vehohel. ; zazozon zal vowurol. ; zazozon dogozel dal vayebel. ; zazozon zalazun zal vowurol.
row sentence.subjectCoord.subjectCoordPart | placement | allowed
  template: [list] items:z* join:(z {parser.JOIN_SERIES})
  reads: structure | key unit:np
  also cites: joins.md#and-lists-a, list-structure.md#fence-nesting, list-structure.md#fence-nesting, rank-joins.md#rank-single-standalone, join-limits.md#rare-arities-and-edge-readings, join-limits.md#rare-arities-and-edge-readings, list-structure.md#fence-nesting, rank-joins.md#rank-single-standalone, join-limits.md#rare-arities-and-edge-readings
  accept: zodozel zogozel zal vowurol.
  teach: zodozel zogozel zal ; zedudal zogudal zel zowulal zal ; zedudal zogudal zal zowulal zel ; zazozon zol ; zol
row sentence.subjectCoordPart.npConjunct | placement | allowed
  template: [list] items:z+
  reads: structure | key unit:np
  also cites: list-structure.md#a-word-for-the-whole-list, list-structure.md#a-word-for-the-whole-list
  accept: zodozel zogozel zal vowurol.
  teach: zodozel zogozel zal ; zodozel gamahum zogozel zal ; glamahum zodozel zogozel zal
row sentence.subjectCoordPart.npJoinClose | placement | allowed
  template: [list] join:(z {parser.JOIN_SERIES})
  at: listLast
  reads: structure | key wordFamily:joinMarker
  also cites: joins.md#and-lists-a, list-structure.md#fence-nesting, list-structure.md#fence-nesting
  accept: zodozel zogozel zal vowurol.
  teach: zodozel zogozel zal ; zedudal zogudal zowulal zel
  reject: zal zazozon zalazun vowurol. (leftFence)
row sentence.npJoinClose.JoinZ | word | allowed
  slot: z {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  accept: zodozel zogozel zal vowurol.
  teach: zodozel zogozel zal
row sentence.vpCoord.vpCoordPart | placement | allowed
  template: [list] items:v* join:(v {parser.JOIN_SERIES})?
  reads: structure | key unit:vp
  accept: zazozon vowurol veruvol vam.
  teach: vowurol veruvol vam.
row sentence.vpCoordPart.vJoinClose | placement | allowed
  template: [list] join:(v {parser.JOIN_SERIES})
  at: listLast
  reads: structure | key wordFamily:joinMarker
  accept: zazozon vowurol veruvol vam.
  teach: vowurol veruvol vam.
row sentence.vJoinClose.JoinV | word | allowed
  slot: v {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  accept: zazozon vowurol veruvol vam.
  teach: vowurol veruvol vam.
row leftFence | placement | allowed | rejects leftFence
  slot: {parser.JOIN_SERIES}
  at: listFirst
  also cites: joins.md#standalone-phrase, joins.md#standalone-phrase
  accept: zazozon zal zalazun zal vowurol.
  teach: zodozel zogozel zal ; zazozon zal
  reject: zal zazozon zalazun vowurol. (leftFence)
-->

To say *and*, write every item, then one join word with the vowel `a`{data-form=parser.JOIN_SERIES.and}, which means the items go together as one group. English puts *and* between the items, but here the join comes once, after the last one. Its first letter matches theirs, so two `/z/` nouns close with a `z`{data-form=form.roleLetter.subject} join and two `/v/` verbs with a `v`{data-form=form.roleLetter.verb} join. (cue: think of `a`{data-form=parser.JOIN_SERIES.and} as *add*)

> `zodozel zogozel zal`
>
> [z-dog | z-cat | z-and]
>
> "a dog and a cat"

The join's ending says whether the list is complete. Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, as above, means these are the only items. Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} means there may be others, and the translations show that as *(and possibly more)*:

> `zodozel zogozel zam`
>
> [z-dog | z-cat | z-and.open]
>
> "a dog and a cat" (and possibly more)

When you aren't sure the list is complete, use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Names and verbs list the same way:

> `zazozon zalazun zam`
>
> [z-Azozon | z-Alazun | z-and.open]
>
> "Azozon and Alazun" (and possibly more)

> `vowurol veruvol vam.`
>
> [v-walk | v-run | v-and.open]
>
> "walks and runs." (and possibly more)

This `a`{data-form=parser.JOIN_SERIES.and} is the same `a`{data-form=form.letter.openVowel} that ends a root, as its [tail](/root-tails#root-tails), when the thing holds or gathers.

Whatever its join, a list fills one role in the clause as a whole. So a [role pointer](pronouns.md#role-pointers), the short word that points back to whoever had a role in an earlier sentence, points to the whole group:

> `zazozon zalazun zal vowurol. zwuzer vehohel.`
>
> [z-Azozon | z-Alazun | z-and] | v-walk . z-←episode-agent.same | v-sit
>
> "Azozon and Alazun walk. They sit." (both of them)

In a command, a list in one role asks for the act once for each member, in the order you list them. The `a`{data-form=parser.JOIN_SERIES.and} join still doesn't rank them: the order tells who goes first, not who matters more. Here Azozon sits, then Alazun:

> `yol vehohel zazozon zalazun zal.`
>
> y-command | v-sit | [z-Azozon | z-Alazun | z-and]
>
> "Azozon and Alazun, sit." (Azozon first, then Alazun)

### Right-close fence {#right-close}
<a id="join-series-ending-shared"></a>
<!-- Agent summary: the join is required whenever one role holds more than one word: two same-role nouns, or two verbs, even with other words between the two, close with one (`zazozon zalazun zal vowurol.`, never the two names alone), because only the join says how the items combine. Grouping rule (every join): a join takes every item back to the last fence; a fence an earlier same-role join closed counts as one item; so a group always sits on the left; a flat list has one join, at its end (`zazozon dodozel dogozel dal vayebel.`: `dal` stops at `zazozon`, another role). Same for `/d/` objects (`dal`) and `/b/` recipients (`bal`). A second same-role noun with a noun or verb of another role between = not a sentence; an `/h/` or `/th/` word between two nouns doesn't end the list (`zazozon hadurom zalazun zal vowurol.` = Azozon and Alazun walk hastily). Exception: a clause join (`x`{data-form=form.roleLetter.joiner}) goes between its clauses. A new subject with its own verb starts a new clause, after a period or an `x`{data-form=form.roleLetter.joiner} join. Letter traits: role-filling `/z/` `/d/` `/b/` `/v/` (one per clause, join required; a second same-role noun or verb = a list has started) vs stacking `/ɡ/` `/h/` `/th/` (a row needs no join, so only the join shows a list; the row must be adjacent, any other word ends it). A single denied word is a list of one, with its join right after it. Head side: an item's own words go after a noun, so an adjective between two nouns stays on the earlier (`zodozel gerulol zogozel zal`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #right-close | rows d18b6b4b9f00 | prose 18bcc52d9387 | confirmed by agent 2026-12-22, prose unchanged
rows: 15 (src/grammar/joins/lists.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row word.reading.join | word | allowed
  slot: z|d|b|v|g|w|h|th|x {parser.JOIN_SERIES}
  reads: structure | key lexReading:join
  also cites: joins.md#joins
  accept: zodozel zogozel zal vowurol.
  teach: zodozel zogozel zal ; zazozon dodozel dogozel dal vayebel.
row sentence.objectCoord.objectCoordPart | placement | allowed
  template: [list] items:d* join:(d {parser.JOIN_SERIES})
  reads: structure | key unit:np
  also cites: joins.md#right-close
  accept: zazozon dodozel dogozel dal vayebel.
  teach: zazozon dodozel dogozel dal vayebel.
row sentence.extraNounCoord.extraNounCoordPart | placement | allowed
  template: [list] items:b* join:(b {parser.JOIN_SERIES})
  reads: structure | key unit:np
  also cites: joins.md#right-close
  accept: zazozon vezuyol balazun bahelan bal.
  teach: zazozon vezuyol balazun bahelan bal.
row sentence.objectCoordPart.npConjunct | placement | allowed
  template: [list] items:d+
  reads: structure | key unit:np
  accept: zazozon dodozel dogozel dal vayebel.
  teach: zazozon dodozel dogozel dal vayebel.
row sentence.extraNounCoordPart.npConjunct | placement | allowed
  template: [list] items:b+
  reads: structure | key unit:np
  accept: zazozon vezuyol balazun bahelan bal.
  teach: zazozon vezuyol balazun bahelan bal.
row sentence.objectCoordPart.npJoinClose | placement | allowed
  template: [list] join:(d {parser.JOIN_SERIES})
  at: listLast
  reads: structure | key wordFamily:joinMarker
  also cites: joins.md#right-close
  accept: zazozon dodozel dogozel dal vayebel.
  teach: zazozon dodozel dogozel dal vayebel.
  reject: zazozon dal dodozel dogozel vayebel. (leftFence)
row sentence.extraNounCoordPart.npJoinClose | placement | allowed
  template: [list] join:(b {parser.JOIN_SERIES})
  at: listLast
  reads: structure | key wordFamily:joinMarker
  accept: zazozon vezuyol balazun bahelan bal.
  teach: zazozon vezuyol balazun bahelan bal.
row sentence.npJoinClose.JoinD | word | allowed
  slot: d {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  accept: zazozon dodozel dogozel dal vayebel.
  teach: zazozon dodozel dogozel dal vayebel.
row sentence.npJoinClose.JoinB | word | allowed
  slot: b {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  accept: zazozon vezuyol balazun bahelan bal.
  teach: zazozon vezuyol balazun bahelan bal.
row sentence.npJoinClose.sharedAfterJoin | placement | allowed
  template: [list] shared:g+
  at: afterListJoin
  reads: link | key shared:ordinary
  also cites: joins.md#right-close, universals-domains.md#kind-domains, universals-domains.md#kind-domains
  accept: zodozel zogozel zal gamahum vowurol.
  teach: zodozel zogozel zal gamahum vowurol. ; zal gwedanam blayan
row sentence.sharedAfterJoin.gPackage | placement | allowed
  template: [list] shared:g
  at: afterListJoin
  reads: detail:adjective | key slot:adj
  prefer: realizer plainWord
  also cites: joins.md#right-close
  accept: zodozel zogozel zal gamahum vowurol.
  teach: zodozel zogozel zal gamahum vowurol.
row sentence.unit.gCoord | placement | allowed
  template: [clause] list:g+
  reads: structure | key unit:gCoord
  prefer: slot afterHost
  also cites: joins.md#negation-u
  accept: zazozon gamahum gul.
  teach: gamahum gul
row sentence.gCoord.gCoordPart | placement | allowed
  template: [list] items:g* join:(g {parser.JOIN_SERIES})
  reads: structure | key unit:gCoord
  also cites: joins.md#negation-u, joins.md#right-close, list-structure.md#fence-nesting
  accept: zazozon gamahum gul.
  teach: gamahum gul ; gerulol gamezem gul gelazem gal
row sentence.gCoordPart.gPackage | placement | allowed
  template: [list] items:g+
  reads: structure | key unit:gCoord
  also cites: joins.md#negation-u
  accept: zazozon gamahum gul.
  teach: gamahum gul
row joinlessRun | placement | allowed | rejects joinlessRun
  count: 0 to 1 of z|d|b|v perLetter in unitList
  predicate: enforceOnePerRole (kept as code)
  also cites: joins.md#right-close, joins.md#right-close, joins.md#right-close, join-limits.md#constraints, in-clause-hooks.md#hook-resume, clause.md#extra-nouns, dependents.md#dependent-clauses, predication.md#identity, joins.md#and-lists-a, joins.md#and-lists-a, joins.md#right-close, joins.md#right-close, joins.md#right-close, joins.md#right-close, intention.md#plan, predication.md#identity, comparatives.md#comparatives, list-structure.md#a-word-for-the-whole-list, try.md#trying, in-clause-hooks.md#hook-resume, singability.md#speech-edges, join-limits.md#constraints, comparatives.md#comparatives, intention.md#plan, joins.md#and-lists-a, list-structure.md#a-word-for-the-whole-list, try.md#trying, singability.md#speech-edges
  accept: zazozon zalazun zal vowurol.
  teach: zazozon zalazun zal vowurol. ; zazozon hadurom zalazun zal vowurol. ; zazozon vowurol veruvol val er. ; zazozon vezuyol balazun darl zodozel veruvol. ; zazozon daral varal balazun. ; zagayul gorel blebayol. ; zuwen thagom vowurol. ; zazozon zalazun zol gamahum. ; zodozel zogozel zebezel zal gamahum. ; zazozon howam varuyol. ; zedudal zogudal zul
  reject: zazozon zalazun vowurol. (joinlessRun)
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #right-close | rows d58041b5560f | prose 18bcc52d9387 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/speech/turns.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row word.family.joinMarker | word | allowed
  slot: {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  also cites: speech-moves.md#speech-act-statement-question-command, join-limits.md#allowed-joins-by-pos, join-limits.md#allowed-joins-by-pos
  accept: zazozon zalazun zal vowurol.
  teach: zazozon zalazun zal vowurol. ; yol vowurol. ; dogudal dedudal dal
  reject: zazozon zalazun zuaol vowurol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #right-close | rows 8be2ed22ef39 | prose 18bcc52d9387 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/fill-ask.ts)
row sentence.gCoordPart.standaloneJoin | placement | allowed
  template: [list] join:(g {parser.JOIN_SERIES})
  reads: structure | key wordFamily:joinMarker
  also cites: fill-ask-jobs.md#what-kind, fill-ask-jobs.md#what-kind, fill-ask-jobs.md#what-kind, fill-ask-jobs.md#what-kind
  accept: yel gar zodozel.
  teach: yel gar zodozel. ; yel gur zodozel. ; yel ger zodozel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #right-close | rows 35e782bba0cc | prose 18bcc52d9387 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/comparatives/core.ts)
row sentence.npJoinClose.W | partner | allowed
  slot: w
  partner: after {parser.JOIN_SERIES} [required, adjacent]
  at: listLast
  reads: structure | key wordFamily:joinMarker
  also cites: comparatives.md#equatives-oe-shared-scale
  accept: zazozon zalazun wohevem zoem gamahum.
  teach: zazozon zalazun wohevem zoem gamahum.
  reject: zazozon zalazun wohevem zoel gamahum. (unpickedEnding)
-->

Whenever one role holds more than one word, the join is required. Two nouns in the same role, or two verbs, can't stand side by side without one, because the join is the only word that says how the items combine: *Azozon and Alazun walk* is `zazozon zalazun zal vowurol.`, never the two names alone. The join applies to every item right before it, back to the last fence, so a flat list needs only one join, at its end.

> `zodozel zogozel zal gamahum vowurol.`
>
> [z-dog | z-cat | z-and | g-challenge] | v-walk
>
> "A challenging dog and a challenging cat walk."

A `/ɡ/` word right after the join describes every item before the join: both the dog and the cat are challenging.

Objects and extra nouns list the same way: two `/d/` objects close with `dal`, and two `/b/` recipients close with `bal`.

> `zazozon dodozel dogozel dal vayebel.`
>
> z-Azozon | [d-dog | d-cat | d-and] | v-see
>
> "Azozon sees a dog and a cat."

Here `dal` applies to the dog and the cat, and it doesn't reach `zazozon`, because that word has another role.

That is the **grouping rule**, the same for every join: a join takes every item back to the last fence. That fence is the start of the list, which is the start of the clause or a noun or verb of another role, or an earlier join of the same role. A fence that an earlier join has already closed counts as one item. So a group always sits on the left.

> `zazozon vezuyol balazun bahelan bal.`
>
> z-Azozon | v-tell | [b-Alazun | b-Ahelan | b-and]
>
> "Azozon tells Alazun and Ahelan."

Two verbs in one clause need the join even with other words between them. The same goes for nouns, because each role, whether the `/z/` subject, the `/d/` object or the `/b/` recipient, is filled once in a clause. So a second noun in a role that is already filled, with a noun or verb of another role between the two, is not a sentence.

An `/h/` adverb or a `/th/` stance word between two nouns doesn't end their list. Such a word is about the act or the whole claim, as it would be anywhere in the clause, so the join still takes the nouns on both sides of it:

> `zazozon hadurom zalazun zal vowurol.`
>
> [z-Azozon | h-haste | z-Alazun | z-and] | v-walk
>
> "Azozon and Alazun walk hastily."

Whole clauses are the one exception to the join coming last: their join, which starts with `x`{data-form=form.roleLetter.joiner}, goes between them. A new subject with its own verb starts a new clause, after a period or an `x`{data-form=form.roleLetter.joiner} join.

The role letters come in two kinds. The **role-filling** letters `z`{data-form=form.roleLetter.subject}, `d`{data-form=form.roleLetter.object}, `b`{data-form=form.roleLetter.extraNoun} and `v`{data-form=form.roleLetter.verb} fill a role once per clause, so their join is required. The once-per-clause limit also tells you, as you listen, where a list starts. A second noun in the same role, or a second verb in the clause, can only be the next item of a list, so you know one has started.

The **stacking** letters are `ɡ`, `h`{data-form=form.roleLetter.adverb} and `th`{data-form=form.roleLetter.stance}, for adjectives, adverbs and stance words. A row of them needs no join, because each one describes on its own ([adjectives](clause.md#adjectives-ɡ)), so with them only the join shows a list. The words of a row have to be side by side: any other word between two of them ends the row. A single word you deny is a list of one, and its join comes right after it.

The words that belong to one item go on one side of it, called its **head side**. For a noun that side is after it, so an adjective between two nouns stays on the earlier noun: `zodozel gerulol zogozel zal` is *a red dog and a cat*.

### Choice (`e`{data-form=parser.JOIN_SERIES.or-exactly-one}) {#choice-e}
<a id="empty-allowed-om"></a>
<!-- Agent summary: a menu to pick from = the options, then a join with vowel `e`{data-form=parser.JOIN_SERIES.or-exactly-one}. Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`zel`) = the listener picks exactly one of the listed items (`zedudal zogudal zel`); English *or* sometimes allows both, `zel` never does. Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`zem`) = the pick is optional: the listener may also pick none (`zedudal zogudal zem`; one item: `zogudal zem` = coffee, optional). Cue: `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice; same `e`{data-form=form.letter.frontVowel} as the root tail of one whole thing: the choice keeps one item. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #choice-e | rows 89419c4501e3 | prose ae3581a8ffb0 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/joins/lists.ts)
form e | set parser.JOIN_SERIES
row joinSeries.orExactlyOne | word | allowed
  slot: root orExactlyOne {parser.JOIN_SERIES}
  reads: structure | key joinSeries:orExactlyOne
  also cites: joins.md#choice-e, joins.md#choice-e, joins.md#choice-e, joins.md#choice-e, set-joins.md#and-or-and-denying-a-whole-list, set-joins.md#and-or-and-denying-a-whole-list
  accept: zazozon dedudal dogudal del vayebel.
  teach: zedudal zogudal zel ; zazozon vowurol veruvol vel. ; zedudal zogudal zem
-->

When you offer a menu, such as *tea or coffee*, write the options and close them with a join in vowel `e`{data-form=parser.JOIN_SERIES.or-exactly-one}. With closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`zel`), the listener picks exactly one of the listed items. English *or* sometimes allows both, and `zel` never does. (cue: think of `e`{data-form=parser.JOIN_SERIES.or-exactly-one} as *choice*)

> `zedudal zogudal zel`
>
> [z-tea | z-coffee | z-or-exactly-one]
>
> "tea or coffee" (pick one)

Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`zem`) makes the pick optional, so the listener may also pick none.

> `zedudal zogudal zem`
>
> [z-tea | z-coffee | z-or.open]
>
> "tea or coffee" (optional)

The menu can also hold a single item, which the listener may take or leave:

> `zogudal zem`
>
> [z-coffee | z-or.open]
>
> "coffee" (optional)

This `e`{data-form=parser.JOIN_SERIES.or-exactly-one} is the same `e`{data-form=form.letter.frontVowel} that ends a root, as its [tail](/root-tails#root-tails), when the thing is one whole thing. As a memory aid: a choice keeps one item.

### How many items {#standalone-phrase}
<a id="single-item-phrase"></a>
<!-- Agent summary: a join can close a list of one item, or of none, and still comes last; the number of items before it = its arity. 2+ = ordinary *and* / *or*. The rule: one item = the join sets it against the unlisted rest by its vowel's job; no items = the vowel's job on an empty list (`zazozon zal` = just Azozon, `zal` = nothing). Single-item: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = that item is the whole list, *just X*, also *just* as *merely* (`zazozon zal`; `zazozon dogozel dal vayebel.` = sees just a cat); open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves room for others, *X, for one* (`zazozon zam`). Standalone (0): the join fills its role with no items: `dal` = *nothing*, `bal` = *nobody* (`zazozon dal vayebel.`, `zazozon vezuyol bal.`); open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} adds *as far as I know* (`zazozon dam vayebel.`). Right after a word that takes a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} partner, a standalone join is that whole partner and takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} too (`zazozon vowurol hewem blal.` = walks like nobody); with plain `b`{data-form=form.roleLetter.extraNoun} it would be the one who receives. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #standalone-phrase | rows bd005d3b1b62 | prose 0867510bbcaf | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/joins/lists.ts)
row sentence.objectCoordPart.standaloneJoin | placement | allowed
  template: [list] join:(d {parser.JOIN_SERIES})
  reads: structure | key wordFamily:joinMarker
  also cites: joins.md#standalone-phrase, joins.md#standalone-phrase
  accept: zazozon dal vayebel.
  teach: zazozon dal vayebel. ; zazozon dam vayebel.
row sentence.extraNounCoordPart.standaloneJoin | placement | allowed
  template: [list] join:(b {parser.JOIN_SERIES})
  reads: structure | key wordFamily:joinMarker
  also cites: fill-ask-jobs.md#where, fill-ask-jobs.md#where
  accept: zazozon vezuyol bal.
  teach: zazozon vezuyol bal. ; yel el blar zahelan vowurol.
row sentence.vpCoordPart.standaloneJoin | placement | allowed
  template: [list] join:(v {parser.JOIN_SERIES})
  reads: structure | key wordFamily:joinMarker
  accept: zazozon val.
  teach: zazozon val.
-->

A join can close a list of one item, or of none, and it still comes last, so a join after one item can say *just X*, and a join on its own can say *nothing* or *nobody*. The number of items before it is called its **arity**. With two or more items, the join reads as an ordinary *and* or *or*. For one item or none, one rule gives the reading from the join's vowel:

- **One item:** the vowel sets that item against the items you don't list. `zazozon zal` adds Azozon and nobody else: *just Azozon*.
- **With none:** the vowel applies to an empty list. `zal` alone adds nothing: *nothing*.

With one item, watch the ending. Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} says that item is the whole list, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves room for others:

> `zazozon zal`
>
> [z-Azozon | z-and]
>
> "just Azozon"

> `zazozon zam`
>
> [z-Azozon | z-and.open]
>
> "Azozon, for one"

Use the closed form for English *just* in the sense *merely*, too: the one item is all there is.

> `zazozon dogozel dal vayebel.`
>
> z-Azozon | [d-cat | d-and] | v-see
>
> "Azozon sees just a cat, nothing more."

A standalone join fills its role with no items. As the object, `dal` is *nothing*, and as an extra noun, `bal` is *nobody*:

> `zazozon dal vayebel.`
>
> z-Azozon | d-none | v-see
>
> "Azozon sees nothing."

> `zazozon vezuyol bal.`
>
> z-Azozon | v-tell | b-none
>
> "Azozon tells nobody."

> `zazozon val.`
>
> z-Azozon | v-none
>
> "Azozon does nothing."

Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} adds *as far as I know*:

> `zazozon dam vayebel.`
>
> z-Azozon | d-none.open | v-see
>
> "Azozon sees nothing, as far as I know."

Some relation words, such as `hewem` *like*, need a second noun right after them, marked `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} ([extra nouns](clause.md#extra-nouns)). A standalone join in that place is the whole second noun, so it takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} too. Written with plain `b`{data-form=form.roleLetter.extraNoun}, it would be the one who receives.

> `zazozon vowurol hewem blal.`
>
> z-Azozon | v-walk | [h-like | bl-none]
>
> "Azozon walks like nobody."

### Negation (`u`{data-form=parser.JOIN_SERIES.not}) {#negation-u}
<!-- Agent summary: deny the listed items = close the list with vowel `u`{data-form=parser.JOIN_SERIES.not}. One item + `zul` = *not X* (`zazozon zul`, `gamahum gul`), two = *neither A nor B* (`zedudal zogudal zul`), more = *none of these*; the join alone (`zul` / `zum`) = *no*. The denial is a join, so it reaches only the items in its list and the rest of the sentence stands: `zazozon zul vowurol.` denies who walks; `zazozon vowurol vul.` denies the walking. Two `u`{data-form=parser.JOIN_SERIES.not} lists in one clause deny every pairing (`zazozon zalazun zul dodozel dogozel dul vayebel.`). Cue: `u`{data-form=parser.JOIN_SERIES.not} ≈ undo; same `u`{data-form=form.letter.closeVowel} as the root tail of a thing that takes away or works against something. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #negation-u | rows 75177dd837bd | prose 010879dfd8ca | confirmed by agent 2026-12-22, prose unchanged
rows: 4 (src/grammar/joins/lists.ts)
form u / a / ae / ao / e / o / oe / ua / ue / uo | set parser.JOIN_SERIES
row joinSeries.not | word | allowed
  slot: root not {parser.JOIN_SERIES}
  reads: frame:polarity | family polarity | reach list | key joinSeries:not
  solve: fn Translator.body | holds(neg(T[k])) :- on(Id).
  solve: fn Translator.body | clash(notall(Id)) :- fits(i(Id, k), Pk), holds(Pk), …k, on(Id).
  solve: takes joinSeries:not:standalone | no rule of its own
  solve: fn hinge | holds(neg(if(c(Id), o(Id)))) :- on(Id).
  solve: fn Translator.body | holds(neg(T[a][b])) :- on(Id).
  also cites: joins.md#negation-u, joins.md#negation-u, joins.md#negation-u, joins.md#negation-u, joins.md#negation-u, rank-joins.md#invert-u-stacks, set-joins.md#and-or-and-denying-a-whole-list, label-reach.md#how-firmly-a-kind-holds, label-reach.md#identity-endings, universals-domains.md#universals-domains-generics, universals-domains.md#not-every, label-reach.md#how-firmly-a-kind-holds, label-reach.md#identity-endings, rank-joins.md#invert-u-stacks, set-joins.md#and-or-and-denying-a-whole-list, universals-domains.md#universals-domains-generics, universals-domains.md#not-every
  accept: zazozon gamahum gul.
  teach: zazozon zul vowurol. ; zazozon vowurol vul. ; zazozon zalazun zul dodozel dogozel dul vayebel. ; zul vowurol. ; zedudal zogudal zul ; vowurol veruvol val vul. ; zazozon godozel gul. ; zalazun gorel blazozon gul. ; zodozel zul ; zual gogozel zul vezuvel.
row sentence.gCoordPart.gJoinClose | placement | allowed
  template: [list] join:(g {parser.JOIN_SERIES})
  at: listLast
  reads: structure | key wordFamily:joinMarker
  also cites: joins.md#unspecified-member-r-phrase, joins.md#unspecified-member-r-phrase
  accept: zazozon gamahum gezamel gal.
  teach: gamahum gul ; zodozel gonumul gelazem gal vowurol.
row sentence.gJoinClose.JoinG | word | allowed
  slot: g {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  accept: zazozon gamahum gul.
  teach: gamahum gul
row sentence.subjectCoordPart.standaloneJoin | placement | allowed
  template: [list] join:(z {parser.JOIN_SERIES})
  reads: structure | key wordFamily:joinMarker
  accept: zul vowurol.
  teach: zul vowurol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #negation-u | rows 06785edad3fb | prose 010879dfd8ca | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/verbs.ts)
family polarity | seat body | order text | forms joinSeries:not/list, joinSeries:not:standalone/clause, joinSeries:anythingBut/list
  in a short reply: carried
  boundary: outerFrames
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*[Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

To deny the items in a list, close it with vowel `u`{data-form=parser.JOIN_SERIES.not}. One item before `zul` is *not X*, two are *neither A nor B*, and more are *none of these*; the join alone (`zul` / `zum`) is *no*. (cue: think of `u`{data-form=parser.JOIN_SERIES.not} as *undo*)

> `gamahum gul`
>
> [g-challenge | g-not]
>
> "not challenging."

> `zazozon zul`
>
> [z-Azozon | z-not]
>
> "not Azozon"

> `zedudal zogudal zul`
>
> [z-tea | z-coffee | z-not]
>
> "neither tea nor coffee"

Because the denial is a join, it reaches only the items in its list, and the rest of the sentence stands. That's why its place matters. After the subject it denies who walks, and after the verb it denies the walking:

> `zazozon zul vowurol.`
>
> [z-Azozon | z-not] | v-walk
>
> "Azozon isn't one who walks."

> `zazozon vowurol vul.`
>
> z-Azozon | [v-walk | v-not]
>
> "Azozon doesn't walk."

This `u`{data-form=parser.JOIN_SERIES.not} is the same `u`{data-form=form.letter.closeVowel} that ends a root, as its [tail](/root-tails#root-tails), when the thing takes away or works against something.

With two `u`{data-form=parser.JOIN_SERIES.not} lists in one clause, you deny every pairing: no item from one list goes with any item from the other.

> `zazozon zalazun zul dodozel dogozel dul vayebel.`
>
> [z-Azozon | z-Alazun | z-not] | [d-dog | d-cat | d-not] | v-see
>
> "Neither Azozon nor Alazun sees a dog or a cat."

### Everything (`ua`{data-form=parser.JOIN_SERIES.everything-but})
<!-- Agent summary: *everything* / *everyone* = a standalone join with two vowels in one word, `u`{data-form=parser.JOIN_SERIES.not} then `a`{data-form=parser.JOIN_SERIES.and} (`zual`). One item before it, in the same role = *everything but* that item (`zazozon zual`). A kind after it, on `/ɡ/` = every member of that kind (`zual godozel` = every dog). Order: such a phrase, and a phrase that brings in a new member (*a cat*), reaches from where it stands to the end of its sentence, by the same rule as a stance word: with two of them, or one and a stance word, the earlier covers the later, and fronting chooses which. `zual godozel dogozel vayebel.` = each dog may see a different cat; `dogozel zual godozel vayebel.` = one cat that every dog sees. Who did what never changes; with one such phrase the order changes nothing. The reach runs on into the sentence a stand-in in it points to (`zual gogozel vezuvel thahum blarl. zogozer guzemel.` = each cat, because that cat is sleepy). Table: a phrase takes part when it brings in a new member (first-mention noun after `/z/`, `/d/` or `/b/`, with or without a number, compounds too; an and-list of such nouns, as one phrase where the list stands; a join in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; a new noun after a word such as *in* or *for*); not a question blank, the unit in an amount, or the words inside a title. First-mention noun in a statement = the claim holds of one such thing (`zalazun dogozel vayebel.`); a new-one pointer in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} brings in a new member the same way (`zazozon dodozel vayebel. zahelan dwudel vayebel.`); in a command = act on one such thing, whichever the listener picks (`yol vohel dohel.`). Command + `zual` and a kind = each one of that kind there when the command is given; one that arrives later isn't covered (`yol vehohel zual gohoyol.`). Cue: `u`{data-form=parser.JOIN_SERIES.not} ≈ undo, then `a`{data-form=parser.JOIN_SERIES.and} ≈ add. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #everything-ua | rows 4732dec1a1e7 | prose 7a3d8a2222bb | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/joins/clauses.ts)
form ua | set parser.JOIN_SERIES
row slot.newMember | predicate | allowed
  reads: frame:binder | family binder | reach clause | key slot:newMember
  predicate: newMemberHead (kept as code)
  solve: fn Translator.firstMention
  also cites: joins.md#everything-ua, joins.md#new-member-in-a-statement, joins.md#new-member-in-a-command, word-reach.md#reach-sizes, joins.md#unspecified-member-r-phrase, joins.md#everything-ua, joins.md#everything-ua, joins.md#everything-ua, joins.md#everything-ua, clause.md#which-covers-which, feelings.md#speaker-attitude, word-reach.md#reach-sizes, word-reach.md#earlier-covers-later, clause.md#which-covers-which, feelings.md#speaker-attitude, word-reach.md#earlier-covers-later
  accept: zalazun dogozel vayebel.
  teach: zalazun dogozel vayebel. ; yol vohel dohel. ; zual godozel dogozel vayebel. ; dogozel zual godozel vayebel. ; zazozon dar vayebel. ; zazozon dur vayebel. ; zodozel thevemem vowurol. ; dadal thevemem vumewel. ; thevemem dadal vumewel.
row joinSeries.everythingBut | word | allowed
  slot: root everythingBut {parser.JOIN_SERIES}
  reads: frame:binder | family binder | reach clause | key joinSeries:everythingBut
  prefer: implied when absent: carried | realizer listGloss
  solve: fn Translator.body | holds(T[X]) :- holds(isa(X, K)), on(Id).
  solve: fn Translator.body | holds(T[X]) :- holds(isa(X, K)), on(Id).
  solve: fn Translator.body | { holds(T[X]) } :- holds(isa(X, K)), not holds(neg(T[X])), on(Id). holds(T[X]) :- holds(isa(X, K)), not holds(neg(T[X])), switch(defaults), on(Id).
  also cites: joins.md#everything-ua, joins.md#everything-ua, joins.md#everything-ua, universals-domains.md#universals-domains-generics, universals-domains.md#not-every, universals-domains.md#not-every, list-structure.md#a-word-for-the-whole-list, list-structure.md#a-word-for-the-whole-list, join-relations.md#join-relations, usually-vs-must.md#general-claims, usually-vs-must.md#general-claims, usually-vs-must.md#general-claims, usually-vs-must.md#general-claims, usually-vs-must.md#general-claims, universals-domains.md#universals-domains-generics, universals-domains.md#not-every, usually-vs-must.md#general-claims, usually-vs-must.md#general-claims
  accept: zual
  teach: zual ; zazozon zual ; zual godozel dogozel vayebel. ; zuam gogozel guzemel. ; zazozon vowurol hewem blual godozel. ; zazozon han blalazun blual vowurol
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #everything-ua | rows 63129c026315 | prose 7a3d8a2222bb | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/universals.ts)
family binder | seat body | order text | forms joinSeries:everythingBut/clause, joinSeries:not:kind/clause, slot:newMember/clause, joinSeries:rankLess/clause
  in a short reply: carried
  boundary: binder
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [from its place to the period](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Part of the claim](clause.md#which-covers-which) · Doubling: [with another of its kind, the earlier covers the later](clause.md#which-covers-which)*
<!-- /trait-badge -->

To say *everything* or *everyone*, write a join on its own with two vowels, `u`{data-form=parser.JOIN_SERIES.not} then `a`{data-form=parser.JOIN_SERIES.and}: `zual`. Both vowels sit in one word, so say them in order and then the ending. (cue: think of `u`{data-form=parser.JOIN_SERIES.not} as *undo*, then `a`{data-form=parser.JOIN_SERIES.and} as *add*)

> `zual`
>
> z-everything-but
>
> "everything" / "everyone"

A word next to `zual` changes what it covers, and which side the word is on matters. An item before it, in the same role, is the one thing left out: *everything but* that item. A kind after it, on `/ɡ/`, gives you *every* member of that kind:

> `zazozon zual`
>
> [z-Azozon | z-everything-but]
>
> "everyone but Azozon"

> `zual godozel`
>
> [z-everything | g-dog]
>
> "every dog"

A phrase like *every dog*, and a phrase that brings in a new member (*a cat*, someone or something you haven't mentioned yet), reaches from where it stands to the end of its sentence, so whatever comes later is inside it. That's the order rule a stance word follows too ([which word covers which](clause.md#which-covers-which)): when a clause has two such phrases, or one and a stance word, the earlier covers the later, and moving a phrase to the front chooses which. Watch the cat in this pair. When it comes after *every dog*, each dog can have its own cat, and when it comes first, it's one cat for all the dogs:

> `zual godozel dogozel vayebel.`
>
> [z-everything | g-dog] | d-cat | v-see
>
> "Every dog sees a cat." (each dog may see a different cat)

> `dogozel zual godozel vayebel.`
>
> d-cat | [z-everything | g-dog] | v-see
>
> "There is a cat that every dog sees." (one cat)

Who did what never changes: in both, the dogs see and the cat is seen. With only one such phrase in the sentence, the order changes nothing.

The reach also continues into the sentence that a [stand-in](/dependents#dependent-clauses) points to. A stand-in holds the place of a whole sentence that comes right after it. Here `blarl` points to the next sentence, so `zogozer` there is each cat in turn:

> `zual gogozel vezuvel thahum blarl. zogozer guzemel.`
>
> [z-everything | g-cat] | v-sleep | [th-because | bl-that-clause] . z-←cat | g-sleepy
>
> "Every cat sleeps because it is sleepy." (each cat, because that cat is sleepy)

Which phrases take part in this order? The ones that bring in a new member. The last three rows of the table bring nobody in, so they stay out of it:

| Phrase | Example | Takes part in the order? |
|--------|---------|--------------------------|
| A noun (ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) that you mention for the first time, after `/z/`, `/d/` or `/b/`, with or without a number after it; a compound noun counts too | *a cat*, *three cats* | Yes |
| An and-list of such nouns, counted as one phrase at the place where the list stands | *a cat and a dog* | Yes |
| A join with ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, taught below | *someone*, *something* | Yes |
| A new noun after a word such as *in* or *for* | *in a house*, *for a friend* | Yes |
| A blank in a question | *what?* | No: it asks and brings no one in |
| The unit in an amount | the *cups* in *two cups of tea* | No: it measures and names no members |
| The words inside a title | | No |

<a id="new-member-in-a-statement"></a>
In a statement, a noun you mention for the first time, such as *a cat*, says the claim holds of one such thing.

> `zalazun dogozel vayebel.`
>
> z-Alazun | d-cat | v-see
>
> "Alazun sees a cat." (there is a cat, and Alazun sees it)

A [new-one pointer](/pronouns#a-new-one), the pointer in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} that means a new one of the same kind, brings in a new member the same way, because it stands for the noun it copies, written out. Here `dwudel` says the same as writing `dodozel` *a dog* again: there is another dog, and Ahelan sees it.

> `zazozon dodozel vayebel. zahelan dwudel vayebel.`
>
> z-Azozon | d-dog | v-see . z-Ahelan | d-←episode-patient.same.new | v-see
>
> "Azozon sees a dog. Ahelan sees one too."

<a id="new-member-in-a-command"></a>
In a command, a noun you mention for the first time, such as *a door*, asks the listener to act on one such thing, whichever one they pick.

> `yol vohel dohel.`
>
> y-command | v-open | d-door
>
> "Open a door." (any door)

In a command, `zual` with a kind after it covers each one of that kind there is when you give the command. One that arrives later isn't covered, so the listener doesn't have to watch for new ones. Here each child who is there when you speak sits:

> `yol vehohel zual gohoyol.`
>
> y-command | v-sit | [z-everything | g-child]
>
> "Every child, sit." (each child here now)

### Rank (`o`{data-form=parser.JOIN_SERIES.rank/more}) {#rank-o}
<a id="set-joins-and-rank-joins"></a>
<!-- Agent summary: rank (a priority, a favorite, *A before B*) = the items in rank order, then a join with vowel `o`{data-form=parser.JOIN_SERIES.rank/more}; the earlier item outranks the later (`zedudal zogudal zol` = tea before coffee; `zogudal zedudal zol` = coffee before tea). `a`{data-form=parser.JOIN_SERIES.and} / `e`{data-form=parser.JOIN_SERIES.or-exactly-one} / `u`{data-form=parser.JOIN_SERIES.not} joins are set joins: the items share a role as a group and their order ranks nothing. *Before* = matters more, not a numbered place in a count. One item: closed `zol` = *only X matters* (`zazozon zol`); open `zom` = *X first* / *mainly X* (`zazozon zom`). Cue: `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank; same `o`{data-form=form.letter.backVowel} as the root tail of a thing that follows an order or a path. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #rank-o | rows abf384aff339 | prose 4d73593d1894 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/joins/clauses.ts)
form o | set parser.JOIN_SERIES
row joinSeries.rankMore | word | allowed
  slot: root rankMore {parser.JOIN_SERIES}
  reads: structure | key joinSeries:rankMore
  solve: fn Translator.ranked | heads more(S, A, B) over pair
  also cites: joins.md#rank-o, joins.md#rank-o, comparatives.md#comparatives, comparatives.md#superlatives-zol-one-name, comparatives.md#comparatives, comparatives.md#superlatives-zol-one-name
  accept: zedudal zogudal zol
  teach: zedudal zogudal zol ; zogudal zedudal zol ; zazozon zol
-->

When you rank items (a priority, a favorite, *A before B*), write them in that order, then a join with vowel `o`{data-form=parser.JOIN_SERIES.rank/more}: the earlier item outranks the later one. The *and*, *or* and *not* joins above are set joins: their items share a role as a group, and writing one before the other doesn't rank them. (cue: think of `o`{data-form=parser.JOIN_SERIES.rank/more} as *rank*)

With `zol`, swap two items and you've ranked them the other way:

> `zedudal zogudal zol`
>
> [z-tea | z-coffee | z-rank/more]
>
> "tea before coffee"

> `zogudal zedudal zol`
>
> [z-coffee | z-tea | z-rank/more]
>
> "coffee before tea"

*Before* here means the item matters more, not that it has a numbered place in a count.

With one item, closed `zol` means *only X matters*, and open `zom` means *X first* or *mainly X*:

> `zazozon zol`
>
> [z-Azozon | z-rank/more]
>
> "only Azozon matters"

> `zazozon zom`
>
> [z-Azozon | z-rank/more.open]
>
> "mainly Azozon"

This `o`{data-form=parser.JOIN_SERIES.rank/more} is the same `o`{data-form=form.letter.backVowel} that ends a root, as its [tail](/root-tails#root-tails), when the thing follows an order or a path.

### Unspecified member (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) {#unspecified-member-r-phrase}
<!-- Agent summary: *something* / *someone* / *one of these* without saying which = ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a join: the join stands for one member of its list that you are not naming (`zar`; `zeyel zar` = some person; `zedudal zogudal zar` = one of tea and coffee; as the verb, `zazozon var.` = does something). The vowel keeps its meaning: `zar` *something*, `zer` *anything* (any one option of a menu), `zor` *whatever ranks highest*, `zur` *something else* (`zazozon dar vayebel.` vs `zazozon dur vayebel.`). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes only on a one-vowel join (`a`{data-form=parser.JOIN_SERIES.and} / `o`{data-form=parser.JOIN_SERIES.rank/more} / `e`{data-form=parser.JOIN_SERIES.or-exactly-one} / `u`{data-form=parser.JOIN_SERIES.not}), not on a two-vowel join such as `ua`{data-form=parser.JOIN_SERIES.everything-but}. More than one (*some of them*, *some people*) = `-x`{data-form=form.pluralMark.plural} after the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zarx`); on a `/z/` `/d/` `/b/` join, `-x`{data-form=form.pluralMark.plural} goes after `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only. Near misses: on a content word, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes the last match (`zeyer` = that person, already mentioned); standalone `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} (`darl`, `barl`) is a stand-in for the next sentence, not a join and not *something*. Table of join vowels. *Endings on a join* box (#join-endings), the ending traits on a join: pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = the claim exact and the list complete; open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = exactness or completeness dropped, *(and possibly more)*, the one to say when unsure (`zom` mainly X; standalone `zam` nothing, as far as I know); displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = one unnamed member, one-vowel joins only, `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} a group; designated `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = the join as one fixed unit; exception: plain `zem` *optional*. Readings with one item or none: a generated table of the Beginner cells (standalone rows: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} adds *as far as I know* to the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} reading). The same vowels and endings work under `/d/`, `/b/`, `/v/`, `/ɡ/` and `/x/`; match the join's first letter to the items. Closed `gal` after an adjective row (`zodozel gonumul gelazem gal vowurol.` = the angry and big dog walks) = the same claim as the bare row, the qualities taken as one list; `gam` adds *(and possibly more)*; the join adds only the fence that marks where the list ends. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #unspecified-member-r-phrase | rows aa93777f614a | prose 431d87aaa7ee | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/joins/clauses.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row join.plural | word | allowed
  slot: z|d|b {parser.JOIN_SERIES} -r
  prefer: realizer unspecifiedMemberOf
  also cites: joins.md#unspecified-member-r-phrase, joins.md#unspecified-member-r-phrase
  accept: zarx vowurol.
  teach: zarx vowurol. ; zazozon zalazun zahelan zarx vowurol.
row joinPlural | word | open | rejects joinPlural
  slot: z|d|b {parser.JOIN_SERIES} !-r plural ; g|h|w|th|x|y {parser.JOIN_SERIES} plural
  note: On an empty set **-x** contradicts the **-l** (*several nobodies*), and on a universal it repeats it; a named package with associates has no job yet.
  also cites: stand-in-vowels.md#stand-in, joins.md#unspecified-member-r-phrase, stand-in-vowels.md#stand-in
  accept: zarx vowurol.
  teach: zarx vowurol.
  reject: zalx vowurol.
row retiredSomeone | word | closed | rejects retiredSomeone
  slot: -n
  predicate: retiredSomeone (kept as code)
  decision: D-69
  advice: For *someone*, use `zeyel zar`, or the tag `zwal` when you will return to them.
  accept: zeyel zar
  reject: zumen vowurol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #unspecified-member-r-phrase | rows cdfdc1952e92 | prose 431d87aaa7ee | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/verbs.ts)
form ao / ua / uo / ae / oe / ue | set parser.JOIN_SERIES
row stackedJoinResume | word | open | rejects stackedJoinResume
  slot: z|d|b|v|x|g|h|w root inOrder {parser.JOIN_SERIES} -r ; z|d|b|v|x|g|h|w root everythingBut {parser.JOIN_SERIES} -r ; z|d|b|v|x|g|h|w root rankLess {parser.JOIN_SERIES} -r ; z|d|b|v|x|g|h|w root andOr {parser.JOIN_SERIES} -r ; z|d|b|v|x|g|h|w root equalRank {parser.JOIN_SERIES} -r ; z|d|b|v|x|g|h|w root anythingBut {parser.JOIN_SERIES} -r
  note: No statement wants a stacked blank, and no question has asked for one on these joins; on `/th/` the stacked `-r` words are fill-asks only.
  advice: For a blank, use a one-vowel `-r` join (`var`, `zur`); a two-vowel `-r` stance join is a question word (`yel thaer zazozon vowurol.`).
  also cites: verb-and-stance-joins.md#vp-clause-forms, verb-and-stance-joins.md#vp-clause-forms, verb-and-stance-joins.md#standalone-stance-joins, verb-and-stance-joins.md#standalone-stance-joins, more-occasions.md#unspecified-member-r, joins.md#unspecified-member-r-phrase, joins.md#unspecified-member-r-phrase, rank-joins.md#rank-single-standalone, verb-and-stance-joins.md#vp-clause-forms, verb-and-stance-joins.md#stance-joins, verb-and-stance-joins.md#stance-joins, join-limits.md#allowed-joins-by-pos, join-limits.md#constraints, rank-joins.md#rank-single-standalone, verb-and-stance-joins.md#stance-joins, join-limits.md#allowed-joins-by-pos, join-limits.md#constraints
  accept: yel thaer zazozon vowurol.
  reject: zazozon vowurol thaer.
-->

When English says *something* or *someone*, or *one of these* without saying which, put the ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the join. The join then stands for one member of its list that you aren't naming. The vowel keeps its meaning, so each row of the table is a different *something*. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes only on a join with one vowel (`a`{data-form=parser.JOIN_SERIES.and} / `o`{data-form=parser.JOIN_SERIES.rank/more} / `e`{data-form=parser.JOIN_SERIES.or-exactly-one} / `u`{data-form=parser.JOIN_SERIES.not}), so a two-vowel join such as `ua`{data-form=parser.JOIN_SERIES.everything-but} can't take it.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `zar` / `var` / `xar` | unspecified member of an add-set | *something* / *do something* / *something happened* | `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| `zer` / `ver` / `xer` | unspecified member of a menu | *anything* / *do anything* | `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice |
| `zor` / `vor` / `xor` | unspecified member of a ranking | *whatever ranks highest* | `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank |
| `zur` / `vur` / `xur` | unspecified leftover | *something else* / *someone else* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo |

> `zar`
>
> z-something
>
> "something" / "someone"

> `zeyel zar`
>
> [z-person | z-something]
>
> "some person" (unknown who)

> `zedudal zogudal zar`
>
> [z-tea | z-coffee | z-something]
>
> "one of tea and coffee"

As the verb, `var` is an act you aren't naming.

> `zazozon var.`
>
> z-Azozon | v-something
>
> "Azozon does something."

Change the vowel and you change which member you mean. With `a`{data-form=parser.JOIN_SERIES.and} it's some member of the list, and with `u`{data-form=parser.JOIN_SERIES.not} it's a leftover, *something else* or *someone else*:

> `zazozon dar vayebel.`
>
> z-Azozon | d-something | v-see
>
> "Azozon sees something."

> `zazozon dur vayebel.`
>
> z-Azozon | d-something-else | v-see
>
> "Azozon sees something else."

The other two vowels work the same way on a menu and on a ranking: `zer` is *anything*, any one of the options, and `zor` is *whatever ranks highest*.

When English says *some of them* or *some people*, more than one, add [`-x`{data-form=form.pluralMark.plural}](plurality.md#associative), the ending that turns one into a group, after the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. The join then stands for a group of members you aren't naming.

> `zarx vowurol.`
>
> z-something-x | v-walk
>
> "Some of them walk."

> `zazozon zalazun zahelan zarx vowurol.`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-something-x] | v-walk
>
> "Some of Azozon, Alazun, and Ahelan walk."

On a `/z/`, `/d/` or `/b/` join, `-x`{data-form=form.pluralMark.plural} goes after `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only.

**Compare with:** on a content word, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} [resumes](pronouns.md) the last match, so `zeyer` is *that person*, the one already mentioned. On a join, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a member you aren't naming: `zeyel zar` is *some person*, and you don't say who. Standalone `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} (`darl`, `barl`) is a stand-in for the next sentence, not a join and not *something*.

The table below collects the join vowels taught on this page, and the box after it collects the join endings.

<a id="join-type-vowel-series"></a>

<!-- table-source: parser.JOIN_SERIES column=Ageben -->
<!-- cheat-sheet: vowels -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `a`{data-form=parser.JOIN_SERIES.and} | add the items | *and* | `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| `o`{data-form=parser.JOIN_SERIES.rank/more} | rank among items | *A before B*; one item *only X matters* | `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank |
| `u`{data-form=parser.JOIN_SERIES.not} | deny the listed | *not* / *neither* / *none of* / standalone *no* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo |
| `ua`{data-form=parser.JOIN_SERIES.everything-but} | universal; one listed item is the leftover | standalone *everything*; one item *everything but* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo, then `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| `e`{data-form=parser.JOIN_SERIES.or-exactly-one} | exclusive choice | exclusive *or* | `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice |

<a id="join-endings"></a>

::: tip Endings on a join
A join's ending is one of the [ending traits](knowing.md#ending-traits), applied to what the join says about its list:
- **Pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}:** the claim is exact and the list is complete. `zazozon zalazun zal` is Azozon and Alazun, and nobody else.
- **Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}:** the same claim, with exactness or completeness dropped, so other items may exist: *(and possibly more)*. It's the ending to use [when you're not sure](knowing.md#when-unsure). `zazozon zom` *mainly Azozon* is *only Azozon matters* without the *only*, and standalone `zam` *nothing, as far as I know* is an empty list you don't claim is complete.
- **Displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}:** one member of the list that you aren't naming (`zar` *something*, `zur` *something else*). It goes on a join with one vowel, `a`{data-form=parser.JOIN_SERIES.and}, `o`{data-form=parser.JOIN_SERIES.rank/more}, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} or `u`{data-form=parser.JOIN_SERIES.not}. `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} makes it a group (`zarx` *some of them*).
- **Designated `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}:** the join taken as one fixed unit, the way a name is.

Plain `zem` is the exception to open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: it's *optional*, so the listener may pick none ([choice](#choice-e)).
:::

The same vowels and endings work under `/d/` `/b/` (`dal`, `dam`, …), `/v/` (`val`, `vam`, …), `/ɡ/` (`gal`, `gul`, …), and `/x/` (`xal`, `xam`, …). Match the join's first letter to the items.

A row of adjectives needs no join, but it can still close with one. Closed `gal` after the row makes the same claim as the bare row, with the qualities taken as one list:

> `zodozel gonumul gelazem gal vowurol.`
>
> [z-dog | [g-angry | g-big | g-and]] | v-walk
>
> "The angry and big dog walks."

Without `gal`, `zodozel gonumul gelazem vowurol.` says the same, and `gam` in place of `gal` adds *(and possibly more)*. What `gal` adds is the fence. It marks where that list ends, so one list can sit inside another, and it's clear which items a later word about the whole list applies to.

With two or more items, each join reads as taught above. This table collects the readings for a join with only one item before it, or none. In the standalone rows, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} adds *as far as I know* to the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} reading. In the single-item rows for `a`{data-form=parser.JOIN_SERIES.and}, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} and `o`{data-form=parser.JOIN_SERIES.rank/more}, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} makes that one item the whole list (*just X*, *the only option is X*, *only X matters*), and each `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} form is the open version of the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} form.

<!-- cheat-sheet: joins-hooks -->
<!-- generated: join-arity stage=B -->
| Ageben | Items | English |
|--------|-------|---------|
| `zal` | one | *just X* / *only X* |
| `zam` | one | *X, for one* / *X (and possibly more)* |
| `zel` | one | *the only option is X* |
| `zem` | one | *X (optional)* |
| `zual` | one | *everything but X* |
| `zul` | one | *not X* |
| `zum` | one | *not X (and possibly more)* |
| `zal` | none | *nothing* / *nobody* |
| `zam` | none | *nothing, as far as I know* |
| `zel` | none | *no options* / *we're stuck* |
| `zem` | none | *no pick, as far as I know* |
| `zual` | none | *everything* / *everyone* |
| `zuam` | none | *everything, as far as I know* |
| `zul` | none | *no* |
| `zum` | none | *no, as far as I know* |
| `zol` | one | *only X matters* / *X, period* |
| `zom` | one | *X first* / *mainly X* |
| `zol` | none | *no favorite* / *nobody's first* |
| `zom` | none | *no favorite, as far as I know* |
<!-- /generated -->

### Clause joins (`/x/`) {#clause-joins}
<a id="clause-join-position"></a>
<!-- Agent summary: joining whole clauses = a join that starts with `x`{data-form=form.roleLetter.joiner}, placed between the clauses: first clause, join, second clause (`zazozon vowurol xam zalazun veruvol.`); every other join closes its list on the right. Groups by the right-close grouping rule: repeating the same join word keeps the list flat (`xel` twice = exactly one of the three); a different join word closes everything before it as one group: `zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.` = (Azozon walks or Alazun runs) and Ahelan sleeps; so a group always sits on the left. To put a group last, end the sentence and start the next one with the join, which then takes the whole next sentence (`zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.`). An `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join (`xel`) can't start a sentence (a finished, asserted sentence can't become one of the options), so with an `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join the group moves to the front, which set joins `a`{data-form=parser.JOIN_SERIES.and} / `e`{data-form=parser.JOIN_SERIES.or-exactly-one} / `u`{data-form=parser.JOIN_SERIES.not} allow since they ignore order (`zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.`). After a stand-in (`derl`, `blarl`), every clause joined in the same sentence belongs to the dependent clause; a clause meant for the main sentence starts a new sentence, or, with an `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join, goes first. Each joined clause is a claim of its own: the act word at the start of the turn is about every clause in it; a stance word is about its own clause alone (`thevemem zazozon vowurol xam zalazun veruvol.` doubts only that Azozon walks). Command = asks for each clause in it, and the join says how: `xam` = the steps in the order said (`yol vehohel xam vowurol.` = sit, then walk); `xel` = one step, the first that can be done, so the most wanted goes first (`yol vehohel xel vowurol.`). A clause join never sits on one clause alone inside a sentence: to deny or single out, put the join on the part you mean (`vowurol vul`, `zazozon zal`). A join word with no clause before it stands for a clause of its own: `xal.` = nothing happened, `xar` = something happened, `xur` = something else happened, `xual` = everything happened; it can also be one item of a clause list (table). A join word on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`xar`, `xur`) and `xual` only stand for a clause and never join two: between two clauses, or first in a sentence with a clause right after, = not a sentence. Near miss: a sentence linker (*therefore*, *however*) also starts the next sentence but is a content word with its own meaning. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #clause-joins | rows d6dbf5ad40bc | prose 69002c869f11 | confirmed by agent 2026-12-22, prose unchanged
rows: 5 (src/grammar/joins/clauses.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row sentence.clause.midJoin | placement | allowed
  slot: x {parser.JOIN_SERIES}
  reads: structure | key unit:clauseCoord
  prefer: realizer clauseJoinGloss
  solve: fn clauseList | holds(then(E1, E2)) :- on(Id).
  solve: fn clauseList
  also cites: joins.md#clause-joins, joins.md#clause-joins, joins.md#clause-joins, joins.md#clause-joins, joins.md#clause-joins, joins.md#clause-joins, clause-sequence.md#clause-sequence, clause-sequence.md#clause-sequence, clause-sequence.md#clause-sequence, clause-sequence.md#clause-sequence, list-structure.md#fence-nesting, set-joins.md#named-phrase-n, verb-and-stance-joins.md#vp-clause-forms, list-verbs.md#list-verbs, try.md#fallback, clause-sequence.md#clause-sequence, list-structure.md#fence-nesting, set-joins.md#named-phrase-n, verb-and-stance-joins.md#vp-clause-forms, verb-and-stance-joins.md#vp-clause-forms, try.md#fallback
  accept: zazozon vowurol xam zalazun veruvol.
  teach: zazozon vowurol xam zalazun veruvol. ; zazozon vowurol xel zalazun veruvol xel zahelan vezuvel. ; zazozon vowurol xel zalazun veruvol xal zahelan vezuvel. ; zazozon vehohel xan zazozor vowurol. ; zazozon vowurol xan zalazun veruvol. ; zazozon howar vowurol xen zazozor vozuyel.
row sentence.clauseItem.standIn | placement | allowed
  slot: x {parser.JOIN_SERIES}
  prefer: realizer clauseOfItsOwn
  also cites: joins.md#clause-joins, joins.md#clause-joins
  accept: xal.
  teach: xal. ; xar. ; xur. ; xual. ; zazozon vowurol xam xar. ; zazozon vowurol xel xal. ; zazozon vowurol xol xur.
row sentence.bodyClause.crossJoin | placement | allowed
  slot: x {parser.JOIN_SERIES}
  at: sentenceStart
  also cites: joins.md#clause-joins, joins.md#clause-joins
  accept: zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.
  teach: zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.
row clauseSingleItem | partner | closed | rejects clauseSingleItem
  slot: x {parser.JOIN_SERIES}
  partner: after * [required, adjacent] in clause
  at: afterListJoin
  decision: D-39
  advice: To deny or single out one clause, put the join on its verb or noun (`vowurol vul`, `zazozon zal`).
  also cites: joins.md#clause-joins, joins.md#right-close, joins.md#clause-joins, joins.md#clause-joins, set-joins.md#set-joins-with-one-item-or-none, verb-and-stance-joins.md#vp-clause-forms, joins.md#right-close, set-joins.md#set-joins-with-one-item-or-none, verb-and-stance-joins.md#vp-clause-forms
  accept: zazozon vowurol xam zalazun veruvol.
  teach: zazozon vowurol xam zalazun veruvol. ; zazozon vowurol xam xar.
  reject: zazozon vowurol xul.
row clauseJoinSeries | word | open | rejects clauseJoinSeries
  slot: x root everythingBut|anythingBut {parser.JOIN_SERIES} -l|m ; x {parser.JOIN_SERIES} -r
  note: No reading is guessable between two clauses: *everything but* and *anything but* leave one item out of a kind, and one clause names no kind the other could be left out of; a join on `-r` stands for a member nobody names, which between clauses is already the clause of its own (`xam xar`).
  advice: For a choice between clauses, use `xel`; for *and something else happened*, `xam xar`.
  also cites: joins.md#clause-joins, verb-and-stance-joins.md#vp-clause-forms, joins.md#clause-joins
  accept: xual.
  reject: zazozon vowurol xual zalazun veruvol.
-->

To join two whole clauses (*Azozon walks and Alazun runs*), use a join that starts with `x`{data-form=form.roleLetter.joiner}, and put it between them: first clause, join, second clause. Every other join closes its list on the right, so why not this one? A clause is long, and if the join came only at the end, you'd hold two whole sentences in mind before you learned how they relate.

> `zazozon vowurol xam zalazun veruvol.`
>
> [z-Azozon | v-walk | x-and.open | z-Alazun | v-run]
>
> "Azozon walks and Alazun runs." (and possibly more)

> `zazozon vowurol xel zalazun veruvol xel zahelan vezuvel.`
>
> [z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]
>
> "Azozon walks, or Alazun runs, or Ahelan sleeps: exactly one of the three."

Clause joins follow the same [grouping rule](#right-close) as every other join. Repeating the same join word keeps the list flat, as in the three clauses above. A different join word closes everything before it as one group. Change the second `xel` to `xal`, and the first two clauses become one group, with the third added to it:

> `zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.`
>
> [[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run] | x-and | z-Ahelan | v-sleep]
>
> "Either Azozon walks or Alazun runs, and Ahelan sleeps."

As a pattern, `A xel B xal C` is *(A or B) and C*, so a group is always on the left. To put a group last, end the sentence and start the next one with the join. The join takes the whole next sentence:

> `zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.`
>
> z-Azozon | v-walk . x-and | [z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]
>
> "Azozon walks. And Alazun runs or Ahelan sleeps."

An `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join such as `xel` can't start a sentence: the sentence before is finished and asserted, so it can't become one of the options. With an `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join, move the group to the front instead. The set joins `a`{data-form=parser.JOIN_SERIES.and} / `e`{data-form=parser.JOIN_SERIES.or-exactly-one} / `u`{data-form=parser.JOIN_SERIES.not} don't care about order, so `zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.` is *Either Alazun runs and Ahelan sleeps, or Azozon walks*.

The same holds after a stand-in such as `derl` or `blarl`, the word that holds the place of the sentence after it. Every clause joined in the same sentence belongs to the dependent clause, so a clause meant for the main sentence starts a new sentence too, or, with an `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join, goes first.

Each clause in a join is a claim of its own. The act word at the start of the turn is about every clause in it, but a stance word sits in one clause and is about that clause alone. In `thevemem zazozon vowurol xam zalazun veruvol.` the doubt is only about Azozon walking.

So a command asks for each clause in it, and the join says how. With `xam`, the listener does the steps in the order you say them:

> `yol vehohel xam vowurol.`
>
> y-command | [v-sit | x-and.open | v-walk]
>
> "Sit and walk." (sit first, then walk)

With `xel`, the listener does one step, the first one that can be done, so put the step you want most first:

> `yol vehohel xel vowurol.`
>
> y-command | [v-sit | x-or-exactly-one | v-walk]
>
> "Sit or walk." (sit if you can; if not, walk)

A clause join never sits on one clause alone inside a sentence. To deny or single out one clause, put the join on the part you mean: `vowurol vul` *does not walk*, `zazozon zal` *only Azozon*.

A join word with no clause before it stands for a clause of its own: `xal.` *nothing happened*, `xar` *something happened*, `xur` *something else happened*, `xual` *everything happened*. That join word can also be one item of a clause list:

| Ageben | English |
|--------|---------|
| `zazozon vowurol xam xar.` | *Azozon walks, for one* (and something else happened too) |
| `zazozon vowurol xel xal.` | *Azozon may walk* (Azozon walks, or nothing happens) |
| `zazozon vowurol xol xur.` | *mainly, Azozon walks* (that outranks anything else) |

Join words that end in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and `xual`, only stand for a clause this way: they never join two clauses. Put one between two clauses, or first in a sentence with a clause right after it, and the sentence has no reading.

**Compare with:** a sentence linker (*therefore*, *however*) also starts the next sentence, but it is a content word with its own meaning ([continue](speech-moves.md#continue-x)).

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a market stall

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *bread* | `obodel` | 🍞 |
| *tomato* | `odedel` | 🍅 |
| *mango* | `amedel` | 🥭 |
| *watermelon* | `owodel` | 🍉 |
| *cart* | `ogowal` | 🛒 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *pay* | `varal` |
| *basket* | `abowal` |
| *see* | `vayebel` |
| *scream* | `vozumul` |
| *big* | `gelazem` |
| *ant* | `enezal` |
| *Japanese* | `azabanam` |
| *angry* | `onumul` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon sees a mango and a watermelon.*

::: details Show answer
`zazozon damedel dowodel dal vayebel.`

z-Azozon | [d-mango | d-watermelon | d-and] | v-see

**Also correct:** `zazozon vayebel damedel dowodel dal.`
:::

**2.** *Ahelan pays nobody.*

::: details Show answer
`zahelan varal bal.`

z-Ahelan | v-pay | b-none

**Also correct:** `zahelan bal varal.`
:::

**3.** *not the cart*

::: details Show answer
`zogowal zul`

[z-cart | z-not]
:::

**4.** *Alazun pays and Azozon sees a basket.* (and possibly more)

::: details Show answer
`zalazun varal xam zazozon dabowal vayebel.`

[z-Alazun | v-pay | x-and.open | z-Azozon | d-basket | v-see]
:::

**5.** *only Azozon matters*

::: details Show answer
`zazozon zol`

[z-Azozon | z-rank/more]
:::

**6.** *Some of Azozon, Alazun, and Ahelan pay.*

::: details Show answer
`zazozon zalazun zahelan zarx varal.`

[z-Azozon | z-Alazun | z-Ahelan | z-something-x] | v-pay
:::

**7.** *not big*

::: details Show answer
`gelazem gul`

[g-big | g-not]
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zogowal zam`

::: details Show answer
[z-cart | z-and.open]

*a cart, for one* / *a cart, and possibly more*
:::

**2.** `zual`

::: details Show answer
z-everything-but

*everything* / *everyone*
:::

**3.** `zobodel zar`

::: details Show answer
[z-bread | z-something]

*some bread* (unknown which)
:::

**4.** `zamedel zodedel zul`

::: details Show answer
[z-mango | z-tomato | z-not]

*neither a mango nor a tomato*
:::

**5.** `zazozon dal vayebel.`

::: details Show answer
z-Azozon | d-none | v-see

*Azozon sees nothing.*
:::

**6.** `zalazun vozumul xel zahelan varal.`

::: details Show answer
[z-Alazun | v-scream | x-or-exactly-one | z-Ahelan | v-pay]

*Alazun screams or Ahelan pays: exactly one of the two.*
:::

**7.** `damedel zual genezal vayebel.`

::: details Show answer
d-mango | [z-everything | g-ant] | v-see

*There is a mango that every ant sees.* (one mango)

The mango stands first, so it covers *every ant*: one mango serves for all of them. `zual genezal damedel vayebel.` lets each ant see a different mango. In both, the ants see and the mango is seen.
:::

#### Pick one {#beginner-pick-one}

**1.** *a watermelon or a tomato* (pick one) `zowodel zodedel zel` or `zowodel zodedel zem`

::: details Show answer
`zowodel zodedel zel`

[z-watermelon | z-tomato | z-or-exactly-one]

Closed **`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}** means pick one of these; **`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}** leaves the pick open.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon and Alazun see a cart.* <!-- lint: error -->`zazozon zam zalazun dogowal vayebel.`

::: details Show answer
`zazozon zalazun zal dogowal vayebel.`

[z-Azozon | z-Alazun | z-and] | d-cart | v-see

The join closes the list after **both** items, not between them as English *and* does.
:::

**2.** *Ahelan is Japanese and angry.* <!-- lint: error -->`zahelan gazabanam gonumul.`

::: details Show answer
`zahelan gazabanam gonumul gal.`

z-Ahelan | [g-japanese | g-angry | g-and]

With no verb and no join, only the last `/ɡ/` word is the claim, so the wrong form says *Japanese Ahelan is angry*; closed **`gal`** makes both qualities the claim.
:::

## See also

- Prefix-less revision (*including* / *rather*): [Hooks](hooks.md)
- Applicability *when* under `/h/` `/w/`: [Restrictors](restrictors.md)
- Fill-ask and yes/no on single-item/standalone joins: [Questions](questions.md)
- Join series across roles: [joins on verbs and stances](/verb-and-stance-joins)
- Titled phrases: [Titled phrases (hook, join, span)](/proper-names#titled-phrases)
