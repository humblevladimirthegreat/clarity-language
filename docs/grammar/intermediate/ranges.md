---
band: intermediate
checkpoint:
  path: 83
  status: exists
  setting: a print shop
  introduces: >-
    Ranges **`oel`** / **`uel`** / **`ual`** / **`uol`** / **`aol`**; **-m** soft ends; range **-r** (`oer` / `uer` /
    `uar` / `uor` / `aor`, *whose turn?*); ranges of numbers (counted noun, `uel` with numbers)
  notes: Number ends of one kind (counts, ordinals, or labels)
movedFrom:
  - from: /ordered-ranges.html
    note: Public URL after renaming ordered-ranges.md to ranges.md.
  - from: /measures-and-percent.html#number-ranges
    to: number-ranges
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #ranges: 5 construction homes, 2 rejections, 3 interpreter classes, 29 grammar row cites (src/grammar/)
- #number-ranges: 16 grammar row cites (src/grammar/)
- #intermediate-fix-it: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- ranges.md
-->

# Ranges {#ranges-sitting}

English *A through B*, *up to but not including B*, *strictly between*, *outside A–B*, and *from 3 to 5* name a stretch along an ordered line. Ageben writes each with one hook between the two ends. The first section uses these hooks on people, days, and other ordered items; the second uses the same hooks on numbers.

### Ranges (`oel` / `uel` / `ual` / `uol` / `aol`) {#ranges}
<!-- Agent summary: range = two same-role words on one ordered line with a stacked hook between them, `A HOOK B`, running from A to B in the order said; a range hook is a hook between two phrases (hooks#closed-open, linked, not restated). `oel` = A, B and everything between (`zazozon oel zahelan vowurol.`); `uel` = the end said second left out (`zahelan uel zazozon` leaves out Azozon); with `oel`, `uol`, `ual` either order names the same members, and only `uel` and `aol` depend on which end comes first; `uol` = both ends out; `ual` = only what lies outside, the ends left out with the stretch (everything `oel` does not keep); `aol` = A through B one after another, in the order said (`oel` = a set, all at once). Memory aid, the stack rule of the join series (joins#join-series): `oel` for + at, `aol` in + for combine; `u`{data-form=form.vowelSeries.close}-first stacks invert (`uel` not stopping at B, `ual` not in the stretch); `uol` = the one cell to learn by heart, the reading left over. Endings keep their trait (knowing#ending-traits): open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} soft ends (`oem`; the ends stay in, as with `oel`, only roughly placed: the when-unsure choice for where a range stops), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the range as a whole as a title (`zazozon oen zahelan vowurol.` = Azozon-Through-Ahelan walks), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = one member not named (`uor`, `uer`), the set case of hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (in-clause-hooks#hook-resume); the one exception: on `aol`, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = whoever's turn it is now (`aor`). Under a question `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `oel` asks which one, on `aol` whose turn; the range is the fill-ask blank and goes first (`yel zazozon oer zahelan varuyol.`). A range `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} has a word on each side (they give the set); with nothing on the right the hook is the point-back hook. Ends share any role (`bazozon oel bahelan`); a hook that passes the landmark test (hooks#landmark-test, linked) is an extra-noun hook (`zazozon vowurol uel blohahal.` = walks through the house). A word right after B describes B alone; `/w/` right before the hook describes the range (`zazozon wemem oel zahelan vowurol.`). *Through* in a range = `oel`. `zal` join = the two ends only; `zaol` join = an order that names every member. A hook and a `/b/` right after a landmark describe the landmark (`al blohahal oel blobewol`); *from X to Y* is its corollary: after an `ul` extra on the clause, `oel` + `/b/` right after its landmark describes it, so `ul` X `oel` Y reads as one extra, from X on to Y (`zazozon ul bl_9 oel bl_17 vowurol`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ranges | rows 66ba3579f69b | prose ff0243b0cc86 | confirmed by agent 2026-12-23, prose unchanged
rows: 4 (src/grammar/hooks/in-clause.ts)
form aor / oer / uar / uer / uor | set parser.RANGE_MEMBER_CONSTRUCTIONS
row hookJob.span | word | allowed
  slot: hook vowels backFront|closeFront|closeOpen|closeBack|openBack job span
  reads: detail:range | key hookJob:span
  prefer: slot afterFirstPhrase | realizer liftRanges
  also cites: ranges.md#ranges, ranges.md#ranges, ranges.md#number-ranges, ranges.md#number-ranges, review-intermediate.md#intermediate-pick-one, ranges.md#ranges, ranges.md#ranges, ranges.md#number-ranges, open-ranges.md#rays, ranges.md#ranges, ranges.md#ranges, ranges.md#ranges, ranges.md#ranges, ranges.md#number-ranges, ranges.md#number-ranges, ranges.md#number-ranges, ranges.md#number-ranges, open-ranges.md#rays, open-ranges.md#rays, open-ranges.md#rays, open-ranges.md#rays, open-ranges.md#named-ranges, open-ranges.md#named-ranges, open-ranges.md#named-ranges
  accept: zazozon oel zahelan vowurol.
  teach: zazozon oel zahelan vowurol. ; zazozon uel zahelan vowurol. ; zazozon ual zahelan vowurol. ; zazozon al blurahal g_3 oel g_5 vowurol. ; zodozel gragel oel grazal vowurol. ; zazozon oem zahelan vowurol. ; zrazal oem zrawal ; zazozon oel zahelan vehohel. ; zalazun varal bazozon oel bahelan. ; zazozon dogozelx grazal oel grawal vayebel. ; z+13 oen z+19
row rangeMember | word | allowed | each member of parser.RANGE_MEMBER_CONSTRUCTIONS
  slot: {parser.RANGE_MEMBER_CONSTRUCTIONS} job span
  reads: detail:range | key word:rangeMember
  also cites: ranges.md#ranges, ranges.md#ranges, open-ranges.md#named-ranges, open-ranges.md#named-ranges, open-ranges.md#named-ranges, open-ranges.md#named-ranges, open-ranges.md#named-ranges
  accept: zazozon {member} zahelan vezuvel.
  teach: zazozon uor zahelan vezuvel. ; yel zazozon oer zahelan varuyol. ; yel zazozon aor zahelan varuyol. ; zazozon dogozelx gragel oer grazal vayebel. ; yel dogozelx gragel oer grazal zazozon vayebel. yal ragel.
row stackedHookResume | partner | open | rejects stackedHookResume
  slot: hook vowels backFront|closeOpen|closeBack -r
  partner: both * [required, adjacent, skipping w before only, sides agree in letter]
  note: A range hook on `-r` stands for one member between two ends; with no word on a side it names no range, and `oe`, `ua` and `uo` on `-r` have no point-back reading.
  also cites: ranges.md#ranges, ranges.md#ranges
  accept: zazozon oer zahelan vezuvel.
  reject: oer zalazun vezuvel.
row hookJob.fromTo | word | allowed
  slot: hook job extraNoun
  reads: detail:range | key reading:fromTo
  also cites: ranges.md#ranges, ranges.md#ranges, ranges.md#number-ranges, ranges.md#number-ranges
  accept: zazozon vowurol ul blohahal oel blohowel.
  teach: zazozon ul bl_9 oel bl_17 vowurol. ; zazozon ul blurahal g_3 oel blurahal g_5 vowurol.
-->

When people or things sit on a line with an order (people in a queue, days, chapters, numbers), English *A through B* names a **range**: A, B, and everything between. To say one, put a stacked hook, one with two vowels, between two words in the same role: `A HOOK B`. A range hook is a [hook between two phrases](/hooks#closed-open). It says which ends are in, and whether the members count all at once or one after another.

> `zazozon oel zahelan vowurol.`
>
> z-Azozon | through | z-Ahelan | v-walk
>
> "Everyone from Azozon through Ahelan walks."

<!-- table-source: parser.EXTRA_NOUN_HOOKS column=Ageben -->
<!-- cheat-sheet: joins-hooks -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`oel`** | A, B, and everything between | *A through B* | `o`{data-form=form.vowelSeries.back} ≈ for (`ol`) + `e`{data-form=form.vowelSeries.front} ≈ at a point (`el`): start at A, head for point B, take everything on the way |
| **`uel`** | A and everything between, B left out | *from A up to but not including B* | `u`{data-form=form.vowelSeries.close} inverts `e`{data-form=form.vowelSeries.front} ≈ at the point B (`el`): not stopping at B |
| **`ual`** | only what lies outside | *outside A–B* | `u`{data-form=form.vowelSeries.close} inverts `a`{data-form=form.vowelSeries.open} ≈ in the stretch (`al`): not in the stretch |
| **`uol`** | only what lies between | *strictly between A and B* | learn by heart: the reading left over |
| **`aol`** | A through B, one after another | *A through B, in turn* | `a`{data-form=form.vowelSeries.open} ≈ in the stretch + `o`{data-form=form.vowelSeries.back} ≈ for (`ol`): go through the stretch toward B |

To learn the five, start from `oel`, which keeps both ends and everything between them. As a memory aid, the vowels follow the [stack rule](/joins#join-series) of the join series, the same rule the [two-vowel extra-noun hooks](/extra-noun-hooks#extra-noun-stacked-vowels-and-loose-m) follow. A pair that doesn't start with `u`{data-form=form.vowelSeries.close} combines its two vowels: `oel` is for plus at, and `aol` is in plus for, so it has the members of `oel` and adds an order. A pair with `u`{data-form=form.vowelSeries.close} first inverts the other vowel, so each leaves a part out: `uel` is not stopping at B, so B is left out, and `ual` is not in the stretch, so what lies outside is what's left. `uol` is the one cell to learn by heart: it takes the reading left over, both ends out.

The range runs from A to B, in the order you say them. `uel` leaves out the end you say second, so to leave out the low end, say it second:

> `zazozon uel zahelan vowurol.`
>
> z-Azozon | through-excluding | z-Ahelan | v-walk
>
> "Everyone from Azozon up to Ahelan walks, but not Ahelan."

> `zahelan uel zazozon vowurol.`
>
> z-Ahelan | through-excluding | z-Azozon | v-walk
>
> "Everyone after Azozon, up to and including Ahelan, walks."

With `oel`, `uol` and `ual` the two ends are treated alike, so either order names the same members. Only `uel` and `aol` depend on which end you say first.

`uol` leaves out both ends:

> `zazozon uol zahelan vezuvel.`
>
> z-Azozon | strictly-between | z-Ahelan | v-sleep
>
> "Everyone between Azozon and Ahelan sleeps." (not Azozon or Ahelan themselves)

`ual` keeps only what lies outside the stretch from A to B:

> `zazozon ual zahelan vowurol.`
>
> z-Azozon | outside | z-Ahelan | v-walk
>
> "Everyone outside Azozon–Ahelan walks."

The ends belong to the stretch, so `ual` leaves them out too: it keeps everything `oel` does not.

`oel` names a set: everyone in it, all at once. `zazozon oel zahelan varuyol.` is *Everyone from Azozon through Ahelan writes.* With `aol` the members go one after another, in the order you say:

> `zazozon aol zahelan varuyol.`
>
> z-Azozon | taking-turns | z-Ahelan | v-write
>
> "Azozon through Ahelan write, one after another."

The hook's ending keeps its [ending trait](/knowing#ending-traits), as on other hooks. Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} makes the ends soft, so the range is *roughly A through B*:

> `zazozon oem zahelan vowurol.`
>
> z-Azozon | through.approx | z-Ahelan | v-walk
>
> "Everyone from roughly Azozon through roughly Ahelan walks."

Azozon and Ahelan are still in, as with `oel`: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} blurs only where each end falls. When you aren't sure exactly where a range stops, soften it with `oem`: its ends stay in, but only roughly placed.

`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the range as a whole, the way `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on any hook turns the phrase into a [title](proper-names.md#titled-phrases): the name belongs to the range, not to each member.

> `zazozon oen zahelan vowurol.`
>
> NAME[z-Azozon | through | z-Ahelan] | v-walk
>
> "Azozon-Through-Ahelan walks."

`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stands in for one member you are not naming. The range is a set to pick that member from, so this is the [hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](in-clause-hooks.md#hook-resume) with a set:

> `zazozon uor zahelan vezuvel.`
>
> z-Azozon | some.strictly-between | z-Ahelan | v-sleep
>
> "Someone between Azozon and Ahelan sleeps."

> `zazozon uer zahelan vezuvel.`
>
> z-Azozon | some.through-excluding | z-Ahelan | v-sleep
>
> "Someone from Azozon up to Ahelan, but not Ahelan, sleeps."

`aor` is the one range hook whose `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} doesn't follow its trait. On `aol`, the one member `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stands in for isn't just any member: it's the one whose turn it is now. The members before it have had their turn.

> `zazozon aor zahelan varuyol.`
>
> z-Azozon | some.taking-turns | z-Ahelan | v-write
>
> "Whoever's turn it is, from Azozon through Ahelan, writes."

Under a [question](/questions#fill-ask-r), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} asks which member it is. On `oel` it asks only *which one*. The range is then the [fill-ask](/questions#fill-ask) blank, the part of the sentence the question asks you to fill, so it goes first, both ends included:

> `yel zazozon oer zahelan varuyol.`
>
> y-question | z-Azozon | some.through | z-Ahelan | v-write
>
> "Which one, from Azozon through Ahelan, writes?"

On `aol` it asks *which one now?*, *whose turn is it?*:

> `yel zazozon aor zahelan varuyol.`
>
> y-question | z-Azozon | some.taking-turns | z-Ahelan | v-write
>
> "Whose turn is it to write, from Azozon through Ahelan?"

Answer as for any blank in the ends' role: a citation (`yel zazozon aor zahelan varuyol. yal alazun.` *Whose turn is it to write? Alazun.*), or the noun with its letter (`yel zazozon aor zahelan varuyol. yal zalazun.`).

A range hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} always has a word on each side. The two words give it the set to pick from. With nothing on its right, a hook such as `uer` is the [point-back hook](in-clause-hooks.md#hook-resume) *through there*, which stands for a landmark already named, and it names no range.

The two ends are two points on one ordered line, in any role the two share. Here both are recipients, the `/b/` words that say who is paid:

> `zalazun varal bazozon oel bahelan.`
>
> z-Alazun | v-pay | b-Azozon | through | b-Ahelan
>
> "Alazun pays everyone from Azozon through Ahelan."

The same five hooks have a second job. With a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after them, by the [landmark rule](/hooks#landmark-test), they are [extra-noun hooks](/hooks#extra-noun) (*toward*, *through*, *out of*, *against*, *using*), which say how the act relates to a place or thing. Between two words in the same role, as in the example above, they name a range, unless the first is a landmark (below).

A word right after B describes B alone, so here Ahelan is the tired one:

> `zazozon oel zahelan gadamul vowurol.`
>
> z-Azozon | through | [z-Ahelan | g-tired] | v-walk
>
> "Everyone from Azozon through tired Ahelan walks."

To describe the range itself, put `/w/` right before the hook:

> `zazozon wemem oel zahelan vowurol.`
>
> z-Azozon | [w-amazement | through] | z-Ahelan | v-walk
>
> "Everyone from Azozon all the way through Ahelan walks." (a surprisingly wide range)

**Compare with:** `zazozon zahelan zal` is *Azozon and Ahelan*, the two ends only. `zazozon zahelan zaol` is *Azozon, then Ahelan*, an order that names every member. `aol` gives the order from the two ends alone.

**Compare with:** English *through* has two translations here. In a range, *A through B* is `oel`, because `uel` leaves B out. As an extra noun, *through* a place is `uel` with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it: `zazozon vowurol uel blohahal.` is *Azozon walks through the house.*

**Compare with:** a [landmark](/extra-noun-hooks#extra-noun-intermediate) is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun that an extra-noun hook brings in. A hook and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after a landmark describe that landmark, never a range: `al blohahal oel blobewol` is *in the house toward the pencil*. *From X to Y* follows from that rule. After an `ul` extra on the clause, `oel` and a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after its landmark X describe X, so `ul` X `oel` Y reads as one extra, *from X, on to Y*: `zazozon ul bl_9 oel bl_17 vowurol` is *Azozon walks from 9:00 to 17:00*. The role letter after the hook tells the two apart: a `/ɡ/` number there is the other end of a range on the landmark's own number, as the next section shows.

### Ranges of numbers {#number-ranges}
<!-- Agent summary: range of numbers = two numbers with a range hook between them, `A oel B` (`zragel oel zrazal` = from 3 to 5, both ends in); no join word closes it and no extra word names the scale. Range of a count: both ends on the counted noun (`zodozel gragel oel grazal vowurol.` = three to five dogs walk); the noun names the line; a word on the counted noun describes the whole range, a word after B describes B alone. A landmark's number: range hook + second `/ɡ/` label after the noun's label (`zazozon al blurahal g_3 oel g_5 vowurol.` = walks in rooms 3 through 5); counts and ordinals the same way. With a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word on the right the second end is a second landmark, a path (`zazozon ul blurahal g_3 oel blurahal g_5 vowurol.` = from room 3 to room 5). Other hooks and endings as on any range: `uel` leaves out the end said second (`zrazal uel zragel` = more than 3, up to 5); `oem` = roughly 3 to 5, both ends in; `uem` = soft exclusion, 5 still out (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} keeps the vowel's claim on each end, only blurs where it falls); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on one number = that end alone fuzzy (`zragel oel zrazam` = 3 to about 5). Both ends the same kind of number, on one line: amounts, ordinals, or labels and times; an amount through an ordinal has no reading; a name pairs with any number (`zazozon oel zrogel`). `zragel al zrazal` = 3, including 5, a plain hook; `zragel zrazal zaol` = 3, then 5; `zragel zrazal zal` = 3 and 5; a place path = two extra-noun hooks, each with its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #number-ranges | rows aa90039dc71b | prose a4d710d8bc14 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/hooks/in-clause.ts)
row rangeEndpointKind | partner | closed | rejects rangeEndpointKind
  slot: hook job span
  partner: both * [required, adjacent, skipping w, sides agree in endpointKind]
  decision: D-63
  also cites: ranges.md#number-ranges, ranges.md#number-ranges, open-ranges.md#rays, open-ranges.md#rays, ranges.md#number-ranges, open-ranges.md#rays, open-ranges.md#rays
  accept: zragel oel zrazal vezuvel.
  reject: zragel oel zrogel vezuvel.
-->

A range of numbers (*from 3 to 5*, *3 through 5*) takes the same [range hooks](#ranges) as a range of people or days. Write the two numbers with the hook between them: `A oel B`. That's the whole range: no join word closes it, and no extra word names the scale.

> `zragel oel zrazal`
>
> z-three | through | z-five
>
> "from 3 to 5" (both ends included)

To count a range of things, put both ends on the counted noun, the same way one count sits on it. The noun names the line:

> `zodozel gragel oel grazal vowurol.`
>
> [z-dog | g-three] | through | g-five | v-walk
>
> "Three to five dogs walk."

A word on the counted noun describes the whole range: `zodozel gadamul gragel oel grazal vowurol.` is *Three to five tired dogs walk.* A word after B still describes B alone, as with any range.

A landmark's number takes a range the same way. *Room 3* is `burahal g_3`, the noun and then its `/ɡ/` [label](number-markers.md#marker-vowel-referential-identity), the number marked `_`. Put the range hook and the second label after it to name every room from 3 through 5:

> `zazozon al blurahal g_3 oel g_5 vowurol.`
>
> z-Azozon | [in | [bl-room | g-_3]] | through | g-_5 | v-walk
>
> "Azozon walks in rooms 3 through 5."

A count works the same on a landmark (`al blurahal gragel oel grazal`, *in three to five rooms*), and so do ordinals (`al blurahal g#3 oel g#5`, *in the 3rd through 5th rooms*).

**Compare with:** `zazozon ul blurahal g_3 oel g_5 vowurol.` is *Azozon walks from rooms 3 through 5*, one range of rooms. For the path *from room 3 to room 5*, keep a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word on the right: `zazozon ul blurahal g_3 oel blurahal g_5 vowurol.` The second end is then a second landmark with a label of its own.

The other range hooks and endings work the same way on numbers. `uel` still leaves out the end you say second, so the two orders give two different ranges:

<!-- cheat-sheet: numbers -->
| Ageben | Use | English |
|--------|-----|---------|
| `zragel oel zrazal` | both ends in | *3 to 5* (`[3, 5]`) |
| `zragel uel zrazal` | 5 left out | *3 up to but not including 5* (`[3, 5)`) |
| `zrazal uel zragel` | 3 left out | *more than 3, up to 5* (`(3, 5]`) |
| `zragel oem zrazal` | both ends in, roughly placed | *roughly 3 to 5* |
| `zragel uem zrazal` | soft exclusion | *3 up to about 5, not quite 5* |

`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on the hook keeps what its vowel says about each end and only blurs where the end falls: `oem` keeps both ends in, and `uem` still leaves the 5 out. An endpoint can still be fuzzy on its own, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on that one number: `zragel oel zrazam` is *3 to about 5*.

Both ends are the same kind of number. A range needs one ordered line, and each number's [marker](number-markers.md#marker-vowel-referential-identity) says which line it is on: amounts (`+` / `-`), ordinals (`#`), or labels and times (`_`). Two ordinals are on one line, so `zrogel oel zrozal` is *3rd through 5th*, but an amount through an ordinal (*three through 2nd*) has no reading. A name pairs with any number: `zazozon oel zrogel` is *from Azozon through the 3rd in line*.

**Compare with:** `zragel al zrazal` is *3, including 5*. `al` is the ordinary [*including* hook](/hooks#including), which adds B in A's role, and it names no range.

**Compare with:** `zragel zrazal zaol` is *3, then 5*, two values in order with no range between them. `zragel zrazal zal` is *3 and 5*. `zazozon zalazun zol gamahum` ranks *people* on a scale. A place path (*from a station to a train*) uses two [extra-noun hooks](/hooks#extra-noun), one for each place and each with its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, not a range.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a print shop

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *room* | `urahal` | 𓉐 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Ahelan* | `ahelan` |
| *newspaper* | `unonal` |
| *write* | `varuyol` |
| *run* | `veruvol` |
| *see* | `vayebel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Everyone from Azozon through Ahelan writes.*

::: details Show answer
`zazozon oel zahelan varuyol.`

z-Azozon | through | z-Ahelan | v-write
:::

**2.** *Everyone strictly between Azozon and Ahelan sees the newspaper.*

::: details Show answer
`zazozon uol zahelan dunonal vayebel.`

z-Azozon | strictly-between | z-Ahelan | d-newspaper | v-see
:::

**3.** *Everyone outside Azozon–Ahelan writes a newspaper.*

::: details Show answer
`zazozon ual zahelan dunonal varuyol.`

z-Azozon | outside | z-Ahelan | d-newspaper | v-write
:::

**4.** *Ahelan writes newspapers in rooms 3 through 5.*

::: details Show answer
`zahelan al blurahal g_3 oel g_5 dunonal varuyol.`

z-Ahelan | [in | [bl-room | g-_3]] | through | g-_5 | d-newspaper | v-write
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon uar zahelan veruvol.`

::: details Show answer
z-Azozon | some.outside | z-Ahelan | v-run

*Someone outside the Azozon–Ahelan band runs.*
:::

**2.** `zazozon uor zahelan dunonal vayebel.`

::: details Show answer
z-Azozon | some.strictly-between | z-Ahelan | d-newspaper | v-see

*Someone between Azozon and Ahelan sees the newspaper.*
:::

**3.** `zazozon oem zahelan varuyol.`

::: details Show answer
z-Azozon | through.approx | z-Ahelan | v-write

*Roughly everyone from Azozon through Ahelan writes.*
:::

**4.** `z+10 ual z+20`

::: details Show answer

🔊 `zrabamol ual zradomol`

z-ten | outside | z-20

*Below 10 or above 20.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Everyone between Azozon and Ahelan runs, but not those two.* `zazozon uol zahelan veruvol.` or `zazozon oel zahelan veruvol.`

::: details Show answer
`zazozon uol zahelan veruvol.`

z-Azozon | strictly-between | z-Ahelan | v-run

**`uol`** leaves out both ends; **`oel`** keeps Azozon and Ahelan in the range.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Everyone from Azozon through Ahelan sees.* <!-- lint: error -->`zazozon zahelan zal vayebel.`

::: details Show answer
`zazozon oel zahelan vayebel.`

z-Azozon | through | z-Ahelan | v-see

An *and*-join names only the two ends; a range of people puts **`oel`** between them.
:::

**2.** *one through three* <!-- lint: error -->`zrabal zragel zal`

::: details Show answer
`zrabal oel zragel`

z-one | through | z-three

An *and*-join names only the two ends; a range of numbers puts **`oel`** between them.
:::
