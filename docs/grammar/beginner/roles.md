---
band: beginner
checkpoint:
  path: 31
  status: exists
  setting: a construction site
  introduces: >-
    Role compounds **`w`{data-form=form.wordMark.roleMarker} + reach `u`{data-form=form.vowelSeries.close} / `o`{data-form=form.vowelSeries.back} + part `z`{data-form=form.roleLetter.subject}/`d`{data-form=form.roleLetter.object}/`b`{data-form=form.roleLetter.extraNoun} + ROOT**; endings on the role word
  notes: >-
    Not viewpoint laterals (Intermediate). Not values/try (vowel *right* of `x`{data-form=form.wordMark.compoundSeam}). Not join-relations. Not label reach
    seams (`label-seams.md` Beginner)
movedFrom:
  - from: /roles.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #roles: 1 grammar row cite (src/grammar/)
- #role-compounds: 5 construction homes, 2 rejections, 1 interpreter class, 12 grammar row cites (src/grammar/)
- #one-time-or-a-practice: 1 construction home, 12 grammar row cites (src/grammar/)
- #this-instance-r: 1 construction home, 6 grammar row cites (src/grammar/)
- #the-undergoer-d: 1 construction home, 5 grammar row cites (src/grammar/)
- #the-extra-b-party-b: 1 construction home, 22 grammar row cites (src/grammar/)
- #the-event-itself: 7 grammar row cites (src/grammar/)
- #saying-someone-does-it: 15 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- roles.md
-->

# Role compounds {#roles}

When English would name a person or thing from an event (*a teacher* from *teach*, *the one told*, *a building*), Ageben builds that name from the event’s stem as one word: a person or thing letter, then `w`{data-form=form.wordMark.roleMarker}, a reach vowel, a part consonant, the stem, and an ordinary [word ending](word-endings.md). The part consonant says which part the participant had in the event: `z`{data-form=form.roleLetter.subject} the doer, `d`{data-form=form.roleLetter.object} what the event acts on or brings into being, or `b`{data-form=form.roleLetter.extraNoun} the extra `/b/` party, such as the one told. The reach vowel says how far the label reaches: with `u`{data-form=form.vowelSeries.close} one act is enough, and `o`{data-form=form.vowelSeries.back} claims a practiced role, the kind English names as a job. So you can name someone from a single fight without calling them *a fighter*. With the ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, you mean the participant of a particular earlier event (*the one teaching*).


### Role compounds: the doer (`z`{data-form=form.roleLetter.subject}) {#role-compounds}
<a id="agent-place-patient-recipient"></a>
<!-- Agent summary: role compound = one content word naming a participant from an event stem: person or thing letter (`/z/`, `/d/`, `/b/` = its role in this sentence) + `w`{data-form=form.wordMark.roleMarker} + reach vowel `u`{data-form=form.vowelSeries.close} (one act is enough; no earlier event needed, no claim about how often) + part consonant `z`{data-form=form.roleLetter.subject} (the doer: sat in `/z/` in the event) + event stem + ordinary word ending. `zwuzeduyol veruvol.` = someone who teaches runs; only the first letter follows the sentence role: `zazozon dwuzeduyol vayebel.` = Azozon sees someone who teaches. Ending: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday concrete sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract (`zwuzuvuvul` someone who fights, `zwuzuvuvum` someone who struggles). The stem names the event, so it takes the root's verb sense (`zwuzayebel` someone who sees, not *an eye*). Two-root dictionary word → the whole word is the stem (`zwuzanalayebel` someone who reads). `w`{data-form=form.wordMark.roleMarker} after the first letter marks a role word, as on the role pointers (`zwuzer`). One part consonant, right after the reach vowel; a role compound is never a piece of another compound. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #role-compounds | rows 204bd6ce8ff1 | prose 231fd3c07750 | confirmed by agent 2026-12-23, prose unchanged
rows: 3 (src/grammar/roles/core.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row word.xFamily.role | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  reads: label | key xFamily:role | -n / -ln marks no name
  also cites: roles.md#role-compounds, roles.md#role-compounds, roles.md#the-extra-b-party-b, roles.md#role-compounds, roles.md#role-compounds, roles.md#role-compounds, roles.md#role-compounds, roles.md#role-compounds, roles.md#role-compounds, roles.md#role-compounds, roles.md#one-time-or-a-practice, roles.md#the-extra-b-party-b, roles.md#the-event-itself, role-parts.md#reach, role-parts.md#reach, compound-families.md#families-by-shape, roles.md#one-time-or-a-practice, roles.md#the-event-itself, compound-families.md#families-by-shape
  accept: zwuzeduyol
  teach: zwuzeduyol ; zwuzeduyol veruvol. ; zazozon dwuzeduyol vayebel. ; zazozon vezuyol. zwubezuyor veruvol. ; zwuzuvuvul veruvol. ; zwuzuvuvum veruvol. ; zwuzuvuvul vezuvel. ; zazozon dwuzuvuvul vayebel. ; zwuzeduyol
  reject: zodozwuzeduyol vezuvel.
row role.part.subject | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  accept: zwuzeduyol veruvol.
  teach: zwuzeduyol veruvol.
row role.scope.close | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: roles.md#one-time-or-a-practice, roles.md#saying-someone-does-it, roles.md#one-time-or-a-practice, roles.md#one-time-or-a-practice, roles.md#saying-someone-does-it, role-parts.md#reach, role-parts.md#reach
  accept: zwuzuvuvul vezuvel.
  teach: zwuzuvuvul vezuvel. ; zazozon gwuzeduyol. ; zwuzeduyol veruvol. ; zazozon gwuzuvuvum. ; zwuzeduyol
-->

English *someone who teaches* names a person from what they do, using the same idea as the verb *teach*. Ageben builds that name as one content word, a **role compound**, which you can use as a participant. Write a person or thing letter (`/z/`, `/d/` or `/b/`), then `w`{data-form=form.wordMark.roleMarker}, the reach vowel `u`{data-form=form.vowelSeries.close}, the part consonant `z`{data-form=form.roleLetter.subject}, the event root, and an ordinary [word ending](word-endings.md). `w`{data-form=form.wordMark.roleMarker} after the first letter marks a role word: what follows names a participant by its part in an event, as in the [role pointers](pronouns.md#role-pointers) you've already met (`zwuzer`).

> `zwuzeduyol veruvol.`
>
> z-episode-agent-teach | v-run
>
> "Someone who teaches runs."

Read `zwuzeduyol` piece by piece. The first `z`{data-form=form.roleLetter.subject} is the subject letter, because this person is the one who runs. After `w`{data-form=form.wordMark.roleMarker} comes `u`{data-form=form.vowelSeries.close}, which says one act is enough, and then a second `z`{data-form=form.roleLetter.subject}, which says the person is the doer of the event. The rest is `eduyo`, the root of `veduyol` (*teach*), and the ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.

The two `z`{data-form=form.roleLetter.subject}s are there for different reasons. The second is the doer's own role letter: in the teaching itself, the one who taught sat in `/z/`. The first follows the person's role in your sentence, so when the person is the direct object, the first letter is `d`{data-form=form.roleLetter.object} and the second stays `z`{data-form=form.roleLetter.subject}:

> `zazozon dwuzeduyol vayebel.`
>
> z-Azozon | d-episode-agent-teach | v-see
>
> "Azozon sees someone who teaches."

Neither sentence needs any teaching to have come up earlier in the conversation, and `u`{data-form=form.vowelSeries.close} says nothing about how often the person teaches.

The stem names the event, so it takes the root's verb sense: `zwuzayebel` is *someone who sees*, from `vayebel` *see*, even though `zayebel` on its own is *an eye*. The last letter is the ordinary [word ending](word-endings.md), and it works as it does on any content word: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} takes the event's everyday sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} its abstract sense. The root `uvuvu` means *fight* with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and *struggle* with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}:

> `zwuzuvuvul veruvol.`
>
> z-episode-agent-fight | v-run
>
> "Someone who fights runs."

> `zwuzuvuvum veruvol.`
>
> z-episode-agent-struggle | v-run
>
> "Someone who struggles runs."

When the event is a dictionary word, a two-root word that the dictionary lists as one entry, the role compound takes the whole word as its stem: `zwuzanalayebel` is *someone who reads*, from `analayebel` *read*.

A role compound has one part consonant, right after its reach vowel. It is never one piece of another compound.

### One time or a practice (`u`{data-form=form.vowelSeries.close} / `o`{data-form=form.vowelSeries.back}) {#one-time-or-a-practice}
<!-- Agent summary: reach vowel slot: `u`{data-form=form.vowelSeries.close} = this episode: one act is enough, no claim about how often; `o`{data-form=form.vowelSeries.back} = a practiced role, often a job. `zwuzeduyol` someone who teaches vs `zwozeduyol` a teacher; `zwuzuvuvul vezuvel.` = someone who fights sleeps vs `zwozuvuvul vezuvel.` = a fighter sleeps. `u`{data-form=form.vowelSeries.close} never claims a practice: one fight → `zwuzuvuvul`, not a fighter. Every role compound has a reach vowel, at the front right after `w`{data-form=form.wordMark.roleMarker} (no bare role word). Cues: `u`{data-form=form.vowelSeries.close} ≈ none (a speck of time; `u`{data-form=form.vowelSeries.close} means none, phonology.md#opposite-vowels), `o`{data-form=form.vowelSeries.back} ≈ medium (a life they inhabit). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #one-time-or-a-practice | rows e045ac073d87 | prose 2002fab16ff8 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.scope.back | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: roles.md#one-time-or-a-practice, roles.md#one-time-or-a-practice, roles.md#saying-someone-does-it, roles.md#saying-someone-does-it
  accept: zwozeduyol veruvol.
  teach: zwozeduyol veruvol. ; zwozuvuvul vezuvel. ; zazozon gwozeduyol.
-->

English *a teacher* says more than *someone who teaches*: teaching is that person's practiced role, often a job. To say that, write `o`{data-form=form.vowelSeries.back} as the reach vowel instead of `u`{data-form=form.vowelSeries.close}.

> `zwozeduyol veruvol.`
>
> z-role-agent-teach | v-run
>
> "A teacher runs."

With `u`{data-form=form.vowelSeries.close}, the word never claims a practice, so one fight is enough for the first sentence below. The second claims that fighting is this person's practiced role, so after only one fight it's the wrong word.

> `zwuzuvuvul vezuvel.`
>
> z-episode-agent-fight | v-sleep
>
> "Someone who fights sleeps."

> `zwozuvuvul vezuvel.`
>
> z-role-agent-fight | v-sleep
>
> "A fighter sleeps."

To remember which vowel is which, think of `u`{data-form=form.vowelSeries.close} as a speck of time and of `o`{data-form=form.vowelSeries.back} as a life the person inhabits. `u`{data-form=form.vowelSeries.close} is the vowel that [means none](phonology.md#opposite-vowels) wherever the four vowels carry four meanings, so it doesn't claim a practice.

A role compound always has one of these vowels, at the front, right after `w`{data-form=form.wordMark.roleMarker}. There's no role word without it, so naming someone from one act and calling them a teacher are each a choice you make.

| Ageben | Reach | English | Cue |
|--------|-------|---------|-----|
| `zwuzeduyol` | `u`{data-form=form.vowelSeries.close} this episode | *someone who teaches* | `u`{data-form=form.vowelSeries.close} ≈ none (a speck of time) |
| `zwozeduyol` | `o`{data-form=form.vowelSeries.back} practiced role | *a teacher* | `o`{data-form=form.vowelSeries.back} ≈ medium (a life they inhabit) |

### This instance (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume})
<!-- Agent summary: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a role compound = the participant of an event already mentioned, the one with the same stem: `zazozon veduyol. zwuzeduyor vezuvel.` = the one teaching sleeps; with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the word is anyone who teaches (`zazozon veduyol. zwuzeduyol vezuvel.` = someone who teaches sleeps). Build: person or thing letter + `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close} + part consonant + the earlier verb's whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`vehohel`, stem `ehohe` → `zwuzehoher` the one sitting). No earlier event with that stem → `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points at one the listener already knows (`zwuzeduyor vezuvel.` opening a conversation = the one teaching, of the teaching you both know), as a bare resume does on pronouns.md#resume-r. Reach vowel reads the same on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `zwozeduyor` = the one teaching, in their practiced role. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #this-instance-r | rows d5d8df7d43df | prose 581f199bc04b | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.instance | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS} -r
  prefer: realizer plainWord
  also cites: roles.md#this-instance-r, roles.md#this-instance-r, roles.md#this-instance-r, roles.md#the-extra-b-party-b, roles.md#saying-someone-does-it, roles.md#the-extra-b-party-b, roles.md#saying-someone-does-it
  accept: zazozon veduyol. zwuzeduyor vezuvel.
  teach: zazozon veduyol. zwuzeduyor vezuvel. ; zazozon vehohel. zwuzehoher vowurol. ; zazozon daral varal balazun. zwubarar veruvol. ; zahelan duvuvul vayebel. zazozon gwuzuvuvur.
-->

English *the one teaching* points at the doer of an event that was already mentioned. For that, put the ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the role compound. The event it points at is the one with the same stem, here *Azozon teaches*:

> `zazozon veduyol.`
> `zwuzeduyor vezuvel.`
>
> z-Azozon | v-teach
> z-←episode-agent-teach | v-sleep
>
> "Azozon teaches. The one teaching sleeps."

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} in the same place, the word doesn't point back at Azozon's teaching. It means anyone who teaches:

> `zazozon veduyol. zwuzeduyol vezuvel.`
>
> z-Azozon | v-teach . z-episode-agent-teach | v-sleep
>
> "Azozon teaches. Someone who teaches sleeps."

To build the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} form, take the whole stem of the earlier verb. In `vehohel` (*sit*), the stem is `ehohe`, so *the one sitting* is `zwuzehoher`: subject `z`{data-form=form.roleLetter.subject}, then `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close}, the doer `z`{data-form=form.roleLetter.subject}, the stem `ehohe`, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}.

> `zazozon vehohel. zwuzehoher vowurol.`
>
> z-Azozon | v-sit . z-←episode-agent-sit | v-walk
>
> "Azozon sits. The one sitting walks."

When no earlier sentence has that stem, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} still points at a particular event: one the listener already knows, the way a [resume](pronouns.md#resume-r) with nothing earlier to match means the one you both know. So `zwuzeduyor vezuvel.` can open a conversation, and then it means *the one teaching* in the teaching you both have in mind. The reach vowel means the same with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `zwozeduyor` is *the one teaching, in their practiced role*.

### The undergoer (`d`{data-form=form.roleLetter.object}) {#the-undergoer-d}
<a id="the-undergoer-u"></a>
<!-- Agent summary: part consonant `d`{data-form=form.roleLetter.object} = the undergoer: who or what sat in `/d/` in the event, either what the verb acts on (*see*) or what it brings into being (*construct*); the verb says which. The stem takes the root's verb sense (`zwudayebel` someone seen, from `vayebel` see, not from the noun sense *eye*). `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = anyone it happens to (*someone seen*; `dwudoguyol` something built); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the undergoer of the latest matching event: `zazozon dogozel vayebel. zwudayeber veruvol.` = the one seen runs; part `z`{data-form=form.roleLetter.subject} on the same event: `zazozon dogozel vayebel. zwuzayeber veruvol.` = the one seeing runs. As a direct object the word starts with `d`{data-form=form.roleLetter.object} and has part `d`{data-form=form.roleLetter.object} too: `zalazun voguyol. zazozon dwudoguyor vayebel.` = Azozon sees what Alazun built. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #the-undergoer-d | rows 1bffb317d420 | prose f62d389c21b3 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.part.object | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: roles.md#the-undergoer-d, roles.md#the-undergoer-d, roles.md#the-undergoer-d, roles.md#the-undergoer-d, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b
  accept: zazozon dogozel vayebel. zwudayeber veruvol.
  teach: zazozon dogozel vayebel. zwudayeber veruvol. ; zalazun voguyol. zazozon dwudoguyor vayebel. ; zazozon daral varal balazun. zahelan dwudarar vayebel.
-->

English *the one seen* or *the one fought* names the person an event happens to. In the event's own sentence that person sat in `/d/`, the direct object's letter, so write `d`{data-form=form.roleLetter.object} as the part consonant. Whoever or whatever sat in `/d/` is the event's **undergoer**. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, the word means anyone it happens to (*someone seen*); with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, it means the undergoer of the latest matching event.

> `zazozon dogozel vayebel.`
> `zwudayeber veruvol.`
>
> z-Azozon | d-cat | v-see
> z-←episode-patient-see | v-run
>
> "Azozon sees a cat. The one seen runs."

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `zwudayebel` is *someone seen*: the stem takes the root's verb sense, *see*, and not the noun sense *eye*.

The seeing has two participants, and the part consonant says which of them you mean. With `z`{data-form=form.roleLetter.subject} there, the same word names the one who sees:

> `zazozon dogozel vayebel. zwuzayeber veruvol.`
>
> z-Azozon | d-cat | v-see . z-←episode-agent-see | v-run
>
> "Azozon sees a cat. The one seeing runs."

What an event brings into being sits in `/d/` too (*Alazun builds a house*), so `d`{data-form=form.roleLetter.object} names it as well: `dwudoguyol` is *something built*. A verb's `/d/` is either what it acts on (*see*) or what it makes (*construct*), and the verb says which.

In the next example the role compound is itself a direct object, so it starts with `d`{data-form=form.roleLetter.object}. It names what was built, so its part consonant is `d`{data-form=form.roleLetter.object} too:

> `zalazun voguyol. zazozon dwudoguyor vayebel.`
>
> z-Alazun | v-construct . z-Azozon | d-←episode-patient-construct | v-see
>
> "Alazun builds. Azozon sees what Alazun built."

### The extra `/b/` party (`b`{data-form=form.roleLetter.extraNoun}) {#the-extra-b-party-b}
<a id="the-extra-b-party-o"></a>
<!-- Agent summary: part consonant `b`{data-form=form.roleLetter.extraNoun} = the extra `/b/` party of the event: the recipient (a `/b/` word with no relation word before it), or, for a relation stem, the other party (the `/b/` word right after the relation word). `zazozon vezuyol. zwubezuyor veruvol.` = the one spoken to runs; `zazozon daral varal balazun. zwubarar veruvol.` = the one paid runs, vs part `d`{data-form=form.roleLetter.object}: `zazozon daral varal balazun. zahelan dwudarar vayebel.` = Ahelan sees what is paid. No prior event needed: `zwubezuyol` someone told something, `zwobezuyol` a confidant. Relation stem: `zazozon gawem blalazun.` then `zwubawer veruvol.` = the one Azozon is bound to runs. Not the *for* party: hook `ol` + `/b/` is who the act is meant to benefit, not the recipient (`zazozon daral varal ol blalazun.`: nobody is named as the one paid). Table: part `z`{data-form=form.roleLetter.subject} = doer, `d`{data-form=form.roleLetter.object} = what the event acts on or makes, `b`{data-form=form.roleLetter.extraNoun} = extra `/b/` party; each is the role letter the participant sat in. A role compound fills `/z/`, `/d/` or `/b/` (`zazozon daral varal bwozeduyol.` = Azozon pays a teacher money). Stem = an event or a state (`zwuzonumul` someone who is angry); a special pronoun is not a stem (`zwuzuwen` is not a word), the same root on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is (`zwuzuwel` someone who performs). `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = any such participant; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = this instance: the latest verb, event noun or relation with that whole stem, including a stem inside a role compound; with none earlier, an event the listener already knows. vs role pointer: the same word with the event stem left out, ending after its pointer vowel and ending (`zwuzer`); a compound's stem goes on (`zwuzaruyol` someone who writes). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #the-extra-b-party-b | rows 6c7e41a0bbf5 | prose 3133951eea79 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/roles/core.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.part.extraNoun | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b
  accept: zazozon vezuyol. zwubezuyor veruvol.
  teach: zazozon vezuyol. zwubezuyor veruvol. ; zazozon daral varal balazun. zwubarar veruvol. ; zazozon gawem blalazun. zwubawer veruvol.
row roleCompoundStem | word | open | rejects roleCompoundStem
  slot: -n right uwe|awa|aya
  note: It is neither an event nor a label.
  advice: Use the root on `-l` as the stem (`zwuzuwel`).
  also cites: roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b
  accept: zwuzuwel vezuvel.
  reject: zwuzuwen vezuvel.
-->

English *the one told* names the person who is told something. In the event's own sentence, that person is the recipient: a `/b/` word with no relation word before it, the [extra noun](clause.md#extra-nouns) that receives what the verb passes on. To name them from the verb stem, write `b`{data-form=form.roleLetter.extraNoun} as the part consonant.

> `zazozon vezuyol.`
> `zwubezuyor veruvol.`
>
> z-Azozon | v-tell
> z-←episode-recipient-tell | v-run
>
> "Azozon speaks. The one spoken to runs."

A payment has both a `/d/` and a `/b/`: the money is the direct object and the person paid is the recipient. After a sentence about paying, `b`{data-form=form.roleLetter.extraNoun} names the person and `d`{data-form=form.roleLetter.object} names the money:

> `zazozon daral varal balazun. zwubarar veruvol.`
>
> z-Azozon | d-money | v-pay | b-Alazun . z-←episode-recipient-pay | v-run
>
> "Azozon pays Alazun money. The one paid runs."

> `zazozon daral varal balazun. zahelan dwudarar vayebel.`
>
> z-Azozon | d-money | v-pay | b-Alazun . z-Ahelan | d-←episode-patient-pay | v-see
>
> "Azozon pays Alazun money. Ahelan sees what is paid."

You can name that party with no prior telling: `zwubezuyol` is someone told something (the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} sense of *speech*), and `zwobezuyol` is *a confidant*, someone regularly told things.

Some stems name a relation (who is bound to whom), not an action. The other person of that relation is the `/b/` word right after the relation word, and the same `b`{data-form=form.roleLetter.extraNoun} names that person from the relation stem (*the other party of the bond*). So the extra `/b/` party is the recipient of an action or the other person of a relation.

> `zazozon gawem blalazun.`
> `zwubawer veruvol.`
>
> z-Azozon | [g-bond | bl-Alazun]
> z-←episode-recipient-bond | v-run
>
> "Azozon is bound to Alazun. The one Azozon is bound to runs."

**Compare with:** *for someone* (who the act is meant to benefit) is the extra-noun hook `ol` plus `/b/`, not the recipient. In the next sentence the paying is meant to benefit Alazun, and nobody is named as the one paid, so `b`{data-form=form.roleLetter.extraNoun} as a part consonant doesn't name Alazun there.

> `zazozon daral varal ol blalazun.`
>
> z-Azozon | d-money | v-pay | [for | bl-Alazun]
>
> "Azozon pays money for Alazun."

Here are the three part consonants. Each one is the role letter that the participant sat in during the event:

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `…wuzROOT…` | names the doer of an event | *someone who teaches* / *the one teaching* | `z`{data-form=form.roleLetter.subject}: the doer sat in `/z/` |
| `…wudROOT…` | names what the event acts on or makes | *someone seen* / *the one seen* (this seeing); *something built* | `d`{data-form=form.roleLetter.object}: it sat in `/d/` |
| `…wubROOT…` | names the extra `/b/` party | *someone told* / *the one told* | `b`{data-form=form.roleLetter.extraNoun}: they sat in `/b/` |

A role compound fills `/z/`, `/d/` or `/b/`. On `/b/`, for example, it is the one who is paid: `zazozon daral varal bwozeduyol.` is *Azozon pays a teacher money*.

Its stem is an event or a state: `zwuzonumul` is *someone who is angry*. A [special pronoun](pronouns.md#special-pronouns) such as `uwen` (*the speaker*) names a person, not an event, so `zwuzuwen` is not a word. The same root on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is an ordinary content word with a verb sense (*perform*), so it can be a stem: `zwuzuwel` is *someone who performs*.

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, or `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the word is *any* such participant: someone who does it, something it acts on or makes, someone told. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points back to the latest verb, event noun, or relation with that whole stem (including a stem already inside a role compound) and names *this instance*; with nothing earlier to match, it names the participant of an event the listener already knows.

**Compare with:** a [role pointer](pronouns.md#role-pointers) is this same word with the event stem left out. After its pointer vowel and ending the word ends (`zwuzer`, *whoever did the latest thing*), while a compound's stem goes on (`zwuzaruyol`, *someone who writes*). The pointer's last vowel is not a reach vowel: read it on the [join series](joins.md#join-series), where `e`{data-form=parser.JOIN_SERIES.or-exactly-one} *pick the one* is the latest sentence.

### The event itself
<!-- Agent summary: the event itself (*a fight*) = the event root on a thing letter with no `w`{data-form=form.wordMark.roleMarker} and no part consonant: `duvuvul` (`zazozon duvuvul vayebel.` = Azozon sees a fight). Use `wuz`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.subject}, `wud`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.object}, `wub`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.extraNoun} only for who fights, who is fought, or the extra `/b/` party (`zazozon dwuzuvuvul vayebel.` = Azozon sees someone who fights). Related: a verb's own `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes the event (`vuvuvur` that fighting); a role compound names the people. -->

English *a fight* names the event itself, not anyone in it. You don't need a role compound for that: put the event root on a thing letter with no `w`{data-form=form.wordMark.roleMarker} and no part consonant, so `duvuvul` is *a fight*. Use `wuz`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.subject}, `wud`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.object}, or `wub`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.extraNoun} only when you mean who fights, who is fought, or the extra `/b/` party.

> `zazozon duvuvul vayebel.`
>
> z-Azozon | d-fight | v-see
>
> "Azozon sees a fight."

Add `wuz`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.subject} after the first letter and what Azozon sees is a person:

> `zazozon dwuzuvuvul vayebel.`
>
> z-Azozon | d-episode-agent-fight | v-see
>
> "Azozon sees someone who fights."

**Related form:** a verb’s own `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes that [event](pronouns.md) (`vuvuvur` *that fighting*). A role compound names the people.

### Saying someone does it
<a id="saying-someone-is-a-teacher"></a>
<!-- Agent summary: role compound on `/ɡ/` right after a noun, with no word for *is* (classification) = the noun is one who does it. `u`{data-form=form.vowelSeries.close}: only that they do it, no claim about how often (`zazozon gwuzeduyol.` = Azozon is someone who teaches; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} sense: `zazozon gwuzuvuvum.` = is someone who struggles). `o`{data-form=form.vowelSeries.back}: `zazozon gwozeduyol.` = Azozon is a teacher. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `/ɡ/` = is the doer of the matching event (`zahelan duvuvul vayebel. zazozon gwuzuvuvur.` = Azozon is the one fighting). After a noun in a longer sentence, the same `/ɡ/` word says which one you mean by that role: `zazozon dagayul gwuzuvuvul vayebel.` = Azozon sees a guard who fights. vs the plain root on `/ɡ/` = the act in progress: `zazozon dagayul guvuvul vayebel.` = sees a fighting guard, in the middle of a fight. *The guard who fought (that time)* with extra participants or a place → two sentences, not this role word. So a role compound fills `/z/`, `/d/`, `/b/` or `/ɡ/`; under `/y/` with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it calls someone (`ywozebebun` calls the doctor). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #saying-someone-does-it | rows 25dceade0024 | prose 1209c8578b1e | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/roles/core.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row roleCompoundSlot | word | allowed | rejects roleCompoundSlot
  slot: z|d|b|g|x ; y -n|r ; h
  also cites: roles.md#saying-someone-does-it, roles.md#saying-someone-does-it, roles.md#the-extra-b-party-b, roles.md#the-extra-b-party-b, roles.md#saying-someone-does-it, roles.md#saying-someone-does-it, roles.md#saying-someone-does-it
  accept: zazozon gwozeduyol.
  teach: zazozon gwozeduyol. ; zazozon daral varal bwozeduyol. ; ywozebebun. ; zazozon dagayul gwuzuvuvul vayebel.
  reject: ywozebebul.
row reserved.roleCompoundSlot | word | open | rejects roleCompoundSlot
  slot: v|w|th
  note: A role compound names a participant or a quality of an event, and these slots take none.
  advice: Put a role compound on `/z/`, `/d/`, `/b/` or `/ɡ/`, or use the verb itself on `/v/`.
  reject: zazozon vwuzeduyol.
row reserved.contentPartCompound | predicate | open | rejects roleCompoundSlot
  slot: h root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  predicate: enforceWord (kept as code)
  note: The manner of an event as an adverb is the ordinary `/h/` word, and a person-as-adverb on `/h/` is acting as, which needs a slot part.
  advice: Use the ordinary `/h/` word (`howurol`).
  accept: zazozon vowurol hwozeduyol.
  reject: zazozon vowurol hwuhowurol.
-->

To say someone *is one who teaches*, put the same role compound on `/ɡ/`, right after the noun and with no word for *is*. That pattern is [classification](predication.md#classification), which puts someone in a category. With `u`{data-form=form.vowelSeries.close}, the word says only that they do it, with no claim about how often.

> `zazozon gwuzeduyol.`
>
> z-Azozon | g-episode-agent-teach
>
> "Azozon is someone who teaches."

The ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} takes the abstract sense here too:

> `zazozon gwuzuvuvum.`
>
> z-Azozon | g-episode-agent-struggle
>
> "Azozon is someone who struggles."

To say someone *is* a teacher, put the practiced-role word on `/ɡ/`:

> `zazozon gwozeduyol.`
>
> z-Azozon | g-role-agent-teach
>
> "Azozon is a teacher."

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `/ɡ/`, the word says they are the doer of the matching event (*is the one teaching*). Here the matching event is the fight that Ahelan sees:

> `zahelan duvuvul vayebel. zazozon gwuzuvuvur.`
>
> z-Ahelan | d-fight | v-see . z-Azozon | g-←episode-agent-fight
>
> "Ahelan sees a fight. Azozon is the one fighting."

After another noun in a longer sentence, you use the same `/ɡ/` word to say which one you mean by that role.

> `zazozon dagayul gwuzuvuvul vayebel.`
>
> z-Azozon | [d-guard | g-episode-agent-fight] | v-see
>
> "Azozon sees a guard who fights."

**Compare with:** the plain root on `/ɡ/` is the act [in progress](predication.md#in-progress): `dagayul guvuvul` is *a fighting guard*, in the middle of a fight.

> `zazozon dagayul guvuvul vayebel.`
>
> z-Azozon | [d-guard | g-fight] | v-see
>
> "Azozon sees a fighting guard."

The role compound in the example before this one says only that the guard is one who fights.

English *the guard who fought (that time)* with extra participants or a place is [two sentences](pronouns.md#resume-r), not this role word.

So a role compound fills `/z/`, `/d/`, `/b/` or `/ɡ/`. Under `/y/` with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it calls someone (`ywozebebun` calls the doctor).

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a construction site

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *construct* | `voguyol` | 👷 from *construct* |
| *construction* | `ugohul` | 🚧 |
| *helmet* | `ehobul` | 🪖 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *guard* | `agayul` |
| *tell* | `vezuyol` |
| *punch* | `vabuvul` |
| *fight* | `vuvuvul` |
| *scream* | `vozumul` |
| *see* | `vayebel` |
| *run* | `veruvol` |
| *sleep* | `vezuvel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Someone who constructs runs.*

::: details Show answer
`zwuzoguyol veruvol.`

z-episode-agent-construct | v-run
:::

**2.** *Azozon speaks. The one spoken to sleeps.*

::: details Show answer
`zazozon vezuyol. zwubezuyor vezuvel.`

z-Azozon | v-tell . z-←episode-recipient-tell | v-sleep
:::

**3.** *Alazun punches Azozon. The one punched screams.*

::: details Show answer
`zalazun dazozon vabuvul. zwudabuvur vozumul.`

z-Alazun | d-Azozon | v-punch . z-←episode-patient-punch | v-scream
:::

**4.** *Ahelan sees a construction site.*

::: details Show answer
`zahelan dugohul vayebel.`

z-Ahelan | d-construction | v-see
:::

**5.** *Azozon is a builder.* (constructing is Azozon's practiced role)

::: details Show answer
`zazozon gwozoguyol.`

z-Azozon | g-role-agent-construct
:::

**6.** *The one building sleeps.* (your first words; you both know which building job you mean)

::: details Show answer
`zwuzoguyor vezuvel.`

z-←episode-agent-construct | v-sleep

With no earlier building in the conversation, **`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}** points at the building you both already know.
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zagayul dwudoguyol vayebel.`

::: details Show answer
z-guard | d-episode-patient-construct | v-see

*The guard sees something built.*
:::

**2.** `zahelan voguyol. zwuzoguyor dehobul vayebel.`

::: details Show answer
z-Ahelan | v-construct . z-←episode-agent-construct | d-helmet | v-see

*Ahelan builds. The one building sees a helmet.*
:::

**3.** `zazozon vuvuvul. zahelan dwuduvuvur vayebel.`

::: details Show answer
z-Azozon | v-fight . z-Ahelan | d-←episode-patient-fight | v-see

*Azozon fights. Ahelan sees the one Azozon fights.*
:::

**4.** `zalazun dagayul gwuzezuvel vayebel.`

::: details Show answer
z-Alazun | [d-guard | g-episode-agent-sleep] | v-see

*Alazun sees a guard who sleeps.*
:::

**5.** `zwuzayebel vezuyol bagayul.`

::: details Show answer
z-episode-agent-see | v-tell | b-guard

*Someone who sees speaks to the guard.* (someone seeing, not an eye)
:::

**6.** `zahelan dehobul voguyol. zalazun dwuder vayebel.`

::: details Show answer
z-Ahelan | d-helmet | v-construct . z-Alazun | d-←episode-patient.same | v-see

*Ahelan makes a helmet. Alazun sees it.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Ahelan sees someone who was told something.* `zahelan dwubezuyol vayebel.` or `zahelan dwudezuyol vayebel.`

::: details Show answer
`zahelan dwubezuyol vayebel.`

z-Ahelan | d-episode-recipient-tell | v-see

Part **`b`{data-form=form.roleLetter.extraNoun}** names who is told; **`d`{data-form=form.roleLetter.object}** would be what is told.
:::

**2.** *Ahelan sees someone punched.* `zahelan dwudabuvul vayebel.` or `zahelan dwuzabuvul vayebel.`

::: details Show answer
`zahelan dwudabuvul vayebel.`

z-Ahelan | d-episode-patient-punch | v-see

Part **`d`{data-form=form.roleLetter.object}** names who the punching happens to; **`z`{data-form=form.roleLetter.subject}** is who punches.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon is someone who sleeps.* <!-- lint: error -->`zazozon gezuvel.`

::: details Show answer
`zazozon gwuzezuvel.`

z-Azozon | g-episode-agent-sleep

The plain root on `/ɡ/` says Azozon is sleeping right now; the role compound says Azozon is one who sleeps.
:::
## See also

- Event resume vs participant: [Pronouns](pronouns.md)
- One word built from two roots, with its ending on the last root: [Compounds](compounds.md#two-roots-one-word)
- The reach vowels on other words, and their pairs: [Label seams](label-seams.md#reach-vowels)
- The order `u`{data-form=form.vowelSeries.close} and `o`{data-form=form.vowelSeries.back} sit in, from the widest claim to none: [the size series](label-seams.md#size-series)
