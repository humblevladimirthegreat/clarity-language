# Claritish keywords: an English sound-alike for each drop-in stem

**Status:** IDEA, 2026-12-01.  
**Related:** [Claritish cheat sheet](../../grammar/claritish/cheat-sheet.md) (every drop-in); the lessons under [`docs/grammar/claritish/`](../../grammar/claritish/); [Claritish track](../../meta/grammar-docs.md#claritish-track) and [Claritish wording and voice](../../meta/claritish-style.md) (track rules); [Claritish notes](../../meta/flashcards.md#claritish-notes) and [`src/flashcards-claritish.ts`](../../../src/flashcards-claritish.ts) (the Anki pack); [phonology](../../grammar/beginner/phonology.md#rhythm-and-stress) (first-syllable stress, full vowels).

Not design authority. Memory aids only: adds no form and no reading.

## Problem

In full Ageben, a root is easy to remember for two reasons. It has a concrete sense with a picture (`evum` is fishing), and a five-letter root's tail spells its kind. Claritish drop-ins get neither. Their stems are four-letter overlay roots with no tail, and the learner never meets the concrete sense. So `thevum` *from memory*, `thubom` *from the pattern*, `thalom` *want* and `thagom` *plan* are arbitrary letter strings tied to an English meaning.

That covers all 14 stems behind the 16 `-m` forms on the cheat sheet (`hwuvam`, `hwuvum` and `hwuvom` share one), plus the nine three-letter sake stems. The vowel scales (the `-l` / `-m` / `-r` endings, and `a` … `u` on stances and suffixes) already have cues. The stems have none. The style guide asks for drop-ins that come to mind as you speak ([claritish-style.md](../../meta/claritish-style.md)), and the track gives the learner no way to make that happen except rote repetition.

The seed emoji don't fill the gap. 🎣 links to *memory*, but nothing in the sound of `evum` suggests fishing, so the emoji adds a second arbitrary link instead of a shortcut.

## Sketch

Give each stem an optional **keyword**: an English word or short phrase that sounds like the stem, plus a one-line **scene** that joins the keyword to the drop-in's meaning (the keyword method).

**Target the stem, not the frame.** Almost every drop-in starts with `th`, and the `-l` / `-m` / `-r` ending has its own scale, so the keyword cues the letters between them (`thevum` → `evum`). The `hw` words share their frame too (`hwuv-` → *who've*).

**Tests a keyword must pass:**

1. **Sound.** It covers the stressed first syllable of the stem, and it keeps the stem's vowels as the [phonology](../../grammar/beginner/phonology.md#rhythm-and-stress) page says them (`u` *you*, `o` *oh*, `e` *bet*, `a` *spa*). Many drop-ins differ by one vowel, so a keyword with the wrong vowel teaches a wrong form.
2. **Meaning.** The scene states the drop-in's meaning in plain words and makes no claim the lesson doesn't make.
3. **Distinct.** No two drop-ins share a keyword or a scene. This matters most for the one-letter pairs (`thogem` / `thugem`, `thagom` / `thalom`, `thabem` / `thebam`, `hwuvam` / `hwudam`).
4. **Blank over strained.** A stem with no natural keyword gets none. A forced keyword costs more to learn than it saves.

**Worked drafts.** These are examples, not proposed data. Each one is run against the tests above.

| Drop-in | Meaning | Keyword → scene | Verdict |
|---------|---------|-----------------|---------|
| `thebam` | reported | *eh, BAM* → "someone told me there was a bam" | passes |
| `theyom` | worked out from clues | *hey, yawn* → "you're yawning, so you must be tired" | passes |
| `thubom` | from the pattern | *boom* → "boom every night, as always" | passes |
| `thevum` | from memory | *Eve, um…* → reaching back to remember Eve | passes |
| `howam` | tries | *how am…* → "how am I going to do this? I'll try" | passes |
| `thomam` | could be | *oh, ma'am* → "oh, ma'am, it could be" | passes, weak scene |
| `hwuvam` / `hwuvum` / `hwuvom` | allowed / forbidden / required | *who've* (the say) → then the vowel | passes; the vowel scale does the rest |
| `hwudam` | they agreed | *who'd* → "who'd agree? they did" | passes |
| `thalom` | want | *shalom* → a wish for peace | sound is borderline (`th` ≠ *sh*) |
| `thugem` | live | *huge gem* → "look, a huge gem, right there" | fails **distinct** next to `thogem` |
| `thogem` | decided | *oh, gem* → "oh, that gem: decided, I'll take it" | fails **distinct** next to `thugem`: one of the two needs a non-gem keyword |
| `thagom` | planned | *game plan* | fails **sound**: *game* has the wrong vowel |
| `thanam`, `thabem` | deduced, intuition | none found | blank |
| `ode` | pleasure | *ode* → an ode to joy | passes |

Of 15 items, nine pass, one is borderline, three fail and two are blank. Expect about that ratio: the stems were chosen for their sound pattern, not for English look-alikes.

## Open questions

1. **Which forms get keywords?** (a) The 14 arbitrary stems only; (b) also the nine sakes; (c) also the scale words. **Recommendation:** (b). The sakes are just as arbitrary and appear in more words (thanks, sorry, motives, oughts, feelings). The scale words already have their cue. Confidence: **medium**.
2. **Where does a learner see them?** (a) A Cue column in each lesson's forms table; (b) the back of each Anki card; (c) the cheat sheet; (d) the journal editor's gloss. **Recommendation:** (a) and (b). The lesson is where the link gets made, and the card is where it gets reviewed. The cheat sheet is a lookup tool with tight print space. Confidence: **medium**.
3. **Where does the data live?** (a) A new `data/claritish-keywords.csv` keyed by the `-m` form; (b) a column in `data/lexicon-overlays.csv`. **Recommendation:** (a). Overlay rows serve the grammar and repeat per role letter, and keywords are Claritish-only. A build check would fail on a key that isn't on the cheat sheet, and a respelling has to reach the key through `retie-docs` ([respelling a row](../../meta/procedures/lexicon.md#respelling-a-row)). Confidence: **medium**.
4. **Who writes the keywords?** (a) An agent drafts, the user approves each one; (b) the user writes them; (c) learners make their own, and the lesson only explains the method. **Recommendation:** (a), with (c) added as one sentence in the intro page: a keyword you make yourself also works. Whether good keywords come to mind is a judgment the user should own, and research on supplied vs. self-made keywords is mixed (see below). Confidence: **low**.
5. **Is a keyword a "form" under the Claritish rule against new forms?** No: it is English and never placed in a sentence. The rule in [Claritish track](../../meta/grammar-docs.md#claritish-track) should say so in the same change, so a later audit doesn't remove the keywords as stray material. Confidence: **high**.

## Non-goals

- Seed emoji in Claritish, a named `a` … `u` vowel scale, and production (meaning → form) cards. Each is a separate idea.
- Keywords on grammar pages. Ageben learners have the concrete root and its tail.

## Research

From memory and not re-checked for this idea; verify before citing anywhere a learner reads.

- **Atkinson & Raugh (1975)**, Russian vocabulary: the keyword method raised recall of meaning from the foreign word well above rote study. This is the classic result.
- **Wang & Thomas (1995)** and similar studies: the advantage can shrink, or reverse, after a delay of days when the keyword was learned once and not reviewed. Spaced review (the Anki pack) addresses this, and it is part of why the cards should carry the keyword (open question 2).
- **Direction:** the gains are largest for form → meaning (recognition). Production (meaning → form) gains are smaller, because the keyword gives back only part of the form. Here the stems are short and the `th` frame and the endings are already known, so the gap between the part and the whole is small. That is an inference, not a measured result.
- **Supplied vs. self-made keywords:** findings vary by learner and by keyword quality. Weak supplied keywords do worse than rote study, which is the reason for test 4 above.
