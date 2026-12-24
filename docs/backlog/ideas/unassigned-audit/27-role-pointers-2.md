# Unassigned forms: Role pointers, part 2 of 2

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `blwudom`, `blwubom` after *although* or *because* | *what this does to them*, *how this reaches them* | strong |
| `zwuyom`, `dwuyom`, `blwuyom` | *what saying this does* | strong |
| `dwuzemx`, `dwudemx`, `dwubemx` after a list or a group | *what they all did*, *what it was for all of them* | strong |
| `blwuzom` after *because* | *through their own doing* | possible |
| `blwozom` after *because* | *out of their own practice at it* | possible |
| `dwuzemx`, `dwudemx`, `dwuzamx` after one person | *what they and those around them did* (or went through) | possible |
| `dwuzumx` | *what was done, by whoever they were* | possible |
| `dwozemx` | *their practices, their crafts* | possible |
| `dwuyemx` | *what those remarks did* | possible |
| `blwudomx`, `blwuzomx` | *what this does to them and those around them*, *through what they all did in it* | possible |
| `dwuzom`, `bwuzom`, `dwozom` as object or receiver | *their own part in this* | weak |
| `zwuzom`, `dwudom`, `bwubom` in their own slot | no good meaning | none |
| `dwuvom`, `dwuhom`, `dwugom`, `dwuthom`, `dwuwom`, `dwuxom` | no good meaning | none |
| `dwuvemx`, `dwuhemx`, `dwugemx`, `dwuthemx`, `dwuwemx`, `dwuxemx` | no good meaning | none |

**What the group shows.** The reasons given for the two entries are both weaker than they look.

- *"A share cannot be part of the very event being described"* (entry 1). The language already points at pieces of the present event. `dwuyor` is *this very turn*, and it is taught (`role-parts.md`). The parser also reads `dwuvor` (*this very event*) and `dwuhor` (*the way this is done*). What fails is narrower: the share is empty when the sentence is only about itself, as in *Azozon sees their own seeing*. Put the share after *although* or *because*, or let it be someone else's share, and it says something real.
- *"A share is a part, not a set"* (entry 2). One share is a part, and so several shares are several parts. An ordinary noun on `-m` already works this way: `dobevamx` is *some problems*. The parser's message says a share is *not a group of people*, but `-x` was never only for people.

**The exact spellings in the two entries are not the best cases.** `zahelan dwuzom vayebel` is the weak kind. `dwuzemx` after one lone doer is *possible*. The strong uses are close neighbours that the same two rules block.

**How I checked.** The parser rejects every form proposed here. I checked the rest of each sentence with the live form one letter away (`-r` for `-m`, or no `-x`).

## What this does to them

**Forms:** `blwudom`, `blwubom` (entry `reserved.pointerShareSelf`, with another part letter and after a hinge)

**Today:** The parser rejects them, because `-m` never takes the pointer vowel `o`. The reason given is that a share cannot be part of the event being described.

**Parts:** `d` in the middle is the one it happens to, and `b` is the one told. `o` is *this sentence's own event* (`dwuzor` *themself*). `-m` is the part, not the person: `zwudem` is *what it was for the one it happened to*. `bl-` hangs the word on the hinge before it (`thezem blerulal` *despite the rain*).

**Meanings considered:**
1. *what this does to the one it happens to*, and for `b`, *how this reaches the one told*: each part keeps its meaning. Nothing speaks against it.
2. *what happened to themself*, about the doer: from the cue *own*. It fails, because `d` names the one acted on, and the doer would be `z`.

**Best:** *what this does to them*. Example: `zazozon dalazun vabuvul thezem blwudom.` "Azozon punches Alazun, despite what it does to Alazun." A second: `zuwen dawan vahuyal thahum blwudom.` "I hug you because of what it does for you." With the one told: `zuwen bawan vezuyol thezem blwubom.` "I'm talking to you, despite how it reaches you." Today you need a whole second clause, and you have to say what the effect is: `zazozon dalazun vabuvul thezem blarl zwudem genemum.` (*although what it was for them is harmful*). The short form lets you admit that there is an effect without claiming to know it. That is honest, and it keeps the other person in view.

**Clashes:** `blwudor` is the person: `thezem blwudor` is *despite Alazun*. `blwudem` reaches an earlier sentence: *despite what happened to them then*. `blwudol` is *a new one like them*. These are the same contrasts as `dwuzor`, `dwuzer` and `dwuzol`, so nothing new has to be learned. The word is not in its own slot, so the rule against that is not broken.

**Rating:** strong, because every part keeps its taught meaning, and the sentence is not about itself: the hinge links the act to its effect on someone else.

## What saying this does

**Forms:** `zwuyom`, `dwuyom`, `blwuyom` (untaught; blocked by the row `reserved.pointerShareSelf`)

**Today:** The parser rejects them with the same message as `dwuzom`. No page mentions them.

**Parts:** Both halves are taught side by side in `role-parts.md`. `dwuyor` is *this very turn*, and `dwuyem` is *what the saying did, apart from what it said*. `dwuyom` puts the vowel of the first with the ending of the second.

**Meanings considered:**
1. *what saying this does*: the effect of the present turn, apart from its content. It follows directly.
2. *what I mean by this*, the speaker's aim: close, but `-m` on a `y` pointer is what the saying did, not what it was for.

**Best:** *what saying this does*. Example: `zuwen vudurul. thomam zwuyom wawethum goyom blawan.` "I'm leaving. Saying this may hurt your sense of connection." A second: `zuwen dwuyom vevemem.` "I doubt that saying this does anything." Today you can write `zwuyor` (*this turn*), which does not separate the words from their effect. Or you can write `zwuyem` in the next sentence, which looks back at a turn already finished. The new form lets a speaker own the effect while still speaking.

**Clashes:** `zwuyem` is one vowel away and means *what saying that did*. In the first example the two come out nearly the same, since the remark before is the speaker's own. They part when the remark before was someone else's. How much counts as *this turn* (one sentence, or all you say) is open, but it is just as open for `dwuyor`.

**Rating:** strong, because two taught words give it between them. Speaking about your own words while you say them is ordinary, so the objection to `dwuzom` does not apply.

## What they all did (after a list or a group)

**Forms:** `dwuzemx`, `dwudemx`, `dwubemx`, and on the other role letters `zwuzemx`, `blwuzemx` (entry `reserved.pointerSharePlural`, when several people had the part)

**Today:** The parser rejects them: *a share is a part, not a group of people*.

**Parts:** `dwuzem` is *what they did*. `-x` after the ending makes the set built on the word: `dobevamx` *some problems*. On a pointer to a joined list, `-x` means the whole list as one group: `dwuzerx`.

**Meanings considered:**
1. *what they all did*, their parts taken together as a set: this comes out both ways, whether you build it from the set of parts or from the part the whole group had.
2. *what each one did, one by one*: a set does not say this. `garolemx` (*heavy together*) treats a set as one unit, so the form should make no claim about each part alone.

**Best:** *what they all did, taken together*. Example: `zawanx vuguyol. zwuzemx wawetham goyom.` "You all cook. What you all did helps me feel connected." A second: `zazozon dalazun dahelan dal vabuvul. zwudemx genemum.` "Azozon punches Alazun and Ahelan. What it was for both of them is harm." Today you say `zwuzem` after the list, which already covers the whole list but does not show that there were several parts. The new form serves gratitude: it thanks people for what each brought to it, and it stays about the act.

**Clashes:** `dwuzerx` is the people, not what they did. `dwuzelx` is *some new ones*. The tag word `dwaem` is *what A and E did*, for people who carry tags. The tag page bars `-x` on `dwaem` for the same reason (`tagPlural`), so both rules would have to change together. In speech, `dwuzemx al` and `dwuzem xal` sound alike, as every pair of `-x` and an `x` join already does (`dwuzerx al`, `dwuzer xal`).

**Rating:** strong, because both ways of building the word lead to the same meaning, and `dobevamx` already shows `-x` on an `-m` word.

## Through their own doing

**Forms:** `blwuzom` after `thahum`, `thahur` or `thahul` (entry `reserved.pointerShareSelf`, the doer's share after a hinge)

**Today:** The parser rejects it. The reason given fits this kind best, since the doer's share is most of the event itself.

**Parts:** `thahum` is *because*, `thahur` is *partly because*, and `thahul` is *because, and it was someone's fault*. `blwuzem` is *what they did* in an earlier sentence. `o` makes it this sentence's own doer. The fault page asks that what follows the hinge be the act and not the person, and a share is exactly that.

**Meanings considered:**
1. *through their own doing*: what this person did brought it about. English uses the same words.
2. *because of their doing this very thing*: the strict reading. It goes round in a circle, since the event would be its own reason.

**Best:** *through their own doing*. Example: `zazozon vadurum thahur blwuzom.` "Azozon loses, partly through their own doing." With `thahum` it states a cause and blames no one. With `thahul` it is *their own fault*. Today you say the act in full: `thahur blarl` and a sentence. The form lets you take responsibility in one word, and choose how much.

**Clashes:** `thahur blwuzor` is the person as the reason, which the fault page advises against. `thahur blwuzem` is what an *earlier* doer did. After a motive word, as in `thudathom blwuzom`, the form would fail: a `bl-` word there names whose sake it is, and a doing has no sakes. So *singing for its own sake* is not available this way.

**Rating:** possible. People would guess the first meaning, but it stretches `o` from *this very event* to *what they did that led to it*.

## Out of their own practice

**Forms:** `blwozom` after `thahum` (untaught; blocked by the row `reserved.pointerShareSelf`)

**Today:** The parser rejects it like `blwuzom`. It reads `blwozor`, the person in their practiced role.

**Parts:** The first `o`, right after `w`, is a practice and not one act: `dwozem` is *their practice, their craft*. The second `o` is this sentence's own event.

**Meanings considered:**
1. *because it is their practice*, near to English *out of habit*: a standing practice can be the reason for one act, so there is no circle.
2. *because of their skill at it*: *craft* is the other half of the taught gloss. This guess is also fair.

**Best:** *out of their own practice at it*. Example: `zazozon veduyol thahum blwozom.` "Azozon teaches out of long practice." Today you write a second clause: `zahelan vozuyel thahum blarl zahelan vozuyel hual.` (*Ahelan sings because Ahelan always sings*). The form helps you notice when you act by habit and not by choice.

**Clashes:** `blwuzom` differs in one vowel and is about this one act. That contrast is taught for `dwuzem` and `dwozem`. The root *habit* (`uzebu`) names a hard-to-break habit as a thing, which is a narrower idea.

**Rating:** possible, because *habit* and *skill* compete and nothing in the word decides between them.

## What they and those around them did (after one person)

**Forms:** `dwuzemx`, `dwudemx`, `dwuzamx`, and the other role letters (entry `reserved.pointerSharePlural`; its own example is this kind)

**Today:** The parser rejects them. The advice is to use `zwuzerx` for the group.

**Parts:** After one person, a pointer with `-x` is that person and their associates: `zazozon vowurol. zwuzerx vehohel.` *Azozon walks. They sit.* `-m` turns the people into their part. `a` is *the other one* (`dwuzam`).

**Meanings considered:**
1. *what they and those around them did*, or with `d`, *what it was for them and their people*: this follows the rule for pointers with `-x`.
2. *the several things they did*: this follows the rule for `-mx` on a kind (`dobevamx` *some problems*). It is close to English *the things they did*. It fits less well, because the pointer reaches one event, and one person has one part in it.

**Best:** the first meaning. It works best with the person acted on: `zazozon dalazun vabuvul. zwudemx genemum.` "Azozon punches Alazun. What it was for Alazun and their people is harm." With `a`: `zazozon vowurol. zalazun veruvol. zahelan dwuzamx vayebel.` "Azozon walks. Alazun runs. Ahelan sees what the other one (Azozon) and their people did." Today you name the people (`zwuderx`) or one person's part (`zwudem`), and there is no short form for both. The form lets you say that harm, or help, reaches further than one person.

**Clashes:** The meaning adds people the earlier sentence never mentioned. With the doer that is a real cost: *what Azozon and associates did* may charge people who did nothing. `zwuzerx` already brings them in, but not to say that they acted. After a list the same word is *what they all did* (above). That matches the split `zwuzerx` already has.

**Rating:** possible, because *the several things they did* is a close rival, and the doer's form can spread blame too easily.

## What was done, by whoever they were

**Forms:** `dwuzumx`, `zwuzumx`, and with another part letter `dwudumx` (entry `reserved.pointerSharePlural`, pointer vowel `u`)

**Today:** The parser rejects them. It reads `dwuzum` and `dwuzurx`.

**Parts:** `dwuzum` is *what was done, by whoever*. `zwuzurx` is the unnamed doer with others. `-x` makes a set.

**Meanings considered:**
1. *what was done, by whoever they were*: several people, none of them named.
2. *the various things that were done*, by one unknown person or by several: from *some problems*.

**Best:** the first meaning. Example: `dabedal vuguyol. zwuzumx wawetham goyom.` "Popcorn got cooked. What they did, whoever they were, helps me feel connected." Today `zwuzum` says this without showing that it was more than one person. It suits thanks to helpers you never met.

**Clashes:** The speaker claims that there were several people while saying that they are unknown. That is a real claim, and `zwuzum` stays the form for *I don't know how many*. `dwuzamx`, one vowel away, is *the other one's group*.

**Rating:** possible, because the two guesses are close, though they often describe the same scene.

## Their practices, their crafts

**Forms:** `dwozemx`, `zwozemx` (entry `reserved.pointerSharePlural`, with the practice vowel)

**Today:** The parser rejects them. It reads `dwozem` and `dwozerx`.

**Parts:** `dwozem` is *their practice, their craft*. `-x` makes a set, and a craft is easy to count, as a problem is in `dobevamx`.

**Meanings considered:**
1. *their crafts*, one from each person on the list: this is *what they all did* with practice in place of one act.
2. *the several crafts of one person*: a natural guess after one person, since someone can have many crafts.

**Best:** *their practices, their crafts*, the ways the people just named do it. Example: `zazozon zalazun zal veduyol. zwozemx gagugom.` "Azozon and Alazun teach. Their ways of teaching matter." Today `zwozem` covers the whole list and does not show that there is more than one way.

**Clashes:** `dwozerx` is the people in their practiced role. `dwuzemx`, one vowel away, is what they did this time. After one person the meaning would be *the craft of them and their circle*, which is where the second guess is strongest.

**Rating:** possible. It is clear after a list, but after one person the rival is at least as natural.

## What those remarks did

**Forms:** `dwuyemx`, `zwuyemx` (untaught; blocked by the row `reserved.pointerSharePlural`)

**Today:** The parser rejects them. It reads `dwuyem` and also `dwuyerx`, but no page says what `dwuyerx` means.

**Parts:** `dwuyem` is *what the saying did, apart from what it said*. `-x` on a word that points back is that one and the ones around it.

**Meanings considered:**
1. *what those remarks did*: the last turn and the ones that belong with it.
2. *the several effects of that one remark*: from the set of parts. One remark can do several things, so this is a fair guess.

**Best:** *what those remarks did*. Example: `zazozon vezuyol. zalazun vezuyol. zwuyemx wawethum goyom.` "Azozon talks. Alazun talks. What all that talk did hurts my sense of connection." (In this example, as in the parser, the turns pointed at are the two sentences themselves.) Today you can only speak of the last turn, `zwuyem`. The form is useful after a quarrel, where the harm came from the whole exchange and not from one line.

**Clashes:** Where the set begins is not said. That is also true of *associates*, but people know who belongs with a person better than which remarks belong together. `dwuyerx` should get its meaning first.

**Rating:** possible, because the second guess is fair and the edge of the set is loose.

## Both at once: their shared part in this

**Forms:** `blwudomx`, `blwuzomx` (untaught; blocked by both rows)

**Today:** The parser rejects them, and the message is the one about `o`.

**Parts:** `blwudom` and `blwuzom` from above, with `-x` for the set. The people themselves are already live: `thezem blwudorx` *despite Alazun and their people*.

**Meanings considered:**
1. *what this does to them and those around them*, and with `z` after a list, *through what they all did in it*: the two meanings above, added together.
2. *the several things this does to them*: the same rival as for `dwudemx`.

**Best:** the first meaning. Example: `zazozon dalazun vabuvul thezem blwudomx.` "Azozon punches Alazun, despite what it does to Alazun and their people." With a list of doers: `zazozon zalazun zal vadurum thahur blwuzomx.` "Azozon and Alazun lose, partly through what the two of them did." There is no short way today.

**Clashes:** None beyond those of the two simpler forms. It depends on both, so it should not be given a meaning before they are.

**Rating:** possible, because it carries the rival of `dwudemx`. The cluster `-mx` closes a word already packed with seven pieces, so few people would use it.

## Their own part in this (as object or receiver)

**Forms:** `dwuzom`, `bwuzom`, `dwozom` (entry `reserved.pointerShareSelf`; its own example is this kind)

**Today:** The parser rejects them. The advice is to use `e`, `a` or `u`.

**Parts:** `dwuzor` is *themself*, and `-m` turns the person into what they do. `dwozom` is the same with practice.

**Meanings considered:**
1. *their own part in this very act*: the strict reading. In `zahelan dwuzom vayebel` it is *Ahelan sees their own seeing*. It is not impossible, but few people want to say it.
2. *what they themself are doing*, or *their own practice*, in general: what an English speaker hears. *Azozon doubts what they are doing* is common and healthy. But the act doubted is another act, and `o` never leaves this sentence.

**Best:** *their own part in this very act*. Example: `zuwen dwuzom vevemem.` "I doubt my own part in this", which strictly is doubting your own doubting. For the useful meaning you name the act today: `zazozon dowurol vevemem.` (*Azozon doubts the walk*). Or you say the act first and point back with `dwuzem`.

**Clashes:** The second meaning would break the rule that `o` is this sentence. After an earlier sentence, `dwuzem` already gives *what they did*, so the two vowels would start to overlap. `dwuzor` with *doubt* is *doubts themself*, the claim about the person that a share is meant to avoid. That makes the gap a real one, but this spelling does not fill it.

**Rating:** weak. The strict meaning is nearly empty, and the one people would want is not what the parts say. The page's reason holds for this kind.

## A share in its own slot

**Forms:** `zwuzom`, `dwudom`, `bwubom` (entry `reserved.pointerShareSelf`, where the role letter and the part letter match)

**Today:** The parser rejects them for the `o`. The same words on `-r` are rejected on their own account: *a pointer never points at its own role* (`zwuzor`, `dwudor`, `bwubor`).

**Parts:** The first letter says what the word is in this sentence, and the middle letter says whose part it is in the same sentence. Here both are the same.

**Meanings considered:**
1. *the doing itself does it*: `zwuzom` as the doer would be the part of a doer who is that very part. Nobody is left to have the part.
2. *this doing* as a plain subject, as in *what I'm doing matters*: `zwuzom gagugom`. That sentence has no act in it, so there is no doing to point at.

**Best:** *no good meaning*.

**Clashes:** It would break the rule against a pointer to its own role, which holds for `-m` as much as for `-r`.

**Rating:** none, because the word would have to define itself.

## A share of a quality of this event

**Forms:** `dwuvom`, `dwuhom`, `dwugom`, `dwuthom`, `dwuwom`, `dwuxom` (untaught; blocked by the row `reserved.pointerShareSelf`)

**Today:** The parser rejects them. It reads the same words with `e` (`dwuvem`, `dwuhem`, `dwugem`, `dwuthem`, `dwuwem`, `dwuxem`), but no page says what those mean.

**Parts:** The middle letter names a quality of the event: `v` the event itself, `h` the way, `g` the state it leaves, `th` the reason, `w` how much, `x` what follows. `-m` is a participant's part in the event. A way or an amount takes no part.

**Meanings considered:**
1. *what the way this is done brings about*, on the pattern of `dwuyem` (*what the saying did*): this works for a turn, because a turn is itself an act. A way, a state or an amount is not one.
2. *part of this event*: from the word *part*. But a share is someone's part, not a piece cut from the whole.

**Best:** *no good meaning*.

**Clashes:** None found among the neighbours `dwuvor`, `dwuhor`, `dwugor`, `dwuthor` and `dwuwor`, which the parser reads as qualities of this event. `dwuxom` has one more problem: what follows an event is never part of that event, and the parser already rejects `dwuxor` in such a sentence.

**Rating:** none, because `-m` has no meaning on these letters even in the live forms with `e`.

## Several shares of a quality

**Forms:** `dwuvemx`, `dwuhemx`, `dwugemx`, `dwuthemx`, `dwuwemx`, `dwuxemx` (untaught; blocked by the row `reserved.pointerSharePlural`)

**Today:** The parser rejects them. It reads the forms without `-x`, and also `dwuverx` and `dwuherx`, but no page gives any of these a meaning.

**Parts:** The same as in the last section, plus `-x` for a set.

**Meanings considered:**
1. *some of the ways*, *some of the reasons*: useful, but that is a set of the qualities, so it belongs on `dwuherx` or `dwutherx`, not on a share.
2. *what those events did*, for `dwuvemx`: it leans on `dwuyemx`. But what an event brought about already has its own letter, `x` (`dwuxer`).

**Best:** *no good meaning*.

**Clashes:** The first idea would take a meaning that fits the `-r` forms better.

**Rating:** none, because a set of shares needs a share to start from, and these words have none.
