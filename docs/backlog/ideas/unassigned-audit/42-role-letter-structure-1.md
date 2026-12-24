# Unassigned forms: Role-letter structure, part 1

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `blazozon.` (alone, as a reply) | *Azozon*, filling or correcting the `bl-` spot of the sentence before | strong |
| `… el blohahal blezahol bal blal` | *at just those two places* | strong |
| `gonumul wlelazem` (`wl-`) | *angry, very much so*: detail on the word before | possible |
| `thlevemem zodozel vowurol.` (`thl-`) | *something walks, and I doubt it is a dog*: a stance on the next phrase only | possible |
| `hlogugem dodozel`, `hlodurom vowurol` (`hl-`) | *possibly a dog*, *walks hastily*: an adverb on the next phrase only | possible |
| `zlodozel zazozon` (`zl-`) | *the dog Azozon*: two names for one subject | possible |
| `hewem blodozel bogozel bal` (relation word, plain `/b/`, join) | *like a dog, … to just the cat*: a recipient list after the pair | possible |
| `dlogozel` (`dl-`) | the same as `zl-`, for the object | weak |
| `el bl@<Sam> b@<Ann> bal` (hook, plain `/b/`, join) | *at Sam's, to just Ann* | weak |
| `blazozon zodozel vowurol.` (first in a full sentence) | the relation of the sentence before, now with Azozon | weak |
| `{ hogugem … gelazem } blazozon` | the relation is in doubt, its partner is not | weak |
| `balazun blodozel` (after a recipient) | no good meaning | none |
| `hazam blodahal bozedel bal` (*between* and one `bl-` word) | no good meaning | none |
| `vlowurol` (`vl-`) | no good meaning | none |

**What the group shows.** Three things.

- **A lone `bl-` reply fills a real gap.** `yel hewem blar zazozon vowurol.` asks *how does Azozon walk?* (*like what?*). The parser refuses both `hewem bladozal.` and `bladozal.` as the answer. It takes the plain `badozal.`, whose letter elsewhere means the receiver.
- **The reason given for `hl-`, `thl-` and `wl-` is only partly true.** "`/h/` and `/th/` already go anywhere" is why an `l` would add something: it would tie the word to one place. "`/w/` already sits before its host" leaves out the other side, which is what `gl-` gives to `/ɡ/`.
- **Two guesses often compete for `l`.** In `gl-` it ties a word to the word *after* it. In `bl-` it ties a word to the word *before* it. That is why no `l` form on a new letter gets *strong*.

**One cost of every new `l` form.** `clause.md#role-letters` says that `/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` "never take that `l`". That sentence would have to change. D-51 also turned down an `l` on the `/h/` host itself (`hlewom`, as a sign that a partner follows), because two host marks are easy to mix. My `hl-` has another job, but the spelling is the one that was refused.

## A `bl-` word alone, as a reply

**Forms:** `blazozon.` (entry `reserved.blNoHost`)

**Today:** Rejected (`blNoHost`), with or without a sentence before it. The reason given is that the word before it names no relation, and here there is no word before it.

**Parts:** `bl-` is the partner of a relation: `hewem blazozon` is *like Azozon*. A sentence with no verb is a short reply, which joins the sentence before by its letters: `yel dar zazozon vayebel. dodozel.` is *What does Azozon see? A dog.* "A reply that fills a blank keeps the blank's letter" (`fill-ask-jobs.md#short-replies`). The blank after a relation word or a hook is `blar`.

**Meanings considered:**
1. *Azozon*, put into the `bl-` spot of the sentence before. It follows from the two rules above with nothing added. After a question it fills `blar`. After a statement it corrects the partner, as any reply word replaces what the sentence holds once.
2. *Azozon's*, as a lone owner. Nothing in the word says *owner*. After `yel zodozel om blar vowurol.` the first meaning gives this anyway, since `om` is in the question.

**Best:** *Azozon*, in the `bl-` spot of the sentence before. Example: `yel hewem blar zazozon vowurol. bladozal.` "How does Azozon walk? Like a duck." A second: `yel el blar zazozon vowurol. blezahol.` "Where does Azozon walk? The station." A third: `zazozon vowurol el blohahal. blezahol.` "Azozon walks at the house. No, the station." Today you say `el blezahol.` after a hook, `badozal.` or `adozal.` after `hewem`, or the whole sentence again.

**Clashes:** `bazozon.` is the receiver: `zazozon vezuyol el blohahal. balazun.` adds *to Alazun*. So the `l` tells *at whom* from *to whom*, which the plain letter cannot. Two limits are needed, and both exist for other replies. With no sentence before it, `blazozon.` stays rejected, as `bazozon.` is. If the sentence before has two `bl-` spots and no blank, the reply does not say which, so it is not a sentence, as with a lone `om` reply.

**Rating:** strong, because the rule *keep the blank's letter* already leads a learner to this word.

## A closed join on a finished landmark list

**Forms:** `zazozon el blohahal blezahol bal blal.` (entry `reserved.blNoHost`)

**Today:** Rejected (`blNoHost`). The same place takes `blul` and `blur`: `zazozon el blohahal blezahol bal blul.` is *Azozon isn't at both the house and the station.* A comment in `src/grammar/joins/lists.ts` says that every other join there keeps this rejection. It gives no reason on the page.

**Parts:** `bal` closes the list, which then counts as one item. A closed `a` join on one item is *just X*: `zazozon zal` is *just Azozon*, and `zazozon el blohahal blal.` parses as the same thing for a place.

**Meanings considered:**
1. *At just those two.* The pair is one item, and `blal` sets it against every other place. The same stacking parses with subjects today: `zazozon zalazun zal zal vowurol.` reads as a list of one that holds a list of two.
2. *At both, I insist*, a doubled *and*. Doubling a join does not add force anywhere. What it says is also true under the first meaning, so a listener who guesses this is not misled.

**Best:** *at just those two places.* Example: `zazozon vowurol el blohahal blezahol bal blal.` "Azozon walks at just the house and the station." Today you say `el blohahal blezahol blal`, where the closed `-l` already says that the list is complete. The longer form puts the *just* into a word of its own.

**Clashes:** `… bal blul` (*not both*) and `… bal blur` (*something other than those*) keep their meanings and belong to the same pattern. `… blezahol blal` with no `bal` is the plain list. `bal` right after the hosted list cannot be a receiver here, because `blal` keeps the whole run in the hook's spot.

**Rating:** strong, because `blul` in the same spot and `zal zal` on subjects already teach it. Its gain over the plain closed list is small.

## `wl-`: detail on the word before

**Forms:** `zodozel wlelazem gonumul vowurol.` (entry `reserved.leanL`)

**Today:** Not a word. The reason given is that "`/w/` already sits before its host".

**Parts:** `/w/` is detail on the word right after it: `welazem gonumul` is *very angry*. In `gl-`, the `l` moves a describing word to the other side of what it describes: `zodozel gonumul` and `glonumul zodozel` are both *an angry dog*. A lone `/w/` reply already looks back: `zalazun gonumul. welazem.` is *Alazun is angry. Very.*

**Meanings considered:**
1. *Detail on the word before.* Plain `/ɡ/` looks left and `gl-` looks right. Plain `/w/` looks right, so `wl-` looks left.
2. *Detail on the word after, tied more tightly.* This copies the direction of `gl-` and not its job. It would say nothing that `welazem` does not say.

The first wins, because the second leaves the `l` with no work.

**Best:** *detail on the word before.* Example: `zodozel gonumul wlelazem vowurol.` "A dog, angry, very much so, walks." A second: `zohahal gelazem wlewem bledavol.` "The house is as big as a train." Today you say `zodozel welazem gonumul vowurol.` and `zohahal wewem bledavol gelazem.` The second example shows the gain: the quality comes first and the thing compared last, as in English.

**Clashes:** `gonumul welazem` before a noun or verb is rejected (`wNoHost`), and `gonumul welazem gelazem` is *angry and very big*. With `wlelazem` in that spot, the detail goes to *angry*. One `l` carries the whole difference, and /wl/ is hard to say. The word before must be a `/ɡ/`, `/h/` or `/th/` word, as for plain `/w/`. So the entry's own sentence, with `wlelazem` right after a noun, stays rejected.

**Rating:** possible, because the mirror of `gl-` is neat, but a learner may first try the direction `gl-` has, and the sound is awkward.

## `thl-`: a stance on the next phrase only

**Forms:** `thlevemem zodozel vowurol.` (entry `reserved.leanL`)

**Today:** Not a word. The reason given is that `/th/` already goes anywhere.

**Parts:** `/th/` is how you stand toward the whole claim: `thevemem zodozel vowurol.` is *I doubt a dog is walking.* The `l` ties a word to its neighbor, and on the one describing letter that has it (`gl-`), the neighbor is the next one. The idea of a stance on one phrase exists: `{ thevemem zodozel } vowurol.` parses with the doubt on *a dog* alone, and `wevemem gonumul` doubts one adjective.

**Meanings considered:**
1. *My stance is about the next phrase, not the whole claim.* A free word becomes a tied word.
2. *My stance is about the phrase before.* This copies `bl-`. It is a real rival when the word stands between two phrases (`zodozel thlevemem vowurol.`).
3. *The same as the plain word.* `/th/` can already come first, so nothing would have moved.

The first wins, since `gl-` is the nearest model and the third is empty.

**Best:** *a stance on the next phrase only.* Example: `thlevemem zodozel vowurol.` "Something is walking, and I doubt it is a dog." A second: `zazozon thlevum dodozel vayebel.` "Azozon sees what I remember as a dog." Today you put the words in braces: `{ thevemem zodozel } vowurol.`, `zazozon { thevum dodozel } vayebel.` Braces have no spoken word, only a pause on each side. This form would be heard. It also serves honest claims, because it says which part you are unsure of.

**Clashes:** Three close sentences keep their meanings: `thevemem zodozel vowurol.` (*I doubt a dog is walking*), `zodozel thevemem vowurol.` (*there is a dog that I doubt is walking*), and the one with braces. One sound now separates the first from this one, and they make different claims. *Phrase* needs a fixed edge: the next noun with its own adjectives, as in the braces. A word that takes a partner (`thahum blarl`) should stay out, since its `l` could be heard as the partner's.

**Rating:** possible, because the meaning is useful and follows from `gl-`, but the `bl-` direction is a real rival between two phrases.

## `hl-`: an adverb on the next phrase only

**Forms:** `zodozel hlodurom vowurol.` (entry `reserved.leanL`)

**Today:** Not a word. The reason given is that `/h/` already goes anywhere.

**Parts:** `/h/` describes the action from any place in the sentence. The `l` ties a word to its neighbor. `{ hogugem dodozel }` is *possibly a dog*, with *possibly* on that phrase alone.

**Meanings considered:**
1. *The adverb is about the next phrase only.* For *possibly* it moves the doubt from the seeing to the dog. For a manner word before a verb it says what the plain word says.
2. *The adverb is about the phrase before*, as `bl-` goes with the word before.
3. *This word takes a partner.* This is the job D-51 refused for `hlewom`. A learner who knows `bl-` as *partner* may guess it on `hlewem`.

The first wins, less clearly than for `thl-`, because relation words live on `/h/` and bring in the third guess.

**Best:** *an adverb on the next phrase only.* Example: `zazozon hlogugem dodozel vayebel.` "Azozon sees what is possibly a dog." The entry's own `zodozel hlodurom vowurol.` is then "A dog walks hastily." Today you say `zazozon { hogugem dodozel } vayebel.` and `zodozel hadurom vowurol.` As with `thl-`, the gain is that the reach is heard and not only paused.

**Clashes:** `zazozon hogugem dodozel vayebel.` is *Azozon possibly sees a dog*, a different claim, one sound away. A manner word before a noun (`hlodurom dodozel`) says nothing sensible, since how a thing is belongs on `/ɡ/`. In a list of verbs the plain word is already tied: `zazozon halozum vehohel vezuyol val.` puts *quietly* on the sitting. The /h/ before `l` is weak, so `hlodurom` may be heard as `lodurom`, which is no word.

**Rating:** possible, because it gives a spoken form to what braces do, with the cost of a spelling that was once refused for another job.

## `zl-`: two names for one subject

**Forms:** `zlodozel vowurol.` (entry `reserved.leanL`)

**Today:** Not a word. The reason given is that a noun on a noun is mid-word `x` (`zodozexohahal`, *a dog house*).

**Parts:** `/z/` says that this noun is who acts. The `l` says that the word belongs with its neighbor and is not a separate item. `gl-` looks to the next noun.

**Meanings considered:**
1. *The dog Azozon*: this noun and the next are one subject under two names. Both have `/z/`, so both are the one who acts, and the `l` says that they are not a list of two. A bare pair (`zazozon zodozel vowurol.`) is rejected for want of a join, so the spot is free.
2. *Azozon's dog*, owner first, as in English. The letter speaks against it: in *Azozon's dog walks*, Azozon does not act, so `/z/` would be false. The owner is `om blazozon`.
3. *A dog house*, the kind. That is `x`, as the entry says.

**Best:** *the dog Azozon*, one subject under two names. Example: `zlagayul zazozon vowurol.` "The guard Azozon walks." Today you say `zazozon gagayul vowurol.` or `glagayul zazozon vowurol.` Between two names, `zlalazun zazozon` would be one person called by both.

**Clashes:** `glagayul zazozon` says nearly the same, so a listener who hears one for the other loses nothing. `zazozon zalazun zal` is two people, and its join keeps it apart. `zazozoxalazun` is one person with a joined name. The entry's own sentence, with no noun after `zlodozel`, stays rejected, as `glonumul vowurol.` is (`glNoNoun`).

**Rating:** possible, because the letters lead to it once you ask who acts, but an English speaker's first guess may be the owner.

## A plain `/b/` list after a relation word and its partner

**Forms:** `zazozon hewem blodozel bogozel bal vezuvel.`, `zazozon hewem bl@<Sam> b@<Ann> bal vezuvel.` (entry `blListItem`)

**Today:** Rejected (`blListItem`): "in a hosted list every `/b/` item takes `bl-`". The parser takes the `bal` as the end of the list that `blodozel` began.

**Parts:** Plain `/b/` is only ever the receiver, and `bl-` only the partner (`hooks.md#landmark-test`, D-22). With no join, the sentence is live in just that way: `zazozon hewem blodozel balazun vezuyol.` is *Like a dog, Azozon tells Alazun.* On one item, `bal` is *just*: `zazozon vezuyol balazun bal.` is *Azozon tells just Alazun.*

**Meanings considered:**
1. *A receiver list after a finished pair.* Each letter keeps its job. `balazun bal` is *to just Alazun*, and `balazun bahelan bal` is *to Alazun and Ahelan*.
2. *Like a dog and a cat*, with the `l` said once for the whole list. The join after such a list has no `l` today, which points this way. But it would make plain `/b/` a partner, against the rule.

The first wins for someone who trusts the letters. The second is what a hurried listener would guess.

**Best:** *a receiver list after a finished pair.* Example: `zazozon hewem blodozel balazun bahelan bal vezuyol.` "Like a dog, Azozon tells Alazun and Ahelan." Today you move one of the two: `zazozon balazun bahelan bal hewem blodozel vezuyol.` or `zazozon hewem blodozel vezuyol balazun bahelan bal.` The entry's sentences use *sleep* (`vezuvel`), which has no receiver, so they need a verb such as `vezuyol` to make sense.

**Clashes:** `hewem blalazun blahelan bal` is *like Alazun and Ahelan*. One `l` separates the two, and D-51 was written against accidents of that size. The rejection today catches the slip. With this meaning, a speaker who drops an `l` says something else and is not told.

**Rating:** possible, because the letters give it and the one-word case is live, but the cost is a useful error message.

## `dl-`: two names for one object

**Forms:** `zodozel dlogozel vayebel.` (entry `reserved.leanL`)

**Today:** Not a word, for the same reason as `zl-`.

**Parts:** `/d/` is what is acted on, and the `l` ties the word to its neighbor. In the usual order the next word after the object is the verb.

**Meanings considered:**
1. *The cat Azozon*, one object under two names, as with `zl-`: `dlogozel dazozon`.
2. *Cat-watching*, the object tied to the verb after it. The usual order brings this guess up, and the entry's own sentence invites it. A joined verb already says it: `zodozel vogozexayebel.`

Neither clearly wins. The first keeps `zl-` and `dl-` the same, so I prefer it.

**Best:** *one object under two names.* Example: `zalazun dlodozel dazozon vayebel.` "Alazun sees the dog Azozon." Today you say `zalazun dazozon godozel vayebel.` or put `glodozel` before `dazozon`.

**Clashes:** /dl/ is easily heard as /ɡl/. Here that does little harm, since `glodozel dazozon` means nearly the same. In the entry's sentence no object follows, so it stays rejected.

**Rating:** weak, because the word after an object is usually the verb, and that suggests the other meaning.

## A plain `/b/` list after a hook's landmark

**Forms:** `zazozon vowurol el bl@<Sam> b@<Ann> bal.` (entry `blListItem`)

**Today:** Rejected (`blListItem`). A noun does the same: `zazozon vowurol el blohahal bezahol bal.`

**Parts:** The same as after a relation word: `el bl@<Sam>` is *at Sam*, and `b@<Ann> bal` is *to just Ann*.

**Meanings considered:**
1. *At Sam's, to just Ann.* It follows from the landmark rule. But a receiver right after a landmark is rejected even without the join: `zazozon vezuyol el blohahal balazun.` fails with `joinlessRun`. So no live sentence shows a learner this pattern.
2. *At Sam's and Ann's*, with the second `l` dropped. English says it this way. The rule for plain `/b/` forbids it.

**Best:** *at Sam's, to just Ann.* Example: `zazozon vezuyol el blohahal balazun bal.` "Azozon talks at the house, to just Alazun." Today the hook comes first and another word goes between: `el blohahal zazozon balazun bahelan bal vezuyol.` parses with two receivers.

**Clashes:** `el bl@<Sam> bl@<Ann> bal` is *at Sam's and Ann's*, one `l` away. A hook after the receiver describes the receiver (`balazun el blezahol`, *Alazun, who is at the station*), so the order matters here more than after `hewem`.

**Rating:** weak, because the rival guess is the stronger one, and the simpler sentence without a join would have to be allowed first.

## A `bl-` word first in a full sentence

**Forms:** `blazozon zodozel vowurol.` (entry `reserved.blNoHost`)

**Today:** Rejected (`blNoHost`), because there is nothing before it to name the relation.

**Parts:** `bl-` is the partner of a relation. A sentence that leaves out who acts says nothing about it (`dazozon vayebel.`, *Azozon is seen*). A short reply takes what it lacks from the sentence before.

**Meanings considered:**
1. *The relation of the sentence before, with a new partner*: after `zazozon vowurol el blohahal.`, the sentence `blezahol zalazun vowurol.` would be *At the station, Alazun walks.* But a full sentence takes nothing from the one before, which is just what separates it from a short reply.
2. *Some tie to Azozon that I leave unsaid*, on the model of the missing subject. A missing subject leaves one question open. A missing relation leaves *like*, *at*, *from* and *because of* all open.

The two compete, and neither is what a learner would be sure of.

**Best:** *the relation of the sentence before, with a new partner.* Example: `zazozon vowurol el blohahal. blezahol zalazun vowurol.` "Azozon walks at the house. At the station, Alazun does." Today you say the hook again: `el blezahol zalazun vowurol.`

**Clashes:** `bazozon zodozel vezuyol.` is live, *a dog talks to Azozon*, one `l` away. With nothing said before, the sentence would have no meaning, and the entry gives it in just that state. The hook it saves is one short syllable.

**Rating:** weak, because it stretches the reply rule to sentences that are not replies.

## A partner outside the braces

**Forms:** `zazozon { hogugem zodozel gelazem } blazozon vowurol.` (entry `reserved.blNoHost`)

**Today:** Rejected (`blNoHost`). `scope-islands.md` states the rule: a host and its `bl-` word are both inside the braces or both outside.

**Parts:** The word inside the braces reaches only what they hold. What stands outside is claimed plainly. `gewem blodozel` is *like a dog*.

**Meanings considered:**
1. *The relation is in doubt and the partner is not.* It follows from what braces do. With a new noun it makes a difference: *possibly like a certain dog*, where the dog is really there.
2. *The same as with the partner inside.* A listener who pairs `gewem` with the next `bl-` word would land here. With a name as the partner, the two mean the same.

**Best:** *the relation is in doubt, its partner is not.* Example: `zahelan { hogugem gewem } blodozel vowurol.` "Ahelan, who is possibly like this one dog, walks." Today you say `zahelan womam gewem blodozel vowurol.`, or put the whole pair in the braces: `zahelan { hogugem gewem blodozel } vowurol.`

**Clashes:** In speech the end of the braces is a pause. Here it would fall between a relation word and its partner, the two words that must stay together everywhere else. A plain `/b/` after the braces is the receiver, one `l` away.

**Rating:** weak, because the braces do give the meaning, but it breaks a stated rule for a difference few speakers would hear.

## A `bl-` word after a recipient

**Forms:** `zazozon daral varal balazun blodozel.` (entry `reserved.blNoHost`)

**Today:** Rejected (`blNoHost`). The word before is a noun, and "a noun never hosts" (`clause.md#role-letters`, D-22).

**Parts:** `balazun` is who is paid. `blodozel` is the partner of a relation that no word names.

**Meanings considered:**
1. *Pays Alazun for a dog*, the thing bought. This comes from the verb *pay* and not from the word's parts. With *tell* it would have to be *about a dog*.
2. *Pays the dog's Alazun*, a tie to the noun before. D-22 bars it, so that a `bl-` word never completes the wrong neighbor.

**Best:** no good meaning. The live ways each name their relation: `… varal balazun ol blodozel.` with *for*, `… balazun om blodozel.` with *of*, `… balazun gewem blodozel.` with *like*.

**Clashes:** The three live sentences above differ only in the relation word. Without it a listener could supply any of them. `balazun bodozel bal` (*to Alazun and a dog*) is one `l` away.

**Rating:** none, because the only thing the parts say is that a relation is missing.

## *Between*, with one `bl-` item and one plain

**Forms:** `hazam blodahal bozedel bal`, `zazozon hazam blodahal bozedel bal vowurol.` (entry `blListItem`)

**Today:** Rejected (`blListItem`). `hazam` is not in the lexicon now. The page on places uses `hedam` for *between*, and the shape is that of `hedam`, so I tested with that: `zalazun hedam bledavol bezahol bal vehohel.` is rejected in the same way.

**Parts:** *Between* needs two landmarks: `hedam bledavol blezahol bal` is *between the train and the station*. Plain `/b/` is the receiver.

**Meanings considered:**
1. *Between the tent and the sushi*, with the second `l` dropped. The sense of *between* asks for it. It makes a plain `/b/` a landmark, which D-22 and the landmark rule forbid.
2. *Between …, to just the sushi*, a receiver, as after `hewem`. The letters ask for it. It leaves *between* with one side.

**Best:** no good meaning. Write both landmarks with `bl-`: `hedam bledavol blezahol bal`.

**Clashes:** The first meaning breaks a rule, and the second leaves the word half empty. `zalazun hedam bledavol bezahol vehohel.`, without `bal`, does parse, with the station as the receiver.

**Rating:** none, because sense and spelling pull in opposite directions, so the error message is worth more than either.

## `vl-`: a verb tied to its neighbor

**Forms:** `zodozel vlowurol.` (entry `reserved.leanL`)

**Today:** Not a word. The reason given is that an event root on `/ɡ/` or in `gl-` is already an act in progress.

**Parts:** `/v/` is what the sentence claims. The `l` would tie it to the next word and take it out of the claim.

**Meanings considered:**
1. *Walking*, said of a noun beside it. That is `zodozel gowurol` and `glowurol zodozel`, and `/ɡ/` is the letter for describing a noun.
2. *Walking, he talks*, said of a verb after it. That is `zodozel howurol vezuyol.`, and `/h/` is the letter for describing an act.
3. *The dog that sees a cat*, a verb with its own object. Ageben has no such clause (`dependents.md#which-noun`). In `zodozel vlayebel dogozel vezuvel.` nothing would show which verb the cat belongs to.

**Best:** no good meaning.

**Clashes:** In the entry's sentence `vlowurol` is the only verb, with no word after it. Tied to a neighbor, it would leave the sentence with no claim. It also sounds close to `bl-` words.

**Rating:** none, because a tied verb is either an adjective or an adverb, and each has its own letter, so here the reason given holds.
