# Unassigned forms: Role pointers, part 1 of 2

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `gwuzur` (`gwudur`, `gwubur`) after a noun | *is the one who did it*, when nobody was named | strong |
| `vwuver` | *does so too* | strong |
| `gwuger` | *is in that same state*, *is that way too* | strong |
| `gwudel` (`gwuzel`, `gwubel`) after a noun | *is one too* | strong |
| `zwuzel` after `zeyen` | *a person*, *one of them* | strong |
| `vwuzer`, `vwuder` (`vwuber`) | *does the same to them* | possible |
| `gwuzer`, `gwuder` (`gwuber`) after a noun | *the one who did it*, *the one it happened to* | possible |
| `zwuzul` (`zwudul`, `zwubul`) after an unnamed doer | *another one who did it* | possible |
| `zwuzel` after *I* or *you* | *someone else*, another person | possible |
| `thwuther` | *for that same reason* | possible |
| `gwuver` after a noun | *is doing so* | possible |
| `wwuzer` + adjective | *as … as they are* | possible |
| `wwuwer` + adjective | *… to that extent* | weak |
| `zwuzel` after *we* | *another group like ours* | weak |
| `gwuzem`, `vwuzem` | *is their doing*, *does what they did* | weak |
| `thwuzer` | no good meaning | none |
| `zwuzul` with no unnamed doer before it | no good meaning | none |

**What the group shows.** Each of the three entries gives one short reason, and none of the reasons holds for the whole of its entry.

- *"No participant in these slots"* (entry 1) is not true of `/ɡ/`. A role compound names a participant, and it is live there: `zazozon gwuzuvuvur` is *Azozon is the one fighting*. `roles.md` calls the role pointer the same word with the event left out. It is not true of `/v/` either: a person resumed there is taught as *does the same to them* (`vazozor`).
- The same entry says *does so* and *such* need the whole stem. But pointers have a part for each: `dwuver` is *that event* and `dwuger` is *the state it left them in*. Put those parts under their own letters and you get `vwuver` *does so* and `gwuger` *such*.
- *"An unsaid filler has no kind"* (entry 2) is half true. We don't know the noun, but we know one thing about the person: they did it.
- *"The generic pronoun has no kind"* (entry 3) is not true. `zeyen` is *one, anybody*, and the same root on `-l` is *a person*.

**How the forms divide the work.** On `/ɡ/`, `-r` is *that very one* and `-l` is *one of that kind*. On `/v/`, a person part (`z`, `d`, `b`) says who it is done to, and the part `v` is the doing itself.

**About the tests.** Every proposed form is rejected today. I ran each example sentence with its nearest live form in that place, and the rest of the sentence reads as meant. No decision in `design-decisions.md` and no rejected idea turns any of these down. The calls and topic returns (`ywuzer`, `xwuzer`) are closed by D-24 and are not in this group.

## Is whoever did it

**Forms:** `gwuzur`, `gwudur`, `gwubur` (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects them)

**Today:** Rejected with `pointerSlot`, because `/ɡ/` is said to hold no participant.

**Parts:** `/ɡ/` right after a noun says what that noun is. `wu` + `z` is the doer. `u` is the latest sentence that left the doer unsaid (`zwuzur` *whoever did it*). `-r` points back. The full word is live: after `dugedel vozedal.`, `zazozon gwuzozedar.` is "Azozon is the one who ate it."

**Meanings considered:**
1. *is the one who did it*: `gwuzozedar` with the event left out, just as `zwuzer` is `zwuzozedar` with the event left out. Nothing speaks against it.
2. *is of that one's kind*: a noun resumed on `/ɡ/` is *of that kind* (`gebayor`). But nobody was named, so there is no kind to belong to. This guess falls away.

**Best:** *is the one who did it*. Example: `dugedel vozedal. zuwen gwuzur.` "The cookie gets eaten. I'm the one who ate it." With *not*: `dugedel vozedal. zuwen gwuzur gul.` "… It wasn't me." Today you say `zuwen gwuzozedar.` and repeat the verb.

It serves honest claims well. The first sentence reports what happened and blames nobody. The second names the person as a separate claim, which can be denied or questioned on its own. `gwudur` is *is the one it happened to*, and `gwubur` *is the one who was told*.

**Clashes:** `zwuzur` is a noun, *whoever did it*, and starts with another letter. `zuwen gorel` with a `bl-` word says that two labels name one person, which is close but needs a second label. `gwuzozedar` keeps its stem. No clash found.

**Rating:** strong, because it is a live word with the verb left out, and the only other guess makes no sense here.

## Does so too

**Forms:** `vwuver` (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects it)

**Today:** Rejected with `pointerSlot`. The note says that *does so* is the whole stem with `-r` (`vowuror`).

**Parts:** `/v/` is what the subject does. `wu` + `v` + `e` + `-r` is *that event*, the latest one, as in the live `dwuver`. A pointer's first letter is the role now and its part letter is the role then. So `v … v` is *a doing now, the doing then*, as `z … z` in `zwuzer` is *the doer now, the doer then*.

**Meanings considered:**
1. *does so too*: the subject does that event's action. It says what the resumed verb says.
2. *does something to that event*: by the rule for a noun on `/v/` (*does the same with it*). Far-fetched, since the word for the event is itself a doing.

**Best:** *does so too*. Example: `zazozon valamal. zalazun vwuver.` "Azozon laughs. Alazun does too." Today you say `zalazun valamar.`

**Clashes:** `vwuzer` and `vwuder` differ by one letter and would mean *does the same to them* (see below). The difference is worth teaching as a pair. `vwuver` says only that the action is the same. It does not say who it is done to, and the live `vahuyar` *does so* leaves that open too. On `/h/` the pattern stops: `hwu…` opens a say word (`hwuver` is *nobody cares either way*), so the parser has no word `hwuher` for *in that same way*.

**Rating:** strong, because both halves are taught, and *does so* is the first thing a verb that points at the last event would mean.

## Is that way too

**Forms:** `gwuger` (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects it)

**Today:** Rejected with `pointerSlot`. The note says that *such* is the whole stem with `-r` (`gadamur`).

**Parts:** `/ɡ/` after a noun is a state or quality of that noun. `wu` + `g` + `e` + `-r` is the latest event's state, as in the live `dwuger` *the state it left them in*.

**Meanings considered:**
1. *is in that same state*: after an adjective this is *such*, *is so too*. After an action it is *is left that way too*.
2. *is that state*: *Ahelan is the tiredness*. Nobody says that of a person, and `/ɡ/` words describe.

**Best:** *is in that same state*. Example: `zazozon gadamul. zalazun gwuger.` "Azozon is tired. Alazun is too." Today: `zalazun gadamur.` After an action: `zazozon dalazun vabuvul. zahelan gwuger.` "Azozon punches Alazun. Ahelan is in the state it left Alazun in." There is no short way to say that today, since no adjective was said that you could resume.

**Clashes:** `gwuder` would be *the one it happened to*, so Ahelan would be the one punched. That is a different claim, one letter away. After an action the state is the undergoer's when there is one, as the page already rules for `dwuger`. No live word is close.

**Rating:** strong, because the part letter and the role letter are the same letter with the same job.

## Is one too

**Forms:** `gwudel`, `gwuzel`, `gwubel` (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects them)

**Today:** Rejected with `pointerSlot`.

**Parts:** `-l` on a pointer is a new one of the kind it reaches, English *one* (`dwudel` *one too*). A kind word in `-l` on `/ɡ/` after a noun puts the noun in that kind (`zazozon gebayol` *Azozon is a police officer*). The page says that writing the noun out means the same as the pointer.

**Meanings considered:**
1. *is one too*: write the noun out and you have `gebayol`. English uses the same word, *one*, in both places.
2. *is a different one of them*: the same claim with more weight on *different*. It does no harm.

**Best:** *is one too*. Example: `zalazun debayol vayebel. zazozon gwudel.` "Alazun sees a police officer. Azozon is one too." With *not*: `zahelan gwudel gul.` "Ahelan isn't one." Today you say `gebayol`, or `gebayor` *of that kind*.

**Clashes:** `gwuder` with `-r` would be *is the one it happened to*, that very person. The contrast of `-l` and `-r` is the one the page teaches. After a name the word has nothing good to say: one of a name is `-ln`, and `gazozoln` is itself unassigned on `/ɡ/`. So it works only when the pointer reaches a common noun.

**Rating:** strong, because it follows from the rule *write the noun out*, and English does the same.

## A new one after *anybody*

**Forms:** `zwuzel` after `zeyen` (entry 3, `reserved.pointerNewSpecial`: `zeyen vowurol. zwuzel veruvol.`)

**Today:** Rejected with `pointerNewSpecial`, because the generic pronoun is said to have no kind.

**Parts:** `eye` on `-n` is *one, anybody*. `eye` on `-l` is *a person* (`zeyel`), and on `-m` *humanity*. `zwuzel` is a new one of the kind of the latest doer.

**Meanings considered:**
1. *a person*, one of those the general claim is about. Copy the root, put `-l` on it, and you get `zeyel`, a live word with exactly this meaning.
2. *anybody else*: a second general claim. But `-l` brings in a new one, not people at large.

**Best:** *a person*, *one of them*. Example: `zeyen vabezum. zwuzel verewum.` "People make mistakes. One of them makes a correction." Today you say `zeyel verewum.`

The step from a general claim to one actual person is good for bias awareness, because it keeps *people do this* apart from *this person did it*.

**Clashes:** After `zeyel vowurol.` the same `zwuzel` is already live and means another person. The two agree. `zeyen` said again is still *anybody*. No clash found.

**Rating:** strong, because the stated reason is mistaken: the page's own rule gives a live word.

## Does the same to them

**Forms:** `vwuzer`, with a subject and alone (entry 1, `reserved.pointerSlot`: `zazozon vowurol. vwuzer.`, `zazozon vowurol. zalazun vwuzer.`); also `vwuder`, `vwuber`

**Today:** Rejected with `pointerSlot`.

**Parts:** A pointer is a short way to resume a person. A person resumed on `/v/` is taught in `resume-sense.md` as *does the same to or with them*: `zazozon vehohel. zalazun vazozor.` "Azozon sits. Alazun does the same with Azozon." `z` finds the doer, and `d` the one it happened to.

**Meanings considered:**
1. *does the same to them*: swap `azozo` for the pointer and the taught meaning stays.
2. *does what they did*: *does so too*. English makes this the easy guess for `vwuzer`, since the word holds a verb letter and *the doer*. It is less likely for `vwuder`.
3. *is them*, *acts as them*: `/h/` already does *acting as* (`hwozeduyol`).

**Best:** *does the same to them*. Example: `zazozon dalazun vahuyal. zalazun vwuzer.` "Azozon hugs Alazun. Alazun hugs them back." And `zahelan vwuder.` "Ahelan does the same to Alazun." With no subject: `zazozon dalazun vabuvul. vwuzer.` "Azozon punches Alazun. The same is done to Azozon." Today you say `zalazun vazozor.` or `zahelan valazur.`

`vwuzer` would be a neat word for giving back, in kindness as well as in a fight. So it serves gratitude.

**Clashes:** `vwuver` takes *does so too*, and the pair keeps the two guesses apart once both are taught. In the entry's own sentence, *walk* is done to nobody, so the word can only mean *walks with them*, as the page has it for *sit*. There a listener would drift to the second guess.

**Rating:** possible, because the live recast gives this meaning exactly, but *does what they did* is a close rival for `vwuzer`.

## The one who did it, the one it happened to

**Forms:** `gwuzer` (entry 1, `reserved.pointerSlot`: `zazozon vowurol. zalazun gwuzer vehohel.`); also `gwuder`, `gwuber`, and with the vowel `a` `gwuzar`

**Today:** Rejected with `pointerSlot`.

**Parts:** As for `gwuzur` above, but the vowel `e` is the latest sentence that *does* name someone in that part. The full word is live: `zagayur gwudabuvur veruvol.` "The guard who got punched runs."

**Meanings considered:**
1. *the one who did it*: the live `gwuzabuvur` with the event left out.
2. *of that one's kind*: a noun resumed on `/ɡ/` is taught as *of that kind* (`gebayor`). After a common noun this is a real rival, because the learner has two models: the role compound and the resume.
3. *theirs*, a guess from English. The page warns that `/ɡ/` never means that.

**Best:** *the one who did it*, *the one it happened to*. Example: `zagayul dagayul vabuvul. zagayur gwuder veruvol.` "A guard punches a guard. The guard it happened to runs." Also: `zeyel vozumul. zazozon gwuzer.` "Someone screams. It's Azozon." Today you say the longer `gwudabuvur` and `gwuzozumur`.

This is a real help with two people of one kind, where `zagayur` alone cannot say which.

**Clashes:** In the entry's own sentence the doer is already named. `zalazun gwuzer` would say that Alazun is the one who walked, straight after *Azozon walks*. That is good grammar and a contradiction, so the form suits a kind noun and not a second name. The kind reading has its own form in `gwuzel`, `gwudel` (*is one too*), and that weakens the rival. The vowel `o` has nothing to say here: *Alazun, the doer of this sentence, sits* adds nothing.

**Rating:** possible, because *of that kind* is a taught reading of a resume on `/ɡ/`, though the look of the word speaks for *the one who did it*.

## Another one who did it

**Forms:** `zwuzul` after a sentence with no doer (entry 2, `reserved.pointerNewUnsaid`: `dugedel vayebel. zwuzul veruvol.`); also `zwudul`, `zwubul`

**Today:** Rejected with `pointerNewUnsaid`, because there is no noun to copy.

**Parts:** `u` is whoever did it, unsaid (`zwuzur`). `-l` is a new one like the one the pointer reaches (`zwuzel`). `zwuzozedal` *someone who eats* is the live compound that names a new person by the deed alone.

**Meanings considered:**
1. *another one who did it*: a new person, alike in the one thing we know, which is the deed.
2. *someone else*, who did not do it: *new* set against *whoever did it*. English *someone else* pulls this way.
3. *someone, and I'm not saying who*: from *unsaid* plus *first mention*. `zeyel zar` already says that, and the pointer would then point at nothing.

**Best:** *another one who did it*. Example: `dugedel vozedal. zwuzul vezuvel.` "The cookie gets eaten. Another one who did that sleeps." Today you say `zwuzozedal vezuvel.` "Someone who eats sleeps", which does not say *another*. For the undergoer: `zazozon vayebel. zwudul veruvol.` "Azozon sees something. Something else that is seen runs."

**Clashes:** `zwuzel` copies the noun and not the deed: after *a dog walks* it is another dog, who need not walk. So `zwuzul` would copy what `zwuzel` leaves out, and a learner has to be told that. The parser already lets a new one through after an unsaid one, two steps on: `dugedel vayebel. zwuzur veruvol. zwuzel vehohel.` is accepted, with no noun to copy. No page says what it means, so the question is open there too. On `/ɡ/`, `zazozon gwuzul.` would follow as *Azozon is one of those who did it*, beside `gwuzur` *is the one who did it*.

**Rating:** possible, because there is a kind to copy after all, but *someone else who didn't* is a close rival.

## Someone else, after *I* or *you*

**Forms:** `zwuzel` after `zuwen` (entry 3, `reserved.pointerNewSpecial`: `zuwen vowurol. zwuzel veruvol.`); also after `zawan`

**Today:** Rejected with `pointerNewSpecial`, because *I* and *you* name a part in the talk and not a kind.

**Parts:** `zwuzel` is a new one like the latest doer, *another one*. `uwen` is the speaker and `awan` the listener. Both are people.

**Meanings considered:**
1. *another person*, *someone else*: the only kind the speaker surely belongs to. English *I walk. Another runs* is heard this way.
2. *another speaker*, *another listener*: after a name, `-l` is a new thing the name applies to, and `uwen` applies to whoever is speaking. After *you*, in front of a class, *another of you* is quite natural.
3. *a microphone*: writing the noun out, as the page allows, gives `zuwel` *a microphone* after *I*, and `zawal` *headphones* after *you*. Nobody would mean either.

**Best:** *someone else*, another person. Example: `zuwen vabezum. zwuzel vabezum.` "I make mistakes. Someone else does too." Today you say `zeyel vabezum.` "A person makes mistakes", which does not say *else*.

It would be handy for owning a fault without making yourself the only one.

**Clashes:** The page says that a new one and the noun written out are the same. Here they are not, so the rule needs an exception. `zwuzer` after *I* is still *I*, and `zwuzar` is still *the other one*, someone already named. Neither is disturbed.

**Rating:** possible, because *someone else* is the easy guess after *I*, but it breaks the write-it-out rule, and after *you* the reading *another of you* is just as good.

## For that same reason

**Forms:** `thwuther` (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects it)

**Today:** Rejected with `pointerSlot`.

**Parts:** `/th/` is the speaker's stance on the claim, and that is where reasons, sakes and feelings go. `wu` + `th` + `e` + `-r` is *the reason for it*, as in the live `dwuther`.

**Meanings considered:**
1. *for that same reason*: the reason of the last event is the reason here.
2. *with that same feeling*: the page lets `dwuther` read sakes, feelings and causes, so this comes up when the earlier word was a feeling. It is the same rule and not a true rival.
3. *just as sure as before*: `/th/` also holds words for how you know. The `th` part does not read those, but a learner may think so.

**Best:** *for that same reason*. Example: `zuwen vahuyal thawethom. zuwen vozuyel thwuther.` "I hug to feel connected. I sing for the same reason." Today you repeat `thawethom`. You cannot resume it, because `thawethor` means *right now, to feel connected*. So this form fills a real gap.

**Clashes:** After a cause, `thewor` already points back (`zazozon vowurol thewom blerulal. zahelan vehohel thewor.`), and the two would agree. A motive on `/th/` is always the speaker's own view (`for-a-sake.md`), and that must stay so: after someone else's act, `thwuther` cannot claim to know their reason. With no reason said, it could mean only *for the same reason, whatever it was*, which claims more than most speakers know.

**Rating:** possible, because the meaning is clear and useful, but the start of the word is hard to say (`thw`, then another `th`), and *reason or feeling* depends on the sentence before.

## Is doing so

**Forms:** `gwuver` (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects it)

**Today:** Rejected with `pointerSlot`.

**Parts:** `wu` + `v` + `e` + `-r` is *that event* (`dwuver`). A verb's stem on `/ɡ/` after a noun is *in the middle of it* (`gowurol`), and resumed it is *is doing so*: `zodozel vowurol. zazozon gowuror.` "A dog walks. Azozon is walking too."

**Meanings considered:**
1. *is doing so*, *is in the middle of that*: `gowuror` with the verb left out.
2. *is that event*: this fits only when the noun is itself an event.
3. *is the one who did that*: that is `gwuzer`, but a learner may mix them up.

**Best:** *is doing so*. Example: `zodozel vowurol. zazozon gwuver.` "A dog walks. Azozon is walking too." Today: `gowuror`.

**Clashes:** It is one letter from `gwuzer`, `gwuder` and `gwuger`, which would all be good words in the same place. That is a lot of weight on one consonant. `vwuver` says nearly the same with less to learn.

**Rating:** possible, because two live rules give it, but there are nearby rivals and little need.

## As … as they are

**Forms:** `wwuzer` + adjective (entry 1, `reserved.pointerSlot`: `zazozon vowurol. zalazun wwuzer gerulol vehohel.`); also `wwuder`, `wwuber`

**Today:** Rejected with `pointerSlot`.

**Parts:** `/w/` sets the degree of the adjective right after it. A noun resumed on `/w/` is taught as *that degree*, the one the noun has: `zarowel welazem gelazem. zuzewel warower gelazem.` "A radio is very big. A studio mic is that big too." `zwuzer` finds the latest doer.

**Meanings considered:**
1. *as red as they are*: `wazozor gerulol` with the name left out.
2. *red by their standard*: a name on `/w/` is a named scale (`proper-names.md`). But that needs `-n`.
3. *red as far as they go*: a verb resumed on `/w/` works like this (`wemowur gelazem` *big as far as muting goes*).

**Best:** *as … as they are*. Example: `zazozon gerulol. zalazun wwuzer gerulol.` "Azozon is red. Alazun is as red as they are." Today: `zalazun wazozor gerulol.`, or the tie `zazozon zalazun zoel gerulol.`

**Clashes:** The entry's own sentence follows *Azozon walks*, which says nothing about red. There the word would take it for granted that Azozon is red, and a listener would wonder. So it needs a sentence before it that gives the quality. No neighbour means anything else.

**Rating:** possible, because the live resume gives it, but a double `w` at the start is hard to hear (`design-decisions.md` counts that against number words on `/w/`), so few people would choose it.

## To that extent

**Forms:** `wwuwer` + adjective (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects it)

**Today:** Rejected with `pointerSlot`.

**Parts:** `wu` + `w` + `e` + `-r` is *how much it was*, as in the live `dwuwer`. `/w/` in front sets the degree of the next adjective.

**Meanings considered:**
1. *tired to that extent*: as much as the event was.
2. *that tired*, the same degree word again. The page rules this out: the `w` part reads the event's own extent and never a `/w/` word. A learner would still try it.

**Best:** *… to that extent*. Example: `zazozon veruvol. zalazun wwuwer gadamul.` "Azozon runs. Alazun is that much tired." The nearest live form is `weruvor gadamul` *tired as far as running goes*. That is a different thought.

**Clashes:** `welazer` already repeats a degree word, and that is what most people would want here. An amount of running and an amount of tiredness have no common measure, so the sentence stays vague.

**Rating:** weak, because the likely guess is the one the page rules out, and with three `w` sounds the word is hard to say.

## A new one after *we*

**Forms:** `zwuzel` after `zayan`, or after a group such as `zuwenx` (the same rule as entry 3, `reserved.pointerNewSpecial`; *untaught* spellings)

**Today:** Rejected with `pointerNewSpecial`.

**Parts:** `ayan` is speaker and listeners together. After a joined list, a new one is a new group of the same make-up (`pronouns.md`).

**Meanings considered:**
1. *another group like ours*: by the rule for joined lists. But a group of the same make-up would again be a speaker and listeners, and there is only one such group in a talk.
2. *another person*, by analogy with *I*. But the thing pointed at was a group.

**Best:** *another group*. Example: `zayan vowurol. zwuzel veruvol.` "We walk. Another group runs." Today you say `zeyelx veruvol.` *some people run*.

**Clashes:** `zwuzel` would mean one person after *I* and a group after *we*, with nothing in the word to show it. The live list rule has the same trait.

**Rating:** weak, because one person and one group are equally good guesses.

## A share as a description or an act

**Forms:** `gwuzem`, `gwudem`, `vwuzem`, `vwudem` (*untaught*; the same rule as entry 1, `reserved.pointerSlot`, rejects them)

**Today:** Rejected with `pointerSlot`.

**Parts:** `-m` on a pointer is someone's part in the event: `zwuzem` *what they did*, `zwudem` *what it was for them*. `/ɡ/` after a noun says what the noun is, and `/v/` what the subject does.

**Meanings considered:**
1. `gwuzem` *is their doing*: *the comfort is what they did*. `vwuzem` *does what they did*.
2. `gwuzem` *is like what they did*, *is of that sort*: a kind word on `/ɡ/` gives this just as easily.

**Best:** *is their doing*. Example: `zazozon dalazun vahuyal. zahuyam gwuzem.` "Azozon hugs Alazun. The comfort is their doing." It would suit thanks, because it credits the act and not the person. `zalazun vwuzem.` would be "Alazun does what they did."

**Clashes:** Strictly, a noun on `/ɡ/` makes the two the same, and the comfort is a result of the hug and not the hug. English *is their doing* hides that step. `vwuzem` and `vwuver` would be almost the same word in use. The page also says that a share is a part and not a description of a person, so `zazozon gwuzem` would have to be refused.

**Rating:** weak, because the useful meaning needs a jump from *is what they did* to *comes from what they did*.

## A person on the stance letter

**Forms:** `thwuzer` (entry 1, `reserved.pointerSlot`: `zazozon vowurol. zalazun thwuzer vehohel.`); also `thwuder`, `thwuber`

**Today:** Rejected with `pointerSlot`.

**Parts:** `/th/` is your stance on the claim: how you know, why, how you feel about it. `wuzer` is the latest doer. No page gives a person on `/th/` a meaning. The full resume `thazozor` gets past the parser, but the solver only notes the word and draws nothing from it.

**Meanings considered:**
1. *as they see it*: the nearest live word is `theyomazozor`, where `eyom` carries that meaning. The pointer has nothing that says *see*.
2. *because of them*, *thanks to them*: live as `thewom` with a `bl-` word, where the hinge carries the meaning.
3. *for their sake*: a sake is a value and not a person, and a person goes on the hook `ol`.

**Best:** no good meaning.

**Clashes:** Each guess has a live form with a word that says which one is meant. Whichever one `thwuzer` took, the listener could hear either of the others. For *whose view it is*, a wrong guess would put words in someone's mouth. A pointer inside the view word itself is closed for its sound (`design-decisions.md`, *Pointers in a seam*).

**Rating:** none, because a person is not a stance, and three guesses compete with nothing in the word to choose between them.

## A new unsaid one where nothing was left unsaid

**Forms:** `zwuzul` after a sentence that names its doer (entry 2, `reserved.pointerNewUnsaid`: `zazozon vowurol. zwuzul veruvol.`)

**Today:** Rejected with `pointerNewUnsaid`. Even `zwuzur` *whoever did it* is rejected here, with `pointerUnbound`, because no earlier sentence left the doer out.

**Parts:** As in *Another one who did it* above, but the `u` finds no sentence to point at.

**Meanings considered:**
1. *someone, unsaid who*: from *unsaid* and *first mention*, with no pointing back at all. But then the `z` in the middle, *the doer in that event*, has no job. `zeyel zar` says this already.
2. *someone else who did it*: this is `zwuzel` or `zwuzar`, which look for a named doer.

**Best:** no good meaning.

**Clashes:** If it meant *someone* here and *another one who did it* after an unnamed doer, the listener would have to search the whole talk to know which. The rule for every pointer is that with nothing to point at, it is not a sentence, and this should stay so.

**Rating:** none, because a pointer with nothing to point at has no meaning of its own.
