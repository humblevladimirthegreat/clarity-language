---
band: intermediate
checkpoint:
  path: 41
  status: skip
  notes: "Not translation: word shape, like `phonology.md`"
movedFrom:
  - from: /phonology.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #phonotactics: 10 grammar row cites (src/grammar/)
- #number-word-exception: 6 grammar row cites (src/grammar/)
- #syllabic-l: 5 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- phonotactics.md
-->

# Word shape {#word-shape}

This page lays out the full shape of a content word, part by part. It then gives the one exception, the number word, and the one beat you say with no vowel letter.

### Phonotactics (word shape)
<a id="phonotactics"></a>
<!-- Agent summary: content word = one lowercase word (a capital reads as its lowercase letter, phonology#phonology), parts in this order: role letter; optional `l` after `g` (`gl-`, adjective before its noun) or after `b` (`bl-`, hosted extra noun); root(s), each V(CV)+; mid-word `x` = compound seam; mid-word `th` = `th` seam, three families: sake + vowel (`thunatham`), other root + reach vowel or stack (label reach, `gonumuthul`), direction root + facing person (the one whose left or front it names; viewpoint lateral); dictionary compound = one stem, no `x`; ending `-l` / `-m` / `-n` / `-r`; optional plural `-x` after the ending; a stand-in ends `-rl` / `-rm`. Edge table = every word edge and every mid-word close: word-final `-l` / `-m` / `-n` / `-r`, `-ln` (one of a name), `-lx` / `-mx` / `-nx` / `-rx` / `-lnx`, `-rl` / `-rm` (stand-in or pinned resume), `-rth` (stand-in pointing back), `-rn` (names a kind of content); mid-word only `m` before `x` (hook prefix's `-m` zone; approximate numeric prefix), `m` or `r` before `x` (hooked join: `-m` zone or `-r` point-back), the syllabic `l` of `blr` / `blw` (a held beat, not a close), consonant runs in a place-name root. Any other consonant inside a word starts a syllable; `l` and `r` inside a root always have a vowel after them (`zobulol` = `z` + `obulo` + `-l`). One pronunciation per spelling. Vowel stack (some short grammar words) = two vowels side by side, two syllables, alphabetical order (`u`, `a`, `o`, `e`) → six: `ua`, `uo`, `ue`, `ao`, `ae`, `oe`. Each vowel keeps its pitch → the three `u` stacks fall, the other three rise; a `u` stack is usually the undo or set-aside member of its family; direction and vowels disagree → trust the vowels. `x` at the start of a word = the continue prefix, not a compound seam. -->

Every content word you met in Beginner had a role letter, a root, and one of the endings `-l` / `-m` / `-n` / `-r`: `zazozon` is `z` + `azozo` + `-n`. Some had another part as well, such as the `l` of a `gl-` adjective or a plural `-x`. The table below gives the full shape, part by part in the order the parts come, so you can split any content word into its parts. However many parts it has, you write it as one lowercase word with no spaces. A capital in it means nothing extra: read it as the same letter in lowercase ([phonology](/phonology)).

<!-- cheat-sheet: sounds-spelling -->
| Ageben | Use | English |
|--------|-----|---------|
| Role letter | first letter | role in the clause (subject, verb, …) |
| Optional `l` after `/ɡ/` | adjective before the noun | `gl-` looks ahead to the next noun |
| Optional `l` after `/b/` | [hosted extra noun](/clause#extra-nouns) | `bl-` completes the word right before it |
| Root(s) **V(CV)+** | content | start with a vowel; each later consonant starts a new syllable |
| Mid-word `x` | productive compound seam | joins two roots inside one word |
| Mid-word `th` | `th` seam, three families | joins a sake to its stance vowel ([sakes](/sakes)), another root to a [reach vowel](/label-seams#reach-vowels) or stack, or a direction root to a facing person, the one whose left or front the word names (a viewpoint lateral) |
| Dictionary stem (no `x`) | dictionary compound | one long simple-looking root (`ebaheha` *bedroom*) |
| `-l` / `-m` / `-n` / `-r` | [word ending](/word-endings) | audible end of the content word |
| Optional `-x` | [plural](/plurality) after the ending | the last letter of the word (every word edge is in the table below) |
| Stand-in `-rl` / `-rm` | [dependent clauses](/dependents#dependent-clauses) | word-final `rl` / `rm` |

Here are words from Beginner split that way. Between them they use every row of the table:

| Word | Parts | Example |
|------|-------|---------|
| `glonumul` | `g` + `l` + `onumu` + `-l` | *angry*, before its noun: `glonumul zodozel` *an angry dog* |
| `blazozon` | `b` + `l` + `azozo` + `-n` | *Azozon*, completing the word right before it: `hewem blazozon` *like Azozon* |
| `zodozexohahal` | `z` + `odoze` + `x` + `ohaha` + `-l` | *a dog house*, two roots with one role letter and one ending |
| `thunatham` | `th` + `una` + `th` + `a` + `-m` | *that serves autonomy*, a sake root joined to its stance vowel |
| `zebahehal` | `z` + `ebaheha` + `-l` | *a bedroom*, a dictionary compound with no `x` to split at |
| `zogozelx` | `z` + `ogoze` + `-l` + `-x` | *some cats*, with the plural `-x` after the ending |
| `darl` | `d` + `a` + `-rl` | *that …*, a stand-in for a dependent clause |

In `thunatham` the first `th` is the role letter and the second is the seam. You can tell them apart by position, because a seam is always in the middle of a word.

A `th` seam comes in three families. After a sake it takes the stance vowel, as in `thunatham`. After another root it takes a reach vowel or a stacked pair of them, as in `gonumuthul` *angry this time*. After a direction root it takes a facing person, which makes a viewpoint lateral (a later page teaches it).

A syllable ends with a consonant at the end of the word, and in the middle of a word only in the few places the next table lists. It gives every way a word can end and every consonant that may close a syllable inside a word:

| Edge | Where | What it is |
|------|-------|------------|
| `-l` / `-m` / `-n` / `-r` | word-final | the [word ending](/word-endings) |
| `-ln` | word-final | one of a name: one thing the name applies to, in place of `-n` |
| `-lx` / `-mx` / `-nx` / `-rx` / `-lnx` | word-final | the [plural](/plurality) `-x` after the ending |
| `-rl` / `-rm` | word-final | a stand-in for a [dependent clause](/dependents#dependent-clauses), or a resume pinned to one sense of a root (`-rl` its concrete sense, `-rm` its abstract sense) |
| `-rth` | word-final | a stand-in that points back to a claim; the only word-final `th` |
| `-rn` | word-final | a word that names a kind of content (*a statement*, *a question*) rather than standing in for one |
| `m` before `x` | mid-word | after the hook vowels of a hook prefix (a hook joined to a stem by `x`), where `m` gives the hook's looser `-m` reading, the zone (*near* rather than *at*) <!-- D-57 --> |
| `m` before `x` | mid-word | after the number body of a numeric prefix (a number joined to a root by `x`), where `m` makes the number approximate (*about three*) <!-- D-57 --> |
| `m` or `r` before `x` | mid-word | after the hook vowels of a hooked join (a hook joined to a join by `x`, bounding who counts): `m` for the hook's `-m` zone, `r` to point back to a landmark already named <!-- design-decisions: Hooked joins --> |
| `l` of `blr` / `blw` | mid-word | a syllabic `l` (below), a beat of its own held like a vowel, so it closes nothing <!-- D-51 --> |
| Consonant runs | mid-word | inside a place-name root, kept from the English name |

Any other consonant inside a word starts a syllable. <!-- D-56 --> `l` and `r` are endings too, so you might expect one in the middle of a word to close a syllable. Inside a root they always have a vowel after them, so they start a syllable there: `zobulol` is role letter `z`, root `obulo`, ending `-l`, said *zo-bu-lol*, and only the last `l` is the ending. Each spelling has only one pronunciation.

Some short grammar words put two vowels side by side, a **vowel stack** (a join such as `ua`). A stack always puts its vowels in alphabetical order (`u`, `a`, `o`, `e`): `u` comes first and `e` comes last. That gives six stacks: `ua`, `uo`, `ue`, `ao`, `ae`, and `oe`. The two vowels stay two separate syllables.

Each vowel keeps its [pitch](/phonology#vowel-pitch) in a stack: `a` is low, `o` mid-low, `e` mid-high, and `u` high. That means you say a stack as two notes. Alphabetical order starts on the highest vowel, `u`, goes to the lowest, `a`, and then goes up through `o` and `e`, so some stacks fall and the others rise:

| Stack | Pitch | Contour |
|-------|-------|------|
| `ua` | high → low | big fall |
| `uo` | high → mid-low | medium fall |
| `ue` | high → mid-high | small fall, high |
| `ao` | low → mid-low | small rise, low |
| `ae` | low → mid-high | medium rise |
| `oe` | mid-low → mid-high | small rise, mid |

The three stacks that start with `u` fall, and the other three rise (cue: a fall means `u`). In grammar words a `u` stack is usually the *undo* or *set aside* member of its family, so you can hear which side a stack is on from its direction alone, before the second vowel is clear. You've said one such pair already: `yaol` *yes* rises, and `yuol` *no* falls. Pitch is optional, so the direction only confirms what the vowels say; when the two disagree, trust the vowels.

**Related form:** an `x` at the start of a word is not a compound seam. That word carries the [continue](/speech-moves#continue-x) prefix, which adds a sentence to the speech move you already started, as in `xahom` *therefore*. A seam `x` always has a root on each side of it.

### Number-word exception {#number-word-exception}
<!-- Agent summary: number word = `r` right after the role letter; ordinary words never have that cluster (their roots start with a vowel) → role letter + `r` = a number is coming (`gonumul` angry vs `gragel` three). Marker = `ra`, `ru`, `re` or `ro` (`ru` = below zero, taught later): `gragel` = `g` + `ra` + digit `ge` + `-l`. Count from the end: `#-` before the digits, spelled and spoken `ruo`; its two vowels = two syllables. Code (marker `re`): may hold letters as well as digits, spelled aloud one letter name at a time; its body may break the word shape two ways: a vowel letter after a short break written `'` (`zre'ebal`), and then two vowels side by side, even the same vowel twice (`zre'e'el`). A code never sounds like a root (role letter + `r` comes first). `'` only inside a code. -->

When English says *how many* or *which place*, Ageben uses a [number word](/numbers). A number word puts `r` right after the role letter. Ordinary words never have that cluster, because their roots start with a vowel, so a role letter followed directly by `r` tells you a number is coming. Compare `gonumul` *angry* with `gragel` *three*: after the `g`, the first word has the vowel that starts its root, and the second has `r`.

The `r` and the vowel after it are the marker, which is `ra`, `ru`, `re`, or `ro`. You've used three of them: `ra` on a count (`gragel` *three*), `ro` on a rank (`grogel` *third*), and `re` on a code (`gregel`, written `g_3`). `ru` marks a number below zero, which comes later. To count from the end, write `#-` before the digits; it is spelled and spoken `ruo`. As in a vowel stack, the two vowels stay two separate syllables.

> `zogozelx gragel vuzuvem.`
>
> [z-cat-x | g-three] | v-exist
>
> "There are three cats."

`gragel` is `g` + `ra` + digit `ge` + `-l`.

A code (marker `re`) may hold letters as well as digits, and you spell it aloud one letter name at a time. The part that holds them may break the ordinary word shape in two ways. A vowel letter comes after a short break, written **`'`**: `zre'ebal` is `z` + `re` + `'e` + `ba` + `-l`, the letter `e` and then the digit 1. Two vowels may then sit side by side, even the same vowel twice: `zre'e'el` spells the letter `e` twice, so one `e` comes right after another.

The role letter plus `r` already tells you a number is coming, so a code never sounds like a root. You'll meet the `'` only inside a code.

### Syllabic `l` {#syllabic-l}
<!-- Agent summary: a hosted extra noun writes `l` after its `b`. Before a vowel, `bl` is one ordinary start of a beat (`blazozon`). When the hosted word is a number (`r` next), the `l` is a beat of its own, like the end of English *bottle*, and `r` starts the next beat: `bragel` /bɹä.ɡe̞l/ vs `blragel` /bl̩.ɹä.ɡe̞l/ = *bl-ra-gel*. So no syllable inside the word ends on a consonant (the edge table counts it as a held beat, not a close), and the consonant that closes the last beat still ends the word. The only beat with no vowel letter; it can be held like a vowel. -->

A [hosted extra noun](/clause#extra-nouns), the `/b/` word that completes the relation word right before it, has `l` after its `b`. Before a vowel, `bl` is one ordinary start of a beat (`blazozon` /blä.zo̞.zo̞n/). A number word has no vowel there, because its `r` comes next. When the hosted word is a number, say the `l` as a beat of its own, like the end of English *bottle* <IpaPlay file="En-us-bottle.mp3" label="bottle" />. The `r` then starts the next beat as usual.

The table sets a plain `/b/` number word beside the same word with the `l`. The dot in the second row marks where one beat ends and the next starts:

| Ageben | IPA |
|--------|-----|
| `bragel` | /bɹä.ɡe̞l/ |
| `blragel` | /bl̩.ɹä.ɡe̞l/ |

Spelled out beat by beat, `blragel` is *bl-ra-gel*.

Because the `l` is a beat of its own, no syllable inside the word ends on a consonant. That's why the [table of word edges](#phonotactics) lists it as a held beat that closes nothing. As in [Phonology](/phonology#word-edges), the consonant that closes the last beat tells the listener the word has ended.

This is the only beat with no vowel letter. You can hold it as you would a vowel.

Audio of *bottle* is from Wikimedia Commons under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) by [Dvortygirl](https://commons.wikimedia.org/wiki/User:Dvortygirl).
