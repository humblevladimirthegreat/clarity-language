# Unassigned forms: Numbers, free forms, part 3 of 5

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `growamoyamol` (`g#0e0`) + `bl-` word | *that very person*, zero steps away | strong |
| `growamoyamom` (`g~#0e0`) + `bl-` word | *like a second self to that person* | possible |
| `graebal` (`g_+1`) | *labeled +1*, a label above zero | possible |
| `gruowamoyabal` (`g#-1e0`), `gruowadoyabal` (`g#-1e2`) | *the most distant relative* of that generation | possible |
| `zruowamoyabal` (`z#-1e0`) | *the most distant relative*, as the noun | possible |
| `zrowamoyamol` (`z#0e0`) | *the person themself*, the one a family is counted from | possible |
| `yrowamoyamon` (`y@#0e0`) | *Self!*, said to yourself | possible |
| `growubayamol` (`g#0e-1`), `growabayamol` (`g#0e1`) | *the inner parent*, *the inner child* | weak |
| `yruowamoyaban` (`y@#-1e0`) | a joking call to your most distant relative | weak |
| `gruowamoyabam` (`g~#-1e0`) + `bl-` word | *about as distant as a relative gets* | weak |
| `gruowamoyamol` (`g#-0e0`) | no good meaning | none |

**What the group shows.** Each of the three reasons for leaving these open is only partly true.

- *"Labels carry no sign"* (entry 1): one label does. `gruebal` is a label below zero, with its minus said out loud. The rest of the reason, about a count and a rank, fits `rao` and not `rae`, which joins a count vowel to a label vowel.
- *"No farthest relative to count back from"* (entry 2): this is true of a family with no limit. It is not true of the relatives in a room, the versions of a document, or a family as far as anyone has traced it.
- *"None is closer than 1"* (entry 3): this is true of other people. In your own generation there is one person at zero steps, and that is you. The page nearly says so: "nobody is their own relative and the count starts at siblings" (`generations.md`).

The parser rejects every proposed form. I checked the rest of each example by putting a live number word, or `gorel`, in its place.

## Zero steps away: that very person

**Forms:** `zalazun g#0e0 blazozon vowurol.` (`growamoyamol`; entry 3, row `number.reserved.kinZero`)

**Today:** The parser rejects it with `kinZero`. It was left open because "nobody is closer than the closest".

**Parts:** `g` describes the noun before it. `ro` is a rank. `wa` + `mo` is `e0`, the person's own generation, as in `growamol` *sibling*. `ya` + `mo` is the digit 0. The digit is a closeness, as in `growamoyadol` *first cousin* (2). The `bl-` word says whose relative it is.

**Meanings considered:**

1. *that very person*: the digit is worked out by counting steps up to a shared ancestor and down again. In your own generation a sibling is one up and one down, so 1. A first cousin is two and two, so 2. Zero up and zero down never leaves you, so 0 is you. Nothing has to be added to the rule.
2. *twin*: "closer than a sibling" could suggest it. But a twin is one step up and one down, so the rule already makes a twin 1.
3. *no relation at all*: from the English "zero closeness". The digit grows as people get further away, so 0 can't be the far end.

**Best:** *that very person*. Example: `zagayul growamoyamol blazozon.` "The guard is Azozon himself." In a family: `zalazun growamoyamol blazozon vowurol.` "Alazun, who is Azozon himself, walks." Today you say `zagayul gorel blazozon.`

**Clashes:** `growamol` and `growamoyabal` are both *sibling*, and `growamoyadol` is *first cousin*, so one digit separates *sibling*, *self* and *cousin*, as it does all through the kin table. `gromol` is *numbered zeroth* and `gromowal` is *disqualified*; neither has `ya`. `x#0e0` keeps its reading, *the zeroth point of this level*, because the role letter already decides whether the digit counts members or closeness. Two sentences would have to change: the one on `generations.md` that rules out the digit 0, and the one on `special-values.md` that repeats it.

**Rating:** strong, because the taught rule for closeness gives *self* with no extra step, and the two rival guesses both fail that rule. It says the same as `gorel`, which is no objection.

## Someone like a second self

**Forms:** `growamoyamom` (`g~#0e0`; *untaught*, though `number.reserved.kinZero` rejects it with every ending)

**Today:** The parser rejects it with `kinZero`, like the form on `-l`. No entry lists it.

**Parts:** The number is the one above, *that very person*. `-m` on a kin number is *someone in that place who isn't strictly that relative*: `zalazun growamom blazozon.` is "Alazun is like a sibling to Azozon."

**Meanings considered:**

1. *like a second self to that person*: this is `growamom` one step closer. A friend can be like a sibling, and a closer friend can be like another you.
2. *a stand-in for that person*: `growubam` is a step-parent, someone who really fills the place. By that model this could be a deputy or a double. *On behalf of* is already `hanem` / `ganem`, but a learner could still guess it.

**Best:** *like a second self to that person*. Example: `zalazun growamoyamom blazozon.` "Alazun is like a second self to Azozon." Today the nearest is `zalazun growamom blazozon.` (*like a sibling*). It would let you thank someone for a closeness that *friend* and *sibling* both undersell.

**Clashes:** `zalazun gorem blazozon.` is "Alazun is basically Azozon", a claim that two names match for practical purposes. That is near in words but different in point: `gorem` is about who is who, and this is about how close two people are. The meaning depends on the form above being taken as *self*.

**Rating:** possible, because `-m` leads there directly, but *stand-in* is a fair second guess and `gorem` sits close by.

## A label above zero

**Forms:** `zazozon dogozelx grazal graebal vayebel.` (`graebal`; entry 1, row `number.reserved.stackRae`). The row takes the same marker on every role letter. With no digits it would be `grael` (*untaught*), and before a root `draebaxurahal` (*untaught*).

**Today:** Not a word. The reason given is that labels carry no sign, and that a count and a rank go on separate words. In writing, `g_+3` is also refused, by the live rule `number.labelUnsigned`.

**Parts:** A stack puts two marker vowels on one number. In `rue` the `e` is the label and the `u` is the minus: `gruebal` is *labeled −1*. The vowel `a` is the plus, as in `gragel`, and as in `rua`, which is written `+-`. So `rae` is a label with a plus, written `_+`.

**Meanings considered:**

1. *labeled +1*: swap the `u` of `gruebal` for `a`, and the minus becomes a plus. It suits any scale with a zero in the middle, where people say the plus: floors, time zones such as UTC+3, the day after a launch.
2. *a number that is both a name and an amount*, such as *the Big Five*: this comes from taking `a` as *count* and not as *plus*. A count on `-n` already does it (`grazan`, a count as a title), so few would look for it here.
3. *a phone number with its plus* (`+44`): a learner may well try it. But that plus means *dial out first*, not *above zero*, and the page already writes the code as `_44`.

**Best:** *labeled +1*, above zero. Example: `zazozon debahal graebal vayebel.` "Azozon sees parking level +1." Today you say `zazozon debahal grebal vayebel.` (*parking 1*), and the listener has to work out that it isn't `gruebal`. The entry's own sentence would mean "Azozon sees five cats, labeled +1."

**Clashes:** `grebal` *labeled 1* is one vowel away and usually names the same place, so mishearing it does little harm. `gruebal` *labeled −1* is also one vowel away and names the opposite place, but that risk is there today between `gragel` and `grugel`. `grabal` is the count *one*. The real clash is with stated rules: `number-markers.md` says "Labels are unsigned" and "A `_` label never takes a sign". The second is already loose, since `_-` is a live form. Both would have to say *a plain label*. Letters would stay out, as they do on `rue` (D-62), so a grade such as *B+* is not covered.

**Rating:** possible. The guess is easy for anyone who knows `gruebal`, but it goes against two stated rules, and the `+44` reading would tempt people.

## The most distant relative, after a noun

**Forms:** `zalazun g#-1e0 blazozon vowurol.` (`gruowamoyabal`), `zeyel gruowadoyabal vowurol.` (`g#-1e2`; both entry 2, row `number.reserved.kinFromEnd`). A higher digit, as in `g#-2e0`, is the same kind: *second most distant*.

**Today:** The parser rejects them with `kinFromEnd`. The reason is that there is no farthest relative to count back from.

**Parts:** `ruo` counts from the last one: `gruobal` is *the last*. The exponent is the generation: `e0` your own, `e2` two down. The digit of a kin number is a closeness, counted outward from the closest. Counted from the other end, 1 is the farthest.

**Meanings considered:**

1. *the most distant relative of that generation*: every part keeps its job. The set has to have an edge, but so does the set behind `gruobal`: "the last book" needs a shelf.
2. *the youngest*: on `/x/` the same digits do mean *the last member* (`x#-1e2`, the last point two levels down). And `gruobal growabal` is already *the youngest child*, two words with the same pieces. For children and grandchildren this guess is at least as strong as the first.

**Best:** *the most distant relative of that generation*. Example: `zazozon deyel gruowamoyabal blazozon vayebel.` "Azozon sees their most distant cousin." For documents, `zobonol gruowamoyabal blobonol` would be the version that split off earliest from this one. Today you can only give the distance as a number, if you know it: `growamoyagel` is *second cousin*.

**Clashes:** `gruobal growamol blazozon` is *Azozon's youngest sibling*, so the two-word form and the one-word form would mean quite different things. `growamoyabal` is *sibling*, the closest, and it differs from `gruowamoyabal` *the farthest* by one vowel, which is a bad pair to mishear. `x#-1e2` stays a count of members, by the role letter. Birth order in the digit was turned down in `design-decisions.md` (Kin numbers), so *youngest* is not open as the answer. An honest speaker would mean *the most distant one known*, and the form does not say so.

**Rating:** possible, because the parts add up, but *youngest* is a close rival, above all for the generations below you.

## The most distant relative, as the noun

**Forms:** `z#-1e0 vowurol.` (`zruowamoyabal`; entry 2, row `number.reserved.kinFromEnd`). The same number on `/d/` and `/b/` is the same kind.

**Today:** The parser rejects it with `kinFromEnd`, for the same reason.

**Parts:** A kin number on `/z/` is the relative as the noun: `zrowubal vowurol.` is "A parent walks." The rest is as in the section above.

**Meanings considered:**

1. *the most distant relative*: it follows as above. Whose relative it is stays unsaid, as for every kin noun.
2. *the last one*, *the youngest*: `zruobal`, without the exponent, is simply *the last one*. With no name in the sentence to suggest a family, this guess is a little stronger here.

**Best:** *the most distant relative*. Example: `zruowamoyabal vowurol.` "The most distant relative walks." There is no way today to say it in one word.

**Clashes:** `zrowamol` is *a sibling* and `zruobal` is *the last one*. No sentence becomes readable in two ways. The meaning only stands if the `/ɡ/` form gets it too, since the two letters share one rule.

**Rating:** possible, with the same rival as on `/ɡ/`, and a little less help from the sentence.

## The person themself, as the noun

**Forms:** `z#0e0 vowurol.` (`zrowamoyamol`; entry 3, row `number.reserved.kinZero`). The same number on `/d/` and `/b/` is the same kind.

**Today:** The parser rejects it with `kinZero`.

**Parts:** A kin number on `/z/` is the relative as the noun (`zrowubal` *a parent*). `e0` with the digit 0 is zero steps away.

**Meanings considered:**

1. *the person themself*, the one the family is being counted from: after talk of a parent and a sibling, this is the one in the middle. Someone drawing a family tree needs a word for that person.
2. *I*, *me*: English *self* suggests the speaker. The page rules this out for kin nouns, which are never the speaker's by default.
3. *themself* as an object: `zazozon drowamoyamol volamal.` invites "Azozon loves themself". That is the job of `dwuzor`, and here the form would leave open whose self it is.

**Best:** *the person themself*. Example: `zrowubal vehohel. zrowamoyamol vowurol.` "A parent sits. The person themself walks." Today you use the person's name, or resume it.

**Clashes:** `zrowamol` is *a sibling*. `zazozon dwuzor volamal.` is the live way to say *Azozon loves themself*, and a learner may confuse the two on `/d/`. `zuwen` is *I*.

**Rating:** possible, because the number is clear but the sentence never says whose self, and two everyday meanings (*I* and *themself*) stand near it.

## Calling yourself

**Forms:** `y@#0e0.` (`yrowamoyamon`; entry 3, row `number.reserved.kinZero`)

**Today:** The parser rejects it with `kinZero`.

**Parts:** A kin number on `-n` is the name you call that relative by. On `/y/` it is the call itself: `yrowuban` is *Mom!* or *Dad!* Zero steps away is yourself.

**Meanings considered:**

1. *Self!*, a word to open a talk with yourself: `yrowuban` calls your parent, so this calls the person at zero steps from you.
2. *Twin!*: a pet name for someone who is just like you. It needs the *twin* reading that the closeness rule turns down.

**Best:** *Self!* Example: `yrowamoyamon zuwen veluyol.` "Self, I'm learning." Today you say `yuwen zuwen veluyol.`, which calls the speaker, or you use your own name (`yazozon`). The new form names you as one of your own family, which fits the compassion aim: you speak to yourself as you would to a relative.

**Clashes:** `yrowamon` is what you call a sibling, and it is one syllable group shorter. `y#0e0`, without the `-n`, is a live call for *the zeroth at this level*. `yuwen` would mean almost the same.

**Rating:** possible, because it follows from `yrowuban`, but calling yourself by a kin number is unusual enough that some would first hear *twin*.

## Zero closeness in another generation

**Forms:** `zeyel g#0e-1 vowurol.` (`growubayamol`; entry 3, row `number.reserved.kinZero`). The same with a generation below is `growabayamol` (`g#0e1`, *untaught*).

**Today:** The parser rejects it with `kinZero`.

**Parts:** `wu` + `ba` is one generation up, as in `growubal` *parent*. `wa` + `ba` is one down, as in `growabal` *child*. The digit 0 is closer than the closest.

**Meanings considered:**

1. *the inner parent*, *the inner child*: if zero steps is yourself, then yourself in the child's generation is the child in you. It is a picture, not a count.
2. *your earlier self*, *your later self*: if a generation is a step in time, one up is before and one down is after. This points the opposite way in time: `growabayamol` would be the later you, while the inner child is the earlier one.
3. *birth parent*, as closer than a parent by adoption: the page says `-l` is the relative "as the family counts it, adoption included". This meaning would rank an adoptive parent lower, against the compassion aim, so I would not take it.

**Best:** *the inner parent*, *the inner child*. Example: `zazozon dohoyol growabayamol blazozon volamal.` "Azozon loves the child within them." Today you can say `zazozon dohoyol gorel blwuzor volamal.` "Azozon loves the child who is Azozon."

**Clashes:** `growubal` and `growubayabal` are both *parent*, and `growabal` is *child*. The closeness rule gives nothing here: a parent is already the smallest count that exists one generation up. So this meaning would have to be told.

**Rating:** weak, because the rule that makes `growamoyamol` clear has no zero in other generations, and the two guesses run in opposite directions in time.

## Calling the most distant relative

**Forms:** `y@#-1e0.` (`yruowamoyaban`; entry 2, row `number.reserved.kinFromEnd`)

**Today:** The parser rejects it with `kinFromEnd`.

**Parts:** `/y/` with `-n` calls a relative by name (`yrowuban` *Mom!*). `ruo` with the digit 1 is the last, counted from the end.

**Meanings considered:**

1. *Most distant cousin!*: the strict sum of the parts. People could say it as a joke at a family party.
2. *Little one!*, *Baby of the family!*: families really do have a pet name for the last-born, and `ruo` + 1 is *last*. But the digit is a closeness, and birth order in the digit was turned down (`design-decisions.md`, Kin numbers).

**Best:** *Most distant cousin!*, as a joke. Example: `yruowamoyaban zazozon vowurol.` "Hey, most distant cousin: Azozon walks." Today you use the person's name.

**Clashes:** `y#-1e0`, without the `-n`, is a live call for *last at this level*. `yruoban` is the title *Last One* as a call. Both push the listener toward *last-born*.

**Rating:** weak, because the meaning the parts give is one hardly anyone would call out, and the one people would call out is not what the parts give.

## About as distant as a relative gets

**Forms:** `gruowamoyabam` (`g~#-1e0`; *untaught*, though `number.reserved.kinFromEnd` rejects it with every ending)

**Today:** The parser rejects it with `kinFromEnd`. No entry lists it.

**Parts:** `gruowamoyabal` would be *the most distant relative*. `-m` on an ordinary rank is *about*: `gruodom` is *about second from the end*. `-m` on a kin number is *in that place, but not strictly that relative*: `growamom` *like a sibling*.

**Meanings considered:**

1. *a distant relative*: near the far edge without being the very last. This is the everyday English phrase, and it uses the `-m` of ordinary ranks.
2. *like a most distant relative, without being one*: this uses the `-m` that the kin page teaches. It says that someone is barely family.

**Best:** *about as distant as a relative gets*, which leaves open whether there is a blood tie. Example: `zalazun gruowamoyabam blazozon.` "Alazun is about as distant as a relative of Azozon gets." There is no short way today.

**Clashes:** `zalazun growamoyadom blazozon.` is "Alazun is like a first cousin to Azozon", so by the taught pattern a listener would hear *not really a relative*. A speaker who wants *distant cousin* means a real one. The two meanings differ on exactly the point that matters.

**Rating:** weak, because the useful meaning (*a distant relative*) loses to the taught use of `-m`, and what is left is vague.

## Zeroth from the far end

**Forms:** `gruowamoyamol` (`g#-0e0`; *untaught*, though the slot of `number.reserved.kinFromEnd` takes the digit 0 too)

**Today:** The parser rejects it with `kinFromEnd`. On `/x/` the same number is read (`x#-0e0`), with no meaning taught for it.

**Parts:** `ruo` counts from the last one, and 0 is one step before 1. So this would be one step beyond the farthest relative.

**Meanings considered:**

1. *no relation at all*: one step past the edge of the family is outside it. It takes two turns of thought, and it sounds like the count of something that isn't there.
2. *that very person*: a learner who knows `growamoyamol` may hear the 0 and stop there. That is the opposite end of the scale.

**Best:** no good meaning. To say that two people are not related, deny the relation in words.

**Clashes:** `growamoyamol`, if it became *that very person*, would differ from this by one vowel and mean the reverse.

**Rating:** none, because the parts point outside the family only by a riddle, and the easier guess is the opposite one.
