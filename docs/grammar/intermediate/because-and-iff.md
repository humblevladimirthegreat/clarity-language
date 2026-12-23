---
band: intermediate
checkpoint:
  path: 66
  status: exists
  setting: a dam control room
  introduces: >-
    **`ahu`** *because* / **`ewu`** *iff*; asserted necessary **`thebem thahum`**; *unless* **`thohem blurl`**; *even
    if*
  notes: >-
    Fault endings are Beginner on `fault.md`. CAUSE is Intermediate on `cause.md`. Recycle Beginner *if* / *only if*,
    following-sentence **`blarl`**, and `/h/` vs `/ɡ/`
movedFrom:
  - from: /iff-fault.html
    note: Public URL after renaming iff-fault.md to because-and-iff.md.
  - from: /causation.html#intermediate
  - from: /because-and-iff.html#only-because
    to: choosing-a-hinge
  - from: /because-and-iff.html#because
    to: choosing-a-hinge
  - from: /because-and-iff.html#hinges
    to: choosing-a-hinge
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (5): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #because-and-iff: 1 grammar row cite (src/grammar/)
- #choosing-a-hinge: 1 rejection, 2 overlay rows, 1 pair-table rule, 33 grammar row cites (src/grammar/)
- #unless-and-even-if: 4 grammar row cites (src/grammar/)
- #closed-hinges: 8 overlay rows, 1 interpreter class, 34 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 8 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 5 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- because-and-iff.md
-->

# Because and iff {#because-and-iff}

English *if*, *only if*, *if and only if*, and *because* each tie an outcome to a condition. Ageben has a hinge for each, and the hinge also says which way the link runs and whether you claim the condition is a fact. *Unless* and *even if* are built on the *if* hinge `thohem`: *unless* changes the word that stands for the next sentence, and *even if* puts the *although* hinge `thezem` before it.

### Choosing the hinge {#choosing-a-hinge}
<!-- Agent summary: choose a condition hinge by two questions: which way the link runs (condition is enough / outcome needs it / both) and whether the condition is claimed as a fact. `thohem` *if* = enough, not claimed. `thahum` *because* = enough, claimed as the reason. `thebem` *only if* = needed, not claimed. `thebem thahum` *only because* = needed and claimed: two hinges, `thebem` first, the condition after `thahum` (`zazozon vowurol thebem thahum blerulal.`; without `thahum`, `zazozon vowurol thebem blerulal.` leaves the rain open). `thewum` *if and only if* = both ways, not claimed. All end `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the open ending (knowing#ending-traits): `/th/` after a verb, `/ɡ/` after a noun (`gohem`, `gahum`, `gebem`, `gebem gahum`, `gewum`; `zerulal gahum blugalal.`, `zerulal gewum blugalal.`). `gebem gahum` is one hinge sharing the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `gahum`: with no verb the pair is the predicate (`zerulal gebem gahum blugalal.` = there is rain only because there are clouds). Contrast: `zazozon vowurol thohem blarl zalazun vezuvel.` (sleep not claimed) vs `zazozon vowurol thahum blarl zalazun vezuvel.` (sleep stated as fact and as the reason). Several conditions → a join in `/b/` (`thohem blugalal blozulal baem`). Plain words keep ordinary endings (`zahul` a wall, `zewum` reciprocity). Noun after a condition hinge = an act or a thing, not a person: *because of Alazun* → `thahum blarl` + what Alazun did (`zazozon vowurol thahum blarl zalazun vezuyol.`); a name there = a named event or place. A stance word or a whose-view word inside the sentence after `blarl` belongs to that sentence (clause#which-covers-which): `zazozon vowurol thahum blarl zalazun thomam vezuvel.` = the guess is the reason. Fact as the reason, outcome only possible → a *because* clause stays last, so MAY early in the sentence would cover the reason too (clause#which-covers-which), and MAY right before the hinge would hedge only the link (fault#fault), so hinge first with `blarth`, then MAY (`zalazun vezuvel. thahum blarth thomam zazozon vowurol.`). *If and only if* also = the *if* or *only if* hinge closed with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (see Closed hinges); `thewum` says both ways in one word. A time measure (an offset from now) or a date after a condition hinge = no condition, not a sentence; to date the condition → a time hinge inside the sentence after `blarl` (dependents#time-hinges). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #choosing-a-hinge | rows f8876c97ac0c | prose c4d4b5e9b816 | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/causation/because.ts)
form gahum = because | job because | set overlay.clauseHinge
form gewum = iff | job iff | set overlay.clauseHinge
row overlay.because.adjective | word | allowed
  slot: g root because {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge
  accept: zerulal gahum blugalal.
  teach: zerulal gahum blugalal. ; zerulal gebem gahum blugalal.
row overlay.iff.adjective | word | allowed
  slot: g root iff {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: because-and-iff.md#choosing-a-hinge
  accept: zerulal gewum blugalal.
  teach: zerulal gewum blugalal.
row hingeStack | predicate | open | rejects hingeStack
  predicate: enforceHingeStack (kept as code)
  note: Two hinges in a row, other than `thebem thahum` (*only because*) and `thezem thohem` (*even if*), whatever follows the second, and a hinge right before CAUSE: no page says what such a stack means yet.
  advice: Stack only `thebem thahum` (*only because*) or `thezem thohem` (*even if*), and put CAUSE before the hinge, `thewom` + hinge (`thewom thahum`).
  also cites: because-and-iff.md#choosing-a-hinge, cause.md#mechanism, cause.md#mechanism
  accept: zazozon vowurol thebem thahum blarl zalazun vezuvel.
  teach: zazozon vowurol thebem thahum blerulal. ; zerulal gebem gahum blugalal.
  reject: zazozon vowurol thahum thebem blarl zalazun vezuvel.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which)*
<!-- /trait-badge -->

Beginner gave you a hinge for *if*, *only if*, *if and only if* and *because*. The table sets them side by side and adds *only because*. To pick one, ask two questions. Which way does the link run: is the condition enough for the outcome, does the outcome need it, or both? And do you claim that the condition is a fact?

The hinge you pick gives both answers. In the table, *asserted* means you claim the condition as a fact. Hinges take the [open ending](/knowing#ending-traits) `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, on `/th/` after a verb and on `/ɡ/` after a noun.

<!-- table-source: overlay.clauseHinge -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| `thohem` / `gohem` | enough; condition not asserted | *if* | `ohel` *door* | 🚪: open it and you're through |
| **`thahum` / `gahum`** | enough; condition asserted as the reason | *because* | `ahul` *wall* | 🧱: the cause is what the result sits on |
| `thebem` / `gebem` | needed; condition not asserted | *only if* / *needs* | `ebel` *paper-roll* | 🧻: without it the situation does not run |
| **`thebem thahum` / `gebem gahum`** | needed; condition asserted; the pair is one hinge with one `/b/` | *only because* / *depends on* | | 🧻 then 🧱: needed, and named as a fact |
| **`thewum` / `gewum`** | both ways; condition not asserted | *if and only if* | `ewul` *lock-and-key* | 🔐: each works only with the other |

One way to learn the table: `thohem`, `thebem` and `thewum` leave the condition open, and `thahum` is in both rows that claim it. As plain words, the same roots take ordinary endings: `zahul` is *a wall*, and `zewum` is *reciprocity*.

To see what claiming the condition changes, take one sentence with `thohem` and then with `thahum`. With `thohem`, Alazun's sleep is enough for the walk, and you don't say whether Alazun sleeps:

> `zazozon vowurol thohem blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-if | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks if Alazun sleeps."

With `thahum`, you state that Alazun sleeps and give it as the reason:

> `zazozon vowurol thahum blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-because | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks because Alazun sleeps."

After a noun, the hinge takes `/ɡ/`. This sentence has no verb, so `gahum` and its condition are the claim about the rain:

> `zerulal gahum blugalal.`
>
> z-rain | [g-because | bl-cloud]
>
> "There is rain because of the clouds."

`thewum` goes in the same place as `thohem`. It says the link runs both ways, and it doesn't claim the condition either:

> `zazozon vowurol thewum blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-iff | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks if and only if Alazun sleeps."

That rules out a walk while Alazun is awake, and it rules out Alazun asleep with no walk. After a noun, the form is `gewum`:

> `zerulal gewum blugalal.`
>
> z-rain | [g-iff | bl-cloud]
>
> "There is rain if and only if there are clouds."

English *only because* says two things at once: the outcome needs the condition, and the condition is a fact. Ageben uses two hinges in a row for it, `thebem` and then `thahum` with the condition:

> `zazozon vowurol thebem thahum blerulal.`
>
> z-Azozon | v-walk | th-only-if | [th-because | bl-rain]
>
> "Azozon walks only because of the rain."

Without `thahum`, `zazozon vowurol thebem blerulal.` is *Azozon walks only if it rains*, which leaves open whether it's raining. After a noun, both hinges take `/ɡ/`: `gebem gahum`. The pair is still one hinge, and `gebem` shares the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `gahum`. So with no verb, the pair is what the sentence says about the noun, as a single hinge is:

> `zerulal gebem gahum blugalal.`
>
> z-rain | [g-only-if | [g-because | bl-cloud]]
>
> "There is rain only because there are clouds."

Several conditions can go in `/b/` together as a [join](/joins), a list of items with one join word after them (`thohem blugalal blozulal baem` *if clouds and/or snow (and possibly more)*).

English *because of Alazun* names a person, but a noun after a condition hinge names an act or a thing. Say what Alazun did, as a sentence after `blarl`:

> `zazozon vowurol thahum blarl zalazun vezuyol.`
>
> z-Azozon | v-walk | [th-because | bl-that-clause] | z-Alazun | v-tell
>
> "Azozon walks because Alazun speaks."

A name right after the hinge is a named event or place (a storm, a city), so `thahum blalazun` never means the person Alazun.

A time measure such as *three hours ago*, or a date, isn't a condition either, so it isn't a sentence right after one of these hinges, `thahum` included. To say when the condition holds, put a [time hinge](/dependents#time-hinges) inside the sentence after `blarl`.

A stance word inside the sentence after `blarl` belongs to that sentence, and so does a word there that says whose view the claim is ([which word covers which](/clause#which-covers-which)). Put MAY there, and the reason you give is the guess:

> `zazozon vowurol thahum blarl zalazun thomam vezuvel.`
>
> z-Azozon | v-walk | [th-because | bl-that-clause] | z-Alazun | th-MAY | v-sleep
>
> "Azozon walks because Alazun may sleep."

Sometimes the reason is a fact and the outcome is the part that's only possible. A *because* clause [stays last, so the words before it cover it](/clause#which-covers-which), and MAY early in the sentence would cover the reason too. MAY right before the hinge [hedges only the link](/fault#fault), so the outcome would stay a fact. Instead, say the reason as its own statement, start the next sentence with the hinge and `blarth`, the stand-in that points back to the last statement, and put MAY after it:

> `zalazun vezuvel. thahum blarth thomam zazozon vowurol.`
>
> z-Alazun | v-sleep . [th-because | bl-that-same-claim] | th-MAY | z-Azozon | v-walk
>
> "Alazun sleeps. Because of that, Azozon may walk."

**Compare with:** *if and only if* has two more forms: close the *if* or the *only if* hinge with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, as *Closed hinges* shows. `thewum` says both ways in one word.

### Unless and even if {#unless-and-even-if}
<!-- Agent summary: *unless* = *if … not*: `thohem blurl`, with the stand-in `blurl` in place of `blarl` (`u`{data-form=parser.JOIN_SERIES.not} = something to avoid); the outcome holds unless the next sentence is true (`zazozon vowurol thohem blurl zalazun vezuvel.` vs `zazozon vowurol thohem blarl zalazun vezuvel.` = *if*). *Even if* = `thezem thohem blarl`: the *although* hinge `thezem` right before `thohem`; the condition is not claimed and the outcome holds either way (`zazozon vowurol thezem thohem blarl zalazun vezuvel.`). `thezem blarl` alone = *although*, the obstacle taken as fact (`zazozon vowurol thezem blarl zalazun vezuvel.`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #unless-and-even-if | rows e7d73b6ed2a3 | prose b8936d01a843 | first stamp by agent 2026-12-18
rows: 1 (src/grammar/hinge.ts)
pair hinge.although over hinge.if: holds(Out) :- on(Id). holds(although(Cond, Out)) :- on(Id).
-->

English *unless* means *if … not*. Keep `thohem`, and change the stand-in after it from `blarl` to `blurl`, the [stand-in](stand-in-vowels.md#stand-in) whose `u`{data-form=parser.JOIN_SERIES.not} marks the next sentence as something to avoid. The outcome then holds unless the next sentence is true. With `blarl`, `zazozon vowurol thohem blarl zalazun vezuvel.` is *Azozon walks if Alazun sleeps*. Here is the same sentence with `blurl`:

> `zazozon vowurol thohem blurl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-if | bl-lest-clause] | z-Alazun | v-sleep
>
> "Azozon walks unless Alazun sleeps."

For *even if*, put the *although* hinge `thezem` right before `thohem`. On its own, `thezem blarl` is *although*, and it takes the obstacle as a fact:

> `zazozon vowurol thezem blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-although | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks although Alazun sleeps."

With `thohem` after it, you don't claim that Alazun sleeps, and the walk holds either way:

> `zazozon vowurol thezem thohem blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | th-although | [th-if | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks even if Alazun sleeps."

| Ageben | English |
|--------|---------|
| **`thohem blurl`** | *unless* |
| **`thezem thohem blarl`** | *even if* |

### Closed hinges {#closed-hinges}
<!-- Agent summary: a hinge takes a B (the `/b/` word after it) as a hook does, so the hook endings apply, by their traits (knowing#ending-traits): open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = room for more than B, pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = B is the whole of it. A closed hinge keeps its own reading and adds *and B is the only one*; use `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} to rule the other conditions out in the same word; unsure whether B is the only one → keep `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (knowing.md#when-unsure). `thohel` = B is enough and the only route = *if and only if* (`zazozon vowurol thohel blarl zalazun vezuvel.`; `thohem` leaves other routes open). `herol` = during B and at no other time, *only while* / *as long as* (`zazozon vowurol herol blozulul.` vs `zazozon vowurol herom blozulul.` = *while*, other times left open). `thebel` = B is needed and the only requirement = *all it takes is B*, so also *if and only if* (`thebem`: other things may be needed too). `thoval` = B is the whole aim, *only so that* / *just so that* (`thovam` = *so that*). `/ɡ/` forms `gerol`, `gohel`, `gebel`, `goval`: the same reading attached to a noun (`zalazun dowurol gerol blozulul vayebel.`) or as the predicate (`zerulal gohel blugalal.`, `zerulal gebel blugalal.`, `zalazun goval blugalal.`). Closing *if* → *if and only if*; for *only if* keep `thebem`. Pick `thohel` starting from *B is enough*, `thebel` from *B is needed*, `thewum` when neither comes first. Exception: on the *because* hinge the endings grade the claim about the reason, so `thahul` keeps its fault reading, so *only because* stays `thebem thahum`. No closed form: *until*, *by*, *before*, *after*, *so* as a result, *although*, *whereas*, the *as of* hinges. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #closed-hinges | rows c4cde8be35ef | prose 46ec7a1a3e44 | confirmed by agent 2026-12-22, prose unchanged
rows: 8 (src/grammar/causation/because.ts)
form thohel / gohel = iff.enough | job iffEnough | set overlay.clauseHinge
form thebel / gebel = iff.needed | job iffNeeded | set overlay.clauseHinge
form thoval / goval = so-that.only | job soThatOnly | set overlay.clauseHinge
form herol / gerol = while.only | job whileOnly | set overlay.clauseHinge
row overlay.iffEnough.stance | word | allowed
  slot: th root iffEnough {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  also cites: because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges, because-and-iff.md#choosing-a-hinge, because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges, because-and-iff.md#choosing-a-hinge
  accept: zazozon vowurol thohel blarl zalazun vezuvel.
  teach: zazozon vowurol thohel blarl zalazun vezuvel.
row overlay.iffEnough.adjective | word | allowed
  slot: g root iffEnough {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: because-and-iff.md#closed-hinges
  accept: zerulal gohel blugalal.
  teach: zerulal gohel blugalal.
row overlay.iffNeeded.stance | word | allowed
  slot: th root iffNeeded {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  also cites: because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges
  accept: zazozon vowurol thebel blarl zalazun vezuvel.
  teach: zazozon vowurol thebel blarl zalazun vezuvel.
row overlay.iffNeeded.adjective | word | allowed
  slot: g root iffNeeded {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: because-and-iff.md#closed-hinges
  accept: zerulal gebel blugalal.
  teach: zerulal gebel blugalal.
row overlay.soThatOnly.stance | word | allowed
  slot: th root soThatOnly {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach clause | key overlay:clause_hinge:stance
  also cites: because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges
  accept: zazozon vowurol thoval blarl zalazun vezuvel.
  teach: zazozon vowurol thoval blarl zalazun vezuvel.
row overlay.soThatOnly.adjective | word | allowed
  slot: g root soThatOnly {overlay.clauseHinge}
  reads: frame:hinge | family hinge | reach noun | key overlay:clause_hinge:adjective
  also cites: because-and-iff.md#closed-hinges
  accept: zalazun goval blugalal.
  teach: zalazun goval blugalal.
row overlay.whileOnly.adverb | word | allowed
  slot: h root whileOnly {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:while.only
  also cites: because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges
  accept: zazozon vowurol herol blozulul.
  teach: zazozon vowurol herol blozulul. ; zazozon vowurol herol blarl zalazun vezuvel.
row overlay.whileOnly.adjective | word | allowed
  slot: g root whileOnly {overlay.clauseHinge}
  reads: detail:time | key overlay:clause_hinge:*:while.only
  also cites: because-and-iff.md#closed-hinges, because-and-iff.md#closed-hinges
  accept: zalazun dowurol gerol blozulul vayebel.
  teach: zalazun dowurol gerol blozulul vayebel.
-->

A hinge takes a B, the `/b/` word after it, as a hook does, so the [closed and open endings](/hooks#closed-open) of hooks apply to hinges too. They follow the [ending traits](/knowing#ending-traits): `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is open and leaves room for more than B, and `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is pinned and says B is the whole of it, a closed list. A hinge with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} keeps its own reading and adds *and B is the only one*. Use `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} when you want to rule the other conditions out in the same word. Otherwise keep `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the ending to use [when you're not sure](/knowing#when-unsure): it leaves open whether B is the only one.

Here is *if* with each ending. Plain `thohem` leaves room for other routes to the outcome, so `zazozon vowurol thohem blarl zalazun vezuvel.` allows a walk when Alazun is awake too. `thohel` says B is enough and no other route leads there:

> `zazozon vowurol thohel blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-iff.enough | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks if and only if Alazun sleeps."

The table lists the closed hinges:

<!-- table-source: overlay@because-and-iff.md#closed-hinges complete -->
| Ageben | Reading | English |
|--------|---------|---------|
| **`herol` / `gerol`** | during B, and at no other time | *only while*, *as long as* |
| **`thohel` / `gohel`** | B is enough, and B is the only route | *if and only if* |
| **`thebel` / `gebel`** | B is needed, and B is the only requirement | *all it takes is B*, so also *if and only if* |
| **`thoval` / `goval`** | B is the whole aim | *only so that*, *just so that* |

The other three close the same way. `herom` is *while*, and it leaves room for a walk at other times:

> `zazozon vowurol herom blozulul.`
>
> z-Azozon | v-walk | [h-while | bl-storm]
>
> "Azozon walks during the thunderstorm."

With `herol`, the walk happens during the storm and at no other time:

> `zazozon vowurol herol blozulul.`
>
> z-Azozon | v-walk | [h-while.only | bl-storm]
>
> "Azozon walks only during the thunderstorm."

B can be a whole clause, with `blarl` and the clause after it:

> `zazozon vowurol herol blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [h-while.only | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks only while Alazun sleeps."

`thebem` says B is needed, and other things may be needed too. `thebel` says B is the only requirement, which English puts as *all it takes*:

> `zazozon vowurol thebel blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-iff.needed | bl-that-clause] | z-Alazun | v-sleep
>
> "All it takes for Azozon to walk is that Alazun sleeps."

`thovam` is *so that*, your aim for the event, and `thoval` says B is the whole aim:

> `zazozon vowurol thoval blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [th-so-that.only | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walks only so that Alazun sleeps."

Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does. In the first example it's attached to the walk, and in the other three it's the predicate:

> `zalazun dowurol gerol blozulul vayebel.`
>
> z-Alazun | [d-walk | [g-while.only | bl-storm]] | v-see
>
> "Alazun sees the walk that happens only during the thunderstorm."

> `zerulal gohel blugalal.`
>
> z-rain | [g-iff.enough | bl-cloud]
>
> "There is rain if and only if there are clouds."

> `zerulal gebel blugalal.`
>
> z-rain | [g-iff.needed | bl-cloud]
>
> "All it takes for rain is clouds."

> `zalazun goval blugalal.`
>
> z-Alazun | [g-so-that.only | bl-cloud]
>
> "Alazun is here only for the clouds."

Closing *if* gives *if and only if*, because `thohel` still says B is enough. *Only if* doesn't say that, so for *only if* keep `thebem`.

`thohel` and `thebel` make the same claim as `thewum`, so you have three ways to say *if and only if*. Pick `thohel` when you start from *B is enough*, `thebel` when you start from *B is needed*, and `thewum` when neither side comes first.

The exception to closing with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is `thahul`, since on the *because* hinge the endings grade how much you claim about the reason. You met it under [fault](/fault#fault) as *because* where the reason broke a rule, and it keeps that reading, so *only because* stays `thebem thahum`. The other hinges (*until*, *by*, *before*, *after*, *so* as a result, *although*, *whereas*, and the *as of* hinges) have no closed form, since none of them has a closed reading that matches something English says.

> `zazozon vudurul thahul blarl zalazun vezuyol.`
>
> z-Azozon | v-departure | [th-because.fault | bl-that-clause] | z-Alazun | v-tell
>
> "Azozon left because Alazun spoke, and Alazun was wrong to."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a dam control room

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *pressure* | `egewam` | 🗜️ from *clamp* |
| *iff* | `thewum` | 🔐 from *lock-and-key*: each works only with the other |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *if* | `thohem` |
| *only if* | `thebem` |
| *because* | `thahum` |
| *although* | `thezem` |
| *rain* | `erulal` |
| *bell* | `eboral` |
| *departure* | `vudurul` |
| *sit* | `vehohel` |
| *pour* | `vobuvul` |
| *tell* | `vezuyol` |
| *run* | `veruvol` |
| *see* | `vayebel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *There is pressure if and only if there is rain: rain is enough, and no other route leads to it.*

::: details Show answer
`zegewam gohel blerulal.`

z-pressure | [g-iff.enough | bl-rain]

Also correct: `zegewam gewum blerulal.` (*if and only if* in one word, without starting from *enough*)
:::

**2.** *There is pressure because of the rain.*

::: details Show answer
`zegewam gahum blerulal.`

z-pressure | [g-because | bl-rain]
:::

**3.** *Ahelan sits only because of the rain.*

::: details Show answer
`zahelan vehohel thebem thahum blerulal.`

z-Ahelan | v-sit | th-only-if | [th-because | bl-rain]
:::

**4.** *Azozon pours unless Alazun sits.*

::: details Show answer
`zazozon vobuvul thohem blurl zalazun vehohel.`

z-Azozon | v-pour | [th-if | bl-lest-clause] | z-Alazun | v-sit
:::

**5.** *Azozon runs only while Alazun sits.*

::: details Show answer
`zazozon veruvol herol blarl zalazun vehohel.`

z-Azozon | v-run | [h-while.only | bl-that-clause] | z-Alazun | v-sit
:::

**6.** *Azozon pours only so that Alazun sits.*

::: details Show answer
`zazozon vobuvul thoval blarl zalazun vehohel.`

z-Azozon | v-pour | [th-so-that.only | bl-that-clause] | z-Alazun | v-sit
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon vehohel thewum blarl zalazun vobuvul.`

::: details Show answer
z-Azozon | v-sit | [th-iff | bl-that-clause] | z-Alazun | v-pour

*Azozon sits if and only if Alazun pours.*
:::

**2.** `zahelan veruvol thezem thohem blarl zazozon vezuyol.`

::: details Show answer
z-Ahelan | v-run | th-although | [th-if | bl-that-clause] | z-Azozon | v-tell

*Ahelan runs even if Azozon speaks.*
:::

**3.** `zazozon vehohel thahum blarl zalazun deboral vayebel.`

::: details Show answer
z-Azozon | v-sit | [th-because | bl-that-clause] | z-Alazun | d-bell | v-see

*Azozon sits because Alazun sees the bell.*
:::

**4.** `zahelan vehohel thebel blarl zazozon vobuvul.`

::: details Show answer
z-Ahelan | v-sit | [th-iff.needed | bl-that-clause] | z-Azozon | v-pour

*All it takes for Ahelan to sit is for Azozon to pour.*
:::

**5.** `zegewam gebem gahum blerulal.`

::: details Show answer
z-pressure | [g-only-if | [g-because | bl-rain]]

*There is pressure only because there is rain.*
:::

**6.** `zahelan vayebel beboral goval bludurul.`

::: details Show answer
z-Ahelan | v-see | [b-bell | [g-so-that.only | bl-departure]]

*Ahelan sees the bell that is only for the departure.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Alazun runs unless Ahelan speaks.* `zalazun veruvol thohem blurl zahelan vezuyol.` or `zalazun veruvol thohem blarl zahelan vezuyol.`

::: details Show answer
`zalazun veruvol thohem blurl zahelan vezuyol.`

z-Alazun | v-run | [th-if | bl-lest-clause] | z-Ahelan | v-tell

*Unless* is *if … not*: keep **`thohem`** and use **`blurl`**.
:::

**2.** *All it takes for pressure is rain.* `zegewam gebel blerulal.` or `zegewam gebem blerulal.`

::: details Show answer
`zegewam gebel blerulal.`

z-pressure | [g-iff.needed | bl-rain]

`gebem` only says rain is needed. *All it takes* also says nothing else is needed, so close it with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon left because Alazun spoke.* <!-- lint: error -->`zazozon vudurul thahum balazun.`

::: details Show answer
`zazozon vudurul thahum blarl zalazun vezuyol.`

z-Azozon | v-departure | [th-because | bl-that-clause] | z-Alazun | v-tell

A because hinge takes the act, not the person: say what Alazun did after **`blarl`**.
:::
