# Unassigned forms: Questions

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form in the table today, and no page gives it a meaning. "The reader" is the tool that works out how the words of a sentence fit together. "The solver" is the tool that works out what follows from a sentence. A "blank" is the word a question asks the listener to fill, such as `zar` *who?*

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yel zazozon thebam blar vudurul` | *who told you that Azozon left?* | strong |
| `yel zazozon vezuyol balazun dorl var` | *what does Azozon tell Alazun to do?* (`durl var`: *… not to do?*) | strong |
| `yael hanurul`, after a request | *sure, at night*: a yes with your own terms | strong |
| `yel xevewom xar`, `yel xahom xar` | *what's next?*, *so what follows?* | strong |
| `yalazun. yaol.` | *Alazun!* *Yes?* (`yoer`: *not now*) | strong |
| `yol vur zawan` | *do something else* (`var`: *something*; `ver`: *anything you like*; `vor`: *what matters most*) | strong |
| `yul vowurol zawan. yaol.` | *Don't walk.* *All right, I won't.* (`yuol`: *I will anyway*) | possible |
| `yel dodozel dar dul zazozon vayebel` | *which dog does Azozon not see?* (`dal`: *which one only?*; `dual`: *all but which?*) | possible |

## Who told you?

**Forms:** `yel zazozon thebam blar vudurul.`, `yel … thebam blur …`, `yel … thebam bler …`, `yel … thugem blar …`, `yel … theyom blar …`, and the short `yel thebam blar.` after a claim (entry *untaught*)

**Today:** The parser prints *[REPORTED, wh]*: it already takes `blar` as a blank that belongs to the channel (the word for how you know). The reader does the same. The solver has no answer for the blank. The pages teach a named source, and `thebam bleyel blar` for a source you leave unnamed in a statement. They don't show a source as a question.

**Parts:** `thebam` says that someone told you. A `bl-` noun right after it is the source (`zalazun thebam blazozon vudurul.` *Alazun left, according to Azozon*). `blar` is the blank after a word that takes a `bl-` noun (`yel thahum blar zazozon vowurol.` *Why does Azozon walk?*). In a question, the channel is about what the listener's answer rests on (`yel thubom blral verulal.`).

**Meanings considered:**

1. *Who told you?*: the source is the blank, and the listener is the one who heard. Every part does its usual job.
2. *Did someone tell you?* (yes or no): this takes `blar` as *someone*, as in a statement. But under `yel`, `blar` after a hook or a reason word is always *what* or *whom*. The yes/no question is `yel zazozon thebam vudurul.`

**Best:** *who told you that …?* Examples: `yel zahelan thebam blar varuyol.` "Who told you that Ahelan writes?" As a comeback: `zahelan varuyol. yel thebam blar.` "Ahelan writes." "Who told you?" The reply is `thebam blalazun.` *Alazun did*, and the solver already takes that reply as the claim with its source. With `blur`: *who else told you?* With `bler`: *did you hear it from anyone in particular?* On the other channels the noun is the thing you went by: `thugem blar` *what are you watching it on?*, `theyom blar` *going by what clue?* Today `yel thar` asks for your grounds as a whole, and there is no taught way to ask for the source alone.

**Clashes:** `yel zazozon thebam bar vudurul.` is one letter shorter and has a plain `/b/` blank, *whom?*, which is not about the source. `yel zazozon thebam bleyel blar vudurul.` would become *which person told you?*, by the rule that a kind before a blank asks within that kind. In a statement it stays *according to some person*. One thing to settle: the question takes for granted that the listener was told. `yual` *the question doesn't apply* is the honest answer when nobody did.

**Rating:** strong, because it is *why?* and *according to* put together. It serves honest claims: it asks where a claim came from without calling it false, and `blur` asks for a second source.

## Told to do what?

**Forms:** `yel zazozon vezuyol balazun dorl var.`, `yel zazozon vezuyol balazun durl var.`, `yel zahelan valom dorl zar varuyol.` (entry *untaught*)

**Today:** The parser prints *to-clause, wh* under `yel`, and *to-clause, something* in a statement. The reader even fills the blank from a reply: after `yel zazozon vezuyol bawan dorl var. vehohel.` it has *Azozon tells you to sit*. The solver leaves that answer unused. The page on a blank inside another sentence covers `darl` *that* and `derl` *whether*, and says nothing about the other two stand-ins (the words that hold a place for the next sentence).

**Parts:** `dorl` stands for something to do and `durl` for something not to do (`zazozon vezuyol balazun dorl vehohel.` *Azozon tells Alazun to sit*). `var` under `yel` is *do what?* (`yel var zazozon.`). A blank stays inside its own clause. After `darl` it belongs to the outer question (`yel zawan vevemel darl zar vowurol.` *Who do you think walks?*).

**Meanings considered:**

1. *What does Azozon tell Alazun to do?*: `dorl` is not a question word, so its blank belongs to `yel`, as with `darl`.
2. *Does Azozon tell Alazun what to do?* (yes or no): this treats `dorl` like `derl`. But `derl` keeps a blank only because it is itself the *whether* word, so this guess is weak.

**Best:** *what … to do?*, and with a noun blank *who … to do it?* Examples: `yel zahelan vezuyol balazun dorl var. varuyol.` "What does Ahelan tell Alazun to do?" "Write." `yel zazozon vezuyol bawan durl var.` "What does Azozon tell you not to do?" `yel zahelan valom dorl zar varuyol.` "Who does Ahelan wish would write?" No page shows a way to ask any of these.

**Clashes:** `yel … dorl vehohel.` with no blank stays yes or no. `yel zazozon vezuyol bar dorl vehohel.` asks *whom* he tells. `zahelan valom dorl zar varuyol.` as a statement is *Ahelan wishes someone would write*, as `zar` is in any statement. One trap comes from the parser, not from the idea. A `/d/` blank right after a `/d/` stand-in is taken as one list with it, so `dorl dar vayebel` goes wrong. Put the verb first: `dorl vayebel dar`.

**Rating:** strong, because it fills the gap in a rule that is already stated for the other two words, and the reader already works this way.

## A yes with your own terms

**Forms:** `yom varuyol zawan. yael hanurul.`, `… yaer hanurul.`, `… yael balazun.`, `… yael thohem blarl zalazun vehohel.`; after a yes/no question `yaol hanurul.`, `yaom hual.`, `yuol zalazun.` (entry *untaught*)

**Today:** The parser prints *sure, night*. The reader links `yael` to the request and adds *at night* to the act asked for. After a yes/no question the solver is already right: `yel zazozon vowurol. yuol zalazun.` gives *no* for Azozon and *yes* for Alazun. The pages show a yes/no word before a whole sentence, and a short reply (a sentence with no verb) in a turn of its own after `yuol.` They never show the two in one turn, and never after a request.

**Parts:** `yael` takes up a request (`yom vowurol zayan. yael.` *Let's walk.* *Sure.*). A yes/no word may stand before a body, which is your own claim. A short reply such as `hanurul` says the sentence before again with its own word added (`zazozon vowurol. hadurom.` *Azozon walks.* *Quickly.*).

**Meanings considered:**

1. *Sure, at night*: you take it up, and the added word says how you will do it.
2. *Sure*, and then a remark about the night: with no period between them, there is nothing to split them.

**Best:** *yes, on these terms*. Examples: `yom varuyol zawan. yael hanurul.` "Please write." "Sure, at night." `yom vezuyol zawan. yael balazun.` "Please talk." "Sure, to Alazun." `yel zahelan guzemel. yaol hanurul.` "Is Ahelan sleepy?" "Yes, at night." `yel zazozon vowurol. yuol zalazun.` "Does Azozon walk?" "No, Alazun does." Today you say the whole sentence again: `yael zuwen vezuyol hanurul.`

**Clashes:** `yael. hanurul.` in two turns comes to nearly the same thing, so nothing is lost if the period is missed. After a request, does `yael hanurul` say *I will* or *I do*? The pages leave a plain `yael` open in the same way. The refusing word `yuel hanurul` pulls two ways: see *Also tried*.

**Rating:** strong, because both halves are taught and a listener has only one way to join them. It serves authentic choice: the answer to a request need not be a bare yes or no.

## What's next?

**Forms:** `yel xevewom xar.`, `yel xahom xar.`, `yel xahol xar.` in the same way, and with another blank `yel xahom zar vowurol.` (entry *untaught*)

**Today:** The parser prints *question, next, wh*. The reader ties the linker to the sentence before and keeps `xar` as an open clause. The solver has no rule for the blank. The pages show a linker before a full sentence only, and `yel xar.` *What happened?* on its own.

**Parts:** `xevewom` is *next* and `xahom` is *therefore*, and each ties a new sentence to the last one. An act word such as `yel` may stand before a linker. `xar` stands for a whole clause: *something happened*, and *what happened?* under `yel`.

**Meanings considered:**

1. *What's next?* / *So what follows?*: the linker says how the missing sentence relates to the last one, and the listener supplies it.
2. *So what?* (I don't care): an English habit with `xahom`. Nothing in the parts says it, but an English speaker may hear it. A tone mark or soft `yem` helps.

**Best:** *what's next?* and *so what follows?* Examples: `zazozon vudurul. yel xevewom xar.` "Azozon left." "What's next?" `zazozon vudurul. yel xahom xar.` "Azozon left." "And so? What follows from that?" `zazozon vudurul. yel xahom zar vowurol.` "Azozon left." "So who walks?" Today you can only ask `yel xar.` *What happened?*, which doesn't tie the question to what was just said.

**Clashes:** In a statement `xevewom xar.` is *next, something happened*, as `xar` always is. `xevewom` also moves the talk to a new topic, so `yel xevewom xar.` suits a meeting as well as a story. `yel xahom xar.` asks what comes of the event, and `yel thahum blar.` asks what caused it, so the two look in opposite directions. With `xugohum` *but* and `xezem` *however* the question is *but what …?*, which is clear only when a *but* was already in the air.

**Rating:** strong, because each word keeps its meaning and the question is an everyday one. `yel xahom xar.` also helps a careful talk: it asks a speaker to say what they think follows, so you don't have to guess.

## Answering a call

**Forms:** `yalazun. yaol.`, `yalazun. yaom.`, `yalazun. yaer.`, `yalazun. yoer.`, `yalazun. yuor.`, `yalazun. yual.`, `yalazun. yuol.` (entry *untaught*)

**Today:** The parser prints *Alazun, yes*. The reader ties `yaol` to the call, even when a claim came just before it (`zazozon vowurol. yalazun. yaol.`). The solver leaves it unused. The pages teach how to call someone and how to answer claims, requests and questions. No page says how to answer a call.

**Parts:** `yalazun.` is *Alazun!* The yes/no words read the sentence right before them. `yaol` is *the claim matches, or got it*. `yoel` declines to answer, and `-r` means *for now*, so `yoer` is *pass, for now*.

**Meanings considered:**

1. *Yes, I'm here*: `yaol` is *got it*, said to a call. `yoer` puts it off (*not just now*), and `yual` *that doesn't apply* says *you have the wrong person*.
2. *Yes, that's Alazun* (agreeing with a name someone said): from the person called, this is the same message. From someone else, it would need the bare word `alazun.`, because a word with `/y/` and `-n` is always a call.

**Best:** `yaol` *yes, I'm listening*; `yoer` *not now, later*; `yual` *you mean someone else*. Examples: `yalazun. yaol.` "Alazun!" "Yes?" `yalazun. yoer.` "Alazun!" "I can't answer just now." Today you can answer a call with `yel.` *Huh?*, which only asks what was said, or with a full sentence.

**Clashes:** In `yalazun. zazozon vowurol.`, a caller who goes straight on leaves no room for the answer, and a later `yaol` is about the claim. That is right. Someone may read `zazozon vowurol. yalazun. yaol.` as *yes* to the claim, since a short reply skips a call to reach the claim before it. The page on linking sentences says a yes/no word doesn't skip, and the reader follows it. `yuol` is unclear (*I'm not Alazun*, or *no, go away*), so leave it out.

**Rating:** strong for `yaol` and `yoer`, because *got it* and *pass for now* need no change to fit a call. It serves authentic choice: being called doesn't oblige you to talk.

## Do something else

**Forms:** `yol var zawan.`, `yol vur zawan.`, `yol ver zawan.`, `yol vor zawan.`, the same after `yom`, and `yul ver zawan.` (entry *untaught*)

**Today:** The parser prints *command, something-else*. The solver has no rule for it. The pages teach these four words as the verb of a statement or a question. For commands they teach only an unnamed *noun*.

**Parts:** `yol` is a command and `yom` a request. `var` is an act you aren't naming (`zazozon var.` *Azozon does something*). `vur` is *something else*, `ver` *anything*, and `vor` *whatever ranks highest*. A new noun in a command leaves the choice to the listener (`yol vohel dohel.` *Open a door*, any door).

**Meanings considered:**

1. *Do something / something else / anything / what matters most*: each word keeps its meaning, and the listener picks the act, as with *a door*.
2. *Do what?*: `var` is a question word under `yel`, but only there, so this loses.

**Best:** the first. Examples: `yol vur zawan.` "Do something else." `yom ver zawan.` "Please, do anything you like." `yom vor zawan.` "Please do what matters most." `yul ver zawan.` "Don't do anything." `yom vur zayan.` "Let's do something else." No page shows a way to say these. The advice after an unclear order can now follow at once: `yom vur zawan. yel var.` "Please do something else." "Do what?"

**Clashes:** `yol vul` would be a denial, and `yul vur zawan.` is *don't do anything else*, so the vowels of `yol` and `yul` must be heard clearly. That is already true of every command. The reader files `vur` with the *not* words, because they share the vowel `u`, so check there that *something else* is not taken as *not*. Two points to settle: with `vor`, whose ranking counts (in a request the natural reading is the listener's), and `yul var zawan.` (*don't do a certain thing*, or *do nothing*), which is best left out in favor of `yul ver`.

**Rating:** strong, because it is the statement meaning with a command in front, and nouns already work this way. It serves authentic choice: you can ask for a change and leave the act to the other person.

## Answering a *don't*

**Forms:** `yul vowurol zawan. yaol.`, `… yuol.`, `… yaor.`, `… yuor.`, and after the soft `yum`: `… yael.`, `… yuel.` (entry *untaught*)

**Today:** The parser prints the prohibition and then *yes* or *no*. The reader ties the answer to the prohibition. The solver draws nothing from it: *Don't talk. Yes. I talk.* gives no clash. The page has a full table for answering a command (`yol`) or a request (`yom`), and doesn't mention `yul`.

**Parts:** After an order, `yaol` is *will do* and `yuol` is *I won't*: they answer the order, not the act. After a question with *not*, `yaol` confirms the *not* (`yel zazozon veruvol vul. yaol.` *Didn't Azozon run?* *True, Azozon didn't*).

**Meanings considered:**

1. `yaol` *all right, I won't*; `yuol` *I refuse: I will*: the answer is to the order, which is *don't*. Both taught rules point here.
2. `yuol` *no, I won't walk*: the English habit of agreeing with a *not* by saying *no*. It gives the opposite meaning, and English speakers will feel it strongly.

**Best:** the first. Examples: `yul vowurol zawan. yaol.` "Don't walk." "All right, I won't." `yul vezuyol zawan. yuol zuwen vezuyol.` "Don't talk." "No, I'm going to talk." `yum vezuyol zawan. yael.` "Please don't talk." "Sure." Say the body again when it matters: `yaol zuwen vezuyol vul.`

**Clashes:** None in spelling. The danger is one of meaning: a wrong guess turns a promise into a refusal. The page already gives the cure for *not* questions, which is to say the body again. The check-back `yul yuel.` *Don't say no* starts with the same word but has a yes/no word inside it, so the two don't look alike.

**Rating:** possible, because the rules give one clear answer, but the English habit gives the opposite one. A line on the page would settle it.

## Which one not?

**Forms:** `yel dodozel dar dul zazozon vayebel.`, `yel zeyel zar zul varuyol.`, `yel dodozel dar dal …`, `yel dodozel dar dual …`, `yel dodozel dar dom …`, and the same after two items, `yel dodozel dogozel dar dul …` (entry *untaught*)

**Today:** The parser prints *[[dog, wh], not]*: first the dog and the blank as one item, then the join on that item. The reader does the same. The solver has no answer for it, though it fills the same question without the last join. With nothing before the blank (`yel zar zul`), the parser refuses it.

**Parts:** `dodozel dar` under `yel` is *which dog?* A join after one item is about that item alone: `zazozon zul` *not Azozon*, `zazozon zal` *just Azozon*, `zazozon zual` *everything but Azozon*.

**Meanings considered:**

1. *Which dog does he not see?* / *Which is the only dog he sees?* / *He sees everything but which dog?*: the join does to *which dog* what it does to a name.
2. *A dog and what else?*: a learner may take `dodozel dar dal` as a list of two, the dog and the blank, closed with *and*. That would be handy, but `dodozel dar` is already *which dog?*, and *what else besides the dog?* is `dodozel dur`.

**Best:** the first. Examples: `yel dodozel dar dul zazozon vayebel.` "Which dog is it that Azozon doesn't see?" `yel zeyel zar zul varuyol.` "Which person doesn't write?" `yel dodozel dar dual zahelan vayebel.` "Ahelan sees everything but which dog?" Today you can put the *not* on the verb: `yel dodozel dar zazozon vayebel vul.` For *which one only* and *all but which*, no page shows a way.

**Clashes:** `yel dodozel dul zazozon vayebel.` (no `dar`) is a yes/no question, *is it not a dog that he sees?* `yel dodozel dur …` is *what else?*, so `dar dul` and `dur` differ by a syllable. In a statement `dodozel dar dul` would be *not some dog*, which is hard to picture, so the form is best kept to questions.

**Rating:** possible, because each join does its usual job, but the *a dog and what?* guess is close, and two joins in a row are a lot to hear. The `dual` one asks for the exception to a rule, which is a useful habit for bias awareness.

## Also tried

- **A who-question answered with yes or no:** `yel zar vowurol. yuol.` could be *nobody*. But `yual` *the question doesn't apply* and `zal` *nobody* both fit better, since *who walks?* takes for granted that someone does. `yaol` could be *someone does, and I'm not saying who*, which is a tease, and `yael` *sure* could be an offer to walk. No guess wins.
- **A guess answered:** `yel zar vowurol. yel azozon. yaol.` is *yes, Azozon*, straight from the rule that `yel azozon.` asks to confirm a guess.
- **A no with a word after it, after a request:** `yom vezuyol zawan. yuel hanurul.` pulls two ways, *not at night* and *no, at night instead*. After a yes/no question, `yuol` plus a word gives what holds instead.
- **A yes/no word before a bare name:** `yaol azozon`, `yuel azozon` and `yael azozon` are all refused. With its letter (`yuol zazozon`) the name is fine.
- **Which of you, which of Azozon's group:** `yel zawanx zar vowurol.`, `yel zayan zar vowurol.` and `yel zazozonx zar vowurol.` follow from the rule that the item before a blank is what you ask within. An example would help, because `yel zawan zar` with one listener makes no sense.
- **A blank with a number:** `yel zarx gragel vowurol.` is *which three walk?*, since a number describes any noun. `yel zodozelx gragel zarx vowurol.` could be *which three dogs?* or *which of the three dogs?*, and the item-before-the-blank rule favors the second.
- **A blank with an adjective:** `yel zar gelazem vowurol.` *Who that is big walks?* and `yel dor gelazem …` follow from adjectives on nouns.
- **Which of these qualities, acts or times:** `yel zodozel gelazem gamezem gar.` *big or small?*, `yel zazozon vowurol veruvol var.` *walk or run?* and `yel hanurul har …` *which night?* follow from the table of blanks after none, one or several items.
- **A blank inside a list:** `yel zazozon zar zal vowurol.` looks like *Azozon and who?*, but the parser takes `zazozon zar` as *which Azozon?* *Who besides Azozon?* is `yel zazozon zur vowurol.`
- **A blank before a join with nothing named:** `yel zar zul`, `yel zar zal`, `yel zar zur` and `yel zar vul vowurol.` are refused.
- **And then what, in one sentence:** `yel zahelan varuyol xan xar.` *Ahelan writes, and then what?* follows from `zazozon vowurol xam xar.` with `yel` in front. It leaves one doubt: is the writing asked about too? `yel xan xar.` as a sentence of its own is refused, though `xan` may start one, so `yel xevewom xar.` is the way.
- **`xar` with a noun or a time:** `yel xar dazozon.` *What happened to Azozon?* and `yel xar hanurul.` are refused. This is worth a look one day, because it's an everyday question. `yel zar dazozon var.` is the nearest shape.
- **A blank asked after an order:** `yol vowurol zawan. yel har.`, `… yel thahum blar.` and `… yel zar.` are short replies. By the rule they drop the order and ask *when do I walk?*, not *when should I?* In that place, both come to the same thing.
- **Someone in an order:** `yol zar vehohel.` *Somebody sit*, `yol zer …` and `yol dodozel der vayebel.` *Look at any dog* follow from the rule for a new noun in a command.
- **The other endings on `yul` and `yel` before a name:** `yum azozon.` *please, not Azozon*, `yur azozon.` *not Azozon for now* and `yer azozon.` *Azozon? just checking* follow from the three endings of act words. `yor` and `yom` before a name are refused, as `yol` is.
- **The other act words before a yes/no word:** `yar yaol.`, `yor yaol.` and `yel yel yaol.` follow from the rule that any act word can open a check-back.
- **A yes after a cheer or a greeting:** `yemel. yaol.` *What a surprise!* *Yes!* is plain agreement. `azozon. yaol.` after a greeting says nothing clear.
- **Two-vowel blanks:** `zuar`, `zuor`, `zaer` and their like are refused, and are in the list of unassigned forms already. On `/th/` they are taught (`yel thuor` *What's your objection?*).
- **Endings:** `-x` is refused on `gar`, `har`, `xar` and on every yes/no word. `-n` is refused on yes/no words. `varx` and `blarx` parse and follow from *who all?*
- **Tone marks:** on a blank, on a yes/no word or before the body they only add the voice, as taught. A mark at the end of the sentence is refused.
- **A stand-in clause as a whole question:** `yel darl zalazun vowurol.` and `yel derl …` are refused with nothing before them.
- **Other blanks on `/th/`:** `yel thar`, `ther`, `thor` and `thur` are all taught.
