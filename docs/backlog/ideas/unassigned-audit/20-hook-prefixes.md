# Unassigned forms: Hook prefixes

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

A hook prefix is one word made of a role letter, a hook's vowels, `x` and a root: `guoxuvuvul` is *anti-fighting* (`uol` *against* + `uvuvul` *fight*). Today it goes on `/ɡ/`, `/z/`, `/d/`, `/b/` and `/h/`.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `xuoxuvuvul` | *now, about an opponent of fighting* (a topic) | strong |
| `wuxuzubam gadamul` | *tired from effort*: the relation belongs to the adjective | strong |
| `zuonxawulol` | *"Against the Wind"*: the whole phrase is a name | strong |
| `gaxawahaxal`, `guaxaraxem` | *can be in a shop*, *can't be debt-free yet* | strong |
| `zezahoxaexowulan` | *Station-on-Water*: a name with a hook inside | strong |
| `vuoxuvuvul`, `vuaxaram` | *oppose fighting*, *get out of debt*: act so as to stand in that relation | possible |
| `thuoxuvuvul` | *speaking as someone against fighting* | possible |
| `yuoxuvuvul` | *No to fighting!* (a slogan or a shout) | possible |
| `yoxazozon` | *Supporter of Azozon!* (a call) | possible |
| `goxazuvoxal` | *can be for swimming* (ability after an act) | possible |
| `zanaxoxohoyol` | *a book for a child*: a hook between two roots | possible |
| `zwuzuoxuvuvul` | *someone who opposes fighting* (at least once) | possible |
| `gaaxohalal` | *deep in the ocean* (a doubled vowel) | weak |
| `geaxavuvul` | no good meaning | none |
| `gouxavuvul` | no good meaning | none |

**A pattern worth knowing first.** The number prefixes have the same shape (role letter, body, `x`, root), and they already take every role letter. `vruwuxahuyayel` is a verb, `wruwuxubemum` describes an adjective, `thragexezuyol` is a stance word, `yruwuxahuyayel` is a shout and `xruwuxahuyayel` is a topic. So a learner who meets hook prefixes on five letters has a reason to expect the other five.

In the examples, a proposed word is rejected by the parser today. I checked each sentence around it with a live word in the same place.

## A topic

**Forms:** `xuoxuvuvul`, and the return `xuoxuvuvur` (entry `hookPrefixSlot`)

**Today:** The parser rejects it: a hook prefix does not go on `/x/`. The note says there is no guess yet and asks *a topic by stance?*

**Parts:** `/x/` with a noun and its ending opens a topic (`xodozel. zazozon vowurol.` *Now, about the dog. Azozon walks.*). The topic page lets any compound do this, role compounds too: `xwozeduyol. zalen vezuvel.` *About a teacher: they sleep.* The rest of the word is the same as in `zuoxuvuvul` *an opponent of fighting*. `-r` on a topic word goes back to an earlier one.

**Meanings considered:**

1. *Now, about an opponent of fighting*: the noun reading, moved to the topic slot. Nothing speaks against it.
2. *Now, about being against fighting*: the stance itself as the topic. An `/x/` word names a thing the way `/z/` does, and `zuoxuvuvul` is a person or thing, so this comes second.

**Best:** *now, about an opponent of fighting*. Example: `xuoxuvuvul. zalen vezuvel.` "About an opponent of fighting: they sleep." And `xuoxonam. zazozon dalen vayebel.` "About an opponent of the policy: Azozon sees them." Today there is no way the parser takes: it rejects an adjective or a hook after a topic word (`xeyel guoxuvuvul.`), although the topic page's summary allows both.

**Clashes:** The six linkers (`xahom`, `xezem` and the rest) are fixed roots, and no hook prefix looks like one. The joins between clauses are `/x/` + vowels + ending (`xuol`), with no `x` after the vowels. None found.

**Rating:** strong, because every part keeps its job and `xwozeduyol` already does the same with the other kind of person word. The gap looks like an oversight.

## A relation on an adjective

**Forms:** `wuoxuvuvul` (entry `hookPrefixSlot`)

**Today:** The parser rejects it. The note asks *a degree of opposition?*

**Parts:** A `/w/` word is a detail on the describing word right after it. It isn't only a degree: `zazozon wanurul wal guzemel.` is *Azozon is never sleepy at night*, and `wodetham gohamul` is *hot in a way that gives pleasure*. The hook prefix already says on `/h/` how the clause stands to a thing (`hoexohahal` *houseward*). On `/w/` it says how the adjective stands to that thing.

**Meanings considered:**

1. *The quality holds in that relation*: *tired from effort*, *sleepy at home*, *careful by habit*. This is `/h/` moved down to the adjective, which is the taught difference between `/h/` and `/w/`.
2. *A degree*: *opposedly big*. It works for no hook, so no learner would stay with it.

**Best:** *the quality holds in that relation*. Examples: `zazozon wuxuzubam gadamul.` "Azozon is tired from effort." `zahelan waoxuzebum guyulom.` "Ahelan is careful by habit." `zazozon waxohahal guzemel.` "Azozon is sleepy at home."

It also fills a gap. In `zazozon dahelan wuxuzubam gadamul vayebel.` "Azozon sees Ahelan, tired from effort", the effort belongs to the tiredness. With the free hook (`dahelan gadamul ul bluzubam vayebel`) the parser ties *from effort* to the whole sentence, so it can be the seeing that comes from effort.

**Clashes:** With `/ɡ/`, `gaxohahal guzemel` says two things: *at home*, and *sleepy*. With `/w/` it is one. `wuzubam gadamul` (no hook) is a looser *tired, in the effort way*. A restrictor (`wal`, `wual`) has no `x` in it. One English trap: `woxohoyol gelazem` would be *big, for a child's sake*. It would not be *big by the standard of children*, because `ol` never means that. The page should say so.

**Rating:** strong, because it follows from the letter alone, and the "degree" guess makes no sense with any hook. It helps honest claims, since it says exactly where or why a quality holds.

## The whole phrase as a name

**Forms:** `guenxavuvul`; `zuonxawulol`, `duonxawulol` (entry `reserved.hookPrefix.named`)

**Today:** Not a word. It was left open because "it would need a job of the hook's `-n` inside a word". (`avuvu` in the listed spelling is not a dictionary root, so I use real ones.)

**Parts:** The free hook already has a job for `-n`: it makes the whole phrase it holds together into a name. `dedudal en dogudal` is the cafe *Coffee-Instead-of-Tea*, and `vozuyel aon bledudal` is the titled act *Singing-Using-Tea*. The prefix writes the hook's own ending right before `x`, as in `gemxohahal` from `em`. So `uon` + `awulol` *wind* gives `…uonxawulol`.

**Meanings considered:**

1. *A thing named "Against the Wind"*: the free hook's `-n`, unchanged.
2. *Against a wind that has a name*: but a name on the root is written at the end, and that is live. `zoxazozon` is *a supporter of Azozon*.

**Best:** *a thing whose name is that phrase*: a song, a ship, a shop, a book. Examples: `zazozon duonxawulol vozuyel.` "Azozon sings *Against the Wind*." `zahaval guonxawulol.` "The ship is the *Against the Wind*." Titles like this are everywhere in English (*Into the Wild*, *On the Road*). Aloud there is no short way today. The final `-n` is taken, since `duoxawulon` is *an opponent of Awulon*. In writing you can use a fence: `d@[uol blawulol]`.

**Clashes:** `duomxawulol` *something contrary to the wind* is one sound away. `m` against `n` carries meaning at the end of every content word, so that is an ordinary risk here, but before `x` it is harder to hear. The rule on word shape would have to let `n` stand before `x`. It already lets `m` and `r`, and `nx` is said at the end of words (`zazozonx`). If this is taken, `zonxual` (a name on a hooked join) should be looked at again too.

**Rating:** strong, because the letter, its place and its job are all taught, and the stated reason for leaving it open overlooks the job it has.

## Can be in that relation

**Forms:** `gaxawahaxal`, `guaxaraxem`, with any ability vowel (entry `reserved.hookPrefix.nested`, first of three kinds)

**Today:** Not a word. The reason given is that you can't guess which piece the added part covers.

**Parts:** `x` + `a` / `e` / `o` / `u` before the ending is *can*, *can't yet*, *can't just now*, *can never*. It goes on verbs and adjectives (`zebayol gozuyexal.` *The police officer can sing*). `gaxawahal` is the adjective *in a shop*, and `guaxaram` is *debt-free*.

**Meanings considered:**

1. *Can be [in a shop]*: the ability covers the whole adjective.
2. *In [something that can be a shop]*: ability belongs on verbs and adjectives, and a shop is neither. This makes almost no sense.

**Best:** *can be, can't be, in that relation*. Examples: `zanal gaxowulaxal.` "The book can go in water." `zazozon guaxaraxem.` "Azozon can't be debt-free yet." `zohahal gaexowulaxul.` "The house can never stand on water." Today you say it with a separate word: `zazozon guaxaram hodaxem.` or `zanal wodaxal gaxowulal.`

**Clashes:** The reach ending sits in the same place and covers the whole word: `guoxuvuvuthul` is *against fighting this time*. So the two endings would agree. The hook's `x` is followed by a whole root and the ability `x` by one vowel, so the word splits one way only. The same ending on `/z/`, `/d/`, `/b/` or `/h/` should stay out, as it does on other nouns and adverbs.

**Rating:** strong when the root is a thing or a state, because the second reading makes no sense. *Can't be debt-free yet* leaves the door open, as *yet* does elsewhere. Roots that name an act are less clear, so they have their own section below.

## A name with a hook inside

**Forms:** `zezahoxaexowulan` (entry `reserved.hookPrefix.nested`, second kind: a prefix after another root, here with the name ending)

**Today:** Not a word, for the same reason: which piece does the hook cover?

**Parts:** A hyphenated name is roots joined by `x` with `-n` at the end. `dezahoxowulan` parses today as the name *Ezaho-Owulan* (*station*, *water*). In such a name the roots are labels in order, and none of them is the kind. `ae` is *on*, as in `gaexowulal` *on the water*.

**Meanings considered:**

1. *Station-on-Water*: the hook stands between two labels and says how they go together, as in *Stratford-upon-Avon*.
2. *A station on the place named Owulan*: this names the same place, so it does no harm.

**Best:** *a name of the form A-on-B*. Example: `zazozon dezahoxaexowulan vayebel.` "Azozon sees Station-on-Water." Today the name has to leave out the *on*, or be spelled as a phrase with a named hook.

**Clashes:** `dezahoxowulan` without the hook stays a different name. `zuonxawulol` (above) has no root in front, so the two kinds of name can't be mixed up. None found.

**Rating:** strong, because place names of this shape are familiar, and the "which piece" question falls away when both guesses pick out the same place.

## A verb

**Forms:** `vuoxuvuvul` (entry `hookPrefixSlot`)

**Today:** The parser rejects it. The reason, also in design-decisions.md, is that the verb would have to say which act carries the stance (opposing, campaigning, refusing), and the hook does not tell.

**Parts:** The reason is only half true. The dictionary already gives every hook a plain act, on the root *walk*: `owurolal` *enter*, `owurolael` *mount*, `owuroloel` *head for*, `owurolul` *leave*, `owurolual` *exit*, `owuroluel` *traverse*, `owurolol` *serve*, `owurolaol` *wield*, `owuroluol` *oppose*. Campaigning and refusing are both ways of opposing, so *oppose* is the plain one.

**Meanings considered:**

1. *Act so as to stand in that relation to the root*: `vuoxuvuvul` *oppose fighting*, `vuaxaram` *get out of debt*, `vuexohalal` *cross the ocean*, `voexohahal` *head for the house*.
2. *Put something into that relation*: with a `/d/` word, `danal vaxubogal` *box a book*. English does this too (*to shelve*, *to unbox*). It can live beside the first, since the `/d/` word shows it.
3. *Be in that relation*: *is in the house*. `/ɡ/` with no verb already says that, and `/v/` names an act, so this is weaker. It is still a guess someone will make for *in* and *at*.

**Best:** *do what brings you, or the `/d/` thing, into that relation*. Examples: `zazozon vuaxaram.` "Azozon gets out of debt." `zahelan vuexohalal.` "Ahelan crosses the ocean." `zazozon vuoxuvuvul.` "Azozon opposes fighting." `zazozon danal vaxubogal.` "Azozon boxes a book." Today you say `zazozon vavobol ual blaram.` or `zahelan dohalal vowuroluel.`

**Clashes:** `zazozon guoxuvuvul.` says what Azozon is, and the verb says what Azozon does. `vuvuvul` is *fight*, the opposite act, but a whole syllable apart. In `dohahal vowurolal` *enters a house* the `/d/` word is the place, while here the place is inside the word and `/d/` is the thing moved. The page would have to point that out. The entry in design-decisions.md under *Hook prefixes* would have to change.

**Rating:** possible. Opposition, support and paths are easy to guess. The cost is *go in*, *put in* and *be in* for the place hooks. It keeps holding a view apart from acting on it, which helps honest claims.

## Where the speaker stands

**Forms:** `thuoxuvuvul` (entry `hookPrefixSlot`)

**Today:** The parser rejects it. The note asks *a stance word for "as an opponent"?*

**Parts:** A `/th/` word says how the speaker stands toward the whole claim. An ordinary root there can say how you are speaking: `thagebem` *to be clear*, `thavewom` *frankly*. The hook prefix names what someone stands in relation to. On `/th/`, that someone is the speaker.

**Meanings considered:**

1. *Speaking as someone against fighting*: where I stand as I say this.
2. *And that is a stand against fighting, I'd say*: a verdict on the event, in the way `thewemum` *worryingly* is. The event's own relation belongs on `/h/` (`huoxuvuvul`), but `thewemum` makes this guess a real one.

**Best:** *speaking from that position*. Examples: `thuoxuvuvul zahelan vowurol.` "Speaking as someone against fighting: Ahelan walks." `thoxazozon zonam guwathum.` "Speaking as a supporter of Azozon: a policy makes me less able to do things well." `thaoxezugom zahelan vowurol.` "Going by the evidence, Ahelan walks." Today it takes a sentence of its own: `zuwen guoxuvuvul.` "I am against fighting."

**Clashes:** `zahelan vowurol huoxuvuvul.` is about the walking. The *policy* root alone is barred on `/th/` (`thonam` is rejected, since rules are said with say words), so `thuoxonam` *speaking as someone against the policy* would need a line saying that the bar is on the bare root only. `hwozeduyol` *as a teacher* names the role the act is done in, and stays on `/h/`. *Going by the evidence* comes near the evidence words (`theyom`), which say how you know. That form should be taught as the ground you go by, never as a substitute for them.

**Rating:** possible, because the verdict reading is a real rival. It is still the most valuable form in the group: saying which side you are on as you make a claim is bias awareness in one word.

## A slogan

**Forms:** `yuoxuvuvul` (entry `hookPrefixSlot`; the ending is `-l` or `-m`)

**Today:** The parser rejects it. The note asks *a call by stance?*, which is the next section.

**Parts:** `/y/` with `-l` or `-m` is a shout or a reaction: `yemel.` *What a surprise!*, `yuvuvul.` *Fight!* What you react to can already follow with a free hook: `yohumal ol blabugel.` *Hooray for peace!* On the number prefixes, `/y/` gives a shout as well: `yramoxodoram` *Zero it!*

**Meanings considered:**

1. *No to fighting!*, *For peace!*, *All aboard!*: the bare relation, called out. English slogans have this very shape.
2. *An opponent of fighting!*: shouted because you see one, as `yagayul` is *Guard!* shouted as an alarm.
3. *Don't fight*: a listener may hear an act word in the vowels.

**Best:** *a slogan or a shout of that relation*. Examples: `yuoxuvuvul.` "No to fighting!" `yoxabugel.` "For peace!" `yaxahaval.` "All aboard!" (*in the ship*) `yoexohahal.` "Homeward!" Today you need `yohumal ol …`, which adds a cheer you may not mean.

**Clashes:** Right after `/y/`, a vowel usually means an act or an answer: `yul` *don't*, `yol` *do*, `yel` a question, `yuol` *false*, `yael` *sure*. Those words end right after the vowels, and here `x` and a root follow, so the written forms never meet. In speech the first syllable may mislead. `yuxohahal` (*From the house!*) starts like *don't*. With `uo` the echo of `yuol` helps.

**Rating:** possible, because `yagayul` points to the second guess and the act vowels are close. It lets people take a side out loud without making a claim or giving an order.

## A call by stance

**Forms:** `yoxazozon`, `yuoxuvuvun`, and `-r` to call the same one again (entry `hookPrefixSlot`, with the ending that calls)

**Today:** The parser rejects it.

**Parts:** On `/y/`, `-n` always calls someone: `yalazun.` *Alazun!*, and by kind `yagayun.` *Guard!* Role compounds do it too (`ywuzuvuvun`, *you who fight!*). `zoxazozon` is *a supporter of Azozon*.

**Meanings considered:**

1. With a name as the root, *Supporter of Azozon!* The `-n` is there both for the name and for the call, so there is one guess.
2. With an ordinary root, `yuoxuvuvun` could be *Opponent of fighting!* (a call by kind) or *Opponent of Uvuvun!* (`zuoxuvuvun` parses as the second today). The calling rule favors the first and the noun forms favor the second.

**Best:** *you who stand in that relation!* Example: `yoxazozon. zawan vowurol.` "Supporter of Azozon! You walk." Today you call with a noun and an adjective.

**Clashes:** `yazozon.` calls Azozon, and only `ox` keeps the supporter apart. The `-l` form is the shout above, as `yagayul` and `yagayun` already differ.

**Rating:** possible. It is clear with a person's name. With an ordinary root two guesses are equally close.

## Ability after an act

**Forms:** `goxazuvoxal`, `guoxuvuvuxal` (entry `reserved.hookPrefix.nested`, the same shape as `gaxawahaxal`, with an act as the root)

**Today:** Not a word.

**Parts:** The same as in *Can be in that relation*, but the root names something you do: `azuvol` *swim*, `uvuvul` *fight*. Such a root takes ability by itself (`gazuvoxal` *can swim*).

**Meanings considered:**

1. *Can be [for swimming]*: the ability covers the whole word, as the reach ending does.
2. *For [being able to swim]*: a real reading, since *can swim* is a word. `guoxuvuvuxal` would then be *against being able to fight*.

**Best:** the first, by the same rule as for things. Example: `zowulal goxazuvoxal.` "The water can be used for swimming." Today: `zowulal wodaxal goxazuvol.`

**Clashes:** `zowulal goxazuvol.` says the water is for swimming, with no *can*. The rival is the same spelling, so the page would have to state the rule once: what comes after the root covers the whole word.

**Rating:** possible, because one rule settles it, but a learner could guess either way before hearing the rule.

## A hook between two roots

**Forms:** `zanaxoxohoyol`, `zodozexuoxuvuvul` (entry `reserved.hookPrefix.nested`, second kind, with an ordinary ending)

**Today:** Not a word. The reason is that you can't guess which piece the hook covers.

**Parts:** In a compound the last root is the kind, and the one before narrows it (`dohoyoxanal` *a child's book*, one kind of book). A hook prefix covers everything after it (`guoxohahaxowurol` *against walking in houses*). Between two words, a hook ties the first to the second (*a book for a child*).

**Meanings considered:**

1. *A book for a child*, *a dog against fighting*: the hook ties the two roots, as in *jack-in-the-box*. The head comes first, which breaks the rule that the last root is the kind.
2. *A thing for children, of the book sort*; *an opponent of fighting, of the dog sort*: the compound rule kept strictly. In most words it picks out the same thing.
3. *An opponent of dogfighting*: this is live already, with the hook in front (`zuoxodozexuvuvul`).

**Best:** *A that stands in that relation to B*. Example: `zazozon danaxoxohoyol vayebel.` "Azozon sees a book for a child." Today you say `danal goxohoyol`, two words.

**Clashes:** `zodozexuvuvul` (*a dogfight*) lacks the hook. `zuoxodozexuvuvul` has the same pieces in another order and means something else, so the order has to be learned. The first two readings part when the first root isn't a thing that can hold the stance.

**Rating:** possible. The two best guesses usually agree, but the word seems to put its kind first, against the one rule for compounds.

## Someone who acts in that relation

**Forms:** `zwuzuoxuvuvul`, `zwozuoxuvuvul`, `dwudaxubogal` (entry `reserved.hookPrefix.nested`, third kind: a prefix as the stem of a role compound)

**Today:** Not a word.

**Parts:** `zwuz-` + an act is *someone who does it* (once is enough), and `zwoz-` is a practiced role: `zwuzuvuvul` *someone who fights*, `zwozuvuvul` *a fighter*. The middle letter `d` is the one it is done to. The stem has to name an act, and a hook prefix names one only if the verb above gets its meaning.

**Meanings considered:**

1. *Someone who opposes fighting*, *someone who gets out of debt*: the verb's meaning, put into a role compound.
2. *An opponent of someone who fights*: this needs the hook in front of the role part, so it is another order.

**Best:** *the one who does the act of the verb*. Examples: `zwuzuaxaram vezuvel.` "Someone who got out of debt sleeps." `zwozuoxuvuvul vowurol.` "A campaigner against fighting walks." Today `zuaxaram` is only *someone debt-free*, which doesn't say they were ever in debt.

**Clashes:** `zwozuvuvul` *a fighter* differs by `uox`, a full syllable. `zuoxuvuvul` *an opponent* names a stance, and `zwuz-` would name a deed, which is the difference design-decisions.md draws between the two kinds of word. The other middle letters (`h`, `g`, `w`, `th`, `y`, `x`) would follow from the verb in the same way.

**Rating:** possible, and only together with the verb. If `vuoxuvuvul` stays unassigned, there is no act here and this is *none*.

## A doubled vowel

**Forms:** `gaaxohalal`, `geexohahal`, and the same with `oo` and `uu`, before `x` or `mx` (entry `reserved.hookPrefix.noHookVowels`; the entry's own spellings show the next two kinds)

**Today:** Not a word: there is no hook with these vowels.

**Parts:** The hook is `a` *in*, `e` *at*, `o` *for* or `u` *from*. Saying a thing twice makes it more insistent elsewhere: `yul yul` *don't, I mean it*, `yuol yuol` *no, no*. But those are whole words. No word outside a letter code has the same vowel twice in a row.

**Meanings considered:**

1. *Deep in*, *right at*, *all for*, *far from*: the relation, more so.
2. *House to house*: one place after another, as in *door to door*. This is a fair guess for `ee`.
3. A slip for the single vowel.

**Best:** *more fully in that relation*. Example: `zahaval gaaxohalal.` "The ship is deep in the ocean." Today: `zahaval welazem gaxohalal.`, with a degree word.

**Clashes:** `gaxohalal` differs only by one more beat of the same vowel, so the two would be hard to tell apart by ear. The taught vowel pairs are always two different vowels.

**Rating:** weak, because doubling works on words, not vowels, and the difference is almost impossible to hear.

## A pair in the wrong order

**Forms:** `geaxavuvul`; also `eo` and `oa`, before `x` or `mx` (entry `reserved.hookPrefix.noHookVowels`)

**Today:** Not a word: `ea` is no hook. The live one is `ae` *on*.

**Parts:** A pair without `u` combines its two vowels (`ae` = *in* + *at* = *on*), and pairs are always written in the order `u`, `a`, `o`, `e`. A combination has no first and second, so the other order carries nothing.

**Meanings considered:**

1. *The relation turned around*: `gaexohahal` is *on the house*, so `geaxohahal` would be *with a house on it*. It is a neat idea, and `oa` would be *used for* against `ao` *using*. But nowhere in Ageben does swapping two vowels swap two things.
2. *The same as `ae`*, misspelled: what nearly every reader would think.

**Best:** no good meaning.

**Clashes:** The turned-around meaning would sit one slip away from its own opposite. `geaxohahal` and `gaexohahal` hold the same sounds.

**Rating:** none, because the parts give only the live hook spelled wrongly, and the one other idea would turn a slip into a false claim.

## A pair with `u` last

**Forms:** `gouxavuvul`; also `au` and `eu`, before `x` or `mx` (entry `reserved.hookPrefix.noHookVowels`)

**Today:** Not a word: `ou` is no hook. The live one is `uo` *against*.

**Parts:** In a live pair, `u` comes first and turns the other vowel around: `o` *for*, `uo` *against*; `a` *in*, `ua` *out of*. No pair ends in `u`.

**Meanings considered:**

1. *Not in that relation*: `goux-` *not for it* (but not against it either), `gaux-` *not in*. It borrows `u` *not* from the joins. *Neutral* would be a useful word, but `ou` and `uo` use the same `u`, and nothing shows that one of them is the milder.
2. *The same as `uo`*, misspelled.

**Best:** no good meaning. *Not for it* already has a clear form: `zazozon goxonam gul.` "Azozon is not pro-policy." *Neither for nor against* is `zazozon goxonam guoxonam gul.`

**Clashes:** `gouxonam` *not for the policy* against `guoxonam` *against the policy*: a slip would make a neutral person an opponent.

**Rating:** none, because `u` already does its turning from the front, and a second job at the back would blur the very difference it was meant to mark.
