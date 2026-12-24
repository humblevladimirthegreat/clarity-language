# Unassigned forms: Vowel series and tone marks

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `vozuyexoel`, `gozuyexoel`, `hodaxoel` | *is getting to where they can sing*, *is getting there* | strong |
| `thobathuem` | *ought not to, for the sake of health* | strong |
| `?&zalazun`, `?;guzemel` | *Alazun and no one else, I think*; *sleepy, I think, dear* | strong |
| `vozuyexuel`, `gozuyexuel`, `hodaxuel` | *can sing by now* (couldn't before) | possible |
| `vozuyexuol`, `gozuyexuol`, `hodaxuol` | *can sing just now, though usually can't* | possible |
| `vozuyexael`, `gozuyexael`, `hodaxael` | *can sing as things stand* (the situation allows it) | possible |
| `guwathoel`, `thuwathoem` | *on the way to building my skill, not there yet* | possible |
| `guwathaol`, `thuwathaom` | *puts my skill to use* | possible |
| `guwathuol`, `thobathuom` | *not meant for my skill*; *at the expense of my health, by choice* | possible |
| `gobathuel` | *one to avoid, for my health* | possible |
| `%&zalazun` | *Alazun, of all people* (teasing) | possible |
| `?%`, `!%` | *or so I say, with a grin*; *laughing out loud* | possible |
| `!;`, `&;` | *with all my heart*; *you, dear, and no one else* | possible |
| `vozuyexual`, `vozuyexuam`, `gozuyexual`, `hodaxual` | *used to be able to sing, and no longer can* | weak |
| `vozuyexaol`, `gozuyexaol`, `hodaxaol` | *can sing, with something to help* | weak |
| `guwathual`, `thuwathuam` | *good for my skill, except this time* | weak |
| `guwathael`, `thuwathaem` | *good for my skill, but thanks to the situation* | weak |
| a whisper mark (`,` before a word) | *just between us* | weak |
| a low-voice mark (no sign fits) | *settled, and I mean it* | weak |
| `?!%`, `?!;` and other mixes of three | *What?!*, laughing; *Oh no, really?!*, with care | weak |
| a sarcasm mark | no good meaning | none |
| a mark for any other voice (sad, tired, sung), and mixes of four or five marks | no good meaning | none |

**What the group shows.** Three entries, and each gives a reason that is only partly true.

- *"No voice job is left"* (entry 1) is wrong about the whisper. The entry says `;` covers quiet, but the page gives `;` as *warm, affectionate*. A secret said with `;` sounds loving, not secret. The entry is right about sarcasm.
- *"Two vowels after ability `x` are not guessable"* (entry 2) tested only two guesses, *can again* and *it depends*. The language has a rule for vowel pairs, and the entry never tries it.
- *"Label reach uses those stacks"* (entry 3) is true, but it blocks nothing. A sake root never takes label reach, so the pair is free on a sake root.

**The rule for vowel pairs.** Joins teach it: *a pair with `u` first inverts the other vowel, and any other pair combines its two vowels*. Label reach adds that the other pairs read like the hooks: `ae` *on*, `ao` *using*, `oe` *toward*. It also warns against reading a pair as one vowel followed by the other. I test every pair against this rule first, and against the plain sum of the two vowels second.

**One cost all pairs with `u` first share.** If the second vowel is missed, `xue` and `xuo` turn into `xu` *can never*, and `thue` turns into `thu` *detracts from*. The language has a guard for this: `u` has the highest pitch, so a pair that starts with it falls in pitch, and the other three pairs rise.

**How I checked.** The parser rejects every ability pair and every sake pair. I checked the rest of each sentence with a live word in the same place, such as `vazuvoxel` for `vazuvoxoel`. The parser accepts the mixes of existing tone marks as they are.

**Overlap.** Group 40 looked at the same sake pairs, mostly on the clause. I judged them afresh, with the noun first, since that is what entry 3 lists. I say where we differ.

## Getting to where you can (`xoe`)

**Forms:** `vozuyexoel`, `gozuyexoel`, `hodaxoel`, `vodaxoel`, `wodaxoem`, `gwozeduyoxoel`, and the same with any act word and any ending (entry `reserved.abilityStackedVowel`, which covers this pair but lists only pairs with `ua`)

**Today:** Not a word. The entry says two vowels after ability `x` can't be guessed. It never tries this pair.

**Parts:** `x` + vowel is *can* or *can't* (`vozuyexel` *can't sing yet*). `oe` is *toward* in three places: the hook `oel` *toward*, the feeling pull *turn to someone*, and the label `gwoezeduyol` *is becoming a teacher*.

**Meanings considered:**
1. *getting to where they can*: *toward* read on *can*. The label already does this, since *toward the role* is *becoming*.
2. *can't right now and can't yet*: the sum of `o` and `e`. It agrees with the first as far as it goes: they can't at the moment, and it won't stay that way.

**Best:** *is getting to where they can*. Examples: `zuwen vazuvoxoel.` "I'm getting to where I can swim." `zodozel gowuroxoel vezuvel.` "The dog that's learning to walk is asleep." And with no act named, `zuwen hodaxoel.` "I'm getting there." Today the nearest is `zuwen vazuvoxel.` *I can't swim yet*, which doesn't say that anything is moving. `zuwen thelol vazuvoxal.` *I can't swim yet, but I surely will* is a forecast, not a report of progress.

**Why it is worth having:** it lets you credit progress honestly, in yourself or someone else, without claiming the ability too soon.

**Clashes:** `vozuyethoel` *is becoming a singer* differs by one sound. It is about taking up a practice, and this is about being able, the same difference as between `vozuyethol` and `vozuyexal`. `gwoezeduyol` *is becoming a teacher* has its pair at the front, and `gwozeduyoxoel` would be *is getting to where they could be a teacher*. The join `xoel` stands alone between clauses, never inside a word. If one vowel is missed, the listener hears *can't right now* or *can't yet*, which are both still true.

**Rating:** strong, because three families agree on *toward*, the sum of the vowels doesn't disagree, and a misheard vowel does little harm.

## Ought not to, for a sake (`thue` on the clause)

**Forms:** `thobathuem`, `thuwathuel`, and the same with any sake root and ending, on `/th/` (entry 3, open list, no row; the parser's rule is `sakeStackedVowel`)

**Today:** Rejected: *a sake stance is one vowel*.

**Parts:** `e` in a sake word is *ought to* (`thobathem`). A `u` first inverts it. By itself `u` in a sake word is *detracts from*.

**Meanings considered:**
1. *ought not to, for this sake*: *ought to* inverted.
2. *it detracts, so I advise against it*: the sum. It comes to the same advice.
3. *ought to, for everyone's sake but this person's*: from the label pair `thue` *except with this pair*. Nobody gives such advice.

**Best:** *ought not to, for this sake*. Example: `zazozon vowurol thobathuem blwuzor.` "Azozon ought not to walk, for their own health." The endings stay those of advice: `-l` you asked, `-m` you didn't, `-r` try it out. Today you say `zazozon thobathem blwuzor vowurol vul.`

**Clashes:** `thobathum` *detracts from my health* says the act is happening, and this word doesn't. `thobathem` *ought to* is what's left if the `u` is missed, which is the opposite advice. The feeling word `thobathumem` has its second vowel after the `m`.

**Rating:** strong, because the pair rule and the sum lead to the same place. Group 40 reached the same meaning and rating.

## Two marks that mix cleanly (`?&`, `?;`)

**Forms:** `?&zalazun`, `? & …` written as one stack, `?;guzemel`, and either order of the two marks (*untaught*: the entry `reserved.newToneMark` asks for new signs, and these are mixes of signs that exist)

**Today:** The parser accepts them. The page says two marks *mix their tones*, but gives a meaning only to `?!`, `%;` and `&!`. So a reader has a rule and no example.

**Parts:** `?` is *unsure, open* with a raised voice. `&` is *this one, not another* with stress and a slower voice. `;` is *warm* with a soft voice. The taught mix `&!` is *this one, and you feel strongly about it*.

**Meanings considered:**
1. For `?&`: *this one and not another, I think*. It is built just as `&!` is. A rival would be *is it this one or another?*, but a mark never asks.
2. For `?;`: *I think so, dear*, a gentle, careful guess. On a question it is a tender way of asking.

**Best:** *this one, I think*; *gently unsure*. Examples: `?&zalazun degodel vozedal.` "I think it was *Alazun* who ate the cake." `zawan ?;guzemel.` "You're sleepy, I think, dear." `yel ?;zawan genemul.` "Are you hurt, love?"

**Why it is worth having:** `?&` marks the exact point where a claim about a person is only a guess. That serves honest claims, since blame often rests on just that word.

**Clashes:** None found. I checked `?zalazun` *Alazun, I think*, `&zalazun` *Alazun, not someone else*, and `;zalazun` *dear Alazun*. The voices don't get in each other's way: one is pitch, the others are stress, speed and softness.

**Rating:** strong, because the rule for mixes is taught and the parts give one reading.

## Can by now (`xue`)

**Forms:** `vozuyexuel`, `gozuyexuel`, `hodaxuel`, `vodaxuel`, `gwozeduyoxuel`, and the same with any act word and ending (entry `reserved.abilityStackedVowel`, covered but not listed)

**Today:** Not a word.

**Parts:** `xe` is *can't yet* (`vozuyexel`). A `u` first inverts the vowel after it, and the opposite of *not yet* is *already*. The language pairs the two itself: `thelom` *not yet*, `havem` *already*.

**Meanings considered:**
1. *can by now, after a time when they couldn't*: *not yet* inverted. The hook `uel` *through* fits too: they have come through to it.
2. *it isn't that they can't yet*: only a denial. This would leave open whether they can.
3. *can sing with anyone but this person*: from the label pair `thue`. It would need a `bl-` person after it.

**Best:** *can by now*. Example: `zalazun vowuroxuel.` "Alazun can walk by now." After an injury this is *can walk again*, one of the guesses the entry turned down. Today you say `zalazun havem vowuroxal.`

**Why it is worth having:** plain `vowuroxal` hides that there was a time before. This word notices the change, which is what gratitude needs.

**Clashes:** `vowuroxel` *can't walk yet* and `vowuroxul` *can never walk* are each one vowel away, and both say the opposite. The label word `vozuyethuel` *a singer, except with this person* differs by one sound.

**Rating:** possible, because the rule and the pair *not yet* / *already* lead there, but a missed vowel turns it into its opposite.

## Can just now, though usually not (`xuo`)

**Forms:** `vozuyexuol`, `gozuyexuol`, `hodaxuol`, `vodaxuol`, `gwozeduyoxuol`, and the same with any act word and ending (entry `reserved.abilityStackedVowel`, covered but not listed)

**Today:** Not a word.

**Parts:** `xo` is *can't right now*, and the page adds *they usually can*. A `u` first inverts it.

**Meanings considered:**
1. *can right now, though usually can't*: both halves inverted. A dip turns into a good moment.
2. *can after all*: only the first half inverted, so the temporary *can't* is over. This lands close to `xue`.
3. *can, in spite of something*: from the hook `uol` *against* and the feeling pull *push back*.

**Best:** *can right now, though usually can't*. Example: `zalazun vowuroxuol.` "Alazun can walk just now." You would say it of someone whose strength comes and goes. Today `zalazun vowuroxal haver.` *Alazun can walk already, just for now* is near, but it says a change has come, and nothing about what is usual.

**Why it is worth having:** a good day is easily taken for a cure. This word keeps the claim honest in both directions.

**Clashes:** `vowuroxul` *can never walk* is what's left if the `o` is missed. `vozuyethuol` *sings as themselves, not in the role* differs by one sound. The polar word `yuol` *no* has the same pair, and a learner may hear a *no* in it.

**Rating:** possible, because the inversion is neat but can be done in two ways.

## Can, as things stand (`xae`)

**Forms:** `vozuyexael`, `gozuyexael`, `hodaxael`, `vodaxael`, `gwozeduyoxael`, and the same with any act word and ending (entry `reserved.abilityStackedVowel`, covered but not listed)

**Today:** Not a word.

**Parts:** `ae` on a label is *the situation, not the person* (`zalazun gonumuthael.` *Alazun is angry, but it's the situation*; `gwaezeduyol` *a teacher by circumstance*). As a hook, `ael` is *on*. After `x` a vowel is about *can*.

**Meanings considered:**
1. *can, because the situation allows it*: the label meaning, carried over to *can*.
2. *can in part, not fully yet*: the sum of `a` *can* and `e` *can't yet*. English *sort of can*.
3. *it depends*: the entry's own guess. The first meaning is the nearest thing to it that the parts give: the *can* rests on the situation.

**Best:** *can as things stand*. Example: `zahelan vozuyexael.` "Ahelan can sing here, as things stand." The room and the hour allow it, and nothing is said about their voice. Today plain `zahelan vozuyexal.` covers both, and to name the condition you need an *if* sentence: `zuwen vowuroxal thohem blarl zerulal vezohul.` "I can walk if the rain stops."

**Why it is worth having:** English *can* mixes skill and chance. When someone *can't*, people tend to blame the person and overlook the circumstances. This pair is about exactly that bias.

**Clashes:** The second meaning is a real rival, since a learner who adds the vowels gets *partly able*. `vozuyethael` *a singer, but it's the situation* differs by one sound, and its meaning is a near relative.

**Rating:** possible, because the label pair points straight at it, but the sum of the vowels says something else that also makes sense.

## On the way to a sake (`thoe`)

**Forms:** `guwathoel`, `thuwathoem`, `wuwathoem goyom`, and the same with any sake root and ending (entry 3, open list, no row)

**Today:** Rejected like every pair here.

**Parts:** `oe` is *toward*, as above. On any other root, `thoe` is *becoming* (`zalazun venumuthoel.` *Alazun is becoming someone who misstates*).

**Meanings considered:**
1. *on the way to serving this sake*: *becoming* read on a sake word.
2. *ought to be done for this sake and no other reason*: the sum of `o` *done for* and `e` *ought to*. On a noun it doesn't work, since advice is about acts.

**Best:** *on the way to serving this sake, not there yet*. Example: `zanal guwathoel.` "My book is starting to build my skill." On the clause: `zuwen vudurol thuwathoem.` "I dance, and it's beginning to build my skill." Today the nearest is `zuwen vudurol thomam thuwatham.` "I dance, and that may build my skill", which is a guess and not a movement.

**Clashes:** The feeling word `thuwathamoem` *proud, and I want to turn to someone* has the same pair after the `m`. A learner could mix them up. The ending would say how long the payoff will last, as it does after `a` and `o`.

**Rating:** possible, because *toward* is clear, but the feeling word is close and the ending needs explaining. Group 40 agrees.

## Puts the skill to use (`thao`)

**Forms:** `guwathaol` (the entry's own example), `thuwathaom`, `wuwathaom goyom`, and the same with any sake root and ending (entry 3, open list, no row)

**Today:** Rejected.

**Parts:** The hook `aol` is *using* (`aol blegowol` *using a cane*). On a label, `thao` is *using the role*. In a sake word `a` alone is *serves* and `o` alone is *done for*.

**Meanings considered:**
1. *draws on this sake, puts it to use*: the reading the pair rule gives.
2. *done for this sake, and it does serve it*: the sum. Someone who has just learned the four sake vowels would try this first.

**Best:** *draws on it, puts it to use*. Example: `zanal guwathaol.` "My book takes all my skill." On the clause: `zuwen vudurol thuwathaom.` "I dance, and it puts my skill to use." There is no short way to say it today. With `aol bluwam` you can name the skill as a tool, but not as something you value.

**Why it is worth having:** `guwatham` says what a thing gives you. This would say what it asks of you.

**Clashes:** The second meaning is the cost. It has a clear live form: `zuwen vowurol thobatham thobathom.` The first meaning is easy with skill, understanding and strength, and harder with others: *draws on beneficence* takes some thought. The feeling word `guwathamaol` has its pair after the `m`.

**Rating:** possible, because two good guesses compete. Group 40 chose the second one. I choose the first, because the label page tells the reader not to add the two vowels up. The user would have to pick one.

## Not meant for the sake, or against it (`thuo`)

**Forms:** `guwathuol`, `thobathuom`, `wuwathuom goyom`, and the same with any sake root and ending (entry 3, open list, no row)

**Today:** Rejected.

**Parts:** `o` in a sake word is *done for this sake* or, on a noun, *what it's for* (`guwathom`). A `u` first inverts it. The hook `ol` *for* becomes `uol` *against*. On a label, `thuo` is *not in that role*.

**Meanings considered:**
1. *not meant for this sake*: the purpose is set aside, as the label sets a role aside.
2. *goes against this sake, by choice*: *for* turned into *against*, as in the hooks.

**Best:** On a noun, *not meant for this sake*. Example: `zogudal gobathuol.` "My coffee isn't there for my health." On an act, *at its expense, by choice*. Example: `zuwen varuyol thobathuom.` "I write at the expense of my health, and I know it." Today a noun takes `zogudal gobathom gul.`, and the act has only `thobathum`, which says there is harm but not that you chose it.

**Why it is worth having:** both say openly what you chose and what you gave up. That serves authentic choice.

**Clashes:** The two meanings differ in an important point, since the first claims no harm. One rule for both places would be better, and I can't find one that sounds right in both. `gobathum` *detracts from my health* is what's left if the `o` is missed.

**Rating:** possible, because each meaning is natural in its place, but they are not the same meaning.

## A thing to avoid, for a sake (`thue` on a noun)

**Forms:** `gobathuel`, `guwathuem`, `wobathuel goyom`, and the same with any sake root and ending (entry 3, open list, no row)

**Today:** Rejected twice over. The pair is refused, and even single `the` can't go on a noun: *it is about an act, not a noun*.

**Parts:** The same as *ought not to* above, on the letter that describes a noun.

**Meanings considered:**
1. *one to avoid, for this sake*: advice against using the thing.
2. *good for this sake, except for one person*: from the label pair `thue`. It would suit an allergy, but after a sake word a `bl-` person already means *whose sake*.

**Best:** *one to avoid, for this sake*. Example: `zogudal gobathuel.` "My coffee is one to skip, for my health." Today you need an act: *I ought not to drink it*.

**Clashes:** It stands or falls with `the` on a noun, which group 41 looked at (`zewal gawethel`, *one to use*, rated possible). If that stays closed, this one must too. `gobathum` *detracts from my health* states a harm, and this gives advice.

**Rating:** possible, because the step from *ought not to do* to *not to be used* is small, but the page says advice goes on no noun.

## This one, of all people (`%&`)

**Forms:** `%&zalazun`, `%&gewedem`, and the other order `&%` (*untaught*: a mix of two marks that exist)

**Today:** The parser accepts it. The page doesn't give it a meaning.

**Parts:** `&` is *this one, not another*, stressed and slow. `%` is *joking, not meant literally*, with a smile. The taught mix `&!` is *this one, and you feel strongly about it*.

**Meanings considered:**
1. *this one, of all people*: a teasing contrast, built just as `&!` is.
2. *so-called*: this very word is not meant literally. English does it with a drawn-out word, *Oh, that's **great***. The voice of `%&` is the same: slow, stressed, not serious.

**Best:** *this one, of all people*. Example: `%&zalazun havem vezuvel.` "*Alazun*, of all people, is already asleep." Today `&zalazun` has the contrast without the tease.

**Clashes:** On a name the first meaning wins. On a describing word the second is at least as likely: `zawan %&gewedem.` could be "You're *healthy*, all right!" and mean the reverse. That is the sarcasm the entry talks about.

**Rating:** possible, because the pattern of `&!` gives the first meaning, but on a quality the sarcastic guess may win.

## Joking, but how? (`?%`, `!%`)

**Forms:** `?% …`, `!% …`, attached or standing alone, in either order (*untaught*: mixes of marks that exist)

**Today:** The parser accepts them. The page doesn't give them a meaning.

**Parts:** `%` is *joking*. `?` is *unsure*, and `!` is *strong feeling*, louder.

**Meanings considered:**
1. For `?%`: *or so I say*: you play at being unsure, with a grin.
2. For `?%`: *half joking, and I really don't know*: both marks taken at their word.
3. For `!%`: *laughing out loud*, hamming it up.
4. For `!%`: *biting*: a joke with anger in it.

**Best:** *or so I say, with a grin*; *laughing out loud*. Examples: `?% zuwen degodel vozedal.` "I ate the cake … or did I?" `!% zuwen degodel vozedal.` "Ha, I ate the cake!"

**Clashes:** In `?%` it isn't clear what isn't meant literally, the claim or the doubt. That matters for honesty, because a listener can't tell whether you know. In `!%` the two moods differ, but the page says of `!` that *the words say which* feeling it is, and that helps here too. `%%` *broad teasing* is a near neighbour of `!%`.

**Rating:** possible, because the rule for mixes gives a meaning, but each has a second one close by.

## Warm and strong, warm and pointed (`!;`, `&;`)

**Forms:** `!; …`, `&;dawan`, attached or standing alone, in either order (*untaught*: mixes of marks that exist)

**Today:** The parser accepts them. The page doesn't give them a meaning.

**Parts:** `;` is *warm*, said softly. `!` is *strong feeling*, said louder. `&` is *this one*, stressed and slow.

**Meanings considered:**
1. For `!;`: *with all my heart*. Strong feeling and affection are easily felt together.
2. For `&;`: *you, dear, and no one else*.

**Best:** as above. Examples: `!; zuwen dawan volamal.` "I love you with all my heart!" `zuwen &;dawan volamal.` "It's *you* I love, dear."

**Clashes:** The meanings are clear. The trouble is the voice: `!` makes you louder and `;` makes you softer, and stress in Ageben is loudness, so `&` pulls against `;` too. `&;` can still be heard by its slow pace. For `!;` nothing is left to hear, and a listener will take it as `!` or as `;`. `;;` *very tender* is a safer way to write the same feeling.

**Rating:** possible, because a reader gets it at once, but a speaker can hardly say `!;`.

## No longer able (`xua`)

**Forms:** `vozuyexual`, `vozuyexuam`, `gozuyexual`, `hodaxual` (the entry's own four), `vodaxual`, `gwozeduyoxual` (entry `reserved.abilityStackedVowel`)

**Today:** Not a word. This is the pair the entry calls *not guessable*, and here it is close to right.

**Parts:** `xa` is *can*. `ua` as a hook is *out of*, in a feeling word *let go*, in a join *everything but*, and on a label *except this time*.

**Meanings considered:**
1. *used to be able to, and no longer can*: *out of* read on *can*. The pull *let go* fits.
2. *can't*: *can* inverted by the rule. But the three *can't* vowels already say that, and say which.
3. *can, except this time*: from the label pair `thua`. That is what `xo` already means: *can't right now, usually can*.
4. *can do anything but sing*: from the join.

**Best:** *no longer able*. Example: `zahelan vozuyexual.` "Ahelan can't sing any more." With no act named: `zuwen hodaxual.` "I can't do it any more." Today you say `zahelan huvum vozuyexal.` The endings `-l` and `-m` would not change the *can*, as on any ability word.

**Clashes:** `vozuyexul` *can never sing* is what's left if the `a` is missed, and it is also the nearest in meaning. `vozuyethual` *a singer, except this time* differs by one sound.

**Rating:** weak, because four families give four answers and the rule itself gives only a plain *can't*.

## Can, with help (`xao`)

**Forms:** `vozuyexaol`, `gozuyexaol`, `hodaxaol`, `vodaxaol`, `gwozeduyoxaol`, and the same with any act word and ending (entry `reserved.abilityStackedVowel`, covered but not listed)

**Today:** Not a word.

**Parts:** The hook `aol` is *using*, and the label `thao` is *using the role*. As a join, `ao` is *A, then B*. After `x`, `a` is *can* and `o` is *can't right now*.

**Meanings considered:**
1. *can, using something*: able with a cane, with notes, with a friend's help.
2. *can for now, and then can't*: from the join *A, then B*.
3. *can, but not right now*: the sum. That is word for word what `xo` means.

**Best:** *can, with something to help*. Example: `zuwen vowuroxaol.` "I can walk, with help." Today you say `zuwen vowuroxal aol blegowol.` "I can walk with a cane", which is clear and also names the help.

**Clashes:** The second meaning says almost what `xuo` would say, and the third repeats `xo`. If the `a` is missed, `vowuroxol` *can't walk right now* denies what you said.

**Rating:** weak, because three guesses compete, and the best one leaves out what you are using.

## Good for it, except this time (`thua`)

**Forms:** `guwathual`, `thuwathuam`, `wuwathuam goyom`, and the same with any sake root and ending (entry 3, open list, no row)

**Today:** Rejected.

**Parts:** On any other root `thua` is *a type, except this time* (`zazozon venumuthual.` *Azozon is a type who says untrue things, except this time*). In a sake word `a` is *serves* and `u` is *detracts*.

**Meanings considered:**
1. *serves this sake, except this time*: the label meaning, with the same three sounds in the same place.
2. *doesn't serve it*: *serves* inverted. `gobatham gul` says that, and `gobathum` nearly does.
3. *serves every sake but this one*: from the join.
4. *both good and bad for it*: the sum, and the closest to *it depends*. Today: `zanal guwatham guwathum gam.`

**Best:** *good for it, except this time*. Example: `zogudal gobathual.` "My coffee usually does me good, but not today." Today it takes two sentences.

**Clashes:** The guesses don't even agree on whether the thing is good for you. A plain sake word says nothing about *usually*, so the first meaning adds a part that no sake vowel has.

**Rating:** weak, because the label pair gives a useful meaning but three others compete. Group 40 found no good meaning. It didn't try the label reading.

## Good, thanks to the situation (`thae`)

**Forms:** `guwathael`, `thuwathaem`, `wuwathaem goyom`, and the same with any sake root and ending (entry 3, open list, no row)

**Today:** Rejected.

**Parts:** On any other root `thae` is *the situation, not the person*. As a hook `ae` is *on*. In a sake word `a` is *serves* and `e` is *ought to*.

**Meanings considered:**
1. *it does me good, but that's the situation, not the thing*: the label meaning.
2. *it does me good, so keep it up*: the sum. On a noun the *ought to* half has no job.
3. *it rests on this sake*: from the hook.

**Best:** *good for it, thanks to the situation*. Example: `zogudal gobathael.` "My coffee does me good, but it's the break that does it." Today it takes two sentences.

**Clashes:** After a label with `thae`, a `bl-` word names the situation. After a sake word, a `bl-` word names whose sake it is. So the word could never say *which* situation. The sum would also leave the ending with two readings, how long the payoff lasts and how welcome the advice is.

**Rating:** weak, because three guesses compete and the label meaning loses its `bl-` word here. Group 40 rated the pair weak too, with the second meaning.

## A whisper mark

**Forms:** no spelling exists. I looked at `,zalazun` and `, zalazun …`, and at the other signs the language doesn't use: `:`, `*`, `'`, `^`, `/` (entry `reserved.newToneMark`)

**Today:** The parser reads none of these signs at the start of a word. The reason given is that `;` covers quiet. It covers a soft voice, but its meaning is *warm*.

**Parts:** A mark has two parts, a sign and a voice. The voice is easy: everyone takes a whisper to mean *only for you*. The language's own root `uhamu` agrees, *hush* and *confidentiality*. The sign is the hard part. The best I found is `,`: it looks like `;` without the dot, so less voice.

**Meanings considered:**
1. *just between us*: what whispering says about the words.
2. *quietly, so as not to wake anyone*: the other reason to whisper. The words usually show which it is.

**Best:** *just between us*. Example: `, zalazun vudurul.` "(Whispering) Alazun is leaving." Today you can say it in words: `thuhamum zalazun vudurul.` "In confidence, Alazun is leaving." The page teaches that pattern with *frankly* and *to be clear*, and the parser accepts it with this root.

**Clashes:** A whisper has no pitch. `?` is said with pitch alone, so `,?` could not be spoken, and the vowels lose the pitch that helps to tell them apart. A comma also looks like punctuation to most readers, and inside numbers it separates groups. The other signs suggest other things: `*` looks like emphasis, `:` like *here it comes*.

**Rating:** weak, because the voice is understood at once but no sign tells a reader that it's a whisper.

## A low-voice mark

**Forms:** no spelling exists. I looked at `.zalazun` and `¿zalazun` (entry `reserved.newToneMark`, under its *…*)

**Today:** The parser accepts neither. The entry says no voice job is left. One is: `?` raises a word's pitch, and no mark lowers it.

**Parts:** `?` is a raised voice, *open, not settled*. The mirror image would be a lowered voice, *settled*.

**Meanings considered:**
1. *settled, and I mean it*: the opposite of `?` in voice and in meaning.
2. *grave*, *sad*: a low voice often means this too.

**Best:** *settled, and I mean it*. Example: `zalazun vezuvel.` said low, "Alazun is asleep. That's that." Today you say how you know it, with a stance word, or `yal yal` for an insisted statement.

**Clashes:** No sign works. A `.` ends a sentence, so one in front of a word would look like the end of the sentence before. `¿` looks like a question, the very opposite. A lowered word keeps the order of its vowel pitches, just as a raised one does, so the voice itself would do no harm.

**Rating:** weak, because the mirror of `?` is a sound idea, but a low voice has a second meaning and no sign fits.

## Three marks in one stack

**Forms:** `?!%`, `?!;`, and other stacks of three different marks, in any order (*untaught*: the parser accepts them, and the page says nothing against them)

**Today:** Accepted. The rule sets a limit of two of a kind, but no limit on the number of kinds.

**Parts:** `?!` is *surprised and doubtful* (*Wait, what?!*). The third mark adds its own tone.

**Meanings considered:**
1. For `?!%`: *What?!*, laughing.
2. For `?!;`: *Oh no, really?!*, with care.

**Best:** as above. Examples: `?!% zalazun vowurol.` "Alazun, walking?! Ha!" `?!; zawan genemul.` "You're hurt?! Oh, love."

**Clashes:** No other form is touched. But a speaker has to raise, press and soften the voice at once, and a listener will hear two of the three at most.

**Rating:** weak, because it works on paper when two of the marks are already a known pair, and few people would manage it aloud.

## A sarcasm mark

**Forms:** no spelling exists (entry `reserved.newToneMark`)

**Today:** Left open because `%` covers it. Here the reason holds.

**Parts:** Sarcasm says one thing and means the reverse. `%` is already *not meant literally*. For orders there is `yul yol`, which sounds like *do* and means *don't*.

**Meanings considered:**
1. *the reverse of what I say*: a sign that says so in writing. But dry sarcasm works by having no special voice, and a tone mark stands for a voice. There would be nothing to say aloud.
2. *biting, not playful*: a harsher `%`. The mixes `!%` and `%&` come near this, as shown above.

**Best:** no good meaning for a new sign. Today you say `% zalazun gewedem.` "Alazun is healthy, sure." In words, `thabamem` on the root for *irony* would be *ironically*, and the parser accepts it.

**Clashes:** A mark that turned a claim into its opposite would break the page's main rule: a mark changes the voice and never what the sentence does. If a listener missed it, they would believe the reverse.

**Rating:** none, because the only new thing it could add is a reversed claim, and a mark must not do that.

## Marks for other voices, and very long stacks

**Forms:** no spelling exists for a sad, tired, scared, sung or put-on voice (entry `reserved.newToneMark`, under its *…*); stacks of four or five different marks, such as `!?%;` (*untaught*, accepted by the parser)

**Today:** A new sign is rejected. The long stacks are accepted without a word about them.

**Parts:** A new sign has no parts, so nobody could work out its meaning. A long stack has parts, but they pull against each other: strong and soft, joking and unsure.

**Meanings considered:**
1. *sad*, *tired*, *scared*: `!` already marks strong feeling and leaves it to the words to say which. A feeling word says it better.
2. *in someone else's voice*: a quote in brackets already does this, and a mark inside the brackets is the quoted person's own tone.
3. For a long stack, *mixed feelings*: true of any stack, so it says nothing.

**Best:** no good meaning.

**Clashes:** None, because there is no meaning to clash with. The page could say that a stack holds two or three kinds of mark at most, since the voice can't carry more.

**Rating:** none, because a new sign would have to be explained each time, and a stack of four can't be heard.
