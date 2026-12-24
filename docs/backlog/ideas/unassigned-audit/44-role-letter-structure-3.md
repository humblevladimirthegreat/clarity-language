# Unassigned forms: Role-letter structure, part 3 of 4

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yel zar vuguyol. zalazun thodetham.` | *"Who's cooking?" "Alazun, and that's a pleasure to me."* | strong |
| `yel zar vozuyel. yol azozon.` (`yom`, `yor`) | *"Who's singing?" "Let it be Azozon!"* (*"Azozon, please."*, *"Azozon, for now."*) | strong |
| `yom ozemem.`, `yol owurol.` | *Silence, please.*, *Walking!* | strong |
| `yom ogudal.`, `yol azozon.` (opening a talk) | *Coffee, please.*, *Azozon!* (get or choose Azozon) | possible |
| `zazozon hogugem dodozel } vayebel.` | *Azozon sees what is possibly a dog.* | possible |
| `yol varal bazozon. yol alazun.` | *"Pay Azozon." "Let it be Alazun."* | weak |
| `zazozon vehohel xan zalazun vowurol xel zahelan veruvol }.` | *Azozon sits, and then Alazun walks or Ahelan runs.* | weak |
| `zalazun thudathumum.` (opening a talk) | no good meaning | none |
| `zazozon zalazun zal } zam vowurol.` | no good meaning | none |
| `zazozon { hogugem dodozel } vayebel } .` | no good meaning | none |
| `zazozon vowurol } .`, `}` | no good meaning | none |

**What the group shows.** One spelling can be a different form in a different place. `zalazun thudathumum.` and `yol azozon.` are listed with nothing before them. After a question, both have a clear meaning. So I treat *opening a talk* and *after another sentence* as separate kinds.

- *"No claim and no short reply"* (entry 1) is true only when nothing comes before. The page on short replies says that a sentence with no verb adds its words to the sentence before, and it names stance words as words that can be added (`fill-ask-jobs.md`). The parser refuses the reply all the same.
- *"A bare noun does not name the action"* (entry 2) holds for *coffee*. It does not hold for *walk* or *silence*. After a question it does not matter, because the question names the action.
- *"The page teaches braces only as a pair"* (entry 3) is true. In one case, though, the other rules leave only one place for the missing `{`.

I found no decision in `design-decisions.md` or in `docs/backlog/rejected/` that turned any of these meanings down. D-81 is the closest: it refuses a short reply with no sentence before it, because the listener would have to guess the event. It bears on the first *none* below.

## A noun and a feeling word, as a reply

**Forms:** `zalazun thudathumum.` after another sentence (entry 1, row `reserved.feelingNounNoVerb`). The same kind with another role letter, `dodozel thawethamam.`; with a hook, `el blohahal thawethamam.`; with a plain sake word, `zalazun thodetham.`; and with the feeling word first, `thawethamam zalazun.`

**Today:** Rejected everywhere, even right after a question. The row says there is no short reply here.

**Parts:** `zalazun` alone is a live reply: `yel zar vuguyol. zalazun.` is *"Who's cooking?" "Alazun."* The reply brings back the verb from the question. A feeling word or sake word on `/th/` beside a clause says how you stand toward its event: `zalazun vowurol thawethamam.` is *I'm moved that Alazun walks, and I want to stay in it.* Replies already do both jobs at once with other words:
- `yel zar vuguyol. zalazun thevemem.` is *"Alazun, but I doubt it."* A noun with another `/th/` word is accepted.
- `yel har zahelan vowurol. hanurul thawethamam.` is *"At night, and I'm moved by that."* A feeling word with an `/h/` word is accepted.

Only a noun together with a feeling word or sake word is shut out.

**Meanings considered:**
1. *Alazun, and here is how I feel about that*: the reply brings back the verb, and the feeling is about the whole event. Nothing speaks against it.
2. *Alazun, and that is how Alazun feels*: this is an English habit, where the feeling belongs to the subject. In Ageben a `/th/` word is the speaker's own, and the page on feelings warns against this reading.

**Best:** *Alazun, and here is how I feel about that.* Example: `yel zar vuguyol. zalazun thodetham.` "Who's cooking?" "Alazun, and that's a pleasure to me." A second: `yel zar vuguyol. zalazun thudathumum.` "Who's cooking?" "Alazun. Something is off for me, and I want to get away." Today you repeat the verb: `zalazun vuguyol thodetham.` You can also use two sentences, `yal alazun. thodetham.`, but then the feeling word stands alone and is no longer tied to the cooking.

After a statement it corrects and adds the feeling: `zahelan vowurol. zalazun thawethamam.` is *"Ahelan walks." "No, Alazun, and I'm moved by it."*

**Clashes:** None that breaks it.
- `yalazun thawetham.` is *Thank you, Alazun.* It is one letter away from `zalazun thawetham.` A slip gives an answer about Alazun in place of thanks to her. The same two letters already separate `yalazun.` and `zalazun.`
- `zalazun gawethamam.` puts the feeling on Alazun herself and says she is yours. `zalazun wawethamam goyom.` puts it on Alazun without saying so. Both have another first letter and keep their meaning.
- `zalazun vuzuvem thudathumum.` is about Alazun's being here. It has its own verb.

**Rating:** strong, because it only lets two live rules work together. It is also useful: an answer can carry thanks or unease in one breath, and the feeling stays marked as the speaker's own.

## A command word and one noun, after a question

**Forms:** `yol azozon.` after a question that leaves a blank or offers a choice (entry 2, row `citationTurn`); also `yom azozon.`, `yor azozon.`, and with a call, `yalazun yol azozon.`

**Today:** Rejected. The reason given is that a bare noun does not name the action.

**Parts:** A noun with no role letter fills the blank of the question before it, so the action is already known. `yul` in the same place is live: `yel zar vowurol. yul azozon.` is *"Who walks?" "Not Azozon!"* The page explains it as *don't let it be this one*, a wish that claims nothing and leaves the blank open. `yol` is the opposite of `yul` everywhere else: `yol vowurol.` is *Walk!* and `yul vowurol.` is *Don't walk.* `-m` leaves the other person free (`yom`), and `-r` is for now (`yor`).

**Meanings considered:**
1. *Let it be this one!*: the exact opposite of `yul azozon.` It is a wish or a choice, and it claims nothing.
2. *Azozon, do it!*: an order to Azozon. But you speak to a person with a call, `yazozon yol vozuyel.` An order with no call goes to the listener.

**Best:** *Let it be this one!* Example: `yel zar vozuyel. yol azozon.` "Who's singing?" "Let it be Azozon!" With the soft word: `yel zar vuguyol. yom uwen.` "Who's cooking?" "Me, please!" After a choice: `yel zazozon zahelan zel vozuyel. yom azozon.` "Is Azozon singing, or Ahelan?" "Azozon, please." Today you need the verb: `yom zazozon vozuyel.`

**Clashes:** None found.
- `yal azozon.` answers the question. `yol azozon.` only wishes, so the blank stays open. The page draws the same line for `yul`.
- `yel azozon.` offers a guess. The vowel tells them apart.
- `yol zazozon.`, with the role letter, is accepted today in the same place. The reader takes it as a command about Azozon and leaves its verb open. It would mean the same.

**Rating:** strong, because a learner who knows `yul azozon.` can work it out by swapping one vowel. It also keeps a wish apart from an answer, which serves honest claims, and `yom` lets you put a wish without pressing.

## A command word and one word for an action or a state

**Forms:** `yol owurol.`, `yom ozemem.` (entry 2, row `citationTurn`; the entry lists only a name)

**Today:** Rejected with the same reason, that a bare noun does not name the action. Here the word does name it.

**Parts:** `owurol` is *walk*, and `ozemem` is *silence*. With `yul`, both are live as notices: `yul owurol.` is *No walking!* and `yul ozemem.` is *No silence!* The page gives `yul odozel.` as *No dogs!* `yol` and `yom` ask for what `yul` forbids.

**Meanings considered:**
1. *Walking!*, *Silence, please*: let there be this. It asks everyone at once and names no one who must do it.
2. *I want a walk*: a wish for yourself. It is possible in English, but a command word asks for something to happen.

**Best:** *Let there be this.* Example: `yom ozemem.` "Silence, please." A second: `yul eruvol. yol owurol.` "No running! Walking!" Today you use the verb: `yom vozemem.` and `yol vowurol.`

**Clashes:** The nearest neighbours are those verb forms, one letter away: `yol vowurol.` *Walk!* They ask for the same thing, so a dropped `v` does no harm. There is a small difference: the verb tells the listener to do it, and the bare word puts up a rule for the whole room.

**Rating:** strong, because English does the same, the opposite is live, and the reason for leaving it open does not apply to these words.

## A command word and one thing or person, opening a talk

**Forms:** `yol azozon.`, `yol ogudal.`, `yom ogudal.` with no question before them (entry 2, row `citationTurn`); with a call, `yalazun yom ogudal.`

**Today:** Rejected. The page gives the reason: *coffee* could mean *bring me coffee*, *make coffee* or *I want coffee*.

**Parts:** `ogudal` is *coffee*. `yul ogudal.` is live, on the model of *No dogs!*: whatever someone would do with it, they should not. The opposite is *see to it that there is coffee*.

**Meanings considered:**
1. *Coffee, please*: see to it, in whatever way fits here. It follows from `yul ogudal.`
2. *Bring it*, *make it*, *choose it*: one named action. Nothing in the form picks between them.

**Best:** *Coffee, please.* Example: `yalazun yom ogudal.` "Alazun, coffee, please." With a name, `yol azozon.` is *Azozon!*, as in *get Azozon* or *choose Azozon*. Today you name the act with a verb.

**Clashes:** No other form is taken over, but there is a real cost. `yul ogudal.` forbids every act with coffee, so the listener does not need to know which one you had in mind. A request needs one act, and here the listener must guess it. The page is right about that. Two things weigh against the page:
- The three guesses nearly always end the same way, with coffee in front of you.
- `yom dogudal.`, with the object letter, is accepted today, and it names no action either. The parser refuses the gap in one form and allows it in the other.

With a person's name the guess is harder. `yol azozon.` could be *call Azozon*, *choose Azozon* or, for an English speaker, *Azozon, do it!*

**Rating:** possible. *Coffee, please* is clear at a table or a counter, and a name or an unusual thing leaves the listener guessing.

## A command word and one noun, after another command

**Forms:** `yol vowurol. yol azozon.`, `yol varal bazozon. yol alazun.` (entry 2, row `citationTurn`; *untaught* in this place)

**Today:** Rejected.

**Parts:** After a question, a noun with no role letter takes its role from the blank. After a command there is no blank. `yol varal bazozon. yul alazun.` is live, and the page reads `yul` there as being about the thing itself: whatever someone would do with it, they should not.

**Meanings considered:**
1. *Let it be Alazun you pay*: the new noun takes the place of the old one.
2. *Let Alazun do the paying*: the new noun is the one who acts.

**Best:** *Let it be this one, in the act just ordered.* Example: `yol varal bazozon. yol alazun.` "Pay Azozon." "Let it be Alazun." Today the role letter settles it: `yol balazun.` is *pay Alazun*, and `yol zalazun.` is *let Alazun pay*.

**Clashes:** The two meanings above compete, and they differ in who gives the money and who gets it. The live forms with a role letter are the same length and leave no doubt.

**Rating:** weak, because a noun with no letter needs a blank to give it a role, and a command has none.

## A closing brace after a phrase that starts with its binder

**Forms:** `zazozon hogugem zodozel } vayebel.` (entry 3, row `islandStrayClose`). I use `dodozel` in place of `zodozel`, since the dog is what is seen. The same kind: `thevemem zazozon } vowurol.`, `zazozon balazun hogugem } vezuyol.`

**Today:** Rejected. Braces are taught only as a pair.

**Parts:** In `{ hogugem dodozel }`, the `}` says where the reach of *possibly* ends. The binder is the word whose reach the braces limit, and it comes first in the island by preference. An island holds one phrase at most.

**Meanings considered:**
1. *The island began at the binder*: `zazozon hogugem dodozel } vayebel.` is the same as `zazozon { hogugem dodozel } vayebel.` The one-phrase rule supports it. If the island began before `zazozon`, it would hold two phrases, and the parser refuses that.
2. *A slip*: the writer forgot a `{`. The reader mends it by putting the `{` in the same place, so the sense is the same.

**Best:** *The binder reaches up to the brace and no further.* Example: `zazozon hogugem dodozel } vayebel.` "Azozon sees what is possibly a dog." Today you write both braces.

**Clashes:** `zazozon hogugem dodozel vayebel.` is *Azozon possibly sees a dog.* Only the brace tells them apart, and there are two costs:
- The reader learns only at the `}` that *possibly* had a short reach, and must go back.
- Aloud, an island has a break before it and a break after it. This form would have only the break after, and a listener could take that for an ordinary pause. The doubt would then move from the dog to the seeing.

**Rating:** possible. The rules leave one place for the island to start, so the meaning can be worked out. But it looks like a mistake, and it blurs how far a doubt reaches, which matters for honest claims.

## A closing brace after a group of clauses

**Forms:** `zazozon vehohel xan zalazun vowurol xel zahelan veruvol }.` (*untaught*, the same rejection)

**Today:** Rejected.

**Parts:** Clause joins group on the left. An island puts a group on the right: `xan { zalazun vowurol xel zahelan veruvol }` makes the choice one item after *and then*.

**Meanings considered:**
1. *The last two clauses are one group.* This gives the brace something to do.
2. *The whole sentence is one group.* This is allowed, but the brace then changes nothing.

**Best:** *The last two clauses are one group.* Example: the form above, "Azozon sits, and then either Alazun walks or Ahelan runs." Today you write `xan { zalazun vowurol xel zahelan veruvol }.`

**Clashes:** With no brace, the same words say *Either Azozon sits and then Alazun walks, or Ahelan runs.* A reader who overlooks the brace, or takes it for a slip, gets that other sentence. With four clauses there are two groups that would each change the meaning, and nothing picks one.

**Rating:** weak, because it works only with three clauses, and only by reasoning that the other reading would be idle.

## A noun and a feeling word, opening a talk

**Forms:** `zalazun thudathumum.` with nothing before it (entry 1, row `reserved.feelingNounNoVerb`); also `zalazun thawetham.`, `thudathumum zalazun.`, `el blohahal thawethamam.`

**Today:** Rejected. The advice is to add a verb, such as `vuzuvem` *is here*.

**Parts:** The `z` of `zalazun` promises something that Alazun does or is. The feeling word says how you stand toward that. The thing itself is missing.

**Meanings considered:**
1. *Something is off now that Alazun is here*: the listener adds *is here*. The page says to write that verb every time.
2. *Something is off for me about Alazun*: the feeling is about her. That is live as `zalazun wudathumum goyom.`, where the feeling word stands on the noun. On `/th/` it is about an event.
3. *Alazun feels that something is off*: this is the first guess for many learners, since `zalazun gevemul.` says that Alazun is afraid. It is wrong, because `/th/` is the speaker's.
4. *Thank you, Alazun*, for `zalazun thawetham.`: that is `yalazun thawetham.`

**Best:** no good meaning.

**Clashes:** The meanings above compete with each other. The same words after any sentence would be the reply described first in this report, so an opening meaning would hold only in the first sentence of a talk or after a goodbye.

**Rating:** none, because the sentence leaves out what the feeling is about. Guessing would also let someone voice unease about a person without saying whether it is her, her being here or something she did.

## A closing brace after joined nouns or adjectives

**Forms:** `zazozon zalazun zal } zam vowurol.`, `zodozel gerulol gamezem gul } gal vowurol.` (*untaught*, the same rejection)

**Today:** Rejected.

**Parts:** Here the binder is the join word, and it comes last in its group. It looks back over the items before it. So a `}` right after it adds nothing about where the group began.

**Meanings considered:**
1. *The group is the last item only*: `zazozon { zalazun zal } zam`, *Azozon and (just Alazun)*.
2. *The group is all the items*: the join word already says this with no brace.

**Best:** no good meaning.

**Clashes:** For `gerulol gamezem gul }` the two readings are *red and not small* and *neither red nor small*. Those are different dogs.

**Rating:** none, because the `{` is the only thing that says where such a group starts.

## A second closing brace after a finished island

**Forms:** `zazozon { hogugem dodozel } vayebel } .` (entry 3, row `islandStrayClose`)

**Today:** Rejected.

**Parts:** The first `}` has closed the island, and its binder's reach has ended. No binder is left for the second one.

**Meanings considered:**
1. *A larger island around the first*: it would hold two phrases and a second island. Islands hold one phrase and do not nest.
2. *The reach of* possibly *runs on to the second brace*: this contradicts the first brace.

**Best:** no good meaning.

**Clashes:** Both ideas break a stated rule of `scope-islands.md`.

**Rating:** none, because there is nothing left for the brace to close.

## A closing brace with no binder at all

**Forms:** `zazozon vowurol } .`, `azozon }.`, `}` alone (*untaught*, the same rejection)

**Today:** Rejected.

**Parts:** `}` ends the reach of a binder. These have no binder.

**Meanings considered:**
1. *End of what I heard or saw*: some words, such as evidence words, carry over to your later sentences. A brace could end that. But the statement word `yal` already has that job, a brace works inside one sentence, and nothing in the form points to an evidence word.
2. *That is all*: the end of a talk. That is what a goodbye does, and a brace is about grouping.

**Best:** no good meaning.

**Clashes:** None checked beyond these, since no meaning follows. A `}` alone also has no sound: aloud it would be only a pause.

**Rating:** none, because a brace that groups nothing has nothing to say.
