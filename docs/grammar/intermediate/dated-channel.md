---
band: intermediate
checkpoint:
  path: 96
  status: exists
  setting: a night desk
  introduces: Dated channel; signed offset; now and today
  notes: >-
    Mood on one adjective is Advanced on `mood-on-one-adjective.md`. *Just* / *about to* / *soon* / *recently* (`blruwul`,
    `blrawul`, `blrawum`, `blruwum`) are Advanced on `special-values.md`. Top up the existing checkpoint: its four
    hair-amount items moved off with the text to `special-values.md` (not placed yet), so it is short of English →
    Ageben and Ageben → English items and has no Pick one; Review keeps *camera* and *see*, now unused
movedFrom:
  - from: /dated-channel.html#dated-channel
    to: counting-from-now
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #dated-channel-sitting: 1 grammar row cite (src/grammar/)
- #counting-from-now: 5 rejections, 1 discourse slot cell, 46 grammar row cites (src/grammar/)
- #now: 9 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- dated-channel.md
-->

# Dated channel {#dated-channel-sitting}

English counts time from now (*three hours ago*, *in three hours*); in Ageben you put that amount of time right after the word that says how you know, so a dated claim always says how you know it. For *now* and *today*, that amount is zero.

### Counting time from now {#counting-from-now}
<!-- Agent summary: offset = a time measure phrase in `/b/` right after a channel word: how far the event is from now. Signed: `-` earlier (`grugel`), `+` later (`gragel`): `zalazun thebam blugorum grugel vudurul.` = left three hours ago vs `zalazun thebam blugorum gragel vudurul.` = leaves in three hours. Dates the event, not the moment you learned about it. Any other noun in that `/b/` = the source (`zalazun thebam blazozon vudurul.`); a noun with a rank after it is a source too, no offset (`thebam blugorum grogel` = according to the third hour). No bare *ago* word → a dated claim always says how you know it. One time rule: each word has a time (MEMORY past, LIVE now, PLAN later, the other channels free); an offset may not go against the word's own time, and zero has no sign; the table glosses it. Sign per channel: `thevum` MEMORY `-` only; `thugem` LIVE only zero (a redundant *right now*); `thubom` PATTERN either (`-` it happened then, if the pattern held; `+` it will, if the pattern holds); `theyom` CLUES, `thanam` DEDUCED, `thebam` REPORTED, `thabem` INTUITION either; PLAN `thagom` `+` only (`zuwen thagom blazurom grabal vudurul.`). Wrong sign on a one-way word = not a sentence. A carried channel keeps its offset → the bare sentences after it happen then too; a new offset sets a new time. Time hinge (`harum`, `huvahum`, `habam`, `halam`, `herom`) with a signed measure in its `/b/` counts from now too; no channel needed on the hinge, but its clause must be a command, request, prohibition or plan, or carry a channel of its own (a carried one does not count): `yol vuhamum zawan harum blazurom grabal.`, `zazozon thebam vowurol harum blazurom grabal.`; an absolute date in the hinge (`harum bl_#22,7`) needs none of this. A channel as a comparison bar takes the same offset, which dates the bar (`zazozon thevum blazurom grubal zol guzemel.` = sleepier than yesterday). Absolute clock or date (`h_#22,7`) dates the event with no channel; Offset from now only on a channel word, PLAN, a stance as-of, or a time hinge with its warrant (WANT's bar and a price keep theirs, by their own pages); on any other stance word (RESIDUE, FORMER, MAY, NOTIONAL, MIRATIVE, a sake, say or condition word) = not a sentence → offset on a channel beside it (`zazozon thomam thebam blugorum grugel vowurol.`). A date in the offset's place (`thebam bl_#22,7`) dates the event and the channel still says how you know: no sign, the sign rules do not apply. It goes after any channel word and after PLAN (`zuwen thagom bl_#22,7 vudurul.` dates the planned act), and after MAY or NOTIONAL, where it dates the event (`zazozon thomam bl_#22,7 vowurol.`); RESIDUE, FORMER and the other stance words take none (a time hinge, an as-of word and WANT keep theirs) → date the event with a time hinge or `h_#22,7` (`zazozon vowurol harum bl_#22,7.`); after LIVE the date is today's (`zazozon thugem bl_#22,7 vowurol.`). After `uom` and a channel or PLAN, an offset or a date still dates the event, under the channel's own sign rule (`zazozon vowurol uom thevum blazurom grubal.` = Azozon walked yesterday, contrary to what I remember). Digitless `blrel` = at some date or time. A weekday or month (a rank on a noun) would be a source there → a time hinge instead (`zazozon thebam vowurol herom blolerom grobal.` = I hear Azozon walks on Monday). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #counting-from-now | rows 8eef868ac9cb | prose 98882d02a9a8 | confirmed by agent 2026-12-22, prose unchanged
rows: 8 (src/grammar/knowing/core.ts)
form evul / evum / evur | set parser.MEMORY_CHANNELS
form ugel / ugem / uger | set parser.LIVE_CHANNELS
form thagor = plan-sketch | job planSketch | set overlay.plan
form thagom = plan-itinerary | job planItinerary | set overlay.plan
form thagol = plan-atlas | job planAtlas | set overlay.plan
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
form after / before / by / until / while | set parser.ENFORCE_TIME_HINGES
row channelOffsetSign | partner | closed | rejects channelOffsetSign
  slot: th {parser.MEMORY_CHANNELS}
  partner: after family number body(sign +) [forbidden, adjacent, or amount family number body(sign +)]
  decision: D-10
  also cites: dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#now, knowing.md#live-vs-memory, knowing.md#live-vs-memory, evidentiality.md#evidentiality, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#now, knowing.md#live-vs-memory, evidentiality.md#evidentiality
  accept: zazozon thevum blugorum grugel vowurol.
  teach: zazozon thevum blugorum grugel vowurol. ; zazozon thevum blazurom gramol vowurol.
  reject: zazozon thevum blugorum gragel vowurol.
row channelOffsetSign.live | partner | closed | rejects channelOffsetSign
  slot: th {parser.LIVE_CHANNELS}
  partner: after family number body(sign +|-) [forbidden, adjacent, or amount family number body(sign +|-)]
  decision: D-10
  also cites: dated-channel.md#now, dated-channel.md#counting-from-now, knowing.md#live-vs-memory, knowing.md#live-vs-memory, evidentiality.md#evidentiality, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#now, knowing.md#live-vs-memory, evidentiality.md#evidentiality
  accept: zazozon thugem vowurol.
  teach: zazozon thugem vowurol. ; zazozon thugem bl_#22,7 vowurol. ; zazozon thugem blugorum gramol vowurol.
  reject: zazozon thugem blugorum grugel vowurol.
row channelOffsetSign.plan | partner | closed | rejects channelOffsetSign
  slot: th {overlay.plan}
  partner: after family number body(sign -) [forbidden, adjacent, or amount family number body(sign -)]
  decision: D-10
  also cites: dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now
  accept: zuwen thagom blazurom grabal vudurul.
  teach: zuwen thagom blazurom grabal vudurul. ; zuwen thagom bl_#22,7 vudurul.
  reject: zuwen thagom blazurom grubal vudurul.
row offsetHost | partner | closed | rejects offsetHost
  slot: th|h
  partner: after family number body(markers ra|ru) [forbidden, adjacent, or amount family number body(markers ra|ru) on b root azero|umuro|ugoru|azuro|ogoro|amalo|ovuva -m, except overlay evidential + family number body(markers ra|ru) or amount family number body(markers ra|ru), except holder on evidential|plan + family number body(markers ra|ru) or amount family number body(markers ra|ru), except overlay plan + family number body(markers ra|ru) or amount family number body(markers ra|ru), except root ena|uno -m|r + family number body(markers ra|ru) or amount family number body(markers ra|ru), except h root aru|uvahu|aba|ala|ero + family number body(markers ra|ru) or amount family number body(markers ra|ru), except overlay want + family number body(markers ra|ru) or amount family number body(markers ra|ru), except overlay exchange + family number body(markers ra|ru) or amount family number body(markers ra|ru)]
  decision: D-10
  advice: Put the offset on a channel word, and keep the other word beside it (`zazozon thomam thebam blugorum grugel vowurol.`); a forecast takes a channel too (`verulal thabem blral.`).
  also cites: dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#dated-channel-sitting, evidentiality.md#forecast, evidentiality.md#evidentiality, evidentiality.md#evidentiality, evidentiality.md#forecast, evidentiality.md#forecast, feelings.md#speaker-attitude, for-a-sake.md#whose-stake, for-a-sake.md#whose-stake, permission-consent.md#permission, permission-consent.md#permission, because-and-iff.md#choosing-a-hinge, because-and-iff.md#choosing-a-hinge, dependents.md#hinges, dependents.md#hinges, dependents.md#so-that, dependents.md#so-that, digitless-exponents.md#a-number-with-no-digits, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#now, feelings.md#speaker-attitude, digitless-exponents.md#a-number-with-no-digits, dated-channel.md#now
  accept: zazozon thomam thebam blugorum grugel vowurol.
  teach: zazozon thomam thebam blugorum grugel vowurol.
  reject: zazozon haram blugorum grugel vowurol.
row dateHost | partner | closed | rejects dateHost
  slot: th|h
  partner: after family number body(markers roe) [forbidden, adjacent, except overlay evidential + family number body(markers roe), except holder on evidential|plan + family number body(markers roe), except overlay plan + family number body(markers roe), except overlay may + family number body(markers roe), except overlay notional + family number body(markers roe), except h root aru|uvahu|aba|ala|ero + family number body(markers roe), except root ena|uno -m|r + family number body(markers roe), except overlay want + family number body(markers roe)]
  decision: D-10
  advice: Date the event with a time hinge or `/h/` (`h_#22,7 zazozon vowurol.`, `zazozon vowurol harum bl_#22,7.`).
  also cites: dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now
  accept: zuwen thagom bl_#22,7 vudurul.
  teach: zuwen thagom bl_#22,7 vudurul. ; zazozon vowurol harum bl_#22,7. ; zazozon thomam bl_#22,7 vowurol.
  reject: zazozon haram bl_#22,7 vowurol.
row channelRankOffset | partner | open | rejects channelRankOffset
  slot: th {overlay.evidential}
  partner: after b family number body(markers ro|ruo) [forbidden, adjacent]
  note: After a channel the number is the offset, a signed time measure; a rank counts no time from now.
  advice: Use a signed time measure (`blugorum grugel`); a label (`blrel`, `bl_#22,7`) or a measure stays, and so does any number after an as-of word (`henam blrogel`).
  also cites: dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now
  accept: zalazun thebam blazozon vudurul.
  teach: zazozon thebam bl_#22,7 vowurol. ; zazozon thevum blugorum grugel vowurol.
  reject: zazozon thebam blrol vowurol.
row channelRankOffset.plan | partner | open | rejects channelRankOffset
  slot: th {overlay.plan}
  partner: after b family number body(markers ro|ruo) [forbidden, adjacent]
  note: After PLAN the number is the offset, a signed time measure; a rank counts no time from now.
  advice: Use a signed time measure (`blazurom grabal`); a label (`bl_#22,7`) stays.
  accept: zuwen thagom blazurom grabal vudurul.
  teach: zuwen thagom blazurom grabal vudurul.
  reject: zuwen thagom blrol vudurul.
row hingeOffsetWarrant | predicate | closed | rejects hingeOffsetWarrant
  slot: h {parser.ENFORCE_TIME_HINGES}
  predicate: enforceOffsets (kept as code)
  decision: D-10
  also cites: dated-channel.md#counting-from-now, dated-channel.md#counting-from-now
  accept: yol vuhamum zawan harum blazurom grabal.
  teach: yol vuhamum zawan harum blazurom grabal. ; zazozon thebam vowurol harum blazurom grabal.
  reject: zazozon vowurol harum blazurom grabal.
-->

English *three hours ago* and *in three hours* count from now. In Ageben the amount goes with the channel word, the `/th/` word that says how you know the claim. Put a time [measure phrase](/measures-and-percent#measure-phrases), a unit noun with its number after it, in `/b/` immediately after the channel word, and it becomes the **offset**, how far the event is from now. The amount is **signed**: `-` is earlier than now, `+` is later than now.

Watch the number in this pair. `grugel` is minus three, with the minus marker `ru`{data-form=form.numberMarker.minus}, and `gragel` is plus three, with `ra`{data-form=form.numberMarker.plus}:

> `zalazun thebam blugorum grugel vudurul.`
>
> z-Alazun | [th-REPORTED | [bl-hour | g-minus-three]] | v-departure
>
> "I hear Alazun left three hours ago."

> `zalazun thebam blugorum gragel vudurul.`
>
> z-Alazun | [th-REPORTED | [bl-hour | g-three]] | v-departure
>
> "I hear Alazun leaves in three hours."

The offset always dates the event, not the moment you learned about it. In the first sentence, three hours ago is when Alazun left, whenever it was that you heard.

There is no bare *ago* word, so a dated claim always says how you know it. With MEMORY `thevum`, the offset dates something you remember sensing yourself:

> `zazozon thevum blugorum grugel vowurol.`
>
> z-Azozon | [th-MEMORY | [bl-hour | g-minus-three]] | v-walk
>
> "I saw Azozon walk three hours ago."

Only a time measure is an offset. Any other noun in that `/b/` is the [source](/evidentiality#source), who or what you got the claim from: `zalazun thebam blazozon vudurul.` is *Alazun left, according to Azozon*. A [rank](/numbers#ordinals) counts no time, so a noun with a rank after it is a source too, and not an offset: `thebam blugorum grogel` is *according to the third hour*.

Each word has a time of its own: MEMORY is the past, LIVE is now, PLAN is later, and the other channels leave the time free. One rule sets the sign: **an offset may not go against the word's own time, and zero has no sign.** The table spells the rule out for each word:

<!-- table-source: overlay@evidentiality.md#evidentiality+overlay@knowing.md#live-vs-memory+overlay.plan -->
| Channel | Its time | Sign | Why |
|---------|----------|------|-----|
| `thevum` MEMORY | past | `-` only | you already observed it |
| `thugem` LIVE | now | zero only | the scene is in view now; zero repeats that |
| `thubom` PATTERN | free | `-` or `+` | `-`: it happened then, if the pattern held; `+`: it will, if the pattern holds |
| `theyom` CLUES, `thanam` DEDUCED, `thebam` REPORTED, `thabem` INTUITION | free | `-` or `+` | the channel does not fix the time |
| [PLAN](/intention#plan-predict) `thagom` | later | `+` only | the intended act is later |

The table's first and last rows are the one-way words. `thevum` takes only a minus offset, and `thagom` takes only a plus offset:

> `zuwen thagom blazurom grabal vudurul.`
>
> z-speaker | [th-plan-itinerary | [bl-day | g-one]] | v-departure
>
> "I plan to leave tomorrow."

The wrong sign on a one-way word (`thevum` with `+`, `thagom` with `-`) is not a sentence. If you want *Azozon walks in three hours*, `thevum` can't take `gragel`, so use a channel that takes `+`, as REPORTED does in the pair above. The time of LIVE `thugem` is now, so an offset of either sign goes against it, and only zero fits.

With `thubom` PATTERN, a minus offset says it happened then, if the pattern held:

> `zalazun thubom blugorum grugel vezuvel.`
>
> z-Alazun | [th-PATTERN | [bl-hour | g-minus-three]] | v-sleep
>
> "Going by the pattern, Alazun slept three hours ago."

Change `grugel` to `gragel` and it's *Going by the pattern, Alazun sleeps in three hours*: it will happen, if the pattern holds.

A channel [carries forward](/evidentiality#carry-forward): your later claims with no channel keep it, and they keep its offset too. Date the first sentence of a story, and the bare sentences after it happen then too, so a past story needs no tense and no offset on every line. A new offset sets a new time for the sentences after it.

> `zazozon thevum blazurom grubal vowurol. zazozon vehohel.`
>
> z-Azozon | [th-MEMORY | [bl-day | g-minus-one]] | v-walk . z-Azozon | v-sit
>
> "I saw Azozon walk yesterday. Azozon sat down." (the sitting was yesterday too, as I remember)

A [time hinge](/dependents#time-hinges) takes an event or period in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it: `harum` *until*, `huvahum` *by*, `habam` *before*, `halam` *after*, `herom` *during*. A signed measure in that `/b/` counts from now, the same way as on a channel. The hinge itself needs no channel, so a command can name a day without saying how anyone knows:

> `yol vuhamum zawan harum blazurom grabal.`
>
> y-command | v-confidentiality | z-listener | [h-until | [bl-day | g-one]]
>
> "Keep the secret until tomorrow."

This works only in some clauses. The hinge's clause must already be a command, a request, a prohibition, or a plan, or carry a channel of its own (a channel carried from an earlier sentence does not count). A plain statement cannot use a hinge to bring in a past or a future without saying how you know it, so it needs a channel word in the same clause:

> `zazozon thebam vowurol harum blazurom grabal.`
>
> z-Azozon | th-REPORTED | v-walk | [h-until | [bl-day | g-one]]
>
> "I hear Azozon walks until tomorrow."

Take `thebam` out and this is not a sentence. An absolute date in the hinge (`harum bl_#22,7`) needs none of this.

A channel word can also be a comparison [bar](/bars#bars): written with its offset right before a rank join such as `zol`, it says what you rank against. There it takes the same offset, which dates the bar: MEMORY with an offset of minus one day is *than yesterday*.

> `zazozon thevum blazurom grubal zol guzemel.`
>
> [z-Azozon | [th-MEMORY | [bl-day | g-minus-one]] | z-rank/more | g-sleepy]
>
> "Azozon is sleepier than yesterday."

**Compare with:** an absolute clock or date (`h_#22,7`) dates the event without a channel. An offset from now goes only on a channel word, PLAN, a stance as-of, or a time hinge in a clause that allows one, as described above; on any other stance word it is not a sentence, since the claim would be dated without saying how you know it. [RESIDUE](/residue-and-former#residue) and [FORMER](/residue-and-former#former-climate) do not locate time, and [MAY](/knowing#may) names no channel. To date a MAY claim, put the offset on a channel word beside it, as in `zazozon thomam thebam blugorum grugel vowurol.` *I hear Azozon may have walked three hours ago.*

A [date](/digit-strings#time) can also go right after the channel word, in the offset's place: `bl_#22,7` dates the event on 22 July, as `h_#22,7` does, and the channel still says how you know it. A date is not counted from now, so it has no sign, and the sign rules above do not apply to it. Use it when you know the day but not how far it is from today, or when a report names the day.

> `zazozon thebam bl_#22,7 vowurol.`
>
> z-Azozon | [th-REPORTED | bl-_#22,7] | v-walk
>
> "I hear Azozon walks on 22 July."

A date goes after any channel word, even after PLAN `thagom`, where it dates the planned act: `zuwen thagom bl_#22,7 vudurul.` is *I plan to leave on 22 July.* After MAY `thomam`, and after NOTIONAL, a date dates the event too, since an absolute date needs no channel: `zazozon thomam bl_#22,7 vowurol.` is *Azozon may walk on 22 July.* RESIDUE, FORMER and the other stance words take no date; date the event with a time hinge or `h_#22,7` instead, as in `zazozon vowurol harum bl_#22,7.` *Azozon walks until 22 July.* After LIVE `thugem` the date is today's, since the scene is in view now: `zazozon thugem bl_#22,7 vowurol.` is *I see Azozon walk, today, 22 July.*

After `uom` and a channel or PLAN ([contrary to a channel](/contrary-to#channel-zone)), an offset or a date still dates the event, and the channel's own sign rule still holds:

> `zazozon vowurol uom thevum blazurom grubal.`
>
> z-Azozon | v-walk | [contrary-to | [th-MEMORY | [bl-day | g-minus-one]]]
>
> "Azozon walked yesterday, contrary to what I remember."

A date with no digits, `blrel`, is *at some date or time*: the event has a set date, and the sentence does not say which.

A [weekday or a month](/digit-strings#time) is a rank on a noun, so right after a channel word it would be a source. To date the event by one, put it after a time hinge: `zazozon thebam vowurol herom blolerom grobal.` is *I hear Azozon walks on Monday.*

### Now and today {#now}
<!-- Agent summary: *now* / *today* = a channel with an offset of zero (`gramol`); no short *now* word, so *now* still says how you know it. The unit sets how wide *now* is: zero hours = right now (`zalazun theyom blugorum gramol vezuvel.`, `zazozon thebam blugorum gramol vozuyel.`), zero days = today (`zazozon thebam blazurom gramol vozuyel.`). LIVE `thugem` already = now in view → needs no offset (`zazozon thugem vowurol.`). Zero has no sign, so by the time rule (#counting-from-now) it fits every channel that leaves the time free, and LIVE, MEMORY and PLAN too: on LIVE a redundant *right now* (`zazozon thugem blugorum gramol vowurol.` = `zazozon thugem vowurol.`); MEMORY = the part of that hour or day already past (`zazozon thevum blazurom gramol vowurol.` = I saw Azozon walk today), PLAN = the part still to come (`zuwen thagom blazurom gramol vudurul.` = I plan to leave today). -->

English *now* and *today* place the event at the moment you speak. Ageben has no short *now* word: give the channel an offset of zero, with the number `gramol`, so the event is no time away from that moment. The channel stays, so *now* still says how you know it.

> `zalazun theyom blugorum gramol vezuvel.`
>
> z-Alazun | [th-CLUES | [bl-hour | g-zero]] | v-sleep
>
> "Alazun must be asleep right now."

The unit sets how wide *now* is. Zero hours is *right now*; zero [days](/measures-and-percent#stock-units) is *today*. Watch the unit noun in this pair, `ugorum` *hour* and then `azurom` *day*:

> `zazozon thebam blugorum gramol vozuyel.`
>
> z-Azozon | [th-REPORTED | [bl-hour | g-zero]] | v-sing
>
> "I hear Azozon sings right now."

> `zazozon thebam blazurom gramol vozuyel.`
>
> z-Azozon | [th-REPORTED | [bl-day | g-zero]] | v-sing
>
> "I hear Azozon sings today."

LIVE `thugem` already means *now in view*, so `zazozon thugem vowurol.` is *Azozon is walking, I can see it* with no offset.

Zero has no sign, so by the [time rule](#counting-from-now) it goes against no word's time: the channels that leave the time free take it, and so do LIVE, MEMORY and PLAN. On LIVE it only repeats *now*, so `zazozon thugem blugorum gramol vowurol.` says no more than `zazozon thugem vowurol.` On MEMORY the event is in the part of that hour or day that has already passed, and on PLAN in the part still to come:

> `zazozon thevum blazurom gramol vowurol.`
>
> z-Azozon | [th-MEMORY | [bl-day | g-zero]] | v-walk
>
> "I saw Azozon walk today."

> `zuwen thagom blazurom gramol vudurul.`
>
> z-speaker | [th-plan-itinerary | [bl-day | g-zero]] | v-departure
>
> "I plan to leave today."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a night desk

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *day* | `azurom` | 🌅 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *MEMORY* | `thevum` |
| *PATTERN* | `thubom` |
| *CLUES* | `theyom` |
| *REPORTED* | `thebam` |
| *hour* | `ugorum` |
| *walk* | `vowurol` |
| *write* | `varuyol` |
| *sleep* | `vezuvel` |
| *see* | `vayebel` |
| *camera* | `ugewel` |
| *command* | `yol` |
| *until* | `harum` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *I saw Azozon write three hours ago.*

::: details Show answer
`zazozon thevum blugorum grugel varuyol.`

z-Azozon | [th-MEMORY | [bl-hour | g-minus-three]] | v-write
:::

**2.** *Walk until an hour from now.* (command)

::: details Show answer
`yol vowurol harum blugorum grabal.`

y-command | v-walk | [h-until | [bl-hour | g-one]]
:::

**3.** *I saw Alazun look at the camera yesterday.*

::: details Show answer
`zalazun thevum blazurom grubal dugewel vayebel.`

z-Alazun | [th-MEMORY | [bl-day | g-minus-one]] | d-camera | v-see
:::

**4.** *Going by the clues, Azozon is writing right now.*

::: details Show answer
`zazozon theyom blugorum gramol varuyol.`

z-Azozon | [th-CLUES | [bl-hour | g-zero]] | v-write
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun thubom blugorum grugel vezuvel.`

::: details Show answer
z-Alazun | [th-PATTERN | [bl-hour | g-minus-three]] | v-sleep

*Going by the pattern, Alazun slept three hours ago.*
:::

**2.** `zazozon thevum blugorum grudol varuyol.`

::: details Show answer
z-Azozon | [th-MEMORY | [bl-hour | g-minus-two]] | v-write

*I saw Azozon write two hours ago.*
:::

**3.** `zazozon thebam blazurom gramol dugewel vayebel.`

::: details Show answer
z-Azozon | [th-REPORTED | [bl-day | g-zero]] | d-camera | v-see

*I hear Azozon looks at the camera today.*
:::

**4.** `zalazun thubom blazurom grabal varuyol.`

::: details Show answer
z-Alazun | [th-PATTERN | [bl-day | g-one]] | v-write

*Going by the pattern, Alazun writes tomorrow.*
:::

**5.** `zalazun thebam bl_#22,7 varuyol.`

::: details Show answer
z-Alazun | [th-REPORTED | bl-_#22,7] | v-write

*I hear Alazun writes on 22 July.*
:::

#### What changes {#intermediate-what-changes}

**1.** `zalazun thevum blugorum grugel vezuvel.` / `zalazun thevum blugorum grudol vezuvel.`

::: details Show answer
z-Alazun | [th-MEMORY | [bl-hour | g-minus-three]] | v-sleep

z-Alazun | [th-MEMORY | [bl-hour | g-minus-two]] | v-sleep

The signed amount is **three** hours back, then **two**.
:::

**2.** `zazozon theyom blugorum gramol vezuvel.` / `zazozon theyom blazurom gramol vezuvel.`

::: details Show answer
z-Azozon | [th-CLUES | [bl-hour | g-zero]] | v-sleep

z-Azozon | [th-CLUES | [bl-day | g-zero]] | v-sleep

Zero **hours** is *right now*: Azozon must be asleep right now. Zero **days** is *today*: it looks like Azozon sleeps sometime today.
:::

**3.** `zalazun thebam blugorum grugel varuyol.` / `zalazun thebam blugorum gragel varuyol.`

::: details Show answer
z-Alazun | [th-REPORTED | [bl-hour | g-minus-three]] | v-write

z-Alazun | [th-REPORTED | [bl-hour | g-three]] | v-write

The sign flips the time: **minus** three hours is *I hear Alazun wrote three hours ago*; **plus** three is *I hear Alazun writes in three hours*.
:::
