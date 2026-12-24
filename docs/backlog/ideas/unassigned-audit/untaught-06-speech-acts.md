# Unassigned forms: Speech moves and turn words

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. It has no rule yet for any command, request or reaction, so it concludes nothing from the forms below. I say so only where it goes wrong in some other way.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yom vunuvem zuwen.` | *Let me rest.* | strong |
| `yalazun yul al blorahol.`, `yol hadurom.`, `yom halozum.` | *Alazun, not in the road!*, *Quickly!*, *Quietly, please.* | strong |
| `yavulul al blohahal.`, `yemel ul blahelan.` | *Fire in the house!*, *A surprise from Ahelan!* | strong |
| `yavulul yavulul.`, `yohumal yohumal.`, `yalazun yalazun.` | *Fire! Fire!*, *Hooray, hooray!*, *Alazun! Alazun!* | strong |
| `yalazun yol vehohel zahelan.` | *Alazun, have Ahelan sit.* | strong |
| `yom gugomam zahelan.`, `yum verulal.` | *May Ahelan be glad.*, *Please don't rain!* | possible |
| `yuwen yom vunuvem.`, `yayan yom vunuvem.` | *Me: please, rest.*, *All of us: please, let's rest.* | possible |
| `yom dowulal buwen.`, `yul dubogal.`, `yom zuwen.` | *Water for me, please.*, *Not the box!*, *Let me!* | possible |

## Let me

**Forms:** `yom vunuvem zuwen.`, `yalazun yom vebodam zuwen dawan.`, `yum vebodam zuwen.`, `yol vunuvem zuwen.` (entry *untaught*)

**Today:** The parser prints *request, rest, speaker*. The reader takes the speaker as the one who rests. The pages teach a request with *you* as the doer (`yom vowurol zawan.` *Please walk.*) and with *we* (`yom vowurol zayan.` *Let's walk.*). No page shows one with *I*.

**Parts:** `yom` asks for the act and leaves the other person free to say no. The `/z/` word says who does the act. `uwen` is *I*. The live model is *let's*: `yom vunuvem zayan.` *Let's rest.*

**Meanings considered:**

1. *Let me rest*: I ask you for an act that I would do, so your part is to allow it. It is one step from *let's*, with *I* in place of *we*. English builds both the same way.
2. *I really should rest*: the speaker gives themselves an order. This guess is weak with `yom`, but it is close with the firm `yol vunuvem zuwen.`, where asking for leave sounds odd.

**Best:** *let me …*. Examples: `yom vunuvem zuwen.` "Let me rest, please." `yalazun yom vebodam zuwen dawan.` "Alazun, let me help you." The soft prohibition gives *please don't let me*: `yum vebodam zuwen.` "Please don't let me help." Today you ask for permission with `yem zuwen vunuvem hwuvam.` *May I rest?*, or state a want with `zuwen thalom vunuvem.` *I want to rest.*

**Clashes:** `yem zuwen vunuvem hwuvam.` waits for an answer about what is allowed. `yom … zuwen` asks for the thing itself, and `yael` (*sure*) can take it up. `zawan` or `zayan` in the same place gives *please* or *let's*, and the person words sound different enough. None of these is the same sentence. For `yol … zuwen` the page should pick between *let me!* and an order to oneself. I would pick *let me!*, to match `yom`.

**Rating:** strong for `yom` and `yum`, because *let's* already shows the pattern. It serves authentic choice: an offer of help stays a request that the other person can turn down. The firm `yol` is only possible.

## A command that says only how or where

**Forms:** `yol hadurom.`, `yalazun yol hadurom.`, `yom halozum.`, `yol al blohahal.`, `yom homurol.`, `yul hadurom.`, `yum hezuwal.`, `yalazun yul al blorahol.` (entry *untaught*)

**Today:** The parser prints *command, haste* and accepts it even as the first words of a talk. The same body after `yal` or `yel`, or with no act word, is rejected there. Right after another command, the reader fills in that command's verb: `yalazun yol vowurol. yul al blorahol.` is *Alazun, walk. Don't walk in the road.* Everywhere else it records an act with no name. Decision D-81 keeps this reading (*a command with no command before it*), but no page teaches it. `questions.md` even says that *a command needs a verb*.

**Parts:** `yol`, `yom`, `yul` and `yum` order, ask, forbid and ask not to. An `/h/` word says how or when (`yol varal hadurom.` *Pay hastily!*). A hook with a `bl-` word says where (`zodozel al blohahal.` *A dog is in a house*).

**Meanings considered:**

1. *Do what you're doing in this way, or in this place*: the act is the one at hand, which both people can see. `yul odozel.` (*No dogs!*) already works like this, about whatever is at hand.
2. *Be quick, be quiet*: a lasting state. That already has its own shape with a `/ɡ/` word (`yol gugowul.` *Be quiet!*), so this guess loses.

**Best:** *Quickly!*, *Quietly, please.*, *Not in the road!* Examples: `yalazun yol hadurom.` "Alazun, quickly!" `yom halozum.` "Quietly, please." `yalazun yul al blorahol.` "Alazun, not in the road!" `yum hezuwal.` "Please, not so loud." Today you must name the act, as in `yol varal hadurom.`

**Clashes:** With `yul`, a learner might ask whether the act or only the manner is forbidden. `yul hadurom varal.` is taught as *Don't pay hastily*, where only the haste is wrong, so `yul hadurom.` is *Not in such a hurry!* and the act may go on. If the listener is doing nothing, the sentence is empty, as it is in English. Time words are weaker: `yom homurol.` (*In the morning, please*) makes sense only once an act has come up. `hadurom.` with no act word stays a short reply. A comparison (`yol hewem blahelan.` *Like Ahelan!*) works the same way.

**Rating:** strong, because each word keeps its job and people shout exactly this. In danger there is no time to name the act. The page on questions would need its *a command needs a verb* sentence narrowed to a bare name or thing.

## A reaction with a place or a source

**Forms:** `yavulul al blohahal.`, `yavulul el blohahal.`, `yavulul em blohahal.`, `yemel ul blahelan.`, `yemel al blohahal.`, `yagayul ul blorahol.` (entry *untaught*)

**Today:** The parser prints *fire, [in, house]*. The page teaches a hook after a reaction for *who or what you react to*, and its one example is `ol`: `yohumal ol blazozon.` *Hooray for Azozon.* It doesn't say what the other hooks do there. Sometimes the parser rejects the reaction because of what comes after it (see *Trouble found*).

**Parts:** `/y/` with `-l` or `-m` is a reaction or an alarm (`yagayul.` *Guard!*, shouted as an alarm). Before a `bl-` word, `al` is *in*, `el` is *at*, `em` is *near*, and `ul` is *from* (`zodozel vezuvel al blohahal.` *A dog sleeps in a house*).

**Meanings considered:**

1. *Fire in the house!*: the hook places the thing you cry out about, as it places anything else.
2. *Fire! (I'm shouting this in the house)*: where the speaker is. Nobody needs to say that, so it loses.
3. For `ul` with a person, *a surprise that comes from Ahelan*. *Away from Ahelan* is not a rival, because that is `um`.

**Best:** the cry, and where the thing is or where it comes from. Examples: `yalazun yavulul al blohahal.` "Alazun! Fire in the house!" `yemel ul blahelan.` "What a surprise from Ahelan!" `yagayul ul blorahol.` "A guard, from the road!" Today you cry `yavulul.` and then need a whole sentence for the place.

**Clashes:** `yemel ol blahelan` is *for Ahelan* and `yemel ul blahelan` is *from Ahelan*, one vowel apart, as everywhere with hooks. The real trap is a body in the same turn. In `yavulul al blohahal zahelan vezuvel.` the reader gives the place to the sleeping: *Fire! Ahelan is asleep in the house.* A period after the place settles it. The taught `ol` has the same trap. `yemel al zahelan vowurol` with no `bl-` word is *additionally*, a different job.

**Rating:** strong, because the hooks keep their plain meanings and an alarm with a place is among the first things people shout. `yemel ul …` also serves gratitude: it names who the good surprise came from.

## The same call or reaction twice

**Forms:** `yavulul yavulul.`, `yohumal yohumal ol blahelan.`, `yemel yemel.`, `yalazun yalazun.`, `yalazun yalazun yol vowurol.` (entry *untaught*)

**Today:** The parser prints both words. A turn may open with as many calls and reactions as you need, but every example uses different ones. The page on insisting says a reaction insists with a degree word (`welazem yohumal.`) and a call only with a louder voice. For the doubled call the solver goes wrong: after `yalazun yalazun. zawan vunuvel.` it no longer knows that *you* is Alazun, while after `yalazun.` once it does.

**Parts:** Saying a turn word twice already insists: `yul yul vozuyul.` *Don't sneak. I mean it*, and `yuol yuol.` *No, no!* The repeat never cancels. In a later sentence, `-r` repeats a call or a cry (`yalazun. yalazur.`, `yemel. yemer.`).

**Meanings considered:**

1. *The same cry, more urgent*: the rule for act words and answer words, carried to the other two turn words.
2. *Two cries, one for each thing* (two fires, two people called Alazun): possible in logic, but nobody would hear it first.

**Best:** *Fire! Fire!*, *Hooray, hooray for Ahelan!*, *Alazun! Alazun!* (you haven't answered yet). Examples: `yavulul yavulul yol vudurul.` "Fire! Fire! Get out!" `yohumal yohumal ol blahelan.` "Hooray, hooray for Ahelan!" `yalazun yalazun.` "Alazun! Alazun!" Today a call has no way to insist in writing.

**Clashes:** `welazem yohumal.` says the cheer is strongly meant. The doubled word says it again and more urgently, so the two can live side by side. `yalazun yahelan.` calls two people, and only the same name twice insists. The page's reason for giving a call nothing (*the person you call is not more or less called*) is about degree words. Here it is the calling that gets more urgent, not the person.

**Rating:** strong, because people everywhere shout twice, and Ageben already doubles its other turn words. The table on insisting would need two cells changed.

## Asking one person to have another act

**Forms:** `yalazun yol vehohel zahelan.`, `yalazun yom vunuvem zahelan.`, `yalazun yul vehohel zahelan.` (entry *untaught*)

**Today:** The parser prints *Alazun, command, sit, Ahelan*. The reader keeps Alazun as the one called and Ahelan as the one who sits. The pages show a command with a named doer but no call, and they translate it in two ways. `yol vehohel zazozon zalazun zal.` is *Azozon and Alazun, sit*, spoken to them. `yor vozuyel zazozon.` is *For now, Azozon is to sing*, spoken about him. No page puts a call and another doer together.

**Parts:** The call says who you are talking to, and it settles who *you* is. The `/z/` word says who does the act. When they differ, the one called is not the one who acts.

**Meanings considered:**

1. *Alazun, have Ahelan sit*: Alazun gets the order, and Ahelan does the sitting.
2. *Alazun, … Ahelan, sit!*: two people called, one after the other. A second person would be called with `/y/`, so this is weak.

**Best:** *have her do it*, or *let her do it* with `yom`. Examples: `yalazun yol vehohel zahelan.` "Alazun, have Ahelan sit." `yalazun yom vunuvem zahelan.` "Alazun, please let Ahelan rest." Today you say `yalazun yom vezuyol bahelan zawan dorl vehohel.` "Alazun, please tell Ahelan to sit", which orders the telling and not the result.

**Clashes:** `yahelan yol vehohel.` calls Ahelan herself. One letter (`y` or `z`) tells the two apart, and that is already the contrast the page on calls teaches. The form doesn't say how Alazun should bring it about. If he should only speak to her, use the longer sentence.

**Rating:** strong with a call in front, because each word does its ordinary job. Without a call, `yol vehohel zahelan.` is still open between *Ahelan, sit* and *Ahelan is to sit*, and a page should say which one holds.

## A wish

**Forms:** `yom gugomam zahelan.`, `yum gonumul zahelan.`, `yum verulal.`, `yom verulal.` (entry *untaught*)

**Today:** The parser prints *request, delight, Ahelan*. The page on *be careful!* teaches a command with a `/ɡ/` word for the listener only (`yol guyulom zawan`). Nothing covers a state of someone else, or an act that nobody does, such as rain.

**Parts:** `yom` asks that something be so and doesn't insist. A `/ɡ/` word with no verb is the state asked for. The `/z/` word is whose state it is. `yum` asks that it not be so. `verulal` is *it rains*.

**Meanings considered:**

1. *May Ahelan be glad*: nobody here can carry the request out, so what is left is the hope behind it. English *may she be happy* and *please don't rain!* are requests with no one to do them.
2. *Please see to it that Ahelan is glad*: a request to the listener, as in the section above. After a call this one wins.

**Best:** *may it be so*. Examples: `yom gugomam zahelan.` "May Ahelan be glad." `yum gonumul zahelan.` "May Ahelan not be angry." `yum verulal.` "Please don't rain!" Today you state your own want: `zahelan thalom gugomam.` "I wish Ahelan were glad."

**Clashes:** The second meaning is the same sentence, and only the call or the setting tells them apart. `yom gugomam zawan.` can't be the wish *may you be glad*, because the taught pattern makes it *please be glad*, which can sound like pressure. For the listener, `zawan thalom gugomam.` stays the kinder way. MAY (`thomam`) is only *could be* and is refused with a request, so English *may* must not lead anyone to it.

**Rating:** possible, because the weather sentences are clear but the ones about a person have a close rival. It would serve goodwill toward others, since it wishes someone well and claims nothing about how they feel.

## Calling yourself, or all of us

**Forms:** `yuwen.`, `yuwen yom vunuvem.`, `glolamam yuwen yom vunuvem.`, `yayan.`, `yayan yom vunuvem.` (entry *untaught*)

**Today:** The parser prints *speaker* and *interlocutors*. The pages teach only `yawanx` (*hey, you all*) among calls made from a person word. The reader treats `yuwen` as the call of someone *named* Uwen. So after `yuwen. zawan vunuvel.` the solver doesn't know that *you* is the speaker, while after his own name (`yazozon. zawan vunuvel.`) it knows it is Azozon.

**Parts:** `/y/` with `-n` always calls someone. `uwen` is *I*, and `ayan` is *you and I together*. A turn may be talk *only to yourself* (`speech-moves.md`). `glolamam` before a call is *dear* (`glolamam yalazun.` *Dear Alazun!*).

**Meanings considered:**

1. *Hey, me*: you call yourself, and what follows is said to yourself. `yayan` calls everyone in the talk, yourself included.
2. *Me!*, as an answer: English pulls this way (*Who wants some? Me!*). In Ageben that answer has no role letter (`yel zar vowurol. uwen.`), so the guess is wrong, but it is close.

**Best:** *a call to yourself* and *a call to all of us*. Examples: `yuwen yom vunuvem.` "Me: please, rest." `glolamam yuwen yom vunuvem.` "Dear me, please rest." `yayan yom vunuvem.` "All of us: let's please rest." Today you call yourself by name (`yazozon yom vunuvem.`), and you say `yom vunuvem zayan.` for *let's rest*.

**Clashes:** `yuwen.` differs by one letter from the short answer `uwen.` (*Me.*). `yawanx` calls the others without you, so `yayan` adds the speaker. The request after `yayan` has *let's* as its near twin.

**Rating:** possible, because the rule for `-n` gives the meaning but *Me!* is a real rival. It serves kindness to yourself. The idea file `self-talk-by-name.md` cites studies in which your own name or *you* calms better than *I*, so a page should offer `yazozon` first and `yuwen` second.

## A request that names only a thing or a doer

**Forms:** `yom dowulal buwen.`, `yom dowulal.`, `yol dubogal.`, `yol dowulal bahelan.`, `yul dubogal.`, `yom zuwen.`, `yol zahelan.` (entry *untaught*)

**Today:** The parser prints *request, water, speaker* and accepts it at the start of a talk. Yet the page says a command can't be one bare thing, since *coffee* could mean *bring me coffee*, *make coffee* or *I want coffee*. The parser refuses the form with no role letter for that reason (`yol owulal.`, `yom owulal.`), but one more letter gets through (`yol dowulal.`). Right after a command, the reader fills in that command's verb, and this can go wrong: `yalazun yol vowurol. yom dowulal.` comes out as *walk the water*.

**Parts:** `/d/` is what the act is done to, `/b/` is who receives, and `/z/` is who does it. `yul` before a bare name or thing is taught: `yul odozel.` *No dogs!*

**Meanings considered:**

1. *Water for me, please*: something goes to me, and the thing is water. The `/b/` word points to giving, which answers the page's objection.
2. *Do something with the water*: all that `/d/` says on its own. The listener must guess the act.

**Best:** *Water for me, please.* Examples: `yom dowulal buwen.` "Water for me, please." `yul dubogal.` "Not the box!" (leave it alone). `yalazun yol vehohel. yom zuwen.` "Alazun, sit." "Let *me*!" Today you say `yom vewal dowulal buwen.` "Please give me water."

**Clashes:** After another command, the short-reply rule supplies the wrong verb for the water sentence but the right one for `yom zuwen.` `yul dubogal.` and the bare `yul ubogal.` would mean nearly the same, and the `d` only adds that the box is what the act is done to. `yom dowulal.` with no `/b/` word stays as unclear as the page says.

**Rating:** possible with a `/b/` word, after `yul`, or as a doer after another command. `yom dowulal.` and `yol dubogal.` alone are weak, and the parser could refuse them as it refuses `yol owulal.`

## Also tried

- **A `bl-` word right after a call or reaction** (`yohumal blazozon.`, `yalazun blazozon.`): rejected, and closed by D-43, because a plain `/b/` word there already opens the body.
- **`-x` on a reaction or an act word** (`yemelx.`, `yolx vowurol.`): rejected. The report `31-pronouns-and-plurality.md` has the reaction.
- **`-r` on a reaction or call** (`yemer.`, `yalazur.`): taught, *the same one again*.
- **Two act words with the same vowel and different endings** (`yal yam`, `yel yer`, `yom yor`, `yur yul`): all parse. The table shows only some of them, but its rule gives the rest: the first word is how you mean it, and the second is how it sounds. `yal yam zazozon vowurol.` is a firm claim said as if it were only offered.
- **A call or reaction after an act word** (`yel yemel.`, `yel yalazun.`): rejected, since calls and reactions come first.
- **A call or reaction before a bare question word** (`yalazun yel.`, `yemel yel.`): parses, and is simply *Alazun: huh?* and *What a surprise! Huh?*
- **A restrictor before a reaction** (`wual yemel.`, `wal yemel.`, `wual yohumal ol blahelan.`): parses as *[always, surprise]*. *Always a surprise!* can be guessed, but `wal` (*never a surprise*) would cancel the cry it stands in, so the set doesn't hold together. Weak.
- **An unnamed doer or act** (`yom zar vebodam duwen.` *Someone please help me*, `yom var.` *Please do something*, `yol vur.` *Do something else*): these follow from the taught *someone* and *something* words.
- **`yeyen.`** (*Anyone!*): it reads just as well as the title *Person!*, and `yeyenx.` is already taught for speaking to a group. `yom zar …` is clearer.
- **MAY with a command** (`yol thomam vowurol.`): rejected, and closed by D-77. **WANT alone after `yol`** (`yol thalom.`): parses, but ordering a want gives nothing.
- **A yes/no word before an act word** (`yaol yol vowurol.`): rejected. Use two turns.
- **A cause or a stand-in after a reaction** (`yohumal thahum blahelan.`, `yemel darl zahelan vowurol.`): rejected as a reply with nothing before it. The claim can follow the reaction directly (`yohumal zahelan veluyol.`).
- **Time or how-often words after a call or reaction** (`yemel hanurul.`, `yalazun hanurul.`, `yemel hual.`): rejected at the start of a talk.
- **A linker or a hook around a call or reaction**: `al yemel.` and `yemel xahom …` parse after a sentence, and mean what their parts say. `xahom yemel.` is rejected.
- **A question tone on a statement or command** (`yam ? zazozon vowurol.`, `yol ? vowurol.`): parses. I left it to the group on tone marks.

## Trouble found

- **Parser:** `yohumal ol blazozon.` parses alone, and so does the same text followed by `yol vudurul.` But `yohumal ol blazozon. zahelan vowurol.` at the start of a talk is rejected as a short reply with nothing before it (`shortReplyNoSentence`). `yavulul al blohahal. zahelan vezuvel.` fails in the same way. With a statement in front (`zazozon vowurol.`), the `yohumal` text parses.
- **Solver:** after `yemel zahelan vowurol.` it answers *unknown* to `zahelan vowurol.`, although the claim is stated. With a period after `yemel` it answers *yes*. A call in the same place (`yalazun zahelan vowurol.`) does no harm.
- **Solver:** `yalazun yalazun. zawan vunuvel.` loses who *you* is, and `yuwen. zawan vunuvel.` never finds it.
- **Pages:** `joins.md` reads a command's named doer as the person spoken to (*Azozon and Alazun, sit*), and so does a practice answer in `viewpoint.md`. A practice answer in `firm-soft.md` reads it as someone spoken about (*Azozon is to sing*). No page states the rule.
