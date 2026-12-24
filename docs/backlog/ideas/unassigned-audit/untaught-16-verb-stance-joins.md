# Unassigned forms: Joins of verbs and stances

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `thahum blerulal thal thul` | *not only because of the rain* (`vowurol val vul`: *doesn't just walk*) | strong |
| `thahum blerulal thur` | *for some reason other than the rain* (in a question: *why else?*) | strong |
| `zahelan vun dorl zahelan vowurol.` | *Ahelan refuses to walk* (`ven derl`: *decides whether*; `vun darl`: *denies that*) | strong |
| `yom vuel.` | *please do whatever you like* (`yol vor`: *do whatever matters most*) | strong |
| `yom ven.` | *please choose* (`zahelan vun.`: *Ahelan refuses*) | strong |
| `yom varuyol thar.` | *please write, for reasons I'm not stating* | possible |
| `yel thual zahelan vowurol.` | *all things considered, does Ahelan walk?* | possible |
| `zalazun gamahum thol thul.` | *Alazun is challenging, and I'm not impartial about it* | possible |

## Not only because

**Forms:** `thahum blerulal thal thul`, `thahum blerulal thohem blalazun thal thul`, `thahum blarth thal thul`, `vowurol val vul`, `vozuyel val vul` (entry untaught)

**Today:** The parser prints `[[[th-because | bl-rain] | th-and] | th-not]`: the rain, closed as the only ground, and that closed list denied. The solver has no rule for the stance pair and concludes nothing, not even that Azozon walks. On verbs it gives a wrong answer: from `zazozon vowurol val vul.` it concludes that Azozon does not walk. It does the same with nouns (`zahelan zal zul vozuyel.` gives *Ahelan doesn't sing*).

**Parts:** `thal` after one ground says it is the only one (`zazozon vowurol thahum blerulal thal.` *because of the rain, and for no other reason*). `val` after one verb is *just*, as `zal` is in `zazozon zal` *just Azozon*. A `u` join after a list that its own join has closed denies that list as a whole (`vowurol veruvol val vul` *not both walk and run*).

**Meanings considered:**

1. *Not only because of the rain*: deny *for no other reason*. Each word does its taught job, in the taught order. A strict listener could object that this leaves open whether the rain is a reason at all. English *not only* has the same gap, and people hear the rain as one of the reasons.
2. *Because of nothing, the rain included*: `thul` taken as denying the rain itself. That is plain `thahum blerulal thul`, with no `thal` in between, so this guess is weak.

**Best:** *not only because of …*, with the named ground taken as one of several. Examples: `zalazun varuyol thahum blaral thal thul.` "Alazun writes, and not only for the money." `zazozon gonumul thahum blalazun thal thul.` "Azozon is angry, and not only because of Alazun." `zalazun vozuyel val vul.` "Alazun doesn't just sing." Today the closest is open `tham` (`thahum blaral tham`), which says there may be other reasons, not that there are.

**Clashes:** `thahum blaral thul` is *not because of the money*, and `thahum blaral thal` is *because of the money and nothing else*. The new form uses both words and means neither, so a listener who misses one syllable hears a different claim. The reverse order, `thul thal`, parses too, and says little (see *Also tried*). With a whole clause as the ground, the two joins can't both stand before `blarl` (the parser rejects `thahum thal thul blarl`). Say the clause first and point back: `zalazun veruvol. zazozon vowurol thahum blarth thal thul.` "Alazun runs. Azozon walks, and not only because of that."

**Rating:** strong, because it is the taught *not both* pattern on a list of one. It serves bias awareness: it stops one cause, or one person, from carrying the whole blame.

## For some other reason

**Forms:** `thahum blerulal thur`, `thahum blalazun thahum blahelan thar`, the same with `ther` and `thor`, `thahum thur blarl …`, and all of these after `yel` (entry untaught)

**Today:** The parser prints *something else* for `thur` in a statement and *why else* in a question. The page teaches the `-r` stance joins only alone (`thur` *not for the reason you'd think*). After grounds, its table shows `-l` and mentions `-m`. The solver has no rule for the `-r` forms and concludes nothing.

**Parts:** `-r` on a join stands for one member you aren't naming. After one item, `zur` is *something other than X* (`zazozon dalazun dur vayebel.` *sees someone other than Alazun*). After two items, `zar` is *some one of A and B*. In a question the `-r` word is the blank.

**Meanings considered:**

1. *For some reason other than the rain* (`thur`), and *for one of these reasons, and I'm not saying which* (`thar`). This is the noun reading carried over to grounds, as the page says every other vowel is.
2. *Because of the rain, and something else too*: English *something else* can add as well as replace. The noun form sets the named one aside, so this guess loses. To add a reason, use `tham`.

**Best:** *for some reason other than …*, *for one of these reasons*, and as a question *why else?* and *which of these is it?* Examples: `zazozon gonumul thahum blalazun thur.` "Azozon is angry for some reason other than Alazun." `yel zawan gonumul thahum blalazun thur.` "Why else are you angry, apart from Alazun?" `yel zawan gonumul thahum blalazun thahum blahelan thar.` "Are you angry because of Alazun or because of Ahelan: which?" Today you can say `thahum blur` *because of something else*, but it doesn't name the reason you are setting aside.

**Clashes:** `thahum blerulal thul` rules the rain out and stops there. `thur` rules it out and adds that there is another reason. `thahum blerulal blur` also parses, with a list in the partner that no join closes, so it isn't a safe substitute. Alone, `yel thur zazozon vowurol.` asks for other grounds *for saying so*. After `thahum`, the blank is one more *because*, so it asks about the cause. The two questions stay apart by what stands before the join.

**Rating:** strong for `thur` and `thar`, because the noun forms are taught and the page already says stance joins copy them. `ther` (*for either reason, whichever you like*) and `thor` (*for whichever weighs most*) follow too, but few people would need them. *Why else?* serves bias awareness: it asks for the reason the first answer left out.

## Refusing to, choosing to, denying that

**Forms:** `vun dorl …`, `ven dorl …`, `von dorl …`, `vaon dorl …`, `ven derl …`, `vun darl …`, `van darl …`, and pointing back `vun darth`, `vun dorth`, `ven derth` (entry untaught)

**Today:** The parser accepts all ten list verbs with a sentence as the object, and prints for example *denies, to-clause*. The page describes the object as one thing or a group. The solver correctly draws nothing about whether the inner event happens.

**Parts:** `vun` is *refuses / denies*, `ven` *chooses*, `von` *puts first*, `vaon` *starts with*, `van` *adds*. The stand-in's vowel says what kind of content follows: `dorl` *to …*, `darl` *that …*, `derl` *whether …* (`zazozon valom dorl zazozon vehohel.` *Azozon wishes to sit*).

**Meanings considered:**

1. The verb's act done to that content: *refuses to*, *chooses to*, *puts … first*, *starts by*, *decides whether*, *denies that*, *adds that*. The page glosses `vun` with two English verbs, *denies* and *refuses*. The stand-in now picks between them: you deny a statement and refuse an instruction.
2. *Leaves that sentence out of a list*, the literal move on a list. This is possible for `vuan darl`, but no one would think of it first for `vun` or `ven`.

**Best:** the seven readings in 1. Examples: `zahelan vun dorl zahelan vowurol.` "Ahelan refuses to walk." `zahelan vun darl zahelan varuyol.` "Ahelan denies writing." `yom ven derl zawan vowurol.` "Please decide whether you'll walk." `zahelan von dorl zahelan vunuvel.` "Ahelan puts resting first." Pointing back works as well: `yel zuwen vowurol. zawan ven derth.` "Do I walk? You decide." Today you can use the verbs `vehemum` (*refusal*) and `vogem` (*decision*) with the same stand-ins. The list verbs are shorter, and they come as a matched set.

**Clashes:** Say who acts. `zahelan vun dorl vowurol.` with no inner subject is *refuses walking, whoever walks*, by the taught rule for `dorl`. `zahelan vun darl zahelan vowurol.` *denies that she walks* differs from the refusal by one vowel. That is the same contrast as *say that* and *tell to*, so it is already learned. `voen` ties two things, so one sentence as its object gives nothing. `vun durl` (*refuses not to*) stacks two denials and is hard to follow.

**Rating:** strong, because both parts keep their taught meanings and English has the same pairs. It serves authentic choice: *chooses to*, *refuses to* and *decides whether* become simple sentences.

## Do whatever you like

**Forms:** `yol vuel.`, `yom vuel.`, `yol vor.`, `yol vur.`, `yol val.`, `yol vowurol vuel.`, `yol vowurol veruvol vuel.` (entry untaught)

**Today:** The parser prints *command, anything-goes*. No published example puts any verb join after `yol` or `yom`. The solver has no rule for a command here and concludes nothing.

**Parts:** A join with no items fills its role: `zuel` *anything (goes)*, `zor` *whatever ranks highest*, `zur` *something else*, `zal` *nothing*. Under `/v/` it is the act (`zazozon var.` *Azozon does something*). `yol` commands and `yom` requests. After an item, `zuel` is *anything but X*.

**Meanings considered:**

1. *Do whatever you like* (`vuel`), *do whatever matters most* (`vor`), *do something else* (`vur`), *do nothing* (`val`), *do anything but walk* (`vowurol vuel`).
2. *Do anything at all, just act*: an impatient order. It competes for `ver` (*any one act will do*) more than for `vuel`, whose taught sense is *anything goes*.

**Best:** the readings in 1. Examples: `yom vuel zawan.` "Please do whatever you like." `yol vor.` "Do whatever matters most." `yom vur zawan.` "Please do something else." `yol vowurol vuel.` "Do anything but walk." Today `yol vowurol hwuvem.` says a *named* act is up to you. There is no taught way to leave the act itself open.

**Clashes:** `yol vual.` is *do everything*, one vowel away and nearly the opposite burden. `yol ver.` is *do any one thing*. `yul vuel.` (a ban) could be *don't do anything* or *don't do just anything*, so leave it alone. One point to settle: with `vor`, whose ranking counts? In a command the natural reading is the listener's.

**Rating:** strong, because each word is taught and the command adds nothing new. It serves authentic choice: the request hands the choice over.

## Please choose

**Forms:** `zahelan vun.`, `zahelan ven.`, `yom ven.`, `zahelan von.`, `zazozon zahelan zal venx.`, and the other list verbs with no object (entry untaught)

**Today:** The parser accepts all ten with no `/d/` word. The grammar file says that no rule reads one, and the page only describes a list verb as an act done to its object. The solver treats it like any verb: from `zahelan dedudal vun.` it concludes `zahelan vun.`, which fits the proposal.

**Parts:** `vun` *refuses*, `ven` *chooses as the one choice*, `von` *puts first*. The page calls list verbs ordinary content verbs, and a word left out of a sentence is simply not said.

**Meanings considered:**

1. The act, with its object left unsaid: *refuses*, *makes a choice*, *sets a priority*.
2. The act done to whatever was just mentioned (*refuses it*). In a reply this comes to the same thing, because the listener fills in the offer.

**Best:** the act with its object unsaid. Examples: `yom ven zawan.` "Please make your choice." `zazozon dedudal bahelan vebodal. zahelan vun.` "Azozon serves Ahelan tea. Ahelan says no." `zazozon zahelan zal venx.` "Azozon and Ahelan choose together." Today you say `zahelan dar ven.` *chooses something*, or name the object.

**Clashes:** Three words are one sound apart: `zahelan vun.` *refuses*, `zahelan vul.` *no*, and `zahelan vur.` *does something else*. `ven`, `vel` and `ver` are just as close. An object keeps them apart, so in a noisy place name it. Some of the ten say little alone. `van` (*adds*) and `vuan` (*leaves out*) leave the listener asking *what?*, `voen` needs two things to tie, and `vaon` could be heard as *goes first*.

**Rating:** strong for `vun`, `ven` and `von`, because the English verbs stand alone in the same way. The others are only possible. *Please choose* and *says no* serve authentic choice.

## How to take an order

**Forms:** `yol vowurol thar.`, `yol vowurol thul.`, `yol vowurol thal.`, `yol vowurol thual.`, the other standalone stance joins after a command, and the same after `yom` and `yul` (entry untaught)

**Today:** The parser prints *command, walk, something* and so on. The page says a standalone stance join tells the listener how to take the *claim*, and a command makes no claim. The page on evidence bars every channel but REPORTED on an order, but it says nothing about these joins. No published example has one.

**Parts:** `thar` *for reasons I'm not stating*, `thul` *no judgment*, `thal` *at face value*, `thual` *all things considered*. In a command a feeling word is still the speaker's own (`yol vowurol thudathumum.` *Walk! Something is off, and I want to get away*).

**Meanings considered:**

1. How to take the *order*: *for reasons I'm not stating*, *I'm not judging you*, *I mean just that, with no hint behind it*, *I've weighed everything*. The word keeps its meaning, and the order takes the claim's place.
2. How to *do* the act: `yol vebal thul.` as *listen without judging*. English *Listen, no judgment* can mean this. In Ageben a manner goes on `/h/`, never `/th/`, so the letter rules it out, but a beginner may still hear it.

**Best:** how to take the order. Examples: `yom varuyol thar.` "Please write. I have reasons I'm not giving." `yom vunuvel thul.` "Please rest. That's no judgment on you." `yom vunuvel thal.` "Please rest. I mean only that." Today you need a second sentence.

**Clashes:** `yol vowurol thahum blar.` gives an unnamed *cause*, while `thar` is about your reasons for asking. Two of the ten fight with an order: `thuel` (*anything goes*) seems to take it back, and `thuol` (*no reason to object*) could be heard as permission. I would leave those two out. To make an order optional, use `hwuvem`.

**Rating:** possible, because of the *do it without judging* guess on `thul`. `thar`, `thal` and `thual` have no close rival. `thar` serves honest claims: it admits there is a reason and that you are holding it back.

## How to answer a question

**Forms:** `yel thual zahelan vowurol.`, `yel thol zalazun gamahum.`, `yel thal …`, `yel thul …`, and the `-m` forms, before or after the body (entry untaught)

**Today:** The page teaches only `-r` stance joins under a question, where they are the blank (`yel thuar …` *What's your overall take?*). The parser accepts the `-l` and `-m` forms, and the solver ignores the join: `yel zazozon vowurol thual.` gets the same *yes* as the plain question.

**Parts:** `thual` *all things considered*, `thol` *impartially*, `thal` *at face value*, `thul` *no judgment*. The act word comes first, so the question covers the join. The `-r` stance questions, and a channel in a question, ask about the *listener's* grounds.

**Meanings considered:**

1. How the listener should answer: *all things considered, does she?*, *impartially, is she?* This fits the rule that the question covers the later word.
2. How the speaker means the question: *no judgment, I'm only asking*. For `thul` most people would guess this first.

**Best:** 1 for `thual`, `thol` and `thal`. Examples: `yel thual zahelan vowurol.` "All things considered, does Ahelan walk?" `yel thol zalazun gamahum.` "Impartially, is Alazun challenging?" For `thul`, neither guess wins: `yel thul zawan vowurol.` is either "Do you walk? No judgment from me" or "Do you walk? Just the answer, no judgment." Today `yel zalazun gamahum thuar.` asks for the overall view as a blank, not as yes or no.

**Clashes:** One letter separates `thual` (yes or no, all things considered) from `thuar` (*what's your overall take?*), but the two ask for nearly the same thing. An attitude word stays the speaker's in a question, which feeds the second guess. A page would have to say that these joins go with the answer.

**Rating:** possible: right unaided for *all things considered* and *impartially*, split for *no judgment*. *Impartially, …?* serves bias awareness.

## I'm not impartial

**Forms:** `thol thul`, `thal thul`, `thual thul`, `thoel thul`, `thuol thul`, `thael thul`, `thaol thul`, before or after the body (entry untaught)

**Today:** The parser prints `[th-rank/more | th-not]`, one stance with a denial on it. The solver has no rule for the pair and concludes nothing, not even the claim itself. With the two words apart (`thal zazozon vowurol thul.`) it reads two stances and keeps the claim.

**Parts:** Alone, `thol` is *impartially*, `thal` *at face value*, `thual` *all things considered*. A stance join attaches to the stance word right before it (`zazozon vowurol thomam thul.` *Azozon walks, and not just maybe*).

**Meanings considered:**

1. The first word's stance, denied: *not impartially*, *not at face value*, *not with everything considered*, *not evenly balanced*, *not without an objection*.
2. Two separate remarks side by side: *impartially, and no judgment*. Both words are common alone, so a learner could hear this. The reach rule decides against it.

**Best:** the denial. Examples: `zalazun gamahum thol thul.` "Alazun is challenging, though I'm not impartial about it." `zalazun gamahum thual thul.` "Alazun is challenging, and I haven't considered everything." `zuwen vowurol thal thul.` "I walk, but don't take that at face value." Today you need a second sentence to say so.

**Clashes:** `thol` and `thul` differ by one vowel, so `thol thul` is easy to mishear. Apart, the two words are two remarks (`thol zalazun gamahum thul.` *impartially, … no judgment*), so the word order matters. `thul thul` (*not no judgment*) and an `-m` word in either place (`tham thul`) say nothing clear.

**Rating:** possible, because the two-remarks guess is close until you know the reach rule. It serves bias awareness and honest claims directly: *I'm not impartial here* is worth having in two short words.

## Also tried

- **A `bl-` word after any verb or stance join, or after a list verb** (`thual blerulal`, `val blazozon`, `van blalazun`): the parser rejects it, because these words take no partner. For grounds taken into account, see `than blerulal` in `13-joins-2.md`.
- **Other endings:** `-x` on a stance join (`thalx`) and `-ln` or a hosted letter on a list verb (`valn`, `vlan`) are rejected. `-x` on a list verb (`venx` *choose together*) is taught.
- **Stance joins as a turn of their own** (`thul.`, `yel thar.`): the parser asks for a sentence before them. After one, they are ordinary short replies.
- **One ground or one verb with the other vowels** (`thahum blerulal thael` *the rain is reason enough*, `thahum blerulal thom` *mainly because of the rain*, `vowurol vual` *everything but walk*, `vowurol vuol` *walks last*): they follow from the taught table of one-item joins.
- **`thul thal`, `thul thohem … thal` and other closed-then-joined stance runs:** they parse and follow the grouping rule. `thahum blerulal thul thohem blalazun thal` is *not because of the rain, but if Alazun is involved, and nothing else*. A bare `thul thal` adds nothing to `thul`.
- **`thomam thal`:** *maybe, and that's all I'm saying*. It follows from *these grounds and no others*.
- **A stance word between two joined verbs** (`vowurol thul veruvol val`): it parses, and the page already says a stance word is never part of an item.
- **`wubam` before a stance join** (*respectively because of A and B*): rejected.
- **Bare rank, tie, route and choice verbs** (`zazozon vol.`, `voel`, `vaol`, `vel`, `vael`): they parse, and the noun readings (*no favorite*, *a draw*, *any order*, *no options*, *all set*) don't turn into an act. No good meaning. The closest is `zazozon vel.` *has no options*.
- **`var`, `val`, `vual`, `vur` with an object, receiver or adverb** (`zazozon dabedal var.` *does something with the popcorn*, `zazozon var ol blalazun.` *does something for Alazun*): each part does its taught job, though no example shows it.
- **An unnamed act inside a verb list** (`vowurol vur val`): the `-r` word closes the list before it, so this groups as (*something other than walking*), *and nothing else*. A learner would guess *walks and does something else*, so the two pull apart. No good meaning. The closest taught form is `vowurol vam` *walks, and possibly more*.
- **A list verb with a closed choice or ranking as its object** (`dedudal dogudal del ven` *chooses tea or coffee, one of them*; `dol ven` *chooses tea over coffee*): this follows from *a group closed with a phrase join*. *Chooses tea over coffee* deserves an example on the page.
- **A list verb with the set named by a hook** (`dahelan van al blegayal` *includes Ahelan in the group*, `vuan ual` *out of*, `ven uam` *from among*): each hook does its usual job.
- **A list verb on oneself** (`zazozon dwuzor vuan.` *leaves himself out, opts out*): this follows from the taught *-self* pointer.
- **A list verb after two verbs** (`vowurol veruvol van`): rejected. It can't stand in for `val`.
- **A ban on an and-list** (`yul vowurol veruvol val.`): it parses, and two guesses compete: *don't do both* and *do neither*. I found no page that settles it. `yul vowurol veruvol vel.` is no clearer. This deserves a ruling, because the difference matters in a safety notice.
