# Unassigned forms: Hook compounds, hooked joins, discourse hooks

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. "The reader" is the step before it, which says what each word belongs to.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yel ael.`, `yel ul.`, `yel al.`, `yel ol.`, `yel el.` | *For example? Except? And? In other words? What instead?* | strong |
| `ur.`, `er.`, `or.` | *Never mind.* / *Anyway.* / *As I said.* | strong |
| `al zalazun.`, `ul zalazun.`, `el zalazun.`, `ael zalazun.` | *Alazun too.* / *Except Alazun.* / *Alazun instead.* / *Alazun, for example.* | strong |
| `yol em bluwen.`, `yol al blohahal.`, `yul ael bledohel.` | *Over here! Inside! Not on the table!* | strong |
| `zemxuwen`, `gemxuwen`, `hemxuwen`, `gomxuwen` | *this one*, *this*, *here*, *mine*, each in one word | strong |
| `guoxazozon`, `goxalazun`, `gexazozon` | *anti-Azozon*, *pro-Alazun*, *at Azozon's* | strong |
| `huexanurul`, `huxozulul` | *all night*, *since the thunderstorm*, each in one word | strong |
| `haxual blohahal`, `haxal blezahol`, `hemxual bluwen` | *always, when in the house*; *never at the station*; *always, around me* | possible |

## A hook as a one-word question

**Forms:** `yel ael.`, `yel ul.`, `yel al.`, `yel ol.`, `yel el.`, with `-m` (`yel aem.`, `yel um.`, `yel am.`) or with the soft `yem` (`yem ol.`) (entry untaught)

**Today:** After another sentence, the parser prints *question, for example*. The solver can do nothing with it and leaves it out. The pages teach a hook before or after `yel` only when the rest of a sentence follows.

**Parts:** `yel` asks. With no sentence after it, it asks about what was just said (`yel.` *Huh?*). At the front of a sentence, `ael` is *for example*, `ul` *except*, `al` *additionally*, `ol` *in other words* and `el` *instead* (`zazozon vezuvel. aol zalazun vezuvel.` shows the pattern with *in fact*). Each hook promises a next piece. With `yel`, the listener is asked to supply it.

**Meanings considered:**

1. *Give me the piece this hook opens*: *For example?* asks for a case, *Except?* for the exceptions, *And?* for more, *In other words?* for a rewording, *Instead?* for the replacement.
2. *Did you say "for example"?*: after a sentence, `yel` and one bare word checks a word you heard (`yel azozon.`). This only makes sense when the other person has just said that hook, and then the two guesses ask nearly the same thing.

**Best:** *give me that piece*. Examples:

- `zual vegowom dazozon. yel ael.` "Everyone trusts Azozon." "For example?"
- `zawan hual vebal. yel ul.` "You always listen." "Except?"
- `zazozon vowurol. yem ol.` "Azozon walks." "In other words?" (asked gently)
- `zazozon dedudal vobuvul. yel el.` "Azozon pours tea." "What instead?"

Today you have to build a whole question, such as `yel zur vowurol.` *Who else walks?* That works only when you know which part to ask about.

**Clashes:** `yel el blar.` is *where?*, and the `bl-` word keeps it apart. `yel ul zar vowurol.` still has a sentence after it. The report on sentence linkers proposes `yel xahom.` *So?* and `yel xezem.` *But?*, which are the same idea. A linker alone is refused today and a hook alone is not, so the two need one rule. None found otherwise.

**Rating:** strong, because English does the same with the same words, and the taught `yel.` shows that a question can lean on the last sentence. `yel ael.` and `yel ul.` also serve honest claims and bias awareness: two short words ask for the case behind an *everyone*, or the exception to an *always*.

## A hook as a whole reply

**Forms:** `ur.`, `er.`, `or.` (entry untaught)

**Today:** After another sentence, the parser prints *never mind that*, *anyway* and *as I said*. The solver already takes `ur.` the natural way: after `zazozon vowurol. ur.` it no longer holds that Azozon walks. With `er.` and `or.` the first sentence stands. The page on hooks says that a hook with nothing on its right is not a sentence. That line is about *including*, but a reader could take it to cover these.

**Parts:** At the front of a sentence, `ur` drops the last point, `er` goes back to the main line, and `or` says an earlier point again (`zazozon vowurol. ur zalazun vezuvel.` *Azozon walks. Never mind that: Alazun sleeps.*). All three end in `-r`, which points back. So they have something to act on even with nothing after them.

**Meanings considered:**

1. *The move by itself*: `ur.` takes the last point back, `er.` closes the side topic, and `or.` says that my earlier point stands.
2. *An unfinished sentence*: *Anyway…*, with more to come. This is a real second guess for `er.` alone, though both guesses drop the side topic.

**Best:** *Never mind.* / *Anyway.* / *As I said.* Examples: `zazozon vezuvel. ur. zalazun vowurol.` "Azozon is sleeping. Never mind. Alazun is walking." `zahelan vowurol. zalazun gelazem. or.` "Ahelan walks. Alazun is big. As I said." Today you must follow the hook with a sentence.

**Clashes:** After a verb, `er` and `or` point to a place or a purpose (`zalazun vehohel er.` *Alazun sits there*). A period in between keeps the two apart, and in speech only the pause does. `yuol.` is *no*, and doesn't take a point back. One thing to settle: whether `ur.` after another person's sentence drops their point or only the speaker's interest in it. The solver takes it from the log either way. The careful rule is that you can take back only what you said yourself.

**Rating:** strong for `ur.`, whose one job is complete without more words, and nearly as strong for the other two. A short, easy way to take a claim back serves honest claims.

## A hook with one piece of a sentence

**Forms:** `al zalazun.`, `ul zalazun.`, `el zalazun.`, `ael zalazun.`, `ol guzemel.`, `aol guzemel.`, `al hanurul.`, `ul hanurul.`, and the `-m` forms such as `um zalazun.` (entry untaught)

**Today:** The parser accepts them after another sentence. The reader fills in the missing words from that sentence, as it does for any short reply. Then it goes wrong for `ul`: after `zual gogozel vezuvel. ul zazozon.` the solver answers *yes* to *Does Azozon sleep?*

**Parts:** A short reply adds its piece to the sentence before, or replaces a piece in the same role (`zazozon dodozel vayebel. dogozel.` *Azozon sees a dog.* *No, a cat.*). The hooks between two phrases say how the second goes with the first: `zuvayal al zazozon` *the family, including Azozon*, `zuvayal ul zazozon` *except Azozon*, `dedudal el dogudal` *coffee instead of tea*, `gadamul ol guzemel` *tired, or rather, sleepy*.

**Meanings considered:**

1. *The hook says how the piece joins the last sentence*: added, taken out, swapped in, given as a case, or better worded.
2. *The hook and then a plain short reply*: "Except: Alazun walks." This is what the tools do now. It makes no sense for `ul`, and for `al` it comes to the same as the first.

**Best:** the first. Examples:

- `zahelan vowurol. al zuwen.` "Ahelan walks." "Me too."
- `zuvayal vowurol. ul zalazun.` "The family walks." "Except Alazun."
- `zanozal vezuvel. ael zodozel.` "An animal sleeps. A dog, for example."
- `zazozon vowurol homurol. al hanurul.` "Azozon walks in the morning." "And at night."
- `yel zazozon gadamul. aol guzemel.` "Is Azozon tired?" "Sleepy, in fact."

Today you say the whole sentence again: `zuvayal vowurol. ul zalazun vowurol vul.`

**Clashes:** `zalazun.` alone replaces (*no, Alazun*), and `al zalazun.` adds, so the pair is useful. With a `bl-` word the hook is an ordinary place phrase (`al blohahal.` *in the house*). `zuvayal ul zalazun vowurol.` is the same claim in one sentence. None found. The rule would have to say that a piece after `ul` is taken out of the last sentence and not put into it.

**Rating:** strong, because each hook keeps its taught meaning and English replies work the same way. `ul hanurul.` *except at night* lets someone correct an *always* in two words, which serves bias awareness.

## A place as a command

**Forms:** `yol em bluwen.`, `yom oel bluwen.`, `yol al blohahal.`, `yol ual blohahal.`, `yul ael bledohel.`, `yul em bluwen.`, with or without the person named (`yol al blohahal zawan.`) (entry untaught)

**Today:** The parser prints *command, near me* and allows it even as the first thing said. The same words after `yel`, or with no act word, are refused there as a reply to nothing. The reader finds a command with an empty verb, and the solver leaves it out.

**Parts:** Where something is needs no verb (`zazozon el blohahal.` *Azozon is at the house*). A command to be in a state needs none either (`zawan guyulom.` *You are careful*, `yol guyulom.` *Be careful!*). A path hook with `bluwen` is *toward me* (`zazozon vavobol oel bluwen.`).

**Meanings considered:**

1. *Be there!*, or with a path hook, *go that way!*: the command form of a place claim, by the same step as *Be careful!*
2. *Do the last thing there*: a short reply that carries the verb over (*Walk near me!*). `yel hanurul.` works this way in a question. But the reader does not carry the verb after `yol`, even with a sentence before it.

**Best:** *be there!* Examples: `yol em bluwen.` "Over here!" `yom oel bluwen zahelan.` "This way, please, Ahelan." `yol al blohahal zawan.` "Inside, you!" `yul ael bledohel zodozel.` "Dog, not on the table!" Today you need a verb: `yol vavobol oel bluwen.`, `yul vehohel ael bledohel.` The last forbids only sitting, not standing or lying there.

**Clashes:** `yol em bluwen vowurol.` has a verb and is *walk near me*. `yol guyulom em bluwen.` is *be careful near me*. With a noun, `yul zodozel al blohahal.` would be *no dog in the house*, which fits. The second guess is the only rival, and only right after another sentence.

**Rating:** strong, because it is the taught *Be careful!* with a place in the adjective's spot. It names the wanted result and leaves the way of getting there to the listener.

## *This*, *here* and *mine* in one word

**Forms:** `zemxuwen`, `demxuwen`, `gemxuwen`, `hemxuwen`, the same with `awan` and `ayan` (`gemxawan`, `humxayan`), and the other hooks (`gomxuwen`, `goxawan`, `guoxuwen`, `hoexuwen`) (entry untaught)

**Today:** The parser prints *near-x-speaker*. The solver sees no link between it and `em bluwen`, but it sees none between `gexohahal` and `el blohahal` either. The page on hook prefixes speaks of a stem and shows only ordinary roots.

**Parts:** `em bluwen` is *here* and *this*, `em blawan` *there by you* and *that*, `um blayan` *over there*, `om bluwen` *my*. A hook prefix puts the hook and its landmark into one word: `gemxohahal` *near the house*, `zuoxuvuvul` *an opponent of fighting*, `hoexohahal` *houseward*. Here the landmark is *me*, *you* or *us*.

**Meanings considered:**

1. *This, that, here, mine*: the taught phrases, folded up by the taught rule. On `/z/` and `/d/` it is *the one near me*, so *this one*. On `/ɡ/` it is *this* beside a noun, and on `/h/` it is *here*.
2. *Something near me*, no more than that: true as well, but it is what *this one* comes to in Ageben, where *this* already means *near me*.

**Best:** *this one*, *this*, *here*, *mine*. Examples:

- `zemxuwen godozel.` "This is a dog."
- `yel zanal gomxawan.` "Is the book yours?"
- `zazozon demxuwen vayebel.` "Azozon sees this one."
- `zodozel gemxuwen gelazem.` "This dog is big."
- `zodozel vezuvel hemxuwen.` "The dog sleeps here."

The first two fill a gap. With the live phrase, `zanozal em bluwen godozel.` groups *dog* with *me*, and `zemxar bluwen godozel.` is a phrase and not a claim. `zanal om bluwen.` is refused, since `om` there only belongs to the noun. (`zanal gegunum bluwen.` says I own it by law, which is another claim.)

**Clashes:** `zemxual bluwen` is *everyone here*, and `doxar bluwen` is *something for me*; both have a join after `x`, and a `bl-` word. `gemxuwel` is *near a microphone*, one letter away, as `uwel` is from `uwen` everywhere. One rule needs care: the role page says a pronoun is not a stem (`zwuzuwen` is not a word). Its reason is that a role compound needs an event, and a hook prefix needs only a landmark, so the reason does not reach here.

**Rating:** strong, because both halves are taught and the result is among the most needed words in any language. `guoxuwen` *against me* deserves a warning on the page. It is a label for a person, so it should carry a reach vowel when it means one occasion.

## A person's name in a hook prefix

**Forms:** `guoxazozon`, `goxalazun`, `gexazozon`, `gomxalazun`, `guxalazun`, `zexazozon`, `hexazozon` (entry untaught)

**Today:** The parser prints *against-x-Azozon*. The page says the stem ends in `-l` or `-m` for its concrete or abstract sense. It shows no name, though its table of allowed spellings lists `-n`.

**Parts:** `guoxonam` is *anti-policy*, `goxonam` *pro-policy*, `gexohahal` *at the house*, `gomxegayal` *group-owned*. `azozon` is a name wherever it stands, by its `-n`. The free hook takes names too (`em blazozon`).

**Meanings considered:**

1. *Standing in that relation to Azozon*: *anti-Azozon*, *pro-Alazun*, *at Azozon's*.
2. *A name for the whole word*: a shop called *At-Azozon*. The `-n` stands at the end of the word, and the report on hook prefixes proposes `zuonxawulol` for that very job, with the `n` before the `x`. So this guess has a better home. With a cast name inside, few would think of it.

**Best:** the relation. Examples: `zahelan goxalazun.` "Ahelan is on Alazun's side." `zahelan guoxalazuthun.` "Ahelan is against Alazun this time." `zalazun hexazozon vuguyol.` "Alazun cooks at Azozon's." Today you say it with the free hook: `zalazun el blazozon vuguyol.`

**Clashes:** `gexazozon` is *where Azozon is*, not *in Azozon's home*; English *at Azozon's* means the home, and that needs a word for it. `gomxalazun` says Alazun uses the thing, as `om` does, not that Alazun owns it. `guoxazozor` does not resume the person but prints *against the swan* pointing back, so a later mention must use the full name. Where a root is only known as a common word (`zuoxuvuvun`), the second guess gets closer: *against someone called Uvuvun*, or a group called *Against-Fighting*.

**Rating:** strong, because *anti-* and *pro-* with a name need no explaining. The cost is bias: *anti-Azozon* turns an act into a trait. The reach vowel (`-thu-`, *this time*) already fits inside the word, and the page should show it first.

## A time in a hook prefix

**Forms:** `huexanurul`, `huxozulul`, `huxomurol`, `hemxomurol`, `hexomurol`, and on `/ɡ/` `guexanurul`, `guxomurol` (entry untaught; `hoexomurol` is under *Also tried*)

**Today:** The parser prints *through-x-night*. The reader files it as a plain detail on the verb. The solver concludes only that the act happened. The page shows `/h/` with one word, *houseward*, and says nothing of times.

**Parts:** On `/h/` a hook prefix says how the clause stands to the stem (`hoexohahal`). A hook before a time already has a time reading: `ul blozulul` *since the thunderstorm*, `uel blarl` *throughout*, `el blarl` *at the moment when*, `em blarl` *around the time*. On `/ɡ/`, `guexabowum` is taught as *crisis-spanning* and `gamxabowum` as *crisis-era*, so an event as the stem is not new.

**Meanings considered:**

1. *All night*, *since the thunderstorm*, *around morning*: the hook's time reading, since the stem is a time.
2. *Through the night* as if it were a place. Nobody can cross a night except by lasting through it, so the two are one.

**Best:** the time reading. Examples: `zazozon vozuyel huexanurul.` "Azozon sings all night." `zazozon vehohel huxozulul.` "Azozon has been sitting since the thunderstorm." `zuburol guexanurul.` "The birthday lasts all night." Today you say `zazozon vehohel ul blozulul.`

**Clashes:** `hanurul` is *at night*, at some point in it, so `huexanurul` adds something true to the claim. `hexomurol` *at the moment of morning* says hardly more than `homurol` *in the morning*, and no one would miss it. `huexual blanurul` is *always, throughout the night*, which also says how often. `huxal blozulul` is *never since the thunderstorm*: `x` + vowels + ending is a join, `x` + a root is a prefix. None found.

**Rating:** strong, because the hook, the slot and the time reading are all taught, and only their meeting is not. A learner who has seen *houseward* and *since the thunderstorm* will write `huxozulul` unprompted.

## Always, in that place

**Forms:** `haxual blohahal`, `haxal blezahol`, `haxam blohahal`, `hexual blohahal`, `hemxual bluwen`, `hexual blalazun` (entry untaught)

**Today:** The parser prints *in-x-always, house*, exactly as with a thunderstorm. The page speaks only of times and time landmarks. The solver drops the landmark. It takes `zazozon vozuyel haxal blohahal.` as *never sings*, so it clashes with *Azozon sings*. It does the same with the taught `haxal blozulul` (see the end of *Also tried*).

**Parts:** `haxual blozulul` is *always, during the thunderstorm*: `hual` says how often, and `a` + the `bl-` word says which times count. `al blohahal` is *in the house*. `em bluwen` is *near me*.

**Meanings considered:**

1. *At every moment spent there*: *always, when in the house*. The landmark bounds the *always*, as a storm does, and the times are those the person spends in that place.
2. *Always, and in the house*: a plain place with a plain *always*. `hual al blohahal` says this. A learner may not see why there should be two ways.

**Best:** the first. Examples: `zazozon vozuyel haxual blohahal.` "When in the house, Azozon always sings." `zalazun haxal blezahol vozuyel.` "Alazun never sings when at the station." `zalazun hemxual bluwen vozuyel.` "Alazun always sings around me." Today `zazozon hual al blohahal vozuyel.` can mean this, or that all the singing goes on in the house. The new form allows singing elsewhere too.

**Clashes:** `zaxual blohahal` is *everyone in the house*, one letter away and well apart in the sentence. The pages say twice that a place never goes on `/h/`, and D-102 gives the reason: a place names no occasion. Here the place is on `/b/`, but it does stand in for the times spent there, so the reason would have to be loosened. `haxual blubuval` *always, during the party* has a word that is both an event and a place to be, and both guesses come out the same.

**Rating:** possible, because the step from a storm to a house is short, but the second guess is close and a written reason stands against it. It would serve honest claims: *you're always angry* shrinks to *you're always angry around me*, which the listener can check.

## Also tried

**Discourse hooks**

- **The other hooks alone:** `al.`, `ol.`, `el.`, `ul.`, `ael.`, `aol.` and `ar.` are accepted as whole replies, but each opens something and then stops. *And…* or *Except…* is a hint left hanging, not a meaning.
- **The other hooks under `yel`:** `yel aol.` could be *Really?* or *Is there more?* `yel ur.` could be *Shall we drop it?* or *Are you taking it back?* `yel er.`, `yel ar.` and `yel or.` have no clear answer. No guess wins.
- **`ur`, `er`, `or` or `ar` with one piece:** `ur zalazun.` is *never mind Alazun* or *never mind that: Alazun*. Two guesses, neither ahead. `or hanurul.` *At night, as I said* follows from the short reply rule.
- **`yol` or `yul` with a hook alone:** refused (`yol er.`, `yul al.`).
- **A hook and `yel` before a full sentence, or before a blank:** `yel ael zar vowurol.` *Who, for example, walks?* follows from the taught order.
- **A run of the same hook** (`al al`), and hooks that pull apart (`ul al`, `ur ol`): each keeps its meaning by the taught rule, and nothing new comes out.
- **A restrictor before a hook at the front:** `wal ur …`, `wual al …`, `war er …` are accepted, but nobody means *never never-mind-that*.
- **A hook before a linker with nothing after it, a hook after *maybe* or *always*, a hook before a bare number:** refused.

**Hooked joins**

- ***Everyone elsewhere*:** `zexual blur` follows from the rule that any join can be the landmark. `zexual blar` is *everyone at some place or other*, the same way.
- **Other join vowels:** `zexul blohahal gogozel` is *no cat at the house*, from the taught `zul gogozel`. `zexol`, `zexoel`, `zexael` and `zexuel` with no list before them give nothing. With a list they keep their list meanings within the bound.
- **Questions about a time:** `yel huxar blozulul zahelan vowurol.` *When since the thunderstorm does Ahelan walk?* follows from `har` and from the table of hooks. The solver has no answer for this blank.
- **Commands with a bounded time:** `yol vunuvel hoexual blomurol.` *Rest until morning* is the taught standing order with a bound. `yul vowurol hoexual blozulul.` has two guesses, *don't walk at all until the storm* and *don't walk the whole time until the storm*. The report on restrictors found the same split in `yul … hual`.
- **Two hooked joins in a row, two landmarks with a closing join, a hooked join before other list items, `-x` on `zexual`, a `/w/` word before it:** all refused.

**Hook compounds**

- **On other role letters:** `zowurolul` *the leaving* and `dowurolul` follow from the page, which says the stem takes `/z/` and `/ɡ/`, and from the rule that a verb's root on `/z/` names the event. `zwuzowurolul` *someone who leaves* and `zowurolur` *that leaving* are refused as not in the lexicon.
- **On a noun's root:** `zohahalal`, `vohahalal` are accepted. The gloss reads *house-enter*, because the program borrows the hook's label from *walk*. *Go into a house*, *the inside of a house* and *put in a house* are all possible, and none wins.
- **A second extra on the fused verb:** `vowurolul ul blezahol` says *from* twice and gives nothing.

**Hook prefixes**

- ***Until morning*:** `hoexomurol` could be *until morning*, by the time reading of `oel`, or *toward morning*, as morning comes near, by *houseward*. English pulls to the second, and `hoemxomurol` already fits that. Neither wins cleanly.
- **`huoxonam`, `haoxabewol`, `hoxohoyol`:** *against the policy*, *by pen*, *for a child*, said of the act. They follow from the rule for `/h/`.
- **With `-x`, or as a `bl-` landmark:** `zuoxuvuvulx`, `ol bluoxuvuvul` follow from the rules for any noun.

**Here and there**

- **The best place:** `el blor` follows from `dor`, as the page's other place words do, and matches `hor` *at the best time*. It is missing from the page's table, and an example would help. The same goes for `el blarx` *in some places*.
- **Other hooks with *nothing*, *something* and *everything*:** `oel blal` *toward no place*, `ul blar` *from somewhere*, `em blual` *near everything* all follow. `ol blal` has two guesses, *for no one* and *for nothing in return*.
- **Every other hook with *me*, *you* or *us*:** `um blawan` *away from you*, `uol bluwen` *against me*, `am blayan` *in our midst* follow from the hook table.
- **Restrictors and degrees before the hook:** `wual em bluwen`, `welazem em bluwen` *very near me* are taught under detail on a hook.
- **`em bluwen.` as the first thing said:** refused, with or without `yel` or a call before it.

**What the tools get wrong here**

- The solver drops the time after a taught form. `zazozon vozuyel haxal blozulul. zazozon vozuyel.` and `zawan vebal huxal blozulul. zawan vebal habam blozulul.` both clash and shouldn't. `hal herom blozulul` in the same place gives no clash.
- After `zual gogozel vezuvel. ul zazozon.` and `zahelan vowurol hual. ul hanurul.` the solver answers *yes* for the very thing taken out.
- `zuvayal gelazem ul zazozon vezuvel.`, `zual gogozel ul zazozon vezuvel.` and `zexual blohahal ul zazozon vezuvel.` are refused as mixing roles. The parser looks only at the last word before the hook, while the page speaks of the phrase. So *everyone at the house except Azozon* needs the other order, `zazozon zexual blohahal`.
