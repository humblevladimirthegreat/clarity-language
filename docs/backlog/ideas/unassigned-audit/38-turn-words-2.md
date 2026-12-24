# Unassigned forms: Turn words (`/y/`), part 2 of 2

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `waburom yaol`, `wuhuram yaol`, `welazem yaol`; `welazem yuol` | *sort of true*, *completely true*, *very true*; *very much not so* | strong |
| `yel waburom yaol` | *…, is that sort of right?* | strong |
| `yel yaol zazozon vowurol` | *Azozon walks, right?*, without having claimed it first | strong |
| `yel yael zazozon vowurol` | *okay if Azozon walks?* | strong |
| `welazem yael`, `wamezem yuel` | *very gladly*, *I'd slightly rather not* | possible |
| `wual yaol` | *yes, always* | possible |
| `welazem yel …`, `wuhuram yul …` | *I'm really asking: …*, *absolutely don't …* | possible |
| `yel yuol …`, `yel yuel …` | *or is it rather that …?*, *or would you rather …?* | possible |
| `yal yaol zazozon vowurol` | *surely Azozon walks* | possible |
| `yol yaol …`, `yol yael …` | *admit that …*, *say yes to …* | possible |
| `yul yaol …`, `yul yuel …` | *don't tell me that …*, *don't say no to …* | possible |
| `y(zalazun vezuvel) yol …` | *(Alazun is asleep:) do …*, a side comment on why you say it | possible |
| `y(zalazun vezuvel).`, `y(odoze).` | *(Alazun is asleep.)*, a remark that asks for no reply | possible |
| `glegol y[odoze].`, `glegol y<abc>.` | *The word "odoze"!* | possible |
| `glegon y[odoze].` | *The name "Odoze"!* (what a name) | possible |
| `glegon y@[azozon alazun].` | calling a name as it is written, as from a list | possible |
| `waburom yol …`, `wamezem yel …` | *I'm sort of telling you to …*, *a small question: …* | weak |
| `waburom yual` | *the question only half applies* | weak |
| `yel yoem …`, `yel yual …` | *would you rather not say whether …?*, *does it make no sense to ask whether …?* | weak |
| `welazem yoel` | no good meaning | none |
| `glegol y@<Sam>.` | no good meaning | none |
| `welazem glegol y[odoze].` | no good meaning | none |

**What the group shows.** Each of the three entries gives a reason, and each reason is only partly true.

- *"The polar word has its own strengths"* (entry 1). Its endings say how firmly you hold the answer: `yaom` is *I think so*. They do not say how far the claim is true. A degree word would say that.
- *"A body would be a second move in the same turn"* (entry 2). It need not be. `yaol zazozon vowurol.` is already one answer with its body. The act word in front can ask for that whole answer, or order it, or forbid it, as it already does with the bare polar word.
- *"Neither calls nor reacts"* (entry 3). This is true of an aside. It is not quite true of a mention, because you can react to a word as you can react to anything else.

The parser rejects every proposed form here. I checked the rest of each example with the form left out or replaced by its live neighbour.

## Yes and no with a degree word

**Forms:** `welazem yaol.` (entry `reserved.wOnActOrPolar`). The same kind, not listed there: the other five degree words, and `yuol`.

**Today:** The parser takes `yaol` as the start of a new turn and asks for a period before it (`turnMidSentence`). It was left open because the polar word "has its own strengths".

**Parts:** A degree word grades the word right after it: `welazem gonumul` is *very angry*. It already does this for a reaction (`welazem yemem.` *Truly amazing!*) and for a closed word (`welazem hual` *always, very much so*). `yaol` is *true*, and `yuol` is *false*.

**Meanings considered:**

1. *How far the claim is true*: `wuhuram` is *completely* and `waburom` is *sort of, in part*, so `wuhuram yaol` is *completely true* and `waburom yaol` is *sort of true*. This is what the degree words do everywhere else. Nothing speaks against it.
2. *How firmly you say it*: `welazem yaol` as an emphatic *yes!* At the strong end this lands in almost the same place. At the weak end it would repeat `yaom` (*I think so*), and a degree word never means *I think*.

**Best:** *how far the answer holds*. Example: `yel zahelan gonumul. waburom yaol.` "Is Ahelan angry?" "Sort of." Today you can say `waburom.` or `waburom gonumul.` when the question has an adjective. With a verb you say `yaol haburom.`, which is about the action, or `yaol yuol.` (*yes, but partly no*). There is no single way that fits every question. This serves honest claims: it makes a partial *yes* as easy to say as a full one.

**Clashes:** `!!yaol` and `yaol yaol` insist, which is about force and not about extent. `waburom.` alone after an adjective means nearly the same. `wamezem yaol` needs the rule that already holds for `wamezem hal`: the word it grades still stands, so it is *yes, slightly so*, not *hardly*. After an order, `yaol` is *will do*, and there `waburom yaol` would be *I'll sort of do it*, which still follows. Between two polar words (`yaol waburom yuol`) nothing may stand (D-31), and I leave that alone.

**Rating:** strong, because the degree word does its one taught job and the only rival guess gives nearly the same answer.

## A degree word inside a check-back

**Forms:** `yel waburom yaol.`, `yel wuhuram yaol.` (untaught; the row `reserved.wOnActOrPolar` covers them, but no entry lists them)

**Today:** Rejected with `turnMidSentence`, for the same reason.

**Parts:** `yel` before a polar word asks the listener for that answer: `yel yaol.` is *…, right?* The graded answer is the one from the section above.

**Meanings considered:**

1. *Is that sort of right?*: the check-back asks for the graded answer. It follows with no extra rule.
2. *Sort of asking whether it's right*: this would grade the asking, but the degree word stands after `yel`, not before it.

**Best:** *…, is that sort of right?* Example: `zahelan gonumul. yel waburom yaol.` "Ahelan is angry. Is that sort of right?" And `yel wuhuram yaol.` is *…, is that completely right?* Today `yel yaol yuol.` (*…, right? Or partly not?*) comes close. The page on check-backs says to name the answer you want to make easy to give. This one makes a partial correction easy, which helps against a leading question.

**Clashes:** None found. I checked `yel yaom.` (asks for *I think so*) and `yel yaor.` (asks for *for now*).

**Rating:** strong, if the section above is taken up, because it is only the sum of two rules.

## Asking for a yes, with the claim in the same turn

**Forms:** `yel yaol zazozon vowurol.` (entry `checkBackBody`), and the softer `yem yaol zazozon vowurol.`

**Today:** Rejected with `checkBackBody`. The reason is that the check-back asks about the sentence before it, and a body would be a second move.

**Parts:** `yaol zazozon vowurol.` is live: *Yes, Azozon walks.* So a polar word and its body are one answer. `yel` before a polar word asks the listener for that answer.

**Meanings considered:**

1. *Azozon walks, right?*: `yel` asks for the answer *yes, Azozon walks*. The body only says what the *yes* is about, as it does in a plain answer.
2. *Right? And does Azozon walk?*: a check-back on the sentence before, then a new question. This is the reading that the entry fears. It treats the body after a polar word as something new, and in an answer the body normally restates.

**Best:** *Azozon walks, right?*, as a question that expects *yes*. Example: `yel yaol zahelan vezuvel.` "Ahelan is asleep, right?" Today you say `zahelan vezuvel. yel yaol.` There the first sentence already claims that Ahelan is asleep. The reader confirms this: it records the claim, and then the question. The new form claims nothing before the listener has answered. That is the more honest shape when you only suppose it. It would also be the partner of `yel yul …` (*You're not leaving, are you?*), which hopes for *no*.

**Clashes:** `yel yal zazozon vowurol.` is one vowel away, and it is the quiz: *you* know the answer, and the listener says it. The two would be easy to mix up by ear, though both expect a certain answer. `yel yaol. zazozon vowurol.` differs only by the rest of the period, and `yaol. zazozon vowurol.` against `yaol zazozon vowurol.` is already such a pair. Two things would need a line on the page:

- With `zar` in the body, `zar` must mean *someone*, as in an answer. It cannot be a blank, since *yes* does not fill one.
- A polar word now needs a sentence before it (`linkerNoSentence`). Here the body would have to stand in for that sentence when the turn opens a conversation.

**Rating:** strong, because it is a live answer with a live question word in front, and the English tag question says the same thing.

## Asking whether something is okay

**Forms:** `zazozon vowurol. yel yael zazozon vowurol.` (entry `checkBackBody`), and the same with no sentence before it

**Today:** Rejected with `checkBackBody`, for the same reason.

**Parts:** `yael` takes up an option: *sure*. `yom vowurol zayan. yael vowurol zayan.` is live: *Let's walk. Sure, let's walk.* `yel yael.` after a request is *…, okay?*

**Meanings considered:**

1. *Okay if Azozon walks?*: `yel` asks for the answer *sure*, and the body names the option.
2. *Is it so that Azozon walks?*: this is what `yaol` is for. `yael` always answers an offer, so this guess loses.

**Best:** *okay if …?* Example: `yel yael zuwen dawan vayebel.` "Okay if I look at you?" The listed form is then "Azozon walks. Is it okay with you that Azozon walks?" Today you say `yom vudurul zayan. yel yael.` (*Let's leave, okay?*), which makes the request first. You can also say `yem zuwen dawan vayebel hwudam.`, which asks whether they consent. The new form puts no request on the table before the *sure*. It serves consent and authentic choice, because the easy answer is named and nothing has been asked of the listener yet.

**Clashes:** `yel yaol …` asks whether it is true, and this asks whether it is welcome. That is the split between `yaol` and `yael` that the pages already teach. `yol yel vowurol zawan.` is a request, and a listener must do something in reply. None found otherwise.

**Rating:** strong, because *sure* plus a body plus a question word can hardly be read another way.

## How gladly you take or refuse an offer

**Forms:** `welazem yael.`, `wamezem yuel.` (untaught; the row `reserved.wOnActOrPolar` covers them, but no entry lists them)

**Today:** Rejected with `turnMidSentence`.

**Parts:** The degree words as above. `yael` takes up an option (*sure*), and `yuel` turns it down (*not that*).

**Meanings considered:**

1. *How willing you are*: `welazem yael` is *very gladly*, and `wamezem yuel` is *I'd slightly rather not*.
2. *How much of the offer you take*: `waburom yael` as *I'll take part of it*. For `waburom`, which means *in part*, this guess is just as good.
3. *How sure you are*: this comes only from the English word *sure*. `yael` has nothing to do with certainty.

**Best:** *how willing you are*. Example: `yom vudurul zayan. wamezem yuel.` "Let's leave." "I'd slightly rather not." Today `!!yael` says *Absolutely!*, and `yuem` is a casual *nah*. No short answer shows a small reluctance. Naming one early helps consent, since people often hide a mild *no*.

**Clashes:** `yaem` (*okay*) and `yuem` (*nah*) grade how firmly you answer. *Mildly willing* and *softly said* are close to each other in practice.

**Rating:** possible, because the strong end is clear, but for `waburom` *half willing* and *half of it* compete.

## Always yes

**Forms:** `wual yaol.`, `wal yaol.` (untaught; the row `reserved.wOnActOrPolar` covers any `/w/` word)

**Today:** Rejected with `turnMidSentence`.

**Parts:** `wual` is *always* and `wal` is *never* before a describing word: `wual gelazem` is *always big*. The parser also takes `wual yemem.` before a reaction.

**Meanings considered:**

1. *Always true*, *never true*: the claim holds every time, or at no time.
2. *I always say yes*: about your answers and not about the claim. It is a joke at best.

**Best:** *yes, always*. Example: `yel zodozel guzemel. wual yaol.` "Is the dog sleepy?" "Always." Today you say `yaol hual.`, or `wual guzemel.` with the adjective said again.

**Clashes:** `wal yaol` (*never true*) sounds as if it opens with *yes* and yet denies. `yaol hal.` has the same trouble today. A listener who misses the short `wal` hears the opposite answer. `yuol.` or `hal.` is safer.

**Rating:** possible, because `wual yaol` is clear and `wal yaol` is a trap for the ear.

## A strong degree word on the act

**Forms:** `welazem yel zazozon vowurol.` (entry `reserved.wOnActOrPolar`), and the same with `wohalal` or `wuhuram`, and before `yal`, `yol` and `yul`

**Today:** Rejected with `turnMidSentence`. The reason is that firm and soft already grade the act.

**Parts:** `yel` is the question word and `yul` is *don't*. The degree word grades the word right after it.

**Meanings considered:**

1. *Very much this act*: *I'm really asking*, *absolutely don't*. This comes from the parts.
2. *The first word of the body, graded*: *Does Azozon really walk?* English *really* can do this, but here `welazem` stands before `yel`, so it should not reach past it.

**Best:** *I'm really asking*, *absolutely don't*. Examples: `welazem yel zawan vudurul.` "I'm really asking: are you leaving?" `wuhuram yul vudurul.` "Do not leave under any circumstances." Today you double the act word: `yel yel zawan vudurul.`, `yul yul vudurul.` The page keeps a separate way to insist for each kind of turn word, and this would blur that tidy table.

**Clashes:** The endings do not get in the way. `-l`, `-m` and `-r` say whether you stand behind the act, offer it, or hold it for now, and none of them means *very*. `yel` with `welazem` later in the sentence grades that later word. After an adjective question, `welazem.` is a whole reply (*very*), so only the rest of the period separates `welazem. yel …` from `welazem yel …`.

**Rating:** possible, because the meaning is easy to guess, but an act is not a quality that comes in amounts, and a doubled act word says it already.

## Asking for a correction, with the correction named

**Forms:** `yel yuol …`, `yel yuel …` (untaught; the row `checkBackBody` covers them, but no entry lists them)

**Today:** Rejected with `checkBackBody`.

**Parts:** After `yuol` the body is what you hold yourself. The page gives `yuol zalazun vehohel` *No, Alazun is sitting*. `yel yuol.` after a claim is *…, or am I wrong?*

**Meanings considered:**

1. *Or is it rather that …?*: `yel` asks for the answer *no, Alazun is sitting*. This follows the live rule.
2. *It isn't so that Alazun is sitting, is it?*: the body as the thing denied. This is how English would lead you to take it. By the live rule that needs `vul` in the body.

**Best:** *or is it rather that …?* Example: `zalazun vezuvel. yel yuol zalazun vehohel.` "Alazun is asleep. Or am I wrong, and Alazun is sitting?" With `yuel`: `yom vudurul zayan. yel yuel vehohel zayan.` "Let's leave. Or would you rather we sit?" Today you say `zalazun vezuvel. yel yuol. yel zalazun vehohel.` in three turns. The form serves bias awareness: you put forward the other possibility against your own claim.

**Clashes:** `yel yul …` hopes for *no* and is one vowel away. `yel yul zalazun vehohel.` is *Alazun isn't sitting, is Alazun?*, which leans the other way. That is a real risk by ear.

**Rating:** possible, because the live rule gives the first meaning, but a learner who has not met that rule would lean to the second.

## Stating the yes yourself

**Forms:** `yal yaol zazozon vowurol.` (entry `checkBackBody`)

**Today:** Rejected with `checkBackBody`.

**Parts:** `yal` states. `zazozon vowurol. yal yaol.` is live and means *Azozon walks. Surely that's true.*

**Meanings considered:**

1. *Surely Azozon walks*: the live check-back and its claim, drawn together into one turn.
2. *Yes, Azozon walks*: the plain answer `yaol zazozon vowurol.` with its `yal` written out. The page says `yal` is usually left out, so a learner may well think this. The page also says that a polar word before a body takes no `yal`.

**Best:** *surely …* Example: `yal yaol zahelan vezuvel.` "Surely Ahelan is asleep." Today you say `zahelan vezuvel. yal yaol.`, or `yal yal zahelan vezuvel.` (*I'm telling you, Ahelan is asleep*).

**Clashes:** `yal yal …` insists, and it is one vowel away with nearly the same sense. English *surely* often means *I suppose so*, but this form would mean full backing.

**Rating:** possible, because the live check-back supports it, but the rival *yes, …* is close.

## Ordering a yes

**Forms:** `yol yael zazozon vowurol.` (entry `checkBackBody`). The same kind, not listed there: `yol yaol …`, `yol yuol …`.

**Today:** Rejected with `checkBackBody`.

**Parts:** `yol` commands. `yom vowurol zayan. yol yael.` is live: *Let's walk. Say yes!* The body is the content of the answer.

**Meanings considered:**

1. *Say yes to …*, *admit that …*: you order the answer, and the body says what it is about. This follows from the live check-back.
2. *Go ahead and walk*: an order that sounds like *sure*, read as two stacked act words are (the second says how it sounds). `yael` is not an act word, but the pattern looks the same.

**Best:** `yol yael …` is *say yes to …*, and `yol yaol …` is *admit that …* Examples: `yol yaol zazozon varozum.` "Admit it: Azozon steals." `yol yuol zazozon varozum vul.` "Say it isn't so, that Azozon steals!" The listed form is then *Say you're fine with Azozon walking!* Today you need the claim first: `zazozon varozum. yol yaol.` The two-turn form makes the claim yourself, and this one demands it from the listener.

**Clashes:** If the listener misses `yael`, `yol yael vowurol zayan.` becomes `yol vowurol zayan.`, an order to walk. So an order to *agree* could turn into an order to *act*. The taught order for `yol` (verb first) should not apply here, because the body is the answer and not the order. Demanding a *yes* works against free choice. But the form says openly that it is a demand, and the live `yol yael.` already does so.

**Rating:** possible, because the meaning follows, but the second guess is a fair one and a missed word changes what is ordered.

## Forbidding a yes or a no

**Forms:** `yul yaol …`, `yul yuel …` (untaught; the row `checkBackBody` covers them, but no entry lists them)

**Today:** Rejected with `checkBackBody`.

**Parts:** `yul` forbids. `yom vowurol zayan. yul yuel.` is live: *Let's walk. Don't say no.*

**Meanings considered:**

1. *Don't say that …*: the listener must not give the answer *yes, Azozon steals*. This is the literal sum.
2. *Don't tell me …!*, as English uses it when you fear that something is true. This is an extra step, but it is an easy one, since you say it for the same reason.

**Best:** *don't tell me that …* Examples: `yul yaol zazozon varozum.` "Don't tell me Azozon steals." `yul yuel vudurul zayan.` "Don't say no to leaving." Today you say `zazozon varozum. yul yaol.`, which first claims the very thing you hope is false. The new form avoids that false claim.

**Clashes:** `yul yal zazozon varozum.` is one vowel away, and it is a house rule: *Azozon does not steal here.* If `yul` is missed, what is left is *Yes, Azozon steals*. That is wrong, but it is a statement and never an order, which is the safety that D-44 asks for.

**Rating:** possible, because the literal sense is plain, but the everyday sense needs the English habit.

## A side comment before the act

**Forms:** `y(zalazun vezuvel) yol …` (untaught; the entry `ySpanType` lists only the aside alone)

**Today:** Rejected with `ySpanType`. The page says an aside does not call or react. With `th(…)` in the same place the sentence is rejected too (`turnMidSentence`), so no aside can stand before an act word.

**Parts:** `(…)` is a side comment that you can drop. The role letter says what it comments on: `g(…)` the noun, `h(…)` the action, `th(…)` the whole sentence. `/y/` is the letter of the turn, that is, of the move you make by speaking.

**Meanings considered:**

1. *A comment on the move itself*: why you ask, or why you order this. It carries the table of asides on by one row.
2. *A reaction in your own words*: *Alazun's asleep!* Under `/y/` a span is a call or a reaction, so this guess is close. In most sentences the two come to the same.

**Best:** *a side comment on why you say this*. Examples: `y(zalazun vezuvel) yol vezuyol hugowul zawan.` "(Alazun is asleep.) Speak quietly." `y(zuwen vogozem) yel zawan vudurul.` "(I'm just curious.) Are you leaving?" Today you put `th(…)` later in the sentence: `yel zawan vudurul th(zuwen vogozem).` The listener then hears the reason only after the question. Saying your reason first is good for honest questions.

**Clashes:** `th(…)` already covers *why you say it*, so the two overlap. The aside keeps its own act word, as every aside does. `y[zalazun vezuvel].` in square brackets is live and says those exact words as an exclamation. So `y(…)` and `y[…]` would differ by the brackets alone, and nothing marks that aloud. Dropping the aside leaves the sentence the same, as it should.

**Rating:** possible, because the pattern of letters gives it, but the page on `/y/` spans suggests a reaction just as strongly.

## An aside as a whole turn

**Forms:** `y(odoze).`, `y(zalazun vezuvel).` (entry `ySpanType`)

**Today:** Rejected with `ySpanType`. The nearest live form is `th(zalazun vezuvel).`, which needs a sentence before it (`zazozon vowurol. th(zalazun vezuvel).`) and then comments on that sentence. With nothing before it, it is rejected. Brackets with no letter do not parse.

**Parts:** `(…)` is a droppable remark. Nobody answers a question inside one. A turn may be *talking only to yourself* (`speech-moves.md`).

**Meanings considered:**

1. *A remark on the side, as a turn of its own*: said half to yourself, with no reply owed. A turn that is an aside is just this, and English uses the word in the same way for an actor's aside.
2. *A reaction in your own words*: *Alazun's asleep!* It is as close here as above.

**Best:** *a remark that asks for no reply*. Examples: `y(zalazun vezuvel).` "(Alazun is asleep.)" `y(yel zalazun vezuvel).` "(Is Alazun asleep, I wonder?)" `y(odoze).` "(A dog.)" Today you say `zalazun vezuvel.` as a full claim to the listener, or `yal yem zalazun vezuvel.` for idle wondering, where you already hold the answer. A person who thinks aloud without holding the answer can only hang `th(yel …)` on some other sentence.

**Clashes:** After a sentence, `th(…)` alone is a comment on that sentence, and `y(…)` alone would be a remark on anything at all, so the two are close there. `y[odoze].` says the word *odoze* itself as an exclamation, and `yodozel.` is *A dog!* By ear only the voice separates `y(odoze)` from `y[odoze]`. A `yaol.` in the next turn would have to skip the aside and answer the sentence before it. That follows from the rule that an aside can be dropped.

**Rating:** possible, because *an aside as a turn* explains itself, but the reaction guess stays close.

## Reacting to a word

**Forms:** `glegol y[odoze].`, `glegol y<abc>.` (entry `ySpanType`)

**Today:** Rejected with `ySpanType`. The page says that "a call or a reaction is not about a spelling".

**Parts:** `glegol` before a span means *the word, as spelled*: `glegol z[odoze] gamezem.` is *The word "odoze" is small.* A noun under `/y/` on `-l` exclaims that thing: `yodozel.` is *A dog!*

**Meanings considered:**

1. *The word "odoze"!*: you exclaim the word as you might exclaim a dog. You have spotted it, or it strikes you.
2. *O-D-O-Z-E!*: spelling the word aloud. The marker does mean *letters*. But `glegol z[odoze]` never means *spell it*, so this guess is weaker.

**Best:** *The word "odoze"!* Example: `zahelan d[odoze] vezuyol. glegol y[odoze].` "Ahelan said 'dog'. That word!" Today you must make a claim about it: `glegol z[odoze] gahelam.` *The word "odoze" is beautiful.* The reason given is not quite right: you can react to a word as to anything else.

**Clashes:** `y[odoze].` *uses* the word as your exclamation, and the new form *points at* the word. That is the same difference as with and without `glegol` under `/z/`. `glegol yodozel.` is live and is *A dog with letters on it!* The new form does not say whether you like the word, just as `yodozel` does not say whether you like the dog.

**Rating:** possible, because the parts add up cleanly, but spelling aloud is a second guess and few people would need the form.

## Reacting to a name

**Forms:** `glegon y[odoze].` (entry `ySpanType`)

**Today:** Rejected with `ySpanType`, for the same reason.

**Parts:** `glegon` before a span means *the name, as spelled*: `zazozon glegon d[onuren] vegugum.` is *Azozon dislikes the name "onuren".* With no `@`, a `/y/` span is a reaction and not a call.

**Meanings considered:**

1. *The name "Odoze"!*, as in *What a name!* It is the partner of the form above.
2. *Odoze!*, calling someone. The `-n` of `glegon` may suggest it, since `-n` under `/y/` calls. But a span calls with `@`, and there is none here.

**Best:** *What a name!* Example: `glegon y[azozon alazun].` "The name 'Azozon Alazun'!" (on hearing what a baby will be called). Today you say `glegon z[azozon alazun] gahelam.` *The name "Azozon Alazun" is beautiful.*

**Clashes:** `y@[azozon alazun].` calls the person. A listener who hears no brackets gets `glegon` and then the name, and may take it for a call. In speech the `@` has to be said as a word for the two to stay apart.

**Rating:** possible, because it follows from the parts, but the call is a near guess, above all by ear.

## Calling a name as it is written

**Forms:** `glegon y@[azozon alazun].` (entry `ySpanType`)

**Today:** Rejected with `ySpanType`.

**Parts:** `y@[…]` calls the person of that name. `glegon` says that the span is a name as spelled.

**Meanings considered:**

1. *Whoever has this written name*: you read it off a list, as in a waiting room, and you know only the letters. The call is still a call, and the marker adds that you go by the spelling.
2. *You with the name!*, a remark on the name while you call. `glolamam y@[azozon alazun].` is live as *Dear Azozon Alazun!*, so an adjective there describes the person called.
3. No meaning, since you call a person and not a spelling. This is the page's own view.

**Best:** *calling a name as it is written*. Example: `glegon y@<Sam>.` "Is there a 'Sam' here? That's what it says." Today you say `y@<Sam>.`, or `y~@<Sam>.` for a name you aren't sure of.

**Clashes:** `y~@<Sam>` is about a name you may have wrong. Here the letters are exact, and only the person is unknown. The two are easy to confuse. The parser accepts `glegon z@[azozon alazun] vowurol.`, where a name as spelled would be walking. No page says what a marker does before `@`, so that would have to be settled first.

**Rating:** possible, because the use is real and the parts allow it, but `@` (the person) and `glegon` (only the name) pull against each other.

## A weak degree word on the act

**Forms:** `waburom yol …`, `wamezem yel …`, `wadowem yal …` (untaught; the row `reserved.wOnActOrPolar` covers them, but the entry lists only `welazem`)

**Today:** Rejected with `turnMidSentence`.

**Parts:** `waburom` is *sort of*, `wamezem` is *slightly*, and `wadowem` is *fairly*. The act word is as above.

**Meanings considered:**

1. *Only half this act*: *I'm sort of telling you to leave.*
2. *A small one*: *Just a small question.* This is about the size of what you ask.
3. *Said softly*: this is what `yom` and `yem` do.

**Best:** *only half this act*, for `waburom` alone. Example: `waburom yol vudurul zawan.` "I'm sort of telling you to leave." Today you say `yom vudurul zawan.` (a request), or a stack such as `yol yem …`, which says exactly which act is real and which is only the sound.

**Clashes:** The three guesses really compete. The first is also a cost to clarity. Ageben makes the speaker say whether the listener is free to refuse (`yom`) or not (`yol`), and a half order hides that.

**Rating:** weak, because the guesses split and the best of them blurs whether the listener may say no.

## The question half applies

**Forms:** `waburom yual.`, `wuhuram yual.` (untaught; the row `reserved.wOnActOrPolar` covers them)

**Today:** Rejected with `turnMidSentence`.

**Parts:** `yual` rejects what the question takes for granted. `waburom` is *in part*.

**Meanings considered:**

1. *The question only half applies*: part of what it assumes is false.
2. *I half reject the question*: my doubt, and not a fault in the question. `yuam` (*it's more complicated than that*) already stands there.

**Best:** *the question only half applies*. Example: `yel zazozon vowurol ul blohahal. waburom yual.` "Did Azozon walk away from the house?" "That's only half the right question." (Azozon was in the garden.) Today you say `yuam.`

**Clashes:** `yuam` is so near that few would feel the difference. A thing that is taken for granted mostly holds or fails, so grading it is seldom needed. `wuhuram yual` (*doesn't apply at all*) is clearer, but it adds only force.

**Rating:** weak, because it can be worked out but says little that `yual` and `yuam` do not.

## Offering a pass on a question

**Forms:** `yel yoem …`, `yel yual …` (untaught; the row `checkBackBody` covers them, but no entry lists them)

**Today:** Rejected with `checkBackBody`.

**Parts:** `yoem` is *I'd rather not say*, and `yual` is *the question doesn't apply*. `yel zalazun vezuvel. yel yoem.` is live: *Is Alazun asleep, or would you rather not say?*

**Meanings considered:**

1. *Would you rather not say whether …?*, *does it make no sense to ask whether …?*: the body is the question that they may pass on.
2. *Would you rather not say, and …?*: the body as part of the answer. In a live answer it is a claim: the reader takes the body after `yoem` as something the speaker states.

**Best:** *would you rather not say whether …?* Example: `yel yoem zalazun vezuvel.` "Would you rather not say whether Alazun is asleep?" Today the live two-turn form says it well.

**Clashes:** The first meaning breaks the pattern of the other sections, where the body is what the answer says. *I'd rather not say* cannot say *Alazun is asleep* as well.

**Rating:** weak, because the useful meaning needs a rule of its own and the two-turn form already works.

## Declining to answer, by degree

**Forms:** `welazem yoel.`, `wamezem yoel.` (untaught; the row `reserved.wOnActOrPolar` covers them)

**Today:** Rejected with `turnMidSentence`.

**Parts:** `yoel` declines to answer. The degree word says how far something holds.

**Meanings considered:**

1. *I'm very unwilling to answer*: but `yoel` and `yoem` already run from *I won't* to *I'd rather not*, and the degree word would grade that same thing.
2. *I'll answer only in part*: a good thing to be able to say, but `wamezem yoel` would then mean *I mostly do answer*. Nobody would guess that.

**Best:** no good meaning.

**Clashes:** The two guesses for the weak words point in opposite directions, to a mild refusal and to a nearly full answer.

**Rating:** none, because you either answer or you don't, and the softness of a refusal already has its own endings.

## A word marker on a call

**Forms:** `glegol y@<Sam>.` (entry `ySpanType`)

**Today:** Rejected with `ySpanType`.

**Parts:** `glegol` says *this is an ordinary word as spelled*. `@` says *this is a name*, and under `/y/` it calls the person.

**Meanings considered:**

1. *You with "Sam" written on you!*: `glegol yalazun.` is live as *Alazun with letters on!* But before a span the marker always means the spelling, never *lettered*.
2. The same as `glegon y@<Sam>.`: then the ending `-l` would be a mistake for `-n`.

**Best:** no good meaning.

**Clashes:** `glegol` and `glegon` exist to separate a word from a name, and this form says both at once. The parser does accept `glegol z@[azozon alazun] vowurol.`, but no page gives it a meaning either.

**Rating:** none, because its two marks contradict each other.

## A degree word on the word marker

**Forms:** `welazem glegol y[odoze].` (entry `ySpanType`)

**Today:** Rejected with `ySpanType`. Under `/z/` the parser accepts it (`welazem glegol z[odoze] gamezem.`) and prints *very* on the marker, but no page says what that means.

**Parts:** A degree word before a `gl-` adjective grades that adjective: `welazem glugomam yuburol.` is *A very happy birthday!* Before a span, `glegol` is a marker and not a quality.

**Meanings considered:**

1. *The very word "odoze"!*: this rests on an English double sense of *very*. `welazem` has only the sense of degree.
2. *Exactly as spelled*: a cite with no mark is already exact, and `~` says *roughly*.
3. *Truly, that word!*: this would grade the reaction, but `welazem` stands before `glegol` and grades that.

**Best:** no good meaning.

**Clashes:** Before an ordinary noun the same two words mean *very lettered* (`welazem glegol zodozel vowurol.`, *a dog covered in letters walks*). A listener would wait for a noun.

**Rating:** none, because a span is either meant as spelling or it is not, so there is nothing to grade.
