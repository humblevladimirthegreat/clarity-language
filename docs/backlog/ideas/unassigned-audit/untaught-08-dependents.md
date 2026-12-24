# Unassigned forms: Dependents and stand-ins

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. A *hinge* is a word that links a sentence or a noun to the claim, such as `thahum` *because* or `halam` *after*. A *stand-in* is a short word such as `darl` or `blarl` that holds the place of a whole sentence. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `gamahum zorl …`, `gagugom zerl …`, `gamahum zurl …` | *it's hard to …*, *it matters whether …*, *it's hard not to …* | strong |
| `thahum blorth`, `thezem blurth`, `thahum blerth` | *because I was told to*, *although told not to*, *because you asked* | strong |
| `thahum blar`, `thahum blur` | *for some reason*, *for some other reason* | strong |
| `welazem halam …`, `wamezem halam …`, `wuhuram herom …`, `wadurom habam …` | *long after*, *a little after*, *all through*, *right before* | strong |
| `thezem thohem bler`, `thezem blual` | *no matter what*, *in spite of everything* | strong |
| `war thahum …`, `wal thahum …`, `wual thahum …` | *sometimes / never / always because of …* | possible |
| `zuwen vaern dewal`, `zuwen vuern dabuyom` | *I accept the present*, *I decline the apology* | possible |
| `halam.`, `habam.`, `herom.` with nothing after them | *afterwards*, *beforehand*, *meanwhile* | possible |

## It's hard to, it matters whether

**Forms:** `gamahum zorl vudurul.`, `gagugom zerl zalazun vezuyol.`, `gamahum zurl vagamul.`, and the ones that point back, `zorth`, `zerth`, `zurth` (entry untaught)

**Today:** The parser prints *challenge, to-clause, departure*. The page on a whole sentence as the subject teaches only `zarl` (and `zarn`), and no example on any page has the other three. The solver ignores the vowel, and that gives wrong answers. From *it matters whether Alazun speaks* it concludes *it matters that Alazun speaks*. From *it's hard not to cry* it concludes *it's hard to cry*.

**Parts:** `z` makes the sentence the subject, as in `gamahum zarl zazozon vowurol.` *It is hard for Azozon to walk.* The vowel says what kind of sentence comes next, as in the object: `dorl` *to …*, `derl` *whether …*, `durl` *not to …*.

**Meanings considered:**

1. *It's hard to leave*, *it matters whether Alazun speaks*, *it's hard not to cry*: each part does its usual job.
2. *The order to leave is hard*: this takes `zorl` as naming the order itself. That is the job of `zorn`, as `zarn` is *the statement that …*, so it loses.

**Best:** *it's … to*, *it's … whether*, *it's … not to*. Examples: `gamahum zorl vudurul.` "It's hard to leave." `gagugom zerl zalazun vezuyol.` "It matters whether Alazun speaks." `gamahum zurl vagamul.` "It's hard not to cry." Pointing back after an instruction: `zorth gamahum.` "That's hard to do." Today you say `gamahum zarl …` for the first. I found no taught way to say *it matters whether* in one sentence.

**Clashes:** `gamahum zarl zazozon vowurol.` already covers *hard for Azozon to walk*, so the page needs a line on the difference: `zarl` is about something that happens, and `zorl` is about doing it. A sentence after `zorl` with no doer says nothing about who does it, by the present rule, and that fits *it's hard to leave*. The rule that makes the listener the doer is only for `/d/`. None found besides that.

**Rating:** strong, because a learner who knows `zarl` and `derl` builds these unaided. They are close to taught already, and the page only has to say so. *It matters whether* serves honest claims: you can call a question important without giving its answer.

## Because I was told to

**Forms:** `thahum blorth`, `thezem blorth`, `thahum blurth`, `thezem blurth`, `thahum blerth`, `halam blerth` (entry untaught)

**Today:** The parser prints *because, that-same-instruction*. The pages show only `blarth` after a hinge. The solver keeps the main claim after a reported instruction (*he sits*), and leaves the hinge unread after a direct command.

**Parts:** `-rth` points back at something already said, and the vowel says what kind. `dorth` is the last instruction, `durth` the last *don't*, `derth` the last question (`zazozon vezuyol balazun dorl vehohel. zalazun valom dorth.`). `thahum blarth` is *because of that*.

**Meanings considered:**

1. *Because I was told to*, *although told not to*, *because you asked*: the hinge and the pointer, put together.
2. *Because that was done*: this takes the content of the instruction as a fact. Nobody has said it was done, so this guess is weak after *because* and *although*.

**Best:** *because of that instruction / that don't / that question*. Examples: `zalazun vezuyol bazozon dorl vehohel. zazozon vehohel thahum blorth.` "Alazun tells Azozon to sit. Azozon sits because he was told to." `zalazun vezuyol bazozon durl vudurul. zazozon vudurul thezem blurth.` "Alazun tells Azozon not to leave. Azozon leaves, although told not to." `yel zawan vowurol. zuwen vezuyol thahum blerth.` "Do you walk? I'm speaking because of that question." Today `thahum blarth` points at the last statement, here *Alazun told him*, which comes close. After a direct command (`yol vehohel. zuwen vehohel thahum blorth.` "Sit! I sit because I was told to.") there is no statement to point at.

**Clashes:** `thahum blarth` differs by one vowel, and the vowel keeps its taught meaning. `thahum blorl` is refused, so only the pointing form exists. `uom blorth` *contrary to that instruction* has the same parts and agrees. **One pair must stay out:** `thohem blurth` (see *Also tried*).

**Rating:** strong, because the vowels are already taught on the object and only the place is new. It serves authentic choice: *I do it because I was told to* is plainly different from *because I want to*.

## For some reason

**Forms:** `thahum blar`, `thahum blur`, and in the same way `halam blar`, `thovam blar` in a statement (entry untaught)

**Today:** The parser prints *because, something*. The pages teach `thahum blar` only as the question *why?* The solver has no rule for it. After `zahelan vagamul thahum blar.` it can't even say that Ahelan cries, though after `thahum blerulal` *because of rain* it can. After `halam blar` it can too.

**Parts:** `blar` is *something* in a statement and the blank to fill in a question: `el blar` is *somewhere*, and *where?* after `yel`. `blur` is *some other one* (`el blur` *somewhere else*). `thahum` is *because*.

**Meanings considered:**

1. *For some reason*, *for some other reason*: the *somewhere* and *somewhere else* pattern, with a hinge in place of the hook.
2. *Why?* asked without `yel`: a listener who missed the act word may hear it. *Somewhere* runs the same risk today, and the pages accept it.

**Best:** *for some reason / for some other reason*. Examples: `zahelan vagamul thahum blar.` "Ahelan is crying for some reason." With the honest follow-up: `zahelan vagamul thahum blar. zuwen vanam vul derl zar.` "Ahelan is crying for some reason. I don't know what." `zazozon vudurul thahum blur.` "Azozon left for some other reason." The time hinges work alike: `zazozon vudurul halam blar.` "Azozon left after something or other."

**Clashes:** The lone `ther` is close: the pages gloss it *for some reason or other*. But it is the speaker's grounds for *saying* a thing, not what caused it, and the page on stance joins already draws that line for `thar` and `thahum blar`. `hewem bler` is *somehow*, with `e` where this has `a`, and a learner may ask why. With `thovam`, the unnamed aim is the speaker's, by the present rule, so `thovam blar` is *for some purpose of mine*.

**Rating:** strong, because *somewhere* and *why?* are both taught and this is the missing corner. It serves honest claims and bias awareness: you say there is a cause without making one up.

## Long after, right before

**Forms:** `welazem halam`, `wamezem halam`, `wohalal habam`, `wadurom habam`, `wuhuram herom`, `waburom herom`, each with a `bl-` noun or `blarl` (entry untaught)

**Today:** The parser prints *[very, after], storm*. The pages teach one such pair, `wadurom halam` *as soon as*. The solver keeps the plain *after* and stores the degree word. It doesn't see a clash between *long after* and *a little after*.

**Parts:** A `/w/` word is about the word right after it. `welazem` is *very*, `wamezem` *slightly*, `wohalal` *extremely*, `wuhuram` *completely*, `waburom` *sort of*. `wadurom` *hastily* makes the gap after `halam` as short as it can be.

**Meanings considered:**

1. *How big the gap is, or how much of the time is covered*: *long after*, *a little after*, *right before*, *all through*, *more or less during*. This is what `wadurom halam` already does.
2. *How strongly you mean it* (*very much after, not before*): `welazem` before a restrictor works this way (*always, very much so*). But *always* has no size, and *after* has one, so the first guess wins.

**Best:** *long / a little / right* before or after, and *all through*. Examples: `zazozon vudurul welazem halam blarl zalazun vezuyol.` "Azozon left long after Alazun spoke." `zazozon vudurul wamezem halam blozulul.` "Azozon left a little after the storm." `zazozon vudurul wadurom habam blozulul.` "Azozon left right before the storm." `zahelan vezuvel wuhuram herom blozulul.` "Ahelan slept all through the storm." Today *throughout the storm* takes a hooked join on *always* (`huexual blozulul`). I found no published way to say *long after* or *right before*.

**Clashes:** `herol` is *during B and at no other time*, which is not *all through B*: one limits the act to the storm, the other fills the storm with it. `welazem hadurom` is *very hastily*. `wuhuram halam` (*completely after*) adds nothing, so leave it out. With `harum` *until* and `huvahum` *by* there is no gap to size, so only `waburom harum` *until about* makes sense.

**Rating:** strong, because one pair of the set is taught and the others follow its pattern.

## No matter what

**Forms:** `thezem thohem bler`, `thezem blual`, and the shorter `thezem bler` (entry untaught)

**Today:** The parser prints *although, if, anything* and *although, everything*. The solver has no rule for either and drops the main claim. With a plain noun it is right: `zuwen vowurol thezem thohem blerulal.` *I walk even if it rains* gives *I walk*.

**Parts:** `thezem` is *despite*, and it takes its obstacle as a fact. `thezem thohem` is *even if*, and it doesn't. `bler` is *any one, whichever* (`el bler` *anywhere*). `blual` is *everything* (`el blual` *everywhere*, `hehugom blual` *overall*).

**Meanings considered:**

1. `thezem thohem bler`: *even if anything at all happens*, so *no matter what*. `thezem blual`: *despite everything there is*, so *in spite of everything*.
2. `thezem bler` alone as *no matter what*: shorter, and many would try it. But `thezem` says the obstacle is real, so it comes closer to *despite whichever thing you name*.

**Best:** *no matter what* for `thezem thohem bler`, and *in spite of everything* for `thezem blual`. Examples: `zuwen vowurol thezem thohem bler.` "I'm walking, no matter what." `zuwen vowurol thezem blual.` "I'm walking, in spite of everything." I found no published way to say either inside a sentence.

**Clashes:** `xezel` *even so* starts a new sentence and answers one obstacle just named. `thohem bler` alone is *if anything at all happens*, nearly the opposite, so `thezem` must not be dropped. Under `yel`, `bler` asks: `yel thezem bler zawan vowurol.` is *do you walk in spite of anything?* `thezem` always speaks of the speaker's own expectation, so in `zazozon vowurol thezem blual.` the obstacles are the ones you see, not Azozon's.

**Rating:** strong for the two proposed forms, because both follow word for word. The short `thezem bler` is only possible, for the reason above.

## Sometimes because of the rain

**Forms:** `war thahum`, `wal thahum`, `wual thahum`, and the same before `thovam` (entry untaught)

**Today:** The parser prints *[sometimes, because], rain*. The reader ties the word to the hinge, which is right. The solver lists it as unused and drops the main claim, so it can't say that Ahelan cries.

**Parts:** `war`, `wal` and `wual` are *sometimes*, *never* and *always* for the one word after them (`zahelan war guzemel.` *Ahelan is sometimes sleepy*). `thahum` is *because*.

**Meanings considered:**

1. *Cries, and the rain is sometimes, never or always why*: the `/w/` rule, carried to a hinge. The crying stands.
2. *Partly because of the rain*: *sometimes a reason* can slide into *some of the reason*. That is `thahur`.
3. *Sometimes cries, because of the rain*: that is `har`, about the whole claim. It loses, since the letter differs.

**Best:** *sometimes / never / always because of …* Examples: `zahelan vagamul war thahum blerulal.` "Ahelan cries, sometimes because of the rain." `zuwen gonumul wal thahum blarl zawan vowurol.` "I get angry, but never because you walk." `zahelan vagamul wual thahum blarl zazozon vudurul.` "When Ahelan cries, it's always because Azozon left." Today `zahelan vagamul har thahum blerulal.` says there are times when she cries because of rain, which is near the first. For *never* there is `thahum blerulal thul` *but not because of the rain*, about the case at hand.

**Clashes:** `thahur blerulal` is *partly because of the rain*, on each occasion. `thahum blerulal thul` denies the reason once, and `wal thahum` denies it for every time. `hal thahum blerulal` is *never cries because of the rain*, which leaves open whether she cries at all. The page on restrictors allows the `/w/` ones before an adjective or a hook only, so it needs a line. The restrictor group's report proposes the same for an adverb (`wal hadurom`).

**Rating:** possible, because the parts add up, but `thahur` is a close neighbour for `war`. `wal` is the most useful of the three: *never because of you* takes blame off someone.

## Accepting and declining a thing

**Forms:** `zuwen vaern dewal`, `zuwen vuern dewal`, `yel zawan vaern dabuyom`, `zalazun vaorn dozulul` (entry untaught)

**Today:** The parser prints *speaker, agree, present*. The page gives these verbs a following sentence or `darth`, never a plain noun. The solver keeps the act and concludes nothing else. *I accept it* and *I refuse it* (`vun`) don't clash.

**Parts:** `vaern` is *agree to* and `vuern` *decline* a proposed action (`zazozon vuern zazozon vehohel.`). They have the vowels of `yael` *sure* and `yuel` *no thanks*, the answers to an offer. A `/d/` noun is what the act is done to. `dewal` is a present, `dabuyom` an apology.

**Meanings considered:**

1. *Accept the present*, *decline the present*: *sure* and *no thanks*, said about the thing offered.
2. *Agree about the present*: this takes *agree* as sharing a view. English pulls that way, but `yael` never means *I share your view*, so a learner who goes by the vowels won't.

**Best:** *accept / decline* the thing, and for `vaorn` / `vuorn` *confirm / deny* that there was one. Examples: `zazozon buwen dewal vewal. zuwen vaern dewar.` "Azozon gives me a present. I accept it." `zuwen vuern dabuyom.` "I decline the apology." `yel zawan vaern dabuyom.` "Do you accept the apology?" `zalazun vaorn dozulul.` "Alazun confirms the storm." Today *refuse* is `vun` with an object. I found no published verb for *accept*.

**Clashes:** `vun` is *refuse* too, which is fine. `vaorn` *confirm* is one vowel from `vaern` *accept*, as `yaol` is from `yael`. With a noun after the verb and a sentence after that, the noun must not be read as the start of the sentence: `zuwen vaern dewal vewal.` could be *I agree that a present is given*. A noun alone stays clear.

**Rating:** possible, because the vowels point the right way, but the page's word *agree to* invites the second guess, and a verb after the noun changes the reading. It serves gratitude and consent: taking a present or an apology becomes an act you can name, and so does not taking it.

## Afterwards, beforehand, meanwhile

**Forms:** `zazozon vudurul halam.`, `habam`, `herom`, `wadurom halam`, with no `bl-` word (entry untaught)

**Today:** The parser prints *after* and nothing more. The solver keeps an *after* with nothing in it: from `zalazun vezuyol. zazozon vudurul halam.` it doesn't conclude that Azozon left after Alazun spoke. The stance hinges parse bare too (`thezem.`, `thohem.`), and there the solver drops the main claim.

**Parts:** `halam` is *after*, `habam` *before*, `herom` *while*, each with a `bl-` word that says what. Some words fill an empty `/b/` by a rule of their own: a sake word with none is about *your* sake, and `thubom` with none is *than usual*. After a hinge, `blarth` is *that*.

**Meanings considered:**

1. *Afterwards*, *beforehand*, *meanwhile*: the missing word is what was just said.
2. *Recently*, *in preparation*: the abstract senses of the roots. `halam` comes from *sand / recency*, `habam` from *backpack / preparation*, and an adverb in `-m` normally has the abstract sense. The other hinge roots are read that way with no `/b/`: `hewum` is *each other*, not *if and only if*.
3. *After something, unsaid what*: that is `halam blar`.

**Best:** *afterwards / beforehand / meanwhile*. Examples: `zalazun vezuyol. zazozon vudurul halam.` "Alazun spoke. Azozon left afterwards." `zahelan vozuyel. zazozon vowurol herom.` "Ahelan sings. Azozon walks meanwhile." `zalazun vezuyol. zazozon vudurul wadurom halam.` "Alazun spoke. Azozon left right afterwards." Today you say `halam blarth` *after that* and `herom blarth`, or start the sentence with `xugorom` *meanwhile*.

**Clashes:** The hooks and the *as of* words point back with `-r` and no `/b/` (`er` *there*, `henar`), so a learner may expect `halar`. That form is taken: it repeats an earlier `halam` with its noun, as `thoher` *in that case* does. If the bare word is taught, `halam thahum blerulal` could be read as *afterwards, because of the rain*. The second report on stand-ins proposes *after and because of the rain* for that pair, so only one of the two ideas can stand. A listener who hears `halam` last may also wait for the `bl-` word.

**Rating:** possible, because *afterwards* is what most would guess, but the root's own sense is a real rival and the stop comes where a noun is expected. Leave out `thezem`, `thohem`, `thahum`, `harum`, `huvahum` and `hahom`: a bare *if* or *until* says nothing.

## Also tried

- **`thohem blurth`** *if that don't*: after *Alazun tells Azozon not to leave*, it could be *unless he leaves* (as `thohem blurl` is *unless*), *if he does leave*, or *if he's told not to*. The solver takes the second, the opposite of what it does with `thohem blurl`. No guess wins, so it gets no meaning.
- **`thahum blal`, `thovam blal`** *because of nothing*, *for no purpose*: *for no reason* is the first guess, with the crying still true. But `el blal` *nowhere* denies the act, so `zahelan vagamul thahum blal.` could also be *doesn't cry for any reason*. `thahum blul` is no clearer.
- **`thahum bler`** *because of anything at all*: near *at the least excuse*, and near `thahum blar`. Neither guess wins.
- **A degree word before `thahum`:** `wamezem thahum` *slightly because* loses to the taught `thahur` *partly because*, and `wuhuram thahum` to `thahum … thal` *for that reason only*. The reader can't place the degree word here.
- **`yol darth`, `yom darth`, `yul darth`:** a command with only a pointer. *Make that so* and *do that too* are equally close. `yol dorth` is only the last order again.
- **A verb of confirming with nothing after it:** `zuwen vaorn.` *I confirm*, `yol vaorn.` *Confirm!* follow from the rule that a sentence is silent about what it leaves out.
- **`-rn` nouns after a hinge:** `thezem bluorn` *despite the denial*, `thahum bluern` *because of the refusal* follow from the hinge + noun rule. A sentence after them is refused.
- **Pointers in a list or with a number:** `darth dul` *anything but that*, `darth derth dal`, `darth dalazun dal` follow from the list rules. `darth grobal` could be *the first thing said* or *that first claim*, and `darth` already means the latest. `darth dragel` and `darthx` are refused.
- **Questions with a hinge and a blank:** `yel halam blar`, `yel harum blar`, `yel thezem blar`, `yel hahom blar`, `yel thebem blar`, `yel thahum blur` follow from `yel thahum blar` *why?*
- **A person after a time hinge:** `halam blalazun` and `habam blalazun` are in the time recipes, so `halam bluwen` *after me* follows. `herom blalazun` *during Alazun* says nothing, and after `thahum` or `thohem` the pages read a name as a named event.
- **Numbers after a hinge:** `halam blrobal` *after the first* follows from the number rules. `halam blradol` is an amount of time and needs a word for how you know. After a condition hinge it is refused.
- **Other endings:** `halar`, `thezer` and `thoher` are the taught *same one again*. `-l` and `-r` as grades on hinges are on the unassigned list. `halan`, `thezen` and the like are read as names, and `-x` is refused.
- **`/h/` restrictors beside a hinge:** `hual thohem`, `har thahum`, `halam blozulul hal` *only after the storm* follow from the page on occasions.
- **Other vowels with a sentence after the hinge:** `thahum blorl`, `thezem blerl`, `halam blurl`, `thebem blurl` are refused, and so are `huan blarl`, `hehugom blarl` and `uom blarl`.
- **A hinge on a noun with a sentence:** `zowurol galam blarl …` is refused. `galam blarth` and `govam blazozon` follow from the noun rule.
- **Verbs with an unusual stand-in:** `vanam dorl` could be *knows to* or *knows how to*, and `vayebel dorl` could be *sees the order* or *sees to it that*. Neither guess wins in either pair.
- **A hinge clause as a whole turn:** `yel thohem blarl …`, `thahum blarl …` and `yel thahum blarth.` are refused with nothing before them. After a sentence they are short replies, by the taught rule.
- **Tone marks:** `!darth`, `!darl` and `!thahum` stress the word, as on any word. `~darth` and `*darth` are refused.
