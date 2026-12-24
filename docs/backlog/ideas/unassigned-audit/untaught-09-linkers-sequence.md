# Unassigned forms: Sentence linkers and clause sequence

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `xan hal`, `xan hual`, `xuon hal`, `xuon hual` | *never after that*, *always from then on*, *never before that*, *always before that* | strong |
| `xahom xan`, `xugohum xun`, `xezem xuon` | *so then*, *but then … not*, *however, before that* | strong |
| `zazozon vozuyel xan zalazun` | *Azozon sings, and then Alazun does* | strong |
| `yol varal xuon vayebel` | *Pay, but look first* | strong |
| `yul … xen …` | *Don't do A. If you do, at least don't do B.* | possible |
| `yul … xan …` | *Don't do A and then B* (that order is what is forbidden) | possible |
| `yel xahol zalazur gonumul` | *Does it follow that Alazun is angry?* | possible |
| `xezem zalazun.` | *But Alazun does* | possible |

## Never after that, always from then on

**Forms:** `zahelan vazuvol xan hal zahelar vazuvol.`, `zahelan balazun vezuyol xan hual zalazun vozuyel.`, `zazozon vozuyel. xuon hal zazozor vozuyel.`, `zazozon vowurol xuon hual zazozor vehohel.`, `yel zahelan vazuvol xan her zahelar vazuvol.`, also with the open `ham` and `huam` (entry untaught)

**Today:** The parser prints *and then, never* and *and before that, never*. The solver goes wrong when there is a period between the two. For `zazozon vozuyel. xuon hal zazozor vozuyel.` it reports a contradiction: he sings, and he never sings. In one sentence it gives no answer at all, not even that the first thing happened.

**Parts:** `xan` puts the next clause after the last one (`zazozon vehohel xan zazozor vowurol.` *Azozon sits, and then they walk*). `xuon` puts it before (`zazozon vehohel. xuon zazozor vowurol.` *Before that, Azozon walks*). `hal` is *never*, `hual` *always*, `her` *at any time*.

**Meanings considered:**

1. *Never after that point*, *always from that point on*: the join sets where the stretch of time starts or ends, and the restrictor counts inside it. Each word does its usual job.
2. *And then: never at any time, before or after*: one page says that plain `hal` covers all time, "before or after". Read that way, `xan` would do nothing, and the sentence would contradict itself when both clauses have the same act. A listener will not choose that reading.

**Best:** the first. Examples: `zahelan vazuvol xan hal zahelar vazuvol.` "Ahelan swam, and never swam again." `zazozon vozuyel. xuon hal zazozor vozuyel.` "Azozon sang. He had never sung before." `zahelan balazun vezuyol xan hual zalazun vozuyel.` "Ahelan talked to Alazun, and from then on Alazun always sang." As a question: `yel zahelan vazuvol xan her zahelar vazuvol.` "Did Ahelan swim, and ever swim again?" In a command: `yol vehohel xan hual vebal.` "Sit down, and from then on always listen." The way today is a hooked join with a clause (`huxal blarl …` *never since …*), which names the starting event last. Here the story runs in the order it happened.

**Clashes:** `zahelan huvul vazuvol.` *never again* is close but different: it compares now with a change, and this form counts from the event just told. `xan homurol hal` is *and then only in the mornings*, because a restrictor with a time before it reads as *only when*. `halal` on `/h/` is *sand*, one syllable longer. `xun har` (*and then not sometimes*) is muddier than `xan hal`. None of these is a real rival.

**Rating:** strong, because the only other reading contradicts itself. The page needs one sentence saying that `xan` and `xuon` limit the stretch a restrictor counts over. *Never before that* also helps honest thanks and praise: it says that something was a first.

## A linker and a sequence word together

**Forms:** `xahom xan …`, `xahol xan …`, `xezem xuon …`, `xugohum xun …`, `xahom xun …`, `xevewom xan …`, and in a command `yol vehohel. xahom xan vowurol.` (entry untaught)

**Today:** The parser prints both words in a row (*therefore, and then*). The pages say that a linker starts a sentence and that `xan`, `xun` and `xuon` may start one too, but never that they stack. The other order (`xan xahom`) and two linkers (`xahom xezem`) are rejected. The solver answers one kind wrongly: from `zazozon vehohel. xezem xun zazozor vowurol.` it concludes that Azozon *does* walk. Without `xezem` it says correctly that he doesn't.

**Parts:** The linker says why the next claim is there: `xahom` *therefore*, `xezem` *however*, `xugohum` *but*. The sequence word says when: `xan` *then*, `xuon` *before that*, `xun` *then not*.

**Meanings considered:**

1. *Both links hold, each to the sentence before*: *so* and *then*. The two answer different questions, reason and time, so they don't compete.
2. *The linker covers the pair*: *therefore this came next*. In practice it comes to the same.

**Best:** *both links hold*. Examples: `zahelan gadamul. xahom xan zahelar vezuvel.` "Ahelan was tired. So then she slept." `zazozon vehohel. xugohum xun zazozor varuyol.` "Azozon sat down. But then he didn't write." `zazozon varal. xezem xuon zazozor vozumul.` "Azozon paid. However, before that, he screamed." Today you choose one of the two, and leave the time or the reason unsaid.

**Clashes:** *After that* and *because of that* are easy to mix up, and this form keeps them apart: `xan` alone claims only the order, `xahom` alone only the reason. `xugorom xan` (*meanwhile, then*) contradicts itself and should stay unused. `xevewom xan` says *next* twice and adds nothing. `xahom xen` and `xahom xel` also parse, but a rule (D-90) says that these joins can't open a sentence, and the linker in front seems to slip past it. They should be rejected.

**Rating:** strong, because each word keeps its exact meaning and people say *so then* and *but then* all the time. It serves honest claims, since order and cause are said separately.

## And then Alazun

**Forms:** `zazozon vozuyel xan zalazun.`, `zazozon vozuyel. xan zalazun.`, `zazozon vozuyel xuon zalazun.`, `zazozon vozuyel xun zalazun.`, `yom vuguyol xen zahelan.`, `zazozon dubogal vabuvul xan dedavol.`, `zazozon xan zalazun.` as an answer (entry untaught)

**Today:** The parser prints a second clause with only a noun in it. After a period, the solver reads `xan zalazun.` as a short reply and concludes that Alazun sings. In one sentence it draws nothing about Alazun. So the same words get two results, and only the first is right.

**Parts:** A sentence with no verb is a short reply: it takes over the sentence before and puts its own word in by role letter (`yel zar vowurol. zazozon.`). `xan` is *and then*, `xen` *failing that*, `xuon` *before that*, `xun` *and then not*.

**Meanings considered:**

1. *The same act again, with this noun in its place*: *Azozon sings, and then Alazun does.* The role letter shows which part changes: `z-` a new doer, `d-` a new object.
2. *And then Alazun appears* or *does something*: a loose guess, since *does something* has its own word (`xan zalazun var`).

**Best:** *the same act, next with this one*. Examples: `zazozon vozuyel xan zalazun xan zahelan.` "Azozon sings, then Alazun, then Ahelan." `yom vuguyol xen zahelan.` "Please cook. Failing that, let Ahelan do it." `zazozon dubogal vabuvul xan dedavol.` "Azozon punches the box, and then the train." As an answer: `yel zar vuguyol. zazozon xen zalazun.` "Who's cooking?" "Azozon, or failing that Alazun." Today you repeat the verb, or use the noun list `zazozon zalazun zaol vozuyel` for *in order*.

**Clashes:** `zazozon zalazun zan vozuyel.` is one letter away and makes the pair a name, *Azozon-and-Alazun*. The place of the word keeps them apart, since `xan` stands between and `zan` comes last. `xam zalazun` and `xel zalazun` parse the same way and would mean *and Alazun does too* and *or Alazun does*. If the first clause has a denial, the short-reply rule carries it over: after `zazozon vozuyel vul`, `xan zalazun` is *and then Alazun doesn't either*.

**Rating:** strong, because short replies already work this way and the role letter leaves no doubt about the part that changes. `xen` with a name also serves authentic choice: a request can carry its own way out.

## Pay, but look first

**Forms:** `yol varal xuon vayebel.`, `yol varal. xuon vayebel.`, `yol varal xuon vayebel xuon vebal.`, and the same after `yom` (entry untaught)

**Today:** The parser prints *command, pay, and before that, see*. The reader makes both clauses commands. The pages teach `xuon` in statements only. They say how `xan`, `xun` and `xen` work in a command, and are silent on `xuon`.

**Parts:** `yol` asks for every clause in the sentence. `A xuon B` says that B comes before A.

**Meanings considered:**

1. *Do A, but do B first*: both are asked, and the doing runs against the telling.
2. *Do A; B has already been done*: `xuon` in a statement tells of something past. But a command asks for each clause, so B is still to do.

**Best:** *do A, but first B*. Example: `yol varal xuon vayebel.` "Pay, but look first." As an afterthought: `yol varal. xuon vayebel.` "Pay. Oh, and before that, look." A chain walks backward: `yol varal xuon vayebel xuon vebal.` "Pay, but first look, and before that listen." Today you must say the steps in order: `yol vayebel xan varal.`

**Clashes:** `yol vayebel xan varal.` asks for the same two steps, so `xuon` adds a choice of what to put first, which is the main point of the order. Missing the first sound of `xuon` matters: with `xun` the listener hears *pay, and then don't look*. One thing to settle: a step that can't be done stops the steps after it. Here *after* should mean after in the doing, so if they can't look, they don't pay.

**Rating:** strong, because each part has one job and *but first* is an everyday need when giving instructions. The order of doing against the order of telling is the only point a page must spell out.

## Don't, and if you do, at least don't

**Forms:** `yul dobudal vududal xen vugaval.`, `yul vabuvul xen vozumul.`, `yum … xen …` (entry untaught)

**Today:** The parser prints *prohibition, drink, or else, drive*. The solver has no rule for it and concludes nothing. The pages teach `xen` with `yol` only.

**Parts:** `yul` forbids, and an act word is about every clause in its sentence. `xen` brings the later clause into play only when the one before it fails (`yol vehohel xen vowurol.` *Sit; failing that, walk*). A *don't* fails when the person does it.

**Meanings considered:**

1. *Don't do A. If you do it anyway, don't do B*: both rules applied as they stand.
2. *Don't do A, do B instead*: what an English ear may hear in *don't sit, or else walk*. But B stands under `yul`, so it can't be asked for.
3. *Don't do A, or else B will happen*: a threat. `xen` doesn't mean that, and B is again under `yul`.

**Best:** the first. Example: `yul dobudal vududal xen vugaval.` "Don't drink beer. And if you do, don't drive." A second: `yul vabuvul xen vozumul.` "Don't punch. And if you can't help it, at least don't scream." Today it takes two sentences with an *if*.

**Clashes:** `yul … xam …` forbids both at all times, so the second *don't* doesn't wait for the first to fail. `yol … xen …` is taught and asks for a backup act. `yul` and `yol` differ by one vowel, as always. No sentence I tried was readable in two ways once the rule about act words is applied.

**Rating:** possible. The meaning follows exactly, but it takes two steps to reach, and the English *or else* pulls toward the second and third guesses. It is worth having: it lets a speaker be honest that a rule may be broken, and care about what happens then.

## Don't do one and then the other

**Forms:** `yul varal xan vayebel.`, `yul varal xun vayebel.`, `yul varal xuon vayebel.`, `yul { varal xan vayebel }.` (entry untaught)

**Today:** The parser prints *prohibition, pay, and then, see*. The solver has no rule for it and concludes nothing.

**Parts:** `yul` forbids. `A xan B` tells two acts in order. `xun` is *and then not*, and `xuon` *and before that*. Braces make a group of what is inside.

**Meanings considered:**

1. *Don't do A followed by B*: the order is what is forbidden, and each act alone is allowed.
2. *Don't do A, and then don't do B either*: the page says an act word is about every clause. But two things that don't happen have no order. The page itself says that `xan` beside a denied clause "puts nothing in order". So this reading makes `xan` the same as `xam`.
3. *Don't do A; then do B*: English *don't sit, then walk*. Here B stands under `yul`, so this is out.

**Best:** the first. Example: `yul varal xan vayebel.` "Don't pay and then look." (Look before you pay.) With `xun`: `yul varal xun vayebel.` "Don't pay and then not look." With `xuon`: `yul vazuvol xuon vuguyol.` "Don't swim with cooking just before it." Today you turn it round into a command (`yol vayebel xan varal.`), which orders both acts where you only wanted to rule out a sequence.

**Clashes:** `yul varal xam vayebel.` forbids both acts, and stays the way to say that. `yul varal vayebel valx.` forbids one shared act. The clash is with the stated rule that the act word is about every clause: this reading needs an exception for the sequence joins under `yul`. The braces avoid that, since they make one thing to forbid, so `yul { varal xan vayebel }.` could be the safe spelling and the bare one could stay unassigned. `xuon` carries a trap: English *don't swim before you cook* is the opposite order.

**Rating:** possible. A listener finds the first meaning because it is the only one that uses `xan`, but it bends a stated rule. With braces it is close to strong.

## Does it follow?

**Forms:** `yel xahol zalazur gonumul.`, softer with `yem`, and of the same kind `yel xezel …`, `yel xugohul …` (entry untaught)

**Today:** The parser prints *question, it follows, Alazun, angry*. After the answer `yuol.` *no*, the solver concludes that Alazun is *not* angry. If the question is about the link, that is too much: *no, it doesn't follow* leaves open whether she is angry. The pages show an act word before `xevewom` and `xavedam` only, where the link is not part of what is asked.

**Parts:** `yel` asks. `xahol` is *it follows that*: the next claim must hold if the last one does. `-l` makes the link firm.

**Meanings considered:**

1. *Does it follow that she is angry?*: the firm link is the thing in doubt. `xahol` is a claim in itself, a deduction, so it can be asked about.
2. *Then she must be angry, is she?*: the linker only ties the question to the last sentence, as `xavedam` does in `yel xavedam zawan vebal.` *By the way, did you hear?* This is how `yel xahom zalazur gonumul.` reads: *So is she angry?*

**Best:** the first, for `xahol` only. Example: `zalazun vuvuvul. yel xahol zalazur gonumul.` "Alazun is fighting." "Does it follow that she's angry?" The answer `yuol.` is then *No, it doesn't follow*. For the other two firm linkers the second reading is better: `yel xezel zalazur vozuyel.` "Even so, does she sing?" and `yel xugohul zalazur vozuyel.` "On the contrary, isn't she singing?" There is no way today to ask about the step and not the claim.

**Clashes:** `yel xahom …` is *so, is …?*, one sound away, and a *no* to it does deny the claim. That is a real difference in what the answer commits you to, resting on `-l` against `-m`. `yel xahol.` with nothing after it is rejected, and another report proposes *What must follow?* for it. The two fit together.

**Rating:** possible, because the second guess has the taught example on its side. It would serve bias awareness and honest claims very well: it lets you question a conclusion without denying it.

## But Alazun does

**Forms:** `zazozon varuyol. xezem zalazun.`, `xugohum zalazun.`, `xugohul zalazun.`, `xahom zalazun.` (entry untaught)

**Today:** The parser prints *however, Alazun*. The solver treats the name as a short reply and concludes that Alazun writes, and that Azozon still does. A linker with nothing after it is rejected, but one word is enough to let it through.

**Parts:** The linker says how the next claim relates to the last. A lone noun is a short reply, which takes over the last sentence and puts itself in by role letter.

**Meanings considered:**

1. *However, Alazun writes*: the sentence before with the name changed, set against it.
2. *No, it's Alazun who writes*: a short reply can also correct. But `el zalazun.` *Instead, Alazun* does that, and `xezem` says that both claims stand.
3. After a denial, *But Alazun does*: English drops the *not* here. Ageben carries it over, so `zazozon varuyol vul. xezem zalazun.` comes out as *However, Alazun doesn't write either*. The solver agrees. That is an odd thing to say *however* about.

**Best:** *however, the same holds of Alazun*. Example: `zazozon varuyol. xugohum zalazun.` "Azozon is writing." "But so is Alazun!" With `xahom`: `zazozon varuyol. xahom zalazun.` "Azozon writes. Therefore Alazun does too." With `xugohul`, the last claim is blocked, so the name replaces the first one: `zazozon varuyol. xugohul zalazun.` "On the contrary, Alazun is the one writing." The solver still keeps Azozon writing there. Today you repeat the verb: `xezem zalazun varuyol.`

**Clashes:** The trap is the denial. An English speaker who means *Azozon doesn't write, but Alazun does* and says `zazozon varuyol vul. xezem zalazun.` has said the opposite. A page that teaches this form has to say so, and give the full `xezem zalazun varuyol.` for that case.

**Rating:** possible. After a plain claim it is easy to guess, but after a denial the rule and the natural guess point in opposite directions.

## Also tried

- **A linker before a short reply that is not a noun** (`xezem hadurom.` *But hastily*, `xahom hadurom.` *Therefore hastily*, `yaol xezem har.` *Yes, but only sometimes*): it follows straight from the two taught rules, and the solver gets `xezem hadurom.` right. It needs no new meaning, only an example on a page. `yaol xezem har.` is worth showing.
- **A `/w/` reply after a linker** (`zazozon gelazem. xezem wamezem.` *However, only slightly*): rejected, though `wamezem.` alone is a live reply. It looks like an oversight, not a new form.
- **A `bl-` word after a linker or a sequence word** (`xezem blazozon`, `xan blazurom`): always rejected.
- **`-n` on a linker** (`xahon`, `xezen`, `xevewon`): a topic word for a name spelled that way, *Now, about Ahon*.
- **`-x` on a linker or a sequence word** (`xahomx`, `xanx`): rejected.
- **`-rx` on a linker** (`xahorx`): it parses, as a return to a topic (*back to the easts*), while `xahor` is *likewise*. *Likewise, several* gives nothing to say.
- **Two linkers, or two sequence words side by side** (`xahom xezem`, `xan xun`): rejected.
- **`xul` after a linker or at the start of a sentence** (`xahom xul zazozor vowurol.`): it parses, and the solver says Azozon *does* walk. No page says what `xul` denies there. `xun`, or `vul` after the verb, is clear, so it gives nothing new.
- **A lone join word after a sequence word** (`xan xal` *and then nothing happened*, `xan xar`, `xen xal` *or else nothing*): it follows from the taught `xam xar` and `xel xal`. After a period, `xan xar.` is rejected while `xahom xar.` parses.
- **A command with a linker** (`yol vehohel. xugohul vowurol.` *Sit. No, walk instead*; `yol vehohel. xugorom vowurol.` *Sit. Meanwhile, walk*): taught by rule, since the linker keeps the act and its own meaning.
- **Someone else's step in a command** (`yol vehohel xen zuwen vuvuvul.`, `yom vehohel xan zuwen vuguyol.`): it can't be a threat (*or else I'll fight*) or a promise (*and then I'll cook*), because the act word is about every clause. A promise takes its own sentence with `yal`.
- **Questions with a sequence** (`yel zazozon vehohel xan zar vowurol.`): each blank and each clause is asked as usual.
- **Hooks around a linker** (`al xahom`, `xahom al`): a hook before a linker is allowed on the page, and both words keep their meaning. I found no difference between the two orders worth teaching.
- **Tone marks around a linker or a sequence word** (`! xezem`, `? xan`): the mark colors the word after it, by the usual rule.
- **Groups in braces with `xan`, `xen` and `xun`**: the group counts as one step, which is taught.
- **The linker roots on `/h/`, `/w/` and `/th/`** (`hugorom blazozon`, `wevewom gadamul`, `thugorom blarl`): the first two parse as ordinary content words with loose meanings (*passage*, *sequence*). The `thugorom blarl` kind is rejected. They belong to the groups on relations and on dependents.
