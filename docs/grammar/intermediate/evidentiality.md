---
band: intermediate
checkpoint:
  path: 78
  status: exists
  setting: a press conference
  introduces: >-
    Channels after LIVE / MEMORY; evidence strength; hand depth (`th#N`); source `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}; forecasts (`blral`); the
    evidence clause (`blarl`); carrying a channel forward; deduction (`thanam`)
  notes: >-
    LIVE/MEMORY are Beginner on `knowing.md`. Holder is Intermediate on `holder.md`
movedFrom:
  - from: /knowing.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #evidentiality: 1 rejection, 5 overlay rows, 21 grammar row cites (src/grammar/)
- #evidence-strength: 14 overlay rows, 10 grammar row cites (src/grammar/)
- #hand-depth: 2 rejections, 1 pair-table rule, 18 grammar row cites (src/grammar/)
- #source: 7 grammar row cites (src/grammar/)
- #forecast: 14 grammar row cites (src/grammar/)
- #evidence-clause: 1 rejection, 1 interpreter class, 4 pair-table rules, 25 grammar row cites (src/grammar/)
- #carry-forward: 1 construction home, 1 rejection, 1 interpreter class, 3 pair-table rules, 14 boundary cells, 13 discourse slot cells, 29 grammar row cites (src/grammar/)
- #deduction: 17 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 1 grammar row cite (src/grammar/)
- #intermediate-pick-one: 3 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- evidentiality.md
-->

# How you know {#how-you-know}

English *apparently*, *I hear*, *according to Azozon*, *judging by*, and *it will rain* each rest a claim on some kind of evidence. Ageben names that evidence on one channel word, so the listener knows what your claim rests on. This page covers the seven channels, how strong your evidence is, how many hands a claim passed through, who or what it came from, forecasts, the fact that tells you a claim holds, how one channel covers the sentences after it, and deduction.

### Evidentiality {#evidentiality}
<a id="evidential"></a>
<a id="content-readings"></a>
<!-- Agent summary: seven channels, each a `/th/` stance word saying how you know; pick one. Direct (taught earlier): `thugem` LIVE, `thevum` MEMORY. Reasoned: `thubom` PATTERN (similar cases), `theyom` CLUES (clues about this case), `thanam` DEDUCED (must hold if the premises hold). Received: `thebam` REPORTED (someone said or wrote it; a document counts). Internal: `thabem` INTUITION (a gut sense). Same claim per channel: `zalazun thubom vezuvel.` / `zalazun theyom vezuvel.` / `zalazun thanam vezuvel.` Only LIVE and MEMORY place the event in time; another time on the other channels → a when-frame (time hinge, clock or date, signed offset on the channel); forecast = channel + later offset. Channel word alone = short reply (`yel zalazun varuyol. thebam.`). Heard it yourself → LIVE (`zalazun thugem vozuyel.`); told about it → REPORTED (`zalazun thebam vozuyel.`); hearing as an act = `/v/` verb. Nothing behind the claim → MAY; can't name the channel → leave the channel word out (knowing.md#when-unsure); a feeling ≠ INTUITION; what a schedule says → PLAN; a tale ≠ a report. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #evidentiality | rows 1f28489c3fac | prose d867ba3a5bcf | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/knowing/channels.ts)
form thevum = MEMORY | job memory | set overlay.evidential
form thevul = MEMORY.strong | job memoryStrong | set overlay.evidential
form thevur = MEMORY.weak | job memoryWeak | set overlay.evidential
form thugem = LIVE | job live | set overlay.evidential
form thugel = LIVE.strong | job liveStrong | set overlay.evidential
form thuger = LIVE.weak | job liveWeak | set overlay.evidential
form thubom = PATTERN | job pattern | set overlay.evidential
form thubol = PATTERN.strong | job patternStrong | set overlay.evidential
form thubor = PATTERN.weak | job patternWeak | set overlay.evidential
form theyom = CLUES | job clues | set overlay.evidential
form theyol = CLUES.strong | job cluesStrong | set overlay.evidential
form theyor = CLUES.weak | job cluesWeak | set overlay.evidential
form thanam = DEDUCED | job deduced | set overlay.evidential
form thanal = DEDUCED.strong | job deducedStrong | set overlay.evidential
form thanar = DEDUCED.weak | job deducedWeak | set overlay.evidential
form thebam = REPORTED | job reported | set overlay.evidential
form thebal = REPORTED.strong | job reportedStrong | set overlay.evidential
form thebar = REPORTED.weak | job reportedWeak | set overlay.evidential
form thabem = INTUITION | job intuition | set overlay.evidential
form thabel = INTUITION.strong | job intuitionStrong | set overlay.evidential
form thaber = INTUITION.weak | job intuitionWeak | set overlay.evidential
row overlay.evidential.stance | word | allowed | each member of overlay.evidential
  slot: th {overlay.evidential}
  reads: frame:stance | family stance | reach clause | key overlay:evidential:stance
  prefer: implied when absent: carried | realizer sourceOf
  solve: takes overlay:evidential:stance, lexReading:number:stance, carry:channel | no rule of its own
  solve: fn groundsOf
  solve: fn channelFacts | [source] source(Id, S) :- on(Id). [at] at(Id, When) :- on(Id).
  solve: takes overlay:evidential:stance | no rule of its own
  also cites: evidentiality.md#evidence-strength, review-intermediate.md#intermediate-pick-one, knowing.md#live-vs-memory, knowing.md#live-vs-memory, evidentiality.md#evidentiality, evidentiality.md#evidentiality, evidentiality.md#evidentiality, evidentiality.md#evidentiality, evidentiality.md#evidentiality, evidentiality.md#evidentiality, evidentiality.md#evidentiality, evidentiality.md#evidence-strength, evidentiality.md#evidence-strength, evidentiality.md#evidence-strength, evidentiality.md#evidence-strength, evidentiality.md#evidence-strength, evidentiality.md#evidence-strength, evidentiality.md#source, evidentiality.md#source, evidentiality.md#source, evidentiality.md#source, evidentiality.md#source, evidentiality.md#forecast, evidentiality.md#forecast, evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, evidentiality.md#deduction, evidentiality.md#deduction, knowing.md#live-vs-memory, evidentiality.md#evidence-clause, evidentiality.md#source, evidentiality.md#forecast, evidentiality.md#forecast, evidentiality.md#deduction, evidentiality.md#deduction
  accept: zazozon th{member} vowurol.
  teach: zalazun theyol vuvuvul. ; zalazun thebal vudurul. ; zalazun thubom vezuvel. ; zazozon thugem blugewel vowurol. ; yel zalazun varuyol. thebam. ; verulal thubol th+50. ; zalazun thebar th+99 vudurul. ; zalazun thebam blazozon vudurul. ; zalazun thugem blugewel vezuvel. ; zalazun thebam blazozon vezuyol bahelan. ; zalazun thebam threbal vudurul. ; zalazun thebam bleyel blar vudurul. yal zuwen vanam derl zar. ; yel thubom blral verulal. ; zezuyol wawethumel goyom thevum blrul. ; zalazun thebam vudurul thahum blarl zazozon vowurol. ; zalazun thebam vudurul thahum blarl zazozon thugem vowurol. ; thahum blarth zalazun vabuvul theyom. ; zazozon veduyol thanam thohem blarl zual gwozeduyol veduyol xam zazozon gwozeduyol. ; zazozon veduyol thanam thewum blarl zazozon gwozeduyol. ; zazozon veduyol vul thanam thohem blarl zazozon vezuvel.
row retiredChannelRoot | word | closed | rejects retiredChannelRoot
  slot: th !-n
  predicate: retiredChannelRoot (kept as code)
  decision: D-42
  advice: A record or document is REPORTED with the source in `/b/` (`zalazun thebam blazozon vudurul.`); footage is LIVE or MEMORY with the device in `/b/`, a schedule is PLAN, and a tale is NOTIONAL.
  also cites: evidentiality.md#evidentiality
  accept: zazozon thegen vowurol.
  reject: zazozon thegem vowurol.
-->

You already choose between [LIVE and MEMORY](/knowing#live-vs-memory): LIVE when the scene is in your senses as you speak, MEMORY when you remember sensing it. Five more channels complete the set, for a claim you know some other way: from similar cases, from clues about this case, from premises, from a report, or from a gut sense. With all seven you can report the same event seven ways, and each one says what your claim rests on.

The seven channels come in four kinds:

| Kind | Channels | You know it because |
|------|----------|---------------------|
| **Direct** (already taught) | LIVE, MEMORY | you sensed it yourself, now or earlier |
| **Reasoned** | PATTERN, CLUES, DEDUCED | you worked it out from similar cases, from clues about this case, or from premises it must follow from |
| **Received** | REPORTED | someone else said or wrote it |
| **Internal** | INTUITION | you have a sense you cannot fully spell out |

Each channel is one `/th/` word:

<!-- table-source: overlay@evidentiality.md#evidentiality+overlay@knowing.md#live-vs-memory complete -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`thugem`** | LIVE: firsthand, sensed now | *live* / *from the scene* | `ugel` *attest* | 👁️‍🗨️: sensing-and-saying while it is in view, in earshot, or on your skin |
| **`thevum`** | MEMORY: firsthand, remembered | *from memory* | `evul` *fishing* | 🎣: you pull something back |
| **`thubom`** | PATTERN: similar cases | *from the pattern* | `ubol` *paw-prints* | 🐾: cases left behind |
| **`theyom`** | CLUES: reasoned from clues about this case | *from the clues* / *apparently* | `eyol` *investigate* | 🕵️: you work the clues |
| **`thanam`** | DEDUCED: it must hold if the premises hold | *it follows* / *by deduction* | `anal` *book* | 📖: a book already holds what it says; a deduction reads out only what the premises hold |
| **`thebam`** | REPORTED: someone else said or wrote it | *so they say* / *according to…* | `ebal` *ear* | 👂: you take in what others pass on |
| **`thabem`** | INTUITION: a gut sense | *my gut says* | `abel` *heart* | ❤️: knowing you cannot fully spell out |

Under other role letters the channel roots are ordinary words (`vugel` *to attest*, `debal` *an ear*), and the *Same root as* column lists them to help you remember each channel.

Pick one channel for how you know. The three reasoned channels are the ones to learn to tell apart, so here is one claim on each of them. A pattern comes from other cases like this one, not from anything about this case:

> `zalazun thubom vezuvel.`
>
> z-Alazun | th-PATTERN | v-sleep
>
> "Alazun is asleep, going by the pattern." (Alazun sleeps at this hour every day)

Clues come from this case. Something in front of you points to the claim:

> `zalazun theyom vezuvel.`
>
> z-Alazun | th-CLUES | v-sleep
>
> "Alazun is asleep, apparently." (the light is off and the room is quiet)

A deduction claims more than either. You hold premises, and if they hold, the claim must hold too:

> `zalazun thanam vezuvel.`
>
> z-Alazun | th-DEDUCED | v-sleep
>
> "Alazun is asleep, it follows." (Alazun sleeps whenever the door is shut, and the door is shut)

The last two channels are for what you didn't work out: REPORTED for anything someone else said or wrote, and INTUITION for a sense you can't fully spell out. A document is REPORTED too: someone wrote it, so it reached you from someone else.

> `zalazun thebam varuyol.`
>
> z-Alazun | th-REPORTED | v-write
>
> "Alazun writes, so they say."

> `zalazun thabem vezuvel.`
>
> z-Alazun | th-INTUITION | v-sleep
>
> "Alazun is asleep, my gut says."

English *I hear* does not always mean REPORTED. When you hear the singing yourself, your evidence is what you heard, so the channel is LIVE, which covers every sense. REPORTED is for when someone told you about it.

> `zalazun thugem vozuyel.`
>
> z-Alazun | th-LIVE | v-sing
>
> "Alazun is singing, I can hear it."

> `zalazun thebam vozuyel.`
>
> z-Alazun | th-REPORTED | v-sing
>
> "Alazun is singing, so I hear."

LIVE and MEMORY also place the event in time: a LIVE claim is present, and a MEMORY claim is past. The other channels don't, so when a reasoned or reported event happened at another time, add a when-frame: [*before* / *after* / *while*](/dependents#time-hinges), a clock or date, or a time offset with a plus or minus sign on the channel. A claim that something will happen is a **forecast**: a channel plus a later offset, so a forecast always says how you know.

A channel word alone is a [short reply](/fill-ask-jobs#short-replies), as English *So I hear.* is. It backs the sentence before it with your evidence, so one word answers a yes/no question and says how you know.

> `yel zalazun varuyol. thebam.`
>
> y-question | z-Alazun | v-write . th-REPORTED
>
> "Does Alazun write?" "So I hear."

**For *could be* with nothing behind it, use:** [MAY](/knowing#may). English *I think* covers that case and the one where you have reasons: you worked it out, you heard it, or you sense it. When you have reasons, pick the channel for them instead. When you can't say which channel a claim reached you through, leave the channel word out: the sentence then doesn't say how you know ([when unsure](/knowing#when-unsure)).

**Compare with:** hearing a door is something you do, so it's an ordinary `/v/` verb. A feeling such as fear or hope is an [emotion compose](feelings.md#emotion-compose), while INTUITION is a way of knowing. Something a schedule says will happen is someone's [PLAN](/intention#plan-predict). A tale you tell for its own sake is an imagined scene, not a report of fact.

### Evidence strength {#evidence-strength}
<!-- Agent summary: ending on a channel = how strong the evidence is; test = what you could offer if asked *how do you know?* `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: you could show it (something checkable apart from you); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} fair evidence, good enough to go on, neither vivid nor faint: you could describe it; the form to use when unsure of the strength (knowing.md#when-unsure); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: you could only gesture at it. `zalazun thebal vudurul.` (reliable source) / `zalazun thebam vudurul.` / `zalazun thebar vudurul.` (rumor). Graded per channel: LIVE clarity of view (`thugel` / `thugem` / `thuger`), MEMORY vividness (`thevul` / `thevum` / `thevur`), PATTERN number and consistency of cases (`thubol` / `thubom` / `thubor`), CLUES strength of clues (`theyol` / `theyom` / `theyor`), DEDUCED how far you checked the steps, not the premises (`thanal` / `thanam` / `thanar`), REPORTED reliability of the source (`thebal` / `thebam` / `thebar`), INTUITION how well you can state the basis (`thabel` / `thabem` / `thaber`). LIVE, MEMORY `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = could narrate in fine detail; INTUITION `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = can say what it rests on. Same order as the settled-to-passing scale. Strength ≠ how sure you feel, ≠ likelihood (stance number: `verulal thubol th+50.`, `zalazun thebar th+99 vudurul.`), ≠ distance from the event (`th#N`). -->

English grades evidence with words like *clearly*, *a glimpse*, and *rumor has it*. In Ageben the ending on the channel word says how strong your evidence is. The endings are the [settled-to-passing scale](/knowing#settled-to-passing), read as evidence strength, with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} at the settled end, fair evidence in the middle, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} at the passing end. To choose the ending, ask what you could offer if someone asked *how do you know?*:

- `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: you could **show** it. You can hand over something checkable apart from you (the document, the clues, the source), and the hearer can weigh it themselves.
- `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: you could **describe** it. You can say what you saw, were told, or noticed, and the hearer takes your account on trust. This is **fair evidence**: good enough to go on, neither vivid nor faint.
- `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: you could only **gesture** at it. You can point toward it but cannot state it precisely, so a follow-up question would find little behind it.

`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the middle of the three and the likeliest strength, so use it when you're unsure how strong your evidence is ([when unsure](/knowing#when-unsure)). Here is one report at each strength, strongest first:

> `zalazun thebal vudurul.`
>
> z-Alazun | th-REPORTED.strong | v-departure
>
> "Alazun left, according to a reliable source."

> `zalazun thebam vudurul.`
>
> z-Alazun | th-REPORTED | v-departure
>
> "Alazun left, so they say."

> `zalazun thebar vudurul.`
>
> z-Alazun | th-REPORTED.weak | v-departure
>
> "Rumor has it Alazun left."

What counts as showing depends on the channel, so the table names what each channel grades.

<!-- table-source: overlay@evidentiality.md#evidence-strength column=3 -->
<!-- cheat-sheet: knowing-intending -->
| Channel | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled: show | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle: describe | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing: gesture |
|---------|-----------|--------------------|-----------------------|-----------------------|
| LIVE | clarity of view | `thugel` a clear, full view | `thugem` a fair view | `thuger` a glimpse |
| MEMORY | vividness of memory | `thevul` a vivid memory | `thevum` a fair memory | `thevur` a hazy memory |
| PATTERN | number and consistency of cases | `thubol` a well-established pattern | `thubom` a fair run of cases | `thubor` a few cases |
| CLUES | strength of clues | `theyol` strong clues | `theyom` fair clues | `theyor` a weak clue |
| DEDUCED | how far you checked the steps | `thanal` every step could be shown | `thanam` the premises and the rule could be named | `thanar` it seems to follow, steps unchecked |
| REPORTED | reliability of the source | `thebal` a reliable source or an authoritative document | `thebam` a fair source | `thebar` a rumor or an unofficial note |
| INTUITION | how well you can state the basis | `thabel` a strong gut sense | `thabem` a fair gut sense | `thaber` a faint hunch |

On three rows you have nothing to hand over, so *show* means something else there. A live view is gone once the moment passes, so for LIVE and MEMORY `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} means you could narrate it in fine detail.

> `zazozon thevul vowurol.`
>
> z-Azozon | th-MEMORY.strong | v-walk
>
> "Azozon walked, I remember it clearly."

INTUITION is private, so `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} means you can say what the sense rests on. On DEDUCED, the ending grades how far you checked the steps, not the premises. A step can be valid and still start from a false premise, so a deduction with every step checked can still be wrong.

Strength grades your evidence. It doesn't say how sure you feel or how likely the event is. Likelihood is a separate [stance number](number-roles.md#number-as-stance-by-marker), a percent such as `th+70`, so a strong pattern can still give middling odds, and a rumor can claim certainty:

> `verulal thubol th+50.`
>
> v-rain | th-PATTERN.strong | th-50-percent-likely
>
> "It's 50% likely that it rains, going by a well-established pattern."

> `zalazun thebar th+99 vudurul.`
>
> z-Alazun | th-REPORTED.weak | th-99-percent-likely | v-departure
>
> "Rumor has it that it's 99% likely Alazun left."

Strength is also not distance from the event. That is `th#N`, a count of the hands a claim passed through, so a compiled report that is several hands removed can still be `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.

### Second-hand and further (`th#N`) {#hand-depth}
<!-- Agent summary: `th#N` = stance number with the rank marker, before or after the channel with one reading, N from 2: *N-th hand* (`zalazun throdol thebam vudurul.` = `zalazun thebam throdol vudurul.`). Channel = the form the claim reached you in; number = how far that is from the event. `throdol` (`th#2`) = one step removed (told by someone who was there, or written by someone who asked them); `throgel` (`th#3`) = two steps removed (told by someone who was told, or compiled from reports): `zalazun thebam throdol vudurul.` vs `zalazun thebam throgel vudurul.` Alone (`zalazun throdol vudurul.`) = passed on to you, form unsaid. With REPORTED = a retelling, secondary source or lore; with PATTERN / CLUES / DEDUCED = cases / clues / premises known only from reports (`zalazun thanam throdol vudurul.` = must have left, from second-hand premises); with INTUITION = a gut sense formed from impressions known only from reports (`zalazun thabem throdol vudurul.`): unlike REPORTED, nobody passed on the claim itself. Counts hands on the evidence, never reasoning steps: own clues → plain CLUES, own premises → plain DEDUCED. Not used with LIVE or MEMORY (`thugem`, `thevum`): first-hand is a channel. Endings: `throgem` about N-th hand; `throger` the same depth as before; digitless `thror` under a question = *how many hands?* (`yel zalazun thebam thror vudurul.`, answered with a `th#N` word). `th_N` = which numbered source. Reliability of the source = the channel's ending (`thebal` / `thebar`), independent of depth. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hand-depth | rows 910180e68e8f | prose a0b5913c5fff | confirmed by agent 2026-12-22, prose unchanged
rows: 4 (src/grammar/knowing/channels.ts)
form evul / evum / evur | set parser.MEMORY_CHANNELS
form ugel / ugem / uger | set parser.LIVE_CHANNELS
row handDepth | word | closed | rejects handDepth
  slot: th family number body(markers ro, value ..1) ; th family number body(markers ro, digits 1.., !plain)
  decision: D-38
  advice: First-hand is a channel word (`thugem`, `thevum`); count the hands from 2 (`throdol`).
  also cites: evidentiality.md#hand-depth, evidentiality.md#hand-depth, evidentiality.md#hand-depth, evidentiality.md#hand-depth, number-roles.md#number-as-stance-by-marker, number-roles.md#number-as-stance-by-marker, number-roles.md#number-as-stance-by-marker
  accept: zazozon thebam throdol vowurol.
  teach: zalazun thebam throgel vudurul. ; zalazun thebal blunonal throdol vudurul. ; zalazun throdol thebam vudurul.
  reject: zazozon throbal vowurol.
row handDepth.digitless | word | open | rejects handDepth
  slot: th family number !-r body(markers ro, digits 0) ; th family number -r body(markers ro, digits 0, special)
  note: Digitless `th#` would say only *passed on to me*, with no depth, and no job has asked for that.
  advice: Give the count (`throdol`), or ask it with the blank `thror` under a question.
  also cites: evidentiality.md#hand-depth, evidentiality.md#hand-depth
  accept: zazozon thror vowurol.
  teach: yel zalazun thebam thror vudurul.
  reject: zazozon throl vowurol.
row handDepthChannel | partner | closed | rejects handDepthChannel
  slot: th {parser.MEMORY_CHANNELS}
  partner: both th family number body(markers ro) [forbidden, not adjacent] in mainClause
  decision: D-41
  advice: A first-hand channel needs no count: drop `th#N` (`zazozon thevum vowurol.`).
  also cites: evidentiality.md#hand-depth, evidentiality.md#hand-depth
  accept: zazozon thevum vowurol.
  teach: zalazun thanam throdol vudurul. ; zalazun thabem throdol vudurul.
  reject: zazozon thevum throdol vowurol.
row handDepthChannel.live | partner | closed | rejects handDepthChannel
  slot: th {parser.LIVE_CHANNELS}
  partner: both th family number body(markers ro) [forbidden, not adjacent] in mainClause
  decision: D-41
  advice: A first-hand channel needs no count: drop `th#N` (`zazozon thugem vowurol.`).
  also cites: evidentiality.md#hand-depth
  accept: zazozon thugem vowurol.
  reject: zazozon thugem throdol vowurol.
-->

English *second-hand*, *third-hand*, *a secondary source* and *a tertiary source* count the hands between the person who was there and you. A channel does not say that. To say it, add a [stance number](number-roles.md#number-as-stance-by-marker), a number word on `/th/`, with the rank marker, next to the channel: **`th#N`** (from 2) is *N-th hand*.

The channel says what form the claim reached you in, and the number says how far that is from the event. So `throdol` (`th#2`) is one step removed: told by someone who was there, or written by someone who asked them. `throgel` (`th#3`) is two steps removed: told by someone who was told, or compiled from reports. (cue: `o`{data-form=form.vowelSeries.back} is rank, the place in the chain)

> `zalazun thebam throdol vudurul.`
>
> z-Alazun | th-REPORTED | th-2nd-hand | v-departure
>
> "I heard second-hand that Alazun left."

> `zalazun thebam throgel vudurul.`
>
> z-Alazun | th-REPORTED | th-3rd-hand | v-departure
>
> "I heard third-hand that Alazun left."

The count goes before or after the channel, with one reading. English puts it first (*a second-hand report*), and so can you:

> `zalazun throdol thebam vudurul.`
>
> z-Alazun | th-2nd-hand | th-REPORTED | v-departure
>
> "I heard second-hand that Alazun left."

The count is separate from how reliable your source is, which is the ending on the channel. In the next sentence the newspaper is a reliable source, so the channel is `thebal`, and the article is still second-hand:

> `zalazun thebal blunonal throdol vudurul.`
>
> z-Alazun | [th-REPORTED.strong | bl-newspaper] | th-2nd-hand | v-departure
>
> "Alazun left, according to a newspaper article by someone who interviewed people who were there."

Alone, `th#N` says the claim was passed on to you, without saying in what form:

> `zalazun throdol vudurul.`
>
> z-Alazun | th-2nd-hand | v-departure
>
> "Alazun left, as it reached me second-hand."

With a channel beside it, you say the form too:

| Channel | With a number after it |
|---------|------------------------|
| REPORTED | a retelling, a secondary source, or lore passed down |
| PATTERN | cases you know only from reports |
| CLUES | clues you know only from reports |
| DEDUCED | premises you know only from reports |
| INTUITION | a gut sense formed from impressions you know only from reports |

The number counts the hands on the evidence, never the reasoning steps: a conclusion drawn from your own clues is plain CLUES, and a deduction from premises you saw yourself is plain DEDUCED.

> `zalazun thanam throdol vudurul.`
>
> z-Alazun | th-DEDUCED | th-2nd-hand | v-departure
>
> "Alazun must have left, going by premises I have second-hand."

With REPORTED and a number, someone passed the claim itself on to you. With INTUITION and a number, nobody told you the claim: your gut formed it from impressions that reached you through other people.

> `zalazun thabem throdol vudurul.`
>
> z-Alazun | th-INTUITION | th-2nd-hand | v-departure
>
> "My gut says Alazun left, going by what I have heard second-hand."

First-hand has no number, because that is a channel: `th#N` with LIVE or MEMORY (`thugem`, `thevum`) is not used.

The usual number endings apply: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} *about N-th hand* (`throgem`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with a digit *the same depth as before* (`throger`). Digitless `thror` under a question asks *how many hands?*, and the answer is a `th#N` word such as `throdol`:

> `yel zalazun thebam thror vudurul.`
>
> y-question | z-Alazun | th-REPORTED | th-which-place | v-departure
>
> "How many hands did the report that Alazun left pass through?"

**Compare with:** `th_N` names *which* numbered source the claim rests on; `th#N` counts *how many hands* it passed through. Reliability of the one source you heard from is the ending on the channel (`thebal` / `thebar`).

### Source (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after the channel) {#source}
<!-- Agent summary: source = who or what you got the claim from: a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun right after the channel, its host (`zalazun thebam blazozon vudurul.` = according to Azozon; `zalazun thugem blugewel vezuvel.` = going by the camera). Speaker or document on REPORTED; screen or recording on LIVE and MEMORY. `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after the channel = source; plain `b-`{data-form=form.roleLetter.extraNoun} = who receives (`zalazun thebam blazozon vezuyol bahelan.` = Alazun tells Ahelan, according to Azozon). The claim is still yours to pass on. Numbered footnote source = `th_N` (`zalazun thebam threbal vudurul.` = per source [1]). Unnamed source: `thebam bleyel blar` = according to some person, leaves open whether you hold the name back or lost track; say which in a sentence of its own with written `yal`, in your own voice (`zalazun thebam bleyel blar vudurul. yal zuwen vanam derl zar.` = I know who; with `vul` after `vanam` = I don't know who, a rumor). -->

English *according to Azozon* and *going by the camera* name who or what you got the claim from, its **source**. Put that noun in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the channel. A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word comes right after the word it belongs to, its [host](/clause#extra-nouns), and here the host is the channel.

> `zalazun thebam blazozon vudurul.`
>
> z-Alazun | [th-REPORTED | bl-Azozon] | v-departure
>
> "Alazun left, according to Azozon."

> `zalazun thugem blugewel vezuvel.`
>
> z-Alazun | [th-LIVE | bl-camera] | v-sleep
>
> "Alazun is asleep, going by the camera." (watching the feed now)

Because its host is the channel, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the source, not someone who receives anything. A receiver is a plain `b-`{data-form=form.roleLetter.extraNoun} word. In the next sentence `blazozon` comes right after the channel, so Azozon is your source, and `bahelan` goes with the verb, so Ahelan is the one who is told.

> `zalazun thebam blazozon vezuyol bahelan.`
>
> z-Alazun | [th-REPORTED | bl-Azozon] | v-tell | b-Ahelan
>
> "Alazun tells Ahelan, according to Azozon."

What that `/b/` does depends on what you put in it. A person or other noun is the source: a speaker or a document on REPORTED, a screen or a recording on LIVE and MEMORY.

**Compare with:** the source is where the claim came to you from; the claim is still yours to pass on. A numbered footnote source is `th_N`, a [label number on `/th/`](number-roles.md#number-as-stance-by-marker):

> `zalazun thebam threbal vudurul.`
>
> z-Alazun | th-REPORTED | th-per-source-1.spelled | v-departure
>
> "Alazun left, I heard, per source [1]."

To leave the source unnamed, say `thebam bleyel blar` (*according to some person*). That leaves open whether you are holding back who said it or have lost track, and the difference changes how far to trust the report. Say which in a sentence of its own, and write its `yal`: the written statement word puts that sentence in your own voice, so it is not taken as part of the report.

| Ageben | English |
|--------|---------|
| `zalazun thebam bleyel blar vudurul.` | *Alazun left, according to someone.* (says neither) |
| `zalazun thebam bleyel blar vudurul. yal zuwen vanam derl zar.` | *Alazun left, according to someone. I know who.* |
| `zalazun thebam bleyel blar vudurul. yal zuwen vanam vul derl zar.` | *Alazun left, according to someone. I don't know who.* (a rumor) |

> `zalazun thebam bleyel blar vudurul. yal zuwen vanam derl zar.`
>
> z-Alazun | [th-REPORTED | [bl-person | bl-something]] | v-departure . y-statement | z-speaker | v-knowledge | d-whether-clause | z-wh
>
> "Alazun left, according to someone. I know who."

### Forecasts (`blral`) {#forecast}
<!-- Agent summary: forecast = a claim that something will happen = channel + `blral` right after it in `/b/` (plus sign, no digits: some time after now); no *will* word. Always names what it rests on; a hunch → INTUITION: `thubom blral verulal.`, `zalazun thaber blral vudurul.` *Hopefully … will* = `theguyom` (your feeling) + the channel (what the forecast rests on): `zazozon theguyom thubom blral vowurol.` Opposite `blrul` = some time before now, a past claim with no measured amount (`thubom blrul verulal.` = it rained, going by the pattern). In a question the channel asks what the listener's answer rests on (`yel thubom blral verulal.`); they answer with that channel or name another; pick the one you expect them to have (`theyom` worked out from clues, `thebam` heard or read). On a feeling word (before `goyom`) the channel and offset date the stimulus, and on a feeling with no object a stimulus left unnamed; the feeling stays now (`zezuyol wawethumel goyom thevum blrul.`). PLAN `thagom` = what you intend, no channel (`zuwen thagom vudurul.`) vs forecast = a claim about the world (`zuwen thubom blral vudurul.`). Nothing behind it → MAY. -->

English *will* can make a forecast: a claim that something will happen. Ageben has no *will* word for this. Use a channel and put **`blral`** right after it in `/b/`: a number with a plus sign and no digits, meaning *some time after now*. Because a forecast needs a channel, it always says what it rests on; for a hunch, that channel is INTUITION.

> `thubom blral verulal.`
>
> [th-PATTERN | bl-later] | v-rain
>
> "It will rain, going by the pattern."

> `zalazun thaber blral vudurul.`
>
> z-Alazun | [th-INTUITION.weak | bl-later] | v-departure
>
> "I have a faint hunch Alazun will leave."

A forecast can carry your feeling about it too. [`theguyom`](/feelings#speaker-attitude) gives the feeling, and the channel still gives what the forecast rests on:

> `zazozon theguyom thubom blral vowurol.`
>
> z-Azozon | th-hope | [th-PATTERN | bl-later] | v-walk
>
> "Hopefully Azozon will walk, going by the pattern."

The opposite of `blral`, **`blrul`**, is *some time before now*, for a past claim with no measured amount. Put it where `blral` was in the first forecast, and the claim is about the past:

> `thubom blrul verulal.`
>
> [th-PATTERN | bl-earlier] | v-rain
>
> "It rained, going by the pattern."

<a id="forecast-question"></a>

In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one. Pick the channel you expect them to have: CLUES (`theyom`) when they would work it out from clues, REPORTED (`thebam`) when they would go by what they heard or read.

> `yel thubom blral verulal.`
>
> y-question | [th-PATTERN | bl-later] | v-rain
>
> "Will it rain, going by the pattern you see?"

On a [feeling](how-you-feel.md#feeling-word) (a sake word with an urge and a duration ending, before `goyom`), the channel and offset date the stimulus. On a [feeling with no object](how-you-feel.md#feeling-no-object), they date a stimulus you leave unnamed. The feeling itself stays now. In the next sentence you resent the dialogue now, and `thevum blrul` says the dialogue is over and you remember it:

> `zezuyol wawethumel goyom thevum blrul.`
>
> z-speech | [w-relatedness-unmet-modifiable-AIMED-SETTLED | g-stimulus] | [th-MEMORY | bl-earlier]
>
> "I resent the dialogue, which is over, and the feeling has settled in; I was there."

**Compare with:** [PLAN](/intention#plan-predict) (`thagom`) says what you intend to do. Your own intention needs no channel. A forecast is a claim about the world, so it needs one.

> `zuwen thagom vudurul.`
>
> z-speaker | th-plan-itinerary | v-departure
>
> "I plan to leave."

> `zuwen thubom blral vudurul.`
>
> z-speaker | [th-PATTERN | bl-later] | v-departure
>
> "I will leave, going by the pattern." (what you do in cases like this one)

*Could be* with nothing behind it is [MAY](/knowing#may), not a forecast.

### Evidence clause (`blarl`) {#evidence-clause}
<!-- Agent summary: grounds = the fact that tells you a claim holds (*judging by*, *going by*, *given that*). The three reasoned channels take grounds: `theyom` CLUES, `thubom` PATTERN, `thanam` DEDUCED, each with `blarl` as its `/b/`; the main sentence stops after `blarl` and the next sentence is the grounds: `zalazun vabuvul theyom blarl zazozon vozumul.` Grounds ≠ cause: `thahum blarl` = what made it happen (`zazozon vozumul thahum blarl zalazun vabuvul.`); condition = `thohem blarl` / `thebem blarl` / `thewum blarl`. Channel ending grades the grounds (`verulal theyol blarl zugalal gagulel.`); the claim must hold if the grounds do → DEDUCED. Forecast: keep the offset, `blarl` after it (`verulal thubol blral blarl zugalal gagulel.`): the pattern is what you go by, the grounds what you see now. Grounds are asserted; unsure → a channel inside the grounds clause (`zalazun vabuvul theyom blarl zazozon thugem vozumul.`). A channel backs the whole claim and is never under an attitude, surprise, sake on the clause (a sake word, or a feeling word for someone's sake), cause or condition: it backs the claim, is not part of it, so `zalazun vezuyol thebam thawetham.` = `zalazun vezuyol thawetham thebam.`; it covers the clause after a hinge's `blarl` too (`zalazun thebam vudurul thahum blarl zazozon vowurol.` = the leaving, the walking and the link are all hearsay); after *if* it backs the *if* as a whole; a channel inside that clause is about that part alone (`zalazun thebam vudurul thahum blarl zazozon thugem vowurol.`). MAY is part of the claim and keeps text order. Inferred and caused: `theyom thahum blarl` (usual), or a hinge with `blarth` first (`thahum blarth zalazun vabuvul theyom.`), same meaning. A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun after any channel = its source; no other channel takes `blarl`; no grounds → MAY. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #evidence-clause | rows fe8abceff3f5 | prose 790f7fd6e5a9 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/knowing/channels.ts)
form thevum = MEMORY | job memory | set overlay.evidential
form thevul = MEMORY.strong | job memoryStrong | set overlay.evidential
form thevur = MEMORY.weak | job memoryWeak | set overlay.evidential
form thugem = LIVE | job live | set overlay.evidential
form thugel = LIVE.strong | job liveStrong | set overlay.evidential
form thuger = LIVE.weak | job liveWeak | set overlay.evidential
form thubom = PATTERN | job pattern | set overlay.evidential
form thubol = PATTERN.strong | job patternStrong | set overlay.evidential
form thubor = PATTERN.weak | job patternWeak | set overlay.evidential
form theyom = CLUES | job clues | set overlay.evidential
form theyol = CLUES.strong | job cluesStrong | set overlay.evidential
form theyor = CLUES.weak | job cluesWeak | set overlay.evidential
form thanam = DEDUCED | job deduced | set overlay.evidential
form thanal = DEDUCED.strong | job deducedStrong | set overlay.evidential
form thanar = DEDUCED.weak | job deducedWeak | set overlay.evidential
form thebam = REPORTED | job reported | set overlay.evidential
form thebal = REPORTED.strong | job reportedStrong | set overlay.evidential
form thebar = REPORTED.weak | job reportedWeak | set overlay.evidential
form thabem = INTUITION | job intuition | set overlay.evidential
form thabel = INTUITION.strong | job intuitionStrong | set overlay.evidential
form thaber = INTUITION.weak | job intuitionWeak | set overlay.evidential
row stance.channel.grounds | predicate | allowed
  slot: th {overlay.evidential} ; b standIn
  reads: link | key slot:grounds
  prefer: slot grounds | realizer offsetGroundsOf
  predicate: hostedTerm (kept as code)
  solve: fn groundsOf
  also cites: evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, holder.md#what-the-holder-covers, holder.md#what-the-holder-covers, evidentiality.md#deduction, evidentiality.md#deduction, holder.md#what-the-holder-covers
  accept: zalazun vabuvul theyom blarl zazozon vozumul.
  teach: zalazun vabuvul theyom blarl zazozon vozumul. ; verulal theyol blarl zugalal gagulel. ; verulal thubol blral blarl zugalal gagulel. ; zalazun vabuvul theyom blarl zazozon thugem vozumul. ; zazozon veduyol thanam blarl zual gwozeduyol veduyol xam zazozon gwozeduyol. ; zalazun vabuvul theyomazozon blarl zahelan vozumul.
  reject: zalazun vabuvul thebam blarl zazozon vozumul.
row groundsChannel | predicate | allowed | rejects groundsChannel
  slot: th {overlay.evidential} ; b standIn
  predicate: enforceHostedStandIn (kept as code)
  also cites: evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, evidentiality.md#evidence-clause, stance-bars.md#ranking-a-kind, stance-bars.md#ranking-a-kind
  accept: zalazun vabuvul theyom blarl zazozon vozumul.
  teach: zalazun vabuvul theyom blarl zazozon vozumul. ; zanal theyom blarl zol garolem zanal gamezem.
  reject: zalazun vabuvul thebam blarl zazozon vozumul.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Backs or frames the claim](/clause#which-covers-which) · Carry: your later statements, until you write out the statement word · Doubling: [with another of its kind, the earlier covers the later](/clause#which-covers-which)*
<!-- /trait-badge -->

English *judging by*, *going by*, and *given that* name the **grounds** for a claim: the fact that tells you it holds. The three reasoned channels take grounds: CLUES (`theyom`, from clues), PATTERN (`thubom`, from cases that repeat) and DEDUCED (`thanam`, from premises). Each one takes `blarl` as its `/b/`. The main sentence stops after `blarl`, and the next sentence is the grounds, as in any [dependent clause](/dependents#dependent-clauses). That way one sentence holds the claim, the strength of your grounds, and the grounds themselves.

> `zalazun vabuvul theyom blarl zazozon vozumul.`
>
> z-Alazun | v-punch | [th-CLUES | bl-that-clause] | z-Azozon | v-scream
>
> "Alazun punched, judging by the fact that Azozon is screaming."

Grounds are not a cause. The screaming did not make Alazun punch; it is how you know the punch happened. With [`thahum blarl`](because-and-iff.md#choosing-a-hinge), *because*, the clause after `blarl` is what made the event happen, so the same two events go the other way around:

> `zazozon vozumul thahum blarl zalazun vabuvul.`
>
> z-Azozon | v-scream | [th-because | bl-that-clause] | z-Alazun | v-punch
>
> "Azozon screams because Alazun punches."

The `/th/` word that hosts `blarl` says what the clause after it is. After `thahum` it is the cause, after a condition hinge (`thohem` *if*, `thebem` *only if*, `thewum` *if and only if*) it is a condition, and after a reasoned channel it is your grounds.

<!-- cheat-sheet: knowing-intending -->
| You say | The clause after `blarl` is | Form |
|---------|----------------------------|------|
| what made it happen | the cause | `thahum blarl` |
| what has to hold for it to happen | the condition | `thohem blarl` / `thebem blarl` / `thewum blarl` |
| how you know it happened | your grounds | `theyom blarl` / `thubom blarl` / `thanam blarl` |

The ending on the channel grades the grounds ([evidence strength](#evidence-strength), what you could offer if asked how you know): `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for strong clues or a well-established pattern, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for fair grounds, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for a weak clue or a few cases. Strong clues still fall short of a proof: when the claim must hold if the grounds do, use DEDUCED.

> `verulal theyol blarl zugalal gagulel.`
>
> v-rain | [th-CLUES.strong | bl-that-clause] | z-cloud | g-gray
>
> "It is raining, judging by the gray clouds." (strong clues)

For a forecast, keep the [offset](#forecast) `blral` and put `blarl` after it. With PATTERN, the pattern is what you go by, and the grounds clause says what you see now.

> `verulal thubol blral blarl zugalal gagulel.`
>
> v-rain | [th-PATTERN.strong | [bl-later | bl-that-clause]] | z-cloud | g-gray
>
> "It will rain, going by the well-established pattern, given the gray clouds."

You assert the grounds, the way you assert a cause. If you are not sure of them, say so inside the grounds clause with its own channel:

> `zalazun vabuvul theyom blarl zazozon thugem vozumul.`
>
> z-Alazun | v-punch | [th-CLUES | bl-that-clause] | z-Azozon | th-LIVE | v-scream
>
> "Alazun punched, judging by the fact that Azozon is screaming, which I can hear."

A channel is not part of what you claim, only what backs it. That's why it is never under your feeling, your surprise, a sake or a cause: with an [attitude](feelings.md#speaker-attitude), a word of surprise, a [sake](for-a-sake.md#whose-stake) on the clause (a sake word, or a feeling word for someone's sake), or a cause or condition anywhere in the sentence, the channel still says how you know the whole claim. [MAY](/knowing#may) is different. It is part of the claim, so it keeps [text order](/clause#which-covers-which), where the earlier word covers the later.

Here the channel comes before a sake word on the clause and then after it, and both sentences mean the same:

> `zalazun vezuyol thebam thawetham.`
>
> z-Alazun | v-tell | th-REPORTED | th-relatedness-met-for-a-while
>
> "I hear Alazun is talking, and that helps me feel connected for a while."

> `zalazun vezuyol thawetham thebam.`
>
> z-Alazun | v-tell | th-relatedness-met-for-a-while | th-REPORTED
>
> "I hear Alazun is talking, and that helps me feel connected for a while."

The channel covers everything the sentence claims, and the clause after a hinge's `blarl` is part of that:

> `zalazun thebam vudurul thahum blarl zazozon vowurol.`
>
> z-Alazun | th-REPORTED | v-departure | [th-because | bl-that-clause] | z-Azozon | v-walk
>
> "I hear Alazun left because Azozon walked." (the leaving, the walking and the link between them are all what you heard)

A condition after `thohem blarl` is not claimed on its own, so there the channel backs the *if* as a whole. A channel inside the clause after `blarl` is about that part alone, and the main channel still covers the rest:

> `zalazun thebam vudurul thahum blarl zazozon thugem vowurol.`
>
> z-Alazun | th-REPORTED | v-departure | [th-because | bl-that-clause] | z-Azozon | th-LIVE | v-walk
>
> "I hear Alazun left because Azozon is walking, which I can see."

To say both that you inferred it and that it was caused, use a channel and a cause or condition word in one sentence: `theyom thahum blarl`. A hinge with `blarth` may come first instead (`thahum blarth zalazun vabuvul theyom.` *so Alazun punched, judging by clues*). Both orders mean the same, and the channel first is the usual one.

**Compare with:** a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun after any channel is its [source](#source), who or what the claim came from (`thebam blazozon` *according to Azozon*), and no other channel takes `blarl`. *Could be* with no grounds is [MAY](/knowing#may).

### Carrying a channel forward {#carry-forward}
<!-- Agent summary: frame = a channel on your claim that your later claims with no channel keep; a channel's frame is a ground frame (later statements keep it, a question skips it): `zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel.` (all three are what you heard). The frame is yours: it covers only your own claims; another speaker's reply neither inherits nor ends it. Takes it: your statements with no channel, also after a call, an interjection or an answer word (`yaol zalazun veruvol`); it covers everything the statement claims (every member of a clause join, inner sentences, scope islands). Neither takes nor ends it: a question (its channel asks about the listener's grounds), a command / request / prohibition (not a claim), a sentence that only plans, wants or decides, a greeting. An order takes one channel, REPORTED (`yol vowurol thebam.` = someone else's order, passed on; a hand count may follow), which neither starts nor ends a frame; to soften an order use a soft act word. Attitude or feeling about a claim: the claim stays under the frame, the feeling is yours (`zalazun thebam vudurul. zalazun thonumum veruvol.`). Not ended by a new topic or a return to one, sentence linkers, clause joins, asides, MAY. A channel starts or ends a frame only on the main clause; inside a dependent or on one join member it is about that part alone. Four enders: any new channel (`zalazun thebam vudurul. zalazun thugem veruvol. zalazun vozuyel.`); written `yal` / `yam` / `yar` before a body = your own voice (`zalazun thebam vudurul. yal zalazun vezuvel.`), in stacked acts only as the first word (`yal yel` ends it, `yel yal` does not), never inside an aside; `xavedam` *by the way* (name the channel again to go back); a goodbye (your own name again, or a departure bid such as `azozoxun.` after `azozon.`), which ends every speaker's frame (`azozon. zalazun thebam vudurul. azozoxun. zalazun veruvol.`: the running is not under the report). A quote keeps its speaker's frame; yours resumes after it. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #carry-forward | rows 4e30e7c5c81a | prose f9ce5a1c0586 | confirmed by agent 2026-12-22, prose changed
rows: 2 (src/grammar/knowing/channels.ts)
form thevum = MEMORY | job memory | set overlay.evidential
form thevul = MEMORY.strong | job memoryStrong | set overlay.evidential
form thevur = MEMORY.weak | job memoryWeak | set overlay.evidential
form thugem = LIVE | job live | set overlay.evidential
form thugel = LIVE.strong | job liveStrong | set overlay.evidential
form thuger = LIVE.weak | job liveWeak | set overlay.evidential
form thubom = PATTERN | job pattern | set overlay.evidential
form thubol = PATTERN.strong | job patternStrong | set overlay.evidential
form thubor = PATTERN.weak | job patternWeak | set overlay.evidential
form theyom = CLUES | job clues | set overlay.evidential
form theyol = CLUES.strong | job cluesStrong | set overlay.evidential
form theyor = CLUES.weak | job cluesWeak | set overlay.evidential
form thanam = DEDUCED | job deduced | set overlay.evidential
form thanal = DEDUCED.strong | job deducedStrong | set overlay.evidential
form thanar = DEDUCED.weak | job deducedWeak | set overlay.evidential
form thebam = REPORTED | job reported | set overlay.evidential
form thebal = REPORTED.strong | job reportedStrong | set overlay.evidential
form thebar = REPORTED.weak | job reportedWeak | set overlay.evidential
form thabem = INTUITION | job intuition | set overlay.evidential
form thabel = INTUITION.strong | job intuitionStrong | set overlay.evidential
form thaber = INTUITION.weak | job intuitionWeak | set overlay.evidential
row resolve.carry.channel | binding | allowed
  slot: th {overlay.evidential} ; th holder on evidential +x
  depends on: priorSentence
  reads: link | key carry:channel
  also cites: evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#carry-forward, evidentiality.md#deduction, evidentiality.md#deduction
  accept: zazozon thebam vowurol. xalazun zalen vehohel.
  teach: zazozon thebam vowurol. xalazun zalen vehohel. ; zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel. ; zalazun thebam vudurul. yel zalazun veruvol. zalazun vozuyel. ; zalazun thebam vudurul. zuwen thagom vowurol. zalazun veruvol. ; zalazun thebam vudurul. zalazun thonumum veruvol. ; zalazun thebam vudurul. zalazun thugem veruvol. zalazun vozuyel. ; zalazun thebam vudurul. yal zalazun vezuvel. ; zalazun thebam vudurul. yal yel zar vegemal. ; zalazun thebam vudurul. xavedam zalazun vezuvel.
row directiveChannel | predicate | closed | rejects directiveChannel
  slot: th {overlay.evidential}
  predicate: enforceDirectiveRemarks (kept as code)
  decision: D-77
  advice: An order is not a claim: soften it with the act word, and use REPORTED only for an order you pass on (`yol vowurol thebam.`).
  also cites: evidentiality.md#carry-forward, evidentiality.md#carry-forward
  accept: yol vowurol thebam.
  teach: yol vowurol thebam.
  reject: yol vowurol thugem.
-->

English tells a story with one *they say* or *I remember* at the start, and every sentence after it rests on the same ground. Ageben does the same. Once you put a channel on a claim, your later claims with no channel keep it. That channel is your **frame**: you name it once, then keep talking. A channel is the ground your claim rests on, so its frame is a **ground frame**: your later statements keep it, but a question skips it, as this section shows.

> `zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel.`
>
> z-Alazun | th-REPORTED | v-departure . z-Alazun | v-run . z-Alazun | v-sing
>
> "Alazun left, so they say. Alazun ran. Alazun sang." (all three are what you heard)

Each sentence after the first does one of three things: it takes the frame, it neither takes nor ends it, or it ends it.

Your statements with no channel of their own take the frame, including a statement after a call, an interjection, or an answer word (`yaol zalazun veruvol` *yes, Alazun ran* keeps your frame). The frame is yours. It covers only your own claims, and someone else who replies never inherits it. Their reply does not end it either: when you go on telling, your frame is still in force.

A [question](/questions#question) does not take the frame, because a channel in a question asks about the listener's grounds, as it does in a [forecast question](#forecast-question). A command, request, or prohibition does not take it, because it is not a claim. Neither ends the frame, so your next statement picks it up again.

> `zalazun thebam vudurul. yel zalazun veruvol. zalazun vozuyel.`
>
> z-Alazun | th-REPORTED | v-departure . y-question | z-Alazun | v-run . z-Alazun | v-sing
>
> "Alazun left, so they say. Did Alazun run? Alazun sang." (the singing is hearsay too)

A command, request, or prohibition takes one channel, REPORTED: the order is someone else's, and you pass it on. A [hand count](#hand-depth) says how many hands it passed through. A REPORTED order does not start a frame or end yours. Every other channel has no reading on an order. To make an order gentler, use a [soft act word](/firm-soft#firm-or-soft-act) instead.

> `yol vowurol thebam.`
>
> y-command | v-walk | th-REPORTED
>
> "I'm told you should walk." (the order is someone else's)

The frame says how you learned a claim, so it never covers your own [stance](/clause#stance-th). A sentence that only plans, wants, or decides claims nothing, and neither does a [greeting](word-endings.md#greeting). Each takes no frame and does not end it.

> `zalazun thebam vudurul. zuwen thagom vowurol. zalazun veruvol.`
>
> z-Alazun | th-REPORTED | v-departure . z-speaker | th-plan-itinerary | v-walk . z-Alazun | v-run
>
> "Alazun left, so they say. I plan to walk. Alazun ran." (the plan is yours; the running is hearsay)

An [attitude or a feeling](feelings.md#speaker-attitude) about a claim leaves the claim under the frame, and the feeling stays yours, outside it.

> `zalazun thebam vudurul. zalazun thonumum veruvol.`
>
> z-Alazun | th-REPORTED | v-departure . z-Alazun | th-hostility | v-run
>
> "Alazun left, so they say. I'm angry that, so they say, Alazun ran." (the running is hearsay; the anger is yours)

A story moves from one person to the next, and the frame stays in force. It is not ended by a new [topic](topic.md#topic) or a return to one, the [sentence linkers](sentence-linkers.md#sentence-linkers) (*therefore*, *however*, *meanwhile*, *next*, *but*), clause joins, asides, or MAY.

> `zazozon thebam vowurol. xalazun zalen vehohel.`
>
> z-Azozon | th-REPORTED | v-walk . x-Alazun | z-TOPIC | v-sit
>
> "Azozon walked, so they say. Now, about Alazun: Alazun sat." (the sitting is hearsay too)

A channel starts or ends a frame only on the sentence's main clause. A channel inside a [dependent](/dependents#dependent-clauses) or on one member of a [clause join](/joins#clause-joins) is about that part alone. A frame that carries into a later statement covers everything that statement claims: every member of a clause join and, like a channel on its main clause, the inner sentences and [scope islands](scope-islands.md#scope-islands) inside it, as parts of that claim.

Four things end the frame:

- A new frame: any channel replaces it.
- The statement word, written out: `yal` (or `yam` / `yar`) before a body says you are back in your own voice, with no frame. It is the one place where writing the usually silent [statement word](/firm-soft#firm-or-soft-act) changes the meaning. In [two stacked act words](more-turn-words.md#stacked-acts), it counts only as the first word, the act you really do: a rhetorical `yal yel` is your own claim and ends the frame, but a quiz `yel yal` does not. A `yal` inside an [aside](/spans#asides-th) does not end it either: it is the aside's own act word.
- **`xavedam`** *by the way*: a digression leaves what you were telling. To go back, name the channel again.
- A [goodbye](word-endings.md#greeting), which ends the conversation: your own name said again, or a [departure bid](conversation-length.md#conversation-length). Whoever says it, a goodbye ends every speaker's frame, yours included.

Here Azozon greets, passes on a report, and leaves with a departure bid. The last sentence starts a new conversation, so it is not under the report:

> `azozon. zalazun thebam vudurul. azozoxun. zalazun veruvol.`
>
> Azozon . z-Alazun | th-REPORTED | v-departure . Azozon-passing . z-Alazun | v-run
>
> "Hello. Alazun left, so they say. I'm leaving now. Alazun ran." (said by Azozon; the running is not hearsay)

Here is the opening story again with a new channel on its second sentence. The third sentence now takes the new frame:

> `zalazun thebam vudurul. zalazun thugem veruvol. zalazun vozuyel.`
>
> z-Alazun | th-REPORTED | v-departure . z-Alazun | th-LIVE | v-run . z-Alazun | v-sing
>
> "Alazun left, so they say. Alazun is running, I can see it. Alazun is singing." (the singing is what you sense now)

A written `yal` ends the frame without starting a new one:

> `zalazun thebam vudurul. yal zalazun vezuvel.`
>
> z-Alazun | th-REPORTED | v-departure . y-statement | z-Alazun | v-sleep
>
> "Alazun left, so they say. Alazun is asleep." (the second claim no longer rests on the report)

> `zalazun thebam vudurul. yal yel zar vegemal.`
>
> z-Alazun | th-REPORTED | v-departure . y-statement | y-question | z-wh | v-care
>
> "Alazun left, so they say. Who cares?" (your own claim; the report no longer carries)

So does `xavedam`:

> `zalazun thebam vudurul. xavedam zalazun vezuvel.`
>
> z-Alazun | th-REPORTED | v-departure . x-by-the-way | z-Alazun | v-sleep
>
> "Alazun left, so they say. By the way, Alazun is asleep." (the second claim no longer rests on the report)

A [quote](/spans#writing) keeps its speaker's frame: nothing carries into it from outside, and your own frame resumes after it.

### Deduction (`thanam`) {#deduction}
<a id="deduced"></a>
<!-- Agent summary: DEDUCED `thanam` on the conclusion + the premises after `blarl` (an evidence clause) = *P, so Q*: if the premises hold, the conclusion must hold; you assert both: `zazozon veduyol thanam blarl zual gwozeduyol veduyol xam zazozon gwozeduyol.` Several premises → a clause join; a join after `blarl` stays in the dependent, so every premise is grounds. A hinge between the channel and `blarl` = you assert only the link: `thanam thohem blarl` = *Q follows from P*, premises not claimed; `thanam thewum blarl` = the link both ways, *P and Q come to the same thing*; Q denied with `vul`, then `thanam thohem blarl` = *P rules out Q*, only that P and Q cannot both hold. Ending = how far you checked the steps: `thanal` could write out every step, `thanam` could name the premises and the rule, `thanar` only seems to follow. Premises first → open the conclusion with the linker `xahol` *it follows that*; it reaches back one sentence, so join every premise into that sentence (`zual gwozeduyol veduyol xam zazozon gwozeduyol. xahol zazozon veduyol.`); a linker is not a channel, so the conclusion keeps your frame. Strong clues (`theyol`) can fail with every clue true; a deduction fails only if a premise does. `thahum` = what made it happen; a deduction = what must be true. -->

English *it follows that*, *P, so Q* and *by deduction* claim more than good evidence: if the premises hold, the conclusion must hold. Put DEDUCED (`thanam`) on the conclusion and the premises after `blarl`, as in any [evidence clause](#evidence-clause), where the sentence after `blarl` is your grounds. Join several premises with a [clause join](/joins#clause-joins); a join after `blarl` stays in the dependent, so every premise is grounds. You assert the premises and the conclusion.

> `zazozon veduyol thanam blarl zual gwozeduyol veduyol xam zazozon gwozeduyol.`
>
> z-Azozon | v-teach | [th-DEDUCED | bl-that-clause] | [[z-everything | g-role-agent-teach] | v-teach | x-and.open | z-Azozon | g-role-agent-teach]
>
> "Azozon teaches, since every teacher teaches and Azozon is a teacher."

To claim only that the conclusion follows, put a [hinge](because-and-iff.md#choosing-a-hinge) between the channel and `blarl`. The hinge is the ordinary *if*, `thohem`: the premises are enough for the conclusion, and you do not claim them. DEDUCED says you know that link by deduction, and the link is all you assert.

> `zazozon veduyol thanam thohem blarl zual gwozeduyol veduyol xam zazozon gwozeduyol.`
>
> z-Azozon | v-teach | th-DEDUCED | [th-if | bl-that-clause] | [[z-everything | g-role-agent-teach] | v-teach | x-and.open | z-Azozon | g-role-agent-teach]
>
> "If every teacher teaches and Azozon is a teacher, it follows that Azozon teaches."

The table lists what you can claim this way, with Q for the conclusion and P for the premises:

<!-- cheat-sheet: knowing-intending -->
| You claim | Form | You assert |
|-----------|------|------------|
| *P, so Q* | Q `thanam blarl` P | P and Q |
| *Q follows from P* | Q `thanam thohem blarl` P | only the link |
| *P and Q come to the same thing* | Q `thanam thewum blarl` P | only the link, both ways |
| *P rules out Q* | Q denied with `vul`, then `thanam thohem blarl` P | only that P and Q cannot both hold |

The last two rows are small changes to the *if* sentence. With `thewum` *if and only if* as the hinge, the link runs both ways: `zazozon veduyol thanam thewum blarl zazozon gwozeduyol.` *Azozon teaches if and only if Azozon is a teacher, by deduction.* With `vul` after the verb of the conclusion, the premises rule the conclusion out: `zazozon veduyol vul thanam thohem blarl zazozon vezuvel.` *If Azozon is asleep, it follows that Azozon does not teach.*

The ending grades how far you checked the steps ([evidence strength](#evidence-strength)): `thanal` when you could write out every step, `thanam` when you could name the premises and the rule, `thanar` when it only seems to follow.

When the premises come first, open the conclusion with the linker `xahol` *it follows that* ([sentence linkers](sentence-linkers.md#sentence-linkers)). It reaches back to the one sentence before it, so join every premise into that sentence.

> `zual gwozeduyol veduyol xam zazozon gwozeduyol. xahol zazozon veduyol.`
>
> [[z-everything | g-role-agent-teach] | v-teach | x-and.open | z-Azozon | g-role-agent-teach] . x-it-follows | z-Azozon | v-teach
>
> "Every teacher teaches, and Azozon is a teacher. It follows that Azozon teaches."

A linker is not a channel, so the conclusion keeps your [frame](#carry-forward), the channel your earlier claim set: a deduction from a report is still REPORTED.

**Compare with:** strong clues (`theyol`) make a claim likely, but it can still fail with every clue true: the clouds can be gray and no rain fall. A deduction cannot fail unless a premise does. *Because* (`thahum`) says what made it happen; a deduction says only what must be true.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a press conference

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *cloud* | `ugalal` | ☁️ |
| *gray* | `agulel` | 🩶 |
| *radio* | `arowel` | 📻 |
| *PATTERN* | `thubom` | 🐾 from *paw-prints*: a trail of cases |
| *CLUES* | `theyom` | 🕵️ from *investigate*: worked out from clues |
| *DEDUCED* | `thanam` | 📖 from *book*: read out of the premises |
| *REPORTED* | `thebam` | 👂 from *ear*: someone said so |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *MEMORY* | `thevum` |
| *rain* | `erulal` |
| *tell* | `vezuyol` |
| *see* | `vayebel` |
| *scream* | `vozumul` |
| *punch* | `vabuvul` |
| *sleep* | `vezuvel` |
| *presence* | `vuzuvem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *I heard third-hand that Alazun screams.*

::: details Show answer
`zalazun thebam throgel vozumul.`

z-Alazun | th-REPORTED | th-3rd-hand | v-scream
:::

**2.** *Going by a well-established pattern, Azozon will tell Ahelan.*

::: details Show answer
`zazozon thubol blral vezuyol bahelan.`

z-Azozon | [th-PATTERN.strong | bl-later] | v-tell | b-Ahelan
:::

**3.** *I remember Azozon saw rain.*

::: details Show answer
`zazozon thevum derulal vayebel.`

z-Azozon | th-MEMORY | d-rain | v-see
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun thevum darowel vayebel. yal zalazun vezuvel.`

::: details Show answer
z-Alazun | th-MEMORY | d-radio | v-see . y-statement | z-Alazun | v-sleep

*Alazun saw a radio, as I remember. Alazun is asleep.* (the second claim does not rest on memory)
:::

**2.** `verulal thubol blral blarl zugalal gagulel.`

::: details Show answer
v-rain | [th-PATTERN.strong | [bl-later | bl-that-clause]] | z-cloud | g-gray

*It will rain, going by the well-established pattern, given the gray clouds.*
:::

**3.** `zahelan thebam vezuvel.`

::: details Show answer
z-Ahelan | th-REPORTED | v-sleep

*Ahelan is asleep, so they say.*
:::

**4.** `zazozon thanam throdol vezuyol bahelan.`

::: details Show answer
z-Azozon | th-DEDUCED | th-2nd-hand | v-tell | b-Ahelan

*Azozon must have told Ahelan, going by facts I only heard from someone who was there.*
:::

**5.** `zahelan thebam vezuyol bazozon. zahelan vozumul.`

::: details Show answer
z-Ahelan | th-REPORTED | v-tell | b-Azozon . z-Ahelan | v-scream

*Ahelan told Azozon, so they say. Ahelan screamed.* (the scream is hearsay too)
:::

#### Pick one {#intermediate-pick-one}

**1.** *There are gray clouds, and there is rain if there are gray clouds; so there is rain, and you could write out every step.* `zerulal vuzuvem thanal blarl zugalal gagulel xam zerulal gohem blugalal gagulel.` or `zerulal vuzuvem thanam blarl zugalal gagulel xam zerulal gohem blugalal gagulel.`

::: details Show answer
`zerulal vuzuvem thanal blarl zugalal gagulel xam zerulal gohem blugalal gagulel.`

z-rain | v-exist | [th-DEDUCED.strong | bl-that-clause] | [z-cloud | g-gray | x-and.open | z-rain | [g-if | [bl-cloud | g-gray]]]

DEDUCED with **-l** means you could show every step; **-m** means you could name the premises and the rule.
:::

**2.** *Ahelan must be asleep: I worked it out in two steps from facts I saw myself.* `zahelan thanam vezuvel.` or `zahelan thanam throdol vezuvel.`

::: details Show answer
`zahelan thanam vezuvel.`

z-Ahelan | th-DEDUCED | v-sleep

You saw the premises yourself, so DEDUCED stands alone. **`throdol`** counts the hands the facts passed through before reaching you, never the steps of your reasoning.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Alazun punched, judging by the fact that Azozon screams.* <!-- lint: error -->`zalazun vabuvul thahum barl zazozon vozumul.`

::: details Show answer
`zalazun vabuvul theyom blarl zazozon vozumul.`

z-Alazun | v-punch | [th-CLUES | bl-that-clause] | z-Azozon | v-scream

The scream is your evidence, so it goes after CLUES; **`thahum`** would make the scream the cause of the punch.
:::
