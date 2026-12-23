# Wizard text adventure: the school

**Status:** IDEA. Milestone 1 (the sandbox) and its move onto the shared interpreter are built, and [wizard-game.md](../../meta/wizard-game.md) owns them. Decided 2026-12-22 (user): milestone 2 splits in two; the engine half is the epic `wizard-engine.md`, and this idea keeps the school. The second wing ends at the Questions checkpoint. There is no Ink: scenes are small tables the interpreter's matcher reads. Companions, mysteries and mediations are ideas of their own (`wizard-companions.md`, `wizard-mysteries.md`, `wizard-mediations.md`).  
**Related:** the engine it builds on (`wizard-engine.md`, all of whose conversation and log parts it needs) and [`src/game/`](../../../src/game/); the sandbox page [`wizard.md`](../../grammar/wizard.md); the order of the grammar ([cross-doc path](../../meta/learning-levels.md#cross-doc-path)) and of the words ([core vocabulary](../../meta/procedures/lexicon.md#core-vocabulary-column)); [flashcard keys](../../meta/flashcards.md); `simplify-joins.md`, whose adjective swap changes word order in game content; `logic-grids.md`; `various-interpreter-applications.md`.

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

Learners read the grammar pages and practice in checkpoints, but nothing makes them *use* Ageben for a reason of their own. A game where Ageben is the only way to act, ask and answer gives that reason: each correct sentence changes something in the world, and each wrong one gets an immediate, specific answer. The sandbox proves the engine, but it opens every word and every form at once, so it is a test bench for fluent testers and not a place to learn.

## Sketch

A solo browser game with no language model. The player is a wizard, but most of play is mundane: picking things up, telling a dog to sit, answering a character's question. **Spells are a thin layer on top**, the same grammar with a few extra verbs, so magic is a reward for speaking well and not a second language. The player types only Ageben and characters speak only Ageben. English is only ever output, and no sentence mixes the two.

### Learning principles

- **Input before output.** Characters speak constantly, just above the player's level: unlocked words and grammar, plus at most one new root a scene. Any word can be tapped for its gloss and any line for its English, at no cost.
- **The language is necessary.** What the player needs is in a character's head, and a well-formed question is the only way to get it. Each scene requires its target grammar and does not merely allow it.
- **Recasts, not error screens.** A character answers the likely meaning of a near miss and models the correct form. The parser's error card is one tap away.
- **No penalty for language errors.** Danger comes from the story, never from grammar, and the three failures (did not parse, beyond the game, refused) always look different.
- **Scaffolds fade.** Typing starts with a word bank and sentence frames, moves to autocomplete from the spellbook, and ends with free typing. No scaffold writes the whole sentence.
- **The themes are ordinary.** Thanks, consent and how someone knows a thing come up in everyday exchanges, not only in special puzzles.

### The two wings

The school's vocabulary is read from the `core` column, and its first words already read as a school: school, bell, magnify, book, eraser, money, door, chair, run, peek, eye, speech, guard.

| Wing | Ends at | What the player can do | Main quest |
|------|---------|------------------------|------------|
| First | [Dependents](/dependents) | call and command people, creatures and things; ask yes / no questions about acts | have the door opened, by the guard or at your own word (built, `open-door`) |
| Second | [Questions](/questions) | say *I* and *you*, resume a word, talk of groups, describe, ask *who* and *what* | find out who ate the cookie |

**Commands come before *I* and *you*,** as on the path. A yes / no question in the first wing asks about an act and not a property, since *the book* resumes with **-r**, a [pronoun](/pronouns#resume-r).

**The cookie.** Several characters were in the room, and each knows only what they saw. The player asks *who ate the cookie?*; the cook did not see it, the parrot did, and a claim is worth something only from one who saw. Every word and form of its questions is taught by the Questions checkpoint (checked 2026-12-22 for *who ate the cookie?*, *did you eat the cookie?* and *did the guard eat the cookie?*). The engine answers the last one wrongly today, which `wizard-log` fixes.

**What moves later.** The sandbox's `ask-color` and `deliver-book` stay as engine tests and are no school quests: *where?* is taught in [Fill-ask jobs](/fill-ask-jobs#where), places in [hooks](/hooks), *red* and *room* are Intermediate words, and *teacher* comes late in Beginner. A book to find and return is a good quest for the area after the school.

**Verbs the wings want.** Some of the first words are verbs with no handler yet: think, scream, punch, cook, dash, surprise. Each new handler needs its action description (`wizard-engine.md#descriptions`).

**A quest's words are gated as its grammar is.** The content lint fails a walkthrough line that uses grammar past its quest's area, and says nothing about a word past it. It should fail on both, with an allowance for a scene's one new root and for names.

### Scenes without Ink

A scene is a small table: who is there, and rows of *when this is said or happens, these lines follow*. The left side is a morph gloss the interpreter's matcher holds against the turn, or a world event in the log. The right side is lines in morph gloss, spelled and checked at build time as all game content is. What a character has said and what the player knows are in the log, so a scene keeps no state of its own.

### Pages of the game

- **Narration** turns to Ageben one line at a time, whenever every word and construction in the line is unlocked, with the other version one tap away. The engine does this already; a setting opens at the end of Beginner to force one or the other.
- **The spellbook** is the word list and the progression. Each root's page shows its emoji, senses and mnemonic, and the player's history with it. A long construction used correctly once can become a mastered spell, recalled by name.
- **The journal** keeps the player's own sentences, each with its gloss and a link to the grammar section behind it, and the questions nobody has answered and what each character promised, read from the log.
- **State** lives in browser storage, with export and import. Words are keyed by the flashcards' note ids and grammar by construction id, so the two can meet later.
- **Placement.** An entry in the Tools sidebar group and one line on [How to learn](../../grammar/introduction.md#how-to-learn), once it ships. The game may link into the grammar; grammar pages never link to it.

### After the school

- **A village hub** with recurring characters, and errands generated from templates and filled with the words and constructions due for review. Repetition is spaced by FSRS (`ts-fsrs`) and graded from play: used correctly with no lookup, needed a recast, or tapped for a gloss.
- **Doc examples as a sentence pool** for errands: one root swapped for another of the same physical `kind` and `size` that fits the verb's action record, never a root with its own verb reading, a named root or the house cast, then parsed and glossed again.
- **One area per stage** after that, along the path: groups, comparatives, conditions as traps and bargains, habits as routines and lasting enchantments, knowing as illusions and mistaken beliefs.
- **Checks on what the player said.** A sentence that parses but says something else is carried out, and a character names the part that differs. Before sending, a preview shows the claim, its frames and where each pronoun points.
- **Spell proofreading.** Before a trap or a lasting enchantment is cast, the spellbook names the case it does not cover.
- **A familiar with standing orders,** and what it may do on whose say, read from `inForce` and `sayStands` and never from a rule of the game's own.
- **A divination class** scored on calibration: the player states a prediction with a likelihood, and a later *it turns out* resolves it. It rewards being well calibrated over many predictions, not being right once.
- **Abstract senses** move a character's mood and trust, and only a handful become spells (*loyalty* makes a creature follow you).

## Open questions

1. **When a sentence parses but may not be what the player meant, does a character say so?** (a) Always; (b) only when the result fails the scene's current goal; (c) only on request. **Recommendation:** (b), so experiment is never corrected. Confidence **medium**.
2. **When to write the content.** (a) Now; (b) after the adjective swap of `simplify-joins.md` lands. **Recommendation:** (b) for dialogue, since the swap changes word order in it; the scene tables, spellbook and journal need not wait. Confidence **medium**.
3. **What new lines are written with.** (a) The game's own generator, a second small implementation of the grammar; (b) the [realizer](../../meta/realizer.md), which writes Ageben from a reading. **Recommendation:** (b) for each new shape, keeping the generator's five. Unchecked: whether the realizer fits in the page's bundle. Confidence **low**.

## Inspiration

| Game | What to borrow |
|------|----------------|
| *Enchanter*, *Sorcerer*, *Spellbreaker* | the spellbook as progression; a known spell used in an odd way |
| *Suveh Nux* | magic as a small language learned by experiment |
| *Hadean Lands* | a ritual performed once can be recalled by name |
| *Counterfeit Monkey*, *Ad Verbum* | words tied to objects; rooms that demand one kind of sentence |
| *Heaven's Vault*, *Chants of Sennaar*, *Sethian* | working out a language from context; typed queries |
| *Scribblenauts* | any noun appears and behaves sensibly, the model for tail defaults |
| *Monkey Island* | no dead ends |
