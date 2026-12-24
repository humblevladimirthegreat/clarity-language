# Unassigned forms: Tag pronouns, part 1 of 2

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `hwar` | *then, on A* (A is a tagged night, day or occasion) | strong |
| `vahuyal vwal` | *hugs, call that act A* | strong |
| `zodozelx zwalx` | *some dogs, call them A* | strong |
| `gwar` | *of A's kind* | possible |
| `glwar` | *of A's kind*, said before the noun | possible |
| `vwar` | *does the same to A, with A* | possible |
| `vwam` | *does what A did* | possible |
| `dwamx` | *the things A did* | possible |
| `zwarl` | *A and no one else* | possible |
| `zwarm` | *A, for one* | possible |
| `zodozel zogozel zam zwalx` | *a dog and a cat, call that group A* | possible |
| `gwal`, `hwal` | *call that quality A*, *call that time or manner A* | possible |
| `thwar` | *as A sees it* | weak |
| `zodozel zwalx`, `zazozon zwalx` | *Azozon, and call Azozon and associates A* | weak |
| `wwar` | no good meaning | none |
| `zwarn` | no good meaning | none |

**What the group shows.**

- **The reason for entry 1 does not hold for every letter.** It says a tag points at a participant, so only `/z/`, `/d/` and `/b/` can hold one. But a tag can already name a night (`zanurul zwal`), a song (`dezurol dwal`), or a whole claim (`darl dwal`). The tag page also calls `zwar` "the ordinary whole-stem resume". An ordinary resume does move to other letters, and `resume-sense.md` lists what it means there (*Resuming in a different role*). So `vwar`, `gwar` and `hwar` get their meanings from a table that already exists.
- **"No job yet" (entry 2) can be answered.** `-rl` and `-rm` are the closed and open ends of a pair on stand-ins, and `zal` and `zam` are the same pair after one noun.
- **Entry 3 bundles two different things.** One is a plural share. The other is a plural tag after a phrase that is already plural, which is harmless.

No design decision covers these forms. D-24 closes only `/y/` and `/x/`. The rejected proposal `tail-pointers.md` is about another kind of word. In the parser examples, the proposed form itself is always rejected. I checked the rest of each sentence with a live word in its place.

## A tag as the time

**Forms:** `hwar` (entry `reserved.tagSlot.other`)

**Today:** The parser rejects it with `tagSlot`. The reason given is that `/h/` holds no participant.

**Parts:** `h` is how or when. `w` + `a` is tag A. `-r` points back to what was said. A noun resumed on `/h/` is the occasion it names, *then* or *on that day*: `zanurul gugowul. zazozon vowurol hanurur.` "A night is quiet. Azozon walks that night."

**Meanings considered:**
1. *then, on A*: the listed meaning of a noun resumed on `/h/`, with a tag in place of the stem. It works only when A is a time or an occasion.
2. *the way A does it*, when A is a person. Nothing gives this. `role-parts.md` says a person cannot be an adverb, and `hewem blwar` already says *like A*.
3. *by doing A*, when A is an act. This also follows from the resume table (a verb resumed on `/h/` is *by doing so*), but only if acts can be tagged (see `vwal` below).

**Best:** *then, on A*. Example: `zanurul zwal gugowul. zanurul zwol guzemel. zazozon vudurol hwar.` "One night (A) is quiet. Another night (O) is sleepy. Azozon dances on night A." Today you say `herom blwar` (*during A*). The plain resume `hanurur` can't do it, because it picks the latest night, which is O.

**Clashes:** `har` is *sometimes*, one sound away. `zar` and `zwar` are already such a pair. Words like `hwuzer` and `hwozeduyol` have a consonant after the vowel, so they stay apart. After a tagged person or dog, `hwar` should stay without a reading. A tagged place takes a hook (`al blwar`), as a resumed place does.

**Rating:** strong when A is a time, because the taught table gives it with no extra step and it helps where the plain resume fails.

## Tagging an act

**Forms:** `vwal` right after a verb (*untaught*: the row `reserved.tagSlot.other` rejects it, but the entry lists only `-r` spellings)

**Today:** The parser rejects it with `tagSlot`. The entry does not mention it.

**Parts:** A tag on `-l` right after a phrase in the same role names that phrase: `zodozel zwal` is *a dog, call it A*. `v` is the act.

**Meanings considered:**
1. *call that act A*: the taught rule, used on a verb. Afterwards `dwar` is *that act*, as `dahuyar` is *that hug*, and `vwar` is *does that too*, as `vahuyar` is.
2. *does something, call it A*, when no verb comes before it: the same step as a bare `zwal`, *someone, call them A*. This is not a rival, because the place in the sentence decides.

**Best:** *call that act A*. Example: `zazozon dalazun vahuyal vwal. zodozel vowurol. zahelan dwar vayebel.` "Azozon hugs Alazun (call that A). A dog walks. Ahelan sees A." Today you repeat the stem (`zahelan dahuyar vayebel`). There is no short way once a second hug has been mentioned, since the resume then picks the newer one. A label on an act also helps you judge what was done apart from who did it.

**Clashes:** Two verbs in one clause must close with a join word, so `vahuyal vwal` can't be read as two acts. The four labels are shared: `zazozon zwal dalazun vahuyal vwal` would give A away twice in one sentence, so the act needs `vwol`.

**Rating:** strong, because the rule *a tag right after a phrase in the same role names it* gives this meaning unchanged.

## A plural tag after a plural phrase

**Forms:** `zodozelx zwalx` (entry `tagPlural`)

**Today:** The parser rejects it with `tagPlural`. The reason given is that the phrase already says how many.

**Parts:** `zodozelx` is *some dogs*. `zwalx` alone is *some new ones, call them A*. `zodozelx zwal` is *some dogs, call them A*.

**Meanings considered:**
1. *some dogs, call them A*: the same as `zodozelx zwal`. The two plurals simply match.
2. *some dogs and their associates*: `-x` means associates on `zwarx`. But on a first mention in `-l`, `-x` means *some of the kind*, so the parts don't point here.

**Best:** *some dogs, call them A*. Example: `zodozelx zwalx vowurol. zwar vezuvel.` "Some dogs (A) walk. They sleep." Today you say `zodozelx zwal vowurol. zwar vezuvel.`

**Clashes:** None found. The recall is `zwar` either way, as it is after a bare `zwalx`. `zwarx` stays *A and associates*. Two nouns can't stand side by side without a join, so nobody hears *some dogs and some others*. One cost: a learner could decide that the `-x` is required, or that `zodozelx zwal` tags only one dog. The page should say both forms are right. `zeyelx zwanx` could be allowed in the same way (*some people, call them A*). Today it is rejected as two nouns with no join.

**Rating:** strong, because everyone would read it this way, and the reason for closing it is only that the `-x` is not needed.

## A tag as a kind

**Forms:** `gwar` (entry `reserved.tagSlot.other`)

**Today:** The parser rejects it with `tagSlot`.

**Parts:** `g` describes a noun. A noun resumed on `/ɡ/` is *of that kind*: `dar godozer` is *one of the dog kind*. The rest is tag A pointing back.

**Meanings considered:**
1. *of A's kind*: the listed meaning of a noun resumed on `/ɡ/`.
2. *A's*, belonging to A: the first guess of many English speakers. `resume-sense.md` rules it out for the resume (*of that kind*, "not possession").

**Best:** *of A's kind*. Example: `zazozon dezurol dwal vozuyel. zalazun dar gwar vozuyel.` "Azozon sings a song (A). Alazun sings another of that kind." Today you say `dar gezuror`. For *like A*, you say `gewem blwar`.

**Clashes:** `gar` is *is something, somehow*, one sound away, as `zar` is from `zwar`. Tags mostly name people, and there the possessive guess is strongest: `dezurol gwar` invites *A's song*. The live `dezurol om blwar` is the song A has or uses.

**Rating:** possible: it follows from a taught rule, but *A's* is a close rival, more so than on the full resume because tags are so often people.

## A tag as a kind, before the noun

**Forms:** `glwar` (entry `reserved.tagSlot.other`)

**Today:** The parser rejects it with `tagSlot`.

**Parts:** `gl-` is the same describing word placed before its noun. `glezuror dezurol` parses today as *a song of the song kind*. The `l` is a beat of its own, as in the live `blwar`.

**Meanings considered:**
1. *of A's kind*, before the noun: `gwar` moved to the front, as every `gl-` word is.
2. *A's*: the same rival as for `gwar`. It is a little stronger here, because English also puts *A's* before the noun.

**Best:** *of A's kind*. Example: `zazozon dezurol dwal vozuyel. zahelan glwar dezurol vozuyel.` "Azozon sings a song (A). Ahelan sings an A-type song." Today you say `glezuror dezurol`.

**Clashes:** `blwar` (tag A completing a relation word) differs only in its first letter, and it needs a relation word before it. A noun must follow `glwar`, so `glwar dar` stays out, as `glodozer dar` does.

**Rating:** possible, for the same reason as `gwar`. The two should be decided together.

## Doing the same to A

**Forms:** `vwar` (entry `reserved.tagSlot.other`)

**Today:** The parser rejects it with `tagSlot`.

**Parts:** `v` is the act. A noun resumed on `/v/` is *do the same to it, or with it*: `zazozon vehohel. zalazun vazozor.` "Azozon sits. Alazun does the same with Azozon."

**Meanings considered:**
1. *does the same to A, or with A*: the listed meaning of a noun resumed on `/v/`.
2. *does what A does*: a natural guess for someone who has not learned that row. `vuduror` (*does that too*) already says this, and `vwam` below fits it better.
3. *does A again*, when A is an act. This is no rival: it is how a verb resumes, and it needs `vwal`.

**Best:** *does the same to A, or with A*. Example: `zazozon dodozel dwal vahuyal. zogozel vuguyol. zahelan vwar.` This shows a weakness: the latest act is the cooking, so the listener may hear *Ahelan cooks the dog*. It is safe only right after the act: `zazozon dodozel dwal vahuyal. zahelan vwar.` "Azozon hugs a dog (A). Ahelan does the same with A." Today you say `vahuyar dwar`, which names the act and so has no such gap.

**Clashes:** `var` is *does something*, one sound away. `varn` (*states*) is not close. No sentence gets two parses, since nothing else has this shape.

**Rating:** possible: the taught table gives it, but *does what A does* is a close guess, and which act is *the same* gets unclear after one more sentence.

## Doing what A did

**Forms:** `vwam` (*untaught*: the row `reserved.tagSlot.other` rejects it, but the entry lists only `-r` spellings)

**Today:** The parser rejects it with `tagSlot`.

**Parts:** `-m` on a tag is A's share: `dwam` is *what A did*, in the latest sentence where A had a part. `v` is the act.

**Meanings considered:**
1. *does what A did*: the share, now as the act. If A was the one hugged, it is *gets what A got*, since a share covers any role.
2. *does the same to A*: that is `vwar`.

**Best:** *does what A did*. Example: `zazozon zwal dalazun vahuyal. zodozel vowurol. zahelan vwam.` "Azozon (A) hugs Alazun. A dog walks. Ahelan does what A did." Today you say `vahuyar`, which needs the stem of the act. `vwam` finds the act by the person.

**Clashes:** `vwar` and `vwam` would differ in one letter, and both contain *same* and *A*. That is easy to mix up. Neither has a live meaning today. `gwam` and `hwam` would belong to the same set, but I see no clear reading for them.

**Rating:** possible: the step from *what A did* to *does what A did* is short, but it is weaker beside `vwar`.

## Several shares

**Forms:** `dwamx` (entry `tagPlural`)

**Today:** The parser rejects it with `tagPlural`. The reason given is that a share is a part, not a set.

**Parts:** `dwam` is *what A did*, one part in one event. `-x` after an ending makes a set built on the word. `dobevamx` is *some problems*, so `-mx` is already the plural of something you can't point at.

**Meanings considered:**
1. *the things A did*: several parts, from several earlier sentences. A share is a part, but a person can have many of them, so the reason given does not rule out a set of shares.
2. *what A and associates did*: from the pair `zwar`, `zwarx`. If `zwarx` is A's group, then `zwamx` could be the group's share. This guess is close.

**Best:** *the things A did*. Example: `zazozon zwal vuguyol. zahelan vezuvel. zazozor vudurol. zalazun dwamx vayebel.` "Azozon (A) cooks. Ahelan sleeps. Azozon dances. Alazun sees the things A did." Today `dwam` gives only the dancing, and for both you list them: `duguyor duduror dal`. The first meaning wins because the word already says *deed* before the `-x` arrives. The second also has a live way: tag the group (`zazozonx zwal`), and `dwam` is then what the group did.

**Clashes:** No live word has this spelling. `zwarx` keeps its meaning. The pair `zwaemx` and the pointer `dwuzemx` are closed for the same reason, so the three should be decided together. It should mean *several things A did*, never *everything A did*, so that it doesn't claim too much.

**Rating:** possible, with the group's share as a real rival. It serves gratitude (*thank you for all these things*) and fair criticism (a pattern in what someone did, not a claim about who they are).

## A and no one else

**Forms:** `zwarl` (entry `reserved.tagEnding`)

**Today:** The parser rejects it with `tagEnding`. The only reason given is "no job yet".

**Parts:** `zwar` is *A again*. A last `-l` closes: `darl` holds the whole content, `herol` is *during B and at no other time*, and `zal` after one noun is *just*: `zwar zal` is *just A*.

**Meanings considered:**
1. *A and no one else*: closed, as in `zwar zal`.
2. *that …, call it A*: from `darl`, as in `zazozon vezuyol dwarl zalazun vudurol.` There is a live way, `darl dwal`. What speaks against it is the vowel. In `darl`, `derl` and `dorl` it says statement, question or instruction, and in a tag it is only the label, so `dworl` would leave the kind of content unsaid.
3. *A in the concrete sense*: from `zodozerl`. A tag is fixed on one thing, so there is no sense to choose, and a name takes no such ending either.

**Best:** *A and no one else*. Example: `zazozon zwal zalazun zwol zam vudurol. zwarl vozuyel.` "Azozon (A) and Alazun (O) dance. Only A sings." Today you say `zwar zal vozuyel`.

**Clashes:** `zwal` gives out the tag, and `zwarl` would recall it; one `r` tells them apart. `zarl` is *that …* as the subject. When a sentence follows directly, as in `zwarl zalazun vudurol`, the ear expects meaning 2.

**Rating:** possible: closed `-l` is well known by the time tags are taught, but `darl` is the most common word with this ending and pulls toward another guess.

## A, for one

**Forms:** `zwarm` (entry `reserved.tagEnding`)

**Today:** The parser rejects it with `tagEnding`, with the same reason.

**Parts:** A last `-m` leaves room: `darm` is *not the only thing* or *only the gist*, and `zwar zam` is *A, for one*.

**Meanings considered:**
1. *A, for one*: A, and maybe others.
2. *A or someone like A*: the *roughly* side of open `-m`. The trait table gives both *approximate* and *maybe more than you say*. A tag points at one fixed person, so *roughly A* makes little sense.
3. *A in the abstract sense*: from `zodozerm`. It fails as it does for `zwarl`.

**Best:** *A, for one*. Example: `zazozon zwal zalazun zwol zam vudurol. zwarm vozuyel.` "Azozon (A) and Alazun (O) dance. A sings, for one." Today you say `zwar zam vozuyel`. It serves honest claims: you say who you know of, and that you don't claim the rest.

**Clashes:** `zwam` is *what A did*, one letter away and also in `-m`. A learner could take `zwarm` for a kind of share.

**Rating:** possible: it pairs neatly with `zwarl`, but it has more rival guesses than `zwarl` and a close neighbour in `zwam`. The two should be taken or left together.

## A plural tag after a list

**Forms:** `zodozel zogozel zam zwalx` (entry `tagPlural`)

**Today:** The parser rejects it with `tagPlural`.

**Parts:** After a list's join word, a tag names the whole group: `zodozel zogozel zam zwal` is *a dog and a cat, call them A*. `-x` is a set.

**Meanings considered:**
1. *a dog and a cat, call that group A*: the same as with `zwal`. The pointer `zwuzerx` after a list already means *the whole list as one group*.
2. *a dog, a cat and their associates, call them A*: from `zwaorx`, *A, O, and associates*, on the same page.

**Best:** *a dog and a cat, call that group A*. Example: `zodozel zogozel zam zwalx vowurol. zwar vezuvel.` "A dog and a cat (A) walk. They sleep." Today you say it with `zwal`.

**Clashes:** The two meanings pick out different groups, and later sentences about A would differ. `zwarx` after the live form is still *A and associates*.

**Rating:** possible: most people would take the plural tag as matching the list, but `zwaorx` supports the other reading.

## Tagging a quality, a time or a manner

**Forms:** `gwal`, `hwal` (*untaught*: the row `reserved.tagSlot.other` rejects them, but the entry lists only `-r` spellings)

**Today:** The parser rejects both with `tagSlot`.

**Parts:** The same rule as for `vwal`: a tag in `-l` names the phrase right before it in the same role.

**Meanings considered:**
1. *call that quality A*, *call that time or manner A*.
2. *of some kind A*, *in some way A*, as one more describing word. Describing words can stand side by side without a join, so nothing in the sentence rules this out.

**Best:** *call that … A*. Examples: `zazozon gonumul gwal. zodozel vowurol. zalazun gwar.` "Azozon is angry (call that A). A dog walks. Alazun is A too." And `zazozon vudurol hanurul hwal. zalazun vozuyel hwar.` "Azozon dances one night (A). Alazun sings on A." Today you say `gonumur` and `hanurur`.

**Clashes:** Meaning 2, as said. In the first example `gwar` means *is that too*, not *of A's kind*. The ordinary resume splits in the same way between a quality and a thing, but with a tag the listener has to remember which one A was.

**Rating:** possible: the rule is the taught one, but unlike `vwal` it has a second reading that the sentence doesn't exclude.

## A tag as a stance

**Forms:** `thwar` (entry `reserved.tagSlot.other`)

**Today:** The parser rejects it with `tagSlot`.

**Parts:** `th` is how the speaker stands to the claim. A resumed `/th/` word is *if so, in that case* (`thoher`). A person inside a `/th/` word is the one whose view it is: `theyomazozor` is *as Azozon sees it, from clues*.

**Meanings considered:**
1. *as A sees it*: `/th/` is a stance and A is a person, so it is A's stance. Against it: a `/th/` word gives the speaker's own stance unless a holder is marked, and `thwar` has no such mark. It also doesn't say how A knows.
2. *in case A*, *if A holds*: from `thoher`, when A is a tagged claim. But there the *if* comes from that word's own root, not from `th` and `-r`.

**Best:** *as A sees it*. Example: `zazozon zwal vudurol. thwar zahelan vezuvel.` "Azozon (A) dances. As A sees it, Ahelan sleeps." Today, for something A told you, you say `thebam blwar`. For A's own view you spell out the name (`theyomazozor`). It would help keep your view apart from someone else's.

**Clashes:** D-56 closes a tag in the holder's place (`theyomwar`), but because of its sound, not its meaning. The design notes also avoid the cluster `thw` in the middle of a word, and here it would open one. `thar` is a stance left unsaid, one sound away.

**Rating:** weak: a listener would not know whether the speaker shares the view, and two guesses compete.

## A plural tag after one person or thing

**Forms:** `zodozel zwalx`, `zazozon zwalx` (*untaught*: the `tagPlural` rule rejects them, but the entry lists only plural phrases and lists)

**Today:** The parser rejects both with `tagPlural`.

**Parts:** `zazozon` is one person. `-x` on a name or a recall adds associates.

**Meanings considered:**
1. *Azozon, and call Azozon and associates A*: the tag covers more than the phrase.
2. *Azozon and associates*, with the tag making the whole phrase plural.

**Best:** *Azozon, and call Azozon and associates A*. Example: `zazozon zwalx vudurol. zwar vuguyol.` "Azozon dances; call Azozon's group A. They cook." Today you say `zazozonx zwal`, but then the whole group dances.

**Clashes:** It breaks the rule that a tag names the phrase before it. After `zodozel` a listener may also hear a slip for `zodozelx`.

**Rating:** weak: it can be worked out, but the listener has to guess that phrase and tag name different groups.

## A tag as a degree

**Forms:** `wwar` (entry `reserved.tagSlot.other`)

**Today:** The parser rejects it with `tagSlot`.

**Parts:** `w` sets how much for the next describing word. The rest is tag A pointing back.

**Meanings considered:**
1. *as much as A*: `wwar gerulol` would be *as red as A*. The table of resumes in another role has no line for a noun on `/w/`, although the parser accepts `wazozor gerulol`. The live way is `wewem blwar gerulol`.
2. *to that degree*, when A is a tagged degree word. Nobody needs to label a *very*.

**Best:** no good meaning.

**Clashes:** Two `w` sounds in a row are heard as one, and `war` is *sometimes*: `war gerulol` is *sometimes red*. The design notes avoid a doubled `ww` at the start of a word for this reason: they keep numbers off `w` partly because of it.

**Rating:** none: the one possible meaning is loose, and in speech the word can't be told from `war`.

## A tag with the speech-act ending

**Forms:** `zwarn` (*untaught*: the row `tagEnding` rejects it, but no entry of the open list names it)

**Today:** The parser rejects it with `tagEnding`.

**Parts:** `-rn` makes a word for a speech act whose content follows: `varn` *states that …*, `darn` *the statement that …*. On a tag, `-n` is a pseudonym and `-r` a recall.

**Meanings considered:**
1. *the statement that …, call it A*: the vowel would have to be both the label and the kind of speech act, as with `dwarl` above.
2. *the pseudonym A again*: `zwan` and `zwar` both say that already, and `-rn` never means recall plus name on any other word.

**Best:** no good meaning.

**Clashes:** `zarn` (*the statement that …*, as the subject) is one sound away.

**Rating:** none: the ending belongs to words whose vowel names a speech act, and a tag's vowel names nothing but its label.
