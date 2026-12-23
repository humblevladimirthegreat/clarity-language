---
band: beginner
checkpoint:
  path: 34
  status: exists
  setting: a costume shop
  introduces: Label reach seams (`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} / `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} / `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} / `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} and stacks)
  notes: >-
    Recycle = all earlier Beginner. Not packaging, commands to be ADJ, or IDENTITY endings
movedFrom:
  - from: /label-seams.html#label-reach
    to: reach-vowels
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #how-far-a-label-reaches: 1 grammar row cite (src/grammar/)
- #reach-vowels: 5 construction homes, 2 rejections, 1 interpreter class, 31 grammar row cites (src/grammar/)
- #reach-occasion: 1 grammar row cite (src/grammar/)
- #reach-occupation: 2 grammar row cites (src/grammar/)
- #reach-relative: 2 construction homes, 5 grammar row cites (src/grammar/)
- #reach-type: 1 construction home, 3 grammar row cites (src/grammar/)
- #reach-role: 4 grammar row cites (src/grammar/)
- #reach-stacks: 12 construction homes, 25 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- label-seams.md
-->

# Label seams {#how-far-a-label-reaches}

English *Alazun is angry* can mean one outburst or the kind of person Alazun is, and a single act easily turns into a claim about someone's nature. To say what kind of claim a label is, write the root, then mid-word `th`{data-form=form.wordMark.reachSeam}, then a reach vowel, then the ending. Two reach vowels can also stack in a pair, for a reach like *every time but this one*.

### Four reach vowels {#reach-vowels}
<!-- Agent summary: reach vowel = how much of a person's scenes a label covers. Shape: root + mid-word `th`{data-form=form.wordMark.reachSeam} + reach vowel + ending (`onumul` → `onumuthul`); the word keeps its role letter. The label-reach slot = the `th`{data-form=form.wordMark.reachSeam} seam on most words, the front right after `w`{data-form=form.wordMark.roleMarker} on a role compound (`zwozeduyol`); vowels read the same in both (role-parts.md#reach and roles.md#one-time-or-a-practice add only what differs on a role word). Biggest to smallest: `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} a type across scenes, `tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} a practiced role, `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} this pair (one relationship), `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} this episode. This order is the size series: `a`{data-form=form.vowelSeries.open} widest or most, `o`{data-form=form.vowelSeries.back}, `e`{data-form=form.vowelSeries.front}, `u`{data-form=form.vowelSeries.close} narrowest or none; the same order as a root's middle vowel (your size or bigger … nothing measurable) and a sake word's stance (`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} met … `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} unmet). `zalazun gonumuthul.` = angry this time; `zalazun gonumuthal.` = an angry type; no reach vowel (`zalazun gonumul.`) says nothing about reach, so add one only when the reach matters. Goes on `/ɡ/`, `/z/`, `/d/`, `/b/`, `/v/`, `/h/`, on a content root; the seam labels what the word says: the quality on `/ɡ/`, the act on a verb, how far the manner reaches on `/h/` (`hadurothul` = hastily, this time), and on a noun how far the noun's label holds of the thing (`zodozethul` = a dog, this time, acting as one; an act root names the act at that reach, `zenumuthal` = misstating as a type). None on a special pronoun with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; sake roots use the spot for their own stances; a role compound writes the same vowels right after `w`{data-form=form.wordMark.roleMarker} and takes no `th`{data-form=form.wordMark.reachSeam} seam after its stem (`gwozeduyol` = is a teacher). `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}: the other party on `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} right after the word, on `/ɡ/`, `/h/`, `/v/` (pair reach makes the word relational, so it hosts by the hosting rule, clause.md#role-letters); a verb's recipient stays plain `/b/`; on a noun `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} stands alone (a noun doesn't host); no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → party unstated. When the claim counts: a restrictor on `/w/` immediately before the `/ɡ/` word (`zalazun wanurul wal gwozeduyol.`); on `/h/` it limits the whole sentence. `hual` / `wual` = at every time; `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} = that type across scenes, exceptions possible. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #reach-vowels | rows 8461a484fac5 | prose 6d6609032ac7 | confirmed by agent 2026-12-23, prose unchanged
rows: 7 (src/grammar/predication/reach.ts)
form scope | set parser.WORD_XFAMILY_CONSTRUCTIONS
row word.xFamily.scope | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  reads: label | key xFamily:scope
  also cites: label-seams.md#reach-vowels, label-seams.md#reach-vowels, label-seams.md#reach-vowels, label-seams.md#reach-vowels, label-seams.md#reach-vowels, compound-families.md#families-by-shape, compound-families.md#which-family-is-this, compound-families.md#families-by-shape, compound-families.md#which-family-is-this
  accept: gonumuthul
  teach: gonumuthul ; zalazun gonumuthul. ; zazozon venumuthul. ; zazozon hadurothul vowurol. ; zodozethul vowurol.
row scope.vowel.open | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-type, label-seams.md#reach-type, label-seams.md#reach-vowels, label-seams.md#reach-vowels
  accept: zalazun gonumuthal.
  teach: zalazun gonumuthal. ; zalazun ganomuthal. ; zazozon venumuthal.
row scope.vowel.front | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-relative, label-seams.md#reach-relative, label-seams.md#reach-relative, label-seams.md#reach-vowels, label-seams.md#reach-vowels
  accept: zazozon gulayethem blalazun.
  teach: zazozon gulayethem blalazun. ; zazozon gulayethem. ; zazozon venumuthel blalazun.
row scope.vowel.back | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-occupation, label-seams.md#reach-occupation, label-seams.md#reach-vowels
  accept: zazozon venumuthol.
  teach: zazozon venumuthol.
row scope.vowel.close | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-occasion, label-seams.md#reach-vowels, label-seams.md#reach-vowels
  accept: zalazun gonumuthul.
  teach: zalazun gonumuthul. ; zazozon venumuthul. ; zazozon venumuthul balazun.
row labelReachSlot | word | allowed | rejects labelReachSlot
  slot: g|z|d|b|v|h
  also cites: label-seams.md#reach-vowels
  accept: zalazun gonumuthul.
  teach: zalazun gonumuthul. ; zodozethul vowurol. ; zazozon venumuthul. ; zazozon hadurothul vowurol.
  reject: zalazun vowurol wowurothul.
row reserved.labelReachSlot | word | open | rejects labelReachSlot
  slot: w|th|x|y
  note: Label reach labels a content word, and these slots hold a degree, a stance, a topic or a call; on a sake root the `th` spot is the sake's own stance.
  advice: Put the reach on the content word it labels (`gonumuthul`).
  reject: wowurothul
-->

The reach vowel says how much of a person's scenes a label such as *angry* covers, where a scene is one situation the person is in. From biggest to smallest, a label can cover a type across scenes, a practiced role, one relationship, or this episode. The vowel goes inside the word, after the root and a mid-word `th`{data-form=form.wordMark.reachSeam} and before the ending, so `onumul` *angry* with the vowel `u`{data-form=form.vowelSeries.close} is `onumuthul`. The word keeps its usual role letter, so a label on `/ɡ/` is still *is ADJ*, and a verb is still the verb.

> `zalazun gonumuthul.`
>
> z-Alazun | g-angry-th-episode
>
> "Alazun is angry this time."

Change the vowel to `a`{data-form=form.vowelSeries.open}, and the sentence is about the kind of person Alazun is:

> `zalazun gonumuthal.`
>
> z-Alazun | g-angry-th-type
>
> "Alazun is an angry type."

A label with no reach vowel says nothing about how far it reaches:

> `zalazun gonumul.`
>
> z-Alazun | g-angry
>
> "Alazun is angry."

Add a reach vowel when that reach matters, the way you would add *this time* or *a teacher* in English.

The place where the reach vowel goes is the **label-reach slot**. On most words it's the `th`{data-form=form.wordMark.reachSeam} seam after the root, as in `onumuthul`. On a [role compound](roles.md#role-compounds) it's the front of the word, right after `w`{data-form=form.wordMark.roleMarker}, as in `zwozeduyol` *a teacher*. The vowels mean the same in both slots.

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}** | a type across scenes: the kind of person they are | *an anxious type*, *a teacher type* | `a`{data-form=form.vowelSeries.open} ≈ biggest (the claim covers scenes) |
| **`tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back}** | a practiced role: something they do as a practice | *a teacher*, *misstating as their craft* | `o`{data-form=form.vowelSeries.back} ≈ medium (the scenes of one role) |
| **`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}** | this pair: true in one relationship | *a stranger to Azozon*, *misstating, in dealings with Alazun* | `e`{data-form=form.vowelSeries.front} ≈ small (scenes with one other person) |
| **`thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close}** | this episode: this stretch of doing | *angry this time*, *misstated (this once)* | `u`{data-form=form.vowelSeries.close} ≈ none (one short stretch of time) |

Learn the four in the table's order: `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} is the widest claim, and each row under it covers less. The parts below show each vowel in a sentence, from the narrowest up.

<a id="size-series"></a>
That order is the **size series**: `a`{data-form=form.vowelSeries.open} is the widest or the most, then `o`{data-form=form.vowelSeries.back}, then `e`{data-form=form.vowelSeries.front}, and `u`{data-form=form.vowelSeries.close} is the narrowest or none, the vowel that [means none](phonology.md#opposite-vowels) wherever the four vowels carry four meanings. The reach vowels follow it, and you've already met it in two other places. A root's [middle vowel](root-tails.md#root-tails) goes from about your size or bigger at `a`{data-form=form.letter.openVowel} down to nothing you could measure at `u`{data-form=form.letter.closeVowel}. A [sake word](sakes.md#word-shape), a word that names something good for a person, goes from `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}, where the sake is met, to `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close}, where it's unmet. Later you'll meet the same order in how long a talk you're asking for and in what you can do.

Where can a reach vowel go? Mid-word `th`{data-form=form.wordMark.reachSeam} with a reach vowel goes on `/ɡ/`, `/z/`, `/d/`, `/b/`, `/v/`, and `/h/`, on a content root. Three kinds of word are different:

- A [special pronoun](pronouns.md#special-pronouns) with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, such as `uwen` *I*, takes none, because the seam (the mid-word `th`{data-form=form.wordMark.reachSeam} with its reach vowel) labels a content word. Its root on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is an ordinary word and takes one as usual (`zuwethul`, *a microphone, this time*).
- The [sake](sakes.md#sake-inventory) roots use this spot for their own stances (how a thing stands toward the sake) instead.
- A [role compound](roles.md#one-time-or-a-practice), a word that names a person by their part in an act, takes the same vowels in its own slot, right after `w`{data-form=form.wordMark.roleMarker}.

On each role letter, the seam labels what that word says. On `/ɡ/` it is the quality (`gonumuthul` above), on a verb the act (the parts below), and on `/h/` how far the manner reaches: `zazozon hadurothul vowurol.` is *Azozon walks hastily, this time*. On a noun (`/z/`, `/d/`, `/b/`) the reach says how far the noun's label holds of the thing it names. `zodozethul vowurol.` is *a dog, this time, walks*: something acting as a dog on this occasion, as `zuwethul` is something serving as a microphone. When the noun's root names an act, the noun names that act at that reach: `zenumuthal` is *misstating as a type*, a tendency to misstate.

A reach vowel says what kind of claim the label is. To say *when* that claim counts (*only at school*, *always except when it rains*), add a [restrictor](restrictors.md), a word such as *only when* or *always* that says on which occasions the claim holds. Put it on `/w/` immediately before a `/ɡ/` word with a reach vowel, with the circumstance words on `/w/` too.

> `zalazun wanurul wal gwozeduyol.`
>
> z-Alazun | [w-night | w-only-when | g-role-agent-teach]
>
> "Alazun is a teacher only at night."

On `/h/`, a restrictor limits the whole sentence instead of the label:

> `zalazun hanurul hal vowurol.`
>
> z-Alazun | h-night | h-only-when | v-walk
>
> "Alazun walks only at night."

**Compare with:** `hual` / `wual` says the claim holds at every time. `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} says you're treating someone as that type across scenes, which can still have exceptions. `wual gwozeduyol` is the practiced role at every time, and `ganomuthal` is the type-claim. Use both together to make both claims at once, which is a stronger statement.

#### This episode (`thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close}) {#reach-occasion}

`thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} keeps the label to one stretch of doing: this time, this once.

> `zazozon venumuthul.`
>
> z-Azozon | v-misstate-th-episode
>
> "Azozon said something untrue this once."

#### Practiced role (`tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back}) {#reach-occupation}

`tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back} says the label is a role the person practices. On a verb, that's the act as their practice, where `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} is one occasion.

> `zazozon venumuthol.`
>
> z-Azozon | v-misstate-th-role
>
> "Azozon says untrue things as their craft."

**Compare with:** *usually* / *often* is a [restrictor](restrictors.md) (`huam`, `war`): it says on which occasions the claim holds.

#### This pair (`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}) {#reach-relative}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #reach-relative | rows aca714b3aba1 | prose ecaf0062d72a | confirmed by agent 2026-12-23, prose unchanged
rows: 2 (src/grammar/predication/reach.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.scope.front | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-role, role-parts.md#reach, role-parts.md#reach
  accept: zazozon gwezeduyol blalazun.
  teach: zazozon gwezeduyol blalazun. ; gwezeduyol blalazun
row sentence.vpCoordPart.B | placement | allowed
  slot: b
  at: hosted
  accept: zazozon venumuthel blalazun.
  teach: zazozon venumuthel blalazun.
-->

`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} says the label holds in one relationship: toward one other party. Put that party in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the word, on `/ɡ/`, `/h/`, and `/v/` alike. Pair reach gives the word a relation of its own, so it hosts by the [hosting rule](clause.md#role-letters), even on a verb.

> `zazozon gulayethem blalazun.`
>
> z-Azozon | [g-strangeness-th-pair | bl-Alazun]
>
> "Azozon is a stranger to Alazun."

With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, the party is unstated:

> `zazozon gulayethem.`
>
> z-Azozon | g-strangeness-th-pair
>
> "Azozon is a stranger." (to someone left unstated)

On a verb, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is still the other party of the relationship. The verb's recipient, the one who receives what the verb passes on, stays a plain `/b/`.

> `zazozon venumuthel blalazun.`
>
> z-Azozon | [v-misstate-th-pair | bl-Alazun]
>
> "With Alazun, Azozon says untrue things." (in that relationship)

On a noun, `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} stands alone, since by the same rule a noun doesn't host. To name the party, say the label on `/ɡ/` instead.

On a [role compound](roles.md#one-time-or-a-practice) the same vowel goes after `w`{data-form=form.wordMark.roleMarker}: `gwezeduyol blalazun` is *is a teacher to Alazun*.

#### Type across scenes (`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}) {#reach-type}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #reach-type | rows c8c8616c7a93 | prose 317e04e419e3 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/predication/reach.ts)
form role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row role.scope.open | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-role, role-parts.md#reach, role-parts.md#reach
  accept: zwazeduyol veruvol.
  teach: zwazeduyol veruvol. ; zwazeduyol
-->

`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} says you're treating someone as that type across scenes.

> `zalazun ganomuthal.`
>
> z-Alazun | g-anxious-th-type
>
> "Alazun is an anxious type."

On a verb, the type is someone who does that act. That is the type-claim, which is not a practiced role (`tho`{data-form=form.wordMark.reachSeam+form.vowelSeries.back}).

> `zazozon venumuthal.`
>
> z-Azozon | v-misstate-th-type
>
> "Azozon is a type who says untrue things."

On a [role compound](roles.md#one-time-or-a-practice) the same vowel goes after `w`{data-form=form.wordMark.roleMarker}: `zwazeduyol` is *a teacher type*.

#### On a role compound {#reach-role}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #reach-role | rows dbe7a5ffa726 | prose ffff65e8948a | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/predication/reach.ts)
row reserved.labelReachStem | word | open | rejects labelReachStem
  slot: -n left uwe|awa|aya
  note: A special pronoun is neither an event nor a label.
  advice: Put the reach on a content word.
  also cites: label-seams.md#reach-vowels, label-seams.md#reach-vowels, label-seams.md#reach-vowels
  accept: zuwethul vowurol.
  reject: zuwethun gelazem.
-->

A [role compound](roles.md#role-compounds) takes the same four vowels, written right after `w`{data-form=form.wordMark.roleMarker}. There they set the reach of the role, where a `th`{data-form=form.wordMark.reachSeam} seam on a verb sets the reach of the act. From the narrowest: `gwuzeduyol` is *is one who teaches (this time)*, `gwezeduyol blalazun` *is a teacher to Alazun*, `gwozeduyol` *is a teacher*, and `zwazeduyol` *a teacher type*.

> `zwazeduyol veruvol.`
>
> z-type-agent-teach | v-run
>
> "A teacher type runs."

A role word takes no `th`{data-form=form.wordMark.reachSeam} seam after its stem: its reach is written once, at the front. Reach on a plain verb stem (`veduyothul`) labels the teaching.

**Compare with:** the `th`{data-form=form.wordMark.reachSeam} seam labels the word itself (the act on a verb, the quality on an adjective, the manner on an adverb, the noun's label on a noun), and the verb keeps the rest of its clause: `zazozon venumuthul balazun.` is *Azozon said something untrue to Alazun, this once*. A role compound names the person by their part: `zazozon gwozenumul.` is *Azozon is someone who misstates*.

### Stacked reach {#reach-stacks}
<!-- Agent summary: two reach vowels in a pair, the same pairs joins and extra-noun hooks use; stack rule: a pair with `u`{data-form=form.vowelSeries.close} first inverts the other vowel; any other pair combines its two as the same pair does on extra-noun hooks, not as one reach followed by another. `u`{data-form=form.vowelSeries.close} pairs read like a join's *everything but* (`u`{data-form=form.vowelSeries.close} = every scene, second vowel = the one set aside): `thua`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeOpen} a type except this episode; `thue`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeFront} a type except this pair (party on `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, as with `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}); `thuo`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeBack} as themselves, not in the role (off duty; never refusing the role or *fake teacher*; to deny the label put `gul` after it). The other pairs read like the extra-noun hooks: `thae`{data-form=form.wordMark.reachSeam+form.vowelSeries.openFront} (`ae`{data-form=form.vowelSeries.openFront} over) the situation, not the person (a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = the situation the label belongs to, no cause claimed; none → the scene at hand); `thao`{data-form=form.wordMark.reachSeam+form.vowelSeries.openBack} (`ao`{data-form=form.vowelSeries.openBack} using) using the role for a purpose; `thoe`{data-form=form.wordMark.reachSeam+form.vowelSeries.backFront} (`oe`{data-form=form.vowelSeries.backFront} toward) becoming. On a role compound the same pairs go after `w`{data-form=form.wordMark.roleMarker} (`gwoezeduyol` = is becoming a teacher). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #reach-stacks | rows a19404ebed5f | prose 8f03453c845d | confirmed by agent 2026-12-23, prose unchanged
rows: 12 (src/grammar/predication/reach.ts)
form scope / role | set parser.WORD_XFAMILY_CONSTRUCTIONS
row scope.vowel.openFront | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-stacks, label-seams.md#reach-stacks, label-seams.md#reach-stacks
  accept: zalazun gonumuthael.
  teach: zalazun gonumuthael. ; zalazun gonumuthael blerulal.
row scope.vowel.openBack | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-stacks
  accept: zazozon venumuthaol.
  teach: zazozon venumuthaol.
row scope.vowel.backFront | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-stacks
  accept: zalazun venumuthoel.
  teach: zalazun venumuthoel.
row scope.vowel.closeOpen | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-stacks, label-seams.md#reach-stacks
  accept: zazozon venumuthual.
  teach: zazozon venumuthual.
row scope.vowel.closeFront | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-stacks, label-seams.md#reach-stacks
  accept: zazozon gonumuthuel blalazun.
  teach: zazozon gonumuthuel blalazun.
row scope.vowel.closeBack | word | allowed
  slot: root scope {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-stacks
  accept: zuwen vezuyothuol bawan.
  teach: zuwen vezuyothuol bawan.
row role.scope.openFront | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  accept: zazozon gwaezeduyol.
  teach: zazozon gwaezeduyol.
row role.scope.openBack | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  accept: zuwen gwaozeduyol.
  teach: zuwen gwaozeduyol.
row role.scope.backFront | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  also cites: label-seams.md#reach-stacks
  accept: zalazun gwoezeduyol.
  teach: zalazun gwoezeduyol.
row role.scope.closeOpen | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  accept: zwuazeduyol veruvol.
  teach: zwuazeduyol veruvol.
row role.scope.closeFront | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  accept: zazozon gwuezeduyol blalazun.
  teach: zazozon gwuezeduyol blalazun.
row role.scope.closeBack | word | allowed
  slot: root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  accept: zazozon gwuozeduyol.
  teach: zazozon gwuozeduyol.
-->

The four reach vowels also combine in pairs. They're the pairs used by [joins](joins.md), the words that close a list, and by [hooks](hooks.md#extra-noun), the words that do a preposition's work. Pairs follow the [stack rule](joins.md#join-series), not the size series: a pair with `u`{data-form=form.vowelSeries.close} first inverts the other vowel, as a join's *everything but* does, so a `u`{data-form=form.vowelSeries.close} that comes first doesn't mean the narrowest; any other pair combines its two vowels the way the same pair does on [extra-noun hooks](extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m) (`ae`{data-form=form.vowelSeries.openFront} *on* / *over*, `ao`{data-form=form.vowelSeries.openBack} *using*, `oe`{data-form=form.vowelSeries.backFront} *toward*). So don't read a pair as one reach followed by another.

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`thae`{data-form=form.wordMark.reachSeam+form.vowelSeries.openFront}** | the **situation**, not the person | *angry, but it's the situation*; *a teacher by circumstance* | `ae`{data-form=form.vowelSeries.openFront} ≈ over: the label is on the whole situation |
| **`thao`{data-form=form.wordMark.reachSeam+form.vowelSeries.openBack}** | **using** the role for a purpose | *playing the teacher* | `ao`{data-form=form.vowelSeries.openBack} ≈ using |
| **`thoe`{data-form=form.wordMark.reachSeam+form.vowelSeries.backFront}** | **toward** the role | *becoming a teacher* | `oe`{data-form=form.vowelSeries.backFront} ≈ toward |
| **`thua`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeOpen}** | type, **except** this episode | *a teacher type, except this time* | `ua`{data-form=form.vowelSeries.closeOpen} ≈ everything but: every time but this one |
| **`thue`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeFront}** | type, **except** this pair | *a teacher type, except with Alazun* | `ue`{data-form=form.vowelSeries.closeFront} ≈ anything but: everyone but this one |
| **`thuo`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeBack}** | as themselves, **not in that role** | *not as a teacher* (off duty) | `uo`{data-form=form.vowelSeries.closeBack} ≈ every scene but the role |

Learn the six as two groups of three. A pair that starts with `u`{data-form=form.vowelSeries.close} reads like a join's *everything but*: `u`{data-form=form.vowelSeries.close} is every scene, and the second vowel is the one set aside, so `thua`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeOpen} is every time but this one:

> `zazozon venumuthual.`
>
> z-Azozon | v-misstate-th-except-episode
>
> "Azozon is a type who says untrue things, except this time."

With `thue`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeFront}, one relationship is set aside. It takes its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} party the same way `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} does.

> `zazozon gonumuthuel blalazun.`
>
> z-Azozon | [g-angry-th-except-pair | bl-Alazun]
>
> "Azozon is an angry type, except with Alazun."

`thuo`{data-form=form.wordMark.reachSeam+form.vowelSeries.closeBack} sets the role aside, so the person speaks or acts as themselves:

> `zuwen vezuyothuol bawan.`
>
> z-speaker | v-tell-th-outside-role | b-listener
>
> "I'm telling you this as myself, not in my role."

That means off duty. It never means refusing the role, or *fake teacher*. To deny the label, put [`gul`](joins.md#negation-u) after it.

The other three pairs read like the extra-noun hooks: `ae`{data-form=form.vowelSeries.openFront} *over*, `ao`{data-form=form.vowelSeries.openBack} *using*, `oe`{data-form=form.vowelSeries.backFront} *toward*. `thae`{data-form=form.wordMark.reachSeam+form.vowelSeries.openFront} puts the label on the situation instead of the person:

> `zalazun gonumuthael.`
>
> z-Alazun | g-angry-th-situation
>
> "Alazun is angry, but it's the situation, not Alazun."

A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a `thae`{data-form=form.wordMark.reachSeam+form.vowelSeries.openFront} word is the situation the label belongs to. It claims no cause. With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, the situation is the scene at hand.

> `zalazun gonumuthael blerulal.`
>
> z-Alazun | [g-angry-th-situation | bl-rain]
>
> "Alazun is angry, but it's the rain, not Alazun."

`thao`{data-form=form.wordMark.reachSeam+form.vowelSeries.openBack} is using the role for a purpose, and `thoe`{data-form=form.wordMark.reachSeam+form.vowelSeries.backFront} is moving toward it:

> `zazozon venumuthaol.`
>
> z-Azozon | v-misstate-th-using
>
> "Azozon is using misstatement as a tool."

> `zalazun venumuthoel.`
>
> z-Alazun | v-misstate-th-toward-role
>
> "Alazun is becoming someone who misstates as a practice."

On a role compound the same pairs go after `w`{data-form=form.wordMark.roleMarker}, as the single vowels do. Here are all six on *teacher*, in the table's order:

> `zazozon gwaezeduyol.`
>
> z-Azozon | g-situation-agent-teach
>
> "Azozon is a teacher by circumstance." (the situation made them one)

> `zuwen gwaozeduyol.`
>
> z-speaker | g-using-agent-teach
>
> "I'm playing the teacher." (taking on the role for a purpose)

> `zalazun gwoezeduyol.`
>
> z-Alazun | g-toward-role-agent-teach
>
> "Alazun is becoming a teacher."

> `zwuazeduyol veruvol.`
>
> z-except-episode-agent-teach | v-run
>
> "A teacher type, except this time, runs."

> `zazozon gwuezeduyol blalazun.`
>
> z-Azozon | [g-except-pair-agent-teach | bl-Alazun]
>
> "Azozon is a teacher type, except with Alazun."

> `zazozon gwuozeduyol.`
>
> z-Azozon | g-outside-role-agent-teach
>
> "Azozon is not a teacher here."

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a costume shop

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *frame* | `evogal` | 🖼️ |
| *anxious* | `anomul` | 😰 |
| *strangeness* | `ulayem` | 👽 from *alien* |
| *teach* | `veduyol` | 🧑‍🏫 |
| *map* | `agol` | 🗺️ |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *angry* | `onumul` |
| *misstate* | `venumul` |
| *see* | `vayebel` |
| *guard* | `agayul` |
| *run* | `veruvol` |
| *haste* | `hadurom` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Ahelan is angry this time.*

::: details Show answer
`zahelan gonumuthul.`

z-Ahelan | g-angry-th-episode
:::

**2.** *Azozon is a teacher to Alazun.*

::: details Show answer
`zazozon gwezeduyol blalazun.`

z-Azozon | [g-pair-agent-teach | bl-Alazun]
:::

**3.** *Ahelan said something untrue, but it was the situation, not Ahelan.*

::: details Show answer
`zahelan venumuthael.`

z-Ahelan | v-misstate-th-situation
:::

**4.** *Ahelan is anxious, but it's the map, not Ahelan.*

::: details Show answer
`zahelan ganomuthael blagol.`

z-Ahelan | [g-anxious-th-situation | bl-map]
:::

**5.** *A guard, this time, runs.* (someone in a guard costume, acting as one on this occasion)

::: details Show answer
`zagayuthul veruvol.`

z-guard-th-episode | v-run
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zazozon ganomuthal.`

::: details Show answer
z-Azozon | g-anxious-th-type

*Azozon is an anxious type.*
:::

**2.** `zazozon venumuthel blalazun.`

::: details Show answer
z-Azozon | [v-misstate-th-pair | bl-Alazun]

*With Alazun, Azozon says untrue things.*
:::

**3.** `zwazeduyol devogal vayebel.`

::: details Show answer
z-type-agent-teach | d-frame | v-see

*A teacher type sees a frame.*
:::

**4.** `zalazun gwoezeduyol.`

::: details Show answer
z-Alazun | g-toward-role-agent-teach

*Alazun is becoming a teacher.*
:::

**5.** `zazozon devogathul vayebel.`

::: details Show answer
z-Azozon | d-frame-th-episode | v-see

*Azozon sees something serving as a frame this time.*
:::

**6.** `zalazun hadurothum venumul.`

::: details Show answer
z-Alazun | h-haste-th-episode | v-misstate

*Alazun hastily says something untrue, this time.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Alazun is anxious this time.* `zalazun ganomuthul.` or `zalazun ganomuthal.`

::: details Show answer
`zalazun ganomuthul.`

z-Alazun | g-anxious-th-episode

**`thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close}** keeps the label to this episode; **`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}** would make Alazun an anxious type.
:::

#### Fix it {#beginner-fix-it}

**1.** *Azozon is a stranger to Ahelan.* <!-- lint: error -->`zazozon bahelan gulayethom.`

::: details Show answer
`zazozon gulayethem blahelan.`

z-Azozon | [g-strangeness-th-pair | bl-Ahelan]

The other party goes in `/b/` right **after** the **`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}** word.
:::

