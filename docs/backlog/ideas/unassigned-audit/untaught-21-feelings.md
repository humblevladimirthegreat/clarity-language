# Unassigned forms: Feelings and permission

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. A "say word" is a word like `hwuvam` *may*, which tells who has a say over an act and what they say.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yom vunuvem hwuzam` | *please let yourself rest* (`yul … hwuzom`: *don't force yourself to*; `yom … hwuzal`: *please promise to*) | strong |
| `zuwen godebem hwuzam` | *I let myself be sad* (`zodozelx al blohahal hwuvul`: *dogs aren't allowed in the house*) | strong |
| `hwuvul bluzahal` | *the school's rules forbid it* (`hwuvor bluvayal`: *it's the family's custom*) | strong |
| `wal hwudam` | *they never agreed*, which is not the same as *they refused* | strong |
| `theyom thudathumum` | *from the signs, something is off for me, and I want to get away* | strong |
| `theguyom`, `yuol tholezem` as answers | *I hope so*, *No, luckily* | strong |
| `yul dalazun vahuyal hwudar` | *don't hug Alazun on a yes you only assume* (`yom … hwudam`: *do it with their yes*) | possible |
| `wamezem hwudam` | *they agreed, but only faintly* (`wuhuram hwudam`: *they agreed wholeheartedly*) | possible |

## Let yourself, don't force yourself, promise

**Forms:** `yom vunuvem hwuzam.`, `yol vunuvem hwuzam.`, `yul vowurol hwuzom.`, `yom vudurul hwuzal.` (entry untaught)

**Today:** The parser prints *request, rest, the doer allows it*. The page says only that a say word under a command "states no say", and its one example is `yul yal zahelan vehohel hwuval.`, given as something not to say. It never says what such a command does ask for. The solver has no rule for a command and concludes nothing, which is right.

**Parts:** `yom` asks, `yol` orders and `yul` forbids (`yol vowurol.` *Walk!*). The act word covers the say word. `z` in a say word is the doer: `hwuzam` *lets themself* (`zalazun vezuvel hwuzam.` *Alazun lets themself sleep*), `hwuzom` *makes themself*, `hwuzal` a vow (`zuwen vowurol hwuzal.` *I promise to walk*).

**Meanings considered:**

1. *Let yourself, don't force yourself, promise*: in a command the doer is the listener, so *lets themself* becomes *let yourself*. The command asks for the act and the say together, which is what "covers" means.
2. *Rest, if you'll allow yourself to*: the say word as a condition. But an *if* has its own word, `thohem`, so this guess is weak.

**Best:** *let yourself …*, *don't force yourself to …*, *promise to …*. Examples: `yom vunuvem hwuzam.` "Please let yourself rest." `yom vagamul hwuzam zawan.` "Please let yourself cry." `yul vowurol hwuzom.` "Don't force yourself to walk." `yom vudurul hwuzal.` "Please promise to leave." I found no way to say any of these on the pages. `yom vunuvem.` only asks for the rest.

**Clashes:** `yom vunuvem zuwen.` is *Let me rest* in the speech acts report, with a different person and no say word. `yul vowurol hwuzom.` doesn't forbid the walk itself, only the forcing. The listener who hears just `yul vowurol` hears *don't walk*, so the last word matters. `yol vowurol hwuzem.` (*walk, by your own choice*) gives an order and a free choice at once, so it stays without a meaning. None other found.

**Rating:** strong, because each part keeps its meaning and the English says it the same way. It serves authentic choice and kindness to oneself.

## Allowed to be sad, not allowed in the house

**Forms:** `zuwen godebem hwuzam.`, `zawan godebem hwuvam.`, `zahelan gugomam hwuvor.`, `zuwen gonumul hwuzum.`, `zodozelx al blohahal hwuvul.` (entry untaught)

**Today:** The parser prints *speaker, sad, the doer allows it*. The permission page speaks of a say over an *act*, and all its examples have a verb. The only published say words without a verb are limits, such as `zohahal hwuvol zoel gabobem.` The solver already handles it well: from `zahelan gugomam hwuvor.` it doesn't conclude that Ahelan is glad, and it does conclude that being glad is allowed.

**Parts:** A noun and a `/ɡ/` word are a whole sentence (`zuwen gonumul.` *I am angry*), and so are a noun and a place. The say word covers the whole claim, whatever the claim is. `hwuzam` *lets themself*, `hwuzum` *won't let themself*, `hwuvam` *I'm allowing it*, `hwuvor` *is supposed to*, `hwuvul` *the rules forbid it*.

**Meanings considered:**

1. *The state or the place is what is allowed, forbidden or expected*: the say word does its usual job on a claim that has no verb.
2. *I am sad, and I'm letting it happen*: this adds that the sadness is real. The page rules it out, since a say word never says the thing takes place. Say `zuwen godebem.` first when it does.

**Best:** *let oneself be …*, *it's all right to be …*, *is supposed to be …*, *isn't allowed in …*. Examples: `zuwen godebem hwuzam.` "I let myself be sad." `zawan godebem hwuvam.` "It's all right with me for you to be sad." `zuwen gonumul hwuzum.` "I won't let myself be angry." `zahelan gugomam hwuvor.` "Ahelan is supposed to be glad." `zodozelx al blohahal hwuvul.` "Dogs aren't allowed in the house."

**Clashes:** A say word before a limit is a bar (`zohahal hwuvol zoel gabobem.`), and it needs the `zoel` or `zol`, so the two can't be confused. `zuwen godebem hwuvam.` is refused by the taught rule that your own say is `hwuzam`. None found.

**Rating:** strong, because nothing changes except that the claim is a state. It names the pressure to feel a certain way, and says whose pressure it is, which serves bias awareness.

## Whose rule, whose custom

**Forms:** `hwuvul bluzahal`, `hwuval blegayal`, `hwuvol blohahal`, `hwuvor bluvayal`, `hwuvar blalazun`, `hwuvul blar` (entry untaught)

**Today:** The parser prints *[the rules forbid, school]*. The page teaches a `bl-` word after `v` on `-m` only (`hwuvam blalazun` *Alazun allows it*), and on the other endings only with the vowel `e` (`hwevar blawan`). With `-l` and `-r` it says just *the rules* and *nobody said*. The solver already keeps the sources apart: the same group forbidding and allowing one act is a clash, and two different sources are not.

**Parts:** The `bl-` word after a `v` say word is who has the say. `-l` makes the say a rule, and `-r` leaves it unsaid. So `hwuvul` + `bluzahal` is a ban, by rule, from the school.

**Meanings considered:**

1. *The rules of that group or place; the custom of that group*: the word that names the person on `-m` names the owner of the rule on `-l`, and of the custom on `-r`.
2. *Not allowed in the school*: the noun as the place where the rule holds. For a school or a house the two nearly come to the same thing. A place has its own word, `al`, so the first guess wins.

**Best:** *by the rules of …*, *by the custom of …*. Examples: `zahelan veruvol hwuvul bluzahal.` "The school's rules forbid Ahelan to run." `zahelan vehohel hwuvor bluvayal.` "By the family's custom, Ahelan is supposed to sit." `zahelan vehohel hwuvar blalazun.` "Alazun isn't stopping Ahelan from sitting." `yel zahelan vehohel hwuvul blar.` "Whose rule forbids Ahelan to sit?" Today the pages show only *the rules*, with no owner.

**Clashes:** With a person, `-l` is less clear: `hwuval blalazun` could be *Alazun made it a rule* or *Alazun signed on to it*. The taught `hweval` with a `bl-` word is the second, so the first is left for `hwuval`. `hwevar blalazun` is *I assume Alazun doesn't mind*, and `hwuvar blalazun` is close to it, one vowel away. The two rarely mislead, since both report something unsaid.

**Rating:** strong, because it is the taught pattern with another ending. It serves honest claims: *it's not allowed* hides whose rule it is, and this names the owner.

## They never agreed

**Forms:** `wal hwudam`, `wual hwudam`, `war hwudam`, `wal hwuvam` (entry untaught)

**Today:** The parser prints *[never, they agreed]*. The reader ties `wal` to the say word alone. The solver has no rule for it, so it concludes neither a yes nor a refusal. The pages teach `wal` and its kin before an adjective or a hook only.

**Parts:** `wal` is *never*, about the word right after it (`wal gonumul` *never angry*). `hwudam` is *they agreed* (`zazozon dalazun vayebel hwudam.`).

**Meanings considered:**

1. *There was never a yes*: *never* on *agreed*. The yes is denied, and nothing is said about a refusal.
2. *They refused*: English *they never agreed* can hint at this. But a refusal is its own word, `hwudum`, so a learner who knows both words will keep them apart.

**Best:** *they never / always / sometimes agreed*. Examples: `zazozon dalazun vahuyal. zazozon dalazun vahuyal wal hwudam.` "Azozon hugs Alazun. Alazun never agreed to it." `zazozon dalazun vahuyal wual hwudam.` "Alazun has agreed to it every time." Today word order can say it: in `zazozon dalazun vahuyal hal hwudam.` the *never* comes first and covers the yes.

**Clashes:** The `/h/` words depend on order, and the wrong order is a trap. `zazozon dalazun vahuyal hwudam hal.` is *Alazun agreed that Azozon never does it*. The `/w/` form can't flip like that, because it is tied to its word. If `wal` is misheard as `hal`, the meaning stays the same. `wual hwudam` *agreed every time* sits near `hwodam` *is generally fine with it*: the first counts yeses, and the second is one standing yes.

**Rating:** strong, because *never* and *agreed* give the meaning by themselves. It keeps silence apart from a refusal and from a yes, which consent depends on.

## Working out your own feeling

**Forms:** `theyom thudathumum.`, `theyol thudathumum.`, `thebam blazozon thudathumum.`, `themem thawethumoem.`, `thevemem thudathumum.` (entry untaught)

**Today:** The parser prints *signs, something is off, get away*. The pages teach one word before a lone feeling word, MAY (`thomam thobathumum.` *I may be in danger …*), and a feeling with someone else's name in the how-you-know word (`theyomazozon thawethumul blalazun.`). The solver has no rule for a lone feeling and concludes nothing.

**Parts:** `theyom` says you go by signs (`theyom` in `theyomazozon` *I gather that Azozon …*). `thebam` with a `bl-` word is *I was told by*. `themem` is *to my surprise*. `thevemem` is *I doubt it*. A lone feeling word is a whole sentence about you.

**Meanings considered:**

1. *That is how I know what I feel*: with no other claim in the sentence, the how-you-know word can only be about the feeling.
2. *Something about the signs bothers me*: the feeling is about the signs. This would need a noun or an event for the feeling, and there is none.

**Best:** *from the signs, I'd say I feel …*; *… tells me I seem to feel …*; *to my surprise, I feel …*. Examples: `zobal gegewal. theyom thudathumum.` "My chest is tight. From the signs, something is off for me, and I want to get away." `thebam blazozon thudathumum.` "Azozon tells me that something seems off for me, and that I seem to want to get away." `themem thawethumoem.` "To my surprise, connection is missing, and I want someone with me." Today `thomam` says only that the need *may* be unmet, not what makes you think so.

**Clashes:** `thebamazozon thudathumum.` is *I'm told Azozon feels that something is off*: the name inside the word changes whose feeling it is. The page should set the two side by side. In a longer sentence the word goes with the claim instead: `theyom zalazun vowurol thudathumum.` is *I gather Alazun is walking, and something is off for me*. So the new meaning holds only when the feeling stands alone.

**Rating:** strong, because the feeling is the only thing the word can be about. It joins the page's first step, *start with the body*, to its third, and it admits that people read their own feelings from signs.

## Hope and luck as an answer

**Forms:** `theguyom.`, `theguyom vul.`, `tholezem.`, `yaol tholezem.`, `yuol tholezem.` after a question or a statement (entry untaught)

**Today:** The parser accepts them after another sentence and refuses them at the start of a talk. The page on short replies says a reply may answer with *no*, how often, or how sure (`thomam` *maybe*), and that any other stance word is added to the sentence before. No example adds a hope. The solver goes wrong twice. After `yel zazozon vowurol.` it takes `theguyom.` as *yes, Azozon walks*. And it finds that `yuol tholezem.` contradicts itself, because it adds the walk back in after the *no*.

**Parts:** `theguyom` is *hopefully* and `tholezem` *luckily* (`zazozon tholezem vowurol.` *Luckily Azozon is walking*). `yaol` is *yes*, `yuol` *no*, and a lone `vul` in a reply says *not*.

**Meanings considered:**

1. *I hope so*, *I hope not*, *Yes, luckily*, *No, luckily*: the feeling is about the answer just given. With `theguyom` the matter is still open, as the page says, so on its own it answers neither yes nor no.
2. *Yes, and I'm glad* for a bare `theguyom.`: this is what the solver reads. A person who knew the answer would say `yaol`.
3. *No: luckily he is walking* for `yuol tholezem.`: this follows the letter of the rule that a reply's words go back into the sentence before. No one would mean it.

**Best:** *I hope so* and its kin. Examples: `yel zazozon vowurol. theguyom.` "Is Azozon walking? I hope so." `yel zazozon vowurol. theguyom vul.` "Is Azozon walking? I hope not." `yel zazozon vowurol. yuol tholezem.` "Is Azozon walking? No, luckily." `zalazun vudurul. thodebem.` "Alazun left. That makes me sad." Today you repeat the whole sentence: `theguyom zazozon vowurol.`

**Clashes:** A bare `tholezem.` after a question says *luckily* without saying which way, so it needs `yaol` or `yuol` in front. After a statement it is clear. The rule for short replies needs one more line: after `yuol`, a feeling is about the *no*. None other found.

**Rating:** strong, because every one is a phrase people say daily, and the parts give it. It serves honest claims, since *I hope so* no longer passes for *yes*.

## A command that asks for their yes

**Forms:** `yom dalazun vahuyal hwudam.`, `yul dalazun vahuyal hwudar.`, `yum dalazun vahuyal hwudum.`, and the same with `b` for a receiver (entry untaught)

**Today:** The parser prints *prohibition, Alazun, hug, they are assumed to agree*. The page says such a word "states no say" and stops there. The solver concludes nothing.

**Parts:** The command covers the say word, as in *let yourself* above. `d` is the one it's done to: `hwudam` *they agreed*, `hwudar` *I assume they're fine with it*, `hwudum` *they refused*.

**Meanings considered:**

1. *Do it with their yes; don't do it on an assumed yes; don't do it against their no*: the command is about the act and the say together.
2. *Don't hug Alazun. They're probably fine with it*: the say word as a remark beside the command. The page's rule that the command covers it speaks against this. A learner who thinks in English may still hear it.

**Best:** *with their yes*, *on an assumed yes*, *against their no*. Examples: `yom dalazun vahuyal hwudam.` "Please hug Alazun, with Alazun's yes." `yul dalazun vahuyal hwudar.` "Don't hug Alazun on a yes you only assume." `yum dalazun vahuyal hwudum.` "Please don't hug Alazun against their no." Today it takes two sentences: a ban, and then what would lift it.

**Clashes:** `yul dalazun vahuyal.` forbids the hug outright, and the longer sentence forbids it only on those terms. A listener who misses the last word hears the stricter order, which is the safe way to be wrong. With `yom … hwudam` a missed last word loses the condition, so that one is weaker. `yem zuwen dalazun vahuyal hwudam.` is the taught way to ask whether they agree.

**Rating:** possible: the parts give it, but the remark guess is near, and the page would have to say that the yes is a condition of the order. It serves consent directly.

## How full a yes is

**Forms:** `wamezem hwudam`, `wuhuram hwudam`, `waburom hwudam`, `wohalal hwuvul`, `wamezem hwuvor` (entry untaught)

**Today:** The parser prints *[slightly, they agreed]*. The pages teach these words before an adjective, an adverb, a restrictor and a feeling word. The reader can't place one before a say word and leaves it unread. The solver then concludes nothing about the yes.

**Parts:** `wamezem` *slightly*, `wuhuram` *completely*, `waburom` *sort of* and `wohalal` *extremely* grade the word right after them (`wohalal thawethumoem.`). A say word is an `/h/` word, like the adverbs they already grade (`welazem hadurom` *very hastily*).

**Meanings considered:**

1. *How strongly the yes, the no or the demand was meant*: a faint yes, a wholehearted yes, a strict ban.
2. *How much of the act they agreed to*: `wuhuram hwudam` as *agreed to all of it*, and `wamezem hwudam` as *agreed to a little of it*. This guess is near for *completely*, less so for *slightly*.

**Best:** *how strongly it was meant*. Examples: `zazozon dalazun vahuyal wamezem hwudam.` "Alazun agreed to Azozon's hug, but only faintly." `zazozon dalazun vahuyal wuhuram hwudam.` "Alazun agreed wholeheartedly." `zahelan vehohel wohalal hwuvul.` "The rules strictly forbid Ahelan to sit." `yem zuwen dawan vahuyal wuhuram hwudam.` "Are you completely all right with me hugging you?" The pages have no way to grade a yes.

**Clashes:** By the rule for these words, what they grade still holds. So `wamezem hwudam` still reports a yes, and someone could use it to pass off a reluctant yes as enough. `waburom hwudam` *sort of agreed* is the more honest word when the yes is in doubt. `hwudar` is different: there nobody said anything.

**Rating:** possible, because the second guess competes on *completely*. It would serve consent, since a yes can be faint and people should be able to say so.

## Also tried

- **A thing or an act alone before a say word** (`zodozelx hwuvul.`, `zeruvol hwuvul.`): *No dogs*, *No running*, as on a sign. It is easy to guess, but a page says a noun with no verb, no place and no `/ɡ/` word is not a sentence. `zodozelx vuzuvem hwuvul.` says it within the rules, and `yul odozel.` *No dogs!* is taught.
- **A plain label with a hook** (`zuwen gonumul el blalazun.`, `zuwen gevemul ul blodozel.`, `zuwen gewemul ol blahelan.`): *angry at*, *afraid of*, *worried for*. The hooks match the urge vowels, so there is a case for it. But each has a close rival: *at Alazun's place*, *since the dog*, *for Ahelan's sake*. It was the first one left out of the eight above.
- **A `bl-` word right after a label** (`zuwen gonumul blalazun.`): the parser takes it, and nothing tells *angry at Alazun* from *angry, to Alazun's mind*.
- **Feeling words closed with a join** (`thunathumem thunathumum thol.` *mostly I want to take it up, and partly to get away*; `… thel` *one or the other*; `thunathumem thul.` *it's not that*): this follows from the taught joins for stance words. The `thol` one deserves an example, since the page tells you to name the stronger of two pulls.
- **How often you feel it** (`war thudathumum.`, `wal thudathumum.`): *sometimes*, *never*. It is the same idea as `war thevemem` in the restrictors report. `hual`, `hanurul` and `hragel` before a lone feeling word are refused.
- **A topic before a lone feeling** (`xanurul thudathumum.`): *as for the night, something is off for me*. It follows from the rule for topics.
- **`vul` after a lone feeling** (`thudathumum vul.`): it parses, but there is no act to deny. `thudathumum thul.` does the job.
- **A question over a lone feeling** (`yel thudathumum.`, `yel thudathumam blawan.`): a feeling word stays yours in a question, so nothing is asked. `yel thunathumum theyomawan.` *Do you feel your say was taken, and want to get away?* follows from the rule for someone else's feeling. It is a kind way to check a guess and deserves an example.
- **A command over a lone feeling** (`yol thudathumum.`, `yul thudathumum.`, `yom thudathamam.`): two guesses, *feel it* and *do something, I feel this*, and neither wins.
- **Yourself, a place or a group as the one the urge points at** (`thudathumom bluwen.` *something is off, and I want to do something for myself*; `thunathumum blohahal.`; `thunathumem blual.`): these follow from the taught rule that it can be *someone or something*. The first deserves an example.
- **A motive with an urge** (`zuwen vowurol thobathomum.`): *I walk for my health, and I want to get away*. It follows, and `wowethomem goyom` *curious about* is taught.
- **A feeling word before another adjective** (`zedudal wobathumum gohamul.` *the tea is frighteningly hot*): it follows from `wuwathumuor guzezam` *frustratingly slow*.
- **Feeling words on other letters** (`/z/`, `/d/`, `/b/`, `bl-`, `/v/`, `/h/`, `/x/`, `/y/`), or with `-n` or `-x`: refused. The first set is in the report on sakes.
- **Attitudes with other endings** (`theguyol`, `theguyor`, `theguyon`): `-r` is the taught *that same hope*, and `-n` makes a name. `-l` pulls two ways, *a settled hope* and the everyday noun *crossed fingers*. `-x` is refused.
- **Attitudes graded, joined or counted** (`wohalal theguyom` *I really hope*, `theguyom thewemum thal` *I hope and I worry, and that's all*, `wual thonumum`): they follow from the rules for stance words and degree words.
- **An attitude in a command** (`yol vowurol thewemum.`): the feeling stays the speaker's, as a feeling word's does.
- **A say word with a blank** (`yel zazozon hwuvam var.` *What may Azozon do?*, `yel zar vowurol hwuvam.` *Who may walk?*, `yel zazozon vowurol hwuvam blar.` *Who said Azozon could walk?*): these follow from the rules for blanks.
- **An unnamed or listed source** (`hwuvam blar` *somebody allows it*, `hwuvum blal` *nobody forbids it*, `hwuvam blalazun blahelan blal`): these follow from the rules for joins.
- **A say word with a count, a time or *not*** (`hwuvam hragel`, `hanurul hwuvam`, `vowurol vul hwuvam` *may stay out of it*): the taught order rule gives each one.
- **`hal` after a say word** (`hwudam hal`): two guesses, *only with their yes* and *they agreed that it never happens*. The parser and the order rule give the second. The same goes for `hwudam hwuvam hal`, which looks like *both agreed* and isn't. `hel`, `hol` and `hul` there are refused.
- **A say word as an answer** (`hwuvem.` *it's up to you*, `yael hwovam.` *sure, any time*): these follow from the rule for short replies.
- **The weather** (`zerulal hwuvor.`): English *it's supposed to rain* is a forecast, but the parts say that custom demands rain. No good meaning.
- **A participant who isn't there** (`zazozon vowurol hwudam.`, `zodozel hwudam.`): it parses with no one for `d` to name, so it says nothing.
- **Say words on other letters, with another letter in the middle, or with two-vowel answers** (`gwudam`, `hwugam`, `hwuvaem`): refused.

## Trouble found

- **Solver:** after `yel zazozon vowurol.`, the replies `yuol tholezem.`, `yuol hanurul.` and `yuol thahum blerulal.` each clash with themselves, and `zazozon vowurol.` is then answered *both*. A bare `yuol.` gives *no*, as it should. The reply `theguyom.` is taken as a yes.
- **Parser:** a subject with only a say word is accepted (`zodozel hwuvul.`), while a subject with any other lone `/h/` or `/th/` word is refused (`zodozel hadurom.`, `zazozon thebam.`). The page on *there is* says that a noun with no verb and no `/ɡ/` word is not a sentence.
- **Parser:** `zazozon vowurol hwudam.` is accepted, although the sentence has no one for `d` to name.
