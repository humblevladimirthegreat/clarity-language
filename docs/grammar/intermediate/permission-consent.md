---
band: intermediate
checkpoint:
  path: 70
  status: exists
  setting: a locker room
  introduces: Say words (permission, consent, reach)
  notes: >-
    Emotion compose is Intermediate on `feelings.md`. Say words after **`uom`** are Intermediate on `contrary-to.md`,
    after this sitting. Recycle = all Beginner + `for-a-sake.md` (whose stake, prescription contrast)
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #say-words: 1 construction home, 1 rejection, 1 interpreter class, 1 frame key, 1 pair-table rule, 23 grammar row cites (src/grammar/)
- #permission: 2 rejections, 31 grammar row cites (src/grammar/)
- #consent: 41 grammar row cites (src/grammar/)
- #say-reach: 1 pair-table rule, 78 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
- #intermediate-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- permission-consent.md
-->

# Permission and consent {#permission-and-consent}

This page teaches one word on `/h/` for who has a say over an act, and what they say: allow, forbid, require, or leave it to someone. The first section builds that word from its pieces. The next two cover someone over the act (permission and requirement) and someone in it (consent), and the last says how far a say reaches.

### Say words: permission, requirement, consent {#say-words}
<!-- Agent summary: say word = one `/h/` word for who has a say over an act and what they say. Shape, in order: `h`{data-form=form.roleLetter.adverb} + `w`{data-form=form.wordMark.roleMarker} (closed word, no root) + reach vowel (`u`{data-form=form.vowelSeries.close} this stretch of doing) + whose say (`v`{data-form=form.roleLetter.verb} someone over the act and outside it; `z`{data-form=form.roleLetter.subject} the doer; `d`{data-form=form.roleLetter.object} the one it's done to; `b`{data-form=form.roleLetter.extraNoun} the recipient) + answer (`a`{data-form=form.vowelSeries.open} yes, allow; `u`{data-form=form.vowelSeries.close} no, forbid; `o`{data-form=form.vowelSeries.back} require, ask for; `e`{data-form=form.vowelSeries.front} their call) + ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} a rule or a binding agreement; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a person said so; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} nobody said: tolerated, assumed, customary): the pinned / open / displaced traits of knowing#ending-traits; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} takes the left-unsaid reading, not the passing end (custom `hwuvor` can last). `zazozon vowurol hwuvam.` = Azozon may walk, I'm allowing it; `zazozon vowurol hwuvum.` = may not, I'm forbidding it. A say word states the say, not the act: `hwuvam` allows the walk and leaves open whether Azozon walks. The ending is unknown → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Needs no channel; is an intention adverb, so it covers the whole clause (reach clause, clause#which-covers-which). Beside an if / because / maybe / contrary to in the clause, the earlier of the two covers the later. Say word first → it allows or forbids the whole thought, and says nothing about a part of it alone (`hwuvam zazozon vowurol thohem blerulal.` = I allow this: Azozon walks if it rains). Say word after → the other word covers it (`zazozon vowurol thohem blerulal hwuvam.` = if it rains, Azozon may walk; `zazozon thomam vowurol hwuvam.` = maybe Azozon is allowed to walk). An act word covers the say word too: under ask it asks for a say (`yem zuwen vehohel hwuvam.` = May I sit?); under a command or a prohibition, stacked or not, it states no say (`yul yal zahelan vehohel hwuval.` grants and bans nothing by the rules). A rule = a plain statement with its say word: `zahelan vehohel hwuvul.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #say-words | rows b54a072e1fa7 | prose efad2bdef1a4 | confirmed by agent 2026-12-28, prose changed
rows: 4 (src/grammar/knowing/say.ts)
form say | set parser.WORD_FAMILY_CONSTRUCTIONS
family say | seat body | order text | forms wordFamily:say/clause
  covers: say (premises bare)
  composes with: holder, stance.may
  in a short reply: carried
  boundary: outerFrames
row word.family.say | word | allowed
  slot: h root say {parser.WORD_FAMILY_CONSTRUCTIONS} -l|m|r
  its /b/: sayer for family say
  reads: frame:say | family say | reach clause | key wordFamily:say
  prefer: slot says | implied when absent: speaker
  also cites: permission-consent.md#consent, permission-consent.md#say-reach, permission-consent.md#permission
  accept: zazozon vowurol hwuvam.
  teach: zazozon vowurol hwuvam. ; zalazun vezuvel hwuzam. ; zazozon dalazun vayebel hwudam. ; yem zazozon vayebel dalazun hwudam. ; zazozon vowurol hwovam hwuvum. ; zuwen dodozel om blalazun vowurol hwudar hwevam blalazun. ; zazozon vowurol hwuvum. ; zahelan vehohel hwuval. ; zahelan vehohel hwuvar. ; zahelan vehohel hwuvul. ; zalazun vezuvel hwuvor. ; zahelan vehohel hwuvel. ; zazozon vowurol hwuvam blalazun. ; zuwen vowurol hwuvom blalazun. ; zazozon dalazun vayebel hwuvam. ; yem zuwen vezuyol bawan hwubam. ; zawan dugaval vageral buwen hwuzem. ; zazozon dalazun vayebel hwodam. ; zazozon zalazun zal vowurol hwuvul. ; zazozon zalazun zal zul vowurol hwuvol. ; hwuvam zazozon vowurol thohem blerulal. ; zazozon vowurol thohem blerulal hwuvam. ; zazozon thomam vowurol hwuvam. ; yul yal zahelan vehohel hwuval.
row retiredDeonticRoot | word | closed | rejects retiredDeonticRoot
  slot: th root olo|egu|ona !-n
  decision: D-46
  advice: Permission, a ban and a requirement are say words on `/h/` (`hwuvam`, `hwuvul`, `hwuvom`).
  accept: zazozon vowurol hwuvam.
  reject: zazozon tholom vowurol.
row reserved.sayN | word | open
  slot: h -n
  shape: [word] PoS:h say:w reach:a|e|o|u|ao|ae|oe|ua|ue|uo part:z|d|b|v answer:a|e|o|u ending:n
  note: `-n` on a say word has no reading yet, as on other closed families.
  reject: zazozon vowurol hwuvan.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which)*
<!-- /trait-badge -->

English *may*, *must*, *may not*, and *they agreed* each say that someone has a say over an act. Ageben puts that in one **say word** on `/h/`, and the word says whose say it is as well as what they said. You can then say who allows or demands an act, not only that it is allowed.

> `zazozon vowurol hwuvam.`
>
> z-Azozon | v-walk | h-episode-event-ALLOW-said
>
> "Azozon may walk; I'm allowing it."

A say word is built in a fixed order. Write `h`{data-form=form.roleLetter.adverb}, `w`{data-form=form.wordMark.roleMarker}, a reach vowel, whose say it is, the answer, and an ending:

| Piece | Says | In `hwuvam` |
|-------|------|-------------|
| `w`{data-form=form.wordMark.roleMarker} | a closed word with no root, as on a [tag](tag-pronouns.md#naming-with-a-tag) | `w`{data-form=form.wordMark.roleMarker} |
| reach vowel | how far the say reaches: `u`{data-form=form.vowelSeries.close} this stretch of doing (more below) | `u`{data-form=form.vowelSeries.close} |
| whose say | `v`{data-form=form.roleLetter.verb} someone over the act and outside it; `z`{data-form=form.roleLetter.subject} the doer; `d`{data-form=form.roleLetter.object} the one it's done to; `b`{data-form=form.roleLetter.extraNoun} the recipient | `v`{data-form=form.roleLetter.verb} |
| answer | `a`{data-form=form.vowelSeries.open} yes, allow (as in `yaol`); `u`{data-form=form.vowelSeries.close} no, forbid (as in `yuol`); `o`{data-form=form.vowelSeries.back} require, ask for (`o`{data-form=form.vowelSeries.back} ≈ rank); `e`{data-form=form.vowelSeries.front} their call (`e`{data-form=form.vowelSeries.front} ≈ choice) | `a`{data-form=form.vowelSeries.open} |
| ending | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} a rule, or a binding agreement (≈ law); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a person said so (≈ mouth); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} nobody said: tolerated, assumed, or customary (≈ read the room) | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} |

A say word states the say and doesn't say whether the act takes place. `zazozon vowurol hwuvam.` allows the walk, and leaves open whether Azozon walks.

You can change one piece and leave the rest. Here the answer is `u`{data-form=form.vowelSeries.close} where the first example had `a`{data-form=form.vowelSeries.open}, the same two vowels as in `yaol` (*yes*) and `yuol` (*no*):

> `zazozon vowurol hwuvum.`
>
> z-Azozon | v-walk | h-episode-event-FORBID-said
>
> "Azozon may not walk; I'm forbidding it."

The ending says how the answer was given, and the next two sections show each of the three. Each follows its [ending trait](/knowing#ending-traits): the pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a fixed say that binds, the open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a person's say, which they can change, and the displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} a say left unsaid. On a say word `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} takes the *left unsaid* reading of the trait, not the passing end of the scale, since custom (`hwuvor`) can last. If you don't know how it was given, use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, as for [any ending you're not sure of](/knowing#when-unsure).

A say word needs no channel (no word for how you know it), because a grant, a ban, a demand, or a yes is said openly. It is an [intention adverb](/can-and-cant#intention-adverbs), an `/h/` word about the whole claim, so it covers the whole clause, which is its [reach](/clause#which-covers-which).

When the clause also has an *if*, a *because*, a *maybe* or a *contrary to*, the earlier of the two words covers the later ([which word covers which](/clause#which-covers-which)). Put the say word first, and it allows or forbids the whole thought, and says nothing about a part of it alone: `hwuvam zazozon vowurol thohem blerulal.` is *I allow this: Azozon walks if it rains*, which does not allow a walk in dry weather. Put it after the other word, and that word covers it: `zazozon vowurol thohem blerulal hwuvam.` is *If it rains, Azozon may walk*, and `zazozon thomam vowurol hwuvam.` is *Maybe Azozon is allowed to walk*.

An act word comes before all of these, so it covers the say word too. Under *ask*, a say word asks for a say and gives none: `yem zuwen vehohel hwuvam.` is *May I sit?* In the same way, a say word under a command or a prohibition states no say. `yul yal zahelan vehohel hwuval.` sounds like a [house rule](/more-turn-words#stacked-acts), but it doesn't tell you what the rules allow. To say that the rules forbid Ahelan to sit, make a plain statement: `zahelan vehohel hwuvul.`

### Someone over the act (`v`{data-form=form.roleLetter.verb}) {#permission}
<a id="requirement"></a>
<!-- Agent summary: `v`{data-form=form.roleLetter.verb} = the say of someone outside the act: a rule (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, pinned), a person with the standing to decide (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, open), custom (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, displaced: nobody said). On `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} that person is the speaker, unless a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after names someone else: `zazozon vowurol hwuvam blalazun.` = Alazun lets Azozon walk. Answers × endings: `hwuval` / `hwuvam` / `hwuvar` allow; `hwuvul` / `hwuvum` / `hwuvur` forbid; `hwuvol` / `hwuvom` / `hwuvor` require (`hwuvor` = is supposed to); `hwuvel` / `hwuvem` / `hwuver` optional, up to you. A requirement gives permission (`hwuvol` → `hwuval`; same for `hwuvom`, `hwuvor`); a ban takes it away (`hwuvul` → not `hwuval`). Speaker with a part in the act (`/z/`, `/d/` or `/b/`): the speaker's own say is that part, not `v`{data-form=form.roleLetter.verb}, so a `v`{data-form=form.roleLetter.verb} on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} has no reading, bare or with `bluwen`; an owner has no part (`zazozon dodozel om bluwen vayebel hwuvam.` = Azozon may see my dog; I'm allowing it); name whose demand: `zuwen vowurol hwuvol.` (rules), `zuwen vowurol hwuvom blalazun.` (a person), `zuwen vowurol hwuvor.` (custom), `zuwen vowurol hwuzom.` (yourself). Ask permission under ask, where the speaker may be in the clause: `yem zuwen vehohel hwuvam.`; grant with `yael`. Not prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} (ought, for a named sake), not a command `yol` (the speaker telling the listener now), not ability; *Can I sit?* asking leave = say word under ask. A say word's `/b/` = who says it, not when: a time measure (an offset from now) or a date there = not a sentence; to say when → keep the say word, add a time hinge on the clause (dependents#time-hinges). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #permission | rows ead0721028e2 | prose e876ec24637f | confirmed by agent 2026-12-30, prose changed
rows: 1 (src/grammar/knowing/say.ts)
row saySpeaker | predicate | closed | rejects saySpeaker
  slot: h -m
  predicate: enforceSaySpeaker (kept as code)
  decision: D-46
  advice: The speaker's own say is their part (`hwuzom`); else name whose say it is: the rules (`hwuvol`), a person (`hwuvom` with a `bl-` word), or custom (`hwuvor`).
  accept: zazozon vowurol hwuvam.
  teach: zazozon vowurol hwuvam. ; zuwen vowurol hwuzom. ; zuwen vowurol hwuvol. ; yem zuwen vehohel hwuvam. ; zazozon dodozel om bluwen vayebel hwuvam.
  reject: zuwen vowurol hwuvam.
-->

English *may* and *must* often report the say of someone outside the act: a rule, a person with the standing to decide, or custom. Ageben marks that say with `v`{data-form=form.roleLetter.verb}, and the ending says which of the three it is. On `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} that person is the speaker, as in `zazozon vowurol hwuvam.` (*Azozon may walk; I'm allowing it*), unless a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after names someone else.

> `zazozon vowurol hwuvam blalazun.`
>
> z-Azozon | v-walk | [h-episode-event-ALLOW-said | bl-Alazun]
>
> "Alazun lets Azozon walk."

That `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is who says it, not when, so a time measure such as *three hours ago*, or a date, isn't a sentence after a say word. To say when, keep the say word and put a [time hinge](/dependents#time-hinges) on the clause.

On `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the say comes from the rules:

> `zahelan vehohel hwuval.`
>
> z-Ahelan | v-sit | h-episode-event-ALLOW-rule
>
> "The rules allow Ahelan to sit."

On `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} nobody said anything. With the answer `a`{data-form=form.vowelSeries.open}, that means the act is tolerated:

> `zahelan vehohel hwuvar.`
>
> z-Ahelan | v-sit | h-episode-event-ALLOW-tacit
>
> "No one's stopping Ahelan from sitting."

The other answers work the same way with each ending. Go back to `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and change the answer to `u`{data-form=form.vowelSeries.close}, and the rules forbid what they allowed before:

> `zahelan vehohel hwuvul.`
>
> z-Ahelan | v-sit | h-episode-event-FORBID-rule
>
> "The rules forbid Ahelan to sit."

With `o`{data-form=form.vowelSeries.back} and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the requirement comes from custom:

> `zalazun vezuvel hwuvor.`
>
> z-Alazun | v-sleep | h-episode-event-REQUIRE-tacit
>
> "Alazun is supposed to sleep."

That gives twelve words, four answers with three endings each:

| Answer | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} pinned: the rules | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open: a person | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} displaced: nobody said |
|--------|------------------------|---------------------|-----------------------------|
| `a`{data-form=form.vowelSeries.open} | `hwuval` *the rules allow* | `hwuvam` *you may* / *I'm letting you* | `hwuvar` *no one's stopping it* |
| `u`{data-form=form.vowelSeries.close} | `hwuvul` *the rules forbid* | `hwuvum` *you may not* | `hwuvur` *people won't like it* |
| `o`{data-form=form.vowelSeries.back} | `hwuvol` *the rules require* | `hwuvom` *you have to* | `hwuvor` *it's customary* / *is supposed to* |
| `e`{data-form=form.vowelSeries.front} | `hwuvel` *the rules leave it optional* | `hwuvem` *it's up to you* | `hwuver` *nobody cares either way* |

To learn the twelve, learn the four answers down the side and the three sources across the top: each word is the answer in its row from the source in its column. `hwuvur`, for example, is a *no* that nobody said aloud: *people won't like it*. In the `e`{data-form=form.vowelSeries.front} row the choice is left open: `zahelan vehohel hwuvel.` says the rules leave it optional whether Ahelan sits.

A requirement gives permission: if the rules require an act (`hwuvol`), they also allow it (`hwuval`), and the same holds for a person (`hwuvom`) and for custom (`hwuvor`). A ban takes permission away: if the rules forbid an act (`hwuvul`), they do not allow it (`hwuval`).

When the speaker has a part in the act, the speaker's own say is written with the letter for that part, not with `v`{data-form=form.roleLetter.verb}, so a bare `v`{data-form=form.roleLetter.verb} on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} has no reading there, and one with `bluwen` after it has none either. That's why *I have to walk* can't be `zuwen vowurol` with a bare `hwuvom`: you say who requires it. It can be the rules (`zuwen vowurol hwuvol.`) or custom (`zuwen vowurol hwuvor.`). It can also be another person, or you yourself:

> `zuwen vowurol hwuvom blalazun.`
>
> z-speaker | v-walk | [h-episode-event-REQUIRE-said | bl-Alazun]
>
> "Alazun requires me to walk."

> `zuwen vowurol hwuzom.`
>
> z-speaker | v-walk | h-episode-agent-REQUIRE-said
>
> "I'm making myself walk."

That's how you tell an outside demand from one you put on yourself.

Owning something in the clause doesn't count as a part in the act, so a bare `v`{data-form=form.roleLetter.verb} on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is still yours in `zazozon dodozel om bluwen vayebel hwuvam.` (*Azozon may see my dog; I'm allowing it*).

To ask for permission, put the clause under [ask](/questions#question), with `yem` at the start of the turn: `yem zuwen vehohel hwuvam.` (*May I sit?*). The question asks the listener, so the speaker may be in it, and a bare `hwuvam` is fine here. Grant it with [`yael`](/questions#polar-particle) (*go ahead*).

**Compare with:** [prescription](/ought-for-a-sake#sake-force) `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} says the act *ought* to serve a named sake, which is a reason you can check, and a say word says only who allows or demands it. A [command](/speech-moves#speech-act-beginner) `yol` is the speaker telling the listener now, while `hwuvom` reports a demand, which may be someone else's. [Ability](/can-and-cant#ability) says what someone is able to do. English *Can I sit?*, when it asks for permission, is a say word under ask, as in the question above, not ability.

### Someone in the act: consent (`z`{data-form=form.roleLetter.subject} / `d`{data-form=form.roleLetter.object} / `b`{data-form=form.roleLetter.extraNoun}) {#consent}
<!-- Agent summary: consent = the say of someone in the act; write their role letter in the clause: `d`{data-form=form.roleLetter.object} the one it's done to, `b`{data-form=form.roleLetter.extraNoun} the recipient, `z`{data-form=form.roleLetter.subject} the doer; no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. `zazozon dalazun vayebel hwudam.` = Alazun agreed to Azozon looking at them; `zazozon dalazun vayebel hwuvam.` = the speaker allows it, from outside. The say word states the say, not the act; to state the act as well, say the plain sentence first: `zazozon dalazun vayebel. zazozon dalazun vayebel hwudam.` Answers: `hwudam` agreed, `hwudum` refused, `hwudom` at their request, `hwudem` their call; `z`{data-form=form.roleLetter.subject}: `hwuzam` lets themself (suggests a reluctance overcome), `hwuzum` won't let themself, `hwuzom` makes themself, `hwuzem` own free choice; `b`{data-form=form.roleLetter.extraNoun} likewise (`hwubam`). `e`{data-form=form.vowelSeries.front} = up to them, neither allowed, forbidden nor required; no answer yet → no vowel, ask: `yem zazozon vayebel dalazun hwudam.` Ending = how binding, by its trait (knowing#ending-traits): pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} binding agreement, signed on in advance, withdrawing has terms (`hwudal`, `hwudol` owed it, `hwudel`); open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a yes they can take back at any time; displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} a yes nobody said, assumed (`hwudar`, `hwudor` they'd want it, `hwuzer`). `hwuzor` = unspoken should; `hwuzol` = self-set rule, a policy toward yourself, not a promise; `hwuzal` = vow, said to someone a promise: `zuwen vowurol hwuzal.`; `hwuzam` = I'll do it, can back out; `hwuzar` no promise. Check in: `yem zuwen vezuyol bawan hwubam.` The letter names whoever holds that role in this clause; the say never passes on: an owner or the person a work is about, inside a phrase (`om blawan`), has no role → `v`{data-form=form.roleLetter.verb} + pair reach `e`{data-form=form.vowelSeries.front} + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `hwevam blawan` (`hweval` signed on, `hwevar` assumed); both yeses can be said: `zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.` A parent's yes ≠ the child's: `hwudam` the son's, `hwuvam blalazun` the parent's. Verb that puts the owner in the clause (`vageral`) → their own letter. No `-x`{data-form=form.pluralMark.plural}: a group's say comes from a group in the clause. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #consent | rows 2832046e83aa | prose 98684dfa1214 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/knowing/say.ts)
row sayHost | predicate | closed | rejects sayHost
  slot: h
  predicate: enforceSayHost (kept as code)
  decision: D-78
  advice: The yes of someone who holds no role is `v` with a `bl-` word (`hwevam blalazun`).
  also cites: permission-consent.md#say-reach
  accept: zazozon vowurol hwevam blalazun.
  teach: zazozon vowurol hwuvam blalazun. ; zahelan dalazun vayebel hwedam blazozon. ; zazozon dalazun vayebel hwudam. ; zuwen danal om blawan vanalayebel hwevar blawan. ; zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.
  reject: zazozon vowurol hwudam blalazun.
row reserved.sayPlural | word | open | rejects pluralOnPos
  slot: h
  note: A group's say comes from a group in the clause, and no other reading is guessable.
  reject: zazozon vowurol hwuvamx.
-->

English *they agreed* reports **consent**: the say of someone *in* the act, the one it is done to, told or given to, or done by. In Ageben, write the role letter that person has in the clause: `d`{data-form=form.roleLetter.object} the one it's done to, `b`{data-form=form.roleLetter.extraNoun} the recipient, `z`{data-form=form.roleLetter.subject} the doer. They are already in the clause, so the say word needs no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. You can then report the yes of someone in the act apart from any outside permission.

In each of the next four examples, read the letter after `hwu`{data-form=form.roleLetter.adverb+form.wordMark.roleMarker+form.vowelSeries.close}, then find the phrase in the clause with the same role letter. That's whose yes it is.

> `zazozon vezuyol bahelan hwubam.`
>
> z-Azozon | v-tell | b-Ahelan | h-episode-recipient-ALLOW-said
>
> "Ahelan said yes to Azozon telling them."

> `zazozon dalazun vayebel hwudam.`
>
> z-Azozon | d-Alazun | v-see | h-episode-patient-ALLOW-said
>
> "Alazun agreed to Azozon looking at them."

> `zazozon vezuyol bahelan balazun bal hwubar.`
>
> z-Azozon | v-tell | [b-Ahelan | b-Alazun | b-and] | h-episode-recipient-ALLOW-tacit
>
> "I assume Ahelan and Alazun are OK with Azozon telling them."

> `zalazun vezuvel hwuzam.`
>
> z-Alazun | v-sleep | h-episode-agent-ALLOW-said
>
> "Alazun lets themself sleep."

Put `v`{data-form=form.roleLetter.verb} in the second sentence, and the yes is no longer Alazun's. It comes from outside the act, and on a bare `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} that means from the speaker:

> `zazozon dalazun vayebel hwuvam.`
>
> z-Azozon | d-Alazun | v-see | h-episode-event-ALLOW-said
>
> "Azozon may look at Alazun; I'm allowing it."

None of these sentences says that the act takes place, because a say word states the say only. To say that Azozon looks as well, say the plain sentence first: `zazozon dalazun vayebel. zazozon dalazun vayebel hwudam.` is *Azozon looks at Alazun. Alazun agreed to it.*

The four answers are the ones you know from `v`{data-form=form.roleLetter.verb}, and here each is that person's own answer:

| Answer | `z`{data-form=form.roleLetter.subject} the doer | `d`{data-form=form.roleLetter.object} the one it's done to | `b`{data-form=form.roleLetter.extraNoun} the recipient |
|--------|------------------|------------------------------|-----------------------|
| `a`{data-form=form.vowelSeries.open} | `hwuzam` *lets themself* | `hwudam` *they agreed* | `hwubam` *the recipient agreed* |
| `u`{data-form=form.vowelSeries.close} | `hwuzum` *won't let themself* | `hwudum` *they refused* | `hwubum` *the recipient refused* |
| `o`{data-form=form.vowelSeries.back} | `hwuzom` *makes themself* | `hwudom` *at their request* | `hwubom` *at the recipient's request* |
| `e`{data-form=form.vowelSeries.front} | `hwuzem` *their own choice* | `hwudem` *it's their call* | `hwubem` *the recipient's call* |

Here's the sentence about Alazun again, first with a refusal and then with a request:

> `zazozon dalazun vayebel hwudum.`
>
> z-Azozon | d-Alazun | v-see | h-episode-patient-FORBID-said
>
> "Alazun refused to be looked at by Azozon."

> `zazozon dalazun vayebel hwudom.`
>
> z-Azozon | d-Alazun | v-see | h-episode-patient-REQUIRE-said
>
> "Alazun asked Azozon to look at them."

The `b`{data-form=form.roleLetter.extraNoun} column reads like the `d`{data-form=form.roleLetter.object} column, with the recipient giving the answer. In the `z`{data-form=form.roleLetter.subject} column the doer and the one with the say are the same person: *lets themself*, *won't let themself*, *makes themself*.

With `e`{data-form=form.vowelSeries.front}, the choice belongs to that party: the act is neither allowed, forbidden, nor required, but up to them. On the doer, compare it with `a`{data-form=form.vowelSeries.open}. `hwuzam` (*let themself*) in the fourth example above suggests a reluctance overcome, and `hwuzem` says the choice is freely theirs:

> `zalazun vezuvel hwuzem.`
>
> z-Alazun | v-sleep | h-episode-agent-CHOICE-said
>
> "It is Alazun's own choice to sleep."

`e`{data-form=form.vowelSeries.front} doesn't mean the person hasn't answered yet. *No answer yet* needs no vowel: ask it (`yem zazozon vayebel dalazun hwudam.`).

The ending says how binding the yes is, each by its [ending trait](/knowing#ending-traits). The pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a binding agreement: they signed on in advance, and withdrawing has terms. The open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is a yes they can take back at any time. The displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a yes nobody said, taken as given. You can say that in Ageben, but choosing `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} makes *I assumed* part of the sentence instead of hiding it inside *they were fine with it*.

Here's Alazun's yes on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, to set beside the `hwudam` sentence:

> `zazozon dalazun vayebel hwudar.`
>
> z-Azozon | d-Alazun | v-see | h-episode-patient-ALLOW-tacit
>
> "I assume Alazun is OK with Azozon looking at them."

With `hwudal` in the same sentence, Alazun signed on to it in advance. Here are `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on three of the answers:

| Answer | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} binding | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} assumed |
|--------|----------------|----------------|
| `a`{data-form=form.vowelSeries.open} | `hwudal` *they signed on*, `hwuzal` a vow | `hwudar` *they're probably OK with it* |
| `o`{data-form=form.vowelSeries.back} | `hwudol` *they're owed it*, `hwuzol` *a rule they set themself* | `hwudor` *they'd want it*, `hwuzor` *feels they have to* |
| `e`{data-form=form.vowelSeries.front} | `hwudel` *their call, by agreement* | `hwuzer` *presumably their own choice* |

In the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} column the answer is binding, and in the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} column it is assumed: `hwudol` says they're owed it, `hwudel` that an agreement leaves the call to them, and `hwuzer` that you presume the doer chose it. Here's how three of the `o`{data-form=form.vowelSeries.back} words are used:

- `hwuzor` is the unspoken *should*: *I feel I have to* when nobody asked. Beside `hwuvom blalazun` (someone asked), `hwuvol` (the rules), and `hwuzom` (pushing yourself), it shows where the pressure comes from.
- `hwuzol` is a personal rule (*I don't drink on weekdays*). When you name a rigid rule as one you set yourself, it becomes something you can examine.
- `hwudor` (*they'd want to know*) is a common excuse for acting on someone's behalf. Its `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} marks it as an assumption, as the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} of `hwudar` does for consent.

A vow (`hwuzal`) commits you to an act, and said to someone it is a **promise** to them. `zuwen vowurol hwuzal.`, said to someone, is *I promise (you) to walk*. A self-set rule (`hwuzol`) is a policy you hold toward yourself, so it isn't a promise. The other two endings commit you less: `hwuzam` is *I'll do it* (you can still back out), and `hwuzar` can't be taken as a promise.

To check in, ask: `yem zuwen vezuyol bawan hwubam.` (*Are you still OK with me telling you?*).

The role letter names whoever holds that role in this clause, and the say never passes to anyone else. Take *I read your book*. The book is the one it's done to, and you appear only inside its phrase (`om blawan`), so `hwudam` there would say the book agreed.

How do you report the owner's yes, then? Someone whose things or time the act uses, without a role of their own, has a say from outside the act. Write `v`{data-form=form.roleLetter.verb}, give it pair reach `e`{data-form=form.vowelSeries.front} (their say covers only their own part; more in the next section), and name them in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. `hwevam blawan` is *fine as far as you're concerned*.

> `zuwen danal om blawan vanalayebel hwevar blawan.`
>
> z-speaker | [d-book | [used-by | bl-listener]] | v-read | [h-pair-event-ALLOW-tacit | bl-listener]
>
> "I assume you don't mind me reading your book."

The endings read as they do for consent: `hweval` they signed on (a release for a photo), `hwevam` they said yes and can take it back, `hwevar` you are assuming it. The person a photo shows is the same case, and so is the person a book or a film is about. When you post or publish the work, they sit inside its phrase, not in a role of the clause, so their yes is `hwevam` with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word that names them.

Because the letter never passes on, the yes of the one it's done to and the yes of the one it belongs to stay apart, and you can say both:

> `zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.`
>
> z-speaker | [d-dog | [used-by | bl-Alazun]] | v-walk | h-episode-patient-ALLOW-tacit | [h-pair-event-ALLOW-said | bl-Alazun]
>
> "Alazun's dog is presumably fine with me walking it, and Alazun said yes."

By the same rule, a parent's yes is never the child's. In *the doctor examined Alazun's son*, `hwudam` is the son's own yes, and Alazun's yes is `hwuvam blalazun`. When a verb puts the owner in the clause, say it that way and use their own letter: with `vageral` (*lend*), the lender is the doer and the borrower the recipient.

> `zawan dugaval vageral buwen hwuzem.`
>
> z-listener | d-car | v-lend | b-speaker | h-episode-agent-CHOICE-said
>
> "It is your own choice to lend me the car."

A say word takes no group ending `-x`{data-form=form.pluralMark.plural}: a group's say comes from a group in the clause. The example with `hwubar` has one: its two recipients, Ahelan and Alazun.

### How far the say reaches {#say-reach}
<!-- Agent summary: reach vowel after `w`{data-form=form.wordMark.roleMarker} = label reach, the vowels that follow `th`{data-form=form.wordMark.reachSeam} on a label; not the say word's reach in the sentence, which is the clause (clause#which-covers-which). `u`{data-form=form.vowelSeries.close} this act: `hwudam` = a yes to this act (consent is asked each time). The reach is unknown → `u`{data-form=form.vowelSeries.close}, this act only: the smallest reach claims the least. `o`{data-form=form.vowelSeries.back} standing: `hwodam` generally fine with this, `hwovam` you may any time, `hwovom` standing duty, `hwozom` a discipline; standing ≠ binding, only `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} binds. `e`{data-form=form.vowelSeries.front} toward one party, named in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `zuwen vowurol hwezal blahelan.` = vow toward Ahelan, I promise Ahelan I'll walk; on `d`{data-form=form.roleLetter.object} / `b`{data-form=form.roleLetter.extraNoun} a yes given to that party alone, covering no one else who acts: `zahelan dalazun vayebel hwedam blazozon.`; on `v`{data-form=form.roleLetter.verb} the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is still who has the say and `e`{data-form=form.vowelSeries.front} limits it to their own part: `hwevam blalazun` = fine as far as Alazun is concerned, others may still object; bare `hwevam` = fine by me. `a`{data-form=form.vowelSeries.open} a type across scenes: `hwadam`, `hwavom`; the inferences consent and fairness warn against. Pairs compose as on a label: `hwuovam`. Only `v`{data-form=form.roleLetter.verb} and pair reach `e`{data-form=form.vowelSeries.front} take a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. Two say words on one act contradict only when one allows or requires, the other forbids, and source, whose say, reach and ending all match: `hwuval` vs `hwuvul` clash; `zazozon vowurol hwovam hwuvum.` does not. Which one holds, in order: a later say with the opposite answer and the same source, whose say, reach and ending replaces the earlier, and so does the same say again after `huvum` (`huvur` does not); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} counts only when no `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} say fits the act; a ban holds over an allow from any source (`e`{data-form=form.vowelSeries.front} counts as an allow), so `zazozon vowurol hwovam hwuvum.` → not this walk; requirement vs ban → the rules hold over a person, two people → the ban. `zazozon vowurol hwuvul.` then `zazozon vowurol hwuvam blalazun.` (either order) → the ban holds. Over a list or an every: the say word applies to each member, whatever its answer, a ban included (`zazozon zalazun zal vowurol hwuvul.` forbids each walk). *Not both* = a requirement over a whole-list denial: `zazozon zalazun zal zul vowurol hwuvol.` -->

The vowel right after `w`{data-form=form.wordMark.roleMarker} says how far the say reaches. It is [label reach](/label-seams#reach-vowels), the same vowels as after `th`{data-form=form.wordMark.reachSeam} on a label, where they say how much of a person's scenes a label such as *angry* covers. A say word takes the same four. This vowel isn't the say word's reach in the sentence, which is the whole clause whatever the vowel ([which word covers which](/clause#which-covers-which)).

`u`{data-form=form.vowelSeries.close} is this act, and most of the say words on this page have it. If you don't know how far the say reaches, use `u`{data-form=form.vowelSeries.close}: this act is the smallest reach, so it claims the least. `hwudam` is a yes to this act, which is why consent is asked for each time.

`o`{data-form=form.vowelSeries.back} is standing: the say holds generally, beyond this one act. Earlier, `zazozon dalazun vayebel hwudam.` reported Alazun's yes to this one look. With `o`{data-form=form.vowelSeries.back} in place of `u`{data-form=form.vowelSeries.close}, the yes is standing consent:

> `zazozon dalazun vayebel hwodam.`
>
> z-Azozon | d-Alazun | v-see | h-role-patient-ALLOW-said
>
> "Alazun is generally fine with Azozon looking at them."

The other letters and answers take `o`{data-form=form.vowelSeries.back} the same way: `hwovam` is standing permission (*you may, any time*), `hwovom` a standing duty, and `hwozom` a discipline. Standing is not binding. `hwodam` can still be taken back, and only `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} binds.

`e`{data-form=form.vowelSeries.front} is toward one party, named in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. What that means depends on whose say it is:

- On a vow, the party is the one the vow is toward: `zuwen vowurol hwezal blahelan.` is a vow toward Ahelan, *I promise Ahelan I'll walk*.
- On `d`{data-form=form.roleLetter.object} or `b`{data-form=form.roleLetter.extraNoun}, it is a yes given to that party alone, and it covers no one else who acts: `zahelan dalazun vayebel hwedam blazozon.` is *the yes to Ahelan looking at Alazun is one Alazun gave Azozon*, not one Alazun gave Ahelan.
- On `v`{data-form=form.roleLetter.verb}, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is still who has the say, and `e`{data-form=form.vowelSeries.front} limits it to their own part: `hwuvam blalazun` is *Alazun lets Azozon walk*, and `hwevam blalazun` is *fine as far as Alazun is concerned*; others may still object. Bare `hwevam` is *fine by me*, without speaking for anyone else.

> `zuwen vowurol hwezal blahelan.`
>
> z-speaker | v-walk | [h-pair-agent-ALLOW-rule | bl-Ahelan]
>
> "I promise Ahelan I'll walk."

Only `v`{data-form=form.roleLetter.verb} and pair reach `e`{data-form=form.vowelSeries.front} take a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word.

`a`{data-form=form.vowelSeries.open} is a type across scenes. `hwadam` is *they're the type who's fine with it*, and `hwavom` *their kind has to*. Both sentences conclude from what kind of person someone is that they agree, or that they must. Be careful with that inference wherever consent or fairness matters. A say word with `a`{data-form=form.vowelSeries.open} states it openly instead of hiding it.

Two reach vowels can combine in a pair, as on any label: `hwuovam` is *you may, but not in my official role*.

Two say words about the same act contradict each other only when one allows or requires it and the other forbids it, and they share everything else: the same source (the same `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, or none), whose say, reach, and ending. The rules cannot both allow (`hwuval`) and forbid (`hwuvul`) Azozon's walk, nor require and forbid it. A different person, part, ending, or reach never clashes, so you can give a standing permission (`hwovam`) and a ban on this one walk (`hwuvum`) together, as in `zazozon vowurol hwovam hwuvum.`

<a id="say-precedence"></a>
Say words that don't clash can still give different answers for one act, as when the rules forbid a walk that a person allows. One of them holds for that act. To find which, take these steps in order:

1. A later say word replaces an earlier one when the two have opposite answers and match in the rest: source, whose say, reach, and ending. That is how the rules lift their own ban: they allow the walk later. The same say word said again after `huvum` (*no longer*) takes the earlier one back too. `huvur` (*paused*) takes nothing back.
2. A say nobody said (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) counts only when no say word with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} fits the act, so a person's `hwuvam` holds over a tacit `hwuvur`.
3. A ban holds over a permission, whoever gave either: a person can forbid what the rules allow, but cannot allow what the rules forbid. The answer `e`{data-form=form.vowelSeries.front}, *their call*, counts as a permission here, so a ban holds over it too. In `zazozon vowurol hwovam hwuvum.` above, the ban on this walk holds over the standing permission, and Azozon may not take it.
4. When one say word requires the act and another forbids it, the rules hold over a person: a rule's requirement holds over a person's ban, and a rule's ban over a person's requirement. Between two people, the ban holds.

In the next two sentences the rules forbid Azozon's walk and Alazun allows it. By the third step the ban holds, whichever is said first, and Azozon may not walk:

> `zazozon vowurol hwuvul.`
>
> z-Azozon | v-walk | h-episode-event-FORBID-rule
>
> "The rules forbid Azozon to walk."

> `zazozon vowurol hwuvam blalazun.`
>
> z-Azozon | v-walk | [h-episode-event-ALLOW-said | bl-Alazun]
>
> "Alazun lets Azozon walk."

When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:

> `zazozon zalazun zal vowurol hwuvul.`
>
> [z-Azozon | z-Alazun | z-and] | v-walk | h-episode-event-FORBID-rule
>
> "The rules forbid Azozon and Alazun to walk."

Neither of them may walk. To say instead that they can't both walk, deny the list as a whole ([denying a whole list](/set-joins#and-or-and-denying-a-whole-list)) and put a requirement over it:

> `zazozon zalazun zal zul vowurol hwuvol.`
>
> [[z-Azozon | z-Alazun | z-and] | z-not] | v-walk | h-episode-event-REQUIRE-rule
>
> "The rules say Azozon and Alazun can't both walk."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a locker room

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *shower* | `ahahel` | 🚿 |
| *soap* | `ozebul` | 🧼 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *speaker* | `uwen` |
| *hug* | `vahuyal` |
| *sit* | `vehohel` |
| *sleep* | `vezuvel` |
| *tell* | `vezuyol` |
| *see* | `vayebel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Ahelan lets Azozon hug.*

::: details Show answer
`zazozon vahuyal hwuvam blahelan.`

z-Azozon | v-hug | [h-episode-event-ALLOW-said | bl-Ahelan]
:::

**2.** *Ahelan agreed to Azozon telling them.*

::: details Show answer
`zazozon vezuyol bahelan hwubam.`

z-Azozon | v-tell | b-Ahelan | h-episode-recipient-ALLOW-said
:::

**3.** *No one's stopping Azozon from hugging.*

::: details Show answer
`zazozon vahuyal hwuvar.`

z-Azozon | v-hug | h-episode-event-ALLOW-tacit
:::

**4.** *The rules allow Alazun to sit in the shower.*

::: details Show answer
`zalazun vehohel al blahahel hwuval.`

z-Alazun | v-sit | [in | bl-shower] | h-episode-event-ALLOW-rule
:::

**5.** *Ahelan lets Alazun see the soap.*

::: details Show answer
`zalazun dozebul vayebel hwuvam blahelan.`

z-Alazun | d-soap | v-see | [h-episode-event-ALLOW-said | bl-Ahelan]
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan vezuvel hwuvor.`

::: details Show answer
z-Ahelan | v-sleep | h-episode-event-REQUIRE-tacit

*Ahelan is supposed to sleep.*
:::

**2.** `zalazun vahuyal hwuval.`

::: details Show answer
z-Alazun | v-hug | h-episode-event-ALLOW-rule

*The rules allow Alazun to hug.*
:::

**3.** `zalazun vehohel al blahahel hwuzam.`

::: details Show answer
z-Alazun | v-sit | [in | bl-shower] | h-episode-agent-ALLOW-said

*Alazun lets themself sit in the shower.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *The rules allow Ahelan to sit.* `zahelan vehohel hwuval.` or `zahelan vehohel hwuvam.`

::: details Show answer
`zahelan vehohel hwuval.`

z-Ahelan | v-sit | h-episode-event-ALLOW-rule

**-l** is permission from a rule; **-m** is a person granting it.
:::

#### Fix it {#intermediate-fix-it}

**1.** *I'm making myself hug.* <!-- lint: error -->`zuwen vahuyal hwavem.`

::: details Show answer
`zuwen vahuyal hwuzom.`

z-speaker | v-hug | h-episode-agent-REQUIRE-said

When the speaker has a part in the act, a bare **`v`{data-form=form.roleLetter.verb}** on **-m** has no reading; **`hwuzom`** is a demand you put on yourself.
:::

## See also

- Intention adverbs: [Intention adverbs](/can-and-cant#intention-adverbs)
- Polar *go ahead*: [Polar particle (*yes* / *no* / *sure*)](/questions#polar-particle)
