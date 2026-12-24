---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ]
}
---
Written at the user's request of 2026-12-24. User decisions, 2026-12-24: the digit in a kin number says how close the relative is, not birth order; a kin number on a noun letter names the relative by itself, and saying whose takes a noun first (no `bl-` word after the number, no `om`); `-m` is someone in that place who isn't strictly that relative; `-n` is the name you call a relative by.

**Design authority:** [generations and kin](../../grammar/advanced/generations.md) (`generation-counting`, `kin-generations`), which this story rewrites as **Design** below says, and [number endings](../../grammar/intermediate/number-markers.md#number-endings) for the four endings. How a row holds a rule is [grammar-tables.md](../../meta/grammar-tables.md#changing)'s.

Effort is `xhigh` because one spelling keeps its reading on some role letters and takes a new one on others, and every one of these spellings parses already, so a wrong reading could pass every check.

## Problem

A kin number is a rank with a generation: `growubal` (`g#e-1`) is one generation up, a parent. Three things about it cost more than they give:

- **The digit is spent on birth order.** `g#2e1` is the second child, which an ordinary rank says as well (`zohoyol grodol growabal blazozon`). Relatives off the direct line, which people name far more often, have no form of their own and go in steps: *Azozon's aunt or uncle* is `growamol bleyel growubal blazozon`, and *cousin* takes three steps.
- **A kin number can't be the noun.** `zrowubal vowurol.` parses, but [parts of speech on numbers](../../grammar/intermediate/number-markers.md#parts-of-speech-on-numbers) says a number on `/z/` *names an amount and nothing else*, so nothing teaches it as *a parent walks*.
- **The recipe is longer than it needs to be.** [Kin words](../../grammar/say-people-places.md#kin-words) says *mother* as `zeyel guvugel growubal blazozon`, where `zawayol growubal blazozon` says it in one word less.

## Goals

- One word names any blood relative: a generation and how close.
- The four endings on a kin number do what they do on every number.
- Whose a relative is is said as for every other noun: noun, relation word, `bl-` word. D-22 (a noun never hosts a `bl-` word) stands with no exception.

## Design

### The digit is closeness

On `/ɡ/`, `/z/`, `/d/` and `/b/` (with or without `bl-`), the digit of a rank with a generation says how close the relative is among those of that generation, counted outward from the closest:

| Generation | 1, or no digit | 2 | 3 |
|---|---|---|---|
| two up | `growudol` grandparent | `growudoyadol` great-aunt or great-uncle | `growudoyagel` grandparent's first cousin |
| one up | `growubal` parent | `growubayadol` aunt or uncle | `growubayagel` parent's first cousin |
| the same | `growamol` sibling | `growamoyadol` first cousin | `growamoyagel` second cousin |
| one down | `growabal` child | `growabayadol` niece or nephew | `growabayagel` first cousin's child |
| two down | `growadol` grandchild | `growadoyadol` sibling's grandchild | `growadoyagel` first cousin's grandchild |

- **The rule behind the table.** Go up from the person to the ancestor they share with the relative, then down to the relative. The smaller of the two step counts, plus one, is the closeness. In the person's own generation it is that step count with nothing added, since nobody is their own relative and the count starts at siblings. Digits past 3 follow the same rule.
- **No digit is the closest**, as today, so `growubayabal` and `growubal` mean the same.
- **Whatever branches.** The same reading holds for anything with generations that branch, such as versions of a document: the closest at that level, then the next one out.
- **Counting stays off nouns.** On `/x/` (outline levels), `/h/` and `/v/`, and on `/y/` other than `-n`, the digit still counts members from the start or the end (`x#3e2` *3rd sub-sub-point*, `y#3e2`). The page states the split by role letter in one place.
- **Birth order is an ordinary rank right before the kin number**, counted among those relatives: `zohoyol grodol growabal blazozon` *Azozon's second child*, `zohoyol gruobal growabal blazozon` *Azozon's youngest child*, `zalazun grobal growamol blazozon` *Alazun, Azozon's eldest sibling*. *The third person two generations down* is said the same way (`zeyel grogel growadol`).
- **No reading on a noun letter** for a count from the end (`g#-1e0`: there is no farthest relative to count back from) or for the digit `0` (`g#0e0`: nothing is closer than the closest). Both are refused, with advice to use the ordinary rank for the first; both keep their readings on `/x/`. They are open, not closed.

### The kin number as the noun

On `/z/`, `/d/` or `/b/` a kin number names the relative: `zrowubal vowurol.` *A parent walks.* A plain number is unchanged (`zragel vezuvel.` *Three are sleeping*).

- **Whose is left unsaid** when the number is the noun. It does not default to the speaker's.
- **To say whose, put a noun or a name first**, and the kin number on `/ɡ/` with its `bl-` word: `zeyel growubal blazozon` *Azozon's parent*, `zawayol growubayadol blazozon` *Azozon's aunt*. `zrowubal blazozon` stays refused (`blNoHost`), and its message or advice names this form when the word before the `bl-` word is a kin number.
- A kin number takes no `-x`, as no number does: several are `zeyelx growubal blalazun`.

### The endings

- **`-l`** is that relative as the family counts it, adoption included.
- **`-m`** is someone in that place without strictly being that relative: a step-parent, a foster parent, a friend who is like a sibling (`zalazun growamom blazozon.` *Alazun is like a sibling to Azozon*). It is number `-m`, *about*, on a kin number.
- **`-n`** is the name a relative goes by: `zrowuban vowurol.` *Mom walks* or *Dad walks*, and on `/y/` the call, `yrowuban` *Mom!*. It doesn't tell the two apart. After a name it is a title, as `grodon` is in `zalazun grodon` *Alazun the Second*: `zalazun growubayadon vowurol.` *Aunt Alazun walks* or *Uncle Alazun walks*. On `/y/` only `-n` is a relative; the other endings stay a shouted place.
- **`-r`** resumes, as today (`zrowubal vowurol. zrowubar vehohel.`).

In-laws go through the spouse, with no form of their own: `zalazun growubal blovobuyel gohuyam blazozon.` *Alazun is the parent of Azozon's spouse.*

### Not chosen

`design-decisions.md` records these with their reasons:

- **Birth order in the digit**, replaced: an ordinary rank says it, and the digit reaches relatives that otherwise take two or three steps.
- **The path up and down** (`growudothewabal`, up two and down one): exact, but longer, and it gives siblings two forms.
- **`-m` for the side branch** (`growubam` *aunt or uncle*): it can't tell a first cousin from a second, and `-m` is worth more as *in that place without strictly being it*.
- **A `bl-` word after a kin noun** (`zrowubal blazozon`): kin numbers would be the only nouns to host one, against D-22. **`om`** after one: it says *in use*, and after a relation word it goes to the wrong noun (`zalazun gewem blrowubal om blazozon` puts `om` on Alazun).
- **Roots or compounds for mother, father, aunt and uncle.** With closeness every one is a word plus *woman* or *man*. The **Kin pairs** bullet of `procedures/lexicon.md`, which allows a gendered kin pair as a row, goes, since it contradicts *kin terms are kin generations* on the same page.

**Out of scope:** a generation before `x` + root (`numeric.reserved.rankExponent`) and two generations in one word (`growudothewabal`) stay as they are.

**Where to start.** `npm run grammar-rows -- --impact number.exponent` lists the examples and sections today's row reaches. That row holds amounts and ranks together, so the split by role letter needs rows of its own. 59 forms on the pages hold a digit and a generation on a noun letter (41 on `generations.md`); each is rewritten by its meaning, not by a pattern, since `g#2e1` becomes an ordinary rank where the English says *second child*. By hand, beside what it lists:

- **Pages:** `generations.md` (both sections, the table, the introduction and all of Practice), `kin-words` on `say-people-places.md`, `parts-of-speech-on-numbers` on `number-markers.md`, `zero-exponent` on `special-values.md`, item 4 of `review-advanced.md`, and the generations tables of `cheat-sheets/numbers.md`.
- **English helper:** the birth-order cases of `src/english-helper/cases.tsv` (*second child*, *fourth child*) and the code that puts the input's rank into a kin row; and rows for *cousin*, *niece*, *nephew* and *uncle*, which have none.
- **Meta:** `syntax-test-corpus.md` (STC-100 *first of the litter*, STC-150 *uncle*, STC-182 *cousins*, and the notes on them).

## Definition of Done

- On `/ɡ/`, `/z/`, `/d/` and `/b/` the digit of a rank with a generation reads as closeness, held by grammar rows of its own, and on `/x/`, `/h/`, `/v/` and `/y/` without `-n` it reads as a count, as today.
- A test shows each of the fifteen words of the closeness table with its generation and closeness, and that `growubayabal` and `growubal` read the same while `x#1e-1` and `x#e-1` do not.
- `zrowubal`, `drowubal` and `browubal` read as a relative rather than an amount, `zragel` still reads as an amount, and a test sets the two side by side.
- `zrowubal blazozon vowurol.` is still refused, and what the parser prints for it names `zeyel growubal blazozon`.
- `g#-1e0 blazozon` and `g#0e0 blazozon` are refused with advice, `x#-1e2` and `x#0e0` are still read, and `unassigned-reserved.md` lists the refused ones as open.
- `-m`, `-n` and `-r` on a kin number read as **The endings** says, with a test for each, `yrowuban` as a call and `yrowubal` as a shouted place among them.
- [Generations and kin](../../grammar/advanced/generations.md) teaches the closeness table with its rule, the kin noun, whose with a noun first, the endings and birth order by an ordinary rank, and states once which role letters count; its Practice drills closeness and the kin noun.
- [Kin words](../../grammar/say-people-places.md#kin-words) says each English word with *woman*, *man* or *person* and one kin number, adds *cousin*, *niece*, *nephew*, *uncle*, *step-parent*, an in-law, and *Mom* / *Dad* as a name, and keeps *eldest*, *youngest* and *2nd child* as ordinary ranks.
- [Parts of speech on numbers](../../grammar/intermediate/number-markers.md#parts-of-speech-on-numbers) no longer says that every number on `/z/` names only an amount, without teaching kin there.
- No page, cheat sheet, review or corpus line still says that a kin number leaves out aunts, cousins or nieces, or gives birth order by the digit.
- The English helper answers *aunt*, *uncle*, *cousin*, *niece*, *nephew* and *second child* with the new forms, with a case for each in `src/english-helper/cases.tsv`.
- `design-decisions.md` holds each point of **Not chosen** with its reason, D-22 is unchanged, and the **Kin pairs** bullet is gone from `procedures/lexicon.md`.
- `npm run engine-diff -- --diff` changes only texts that hold a rank with a generation on `/ɡ/`, `/z/`, `/d/` or `/b/`, or on `/y/` with `-n`.
- `npm run round-trip -- --check` and `npm run build` pass.
- `npm run verify -- --since origin/main` passes.
