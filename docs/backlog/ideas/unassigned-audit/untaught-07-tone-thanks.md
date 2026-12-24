# Unassigned forms: Tone marks, thanks and sorry

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. "The reader" is the step before it, which says how the words of a sentence relate.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yel thawethum blawan` | *did that hurt you?* | strong |
| `xewal thawetham` | *about the present: thank you* | strong |
| `yel &zahelan varuyol` | *is it Ahelan who writes, or someone else?* | strong |
| `yol varuyol ?hanurul` | *write, maybe at night?*: do it, but that part is open | strong |
| `yom thodetham blawan` | *enjoy yourself!* (`yul thobathum blawan`: *don't get hurt!*) | possible |
| `zahelan &dogozel vayebel vul` | *the cat is what Ahelan doesn't see* (other things, yes) | possible |
| `zalazun ?thebam vudurul` | *Alazun left; I was told so, I think* | possible |
| `?yalazun` | *Alazun? Is that you?* | possible |

## Asking whether it hurt or helped

**Forms:** `yel thawethum blawan.`, `yem thawethum blawan.`, `yel thodetham blawan.`, `yel thawethum blalazun.`, `yel thawethum blar.` (entry untaught)

**Today:** The parser prints *question, [relatedness unmet, listener]*. The reader ties the sake word to the act in the sentence before, which is right. But it also puts the sake word outside the question, as the speaker's own remark, so nothing is left to be asked. The solver has no rule for it. The thanks page shows statements only.

**Parts:** `yel` asks (`yel zodozel vowurol.` *Does a dog walk?*). `thawethum blawan.` alone is a whole sentence about the act just done: *that hurt your sense of connection*. `blar` after `yel` is a blank to fill.

**Meanings considered:**

1. *Did that hurt you?*: the lone sentence, now asked. This is what `yel` does to any other sentence.
2. *(I'm asking something,) and I'm sorry*: the page on doing things for a sake says a sake word stays the speaker's own remark in a question, as in `yel zazozon vowurol thobatham.` But that rule needs an act to ask about. Here there is none, so this guess leaves an empty question.

**Best:** *did that hurt you?* Examples: `zuwen vudurul. yel thawethum blawan.` "I left. Did that hurt your sense of connection?" `yel thodetham blawan.` "Did you enjoy that?" With the blank: `yel thawethum blar.` "Whose sense of connection did that hurt?" Today you point back with a noun: `zuwen vudurul. yel zarth gawethum blawan.` That is longer, and it asks about a claim someone put into words, while the lone sake word can be about an act nobody mentioned.

**Clashes:** `yel zuwen vudurul thawethum blawan.` keeps its live reading: the question is about the leaving, and the hurt is a remark. The page needs one line: a sake word stays a remark when there is something else to ask about, and is itself the question when it stands alone. `yel thawetham.` with no `bl-` word would ask about the speaker's own sake, which is odd but not wrong. None found among the thanks and sorry forms.

**Rating:** strong, because it is only a known sentence made into a question. It serves honest claims and good apologies: you ask about the harm before you name it.

## Thanks for a named thing

**Forms:** `xewal thawetham.`, `yalazun xeduyol thuwathal.`, `xewar thawetham.`, `xalazun thawetham.` (entry untaught)

**Today:** The parser prints *present, relatedness met*. The reader takes `xewal` as setting the topic, but still ties the thanks only to the sentence before, if there is one. The solver has no rule for a lone sake word here. The topic page shows a topic word before full sentences, or alone.

**Parts:** An `/x/` noun at the front says what the talk is about (`xazozon zalen dalazun vayebel.`). `thawetham.` is *thank you, that meant a lot*. `-r` goes back to something mentioned before (`xazozor`).

**Meanings considered:**

1. *About the present: thank you*: the topic says what did you good. The thanks page says what the help did for you, but not how to name the help.
2. *(New subject: a present.) And thanks for what you did just now*: this keeps the tie to the sentence before. A listener would hardly hear it so, since a new topic turns away from what came before.

**Best:** *about the present: thank you*. Examples: `xewal thawetham.` "The present: thank you, it meant a lot." `yalazun xeduyol thuwathal.` "Alazun, about the teaching: thanks, that sets me up for the long run." About someone who isn't there: `xalazun thawetham.` "As for Alazun, I'm grateful." Today you can say `zewal wawetham goyom.` (*the present helps me feel connected*), which describes the thing more than it thanks the giver. You can also give a cause, `thawetham thahum blewal.`

**Clashes:** The tempting short form `thawetham blewal.` parses too, but the `bl-` word after a sake word names *whose* sake it is. So it says that the act was good for the present, and it should not be taught as *thanks for the present*. `yalazun thawetham.` calls Alazun and thanks them, and `xalazun thawetham.` talks about Alazun: one letter apart, and each letter does its usual job. When a sentence stands before it, the rule must say that the topic wins.

**Rating:** strong, because a topic followed by a remark is how the parts work everywhere. It serves gratitude: the thanks names both the thing and the need it met.

## Singling out a word in a question or command

**Forms:** `yel &zahelan varuyol.`, `yel zahelan &varuyol.`, `yol varuyol &hanurul zawan.` (entry untaught)

**Today:** The parser prints the mark on its word. The solver gives up on the mark, as it does on most marked sentences. The tone page shows `&` in statements only, and never says what a *no* to such a question leaves standing.

**Parts:** `&` sets a word against others (`&zazozon dogozel vayebel.`: *Azozon*, not someone else, sees the cat). `yel` asks and `yol` commands.

**Meanings considered:**

1. *Is it Ahelan who writes, or someone else?*: the contrast shows which word you want checked. Someone writes: the question is who.
2. *Does AHELAN write?*, in surprise: that is live as `?!` on the word (`yel ?!zazozon vowurol.`), so a different mark already covers it.

**Best:** the first. Examples: `yel &zahelan varuyol. yuol. zalazun.` "Is it Ahelan who writes?" "No. Alazun." `yel zahelan &varuyol.` "Does Ahelan write, or do something else?" In a command: `yol varuyol &hanurul zawan.` "Write at night, not at some other time." Today only plain `yel zahelan varuyol.` is taught, and a *no* to it doesn't show which part was wrong.

**Clashes:** `yel ?zar varuyol.` marks a blank, and `yel zahelan zalazun zel varuyol.` names both people to choose from. Neither is close. One limit must be kept: the page says a mark is *voice only*. So `yuol` still denies the plain claim that Ahelan writes. That someone else does is only a strong hint. The same holds for `&` in a statement.

**Rating:** strong, because the mark keeps its one meaning, and the act word keeps its own. It helps honest talk, since a *no* then tells you more.

## A part of a command left open

**Forms:** `yol varuyol ?hanurul.`, `yom varal ?bazozon zawan.`, `yul zawan vowurol ?hanurul.`, `yol ? vowurol zawan.` (entry untaught)

**Today:** The parser prints *command, write, ?night*. The reader keeps the mark on its word. The page gives `?` two jobs: *unsure* on a claim, and *how asking sounds* in a question. It says nothing about a command.

**Parts:** `?` is a rising voice, *open, not settled* (`zazozon ?dodozel vayebel.` *Azozon saw a dog, I think*, where only the dog is in doubt). It covers just the word it is written on. `yol` commands and `yom` requests.

**Meanings considered:**

1. *Write, maybe at night?*: the writing is asked for, and the time is a suggestion you may change. This is *open, not settled*, on that one word.
2. *Write, at night, I think*: the speaker can't remember what time was agreed. This fits when passing on someone else's order. In both, the listener learns that the time isn't fixed, so the two do no harm to each other.

**Best:** *do it, but this part is open*. Examples: `yol varuyol ?hanurul.` "Write, maybe at night?" `yom varal ?bazozon zawan.` "Please pay Azozon, perhaps, or whoever is right." Today the soft act word `yom` softens the whole request, and no taught way softens one part of it.

**Clashes:** On the whole command, `yol ? vowurol zawan.` *Walk, maybe?* comes close to `yom vowurol zawan.` The mark changes only the voice, so it is still a firm command said in an unsure way. That is less useful than the one-word form, and `yom` is better there. `yul zawan vowurol ?hanurul.` is *don't walk, at night at least*: here a listener can't tell whether the rest of the day is allowed.

**Rating:** strong on one word, because only that word is left open. The whole-command form is weaker, and so is the prohibition. It serves authentic choice: it shows the listener where they have a say.

## Enjoy yourself, don't get hurt

**Forms:** `yom thodetham blawan.`, `yol thodetham blawanx.`, `yul thobathum blawan.`, `yum thawethum blawan.`, `yom thawetham.` (entry untaught)

**Today:** The parser prints *request, [pleasure met, listener]*. As with the question, the reader puts the sake word outside the request, so nothing is requested. The solver has no rule for it.

**Parts:** `yom` requests and `yul` forbids. `thodetham blawan` is *that is a pleasure for you*, and `thobathum blawan` is *that harms your body*. A command without a verb is live: `yol guyulom.` is *Be careful!*

**Meanings considered:**

1. *Enjoy yourself!*, *Don't get hurt!*: the state in the sake word is what you ask for, as with `yol guyulom.`
2. *Do something that you will enjoy*: this asks for an act, which is left unsaid. It is close to the first, and the listener would do much the same.
3. *(Do it:) you'll enjoy it*: the sake word stays a remark, as in `yom vowurol zawan thodetham blawan.` (*Please walk; it's a pleasure for you*). Right after a request this guess is a real rival.

**Best:** *may this need of yours be met*, said as a request. Examples: `yalazun yom thodetham blawan.` "Alazun, enjoy yourself!" `yul thobathum blawan.` "Don't get hurt!" The ending works as well: `yom thodethar blawan.` is for a treat right now. Today you can hope for it, `theguyom thobatham blawan.` (*hopefully it does your body good*).

**Clashes:** `yom thodethem blawan.`, one vowel away, is advice, and is odd after a request. `yum thawethum blawan.` *please don't be hurt* asks someone not to feel a harm. That can sound like brushing it aside, so a page should warn about it. `yom thawetham.` *please do me good* is vague, because it doesn't say what to do.

**Rating:** possible, because the wish is natural but the remark reading is close when a request stands just before it. It gives the language warm everyday wishes that say which need they are for.

## Singling out a word under a no

**Forms:** `zahelan &dogozel vayebel vul.`, `&zahelan dogozel vayebel vul.`, `zahelan &hanurul varuyol vul.`, `yul zawan hanurul &vowurol.` (entry untaught)

**Today:** The parser prints *[see, not]* with the mark on the cat. The solver leaves the mark and answers *unknown*, even to *Does Ahelan see the cat?*. No page says how `&` and *not* go together.

**Parts:** `&` is *this one, not another*. `vul` after a verb denies the act (`vowurol vul` *does not walk*). To deny one part, the page on joins puts the *not* on that part: `zahelan dogozel dul vayebel.` *Ahelan sees something, but not a cat*.

**Meanings considered:**

1. *The cat is what Ahelan doesn't see*: `vul` denies the seeing, and `&` sets the cat apart from things that Ahelan does see.
2. *It isn't a cat that Ahelan sees (it's a dog)*: English stress often means this, so an English speaker may guess it. But `dul` already says it, and there the *not* sits where the page says it should.

**Best:** the first. Examples: `zahelan &dogozel vayebel vul.` "The cat, Ahelan doesn't see." `&zahelan dogozel vayebel vul.` "Ahelan doesn't see the cat, though others do." `zahelan &hanurul varuyol vul.` "At night, Ahelan doesn't write." Today only the plain `zahelan dogozel vayebel vul.` is taught, with no hint about the rest.

**Clashes:** The second guess is the clash. Both agree that Ahelan doesn't see the cat. They differ on the other things: under the first Ahelan sees some of them, and under the second Ahelan sees one in the cat's place. With the mark on the verb (`yul zawan hanurul &vowurol.` *Don't WALK at night*) the two guesses come out the same.

**Rating:** possible, because the parts point to one meaning but English habit points to the other. A page should set it beside `dul`. It serves honest claims, since it stops a denial from being heard as wider than it is.

## Not sure how you know

**Forms:** `zalazun ?thebam vudurul.`, `zalazun ?thevum vudurul.`, `zalazun ?thugem vudurul.` (entry untaught)

**Today:** The parser prints *?REPORTED*. The reader keeps the mark inside the how-you-know word. The solver leaves the word aside, and then no longer answers whether Alazun left. The tone page has no example on a how-you-know word.

**Parts:** `?` makes just its own word unsure. `thebam` is *I was told*, `thevum` is *I remember it*, and `thugem` is *I'm seeing it*. The ending says how good the evidence is (`thebar`: a rumor).

**Meanings considered:**

1. *I was told so, I think; I'm not sure that's how I know*: the doubt falls on the source, by the one-word rule.
2. *Alazun left, I think*: the doubt falls on the claim. A quick listener may hear this, because the word is about the whole claim. But the rule gives that meaning to `? zalazun thebam vudurul.` and to `zalazun thebam ?vudurul.`

**Best:** *the source is what I'm unsure of*. Examples: `zalazun ?thebam vudurul.` "Alazun left. Someone told me, I think." `zalazun ?thevum vudurul.` "Alazun left. I remember it, or I believe I do." Today the nearest is `zalazun thabem vudurul.`, a gut feeling. That claims you have no basis you can state, which is not the same as having lost track of it.

**Clashes:** `zalazun thebar vudurul.` says the source is weak. `?thebam` says you aren't sure there was a source of that kind. The two are easy to mix up and worth teaching together. On a want or a plan, `zuwen ?thalom vowurol.` works in the same way: *I want to walk, I think*.

**Rating:** possible, because doubt about the claim is a close second guess. It serves bias awareness well: people often forget whether they saw a thing or only heard about it, and this lets them say so.

## A call with a rising voice

**Forms:** `?yalazun.`, `?yalazun yel zawan vowurol.`, `?yagayun.`, `?yalazun ?yazozon.` (entry untaught)

**Today:** The parser prints *?call Alazun*. The reader keeps it as a call with a mark. The tone page says a mark can go on any word, but it explains `?` only for claims and questions, and a call is neither.

**Parts:** `yalazun.` calls Alazun. `?` is a raised voice, *open, not settled*, on that one word.

**Meanings considered:**

1. *Alazun? Is that you?*: what is open is whether you have the right person. This follows from `?zazozon vowurol.` (*Azozon, I think, walks*), where the doubt is about who.
2. *Alazun? Are you there?*, or *may I have a moment?*: what is open is whether the person hears you. In real life the same rising voice does both jobs.

**Best:** *Alazun? (is that you?)* Examples: at the door, `?yalazun.` "Alazun?" Before a question: `?yalazun yel zawan vowurol.` "Alazun, if that's you: are you walking?" Today you ask it in full: `yel zalazun gorel blawan.` *Are you Alazun?*

**Clashes:** The mark never changes the act, so this is still a call and not a question. The person may answer, but doesn't owe a *yes* or *no*. `yel zalazun gorel blawan.` is the real question. `? yalazun yel zawan vowurol.`, with a space, spreads the voice over the whole turn. None other found among `!yalazun`, `;yalazun` and `&yalazun`, which are a loud, a warm and a singling-out call.

**Rating:** possible, because *is that you?* and *are you there?* are equally natural. The situation usually settles it, so the page could give both.

## Also tried

- **How big the thanks is** (`wohalal thawetham.`, `wamezem thawethum blawan.`): *thank you so much*, *that hurt you a little*. This follows from the taught rule for feeling words (`wohalal thawethumoem.`), so it isn't counted here. It has no example on a plain sake word, and the thanks page would gain from one.
- **Thanks from a group** (`thawetham bluwenx.`, `thawetham blayan.`): *that meant a lot to us*, *that did you and me good*. It follows from the rule that the `bl-` word names whose sake it is. The page's line that a met word with a `bl-` person isn't your thanks needs an exception for *us*.
- **Other nouns after the sake word** (`thawetham blewal.`, `thuwatham blohahal.`, `thawetham blazurom.`): nothing. A present, a house or a day has no sake. A date there is already refused.
- **A guess or a source before sorry** (`thomam thawethum blawan.`, `theyom thawethum blawan.`): *that may have hurt you*, *I can tell that hurt you*. Both follow from the taught rules for these words.
- **Two sake words in one breath** (`thodetham thawethum blawan.`): both are about the same act, so it is *I enjoyed that, and it hurt you*, not *thanks, and sorry*. For two acts, use two sentences. It follows from the taught rule.
- **How often** (`wual thawetham.`, `wal thawethum blawan.`): *that always does me good*, *that never hurts you*. This belongs with how often a manner holds, in the restrictors report. `hual thawetham.` needs a sentence before it, and then `hual` belongs to that sentence.
- **A noun beside the sake word** (`zazozon thawetham.`, `thawetham zawan.`): the parser refuses both.
- **A mark on the closing join** (`zahelan zalazun &zal vowurol.`, `… ?zal …`): *both of them, not just one* follows from the rule for `&`. With `?`, it can't be told apart from *and maybe Alazun*, which `?zalazun` says better.
- **`&` on a how-you-know word** (`zalazun &thebam vudurul.`): *I was told it, I didn't see it*. It follows from the rule for `&`.
- **`&` standing alone** (`& zazozon vowurol.`, `zazozon & dodozel vayebel.`): it sets the whole stretch against another. It follows from the reach rule.
- **`&` on two words** (`&zazozon &dodozel vayebel.`): each word is set against others, one by one. Nothing new.
- **`%`, `;` or `!` on act words, answers, thanks and sorry** (`%yol`, `;yuol`, `%thawetham`): only the voice changes, as taught. A joking `%thawethum blawan.` takes the apology back, since `%` is *not meant literally*.
- **Marks on *not*, *always*, *never*, degree words, hooks, topic words, number words, spans and stand-ins** (`&vul`, `?hual`, `&welazem`, `?el`, `&xodozel`, `?derl`): each is the plain one-word rule.
- **Long stacks** (`?!%&;zazozon`): the parser takes all five marks at once. No listener could hear that many voices.
- **Marks at the end, inside a word, or alone** (`zazozon ?.`, `z!azozon`, `yel ?.`): the parser refuses them all.
