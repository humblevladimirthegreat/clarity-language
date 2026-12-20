---
aside: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Inbound links: npm run page-refs -- pegs.md
-->

# Number Pegs

A long number, such as a PIN or a phone number, is easier to remember as a few pictures than as a row of digits. In Ageben, each digit is spoken with its own consonant ([counts](/numbers#counts)), and ordinary roots are built from the same consonants. So every root's consonants spell a number. To remember a number, cut it into one- or two-digit pieces and, for each piece, pick a root whose consonants spell those digits. A root used this way is a **peg**: you picture the thing it names, and later read the digits back off its spelling.

## Reading a word as digits {#reading}
<!-- Agent summary: Digit consonants: 1 `b`{data-form=none}, 2 `d`{data-form=none}, 3 `g`{data-form=none}, 4 `h`{data-form=none}, 5 `z`{data-form=none}, 6 `v`{data-form=none}, 7 `r`{data-form=none}, 8 `l`{data-form=none}, 9 `n`{data-form=none}, 0 `m`{data-form=none}. To read a word: drop the role letter (both letters of `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}); drop the ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) and anything after it; in the root skip the vowels, `w`{data-form=none} and `y`{data-form=none}; read the other consonants left to right. `zodozel` = 25, and `dodozem` = 25 too. Five-letter root with `w`{data-form=none} or `y`{data-form=none} → one digit; root with only `w`{data-form=none} and `y`{data-form=none} → no number. Dictionary word: the joining letter counts (`oheleboral` = 4817). Mid-word `x`{data-form=form.wordMark.compoundSeam} spells nothing; read each root in turn. Number words, pronouns and other grammar words are not pegs. -->

Each digit has one consonant, the first letter of its spoken syllable:

| Digit | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 |
|-------|---|---|---|---|---|---|---|---|---|---|
| Letter | b | d | g | h | z | v | r | l | n | m |

Only the root spells digits, so first take off the letters around it:

1. Drop the role letter, the first letter that says the word's part in the sentence (`z`{data-form=form.roleLetter.subject} for the subject, `v`{data-form=form.roleLetter.verb} for the verb, and so on). A word that starts with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} drops both letters.
2. Drop the ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) and anything after it, such as plural `-x`{data-form=form.pluralMark.plural}.
3. In the root that is left, skip the vowels and the letters `w`{data-form=none} and `y`{data-form=none}. Read the other consonants as digits, left to right.

`zodozel` *dog* is 25: drop `z`{data-form=form.roleLetter.subject} and `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, and the root's consonants are `d`{data-form=none} and `z`{data-form=none}. The role letter and the ending change what the word does in the sentence, not the thing you picture, so `dodozem` is the same dog and still 25.

`w`{data-form=none} and `y`{data-form=none} complete a syllable without spelling a digit, so a five-letter root with one of them spells a single digit: `arowel` *radio* is 7, and `anewul` *knife* is 9. A root whose only consonants are `w`{data-form=none} and `y`{data-form=none}, like `ogayul` *ogre*, spells no number.

Vowels never count, so roots that differ only in their vowels spell the same number: `ozedal` *cutlery*, `agedel` *croissant* and `ogodal` *coconut* are all 32. When a number has several roots, pick the picture you find most vivid.

Longer words spell longer numbers:

- A [dictionary word](/compounds#dictionary-compounds) made of two roots counts its joining letter like any other consonant: `oheleboral` *doorbell* is 4817.
- A word joined with a mid-word `x`{data-form=form.wordMark.compoundSeam} reads each root in turn, and the `x`{data-form=form.wordMark.compoundSeam} spells nothing: `zuwedaxubudal` *peanut butter* is 12, then 2.

Number words (`gragel` *three*), pronouns and other grammar words are not pegs. Read them for what they say.

## Peg sizes {#peg-sizes}
<!-- Agent summary: Three-letter root → one digit. Five-letter root with `w`{data-form=none} or `y`{data-form=none} → one digit. Five-letter root with two digit consonants → two digits. Dictionary word → three or more. The dictionary has at least one root for every digit and every pair 00 to 99. Five-letter root: the last consonant also says the kind of thing, so second digit 2 → food or drink, 5 → animal, 9 → something with a title. -->

| Root | Digits | Peg for |
|------|--------|---------|
| three letters (`ohel` *door*) | one | 0 to 9 |
| five letters with `w`{data-form=none} or `y`{data-form=none} (`arowel` *radio*) | one | 0 to 9 |
| five letters, two digit consonants (`ubedel` *pear*) | two | 00 to 99 |
| dictionary word (`oheleboral` *doorbell*) | three or more | a longer piece |

The dictionary has at least one root for every digit and for every pair from 00 to 99. On a five-letter root the last consonant also says what kind of thing the root names ([root tails](/root-tails#root-tails)), so the second digit of a pair tells you what sort of picture to look for: 2 is a food or drink, 5 an animal, 9 something with a title, such as a newspaper or a sport.

## Remembering a number {#remembering}
<!-- Agent summary: Cut the number into pairs; the last digit of an odd group is its own piece (555 → 55, then 5). Per piece: one root that spells exactly those digits, pictured at one place on a route you know. 2371 → `odugul`, then `orebel`. A place gives back the wrong count of digits → you counted the ending, `w`{data-form=none} or `y`{data-form=none} (too many) or skipped a root consonant (too few). Decimal point → two places: whole part, part after the point. -->

1. Cut the number into pairs. When a group has an odd number of digits, its last digit is a piece on its own: 555 is 55, then 5.
2. For each piece, pick a root that spells exactly those digits.
3. Picture the thing each root names (its emoji in the [lexicon](./lexicon.md) is a good start). Place the pictures one by one along a route you know well, such as the rooms of your home.

2371 is 23, then 71: `odugul` *triangle*, then `orebel` *ring*. Picture a triangle threaded through a ring.

Each place on the route holds one piece, so you know how many digits it gives back. If a place that held a pair gives you three digits, you counted the ending or a `w`{data-form=none} or `y`{data-form=none}. If it gives you one, you skipped a consonant of the root.

For a number with a decimal point, use two places: one for the whole part, one for the part after the point.

## Person, action, object {#person-action-object}
<!-- Agent summary: Six digits in one picture = one sentence whose subject, object and verb are each a two-digit root; read the digits subject, object, verb. `zodozel dubedel vabuvul.` = 25 12 96. The verb needs two digit consonants. -->

To hold six digits in one picture, make a sentence with a subject, an object and a verb, each a two-digit root. Read the digits in the sentence's default order: subject, object, verb.

> `zodozel dubedel vabuvul.`
> z-dog | d-pear | v-punch
>
> "The dog punches a pear."

This scene holds 25 12 96. Pick a verb with two digit consonants; a verb spelled only with `w`{data-form=none} and `y`{data-form=none} spells nothing.

## Find pegs {#find-pegs}
<!-- Agent summary: Tool input: a number → the roots for each piece; Ageben words → their digits. -->

Type a number to see the roots for each piece, or type Ageben words to read their digits.

<DigitPegs />
