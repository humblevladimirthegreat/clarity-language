# Claritish keywords: an English sound-alike for each drop-in stem

**Status:** IN PROGRESS, 2026-12-01. Phases 1 and 2 done 2026-12-01 (P1-U1, P1-U2, P1-A1; P2-U3, P2-U4a, P2-U4b, P2-S). Shipped: `data/claritish-keywords.csv` (22 rows, 14 stems and 8 sakes, `uda` blank), the policy in [claritish-style.md](../../meta/claritish-style.md#sounds-like-keywords), the loader and checks in `src/claritish-keywords.ts` with `scripts/lint-claritish-keywords.ts` in the build, the card line in `src/flashcards-claritish.ts`, the forms-column respelling in `scripts/retie-docs.ts`, the Sounds like column on the six lessons, and the paragraph on the [intro page](../../grammar/claritish/index.md). Next: only the user review below; nothing else is planned. Agent readings, phase 2 (autonomous, medium): a lesson row that holds only an ending variant of a keyed form carries its stem's cell (`thomal`, `thomar`; commit d32d476), now on the policy page; the style gate rewrote the `thabem` scene to a way of knowing, not a feeling. Agent readings in phase 1 (part of the keyword set the user reviews, so no *Decided by agent* entries): test 1 is judged by sound, not spelling; `g` is hard; the sakes table reads down its columns. User decisions, 2026-12-01: keywords for the 14 drop-in stems and the nine sakes; shown in each lesson's forms table and on the back of each Anki card, not on the cheat sheet; stored in `data/claritish-keywords.csv` keyed by form; an agent drafts every keyword and the user reviews the whole set once, at the end of the run; a keyword you make yourself also works; a keyword is not a form.  
**Related:** [Sounds-like keywords](../../meta/claritish-style.md#sounds-like-keywords), [Claritish notes](../../meta/flashcards.md#claritish-notes), [Claritish flashcards](../../grammar/claritish/flashcards.md); `data/claritish-keywords.csv`.  
**Depends on:** none.  
**Design authority:** none. Memory aids only: adds no form and no reading.

## Plan

**User review** (the only step left). The orchestrator gives the user the whole keyword table (`data/claritish-keywords.csv`: forms, keyword, scene), the notes below, and the stems left blank. Changes go into the CSV and the lesson cells in one commit, checked with `npx --no-install tsx scripts/lint-claritish-keywords.ts` and `npm run verify -- --since origin/main`; the commit starts `claritish-keywords.md review` and ends with `[skip-cd]` and the co-author lines. Then delete this proposal.

**Notes for the user review.** From the P1-A1 audit, close calls that pass: `thagom` *ah, goal* ends in /l/, so it sounds like `thagol` (fallback *ah, go home*, weaker); `howam` *oh, wobble* and `thabem` *ah, belly* echo an `-l` ending; `thogem` and `thanam` share the *X, Y 'em* shape; *every room* adds a syllable; *shalom* stresses its second syllable; *who've* covers three forms whose `a` / `u` / `o` it cannot help with; *hoo-ah* is a US Army cheer; *Mom*, *wobble*, *not*, *body*, *wallet* give the *spa* vowel only in American English, and British *tube* adds a *y* glide; *eh* is read as the *bet* shrug, though many readers say it as "ay". The sounds table's `o` cue is *Cambodia* (no glide), while every *oh* keyword glides. `uda` stays blank: no candidate passed without strain. From the P2-S style gate, left as they are: the `hwuv-` and `oba` scenes lack the serial comma the lessons use; the `thogem`, `thalom`, `thugem`, `hwuv-` and `uwa` scenes hold a second colon after the cell's own; the `hwudam` scene (*the person it's done to is who'd agree, and they did*) reads strained; the `thabem` scene is now *you sense it in your belly but can't fully explain it*. Outside the keywords, the style gate suggests for the intro page's older paragraph: *Everything you learn in Claritish is exactly the same in Ageben, so it also makes the full language easier to start.*

## Open decisions

None blocks.

- **The keyword set** (*review later*, per the user's 2026-12-01 decision). The orchestrator settled each keyword during the run, and the user reviews all of them once, in the user review above. No per-keyword *Decided by agent* entries: the review table replaces them.

## Background

### Problem

In full Ageben, a root is easy to remember for two reasons. It has a concrete sense with a picture (`evum` is fishing), and a five-letter root's tail spells its kind. Claritish drop-ins get neither. Their stems are four-letter overlay roots with no tail, and the learner never meets the concrete sense. So `thevum` *from memory*, `thubom` *from the pattern*, `thalom` *want* and `thagom` *plan* are arbitrary letter strings tied to an English meaning. That holds for all 14 stems behind the 16 `-m` forms on the cheat sheet (`hwuvam`, `hwuvum` and `hwuvom` share one) and for the nine three-letter sakes.

The endings and the `a` … `u` vowels already have cues. The stems have none, so the only way the track gives a learner to recall one is rote repetition. The style guide asks for drop-ins that come to mind as you speak ([claritish-style.md](../../meta/claritish-style.md)).

### Goals

- Every stem that has a natural English sound-alike gets a **keyword** and a one-line **scene** joining it to the meaning.
- The learner sees the keyword where the stem is taught (the lesson's forms table) and where it is reviewed (the Anki card back).
- One file holds the keywords; a lint keeps the lessons in step with it, and a respelling reaches it through `retie-docs`.

### Non-goals

- Seed emoji, a named `a` … `u` vowel scale, production (meaning → form) cards: separate ideas.
- Keywords on the cheat sheet, in the journal editor, or on grammar pages.
- Keywords for the endings, the stance syllables (`tha`, `thu`, `tho`, `the`), the suffixes, the urges or the tone marks: they have cues already.


### Research

From memory and not re-checked; verify before citing anywhere a learner reads.

- **Atkinson & Raugh (1975)**, Russian vocabulary: the keyword method raised recall of meaning from the foreign word well above rote study.
- **Wang & Thomas (1995)** and similar: the advantage can shrink or reverse after a delay of days when the keyword was learned once and not reviewed. Spaced review is why the keyword goes on the card.
- **Direction:** gains are largest for recognition (form → meaning). Production gains are smaller because the keyword returns only part of the form; here the frame and ending are already known, so the missing part is small. That is an inference, not a measured result.
- **Supplied vs. self-made keywords:** findings vary by learner and keyword quality. Weak supplied keywords do worse than rote study, which is the reason for test 4.
