---
band: intermediate
checkpoint:
  path: 95
  status: exists
  setting: a magic show
  introduces: "**RESIDUE** / **FORMER**"
  notes: >-
    Top up the existing checkpoint: its channel-bar items moved off with the H3 to `bars.md`, and its
    channels-after-**`uom`** items with the H3 to `contrary-to.md` (both dropped: the setting did not fit), so it is
    short of English → Ageben, Ageben → English, and decision items, and Review lost *Ahelan* and *walk*. Channels
    after **`uom`** are Intermediate on `contrary-to.md`. Channel bars are Intermediate on `bars.md`, after this
    sitting. already / still / not yet / no longer are Beginner on `already-still-yet.md`. Recycle = all Beginner +
    earlier Intermediate including knowing Intermediate (channels, holder). MIRATIVE is Intermediate on `mirative.md`.
    NOTIONAL is Intermediate on `notional.md`
movedFrom:
  - from: /notional-standing.html
    note: Public URL after renaming notional-standing.md to residue-and-former.md.
  - from: /residue-and-former.html#intermediate
  - from: /residue-and-former.html#residue-and-former-climate
    to: residue
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (3): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #residue-and-former: 1 grammar row cite (src/grammar/)
- #residue: 1 overlay row, 1 interpreter class, 1 frame key, 12 grammar row cites (src/grammar/)
- #former-climate: 1 rejection, 1 overlay row, 1 interpreter class, 1 frame key, 1 pair-table rule, 24 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 2 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 2 grammar row cites (src/grammar/)
- #intermediate-fix-it: 3 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- residue-and-former.md
-->

# Residue and former {#residue-and-former}

English *has left* and *used to tell* mix two things: when the event happened, and how it stands now. Ageben says how it stands now, its climate, with two `/h/` words. **RESIDUE** says the outcome of an event is still in effect now. **FORMER** says a usual pattern is not one you are claiming for now.

Neither word says when anything happened, so use them alongside a channel or a word that places the event in time, never as a past or present tense. Ageben places events in time with other tools: [*before* / *after* / *while*](/dependents#time-hinges), a clock or date, [LIVE](/knowing#live-vs-memory) / [MEMORY](/knowing#live-vs-memory), or a [forecast](evidentiality.md#forecast).

### What is still in effect {#residue}
<!-- Agent summary: RESIDUE = `haram` (`h`{data-form=form.roleLetter.adverb} + root `ara` + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}): the outcome of the event is still in effect now: `zalazun haram vudurul.` = Alazun has left and is still gone. No `haram` → no claim that anything is left over. It does not say when or how you know, so a channel goes beside it: `zalazun thevum vudurul.` = I remember Alazun leaving; `zalazun thevum haram vudurul.` = …and Alazun is still gone; `zalazun thugem haram vudurul.` = what is left over is in view. ≠ *after* (`halam blohel` orders two events; `haram` does not say the leaving was earlier). ≠ LIVE (how you know, not what is left over). A result as a property → ordinary `/ɡ/` adjective, no residue word. After a norm-breaking act, `haram` = the outcome is still in effect, nothing more; that the act still counts against the person = fault + a feeling. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #residue | rows d09a1985bb26 | prose e61a3d6f60fc | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/residue/core.ts)
form haram = RESIDUE | job residue | set overlay.residue
family residue | seat body | order text | forms overlay:residue:adverb/clause, overlay:residue:nextDescriber/adjective, overlay:former_climate:adverb/clause, overlay:former_climate:nextDescriber/adjective
  in a short reply: carried
  boundary: outerFrames
row overlay.residue.adverb | word | allowed
  slot: h root residue {overlay.residue}
  reads: frame:residue | family residue | reach clause | key overlay:residue:adverb
  solve: fn climateOf | holds(residue(T)) :- on(Id). % trace Id
  also cites: residue-and-former.md#residue, residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#residue, residue-and-former.md#residue, residue-and-former.md#residue, residue-and-former.md#former-climate, residue-and-former.md#former-climate
  accept: zalazun haram vudurul.
  teach: zalazun haram vudurul. ; zalazun thevum haram vudurul. ; zalazun thugem haram vudurul. ; zalazun vudurul haram.
  reject: zazozon vowurol uom haram. (zoneKind)
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which)*
<!-- /trait-badge -->

English *has left* can mean that someone is still gone. RESIDUE, written `haram`, says that part: the outcome of an event is still in effect now, as with an unpaid tab or a door that is still locked. As a plain noun, `zaram` is *debt*. (cue: same root as `aral` *money*: residue is an unpaid balance still on the books)

> `zalazun haram vudurul.`
>
> z-Alazun | h-RESIDUE | v-departure
>
> "Alazun has left and is still gone."

Without `haram`, you make no claim that anything is left over: for all the sentence says, the event is finished, or nothing remains from it.

`haram` doesn't say when Alazun left or how you know, so a channel can go beside it. Watch what `haram` adds to a leaving you remember:

> `zalazun thevum vudurul.`
>
> z-Alazun | th-MEMORY | v-departure
>
> "I remember Alazun leaving."

> `zalazun thevum haram vudurul.`
>
> z-Alazun | th-MEMORY | h-RESIDUE | v-departure
>
> "I remember Alazun leaving, and Alazun is still gone."

[LIVE](/knowing#live-vs-memory) and RESIDUE are both about now, and they say different things. LIVE is how you know, and `haram` is what is left over, so one sentence can hold both:

> `zalazun thugem haram vudurul.`
>
> z-Alazun | th-LIVE | h-RESIDUE | v-departure
>
> "Alazun has left and is still gone, I can see it." (what is left over is in view)

**Compare with:** [*after*](/dependents#time-hinges) (`halam blohel`) orders two events: `zalazun vudurul halam blozulul.` puts the leaving later than the thunderstorm. `haram` does not say the leaving was earlier than anything; it says the outcome is still in effect. When the result is a property of a thing, it can stay an ordinary `/ɡ/` adjective (`zohel galewul.` *The door is locked.*) with no residue word.

**Compare with:** after an act that broke a norm, `haram` says only that the outcome is still in effect: the money is still owed, the window still broken. That the act still counts against the person is [fault](/fault#fault) plus [a feeling](/how-you-feel#feeling-word), and both are yours to say.

### A pattern that used to hold {#former-climate}
<!-- Agent summary: FORMER = `helam` (`h`{data-form=form.roleLetter.adverb} + root `ela` + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}): a usual pattern held, and you are not claiming it holds now. `zazozon hual vozuyel.` = Azozon always sings (the pattern as it stands now) vs `zazozon hual vozuyel helam.` = always used to sing, no claim about now. Not a past tense and not how you know: a channel goes beside it (`thevum zazozon hual vozuyel helam.`); works with LIVE and in a forecast (`thubom blral zazozon hual vozuyel helam.`). ≠ PATTERN `thubom` (how you know, from repeated cases; does not say the pattern is over). `helam` before `hual` also works, FORMER over *always* by text order: `zazozon helam hual vozuyel.` = `zazozon hual vozuyel helam.`; FORMER is not one of the restrictor's occasions. As a comparison bar: `helam` right before the rank word = than it used to be (`zazozon helam zol guzemel.` = sleepier than they used to be). Both `haram` and `helam`: on `/h/`, anywhere in the sentence, about the whole clause; next to another such word, the earlier covers the later, except that FORMER covers a restrictor such as `hual` though it comes after it. mood words (already-still-yet#stage-of-change): `/w/` only when the word applies to the one `/ɡ/` adjective right after it. Both always end in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Neither follows `uom`. A counted noun (*five dogs*) in `/b/` right after RESIDUE or FORMER = not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #former-climate | rows b4bdaba86f01 | prose 128918496b0d | first stamp by agent 2026-12-22
rows: 1 (src/grammar/knowing/core.ts)
form haram = RESIDUE | job residue | set overlay.residue
form helam = FORMER | job former | set overlay.formerClimate
form thomam = MAY | job may | set overlay.may
form thomal = MAY-find-out | job mayFindOut | set overlay.may
form thomar = MAY-who-knows | job mayWhoKnows | set overlay.may
form theyum = NOTIONAL | job notional | set overlay.notional
form theyur = NOTIONAL-suppose | job notionalSuppose | set overlay.notional
form theyul = NOTIONAL-rehearse | job notionalRehearse | set overlay.notional
form themem = MIRATIVE | job mirative | set overlay.mirative
form themel = MIRATIVE.firm | job mirativeFirm | set overlay.mirative
form themer = MIRATIVE.mild | job mirativeMild | set overlay.mirative
form havel = already.lasting | job alreadyLasting | set overlay.phasal
form havem = already | job already | set overlay.phasal
form haver = already.for-now | job alreadyForNow | set overlay.phasal
form hawul = still.lasting | job stillLasting | set overlay.phasal
form hawum = still | job still | set overlay.phasal
form hawur = still.for-now | job stillForNow | set overlay.phasal
form huvul = no-longer.lasting | job noLongerLasting | set overlay.phasal
form huvum = no-longer | job noLonger | set overlay.phasal
form huvur = no-longer.for-now | job noLongerForNow | set overlay.phasal
form thelol = not-yet.sure | job notYetSure | set overlay.phasal
form thelom = not-yet | job notYet | set overlay.phasal
form thelor = not-yet.maybe-never | job notYetMaybeNever | set overlay.phasal
form howal = ATTEMPT-committed | job attemptCommitted | set overlay.attempt
form howam = ATTEMPT-real-go | job attemptRealGo | set overlay.attempt
form howar = ATTEMPT-trial | job attemptTrial | set overlay.attempt
form hodam = ABIL | job ability | set overlay.ability
row countHost | partner | open | rejects countHost
  slot: h {overlay.residue} ; h {overlay.formerClimate} ; th {overlay.may} ; th holder on may ; th {overlay.notional} ; th {overlay.mirative} ; th family content reading ordinary ; th family number ; h {overlay.phasal} ; th {overlay.phasal} ; h {overlay.attempt} ; h {overlay.ability}
  partner: after family number body(markers ra|ru) [forbidden, adjacent, or amount family number body(markers ra|ru)]
  note: The count has no job in this word's `/b/`: no page gives it one, and no reading is guessable (*formerly five grams' worth* would be a guess).
  advice: Give the counted noun a role of its own (`zazozon helam dodozel grazal vayebel.`).
  also cites: residue-and-former.md#former-climate, knowing.md#may, knowing.md#may, notional.md#notional-as-if-framing, notional.md#notional-as-if-framing, mirative.md#mirative, mirative.md#mirative, feelings.md#speaker-attitude, feelings.md#speaker-attitude, already-still-yet.md#stage-of-change, already-still-yet.md#stage-of-change, try.md#trying, try.md#trying, can-and-cant.md#ability-fallback, can-and-cant.md#ability-fallback
  accept: zazozon helam dodozel grazal vayebel.
  reject: zazozon danal helam bluberem grazal veham.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #former-climate | rows d16250ca5d7d | prose 1bec8dcdb152 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/residue/core.ts)
form helam = FORMER | job former | set overlay.formerClimate
row overlay.former.adverb | word | allowed
  slot: h root former {overlay.formerClimate}
  reads: frame:residue | family residue | reach clause | key overlay:former_climate:adverb
  solve: fn climateOf | holds(former(T)) :- on(Id). % trace Id
  solve: fn Translator.ranked | heads more(S, A, former(A)) over one
  also cites: residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#former-climate, residue-and-former.md#former-climate
  accept: zazozon hual vozuyel helam.
  teach: zazozon hual vozuyel helam. ; zazozon helam hual vozuyel. ; thevum zazozon hual vozuyel helam. ; thubom blral zazozon hual vozuyel helam. ; zazozon helam zol guzemel.
  reject: zazozon vowurol uom helam. (zoneKind)
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which)*
<!-- /trait-badge -->

FORMER is `helam`. It says a usual pattern held, and that you aren't claiming it holds now: *Azozon always sings* as a past habit. As a plain noun, `zelam` is *emptiness*. (cue: same root as `elal` *empty-nest*: the nesting season is over, a former climate and not today's weather)

Without it, [always](/restrictors) `hual` describes the pattern as it stands now. Watch what `helam` after the verb does to the same sentence:

> `zazozon hual vozuyel.`
>
> z-Azozon | h-always | v-sing
>
> "Azozon always sings."

> `zazozon hual vozuyel helam.`
>
> z-Azozon | h-always | v-sing | h-FORMER
>
> "Azozon always used to sing." (no claim about now)

`helam` isn't a past tense, and it doesn't say how you know. A channel says that, as MEMORY does here:

> `thevum zazozon hual vozuyel helam.`
>
> th-MEMORY | z-Azozon | h-always | v-sing | h-FORMER
>
> "As I remember, Azozon always used to sing."

`helam` works with LIVE and in a forecast too. This forecast rests on PATTERN:

> `thubom blral zazozon hual vozuyel helam.`
>
> [th-PATTERN | bl-later] | z-Azozon | h-always | v-sing | h-FORMER
>
> "Going by the pattern, always singing will be something Azozon used to do."

**Compare with:** PATTERN `thubom` says how you know (from repeated cases). It does not say the pattern is over, and `helam` does not say how you know.

FORMER may also come before `hual`, and the sentence means the same as with FORMER after the verb. FORMER is not one of the occasions `hual` lists: those are occasion words, such as a time of day.

> `zazozon helam hual vozuyel.`
>
> z-Azozon | h-FORMER | h-always | v-sing
>
> "Azozon always used to sing." (no claim about now)

FORMER also works as a [comparison bar](bars.md#bars), the value the comparison ranks against: `helam` right before the rank word ranks against how it used to be, *than it used to be*.

> `zazozon helam zol guzemel.`
>
> [z-Azozon | h-FORMER | z-rank/more | g-sleepy]
>
> "Azozon is sleepier than they used to be."

<!-- table-source: overlay@residue-and-former.md#residue+overlay@residue-and-former.md#former-climate column=Ageben complete -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| `haram` | outcome still in effect | *still counts* / residue | `aral` *money* | 💰: unpaid balance still on the books |
| `helam` | usual pattern not claimed for now | *former climate* | `elal` *empty-nest* | 🪹: the nesting season is over |

Put RESIDUE and FORMER on `/h/`, anywhere in the sentence. Like an [intention adverb](/can-and-cant#intention-adverbs), each is about the whole clause, so next to another such word, the earlier of the two covers the later ([which word covers which](/clause#which-covers-which)). FORMER before a restrictor such as `hual` follows that rule, so it covers the restrictor (`zazozon helam hual vozuyel`). FORMER after it is the one exception: it is about that pattern, so it covers the restrictor even though it comes after it, as in `zazozon hual vozuyel helam`.

A counted noun such as *five dogs* has no job in `/b/` right after either word, so it isn't a sentence there.

> `zalazun vudurul haram.`
>
> z-Alazun | v-departure | h-RESIDUE
>
> "Alazun has left and is still gone."

Both are [mood words](/already-still-yet#stage-of-change), so `/w/` is only for the one `/ɡ/` adjective right after it: in *Alazun has left and is still gone*, RESIDUE covers the whole clause, so it's `haram`. Both words always end in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Unlike *already*, *still* and the other words whose endings run on the [settled-to-passing scale](/knowing#settled-to-passing), they aren't graded. Neither follows the hook `uom` *contrary to* ([contrary to](/contrary-to#channel-zone)): neither is something the event could go against.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a magic show

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *rabbit* | `arozel` | 🐇 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Ahelan* | `ahelan` |
| *departure* | `vudurul` |
| *sing* | `vozuyel` |
| *walk* | `vowurol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *I can see that the rabbit has left and is still gone.*

::: details Show answer
`zarozel thugem haram vudurul.`

z-rabbit | th-LIVE | h-RESIDUE | v-departure
:::

**2.** *Azozon always used to sing.*

::: details Show answer
`zazozon hual vozuyel helam.`

z-Azozon | h-always | v-sing | h-FORMER
:::

**3.** *As I remember, the rabbit always used to walk.*

::: details Show answer
`thevum zarozel hual vowurol helam.`

th-MEMORY | z-rabbit | h-always | v-walk | h-FORMER
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zarozel thevum haram vudurul.`

::: details Show answer
z-rabbit | th-MEMORY | h-RESIDUE | v-departure

*I remember the rabbit leaving, and the rabbit is still gone.*
:::

**2.** `zahelan hual vozuyel helam.`

::: details Show answer
z-Ahelan | h-always | v-sing | h-FORMER

*Ahelan always used to sing.* (no claim about now)
:::

**3.** `zarozel haram vudurul.`

::: details Show answer
z-rabbit | h-RESIDUE | v-departure

*The rabbit has left and is still gone.*
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon always used to walk.* <!-- lint: error -->`zazozon hual vowurol uom helam.`

::: details Show answer
`zazozon hual vowurol helam.`

z-Azozon | h-always | v-walk | h-FORMER

FORMER does not follow the hook **`uom`** *contrary to*: a pattern that used to hold is not something the walking goes against. Drop **`uom`** and put FORMER on `/h/`.
:::

**2.** *Ahelan has left and is still gone.* <!-- lint: error -->`zahelan waram vudurul.`

::: details Show answer
`zahelan haram vudurul.`

z-Ahelan | h-RESIDUE | v-departure

RESIDUE covers the whole clause, so it goes on `/h/`. A `/w/` word applies only to the `/ɡ/` adjective right after it.
:::

## See also

- How you know: [Knowing](/knowing)
- Contrary to: [Contrary to a stance (`uom`)](/contrary-to#contrary-to-stance)
