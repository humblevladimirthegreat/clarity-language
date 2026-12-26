---
band: intermediate
checkpoint:
  path: 89
  status: exists
  setting: a parade
  introduces: >-
    Same-role words `A WORD B`: *before* / *after* **`abam`** / **`alam`**, *while* **`erom`**, *like* **`ewem`**,
    each on **-m** and **-l**; the fronted word + blank in a fill-ask; the lone-role answer
  notes: >-
    Recycle the time hinges and likeness from Beginner. Ranges are Intermediate on `ranges.md`; landmark facing is
    Intermediate on `viewpoint.md`
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #same-role-words: 18 grammar row cites (src/grammar/)
- #before-and-after: 4 construction homes, 3 rejections, 4 overlay rows, 1 interpreter class, 38 grammar row cites (src/grammar/)
- #same-role-while: 2 overlay rows, 16 grammar row cites (src/grammar/)
- #same-role-like: 2 overlay rows, 1 interpreter class, 14 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
- #intermediate-ageben-to-english: 1 grammar row cite (src/grammar/)
- #intermediate-pick-one: 2 grammar row cites (src/grammar/)
- #intermediate-what-changes: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- same-role-words.md
-->

# Before, after, while, and like {#before-after-while-like}

English *ahead of*, *while*, and *like* can relate two people or two acts that share the rest of one sentence: *Azozon walks ahead of Ahelan*, *walks while singing*, *Azozon, like Ahelan, walks*. Ageben puts one word between the two, and the first section gives the shape all four such words share. *Before* and *after* then put one of the two first, *while* puts them at the same time, and *like* holds one up as the case the other matches.

### Same-role words {#same-role-words}
<!-- Agent summary: same-role word = a relation word with its role letter dropped (`habam` → `abam`), put between two phrases of one role (two subjects, two objects, two verbs): A WORD B. Shares the box of hooks#closed-open: no role letter on the word; B, right after it, keeps A's role letter and is a second member of A's role in the same event; the ending reads as on that box (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} B the whole of it, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} maybe more; unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}). A = the phrase right before the word, in B's role, the box's A rule: a phrase of another role between A and the word is an error; B a verb → A is the verb right before the word, not the subject. The part the two share is said once, and what the sentence says of it, it says of each of the two: denied, or with *almost* or *not yet*, neither does it (*Azozon, ahead of Ahelan, doesn't walk yet* = nor does Ahelan); a hinge (`habam blarl`) relates two whole events instead. Tell from a hook by length: a whole root + ending (four letters or more). Four words, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: `abam` / `abal` *before*, *ahead of*; `alam` / `alal` *after*, *behind*; `erom` / `erol` *while*, *at the same time as*; `ewem` / `ewel` *like*. Alone as a one-word reply the word is its root's citation (`abal` = *backpack*). A same-role hook sits in the same place (`zuvayal am zazozon`) but changes who fills the role; a same-role word keeps both members and says how B relates to A. One A rule for both: in a chain `A WORD₁ B WORD₂ C` each later word relates its phrase to the first A, as each later hook does (in-clause-hooks#parallel-chains), never to the B before it; a chain is no line (A to B, B to C). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #same-role-words | rows df64be4e5cf4 | prose bf64777bcf75 | confirmed by agent 2026-12-18, prose changed
rows: 2 (src/grammar/relations/same-role.ts)
row reserved.sameRoleSides | word | closed | rejects sameRoleSides
  decision: D-66
  advice: Put a phrase of B's role on each side of the word, A right before it and B right after it; a lone listed word is the root's own citation (`abam.`).
  also cites: same-role-words.md#same-role-while
  accept: zazozon abam zahelan vowurol.
  reject: zazozon abam vowurol.
row reserved.sameRoleOtherRelation | word | closed | rejects citationInClause
  decision: D-67
  reject: zazozon vowurol ahom vezuvel. (citationInClause)
-->

English *Azozon walks ahead of Ahelan* says that two people walk and puts one ahead of the other. For that, Ageben has the **same-role word**: one word between two phrases that play the same role in one sentence (two subjects, two objects, or two verbs). It's a relation word you already know with its role letter dropped, so `habam` *before* becomes `abam`. The part the two phrases share is said once. A [hinge](/dependents#hinges) such as `habam blarl` relates two whole events instead, so the walking would be said twice, once in each sentence.

```text
A WORD B
```

- **B**, the phrase right after the word, keeps A's role letter, as after a [hook between two phrases](/hooks#closed-open). B is a second member of A's role, in the same event: in *Azozon walks ahead of Ahelan*, Ahelan walks too.
- **A** is the phrase right before the word, in the same role as B, as before a hook. A phrase in another role can't stand between A and the word. When B is a verb, A is the verb right before the word, not the subject.
- The word itself has no role letter, like a hook. You can still tell the two apart by length: a same-role word is a whole root plus an ending, four letters or more, and a hook is two or three letters.

Whatever the sentence says of that shared part, it says of each of the two. So when it denies the part, or says *almost* or *not yet*, neither of them does it: *Azozon, ahead of Ahelan, doesn't walk yet* says that Azozon doesn't walk yet, and that Ahelan doesn't either.

Four relation words have a same-role form. To make one, take the relation word in the **From** column and drop its `h`{data-form=form.roleLetter.adverb}:

<!-- table-source: overlay@same-role-words.md#before-and-after+overlay@same-role-words.md#same-role-while+overlay@same-role-words.md#same-role-like column=1 -->
<!-- cheat-sheet: to-english -->
| Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | From | English |
|-------------|---------------|------|---------|
| `abam` | `abal` | `habam` | *before*, *ahead of* |
| `alam` | `alal` | `halam` | *after*, *behind* |
| `erom` | `erol` | `herom` | *while*, *at the same time as* |
| `ewem` | `ewel` | `hewem` | *like* |

The ending says whether B is the whole of it, and reads as it does on a [hook between two phrases](/hooks#closed-open). When you're unsure, prefer `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.

A same-role word said on its own, as a one-word reply, is its root's citation: `abal` is *backpack*.

**Related form:** the [same-role hooks](/hooks#including) sit in the same place, between two phrases of one role (`zuvayal am zazozon` *the family, including Azozon*). A hook changes who fills the role. A same-role word keeps both members and says how B relates to A: earlier, later, at the same time, or alike.

The two find A the same way, even when you add a second word after B. In a chain `A WORD₁ B WORD₂ C`, each later word still relates its phrase to A, as each later hook does in a chain of hooks ([parallel chains](/in-clause-hooks#parallel-chains)). So a chain says two things about one A. It doesn't make a line in which A relates to B, and B to C.

<!-- Examples of the four words start in the next section: the learning-order check homes each word in its own section, so none can appear here first. -->

### Before and after (`abam` / `alam`) {#before-and-after}
<!-- Agent summary: `abam` = A comes before B, in time or in a moving line (*before*, *ahead of*); `alam` = A comes after B (*after*, *behind*). B fills the same role (`zazozon abam zahelan vowurol.` = Azozon walks ahead of Ahelan, and Ahelan walks too; `zazozon alam zahelan vowurol.` = behind Ahelan). A new noun as B brings its own thing in (predication#existence: `zodozel abam zogozel vowurol.` = a dog and a cat, and `zogozer` resumes the cat). Under a holder, B's part is the holder's too (`zazozon abam zahelan theyomalazun vowurol.` = Alazun thinks Ahelan walks too). `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: B may not be the only one; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: B is the only one A is ahead of or behind (`zazozon abal zahelan vowurol.`, `zazozon alal zahelan vowurol.`). A denial, *not yet* or *no longer* on the shared act is said of both (`zazozon abam zahelan thelom vowurol.` = neither has walked yet); *never* is about the times (`zazozon abam zahelan vowurol hal.` = at no time does Azozon walk ahead of Ahelan; each may still walk). A chain relates each B to the first A (`zazozon abam zahelan abam zalazun vowurol.` = Azozon walks ahead of Ahelan and ahead of Alazun; nothing on Ahelan and Alazun's order); three in a line → the route join `zazozon zahelan zalazun zaol`. Between two verbs = two acts of the same doer in order, A = the verb right before the word (`zazozon vowurol abam vazuvol.` = walks before swimming; `zazozon vowurol alam vazuvol.` = walks after swimming). Ask for B → the word and the fill-ask blank first; A = the nearest phrase with the blank's role letter after the pair (`yel abam zar zazozon vowurol.` = who does Azozon walk ahead of?). Blank as A → nothing moves (`yel zar abam zazozon vowurol.`). Route join `zazozon zahelan zaol` lists every member in order; ordered range `zazozon aol zahelan` takes in everyone between; `zazozon abam zahelan` relates just the two, B as background. A landmark that stays put → `gazuhothel blohahal` *behind the house*; behind someone who is moving too → `alam`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #before-and-after | rows 48c1679edd68 | prose df06db82bbb5 | confirmed by agent 2026-12-26, prose changed
rows: 1 (src/grammar/hooks/discourse.ts)
row sameRoleSides | partner | allowed | rejects sameRoleSides
  slot: job discourse
  partner: before * [required, adjacent]
  at: leftEdge, afterJoin, afterLinker
  predicate: isSameRoleWord (kept as code)
  accept: zazozon abam zahelan vowurol.
  teach: zazozon abam zahelan vowurol. ; yel abam zar zazozon vowurol. ; abam.
  reject: abam zahelan zazozon vowurol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #before-and-after | rows 0e9d76fdf45c | prose df06db82bbb5 | confirmed by agent 2026-12-26, prose changed
rows: 11 (src/grammar/relations/same-role.ts)
form habam / gabam / citeabam = before | job before | set overlay.clauseHinge
form citeabal = before | job sameRoleBefore | set overlay.clauseHinge
form halam / galam / citealam = after | job after | set overlay.clauseHinge
form citealal = after | job sameRoleAfter | set overlay.clauseHinge
row sentence.unit.sameRolePair | placement | allowed
  template: [clause] word:* blank:*
  reads: detail:time | key lexReading:sameRole
  also cites: same-role-words.md#before-and-after
  accept: yel abam zar zazozon vowurol.
  teach: yel abam zar zazozon vowurol.
row sentence.sameRolePair.Hook | placement | allowed
  template: [clause] word:*
  reads: detail:time | key lexReading:sameRole
  accept: yel abam zar zazozon vowurol.
  teach: yel abam zar zazozon vowurol.
row sentence.sameRolePair.Blank | placement | allowed
  template: [clause] blank:*
  reads: detail:time | key lexReading:sameRole
  accept: yel abam zar zazozon vowurol.
  teach: yel abam zar zazozon vowurol.
row token.sameRole | word | allowed
  reads: detail:time | key lexReading:sameRole
  solve: fn memberClaimsOf | [plain] holds(M) :- holds(T), on(Id). [view] holds(view(H, M)) :- holds(view(H, T)), on(Id).
  also cites: same-role-words.md#same-role-words, same-role-words.md#same-role-words, same-role-words.md#before-and-after, same-role-words.md#before-and-after, same-role-words.md#before-and-after, hooks.md#closed-open, same-role-words.md#same-role-words
  accept: zazozon abam zahelan vowurol.
  teach: zazozon abam zahelan vowurol. ; zazozon vowurol alam vazuvol. ; zazozon abam zahelan theyomalazun vowurol. ; zazozon abam zahelan thelom vowurol.
row overlay.before.cite | word | allowed
  slot: root before {overlay.clauseHinge}
  reads: detail:time
  also cites: same-role-words.md#before-and-after
  accept: zazozon abam zahelan vowurol.
  teach: zazozon abam zahelan vowurol. ; zazozon vowurol abam vazuvol.
row overlay.sameRoleBefore.cite | word | allowed
  slot: root sameRoleBefore {overlay.clauseHinge}
  reads: detail:time
  also cites: same-role-words.md#before-and-after
  accept: zazozon abal zahelan vowurol.
  teach: zazozon abal zahelan vowurol.
row overlay.after.cite | word | allowed
  slot: root after {overlay.clauseHinge}
  reads: detail:time
  also cites: same-role-words.md#before-and-after
  accept: zazozon alam zahelan vowurol.
  teach: zazozon alam zahelan vowurol. ; zazozon vowurol alam vazuvol.
row overlay.sameRoleAfter.cite | word | allowed
  slot: root sameRoleAfter {overlay.clauseHinge}
  reads: detail:time
  accept: zazozon alal zahelan vowurol.
  teach: zazozon alal zahelan vowurol.
row reserved.sameRoleExtraNoun | placement | closed | rejects sameRoleExtraNoun
  slot: hook reading sameRole job extraNoun|genitive|stray
  decision: D-66
  advice: A landmark goes on the `/h/` relation (`habam blahelan`).
  accept: zazozon vowurol habam blahelan.
  reject: zazozon vowurol abam bahelan.
row reserved.sameRoleExtraNoun.extraNoun | partner | closed | rejects sameRoleExtraNoun
  slot: hook reading sameRole
  partner: after b [forbidden, adjacent]
  decision: D-66
  accept: zazozon vowurol habam blahelan.
  reject: zazozon vowurol abam bahelan.
row reserved.sameRoleEnding | predicate | open | rejects sameRoleEnding
  predicate: enforceSameRoleEndings (kept as code)
  note: No reading yet: **-m** is open and **-l** closed.
  accept: aban.
  reject: zazozon aban zahelan vowurol.
-->

English *before* and *ahead of* put A first; *after* and *behind* put A second. Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B. B fills the same role, so in a line of walkers both walk.

> `zazozon abam zahelan vowurol.`
>
> z-Azozon | before.open | z-Ahelan | v-walk
>
> "Azozon walks ahead of Ahelan." (Ahelan walks too)

When B is a new noun, it brings its own thing in, as [any new noun](/predication#existence) does. After `zodozel abam zogozel vowurol.` *a dog walks ahead of a cat*, there is a cat as well as a dog, and you can go on about the cat with `zogozer`. When the sentence gives someone else's view, B's part is [in that view](/holder#what-the-holder-covers) too:

> `zazozon abam zahelan theyomalazun vowurol.`
>
> z-Azozon | before.open | z-Ahelan | th-CLUES-Alazun | v-walk
>
> "I gather Alazun thinks Azozon walks ahead of Ahelan." (Alazun thinks Ahelan walks too)

> `zazozon alam zahelan vowurol.`
>
> z-Azozon | after.open | z-Ahelan | v-walk
>
> "Azozon walks behind Ahelan." (Ahelan walks too)

Both of these end in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, so Ahelan may not be the only one Azozon walks ahead of or behind. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, Ahelan is the only one:

> `zazozon abal zahelan vowurol.`
>
> z-Azozon | before.closed | z-Ahelan | v-walk
>
> "Azozon walks ahead of just Ahelan."

> `zazozon alal zahelan vowurol.`
>
> z-Azozon | after.closed | z-Ahelan | v-walk
>
> "Azozon walks behind just Ahelan."

The walking is what the two share, so when you deny it, or say [*not yet* or *no longer*](/already-still-yet#stage-of-change), you say so of both walkers:

> `zazozon abam zahelan thelom vowurol.`
>
> z-Azozon | before.open | z-Ahelan | th-not-yet | v-walk
>
> "Azozon, ahead of Ahelan, hasn't walked yet." (Ahelan hasn't walked yet either)

[*Never*](/restrictors#only-when-never-hal) is about the times instead. `zazozon abam zahelan vowurol hal.` says that there is no time when Azozon walks ahead of Ahelan, and each of them may still walk.

A second word after B relates its own phrase to A again. Here Azozon is ahead of each of the two, and the sentence doesn't say which of them is ahead of the other:

> `zazozon abam zahelan abam zalazun vowurol.`
>
> z-Azozon | before.open | z-Ahelan | before.open | z-Alazun | v-walk
>
> "Azozon walks ahead of Ahelan and ahead of Alazun."

Between two verbs, the word puts two acts of the same doer in order. A is the verb right before the word, which is `vowurol` in both sentences below, so with `abam` the walking comes first, and with `alam` it comes second:

> `zazozon vowurol abam vazuvol.`
>
> z-Azozon | v-walk | before.open | v-swim
>
> "Azozon walks before swimming."

> `zazozon vowurol alam vazuvol.`
>
> z-Azozon | v-walk | after.open | v-swim
>
> "Azozon walks after swimming."

To ask for B, put the word and the [fill-ask](/questions#fill-ask) blank first. That's where any blank goes when it completes a word: at the front, together with that word. A is then the nearest phrase with the blank's role letter after the pair:

> `yel abam zar zazozon vowurol.`
>
> y-question | before.open | z-wh | z-Azozon | v-walk
>
> "Who does Azozon walk ahead of?"

When the blank is A, it already comes first, and nothing moves: `yel zar abam zazozon vowurol.` asks *Who walks ahead of Azozon?*

**Compare with:** a [route join](/rank-joins#route-ao) and an [ordered range](/ranges#ranges) also put members in order. `zazozon zahelan zaol` lists every member in order (*Azozon, then Ahelan*). Three walkers in a line are `zazozon zahelan zalazun zaol`. `zazozon aol zahelan` is the range from one end to the other, with everyone between. `zazozon abam zahelan` relates only the two, with Ahelan as the background.

**Compare with:** [the landmark's own front](/viewpoint#landmark-facing) places A against something that stays put: `gazuhothel blohahal` *behind the house*. Use `alam` for behind someone who is moving too.

### While (`erom`) {#same-role-while}
<!-- Agent summary: `erom` = A and B happen at the same time. Most often B is a second verb of the same doer (`zazozon vowurol erom vozuyel.` = Azozon walks while singing); between two subjects = *at the same time as* (`zazozon erom zahelan vozuyel.`). `erol` keeps *while* and adds that B is the whole of it: A happens during B and at no other time = *only while* (`zazozon vezuyol erol vowurol.` = talks only while walking; `zazozon vezuyol erom vowurol.` = talks while walking, and B may not be the only time). Two events with their own doers and verbs → the hinge, each event its own sentence after `blarl` (`zazozon vowurol herom blarl zahelan vozuyel.`); `erom` when the two share the rest of the sentence. Closed hinges close the same way: `herol` = during B and at no other time (`zazozon vowurol herol blozulul.`); closing *if* keeps *enough* and adds *no other route* → `thohel` = *if and only if*; a condition that is only needed, *only if* = `thebem`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #same-role-while | rows 5d960caf7a30 | prose a6d9974c6dee | confirmed by agent 2026-12-21, prose unchanged
rows: 2 (src/grammar/relations/same-role.ts)
form herom / gerom / citeerom = while | job while | set overlay.clauseHinge
form herol / gerol = while.only | job whileOnly | set overlay.clauseHinge
form citeerol = while | job whileOnly | set overlay.clauseHinge
row overlay.while.cite | word | allowed
  slot: root while {overlay.clauseHinge}
  reads: detail:time
  accept: zazozon vowurol erom vozuyel.
  teach: zazozon vowurol erom vozuyel. ; zazozon erom zahelan vozuyel. ; zazozon vezuyol erom vowurol.
row overlay.whileOnly.cite | word | allowed
  slot: root whileOnly {overlay.clauseHinge}
  reads: detail:time
  also cites: same-role-words.md#same-role-while
  accept: zazozon vezuyol erol vowurol.
  teach: zazozon vezuyol erol vowurol.
-->

English *while* and *at the same time as* say that two things happen together. Use `erom` when A and B happen at the same time. Most often B is a second verb of the same doer:

> `zazozon vowurol erom vozuyel.`
>
> z-Azozon | v-walk | while.open | v-sing
>
> "Azozon walks while singing."

Between two subjects, it is *at the same time as*: `zazozon erom zahelan vozuyel.` *Azozon sings at the same time as Ahelan.*

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `erol` keeps the reading of *while* and adds that B is the whole of it: A happens during B and at no other time. English says *only while*. Here is one sentence with each ending:

> `zazozon vezuyol erom vowurol.`
>
> z-Azozon | v-tell | while.open | v-walk
>
> "Azozon talks while walking."

> `zazozon vezuyol erol vowurol.`
>
> z-Azozon | v-tell | while.closed | v-walk
>
> "Azozon talks only while walking."

With `erom`, the walking may not be the only time Azozon talks.

**Compare with:** a [hinge](/dependents#hinges) relates two whole events, each its own sentence after `blarl`, so the two can have different doers and different verbs: `zazozon vowurol herom blarl zahelan vozuyel.` *Azozon walks while Ahelan sings.* Use `erom` when the two share the rest of the sentence, so it is said once.

**Compare with:** [closed hinges](/because-and-iff#closed-hinges) close the same way. The *while* hinge `herol` is *during B and at no other time* (`zazozon vowurol herol blozulul.` *Azozon walks only while the thunderstorm lasts.*). Closing *if* keeps *enough* and adds *no other route*, so `thohel` is *if and only if*. A condition that is only needed, English *only if*, is `thebem`.

### Like (`ewem`) {#same-role-like}
<!-- Agent summary: `ewem` between two phrases of one role = A, like B: B is a second member of the same role (B does it too) and the case held up for A to match (`zazozon ewem zahelan vowurol.` = Azozon, like Ahelan, walks). `ewel` = like B, and B alone (`zazozon ewel zahelan vowurol.`). `hewel` + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model has the same closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} but says how the act is done, and the model is only compared to (`zazozon hewel blahelan vowurol.` = Azozon walks like Ahelan, and like no one else). Neither is *exactly like*: that is `wuhuram hewem` (relations#exactly-like). A fill-ask reply may use the word; as in any reply of more than one noun, both members keep the blank's role letter (`yel zar vowurol. zazozon ewem zahelan.`). B is one example of A, so part of A → the hook `am` (`zuvayal am zazozon vowurol.` = the family, such as Azozon, walks); B stands beside A → `ewem`. A `/ɡ/` likeness word limits who counts (`zual gewem blazozon vowurol.` = everyone like Azozon walks); `ewem` limits nothing and relates two members. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #same-role-like | rows 402a563b81b6 | prose fd54632db6bb | confirmed by agent 2026-12-21, prose unchanged
rows: 2 (src/grammar/relations/same-role.ts)
form hewem / gewem / wewem / citeewem = like | job like | set overlay.likeness
form hewel / gewel = like.closed | job likeClosed | set overlay.likeness
form citeewel = like | job likeClosed | set overlay.likeness
row overlay.like.cite | word | allowed
  slot: root like {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:cite
  also cites: same-role-words.md#same-role-like
  accept: zazozon ewem zahelan vowurol.
  teach: zazozon ewem zahelan vowurol. ; yel zar vowurol. zazozon ewem zahelan.
row overlay.likeClosed.cite | word | allowed
  slot: root likeClosed {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:cite
  also cites: same-role-words.md#same-role-like
  accept: zazozon ewel zahelan vowurol.
  teach: zazozon ewel zahelan vowurol.
-->

English *Azozon, like Ahelan, walks* says that both walk, and holds up Ahelan as the case Azozon matches. Use `ewem` between the two, with the case to match as B. B is a second member of the same role, so Ahelan walks too.

> `zazozon ewem zahelan vowurol.`
>
> z-Azozon | like.open | z-Ahelan | v-walk
>
> "Azozon, like Ahelan, walks." (Ahelan walks too)

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `ewel` is *like B, and B alone*. The English sentence comes out the same, and the note after it says what the ending adds:

> `zazozon ewel zahelan vowurol.`
>
> z-Azozon | like.closed | z-Ahelan | v-walk
>
> "Azozon, like Ahelan, walks." (Ahelan alone, no others)

[`hewel`](/relations#like-nothing-else) has the same `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and also shuts out every model but B. It takes a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model, though, and describes how Azozon walks. Ahelan is only what the walk is compared to, so the sentence doesn't say Ahelan walks:

> `zazozon hewel blahelan vowurol.`
>
> z-Azozon | [h-like.closed | bl-Ahelan] | v-walk
>
> "Azozon walks like Ahelan, and like no one else."

Neither word says *exactly like*. For that, grade `hewem` with *completely*: [`wuhuram hewem`](/relations#exactly-like).

To tell the two apart, look at the first letter and at the next word. `hewel` has the role letter `h`{data-form=form.roleLetter.adverb} and a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it. `ewel` has no role letter, and the phrase after it keeps A's role letter, here `z`{data-form=form.roleLetter.subject}.

A reply to a fill-ask may use the word too. As in any [reply of more than one noun](/questions#fill-ask), both members keep the blank's role letter:

> `yel zar vowurol. zazozon ewem zahelan.`
>
> y-question | z-wh | v-walk . z-Azozon | like.open | z-Ahelan
>
> "Who walks?" "Azozon, like Ahelan."

**Compare with:** when B is one example of A (*animals like dogs*, *the family, such as Azozon*), B is part of A, so use the hook `am` [inside a clause](/in-clause-hooks#in-clause): `zuvayal am zazozon vowurol.` *The family, such as Azozon, walks.* Use `ewem` when B stands beside A.

**Not the same job as:** a `/ɡ/` [likeness](/relations#likeness) word, which limits who counts: `zual gewem blazozon vowurol.` *Everyone like Azozon walks.* `ewem` limits nothing; it relates two members.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a parade

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *horse* | `ohazol` | 🐎 |
| *wave* | `vowuyal` | 👋 |
| *flag* | `avogel` | 🏴 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *walk* | `vowurol` |
| *sing* | `vozuyel` |
| *dance* | `vudurol` |
| *clap* | `vaguyal` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *The horse walks behind Alazun.*

::: details Show answer
`zohazol alam zalazun vowurol.`

z-horse | after.open | z-Alazun | v-walk
:::

**2.** *Ahelan waves the flag while walking.*

::: details Show answer
`zahelan davogel vowuyal erom vowurol.`

z-Ahelan | d-flag | v-wave | while.open | v-walk
:::

**3.** *Alazun, like Azozon, claps.*

::: details Show answer
`zalazun ewem zazozon vaguyal.`

z-Alazun | like.open | z-Azozon | v-clap
:::

**4.** *Alazun claps only while walking.*

::: details Show answer
`zalazun vaguyal erol vowurol.`

z-Alazun | v-clap | while.closed | v-walk
:::

**5.** *Who does the horse walk behind?*

::: details Show answer
`yel alam zar zohazol vowurol.`

y-question | after.open | z-wh | z-horse | v-walk
:::

**6.** *Azozon waves before dancing.*

::: details Show answer
`zazozon vowuyal abam vudurol.`

z-Azozon | v-wave | before.open | v-dance
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon abal zalazun vowurol.`

::: details Show answer
z-Azozon | before.closed | z-Alazun | v-walk

*Azozon walks ahead of Alazun.* (Alazun alone, no others)
:::

**2.** `yel zar abam zohazol vowurol.`

::: details Show answer
y-question | z-wh | before.open | z-horse | v-walk

*Who walks ahead of the horse?*
:::

**3.** `zahelan vozuyel erom vudurol.`

::: details Show answer
z-Ahelan | v-sing | while.open | v-dance

*Ahelan sings while dancing.*
:::

**4.** `zahelan erom zalazun vaguyal.`

::: details Show answer
z-Ahelan | while.open | z-Alazun | v-clap

*Ahelan claps at the same time as Alazun.*
:::

**5.** `yel zar vowuyal. zalazun ewem zahelan.`

::: details Show answer
y-question | z-wh | v-wave . z-Alazun | like.open | z-Ahelan

*Who waves? Alazun, like Ahelan.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon sings only while dancing.* `zazozon vozuyel erom vudurol.` or `zazozon vozuyel erol vudurol.`

::: details Show answer
`zazozon vozuyel erol vudurol.`

z-Azozon | v-sing | while.closed | v-dance

*Only while* says dancing is the whole of it, so the word takes **-l**; with **-m**, Azozon might also sing at other times.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon waves while singing.* <!-- lint: error -->`zazozon vowuyal herom vozuyel.`

::: details Show answer
`zazozon vowuyal erom vozuyel.`

z-Azozon | v-wave | while.open | v-sing

The hinge keeps its role letter and relates two whole sentences; between two verbs of one doer, drop the role letter.
:::

#### What changes {#intermediate-what-changes}

**1.** `zahelan ewem zazozon vowuyal.` / `zahelan ewel zazozon vowuyal.`

::: details Show answer
z-Ahelan | like.open | z-Azozon | v-wave

z-Ahelan | like.closed | z-Azozon | v-wave

Both say Ahelan, like Azozon, waves. The **-m** form leaves room for others besides Azozon; the **-l** form says Azozon is the only one.
:::
