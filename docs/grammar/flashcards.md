---
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Inbound links: npm run page-refs -- flashcards.md
-->

# Flashcards {#flashcards}

The Ageben flashcards put the words and grammar of the lessons into Anki, a flashcard app that shows each card again just before you would forget it. There is one pack for each level, and a fourth pack, Everything, that holds the whole dictionary for looking words up. Every card starts switched off. You switch a lesson's cards on when you reach its practice section, so Anki never shows you a word before the lessons have taught it.

<AgebenFlashcards part="packs" />

## What the packs hold {#contents}

The Beginner, Intermediate and Advanced packs follow the lessons. Each has one deck per unit, named as the unit is in the sidebar, such as "Ageben::1 Beginner::04 Why and what for". A unit's deck holds the core words and grammar words that the unit's lessons first drill, in the order of their practice sections. The Everything pack holds every root, compound and grammar word, in one deck per kind, so that you can look a word up in Anki's **Browse** window. It's a dictionary, not a course.

Anki stores each word as a note and makes one or more cards from it. You meet three kinds of card:

| Card | Front | Back |
|------|-------|------|
| A word | The Ageben word; on its reverse card, the English meaning | The meaning; on the reverse card, the Ageben word |
| A word with one fixed grammar use, such as a word that names what you are acting for | An example sentence with the word highlighted; on its reverse card, the meaning and the sentence with the word blanked out | What the word does in that sentence |
| A set of related words | The whole set with one member blanked out | The full set |

The back also shows where the word's letters come from, one line per letter or piece, such as what kind of thing the root's last consonant names. A root's first vowel gets no line, because it only keeps the root apart from similar roots. A letter that the usual rule would explain but that was changed to keep two roots apart also gets no line. The word's memory cue comes last, when it has one. On a grammar-use card the cue leads from the root's everyday thing to the grammar meaning.

## Setup {#setup}
<!-- Agent summary: Install Anki on each device, download the packs, import each. In the import window tick **Import any learning progress** (off by default as of Anki 26.9; without it every card resets to new and is switched on). Import level packs before Everything, so shared words keep lesson order. **Ageben** deck options: **FSRS** on, **Desired retention** 0.90; **Bury new siblings** and **Bury review siblings** on; **New card sort order** = **Order gathered**; **New cards/day** = 0 on the Everything deck, in its own preset. Study from the top **Ageben** deck. -->

Install Anki on each device you study on, download the packs you want from the table above, and import each one.

| Device | App | To import a file |
|--------|-----|------------------|
| A computer | [Anki](https://apps.ankiweb.net/) | **File** > **Import**, then choose the downloaded file |
| Android | [AnkiDroid](https://play.google.com/store/apps/details?id=com.ichi2.anki) | Open the downloaded file and choose AnkiDroid |
| iPhone or iPad | [AnkiMobile](https://apps.apple.com/app/ankimobile-flashcards/id373493387) | Open the downloaded file and choose AnkiMobile |

When the import window opens, tick **Import any learning progress**. The box is off by default, as of Anki 26.9, and without it Anki resets every card to new, which switches on every card in the pack at once. Import the level packs before Everything. A word that is in both keeps its place from the pack you import first, so importing Everything first would put its words in dictionary order instead of lesson order.

Then open the options of the **Ageben** deck and set these:

| Setting | Value | Why |
|---------|-------|-----|
| **FSRS** | On, with **Desired retention** at 0.90 | Anki schedules each card so that you still remember it about nine times in ten |
| **Bury new siblings** and **Bury review siblings** | On | The two cards of one word never show on the same day, so neither card shows you the other's answer |
| **New card sort order** | **Order gathered** | New cards come in lesson order. The default, *Card type, then order gathered*, shows a day's word-to-meaning cards before its meaning-to-word cards and its set cards |
| **New cards/day** on the "Ageben::Everything" deck | 0 | Everything is for looking words up, so Anki should never show you new cards from it. Set this in an options preset of its own for that deck |

Study from the top **Ageben** deck. It gathers the new cards of every unit you have reached, in order.

## Switching on a checkpoint {#unlocking}
<!-- Agent summary: Checkpoint = a lesson's practice section; each card belongs to the checkpoint that first drills its word and arrives suspended. At a checkpoint: **Browse** → paste the checkpoint's search from the level tables → select all → **Cards** > **Toggle Suspend**. Level reviews have no cards. -->

The practice section at the end of a lesson is its checkpoint, and each card belongs to the checkpoint that first drills its word. Every card arrives suspended, which is Anki's word for a card it keeps but never shows. When you reach a checkpoint, switch its cards on:

1. Open Anki's **Browse** window.
2. Open your level in the tables below, copy the checkpoint's search, and paste it into the search box.
3. Select every card it finds, then choose **Cards** > **Toggle Suspend**.

The cards then join the new cards Anki shows you, and you meet them over the next days. The level reviews have no cards of their own, so they are not in the tables.

<AgebenFlashcards part="checkpoints" />

## Studying {#studying}
<!-- Agent summary: Do the day's reviews before switching on a new checkpoint. On an English-to-Ageben card, say the answer aloud before **Show Answer**. Reading only: after each checkpoint, search for the switched-on Production cards in **Browse**, select all, **Toggle Suspend**. -->

Do the day's reviews before you switch on a new checkpoint. Reviews keep the words you already know, and every new card adds to the reviews of the days that follow.

When a card shows English and asks for Ageben, say the answer aloud before you press **Show Answer**. If you produce the word yourself now, you'll be able to speak and write it later, and not only recognize it. If you only want to read Ageben, you can skip those cards: after each checkpoint you switch on, search for `deck:Ageben* card:Production -is:suspended` in **Browse**, select everything, and choose **Toggle Suspend** again.

## Updating {#updating}
<!-- Agent summary: When the lessons change: download the packs again and import the same way (level packs first, **Import any learning progress** ticked); progress is kept. New cards for a passed checkpoint arrive suspended: add `is:suspended` to that checkpoint's search, select, **Toggle Suspend**. Cards for words no longer taught stay: paste the cleanup search into **Browse**, select all, delete. -->

When the lessons change, the packs change with them. Download them again and import them the same way, level packs first and with **Import any learning progress** ticked. Anki updates the cards you already have and keeps your progress on them. A new card for a checkpoint you have already passed arrives suspended: add `is:suspended` to the end of that checkpoint's search, select what it finds, and choose **Toggle Suspend**.

A word the lessons no longer teach stays in Anki after an import. To find such cards, paste this search into **Browse**:

<AgebenFlashcards part="cleanup" />

It finds the Ageben cards that the newest packs do not have. Select them all and delete them.

<!-- Tools page, not a stage page: the Ageben Anki packs (src/flashcards.ts, src/flashcards-packs.ts; npm run docs:publish puts them in dist/grammar/flashcards/). Pack counts, unlock searches and the release search come from .vitepress/lib/flashcards.data.ts. Adds no forms; stage pages never link here. -->
