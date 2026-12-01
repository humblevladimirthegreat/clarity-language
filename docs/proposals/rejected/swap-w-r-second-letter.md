# Proposal: swap the `w` and `r` second-letter jobs

**Status:** REJECTED, 2026-12-01. Numbers would collide with the `/w/` role letter: a number on `/w/` would start with a doubled `ww`, and a number citation would start with `w` and read as a `/w/` word (`rar` *some number* would become `war`, the restrictor *sometimes*). The user ruled the `w` collision unacceptable. Recorded in [design-decisions.md § pointer and number letters](../../meta/design-decisions.md#pointer-and-number-letters).

**Related:** [pronouns.md § role pointers](/pronouns#role-pointers), [§ resume](/pronouns#resume-r); [tag-pronouns.md](/tag-pronouns#naming-with-a-tag); [roles.md § role compounds](/roles#role-compounds); [phonotactics.md § number-word exception](/phonotactics#number-word-exception); [number-markers.md § word shape](/number-markers#number-endings); [restrictors.md](/restrictors); [consonants cheat sheet § other jobs](/cheat-sheets/consonants#other-jobs).

## Problem

The letter right after the role letter does two jobs:

- **`w`** opens the closed-word family: role pointers (`zwuzer`), tags (`zwar`), role compounds (`zwuzeduyol`), and say words (`hwuvam`).
- **`r`** opens a number word (`gragel` *three*).

Pronoun words already end in **-r**, taught with the cue *`r` ≈ resume*. Their second letter is `w`, so a learner meets two letters for "points back". The swap would make `r` the pronoun letter in both slots and move numbers to `w`.

## Sketch

Swap the two letters everywhere after a role letter, and in citations:

| Today | After the swap |
|-------|----------------|
| `zwuzer` *they* (latest doer) | `zruzer` |
| `zwar` tag A, recalled | `zrar` |
| `gragel` *three* | `gwagel` |
| `rabadol` *twelve* (citation) | `wabadol` |

The marker vowels, digits, endings, and pointer vowels would all stay as they are.

## Why it was rejected

**Collision with the `/w/` role letter (deciding).** Today no role letter is `r`, so `r` after a role letter, or `r` at the start of a citation, can only start a number. With `w`:

- A number on `/w/` (a degree number, `wrawul`, `wrar`) would start `ww` (`wwawul`). Two glides in a row can't be heard as two letters, so `/w/` would need its own exception or lose numbers.
- A number citation would read as a `/w/` word: `rar` *some number* → `war`, already the restrictor *sometimes*. `rodol` *second* → `wodol`, which parses as `/w/` + root `odo` + **-l**. People say number citations aloud when counting, so this collision would come up in real speech.

**Harder clusters on the most frequent closed words.** Rough counts of code-formatted forms in the grammar docs: `zw` ~378, `hw` ~278, `dw` ~84, `gw` ~23. The swap would move the two most frequent onto `zr` (rare in the world's languages, hard for English speakers) and `hr`. Numbers would gain `zw` and `hw` but take on `vw` for number verbs.

**The cue would still not be clean.** Say words (`hwuvam`) would move with the family, though they aren't pronouns. The special pronouns keep a `w` inside the word (`uwen` *I*, `awan`, `ewel`).

**What it would have gained.**

- One cue for pointing back: `r` in the second slot and in the ending.
- Pronoun-family citations would start with `r`, which can't be misread as a `/w/` word.
- Number clusters `zr` / `hr` would become the easier `zw` / `hw`.

None of these outweighs the number collisions.
