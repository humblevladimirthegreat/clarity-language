---
band: intermediate
checkpoint:
  path: 99
  status: exists
  setting: a birthday party
  introduces: >-
    **WANT** **`alo`** lastingness; **DECISION** **`oge`** changeability; WANT + PLAN + DECISION stack; holder on WANT
    / PLAN / DECISION
  notes: >-
    ATTEMPT is Intermediate on `try.md`. Recycle Beginner PLAN and Intermediate holder
movedFrom:
  - from: /want.html
    note: Public URL after renaming want.md to want-and-decide.md.
  - from: /intention.html#intermediate
  - from: /try.html#decision-revisability
    to: decision-revisability
  - from: /try.html#decision
    to: decision
  - from: /try.html#decision-mood
    to: decision-mood
  - from: /try.html#decision-changeability
    to: decision-changeability
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (6): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #want: 3 overlay rows, 1 interpreter class, 1 frame key, 8 grammar row cites (src/grammar/)
- #want-endings: 1 grammar row cite (src/grammar/)
- #decision-revisability: 3 overlay rows, 1 interpreter class, 1 frame key, 11 grammar row cites (src/grammar/)
- #endings-changeability: 2 grammar row cites (src/grammar/)
- #whose-intention: 1 rejection, 3 pair-table rules, 15 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- want-and-decide.md
-->

# Want and decide {#want-and-decide}

English *I want to*, *I've decided to*, and *Alazun wants to* say what someone wants or has decided, not whether the act happens. Ageben says each with a `/th/` stance word, and its ending says how long a want lasts or whether a decision can change. Someone else's want or decision is their view, so it takes a holder, the person whose view the sentence gives.

### Want {#want}
<a id="desire"></a>
<!-- Agent summary: WANT = `thalo` + ending as a `/th/` stance word before the ordinary verb: the speaker wants the act; no claim that the act happens. `zazozon vowurol.` (Azozon walks) vs `zazozon thalom vowurol.` (I want Azozon to walk); own act: `zuwen thalom vowurol.` (I want to walk). With nothing else marked the want is the speaker's; someone else's want is their view → a holder says whose it is and how you know it. Wanting a person or thing → name the act that would get it, the person or thing in `/d/`: `zuwen thalom dazozon vayebel.` Ending = how long the wanting lasts, the settled-to-passing scale read as duration: `thalol` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) a want that keeps coming back; `thalom` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) the middle, *these days*, holds through this stretch of life, the form when unsure (knowing.md#when-unsure); `thalor` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) a want that will pass, a whim; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary proper name. Contrast set: `zalazun thalol vozuyel.`, `zalazun thalom vozuyel.`, `zalazun thalor vozuyel.` WANT + PLAN stack, WANT first: `zuwen thalol thagom vowurol.` *Against my wishes* = WANT after the hook `uom`, and then the event is claimed: `zazozon vowurol uom thalom.`; someone else's wishes → a holder between `uom` and WANT. Near misses: `zazozon theguyom vowurol.` (hopefully) = hope about whether a claim turns out true, `thalom` = wanting the act itself; a motive says which sake the act serves, not that it is wanted; SEEKING among a feeling's stacked urges = turning toward someone for comfort, not a plain want. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #want | rows 90b7f9252a95 | prose 3f561f557642 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/intention/core.ts)
form thalol = WANT-lasting | job wantLasting | set overlay.want
form thalom = WANT-these-days | job wantTheseDays | set overlay.want
form thalor = WANT-passing | job wantPassing | set overlay.want
row overlay.want.stance | word | allowed | each member of overlay.want
  slot: th {overlay.want}
  reads: frame:intention | family intention | reach clause | key overlay:want:stance
  prefer: slot late
  also cites: review-intermediate.md#intermediate-pick-one, want-and-decide.md#want, want-and-decide.md#want, want-and-decide.md#want, want-and-decide.md#want, want-and-decide.md#whose-intention, want-and-decide.md#whose-intention
  accept: zuwen th{member} vowurol.
  teach: zazozon thalol vowurol. ; zazozon thalom vowurol. ; zuwen thalom dazozon vayebel. ; zalazun vezuvel uom theyomazozon thalom.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which) · Doubling: [with another of its kind, the earlier covers the later](/clause#which-covers-which)*
<!-- /trait-badge -->

English *I want to …* says what you wish would happen. Put **`thalo`** plus an ending on `/th/` before the ordinary verb; this stance word is called **WANT**. The sentence then says you want the act, not that the act happens. (cue: same root as `alol` *shooting star*: a shooting star is where you make a wish)

Here's a plain report, and then the same sentence with WANT:

> `zazozon vowurol.`
>
> z-Azozon | v-walk
>
> "Azozon walks."

> `zazozon thalom vowurol.`
>
> z-Azozon | th-WANT-these-days | v-walk
>
> "I want Azozon to walk."

Like any `/th/` word with nothing else marked, the want is yours, the speaker's, and that holds here even though Azozon does the walking. For an act of your own, you are the subject as well:

> `zuwen thalom vowurol.`
>
> z-speaker | th-WANT-these-days | v-walk
>
> "I want to walk."

The ending says how long the wanting lasts. The `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on `thalom` is *these days*.

A want is in someone's mind, so someone else's want (*Azozon wants to walk*) is their view. WANT alone can't say that: you give it with a [holder](holder.md#naming-a-holder), the person whose view a sentence gives, with their name joined onto a channel or MAY. A channel is a stance word that says how you know.

In English you can also want a person or a thing (*want Azozon*). In Ageben, name the act that would get you the person or thing (*see*, *take*), and put the person or thing in `/d/` as usual.

> `zuwen thalom dazozon vayebel.`
>
> z-speaker | th-WANT-these-days | d-Azozon | v-see
>
> "I want to see Azozon."

> `zalazun thalom dazozon vayebel.`
>
> z-Alazun | th-WANT-these-days | d-Azozon | v-see
>
> "I want Alazun to see Azozon."

#### Endings: lastingness {#want-endings}

On `alo`, the endings `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} say how long the wanting lasts. They are the [settled-to-passing scale](/knowing#settled-to-passing), read as duration. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the word is an ordinary [proper name](proper-names.md#proper-name--n).

<!-- table-source: overlay@want-and-decide.md#want column=3 -->
| Word | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing |
|------|-----------|--------------|-------------|--------------|
| WANT | how long the wanting lasts | `thalol` a want that keeps coming back: *really want …* / *have long wanted …* | `thalom` a want that holds through this stretch of life: *want …* / *these days I want …* | `thalor` a want that will pass: *feel like …* / *have a whim to …* |

Here's one want with each ending:

> `zalazun thalol vozuyel.`
>
> z-Alazun | th-WANT-lasting | v-sing
>
> "I have long wanted Alazun to sing."

> `zalazun thalom vozuyel.`
>
> z-Alazun | th-WANT-these-days | v-sing
>
> "These days I want Alazun to sing."

> `zalazun thalor vozuyel.`
>
> z-Alazun | th-WANT-passing | v-sing
>
> "Right now I feel like having Alazun sing."

When you are unsure how long a want will last, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the best guess ([when unsure](/knowing#when-unsure)).

Wanting an act and [planning](/intention#plan-predict) it are different steps, and one sentence can say both. PLAN is the stance word for what you mean to do. WANT goes first, then PLAN:

> `zuwen thalol thagom vowurol.`
>
> z-speaker | th-WANT-lasting | th-plan-itinerary | v-walk
>
> "I have long wanted to walk, and I plan to."

For *against my wishes*, put WANT after the hook `uom` *contrary to* ([contrary to a stance](contrary-to.md#contrary-to-stance)). After `uom`, the stance word says what the event goes against and no longer applies to the claim. This sentence does say that Azozon walks:

> `zazozon vowurol uom thalom.`
>
> z-Azozon | v-walk | [contrary-to | th-WANT-these-days]
>
> "Azozon walks, against my wishes."

For someone else's wishes, a [holder](holder.md#naming-a-holder) goes between `uom` and WANT.

**Compare with:** [hopefully](feelings.md#speaker-attitude) (`theguyom`) is your hope about whether a claim turns out true, and `thalom` is wanting the act itself. `zazozon theguyom vowurol.` is *Hopefully Azozon is walking*; `zazozon thalom vowurol.` is *I want Azozon to walk*. The two differ after `uom` as well: `zazozon vowurol uom theguyom.` is *Azozon walks, against my hopes*, where the outcome was still open when you hoped, and `uom thalom` is against what you wanted done. [Motive](for-a-sake.md#sake-preference) says which sake the act serves, not that it is wanted. Among the [stacked urges](feelings.md#emotion-compose) of a feeling, SEEKING is a feeling turning toward someone for comfort, not a plain want.

### Saying you have decided, and how final it is {#decision-revisability}
<a id="decision"></a>
<a id="decision-mood"></a>
<!-- Agent summary: DECISION = `thoge` + ending as a `/th/` stance word before the ordinary verb: the speaker has made a choice; the speaker's when nothing else is marked; no claim that the act happens. `zuwen thogem vozuyel.` = I've decided to sing. As a plain noun or verb the root keeps its own meaning (`zogel` a checkmark, `vogel` to check / tick). DECISION ≠ PLAN: PLAN (`zuwen thagom vozuyel.`) = how fully planned, about a later act; DECISION = how readily the choice may change, carries no time (fits before the act and during it), takes no `/b/`, not even a time offset; act still ahead → add PLAN. ≠ a say word on yourself: `zuwen vowurol hwuzal.` (a promise others can hold you to) vs `zuwen thogel vowurol.` (a choice only you can see). Ending = how final the decision is, not how long the act lasts; the two ends of the settled-to-passing scale, as changeability on an unmet sake: `thogel` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) irreversible, *for good*; `thoger` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) temporary, *for now*; `thogem` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) leaves how final unstated, the form when unsure whether it is final (knowing.md#when-unsure); from the speaker it suggests the decision can still change (else `thogel`), an implicature like *no backups yet* on the speaker's own PLAN, not a claim; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name. Contrast: `zuwen thogel vozuyel.` vs `zuwen thoger vozuyel.` Stacked, the earlier covers the later (clause#which-covers-which); the usual order is WANT, PLAN, DECISION: `zuwen thagom thogel vowurol.`, `zuwen thalol thagom thogel vowurol.`; turned around, they still read in the order said: `zuwen thogel thagom vowurol.` = I've firmly decided to plan to walk, `zuwen thagom thalom vowurol.` = I plan to want to walk; PLAN and DECISION endings both run `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} most settled → `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} most passing: `zuwen thagor thoger vowurol.` *Against my decision* = DECISION after the hook `uom`: `zazozon vowurol uom thogem.`, `zuwen vowurol uom thogel.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #decision-revisability | rows 46314c7d12c0 | prose 6a88d41b6035 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/intention/core.ts)
form thogel = DECISION-irreversible | job decisionIrreversible | set overlay.decision
form thogem = DECISION | job decision | set overlay.decision
form thoger = DECISION-temporary | job decisionTemporary | set overlay.decision
row overlay.decision.stance | word | allowed | each member of overlay.decision
  slot: th {overlay.decision}
  reads: frame:intention | family intention | reach clause | key overlay:decision:stance
  prefer: slot late
  also cites: review-intermediate.md#intermediate-what-changes, want-and-decide.md#decision-revisability, want-and-decide.md#decision-revisability, want-and-decide.md#decision-revisability, want-and-decide.md#decision-revisability
  accept: zuwen th{member} vowurol.
  teach: zuwen thogel varal. ; zuwen thogem vozuyel.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which) · Doubling: [with another of its kind, the earlier covers the later](/clause#which-covers-which)*
<!-- /trait-badge -->

English *I've decided to …* says you have made a choice. Put **`thoge`** plus an ending on `/th/` before the ordinary verb; this word is called **DECISION**. Like PLAN, it is yours when nothing else is marked, and it does not say the act happens. Its ending says whether the decision is final or only for now, or leaves that unstated, so you can say how open a choice is without changing the verb. (cue: same root as `ogel` *check*: a checkmark confirms a choice)

> `zuwen thogem vozuyel.`
>
> z-speaker | th-DECISION | v-sing
>
> "I've decided to sing."

As a plain noun or verb, the root keeps its own meaning (`zogel` *a checkmark*; `vogel` *to check / tick*).

DECISION and PLAN say different things about the same act. [PLAN](/intention#plan-predict) says how fully you have planned a later act:

> `zuwen thagom vozuyel.`
>
> z-speaker | th-plan-itinerary | v-sing
>
> "I plan to sing."

DECISION says how readily you may change a choice, and it carries no time. It says what you chose, not that the act still lies ahead: `zuwen thogem vozuyel.` fits *I've decided to sing* before you start and *I'm singing by choice* while you sing. Because it carries no time, DECISION takes no `/b/`, not even a time offset. To say the act is still ahead, add PLAN.

**Compare with:** a [say word](permission-consent.md#say-words) on yourself is a yes you give openly. `zuwen vowurol hwuzal.` is *I promise to walk*, which others can hold you to; `zuwen thogel vowurol.` is *I've decided for good to walk*, a choice only you can see.

#### Endings: how final the decision is {#endings-changeability}
<a id="decision-changeability"></a>

The ending on DECISION says how final the decision is, not how long the act lasts. The endings are the [settled-to-passing scale](/knowing#settled-to-passing), read as finality: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} are its two ends, as they are for [changeability](/sakes#sake-changeability) on an unmet sake, so `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is irreversible and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is temporary. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves how final the decision is unstated. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the word is an ordinary [name](proper-names.md#proper-name--n).

<!-- table-source: overlay@want-and-decide.md#decision-revisability column=3 -->
| Word | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing |
|------|-----------|--------------|-------------|--------------|
| DECISION | how final the decision is | `thogel` irreversible: *have decided for good to …* | `thogem` how final unstated: *have decided to …* | `thoger` temporary: *have decided for now to …* |

`zuwen thogem vozuyel.`, the first DECISION example above, has `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Here's the same decision at the two ends:

> `zuwen thogel vozuyel.`
>
> z-speaker | th-DECISION-irreversible | v-sing
>
> "I've decided for good to sing."

> `zuwen thoger vozuyel.`
>
> z-speaker | th-DECISION-temporary | v-sing
>
> "I've decided for now to sing."

Use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} when you don't know whether the decision is final ([when unsure](/knowing#when-unsure)). You know how firm your own decision is, though, so when you say `thogem`, a listener takes it that the choice can still change: if it were final, you would have said `thogel`. This is a hint, not a claim, like *no backups yet* on your own [PLAN](/intention#plan-predict).

To say both how detailed a plan is and how firm the decision is, put DECISION after [PLAN](/intention#plan-predict). As with any two words about the whole claim, [the earlier covers the later](/clause#which-covers-which): in the example below you plan the walk, and the choice to make it is final. A want comes before both, so the usual order is want, plan, decision:

> `zuwen thagom thogel vowurol.`
>
> z-speaker | th-plan-itinerary | th-DECISION-irreversible | v-walk
>
> "I plan to walk, and that choice is final."

With WANT in front, `zuwen thalol thagom thogel vowurol.` is *I have long wanted to walk, I plan to, and that choice is final*.

In another order, the earlier word still covers the later. DECISION before PLAN means the choice you made is to plan:

> `zuwen thogel thagom vowurol.`
>
> z-speaker | th-DECISION-irreversible | th-plan-itinerary | v-walk
>
> "I've firmly decided to plan to walk."

PLAN before WANT is a plan to want something: `zuwen thagom thalom vowurol.` is *I plan to want to walk*.

PLAN and DECISION endings run the same way, from `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the most settled to `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the most passing. Here both words take `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}:

> `zuwen thagor thoger vowurol.`
>
> z-speaker | th-plan-sketch | th-DECISION-temporary | v-walk
>
> "I intend to walk, details open, and I've decided that for now."

To say an event goes against a decision (*against my decision*), put DECISION after the hook `uom` ([contrary to a stance](contrary-to.md#contrary-to-stance)), as you do with WANT.

> `zazozon vowurol uom thogem.`
>
> z-Azozon | v-walk | [contrary-to | th-DECISION]
>
> "Azozon walks, against my decision."

The decision keeps its ending after `uom`, and the event can be your own act:

> `zuwen vowurol uom thogel.`
>
> z-speaker | v-walk | [contrary-to | th-DECISION-irreversible]
>
> "I walk, against my own final decision."

### Someone else's want or decision {#whose-intention}
<!-- Agent summary: bare WANT / DECISION = the speaker's (`zazozon thalom vowurol.` = I want Azozon to walk); neither takes a `/b/` for whose it is. Someone else's want or decision = their view → a holder (their name joined onto a channel or MAY; a channel says how you know) before the stance: `zazozon thebamazozon thalom vowurol.` (I hear Azozon wants to walk), `zazozon theyomazozon thogem vowurol.` (I gather Azozon has decided to walk). Someone else's *hopes* = holder + WANT: `zalazun theyomazozon thalom vowurol.` *Against their wishes* = `uom`, then the holder word, then the stance: `zalazun vezuvel uom theyomazozon thalom.` Question: bare WANT / PLAN / DECISION asks about the listener's mind, no holder (`yel zawan vowurol thalom.`); a holder in a question asks how the listener can tell what that person has in mind (`yel zazozon vowurol theyomazozon thalom.`); a rhetorical question is the speaker's claim, so its stance stays the speaker's. *We*: the stance alone is still the speaker's, the group as subject (`zayan thalom vowurol.` = I want us to walk); to claim the listener shares it → the interlocutors as holder (`zayan theyomayan thalom vowurol.`); exclusive *we* → `uwenx` as subject (`zuwenx thalom vowurol.`), the others' wants → them as holder (`theyomazozonx`); the speaker is never a holder. Near miss: requirement `zazozon vowurol hwuvom blalazun.` (Alazun requires Azozon to walk) = a demand on Azozon, who owes the walk, vs `zazozon thogem vowurol.` (I've decided that Azozon walks) = the speaker chose how things go, nothing asked of Azozon. A counted noun (*five dogs*) in `/b/` right after WANT or PLAN = whose it is, so not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #whose-intention | rows 946e33951d48 | prose 882f65cd779f | confirmed by agent 2026-12-22, prose changed
rows: 2 (src/grammar/intention/core.ts)
form thalol = WANT-lasting | job wantLasting | set overlay.want
form thalom = WANT-these-days | job wantTheseDays | set overlay.want
form thalor = WANT-passing | job wantPassing | set overlay.want
form thagor = plan-sketch | job planSketch | set overlay.plan
form thagom = plan-itinerary | job planItinerary | set overlay.plan
form thagol = plan-atlas | job planAtlas | set overlay.plan
form thogel = DECISION-irreversible | job decisionIrreversible | set overlay.decision
form thogem = DECISION | job decision | set overlay.decision
form thoger = DECISION-temporary | job decisionTemporary | set overlay.decision
row intentionHost | partner | closed | rejects intentionHost
  slot: th {overlay.want} ; th {overlay.plan} ; th {overlay.decision}
  partner: after * [forbidden, adjacent, except th {overlay.want} + family number or amount family number on b root azero|umuro|ugoru|azuro|ogoro|amalo|ovuva -m, except th {overlay.plan} + family number or amount family number on b root azero|umuro|ugoru|azuro|ogoro|amalo|ovuva -m]
  decision: D-46
  advice: Someone else's want, plan or decision goes through a holder (`zazozon theyomazozon thogem vowurol.`).
  also cites: want-and-decide.md#decision-revisability, stance-bars.md#who-sets-the-bar, stance-bars.md#who-sets-the-bar, want-and-decide.md#want, want-and-decide.md#decision-revisability, want-and-decide.md#whose-intention, want-and-decide.md#whose-intention, want-and-decide.md#whose-intention, stance-bars.md#who-sets-the-bar, stance-bars.md#who-sets-the-bar, want-and-decide.md#whose-intention, want-and-decide.md#whose-intention, want-and-decide.md#want
  accept: zazozon thalom blugorum grugel vowurol.
  teach: zazozon theyomazozon thogem vowurol. ; zanal thalom blugorum gragel zuol garolem.
  reject: zazozon thalom blalazun vowurol. (intentionHost)
pair force over intention: no solver row
-->

English *Azozon wants to walk* and *Azozon has decided to walk* report what is in someone else's mind as if you could see it. In Ageben, WANT and DECISION with nothing else marked are yours, and neither takes a `/b/` for whose it is. `zazozon thalom vowurol.` is *I want Azozon to walk*: Azozon does the walking, and the want is yours.

A count changes nothing: *five dogs* in `/b/` right after WANT or PLAN would still say whose it is, so it isn't a sentence there.

Someone else's want or decision is their view, so you give it with a [holder](/holder#naming-a-holder): the person whose view the sentence gives, with their name joined onto a channel or MAY. The channels on this page are `thebam` (*I hear*) and `theyom` (*I gather*), stance words that say how you know. That keeps a guess about someone's intentions from sounding like a fact.

After a holder, WANT and DECISION are the holder's, just as PLAN is for [someone else's plan](/holder#holder-plans-and-motives). Look for the holder word right before the stance:

> `zazozon thebamazozon thalom vowurol.`
>
> z-Azozon | th-REPORTED-Azozon | th-WANT-these-days | v-walk
>
> "I hear Azozon wants to walk."

> `zazozon theyomazozon thogem vowurol.`
>
> z-Azozon | th-CLUES-Azozon | th-DECISION | v-walk
>
> "I gather Azozon has decided to walk."

English *hopes* for someone else is the same form, since someone else's hope is their want: `zalazun theyomazozon thalom vowurol.` is *I gather Azozon hopes Alazun walks*.

For *against their wishes*, write `uom`, then the holder word, then the stance:

> `zalazun vezuvel uom theyomazozon thalom.`
>
> z-Alazun | v-sleep | [contrary-to | th-CLUES-Azozon | th-WANT-these-days]
>
> "Alazun sleeps, against Azozon's wishes, as far as I can tell."

In a question, a bare WANT, PLAN, or DECISION asks about the listener's mind, with no holder. You are asking, not claiming, just as a channel in a question asks about the listener's grounds ([forecasts](evidentiality.md#forecast-question)).

> `yel zawan vowurol thalom.`
>
> y-question | z-listener | v-walk | th-WANT-these-days
>
> "Do you want to walk?"

A holder in a question asks how the listener can tell what that person has in mind:

> `yel zazozon vowurol theyomazozon thalom.`
>
> y-question | z-Azozon | v-walk | th-CLUES-Azozon | th-WANT-these-days
>
> "Can you tell whether Azozon wants to walk?"

A rhetorical question is your own claim, so its stance stays yours.

With *we*, WANT, PLAN, or DECISION alone is still yours, with the group as the subject:

> `zayan thalom vowurol.`
>
> z-interlocutors | th-WANT-these-days | v-walk
>
> "I want us to walk."

To claim the listener shares the want, make the interlocutors the holder, which still says how you know:

> `zayan theyomayan thalom vowurol.`
>
> z-interlocutors | th-CLUES-interlocutors | th-WANT-these-days | v-walk
>
> "I gather we both want to walk."

For exclusive *we* (you and your people), the group `uwenx` is the subject. For the others' wants, name them as holder (`theyomazozonx`). You are never a holder yourself: your own view needs no holder.

> `zuwenx thalom vowurol.`
>
> z-speaker-x | th-WANT-these-days | v-walk
>
> "I want us to walk." (my people and me)

**Compare with:** [requirement](permission-consent.md#requirement) `zazozon vowurol hwuvom blalazun.` (*Alazun requires Azozon to walk*) puts a demand on Azozon, who now owes the walk. `zazozon thogem vowurol.` (*I've decided that Azozon walks*) says only that you chose how things go, the way a coach decides who plays, with nothing asked of Azozon.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a birthday party

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *want-these-days* | `thalom` | 🌠 from *shooting star*: a wish |
| *DECISION* | `thogem` | ✅ from *check*: the box is ticked |
| *pen* | `abewol` | 🖊️ |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *I* | `uwen` |
| *PLAN* | `thagom` |
| *CLUES* | `theyom` |
| *REPORTED* | `thebam` |
| *cake* | `egodel` |
| *present* | `ewal` |
| *walk* | `vowurol` |
| *sing* | `vozuyel` |
| *sit* | `vehohel` |
| *tell* | `vezuyol` |
| *see* | `vayebel` |
| *sleep* | `vezuvel` |
| *find* | `vumewel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Right now I feel like having Azozon sing.*

::: details Show answer
`zazozon thalor vozuyel.`

z-Azozon | th-WANT-passing | v-sing
:::

**2.** *I hear Azozon wants to see the cake.*

::: details Show answer
`zazozon thebamazozon thalom degodel vayebel.`

z-Azozon | th-REPORTED-Azozon | th-WANT-these-days | d-cake | v-see
:::

**3.** *Azozon walks, against my wishes.*

::: details Show answer
`zazozon vowurol uom thalom.`

z-Azozon | v-walk | [contrary-to | th-WANT-these-days]
:::

**4.** *I've decided to sit down.*

::: details Show answer
`zuwen thogem vehohel.`

z-speaker | th-DECISION | v-sit
:::

**5.** *I've decided for now to talk to Alazun.*

::: details Show answer
`zuwen thoger vezuyol balazun.`

z-speaker | th-DECISION-temporary | v-tell | b-Alazun
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon theyomazozon thogem vowurol.`

::: details Show answer
z-Azozon | th-CLUES-Azozon | th-DECISION | v-walk

*I gather Azozon has decided to walk.*
:::

**2.** `zalazun vezuvel uom theyomazozon thalom.`

::: details Show answer
z-Alazun | v-sleep | [contrary-to | th-CLUES-Azozon | th-WANT-these-days]

*Alazun sleeps, against Azozon's wishes, as far as I can tell.*
:::

**3.** `zahelan thalol thagom dewal vumewel.`

::: details Show answer
z-Ahelan | th-WANT-lasting | th-plan-itinerary | d-present | v-find

*I have long wanted Ahelan to find a present, and I plan for that.*
:::

**4.** `zahelan thagom thogel dabewol vumewel.`

::: details Show answer
z-Ahelan | th-plan-itinerary | th-DECISION-irreversible | d-pen | v-find

*I plan for Ahelan to find a pen, and that choice is final.*
:::

**5.** `zazozon vezuyol uom thogem.`

::: details Show answer
z-Azozon | v-tell | [contrary-to | th-DECISION]

*Azozon speaks, against my decision.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *I have long wanted Alazun to sing.* `zalazun thalol vozuyel.` or `zalazun thalor vozuyel.`

::: details Show answer
`zalazun thalol vozuyel.`

z-Alazun | th-WANT-lasting | v-sing

**-l** keeps coming back; **-r** is a whim that will pass.
:::

#### What changes {#intermediate-what-changes}

**1.** `zuwen thalom vowurol.` / `zuwen thalol vowurol.`

::: details Show answer
z-speaker | th-WANT-these-days | v-walk

z-speaker | th-WANT-lasting | v-walk

With **`thalom`**, the want holds through this stretch of life, *these days*. With **`thalol`**, it keeps coming back.
:::

**2.** `zuwen thogem vehohel.` / `zuwen thogel vehohel.`

::: details Show answer
z-speaker | th-DECISION | v-sit

z-speaker | th-DECISION-irreversible | v-sit

With **`thogem`**, how final the choice is goes unstated, so a listener takes it that the choice can still change. With **`thogel`**, it is final.
:::
