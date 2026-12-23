---
band: intermediate
checkpoint:
  path: 86
  status: exists
  setting: a film set
  introduces: >-
    Reach vowels on role words; acting as on `/h/` (slot-part compound); places, tools, and times as landmarks;
    content-rule parts (manner **`h`{data-form=form.roleLetter.adverb}** pointer or compound)
  notes: >-
    Viewpoint laterals are Intermediate on `viewpoint.md`. Include at least one content part and one acting-as item
movedFrom:
  - from: /role-scope.html
    note: Public URL after renaming role-scope.md to role-parts.md.
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #role-parts: 1 grammar row cite (src/grammar/)
- #reach: 14 grammar row cites (src/grammar/)
- #acting-as: 1 construction home, 6 grammar row cites (src/grammar/)
- #places-tools-times: 9 grammar row cites (src/grammar/)
- #content-of-the-event: 13 construction homes, 2 rejections, 44 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- role-parts.md
-->

# Role parts {#role-parts}

English *a teacher*, *as a teacher*, *the way it was done*, and *that knife* mix a person's role, the role an act is done in, a quality of an event, and a landmark. In Ageben these take different forms: a **role word** names a participant or a quality of the event, and a place, tool, or time is a landmark with a hook. The sections below cover how far a role holds (its reach vowel), a role word used as an adverb for the role an act is done in, landmarks, which have no role word, and the part consonant that makes a role word name a quality of the event.

### Reach across scenes (`e`{data-form=form.vowelSeries.front}, `a`{data-form=form.vowelSeries.open}, pairs) {#reach}
<!-- Agent summary: a role word takes every label reach vowel and pair (label-seams.md#reach-vowels, #reach-stacks) in its label-reach slot right after `w`{data-form=form.wordMark.roleMarker}, read as in the `th`{data-form=form.wordMark.reachSeam} seam: `zwazeduyol` a teacher type, `gwuozeduyol` not acting as a teacher here, `zazozon gwezeduyol blalazun.` = Azozon is a teacher to Alazun. What differs on a role word: the reach comes first, no `th`{data-form=form.wordMark.reachSeam} reach after its stem (`zwuzeduyothel`{data-form=none} is not a word); a role word always has a reach (a plain label can leave it out). Unsure which reach → `u`{data-form=form.vowelSeries.close}: one act is enough, no claim about how often. Role pointers take reach too: `zwuzer` the latest doer, `zwozer` the latest doer in their practiced role; with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `dwuzem` what they did (this time), `dwozem` their practice, their craft. On `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (a new one) the reach changes nothing: `zwozel` = `zwuzel`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #reach | rows 9e33d5bfd84c | prose d2d5fb0dc714 | confirmed by agent 2026-12-19, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
row reserved.roleReachAfterStem | word | closed
  shape: [word] PoS:z|d|b|g|h w:w reach:a|e|o|u|ao|ae|oe|ua|ue|uo part:z|d|b|g|w|h|th|x|y ROOT:root ((x:x ROOT:root))* reach:tha|the|tho|thu|thao|thae|thoe|thua|thue|thuo ending:l|m|n|r|rl|rm|rn plural:x?
  decision: design-decisions.md#role-reach-at-the-front
  advice: Write the reach once, right after `w` (`zwuzeduyol`).
  also cites: role-parts.md#reach
  reject: zwazuduyethel vezuvel.
-->

English tells *someone who teaches* apart from *a teacher*, *a teacher to Alazun*, and *a teacher type*. On a role word, the reach vowel after `w`{data-form=form.wordMark.roleMarker} says which of these you mean. So far you've used `u`{data-form=form.vowelSeries.close} and `o`{data-form=form.vowelSeries.back} there, and a role word takes every [label reach](/label-seams#reach-vowels) vowel in that spot, pairs included. Each one reads as it does in the `th`{data-form=form.wordMark.reachSeam} seam, and each pair as in [stacked reach](/label-seams#reach-stacks): `zwazeduyol` is *a teacher type*, `gwuozeduyol` *is not acting as a teacher here*, and with pair reach `e`{data-form=form.vowelSeries.front} on `/ɡ/` the party goes in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word:

> `zazozon gwezeduyol blalazun.`
>
> z-Azozon | [g-pair-agent-teach | bl-Alazun]
>
> "Azozon is a teacher to Alazun."

Two things are different on a role word. Its reach comes first, so a `th`{data-form=form.wordMark.reachSeam} reach after a role word's stem (`zwuzeduyothel`{data-form=none}) is not a word. And a role word always has a reach: a plain label can leave it out, but a role word can't. When you can't tell which reach fits, use `u`{data-form=form.vowelSeries.close}: one act is enough for it, and it says nothing about how often (`zwuzeduyol` *someone who teaches*).

Reach works on [role pointers](/pronouns#role-pointers) too, the short words that point back to someone by the part they played in an earlier event. `zwuzer` is *the latest doer*, and `zwozer` is *the latest doer, in their practiced role*: after *Azozon teaches*, `zwozer` is Azozon as a teacher. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the same two vowels tell one act from a practice. `dwuzem` is *what they did (this time)*:

> `zazozon veduyol. zahelan dwuzem vayebel.`
>
> z-Azozon | v-teach . z-Ahelan | d-←episode-agent.same.part | v-see
>
> "Azozon teaches. Ahelan sees what Azozon did this time."

`dwozem` is *their practice, their craft*:

> `zazozon veduyol. zahelan dwozem vayebel.`
>
> z-Azozon | v-teach . z-Ahelan | d-←role-agent.same.part | v-see
>
> "Azozon teaches. Ahelan sees Azozon's craft."

A pointer with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is [a new one](/pronouns#a-new-one), which had no part in the earlier event, so on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the reach vowel changes nothing: `zwozel` says the same as `zwuzel`, *another one*.

> `zodozel vowurol. zwozel veruvol.`
>
> z-dog | v-walk . z-←role-agent.same.new | v-run
>
> "A dog walks. Another one runs."

### Acting as (`/h/`) {#acting-as}
<!-- Agent summary: a role compound with a participant part (`z`{data-form=form.roleLetter.subject}, `d`{data-form=form.roleLetter.object}, `b`{data-form=form.roleLetter.extraNoun}) on `/h/` = the role the act is done in (a person cannot be an adverb): `zazozon vezuyol hwozeduyol.` = Azozon speaks as a teacher. Reach as usual: `hwuzeduyol` as the one teaching this time, `hwozeduyol` as a teacher, `hwezeduyol blalazun` as a teacher to Alazun (pair `e`{data-form=form.vowelSeries.front} takes its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} party, as on `/ɡ/`), `hwuozeduyol` not as a teacher (off duty). Other parts: `hwodebebul` as a patient (`d`{data-form=form.roleLetter.object}), `hwobezuyol` as a confidant (`b`{data-form=form.roleLetter.extraNoun}). Near misses: resemblance = likeness (`zazozon vezuyol hewem blwozeduyol.` = Azozon speaks like a teacher); `/ɡ/` says the person is one (`zazozon gwozeduyol.`); an ordinary `/h/` adverb = how the event goes (`hadurom`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #acting-as | rows 54d428cc1639 | prose b1d06ef07b95 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/roles/parts.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.actingAs | word | allowed
  slot: h root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#acting-as, role-parts.md#acting-as, role-parts.md#acting-as, role-parts.md#acting-as
  accept: zazozon vezuyol hwozeduyol.
  teach: zazozon vezuyol hwozeduyol. ; zalazun vezuyol hwodebebul.
-->

English *as a teacher, I …* names the role the act is done in, and adds no person to the event. Write the same role compound, with a part consonant for a participant (`z`{data-form=form.roleLetter.subject}, `d`{data-form=form.roleLetter.object}, or `b`{data-form=form.roleLetter.extraNoun}), on `/h/`. A person can't be an adverb, so on `/h/` the word means the role.

> `zazozon vezuyol hwozeduyol.`
>
> z-Azozon | v-tell | h-role-agent-teach
>
> "Azozon speaks as a teacher."

The reach vowel means what it means on any role word. Pair reach `e`{data-form=form.vowelSeries.front} takes its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} party, as on `/ɡ/`.

| Ageben | English |
|--------|---------|
| `hwuzeduyol` | *as the one teaching this time* |
| `hwozeduyol` | *as a teacher* |
| `hwezeduyol blalazun` | *as a teacher to Alazun* |
| `hwuozeduyol` | *not as a teacher* (off duty) |
| `hwodebebul` | *as a patient* (the one a doctor treats) |
| `hwobezuyol` | *as a confidant* |

The first four rows are one role, the doer of teaching, at four reaches. The last two have a different part consonant, so the role is a different participant's. `hwodebebul` has `d`{data-form=form.roleLetter.object}, the one the event acts on, and `hwobezuyol` has `b`{data-form=form.roleLetter.extraNoun}, the extra `/b/` party of a telling, who is the person told.

> `zalazun vezuyol hwodebebul.`
>
> z-Alazun | v-tell | h-role-patient-pill
>
> "Alazun speaks as a patient."

Don't use this form for English *like a teacher*. That's resemblance, which is [likeness](/relations#likeness): the role compound is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} partner of `hewem` *like*, and it isn't on `/h/` itself.

> `zazozon vezuyol hewem blwozeduyol.`
>
> z-Azozon | v-tell | [h-like | bl-role-agent-teach]
>
> "Azozon speaks like a teacher."

**Compare with:** `zazozon gwozeduyol.` says Azozon *is* a teacher. `zazozon vezuyol hwozeduyol.` says the speaking is done in that role.

**Compare with:** an ordinary `/h/` adverb is how the event goes (`hadurom` *hastily*).

### Places, tools, and times {#places-tools-times}
<!-- Agent summary: a role compound names participants only (the doer, what the event acts on or makes, the extra `/b/` party); a place, tool, or time = a landmark on an extra-noun hook (`al blohahal`, `aol blanewul`), no role compound. A kind of tool, place, or time → an ordinary compound with a head root (`daruyoxuwal` a writing tool, `dezuvexodurol` bedtime). The landmark a clause named, as a thing → resume its noun (`zazozon vuguyol aol blanewul. zahelan danewur vayebel.`). That landmark as a place or means → the hook's own pointer: `ar` in there, `er` there, `ur` from there, `aor` with it (`zazozon vuguyol aol blanewul. zahelan vuguyol aor.`). A landmark nobody named → say it as *somewhere* with `el blar`, then the pointer (`zazozon vezuvel el blar. zahelan vezuvel er.`). Who pays, who it is for → the hook in a clause (`uol` against, `ol` for, plus `/b/`), then a resume. -->

English *a writing tool*, *bedtime*, and *that knife* name a tool or a time, where *a teacher* names someone who takes part in an event. A role compound names a participant only: the doer, what the event acts on or makes, or the extra `/b/` party. A place, tool, or time is a landmark, brought in with an [extra-noun hook](/hooks#extra-noun) (`al blohahal` *in a house*, `aol blanewul` *using a knife*), and it has no role compound. Name it with words you already have:

| Job | Ageben | English |
|-----|--------|---------|
| a kind of tool, place, or time | an ordinary [compound](/compounds#two-roots-one-word) with a head root: `daruyoxuwal` (write + tool), `dezuvexodurol` (sleep + time) | *a writing tool*, *bedtime* |
| the landmark a clause named | resume its noun: after `aol blanewul`, `danewur` | *that knife* |
| that landmark as a place or means | the hook's own [pointer](in-clause-hooks.md#hook-resume): `ar` *in there*, `er` *there*, `ur` *from there*, `aor` *with it* | *there*, *with it* |
| a landmark nobody named | say it as *somewhere* with `el blar`, then point back with the hook's pointer | *wherever it happened* |
| who pays, who it is for | the hook in a clause (`uol` *against*, `ol` *for* plus `/b/`), then a resume | *the one it was stolen from* |

A kind of tool, place, or time is an ordinary compound whose head root is the tool, place, or time. Here the roots are *write* and *tool*:

> `zazozon daruyoxuwal vayebel.`
>
> z-Azozon | d-write-x-tool | v-see
>
> "Azozon sees a writing tool."

Once a clause has named a landmark, you can point back to it in two ways. Resume the noun when you mean the thing:

> `zazozon vuguyol aol blanewul. zahelan danewur vayebel.`
>
> z-Azozon | v-cook | [using | bl-knife] . z-Ahelan | d-←knife | v-see
>
> "Azozon cooks with a knife. Ahelan sees the knife."

Use the hook's own pointer when the landmark is a place or a means again. The pointer is the hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and no `/b/` word, and it points back to the landmark already in play:

> `zazozon vuguyol aol blanewul. zahelan vuguyol aor.`
>
> z-Azozon | v-cook | [using | bl-knife] . z-Ahelan | v-cook | with.it
>
> "Azozon cooks with a knife. Ahelan cooks with it too."

The place pointers go in the same spot. `ar` is *in there*, `er` is *there*, and `ur` is *from there*:

> `zazozon vezuvel al blohahal. zahelan vezuvel ar.`
>
> z-Azozon | v-sleep | [in | bl-house] . z-Ahelan | v-sleep | in.there
>
> "Azozon sleeps in a house. Ahelan sleeps in there."

When nobody has named the landmark, name it as *somewhere* with [`el blar`](/here-there#place-indefinites). The pointer then has a place to point back to:

> `zazozon vezuvel el blar. zahelan vezuvel er.`
>
> z-Azozon | v-sleep | [at | bl-something] . z-Ahelan | v-sleep | there
>
> "Azozon sleeps somewhere. Ahelan sleeps there too."

*Who pays* and *who it is for* work like the named landmark. Name the person or thing in a clause on a hook, `uol` *against* or `ol` *for*, and then resume the noun. After `zazozon vuguyol ol blodozel.` (*Azozon cooks for a dog*), `dodozer` is *that dog*, the one it was cooked for.

### Content of the event {#content-of-the-event}
<!-- Agent summary: the role-word shape with a quality part after the reach vowel = a quality of the event, as a thing you can talk about, resume, or point to: `dwuhowurol` a way of walking; a participant part on the same stem still names a participant (`dwuzowurol` someone who walks). Parts (compound, pointer): `h`{data-form=form.roleLetter.adverb} how, when, or where it happened (`dwuhowurol`, `dwuher`); `g`{data-form=form.roleLetter.adjective} the state it leaves its participant in (`dwuguguyol`, `dwuger`); `th`{data-form=form.roleLetter.stance} a reason, thought, or feeling about it (`dwuthowurol`, `dwuther`); `w`{data-form=form.roleLetter.nextDescriber} how much or how intense (`dwuwowurol`, `dwuwer`); `y`{data-form=form.roleLetter.act} the turn that said it (`dwuyowurol`, `dwuyer`); `x`{data-form=form.roleLetter.joiner} what followed from it (`dwuxowurol`, `dwuxer`); `v`{data-form=form.roleLetter.verb} the event itself (pointer `dwuver` only: the event noun is the stem, `dowurol`). A pointer drops the stem and reads the latest matching event: `zazozon vowurol hadurom. zahelan dwuher vayebel.` = Ahelan sees the way it was done; `h`{data-form=form.roleLetter.adverb} pointer reads the event's manner, state, reason or extent words on `/h/`; no manner word → the event's own manner, unnamed. Reach still applies (`dwohowurol` someone's usual way of walking, `dwahowurol` a walking style). `g`{data-form=form.roleLetter.adjective} pointer = the `/d/` participant's state when the event has one, else the `/z/` participant's. `w`{data-form=form.roleLetter.nextDescriber} pointer = the event's own extent (a `/w/` word grades the next adjective, never the event). No `a`{data-form=form.letter.openVowel} pointer on `g`{data-form=form.roleLetter.adjective} or `w`{data-form=form.roleLetter.nextDescriber}. `th`{data-form=form.roleLetter.stance} pointer reads sake words, feeling roots, causation hinges on `/th/`; with none, still the reason for it. `y`{data-form=form.roleLetter.act} pointers reach turns: `dwuyer` the latest turn, `dwuyar` the one before it, `dwuyor` this very turn, `dwuyur` whatever was said; a statement with no act word is a turn too (`zazozon vowurol. zahelan dwuyer vayebel.`); `dwuyem` what the saying did. `x`{data-form=form.roleLetter.joiner} pointer = the event of the next sentence when it opened with a consequence linker (`xahom`, `xahol`). A landmark is a thing (resume, or a hook pointer); an `h`{data-form=form.roleLetter.adverb} part is a quality of the event. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #content-of-the-event | rows bc199b277380 | prose ddab017d43b0 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
row roleCompoundEventPart | word | allowed
  shape: [word] PoS:z|d|b|g|h w:w reach:a|e|o|u|ao|ae|oe|ua|ue|uo part:v ROOT:root ((x:x ROOT:root))* ending:l|m|n|r|rl|rm|rn plural:x?
  also cites: roles.md#the-event-itself, role-parts.md#content-of-the-event, roles.md#the-event-itself
  accept: zazozon dowurol vayebel.
  teach: dowurol ; zazozon duvuvul vayebel.
  reject: zwavowurel vezuvel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #content-of-the-event | rows 48acddc7cf10 | prose ddab017d43b0 | confirmed by agent 2026-12-23, prose unchanged
rows: 16 (src/grammar/roles/parts.ts)
form role / pointer | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.part.adverb | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event, role-parts.md#content-of-the-event, role-parts.md#content-of-the-event, role-parts.md#content-of-the-event
  accept: dwuhowurol vayebel.
  teach: dwuhowurol vayebel.
row role.part.adjective | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event
  accept: dwuguguyol vayebel.
  teach: dwuguguyol
row role.part.stance | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event
  accept: dwuthowurol vayebel.
  teach: dwuthowurol
row role.part.nextDescriber | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event
  accept: dwuwowurol vayebel.
  teach: dwuwowurol
row role.part.act | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event
  accept: dwuyowurol vayebel.
  teach: dwuyowurol
row role.part.joiner | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event
  accept: dwuxowurol vayebel.
  teach: dwuxowurol
row pointer.part.adverb | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  solve: fn Translator.term
  also cites: role-parts.md#content-of-the-event, role-parts.md#content-of-the-event
  accept: zazozon vowurol hadurom. zahelan dwuher vayebel.
  teach: zazozon vowurol hadurom. zahelan dwuher vayebel.
row pointer.part.adjective | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  solve: fn Translator.term
  also cites: role-parts.md#content-of-the-event, role-parts.md#content-of-the-event
  accept: zazozon dalazun vabuvul. zahelan dwuger vayebel.
  teach: zazozon dalazun vabuvul. zahelan dwuger vayebel. ; zazozon veruvol. zahelan dwuger vayebel.
row pointer.part.stance | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  solve: fn Translator.term
  also cites: role-parts.md#content-of-the-event, role-parts.md#content-of-the-event
  accept: zazozon vowurol. zahelan dwuther vayebel.
  teach: zazozon vowurol. zahelan dwuther vayebel.
row pointer.part.nextDescriber | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  solve: fn Translator.term
  also cites: role-parts.md#content-of-the-event, role-parts.md#content-of-the-event
  accept: zazozon vowurol. zahelan dwuwer vayebel.
  teach: zazozon vowurol. zahelan dwuwer vayebel.
row pointer.part.act | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event, role-parts.md#content-of-the-event
  accept: yel zazozon vowurol. zahelan dwuyer vayebel.
  teach: zazozon vowurol. zahelan dwuyer vayebel.
row pointer.part.joiner | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event, role-parts.md#content-of-the-event
  accept: zazozon vabuvul. xahom zalazun vozumul. zahelan dwuxer vayebel.
  teach: zazozon vabuvul. xahom zalazun vozumul. zahelan dwuxer vayebel.
row pointer.part.verb | word | allowed
  slot: root pointer {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: role-parts.md#content-of-the-event
  accept: zazozon vowurol. zahelan dwuver vayebel.
  teach: zazozon vowurol. zahelan dwuver vayebel.
row pointerOtherState | word | allowed | rejects pointerOtherState
  slot: pointer a part g
  also cites: role-parts.md#content-of-the-event
  accept: zazozon dodozel vowurol. zahelan dwuger vayebel.
  teach: zazozon veruvol. zahelan dwuger vayebel.
  reject: zazozon vowurol. zahelan dwugar vayebel.
row pointerOtherExtent | word | allowed | rejects pointerOtherExtent
  slot: pointer a part w
  also cites: role-parts.md#content-of-the-event
  accept: zazozon vowurol. zahelan dwuwer vayebel.
  teach: zazozon vowurol. zahelan dwuwer vayebel.
  reject: zazozon dodozel vowurol. zahelan dwuwar vayebel.
row reserved.roleNonPart | word | closed
  shape: [word] PoS:z|d|b|g|h w:w reach:a|e|o|u|ao|ae|oe|ua|ue|uo ((nonPart:l|m|n|r vowel:a|e|o|u{1,2}) | (part:z|d|b|v|g|w|h|th|x|y vowel:a|e|o|u{2,2})) ending:l|m|n|r|rl|rm|rn plural:x?
  decision: design-decisions.md#kind-indefinites
  advice: Use a part consonant: `z` `d` `b` `h` `g` `th` `w` `y` `x` `v`.
  reject: zweyual vowurol.
-->

English *the way it was done*, *what it left them*, *what came of it*, or *that remark* names a quality of an event, not a person in it. Write the same role-word shape, and put a part consonant for that quality after the reach vowel. The word is then a thing you can talk about, resume, or point to.

> `dwuhowurol vayebel.`
>
> d-episode-manner-walk | v-see
>
> "Someone sees a way of walking."

Watch the part consonant, the letter after the reach vowel. A participant's part consonant on the same stem still names a participant, as [role compounds](/roles#role-compounds) name a doer:

> `dwuzowurol vayebel.`
>
> d-episode-agent-walk | v-see
>
> "Someone sees someone who walks."

The stem is still the event, and the part says which quality of it you mean. Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:

> `zazozon vowurol hadurom. zahelan dwuher vayebel.`
>
> z-Azozon | v-walk | h-haste . z-Ahelan | d-←episode-manner.same | v-see
>
> "Azozon walks in haste. Ahelan sees the way it was done."

An `h`{data-form=form.roleLetter.adverb} pointer reads the words on `/h/` that tell the event's manner, state, reason or extent, as `hadurom` *in haste* does here. If that clause named no manner word, `dwuher` is the event's own manner: how walking went, unnamed.

| Part | Names | Compound | Pointer |
|------|-------|----------|---------|
| `h`{data-form=form.roleLetter.adverb} | how, when, or where it happened | `dwuhowurol` *a way of walking* | `dwuher` *the way it was done* |
| `g`{data-form=form.roleLetter.adjective} | the state it leaves its participant in | `dwuguguyol` *how cooked it is* | `dwuger` *the state it left them in* |
| `th`{data-form=form.roleLetter.stance} | a reason, thought, or feeling about it | `dwuthowurol` *a reason to walk* | `dwuther` *the reason for it* |
| `w`{data-form=form.roleLetter.nextDescriber} | how much or how intense it was | `dwuwowurol` *the amount of walking* | `dwuwer` *how much it was* |
| `y`{data-form=form.roleLetter.act} | the turn that said it (question, command, remark) | `dwuyowurol` *a remark about walking* | `dwuyer` *that remark* |
| `x`{data-form=form.roleLetter.joiner} | what followed from it | `dwuxowurol` *what comes of walking* | `dwuxer` *what came of it* |
| `v`{data-form=form.roleLetter.verb} | the event itself | (no compound: the event noun is the stem, `dowurol`) | `dwuver` *that event* |

Here is a memory aid for the seven parts. Six of them you already write at the front of a word: `h`{data-form=form.roleLetter.adverb} is the adverb letter (how, when, or where), `g`{data-form=form.roleLetter.adjective} the adjective letter, `th`{data-form=form.roleLetter.stance} the stance letter, `w`{data-form=form.roleLetter.nextDescriber} the letter of the words that grade an adjective, `v`{data-form=form.roleLetter.verb} the verb letter, and `y`{data-form=form.roleLetter.act} the letter that starts a new turn, as in `yol` for a command. `x`{data-form=form.roleLetter.joiner} is the first letter of the consequence linkers, such as `xahom` *therefore*.

Six of the parts build a compound on a stem, as `h`{data-form=form.roleLetter.adverb} does in `dwuhowurol`: `dwuguguyol` is *how cooked it is*, `dwuthowurol` *a reason to walk*, `dwuwowurol` *the amount of walking*, `dwuyowurol` *a remark about walking*, and `dwuxowurol` *what comes of walking*. `v`{data-form=form.roleLetter.verb} has no compound, because the event noun is the stem (`dowurol`), and its pointer `dwuver` is *that event*. Reach `a`{data-form=form.vowelSeries.open} / `e`{data-form=form.vowelSeries.front} / `o`{data-form=form.vowelSeries.back} / `u`{data-form=form.vowelSeries.close} still say how far the label reaches: `dwohowurol` is *someone's usual way of walking*, `dwahowurol` *a walking style*.

> `zazozon vowurol. zahelan dwuver vayebel.`
>
> z-Azozon | v-walk . z-Ahelan | d-←episode-event.same | v-see
>
> "Azozon walks. Ahelan sees that walk."

The rest of this section says what each pointer reads. A `g`{data-form=form.roleLetter.adjective} pointer is the `/d/` participant's state when the event has one, and the `/z/` participant's otherwise. A punch has a `/d/` participant here, so the state is Alazun's:

> `zazozon dalazun vabuvul. zahelan dwuger vayebel.`
>
> z-Azozon | d-Alazun | v-punch . z-Ahelan | d-←episode-state.same | v-see
>
> "Azozon punches Alazun. Ahelan sees the state it left Alazun in."

With no `/d/` participant, the same pointer is Azozon's state:

> `zazozon veruvol. zahelan dwuger vayebel.`
>
> z-Azozon | v-run . z-Ahelan | d-←episode-state.same | v-see
>
> "Azozon runs. Ahelan sees the state it left Azozon in."

`w`{data-form=form.roleLetter.nextDescriber} always reads the event's own extent: a `/w/` word grades the next adjective, never the event, so `dwuwer` is *that much*. `dwugar` and `dwuwar` are not words: no clause names a resulting state or an amount for *the other* to differ from.

> `zazozon vowurol. zahelan dwuwer vayebel.`
>
> z-Azozon | v-walk . z-Ahelan | d-←episode-extent.same | v-see
>
> "Azozon walks. Ahelan sees how much it was."

A `th`{data-form=form.roleLetter.stance} pointer reads [sake](/sakes) words, feeling roots, and [causation hinges](/causation) on `/th/`. With no such word, `dwuther` is still *the reason for it*, with the reason left unnamed.

> `zazozon vowurol. zahelan dwuther vayebel.`
>
> z-Azozon | v-walk . z-Ahelan | d-←episode-stance.same | v-see
>
> "Azozon walks. Ahelan sees the reason for it."

A `y`{data-form=form.roleLetter.act} pointer reaches turns, where the other pointers reach events: `dwuyer` is the latest turn, `dwuyar` the one before it, `dwuyor` this very turn, and `dwuyur` whatever was said. A statement without an act word counts as a turn too, so in `zazozon vowurol. zahelan dwuyer vayebel.` Ahelan sees the remark that Azozon walks. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `dwuyem` is what the saying did, apart from what it said.

If the next sentence after an event opened with a [consequence linker](sentence-linkers.md#sentence-linkers) (`xahom` *therefore*, `xahol` *it follows that*), an `x`{data-form=form.roleLetter.joiner} pointer is that sentence's event:

> `zazozon vabuvul. xahom zalazun vozumul. zahelan dwuxer vayebel.`
>
> z-Azozon | v-punch . x-therefore | z-Alazun | v-scream . z-Ahelan | d-←episode-outcome.same | v-see
>
> "Azozon punches. Therefore Alazun screams. Ahelan sees what came of it."

**Compare with:** a landmark is a thing (*the house*, *the knife*), reached by resuming its noun or with a hook pointer (`aor` *with it*). An `h`{data-form=form.roleLetter.adverb} part is a quality of the event (*the haste*): *how* is `dwuher`. `g`{data-form=form.roleLetter.adjective} is the state the event leaves its participant in; `x`{data-form=form.roleLetter.joiner} is what happens next because of it.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a film set

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *go* | `vavobol` | 👣 from *footprints* |
| *steal* | `varozum` | 🦝 from *raccoon* |
| *mask* | `umebul` | 😷 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *walk* | `vowurol` |
| *see* | `vayebel` |
| *punch* | `vabuvul` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Alazun is a thief.* (stealing is what Alazun regularly does)

::: details Show answer
`zalazun gwozarozum.`

z-Alazun | g-role-agent-steal
:::

**2.** *Azozon goes as a thief.*

::: details Show answer
`zazozon vavobol hwozarozum.`

z-Azozon | v-go | h-role-agent-steal
:::

**3.** *Alazun goes toward the mask. Azozon sees the mask.*

::: details Show answer
`zalazun vavobol oel blumebul. zazozon dumebur vayebel.`

z-Alazun | v-go | [toward | bl-mask] . z-Azozon | d-←mask | v-see
:::

**4.** *Ahelan punches. Azozon sees the way it was done.*

::: details Show answer
`zahelan vabuvul. zazozon dwuher vayebel.`

z-Ahelan | v-punch . z-Azozon | d-←episode-manner.same | v-see
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan dwuharozum vayebel.`

::: details Show answer
z-Ahelan | d-episode-manner-steal | v-see

*Ahelan sees a way of stealing.*
:::

**2.** `zazozon vavobol oel blumebul. zalazun vowurol er.`

::: details Show answer
z-Azozon | v-go | [toward | bl-mask] . z-Alazun | v-walk | there

*Azozon goes toward the mask. Alazun walks there.*
:::

**3.** `zazozon vavobol ul blumebul. zalazun vowurol ur.`

::: details Show answer
z-Azozon | v-go | [from | bl-mask] . z-Alazun | v-walk | from.there

*Azozon goes from the mask. Alazun walks from there.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan sees a way of walking.* `zahelan dwuhowurol vayebel.` or `zahelan dwuzowurol vayebel.`

::: details Show answer
`zahelan dwuhowurol vayebel.`

z-Ahelan | d-episode-manner-walk | v-see

**`h`{data-form=form.roleLetter.adverb}** names how walking goes; **`z`{data-form=form.roleLetter.subject}** would be someone who walks.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Alazun walks as a thief.* <!-- lint: error -->`zalazun vowurol gwozarozum.`

::: details Show answer
`zalazun vowurol hwozarozum.`

z-Alazun | v-walk | h-role-agent-steal

The role the act is done in sits on `/h/`; `/ɡ/` would say Alazun **is** a thief.
:::
