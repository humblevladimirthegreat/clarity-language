# Simplify the clause core, word shape, roles, compounds and phonology pages

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` and the audit `grammar-simplification/clause-words.md`. Decided 2026-12-07 (user, recommendations applied): (1) each quality pointer states what it reads, positively, and the skip lists go, with no layer trait; (2) a hostless `gorem` after a noun reads *basically the same one already mentioned*; (3) the conversation bid and ability stay two constructions, with a one-line cross-link on the shared `x` + vowel shape. *Decided by agent:* 2026-12-11, `simplify-clause-words-reach-and-seams`: `roles.md` comes before `label-seams.md` and `compounds.md` on the reading path, so it keeps teaching `u` / `o`, adds only that a role word's reach is required and sits at the front, and points back to both owners from its *See also* (exempt from the forward-link lint), high, not flagged, 9ba127634.


**Related:** grammar [clause](../../grammar/beginner/clause.md) ([role letters](../../grammar/beginner/clause.md#role-letters), [extra detail](../../grammar/beginner/clause.md#adjective-detail-w), [adverbs](../../grammar/beginner/clause.md#adverbs-h), [extra nouns](../../grammar/beginner/clause.md#extra-nouns)), [no-subject](../../grammar/beginner/no-subject.md), [left-bound-adjectives](../../grammar/beginner/left-bound-adjectives.md), [very-and-slightly](../../grammar/beginner/very-and-slightly.md), [longer-chains](../../grammar/intermediate/longer-chains.md), [word-endings](../../grammar/beginner/word-endings.md), [proper-names](../../grammar/intermediate/proper-names.md#countries-traditions), [place-name-roots](../../grammar/intermediate/place-name-roots.md), [predication](../../grammar/beginner/predication.md) ([property](../../grammar/beginner/predication.md#classification-property), [identity](../../grammar/beginner/predication.md#identity)), [label-seams](../../grammar/beginner/label-seams.md#reach-vowels), [label-reach](../../grammar/intermediate/label-reach.md) ([how firmly](../../grammar/intermediate/label-reach.md#how-firmly-a-kind-holds), [identity endings](../../grammar/intermediate/label-reach.md#identity-endings)), [roles](../../grammar/beginner/roles.md#one-time-or-a-practice), [viewpoint](../../grammar/intermediate/viewpoint.md#landmark-facing), [role-parts](../../grammar/intermediate/role-parts.md) ([reach](../../grammar/intermediate/role-parts.md#reach), [content of the event](../../grammar/intermediate/role-parts.md#content-of-the-event)), [compounds](../../grammar/beginner/compounds.md), [compound-families](../../grammar/intermediate/compound-families.md#decision-order), [conversation-length](../../grammar/intermediate/conversation-length.md#conversation-length), [root-tails](../../grammar/beginner/root-tails.md#root-tails), [tail-suffixes](../../grammar/advanced/tail-suffixes.md), [phonology](../../grammar/beginner/phonology.md), [phonotactics](../../grammar/intermediate/phonotactics.md), [letter-names](../../grammar/intermediate/letter-names.md), [singability](../../grammar/advanced/singability.md); meta [design-decisions.md](../../meta/design-decisions.md) (D-22, D-33, D-36, D-40, D-51, [role reach at the front](../../meta/design-decisions.md#role-reach-at-the-front), [stacked reach readings](../../meta/design-decisions.md#stacked-reach-readings)), [unassigned-reserved.md](../../meta/unassigned-reserved.md); code [clause/core.ts](../../../src/grammar/clause/core.ts), [predication/core.ts](../../../src/grammar/predication/core.ts), [roles/parts.ts](../../../src/grammar/roles/parts.ts), [enforce-word.ts](../../../src/parse/enforce-word.ts).

**Depends on:** `ending-grades.md`, `vowel-series.md`, `scope-traits.md`.

**Areas:** `language`

**Design authority:** restatements with no reading change: the **attachment trait** (binds left / binds right / free / head) and the **hosting rule** (*a word hosts `bl-` iff it is relational and not a noun*), stated once on `clause.md#role-letters`; D-22's wording brought in line with the parser (a verb with pair reach `the` hosts its party, which already parses); label reach taught once with two slots; one seam meaning each for mid-word `th` and `x`; dictionary words and tail suffixes taught as listed, read-only; "the ending goes on the last root" stated once; the cluster's ending and vowel tables rewritten as glosses of `ending-grades.md` and `vowel-series.md`; the country endings reframed as a lexicon class; one predicate-position rule for verbless clauses, with `hual` placed as freely as any `/h/` word (both orders already parse with one reading). Grammar changes, as the decisions below settle them: a hostless `gorem` (new form), the pointer skip lists restated as what each pointer reads, and the conversation bid cross-linked to ability.

## Problem

The cluster's pages teach one rule per letter where one property decides them all. Where a word may sit is taught separately for `/ɡ/`, `gl-`, `/w/`, `bl-`, `/h/` and `/th/`, and four "no reading" near-misses (plain `/ɡ/` first, `/ɡ/` after the verb, `/w/` before a noun or verb, `bl-` with no host) read as four arbitrary bans. Which word hosts `bl-` is stated in three places (D-22, label-seams, role-parts), and D-22 says a `/v/` word never hosts while `zazozon venumuthel blalazun.` parses. Label reach is taught twice, once after `th` and once after the role word's `w`. Mid-word `th` and `x` are taught as an ordered "first fit wins" list of families on compound-families. Every graded series (reach, bid, root size) and every ending table teaches its own four values from scratch, though epics `vowel-series.md` and `ending-grades.md` will state the principles once. The learner meets the same rule many times and cannot tell the general part from the true exception.

## Goals

1. One attachment table on `clause.md#role-letters`; every near-miss points to it, with its D-id reason kept.
2. One hosting rule, so the verb case is predicted and only the noun ban needs its reason (D-22 / D-51).
3. Label reach, the `th` seam, the `x` seam and the last-root ending each taught on one owning page; other pages point back and list only what differs.
4. Each page's ending and vowel tables become glosses of the A and B principles plus this cluster's named exceptions.
5. The three decisions below land: positive pointer lists, a hostless `gorem`, and the bid cross-link.

## Non-goals

- The items of the lone story `simplify-page-fixes`: `golowon zalon` → `glolowon zalon`, `waburom` on very-and-slightly (S10), the one word-edge table and the phonotactics `th` line (S12, half of S4), the country repeat on root-tails and place-name-roots (S14).
- Stating the ending principle (epic `ending-grades.md`, which owns its section of word-endings) or the vowel series (epic `vowel-series.md`, which owns `phonology.md#vowels`). This epic only glosses them (S3, S7).
- The scope-trait glossary and badges (epic `scope-traits.md`). Scope statements on these pages cite its glossary; this epic writes no badge.
- Moving role reach behind `th`: D-40 needs reach to be required on role words, and *Role reach at the front* needs ability after the stem.
- Merging the three compound spellings: a dictionary word means the familiar kind, an `x` word the literal pairing.
- Box and carry derivation (wave 3, `trait-tables.md`).

## Design

### Attachment and hosting {#attachment}

Story `simplify-clause-words-attachment`. No reading change.

- **S1.** `clause.md#role-letters` gains an *Attach* column. *Binds left*: `/ɡ/`, `bl-`, `gorel` / `gorem`. *Binds right*: `gl-`, `/w/`. *Free*: `/h/`, `/th/`, plain `/b/`. *Head*: `/z/`, `/d/`, `/v/`. One sentence: *a binder with no suitable neighbour on its side has no reading.* The near-misses on [adjectives](../../grammar/beginner/clause.md) (`/ɡ/` before every noun), `clause.md#adjective-detail-w` (`/w/` before a noun or verb), `predication.md#classification-property` (`/ɡ/` after the verb, D-33), left-bound-adjectives and `clause.md#extra-nouns` (`bl-` with no host) each keep their example and link to the table. The `l` in `gl-` and `bl-` is named once as *bound by position*. The table states today's sides; `simplify-joins.md#adjective-swap` (story `simplify-joins-adjective-swap`, after this one) later moves `/ɡ/` to *binds right* and `gl-` to *binds left*, so write the `/ɡ/` and `gl-` rows to be easy to flip.
- **S6.** One line under the table: *a word hosts `bl-` iff it is relational (a relation root, pair reach `the` / `thue`, direction + `th` + `e`, `gorel` / `gorem`) and is not a noun.* `label-seams.md#reach-relative` and role-parts' *on `z/d/b` the party is unstated* point back to it. D-22's row is reworded so that `/v/` hosts with pair reach, matching the parser and label-seams; the reason (D-51: keeps `bl-` from attaching to the wrong neighbour) stays for the noun ban.
- **S11.** `predication.md#classification-property` and `#classification` keep one rule: *in a verbless clause the last `/ɡ/` word is the predicate, and the earlier ones describe the noun*; `gul` is a `/ɡ/` word that binds left. `label-reach.md#how-firmly-a-kind-holds` drops its fixed `/w/`, kind, `gul`, `hual` order list for `hual`: `zazozon hual godozel.` and `zazozon godozel hual.` parse with the same reading, so `hual` is free like any `/h/` word (owner: `clause.md#adverbs-h`). Where `gul` and `hual` meet, their order follows earlier-covers-later (owner: `word-reach.md`'s order section from `scope-traits.md`); the plan checks `zazozon godozel hual gul.` against `gul hual` before writing it.

### Reach slot, seams and compounds {#seams}

Story `simplify-clause-words-reach-and-seams`. No reading change.

- **S2.** `label-seams.md#reach-vowels` owns the four reach vowels and six pairs, and says the slot is the `w` front on a role word and the `th` seam everywhere else. `role-parts.md#reach` and `roles.md#one-time-or-a-practice` point back and list only what differs: reach is required on role words (D-40) and sits at the front (*Role reach at the front*). The slot is called *the label-reach slot*, not a trait, so it does not compete with the scope glossary's *reach* (`scope-traits.md`).
- **S4 and bold idea 3.** `compound-families.md#decision-order` teaches two seam meanings in place of the ordered family list: `x` = *combine, head on the right*; `th` = *frame the root on its left* (how far a label holds, whose facing it is measured from, the speaker's stance). What follows the seam (a vowel, a pair, a root) picks the variant. The stated exceptions stay: after a sake root, root-like letters are the feeling tail (D-36); direction roots take only `e` reach and `th` + `e` needs a landmark (`viewpoint.md#landmark-facing`); a role compound is never a piece of another compound (*Hooked joins*).
- **S13.** `compounds.md` (dictionary words) and tail-suffixes say plainly that dictionary words and tail suffixes are looked up, never built, so `x` is the one rule for making a compound.
- **Last root** (audit §2): the ending goes on the last root, stated once in compounds; viewpoint's lateral anchor and roles' stem point back.

### Glosses of the ending and vowel principles {#glosses}

Story `simplify-clause-words-glosses`. No reading change.

- **S3.** Each graded series in the cluster becomes a gloss of `phonology.md#vowels` (epic `vowel-series.md`): label-seams' reach vowels, roles' `u` / `o`, conversation-length's bid, the root's middle vowel (size). Stacked `u`-first pairs stay marked as the *everything but* inversion (*Stacked reach readings*). The pointer vowels on role-parts get whatever label epic B gives them; this epic does not redesign them.
- **S7.** The ending tables on label-reach (`#identity-endings`: `gorel` pinned, `gorem` open), singability's voice and certainty, proper-names (`-n`, `-ln`), root-tails' tail consonants and the word-endings tables outside A's section become glosses of `ending-grades.md`'s principle, each with A's named exceptions (`/y/` + `-n` calls and `/y/` + `-l` / `-m` reacts).
- **S8.** `proper-names.md#countries-traditions` reframes the country endings as a lexicon class: a country root's published concrete sense is its symbol and its abstract sense is belonging to its people, under A's content scale; `-n` the whole and `-ln` a namesake stay the ordinary name endings. Every country form keeps its reading.
- Light touches on the cheat sheets owned by A and B (`cheat-sheets/consonants.md`, `cheat-sheets/vowels.md`) for this cluster's rows only.

### Grammar decisions {#grammar}

Story `simplify-clause-words-grammar`, after the three above. It carries out the decisions below: the S9 wording on `role-parts.md#content-of-the-event`, the hostless `gorem` (label-reach, predication, the identity rows, `unassigned-reserved.md`), and the S5 cross-link on conversation-length. The only new form is the hostless `gorem`.

## Decisions

Settled 2026-12-07 (user): the recommendation of each.

### 1. Pointer skip lists (S9)

**Problem.** `role-parts.md#content-of-the-event` says the `h` pointer *skips* a restrictor, a time hinge and a say word on `/h/`, and the `th` pointer *skips* channel, MAY, the notional and the holder. The audit proposes a layer trait (event / frame / act) to predict both. Epic `scope-traits.md` already names the layers act / remark / ground / claim, which do not cover these lists: a restrictor and a time hinge are not `ground`, and some skipped words sit in `claim`.

**Options.** (a) Add a second layer trait (event / frame / act) beside C's. (b) State what a quality pointer reads, positively: an `h` pointer reads the event's manner, state, reason or extent words on `/h/`; a `th` pointer reads sake words, feeling roots and causation hinges (the page already says this for `th`). The skip lists go, and their members are simply not on the list. (c) Keep the skip lists.

**Decided:** (b). The learner gets one short positive list per pointer and no second, partly overlapping set of layer names to tell apart from C's. (a) predicts the lists but costs two layer vocabularies; (c) keeps lists that read as arbitrary. The `g` pointer's fallback (`/d/` else `/z/`) and "no `a` on `g` / `w` pointers" stay exceptions under every option.

### 2. A hostless `gorem` (audit §1, *Checked and kept*)

**Problem.** A hostless `gorel` after a noun means *the same one already mentioned* (`danal gorel`), but `dodozel gorem.` is rejected (`unassigned-reserved.md`, open entry: *a loose match needs the other side to match; "the same as each other" would have to guess it*). Under epic A's principle (`-l` pinned, `-m` open) the learner will expect `gorem` to mirror `gorel`.

**Options.** (a) Give a hostless `gorem` after a noun the reading *basically the same one already mentioned*, the open twin of `gorel`'s anaphoric reading. (b) Keep it reserved and say why on label-reach, next to `gorel`.

**Decided:** (a). It removes an asymmetry the ending principle makes the learner expect, and the antecedent is the one already mentioned, as for `gorel`, so nothing is guessed; it adds a second way to say what `gorem bl-…` with a resumed noun says, which is no cost. The reserved entry's worry (a reading with no antecedent, *the same as each other*) is met by giving a hostless `gorem` with no earlier noun of that kind in play whatever a hostless `gorel` gets there; the story checks that case before writing the rule.

### 3. The conversation bid as ability (S5)

**Problem.** The audit proposes teaching the bid (name + `x` + vowel + `-n`) as ability's shape, "`x` + one vowel = capacity grade", so the bid's "not a word in a clause" case becomes "a name has no ability". The meanings differ: departure readings (`SELFxun.` leaving now), *the lesser bid sets the limit*, no `a` at departure.

**Options.** (a) Merge the teaching: one capacity-grade rule on two hosts. (b) Keep two constructions, each a gloss of epic B's size series, with a one-line cross-link noting the shared shape.

**Decided:** (b). B's series already gives the learner the shared mnemonic for the vowels. (a) would lead the learner to expect ability's readings on a name, and "a name has no ability" is a claim no page states. The audit itself rated (a) low.
