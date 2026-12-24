# Unassigned forms: Tag pronouns, part 2 of 2

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `zwaol` alone | *two new ones, call them A and O*; *suppose A and O* | strong |
| `zogozelx gradol zwaol` | *two cats, call them A and O* | strong |
| `zeyelx gradol zwaon` | *two people, call them A and O; I keep their names back* | strong |
| `zuwen zwal`, `zawan zwal`, `zayan zwal` | *I, call me A*; *you, call you A*; *you and I, call us A* | strong |
| `zalen zwal` | *the topic, call it A* | strong |
| `zwaor zwel`, `zwarx zwel` | *A and O, call the two of them E*; *A and associates, call them E* | strong |
| `dwam dwol` | *what A did, call it O* | strong |
| `zodozel zogozel zam zwaol` (also `zwael`, `zwoel`) | *a dog and a cat, call them A and O*, in that order | possible |
| `zwaomx` (`zwaemx`) | *the things A and O did* | possible |
| `zwar zwel` | *A, call them E* | possible |
| `zeyen zwal` | *one, call them A* (anyone at all, kept track of) | possible |
| `zuwen zwan`, `zawan zwan` | *I, call me A; I am not giving my name* | possible |
| `zual gogozel zwaol` | *every two cats, A and O* | possible |
| `zodozel zogozel zam zwuol` (also `zwual`, `zwuel`) | *a dog and a cat, call them U and O*, in that order | weak |
| `zwar zwan`, `zwar zwon` | *A, who is a real person* | weak |
| `zwaolx` | *two new groups, A and O* | weak |
| `zodozel zwaol` | no good meaning | none |
| `zwal zwol`, `zodozel zwal zwol` | no good meaning | none |
| `zeyen zwan` | no good meaning | none |

**What the group shows.** Each of the three reasons is true of part of its entry only.

- *"A share is a part, not a set"* (entry 1) shows that one part is not a set. It does not show that there can't be several parts.
- *"A second label would only rename it"* (entry 2) is not true of most of the spellings it covers. `uwen` means someone else as soon as another person speaks, and `zalen` means someone else as soon as the topic changes. A tag stays where you put it. `zwaor` and `dwam` have no label of their own at all.
- *"In order or as one"* (entry 3) is a doubt about a pair after a list. The rule also stops a pair with no list before it, and a pair after *two cats*, where that doubt cannot come up.

**A rule that would cover the strong ones.** *A tag on `-l` names whatever stands before it, and a pair names two.* The page already says the first half for nouns, names, resumes and role pointers.

## Two new people at once

**Forms:** `zwaol`, and so `zwael`, `zwoel`, `zwual`, `zwuol`, `zwuel`, and the same on `/d/` and `/b/` (entry 3, row `tagPairAssign`)

**Today:** The parser rejects every pair on `-l` with `tagPairAssign`, whatever stands before it. The reason given speaks only of a two-item list. The page says "on every ending, both tags must already be assigned", with no reason for the case where nothing comes before the pair.

**Parts:** `zwal` alone is *someone new, call them A*, or *suppose A*. Two tag vowels in one word are two tagged people together: `zwaor` is *A and O*. `-l` brings in, and `-r` recalls.

**Meanings considered:**

1. *Two new ones, call them A and O*; *suppose A and O*: `zwal` is to `zwar` as `zwaol` is to `zwaor`. Nothing speaks against it.
2. *One new one with two labels*: every other pair means two people, so nobody would guess this.

**Best:** *two new ones, call them A and O*. Example: `zwaol vezuyol. zwor dugedel vozedal.` "Suppose A and O talk. O eats a cookie." Today there is no way to do this in one list: `zwal zwol zam vezuyol.` is rejected, because a tag after `zwal` would name `zwal`. You need two sentences, `zwal vezuyol. zwol vezuyol.`, or two roles, `zwal bwol vezuyol.` Both of those parse.

**Clashes:** None in meaning. The word is one `w` away from the join words: `zaol` closes a list *in order*, `zoel` *of equal rank*, `zael` *and/or*, and `zual` alone is *everything*. So `zwual` (*suppose U and A*) is close in sound to `zual`. The recalls have the same closeness today (`zwar` and `zar`, `zwor` and `zor`).

**Rating:** strong, because the whole pattern is already taught and only this cell is empty. It also fills a real gap: *suppose A and O* is how English starts a thought experiment.

## Two of a kind, each with a label

**Forms:** `zogozelx gradol zwaol`, and with no number `zodozelx zwaol` (entry 3, row `tagPairAssign`; these spellings are untaught)

**Today:** Rejected with `tagPairAssign`. No page looks at this case.

**Parts:** `zogozelx gradol` is *two cats*. A tag on `-l` after a phrase names it: `zogozelx gradol zwal` is *two cats, call them A*, where A is the two of them. A pair is two tagged ones.

**Meanings considered:**

1. *Two cats, call them A and O*: one label for each cat. The cats are alike, so it makes no difference which one gets which label. The question of order, which held back the pair after a list, does not come up.
2. *Two cats, the pair of them called A-and-O*: one label for the group. `zwal` already does that, and no pair is ever the label of one group.

**Best:** *two cats, call them A and O*. Example: `zogozelx gradol zwaol vehohel. zwar vezuvel. zwor vozedal.` "Two cats, A and O, sit. A sleeps. O eats." Today you name the kind twice: `zogozel zwal zogozel zwol zam vehohel.` With no number, `zodozelx zwaol` would be *some dogs, call them A and O*, and the pair itself says that there are two.

**Clashes:** `zogozelx gradol zwal` keeps its meaning, the group as one. With a number other than two, the pair does not fit and should stay an error. None found otherwise.

**Rating:** strong, because English says it in the same words, and the page names *two of the same kind* as a main use of tags.

## Two real people, names kept back

**Forms:** `zeyelx gradol zwaon`, `zeyel zeyel zam zwaon` (untaught)

**Today:** Rejected as a list with no join word (`joinlessRun`), because a pair on `-n` only recalls. The page gives the rule and no reason.

**Parts:** `zeyel zwan` is *a person, call her A*, one real person whose name you keep back. `zwaon` recalls two such people. `zeyelx gradol` is *two people*, and `zeyelx gradol zwan` already parses.

**Meanings considered:**

1. *Two people, call them A and O; I keep their names back*: `-n` assigns after a person phrase with one tag, so it would with two.
2. *Two people, the A and O I told you about*: `zwaon` alone does that, with no phrase before it.

**Best:** *two people, call them A and O; I keep their names back*. Example: `zeyelx gradol zwaon vezuyol. zwon vowurol.` "Two people, A and O, talk. O walks." Today: `zeyel zwan zeyel zwon zam vezuyol.`

**Clashes:** Bare `zwaon` goes on recalling. The phrase before it tells the two uses apart, as it does for `zwan`. After `zeyel zeyel zam` the two people are alike, so order does not matter there either.

**Rating:** strong, because it is the one-tag rule used twice. It serves honest claims and consent: you can tell a story about two real people and say openly that you are holding back their names.

## Me, you and us with a label

**Forms:** `zuwen zwal`, and so `zawan zwal`, `zayan zwal`, `zuwenx zwal`, `zawanx zwal` (entry 2, row `tagPronoun`)

**Today:** Rejected with `tagPronoun`. The reason is that the word has one short form already, so a label would only rename it.

**Parts:** `zodozel zwal` is *a dog, call it A*. `zuwen` is *I*, `zawan` *you*, `zayan` *you and I*, and `zuwenx` *I and my people*.

**Meanings considered:**

1. *I, call me A*: the phrase, then its label, as everywhere else. The reason against it does not hold. `uwen` changes with each turn, and the pronouns page says so itself. After Azozon says `zuwen zwal`, Alazun can say `zwar` and mean Azozon.
2. *I and a new person A*: a list needs its join word, and the new one goes first (`zwal zuwen zam`, which parses). So this guess does not hold.

**Best:** *I, call me A*. Example: `zuwen zwal vowurol. zalazun zwol veruvol. zwar vehohel.` "I (A) walk. Alazun (O) runs. A sits." Today you go around the rule with a role pointer, and the parser accepts it: `zuwen vowurol. zwuzer zwal vehohel.` Or you use your name: `zazozon zwal`. `zuwenx zwal` is the most useful of the set, because *I and my people* has no name to use.

**Clashes:** None found. I checked `zwal zuwen zam` (*A and I*) and the role pointer `zwuzer zwal` after `zuwen`, which already puts a tag on the speaker. So the language allows the meaning, and only the direct spelling is closed.

**Rating:** strong, because the parts give one reading, and the roundabout way to say it is already live.

## The topic with a label

**Forms:** `zalen zwal`, `dalen dwal`, `balen bwal` (entry 2, row `tagPronoun`)

**Today:** Rejected with `tagPronoun`, for the same reason. The page adds that `zalen` works like the recall of a tag that the `/x/` word assigns.

**Parts:** `zalen` is *the topic*. `zwal` after a phrase is *call it A*.

**Meanings considered:**

1. *The topic, call it A*: you fix a label on it before you change the topic. `zalen` moves with each new `/x/` word, and `zwar` does not.
2. *The topic is from now on A*, as a change of topic: only an `/x/` word sets the topic (D-20), so this is ruled out.

**Best:** *the topic, call it A*. Example: `xazozon zalen zwal vowurol. xahelan zwar dalen vayebel.` "About Azozon: they (A) walk. About Ahelan: A sees them." Today you repeat the noun with `-r`: `xazozon zazozor zwal vowurol. xahelan zwar dalen vayebel.` That parses and says the same.

**Clashes:** None found. The tag sits on the `/z/` word, so the topic is still set by the `/x/` word alone. The closed form `xwar` (D-24) is not touched. If the topic is a person, `zalen zwan` would mean the same with the name kept back.

**Rating:** strong, because the label does a job that `zalen` can't do, and a learner needs no new rule.

## A pair or a group with one label

**Forms:** `zwaor zwel`, `zwarx zwel`, and so `zwaorx zwel`, `zwaon zwel` (entry 2, row `tagPronoun`; untaught)

**Today:** Rejected with `tagPronoun`: a tag takes no tag.

**Parts:** `zwaor` is *A and O*. `zwarx` is *A and associates*. A tag after a list's join word names the group as one: `zodozel zogozel zam zwal`.

**Meanings considered:**

1. *A and O, call the two of them E*: a new label for something that had none. The old reason, that it only renames, is false here.
2. *A and O and a new person E*: a list needs its join word, so this does not hold.

**Best:** *A and O, call the two of them E*. Example: `zazozon zwal zalazun zwol zahelan zwel zam vowurol. zwaor zwul veruvol. zwuer vezuvel.` "Azozon (A), Alazun (O) and Ahelan (E) walk. A and O, call them U, run. U and E sleep." The last word covers three people, which no pair can do alone. Today you write the list out, and it parses: `zwar zwor zam zwul veruvol.`

**Clashes:** `zwaor` is documented as saying the same as `zwar zwor zam`, and that list takes a tag. So the pair and the list differ today only by this ban. `zwaor zwer zam` (*A and O, and E*) has `-r` and a join word, and stays different. None found otherwise.

**Rating:** strong, because the long spelling of the same thing is already good Ageben.

## What someone did, with a label

**Forms:** `dwam dwol`, `zwam zwol`, and so `dwaom dwel` (entry 2, row `tagPronoun`; untaught)

**Today:** Rejected with `tagPronoun`.

**Parts:** `dwam` is *what A did*, A's part in the latest event. `dwol` after a phrase is *call it O*. The same thing on a role pointer is live: `dwuzem dwol` is *what they did, call it O*.

**Meanings considered:**

1. *What A did, call it O*: you name the act and not the person.
2. *A's part, done by O*: nothing in a tag after a phrase means *by*.

**Best:** *what A did, call it O*. Example: `zazozon zwal dalazun vabuvul. zahelan dwam dwol vayebel. zuwen dwor vayebel.` "Azozon (A) punches Alazun. Ahelan sees what A did, call it O. I see O." Today: the same with `dwuzem dwol`, which parses, as long as A is the latest doer.

**Clashes:** `dwam` moves to a newer event as soon as A does something else, so the label keeps hold of the act you mean. After it, `dwor` is the act and `dwar` is still the person. None found.

**Rating:** strong, because `dwuzem dwol` already shows it. It also serves bias awareness: you can go on talking about an act for several sentences without turning it into a claim about the person.

## Labels given out in order after a list

**Forms:** `zodozel zogozel zam zwaol`, and so `zwael`, `zwoel` (entry 3, row `tagPairAssign`)

**Today:** Rejected with `tagPairAssign`. The reason: it could tag the items in order or the group as one, so neither is guessable.

**Parts:** A tag after an ordinary list's join word names the whole group. A pair is two tagged ones. The page tells you to assign `a` first, then `o`, then `e`, and these three pairs are spelled in that same order.

**Meanings considered:**

1. *A dog and a cat, call them A and O*, the dog A and the cat O: this is what the English sentence means, and the order of the vowels agrees with it.
2. *A dog and a cat, the group called A-and-O*: this is much weaker than the reason makes it look. One label does that job (`zwal`), and every live pair means two people, never one group.
3. *The two of them are A and O, and I don't say which is which*: this is the real rival. The page says a pair has one spelling "whichever tag you name first", so the order of its vowels says nothing elsewhere. And two lists side by side do not pair up by themselves in Ageben; the word for *respectively*, `wubam`, does that.

**Best:** *a dog and a cat, call them A and O*, in the order listed. Example: `zodozel zogozel zam zwaol vowurol. zwar vezuvel.` "A dog and a cat, A and O, walk. A (the dog) sleeps." Today: `zodozel zwal zogozel zwol zam vowurol.`

**Clashes:** `zodozel zogozel zam zwal` is the group as one, and it stays different by one vowel. `zodozel zogozel zaol` is a list *in order*, with no `zam` before it. After a choice (`zel`) the pair would label the two options in the same way. After three items it does not fit.

**Rating:** possible, because most people would guess the order right, but the language says *respectively* with a word everywhere else.

## The things two people did

**Forms:** `zwaemx`, and so `zwaomx` and the other pairs on `-mx` (entry 1, row `reserved.tagPairPlural`)

**Today:** Rejected with `tagPlural`. The reason: a share is a part, not a set. The entry's sentence tags A and O and then says `zwaemx`, A and E, so I use `zwaomx` here.

**Parts:** `zwaom` is *what A and O did*, their parts in the latest event they both took part in. `-x` after the ending makes a set out of what the word means: `dobevamx` is *some problems*, and `zwaorx` is *A, O, and associates*.

**Meanings considered:**

1. *The things A and O did*: several parts, from the several events they shared. The `-x` works on the word's own meaning. `zwaom` means a part, so the set is made of parts. The two rules for `-x` lead to the same place. As a kind, it is some such parts. As one known thing with what goes around it, it is that part and the ones that go with it.
2. *What A, O, and their associates did*: `zwaorx` stands right beside it in the table, and there `-x` adds people. A learner could carry that over. It would need the `-x` to reach past the `-m` to the people inside, and no other word does that.
3. *Their parts, one by one*: `zwaom` already says *their parts*, so nothing would be new.

**Best:** *the things A and O did*. Example: `zazozon zwal zalazun zwol zam vowurol. zwaor veruvol. zwaomx gawetham.` "Azozon (A) and Alazun (O) walk. A and O run. The things they did brought me closer to people." With `zwaom` it is only the running. Today you name each act: `zowurol zeruvol zam gawetham.`, which leaves out who did them.

**Clashes:** The guess *what A, O, and associates did* is close, because of `zwaorx`. No live word has the spelling. The same meaning should then go to one person's share (`zwamx`) and to the role pointer's (`zwuzemx`), which are closed by the same sentence. It would be odd to open the pair alone.

**Rating:** possible, because the first guess follows the parts better, but the second is one letter away. It serves gratitude: thanks are often for several things that people did together.

## A new label for someone who has one

**Forms:** `zwar zwel`, and with the same vowel `zwar zwal` (entry 2, row `tagPronoun`)

**Today:** Rejected with `tagPronoun`: a second label would only rename it.

**Parts:** `zwar` is *A*. The page calls it an ordinary resume of `zwal`, and a resume takes a tag: `dodozer dwol` is *the dog, call it O*.

**Meanings considered:**

1. *A, call them E as well*: a tag lasts until it is assigned again, and nothing has given A to anyone else. By the rules this is the right one.
2. *A, from now on E instead*: this is what a person would usually want, to free the label A for a newcomer. In practice the two agree, since A goes to the newcomer the next time you say `zwal`.
3. *A and a new person E*: a list needs `zam`, so this is an error a learner might make, and not a reading.

**Best:** *A, call them E*, with A still good until you give it away. Example: `zodozel zwal vowurol. zwar zwel veruvol. zogozel zwal vehohel. zwer zwar zam vezuvel.` "A dog (A) walks. A, call it E, runs. A cat (A) sits. E and A sleep." Today you go back to the noun, `zodozer zwel veruvol.`, and the rest parses as it stands. `zwar zwal` gives A the label it has, so it says nothing.

**Clashes:** Two short tag words side by side look like a list with its `zam` missing. `zwer zwar zam` is such a list. The endings tell them apart (`-l` names, `-r` recalls).

**Rating:** possible, because *as well* and *instead* are both close, even if they seldom lead to a different sentence.

## Anyone at all, with a label

**Forms:** `zeyen zwal`, and so `deyen dwol`, `beyen bwol` (entry 2, row `tagPronoun`)

**Today:** Rejected with `tagPronoun`.

**Parts:** `zeyen` is *one*, any person as a rule. `zwal` after a phrase is *call them A*. `zuam geyel zwal` is *people in general, each one A*, and it parses.

**Meanings considered:**

1. *One, call them A*: any person as a rule, and you keep track of that same person. It lets a general claim have two people in it. `zeyen deyen vayebel.` is *one sees one*, and the next sentence can't say which.
2. *Some person, call them A*: the pronoun claims nothing about a particular person, and `zeyel zwal` says this.

**Best:** *one, call them A*. Example: `zeyen zwal beyen bwol vageral. zwor bwar varal.` "One person (A) lends to another (O). O pays A." This is a claim about people in general. Today: `zwal bwol vageral. zwor bwar varal.`, which only supposes two people, or `zuam geyel zwal duam geyel dwol …`, whose labels run out at the end of the sentence.

**Clashes:** The open question is how long the label lasts. After *every* or *in general* (`zual`, `zuam`) a tag ends with its sentence, since it names each member in turn (D-72). After a placeholder it lasts. `eyen` is like both. The example needs it to last. A learner has no way to tell.

**Rating:** possible, because the meaning is easy to guess and the life of the label is not.

## Me, without my name

**Forms:** `zuwen zwan`, `zawan zwan` (entry 2, row `tagPronoun`; untaught)

**Today:** Rejected with `tagPronoun`.

**Parts:** `zeyel zwan` is *a person, call her A*, a real person whose name is kept back. `zuwen` is *I*.

**Meanings considered:**

1. *I, call me A; I am not giving my name*: the two parts together say just this. It fits a letter, a call to a help line, or a post online.
2. *I am the A you heard about*: after someone has told a story about a person A, a listener could hear `zuwen zwan` as owning up to it. The rule is against it, since a phrase before `zwan` always gives the label anew.

**Best:** *I, call me A; I am not giving my name*. Example: `zuwen zwan vowurol. zahelan dwan vayebel.` "I (A) walk. Ahelan sees A." Today there is no direct way. You can go through a pointer, `zuwen vowurol. zwuzer zwan vehohel.`, or speak of yourself as `zeyel zwan`, which hides that it is you.

**Clashes:** `zuwen zwal` says the same without the note about the name. `zawan zwan` would be *you, call you A; I won't say your name*, good when others are listening. `zayan zwan` does not fit, because a pseudonym is for one person.

**Rating:** possible, because the owning-up guess is close once an A is already in play. It serves authentic choice: a person can decide in the open what others may know of them.

## Every two, A and O

**Forms:** `zual gogozel zwaol`, `zuam gogozel zwaol`, `zul gogozel zwaol` (entry 3, row `tagPairAssign`; untaught)

**Today:** Rejected with `tagPairAssign`.

**Parts:** `zual gogozel zwal` is *every cat, each one A*. A pair is two tagged ones together.

**Meanings considered:**

1. *Every two cats, A and O*: the label runs through the cats one by one, so the pair runs through them two by two. Mathematics says *for all A and O* in this way.
2. *Every cat, each one both A and O*: one cat with two labels. No pair means that.

**Best:** *every two cats, A and O*. Example: `zual gogozel zwaol vezuyol thohem blarl zwor vuzuvem.` "Every two cats, A and O, talk if O is there." Today, with the two in different roles, it is `zual gogozel zwal dual gogozel dwol vayebel.` In one role there is no such way, since two *every* phrases do not make pairs.

**Clashes:** The kind word is a single *every cat*, and nothing in it says *two*. A learner has to work that out from the pair. The long form lets A and O be the same cat, and the pair would not, so the two do not say quite the same.

**Rating:** possible, because the rival is empty, but the step from *every cat* to *every two cats* is a real one.

## Pairs with U after a list

**Forms:** `zodozel zogozel zam zwuol`, and so `zwual`, `zwuel` (entry 3, row `tagPairAssign`)

**Today:** Rejected with `tagPairAssign`, like the others.

**Parts:** As for `zwaol` after a list. But `u` is always written first in a pair, and it is the last label you give out.

**Meanings considered:**

1. *A dog and a cat, call them U and O*: the dog is U, by the order of the letters in the word.
2. *A dog and a cat, call them O and U*: the dog is O, by the order in which labels are given out.

**Best:** *a dog and a cat, call them U and O*, in the order of the letters. Example: `zodozel zogozel zam zwuol vowurol. zwur vezuvel.` "A dog and a cat, U and O, walk. U (the dog) sleeps." Today: `zodozel zwul zogozel zwol zam vowurol.`

**Clashes:** `zwual` is one `w` away from `zual` (*everything*). There is no second spelling for the other order, so to make the cat U you would have to turn the list around.

**Rating:** weak, because the two orders disagree, and a wrong guess swaps two people. If the pair after a list is opened, I would open it for `zwaol`, `zwael` and `zwoel` and leave these three.

## A made-up person who is real after all

**Forms:** `zwar zwan`, `zwar zwon` (entry 2, row `tagPronoun`; untaught)

**Today:** Rejected with `tagPronoun`.

**Parts:** `zwal` is a placeholder, no one in particular. `zwan` is one real person whose name is kept back. `zwar` recalls either.

**Meanings considered:**

1. *A, who is a real person*: you began with *suppose A*, and now you say that A exists and that you know who it is.
2. *A, A*: the same person said twice, since `zwan` alone recalls A just as `zwar` does.

**Best:** *A, who is a real person*. Example: `zwal vezuyol. zwar zwan vowurol.` "Suppose A talks. A, who is a real person, walks." Today there is no short way. You start again with `zeyel zwan`, which brings in someone new.

**Clashes:** With another vowel, `zwar zwon` also gives a new label, so one word does two jobs. And what was said of *no one in particular* would suddenly be a claim about someone, which is a lot for one ending to do.

**Rating:** weak, because the meaning hangs only on the difference between `-l` and `-n`, and the plain guess is an idle repeat.

## Two new groups

**Forms:** `zwaolx` (entry 3, row `tagPairAssign`; untaught)

**Today:** Rejected with `tagPairAssign`.

**Parts:** `zwalx` is *some new ones, call them A*. `zwaorx` is *A, O, and associates*.

**Meanings considered:**

1. *Two new groups, A and O*: from `zwalx`, with a second label.
2. *Some new ones, among them A and O*: from `zwaorx`, where `-x` adds people around the two.

**Best:** *two new groups, A and O*. Example: `zwaolx vowurol. zwar veruvol.` "Two new groups, A and O, walk. Group A runs." Today: `zwalx vowurol. zwolx vowurol.`

**Clashes:** The two guesses come from two live words, each one letter away. In the first `zwar` is a group, and in the second a person.

**Rating:** weak, because neither guess wins clearly.

## Two labels for one thing

**Forms:** `zodozel zwaol`, and a pair after three or more items (entry 3, row `tagPairAssign`; untaught)

**Today:** Rejected with `tagPairAssign`.

**Parts:** `zodozel` is one dog. A pair is two tagged ones.

**Meanings considered:**

1. *A dog, call it A and O*: one dog with two labels. But then `zwaor` would be *A and O together*, two of them, and there is only one.
2. *A dog and one more, A and O*: nothing in the sentence brings in the second.

**Best:** no good meaning.

**Clashes:** Every live pair (`zwaor`, `zwaom`, `zwaon`) counts two, so each reading contradicts either the pair or the noun. After three items, one is left without a label.

**Rating:** none, because the number of labels and the number of things do not agree.

## Two new labels in a row

**Forms:** `zwal zwol`, `zodozel zwal zwol` (entry 2, row `tagPronoun`, *or another tag*; the parser says `joinlessRun`; untaught)

**Today:** Rejected as a list with no join word.

**Parts:** `zwal` is *someone new, call them A*. `zwol` after a phrase is *call it O*.

**Meanings considered:**

1. *Someone new, call them both A and O*: this follows the rule, but there is no reason to give one new person two labels at once.
2. *Suppose A and O*: this is what most people would mean by it. It is a list, and a list needs its join word.

**Best:** no good meaning. The second one belongs to `zwaol`.

**Clashes:** The reading that follows the rule and the reading people would guess are different, and they differ in how many people there are.

**Rating:** none, because the likely guess is wrong and the right one is of no use.

## Anyone at all, name kept back

**Forms:** `zeyen zwan` (entry 2, row `tagPronoun`; untaught)

**Today:** Rejected with `tagPronoun`.

**Parts:** `zeyen` is any person as a rule. `zwan` is one real person whose name you keep back.

**Meanings considered:**

1. *One, a real person I won't name*: the two halves contradict each other. *Anyone* has no name to keep back.

**Best:** no good meaning.

**Clashes:** The same mix is already turned down for *every*: `zual gogozel zwan` is not a sentence, because a pseudonym is one fixed person and can't run through a kind (D-71).

**Rating:** none, because one word says *no one in particular* and the other says *someone in particular*.
