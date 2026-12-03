---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- #role-letters: a table headed Letter gives each role letter in a code span and its job, wording before a colon, for flashcard letter lines (src/flashcards-letters.ts)
- tables: each table is a paradigm block whose rows hold code-span forms, italic English and section links, for the English helper (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/consonants.md
-->

<PrintButton />

# Consonants cheat sheet {#consonants-cheat-sheet}

How consonants are reused. Sounds, names, and digit syllables are on [Sounds and spelling](/cheat-sheets/sounds-spelling). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Role letters {#role-letters}

From the [role letters](/clause#role-letters) table. `/y/` and `/x/` start a turn or keep one going.

| Letter | Job | Stage |
|--------|-----|-------|
| [`/z/`](/clause#role-letters) | subject: who acts | B |
| `/d/` | direct object: who is acted on | B |
| `/b/` | extra noun: recipient, or the piece after a relation word | B |
| `/v/` | verb: the action | B |
| `/ɡ/` | adjective: a property of the noun | B |
| `/w/` | extra detail on the next `/ɡ/`, `/h/`, or `/th/` word | B |
| `/h/` | adverb: how, when, where | B |
| `/th/` | stance: how sure, how known, why, as if | B |
| [`/y/`](/speech-moves#turn-y) | turn: call, reaction, or speech act | B |
| [`/x/`](/speech-moves#continue-x) | continue: glue this sentence to the last one | B |

On [role pointers](/pronouns#role-pointers) and [role compounds](/roles#role-compounds), the same letters name a part in an earlier event: `z` the doer, `d` the one it happens to, and `b` the extra party.

## Endings {#endings}

A content word's last letter is `-l`, `-m`, `-n`, or `-r`. An optional [`-x`](/plurality#associative) after it marks associates or a group.

The letter order `l`, `m`, `r`, `n` gives five sibling **scales**: content, exactness, completeness, reference, and settled-to-passing. Each **series** reuses one scale's mapping of those letters, and its **fit cue** says why. An em dash marks an unused cell. A mixed host, a word whose ending letters read on different scales, writes one ending letter and reads it on that letter's scale: a [number](/number-markers#number-endings) reads `-l` / `-m` as exactness, `-n` as content, and `-r` as reference.

Shown on one root, `azozo`. From [word endings](/word-endings#concrete-l) and [resume](/pronouns#resume-r). Content is `-l` / `-m` / `-n`; `-r` is reference.

| Ending | Means | Example | English | Stage |
|--------|-------|---------|---------|-------|
| `-l` | [first mention, everyday kind](/word-endings#concrete-l) | `azozol` | *swan* | B |
| `-m` | [first mention, published abstract](/word-endings#abstract-m) | `azozom` | *grace* | B |
| `-n` | [a name](/word-endings#named-n-beginner) | `azozon` | *Azozon* | B |
| `-r` | [the same one again](/pronouns#resume-r) | `zazozor` | *Azozon* (again) | B |
| `-x` after any of these | [associates, or a group](/plurality#associative) | `zazozonx` | *Azozon and associates* | B |

<PageBreak />

### Scales and series {#scales}

From [word endings](/word-endings), [number endings](/number-markers#number-endings), [spans](/spans#when-required), [joins](/joins#join-type-vowel-series), [hooks](/hooks), [role pointers](/pronouns#role-pointers), [tags](/tag-pronouns#naming-with-a-tag), and [settled-to-passing](/knowing#settled-to-passing).

| Scale | Fit cue | `-l` | `-m` | `-r` | `-n` |
|-------|----------|--------|--------|--------|--------|
| [Content](/word-endings) | which lexicon reading | concrete | published abstract | — | a name |
| [Exactness](/number-markers#number-endings) | how tightly you mean the stated form | exact | approximate | — | — |
| [Completeness](/joins#join-type-vowel-series) | how fully the slot is specified | locked: only these | open: maybe more | a member you have not named | the package as a name |
| [Reference](/pronouns#resume-r) | which referent relative to what is already in play | a new one | their part | the same one | — |
| [Settled-to-passing](/knowing#settled-to-passing) | how lasting the hold is | lasting | default | passing | — |

Reference `-l` and `-m` are only on [role pointers](/pronouns#a-new-one) and [tags](/tag-pronouns#naming-with-a-tag). Tag [`-n`](/tag-pronouns#naming-with-a-tag) is reference `-r` plus a claim that the referent is a name.

### How the series hang {#ending-tree}

```text
l m r n
├── content — which lexicon reading
│     ├── citation / content word (concrete / abstract / name)
│     ├── resume-sense -rl / -rm (pin which sense of a stem)
│     ├── role compound -l / -m / -n (anyone in that part, by sense)
│     ├── sentence linker default -m (the linker root's abstract)
│     ├── special pronoun -n · vocative name · greeting / conversation-length bid
│     └── root-tail kinds (memory: l concrete, m abstract, n name)
├── exactness — how tightly you mean the stated form
│     ├── number -l / -m (exact / about)
│     ├── span none / ~ (verbatim / roughly)
│     ├── stand-in -rl / -rm (the whole next sentence / the gist)
│     ├── IDENTITY (is / basically)
│     ├── exactly-like vs like
│     ├── each-other (strictly pairwise / everyday both-ways)
│     └── place hook contact vs setting (in / amid, at / near, for / used by)
├── completeness — how fully the slot is specified
│     ├── join closed / open / unnamed / named list
│     ├── restrictor / more occasions / universals (are join)
│     ├── stance join (is join, on /th/)
│     ├── same-role / discourse hook closed / open / titled phrase
│     ├── ranges (-m soft ends; -n names the range; -r a member)
│     ├── fill-ask (is join -r in a question)
│     ├── digitless number -r (grar some number / which number?)
│     ├── fault (broke a rule / plain cause / a share among others)
│     ├── say-word (a rule / a person said so / nobody said)
│     ├── clause-join -n (sequence)
│     └── list verb / join-relation -n (the list-move as a verb or relation)
```

<PageBreak />

```text
l m r n
├── reference — which referent relative to what is already in play
│     ├── role pointer          -l a new person · -m the part · -r the same person
│     ├── tag                   -l assign / someone A · -m what A did · -r recall · -n a pseudonym
│     └── -r only
│           ├── whole-stem resume
│           ├── hook resume (there / as I said)
│           ├── role compound (the person teaching, this instance)
│           ├── number with digits (grager those three)
│           ├── span =
│           └── topic return (xazozor)
└── settled-to-passing — how lasting the hold is; no -n
      ├── sake time horizon · unmet changeability · motive (are the scale)
      ├── prescription warrant (invited / unasked / tryout)
      ├── feeling duration (settled / open / fleeting)
      ├── MAY follow-up · NOTIONAL follow-up · MIRATIVE
      ├── PLAN · WANT · DECISION · TRY
      ├── already / still / not yet / no longer
      ├── speech act / polar
      ├── sentence-linker firm -l
      └── evidence strength (show / describe / gesture)
```

`-ln` ([one of a name](/proper-names#name-instance--ln)) writes content `-n` and reads as reference `-l`.

| Relation | Pair | Stage |
|----------|------|-------|
| **is** the same job | tag `-m` is pointer [share](/pronouns#share) (`zwuzem` by role, [`zwam`](/tag-pronouns#naming-with-a-tag) by who) | B / I |
| **is** | hook closed / open is [join](/joins#join-type-vowel-series) closed / open | B |
| **is** | [fill-ask](/questions#fill-ask-r) is join `-r` under a question; digitless [`grar`](/number-markers#number-endings) is join `-r` | B / I |
| **is** | [polar](/polar-inventory#polar-endings) is the [act ending](/firm-soft#firm-or-soft-act) | B / I |
| **is** | [decision](/want-and-decide#decision-changeability) is unmet [changeability](/sakes#sake-changeability) | I |
| **same spelling, not the same scale** | extra-noun [`-m`](/extra-noun-hooks#extra-noun-intermediate) (*amid*) is exactness; same-role [`-m`](/hooks) (*and maybe more*) is completeness | B |
| **same spelling, not the same scale** | stand-in [`-rm`](/stand-in-vowels#stand-in) is exactness (gist); resume-sense [`-rm`](/resume-sense#resume-sense) is content (the abstract) | I |

## Other jobs {#other-jobs}

The same letter can do a different **letter job**: where it sits in the word picks the job.

| Letter | Where | Job | Stage |
|--------|-------|-----|-------|
| [`l`](/left-bound-adjectives#left-bound-adjectives) after `/ɡ/` | `gl-` | adjective before the noun | B |
| [`l`](/clause#extra-nouns) after `/b/` | `bl-` | completes the host right before it | B |
| [`w`](/pronouns#role-pointers) | after the role letter | closed word: pointer, tag, role compound, say word | B–I |
| [`th`](/label-seams#reach-vowels) mid-word | after the root | stance seam: [reach](/label-seams#reach-vowels), [sakes](/sakes#word-shape), [viewpoint](/viewpoint#a-side-of-a-facing-person) | I |
| [`x`](/compounds) mid-word | between roots | two roots, one word | B |
| [`/x/`](/speech-moves#continue-x) first | | continue / sentence glue | B |
| [`-x`](/plurality#associative) last | after the ending | associates or a group | B |
| [`r`](/phonotactics#number-word-exception) after a role letter | `gragel` | starts a number word | I |

`th` is one letter. Digit letters also start [digit syllables](/letter-names#letter-names).

<PageBreak />

## Root-tail kinds {#root-kinds}

A root's last consonant suggests the kind of thing. From [root tails](/root-tails#root-tails). The tail is a memory aid only: the grammar doesn't read it. Each kind **echoes** a letter job: it points at a job that letter already has.

| Letter | Kind | Example | Echo | Stage |
|--------|------|---------|-----------------|-------|
| `z` | creatures | `ogoze` *cat* | [`/z/`](/clause#role-letters) who acts | B |
| `y` | people | `eboyo` *baby* | [`/y/` + name](/speech-moves#vocative) calls someone | B |
| `m` | mind and feeling | `evemu` *fear* | [`-m`](/word-endings#abstract-m) abstract | B |
| `b` | body and what goes on it | `aheba` *hand* | [`/b/`](/clause#role-letters) the extra piece | B |
| `v` | doing, playing, moving | `eruvo` *run* | [`/v/`](/clause#role-letters) the action | B |
| `h` | places and fixtures | `ohaha` *house* | [`/h/`](/clause#role-letters) where | B |
| `l` | nature and raw stuff | `edalo` *tree* | [`-l`](/word-endings#concrete-l) concrete | B |
| `d` | food, drink, kitchen | `alede` *apple* | [`/d/`](/clause#role-letters) what is done to | B |
| `w` | tools | `anewu` *knife* | [`/w/`](/clause#role-letters) *with* | B |
| `g` | signs and marks | `ewugu` *warning* | [`/ɡ/`](/clause#role-letters) a mark on something | B |
| `r` | counting, time, money | `ugoro` *clock* | `r` after a role letter starts a [number](/numbers#counts) | B |
| `n` | titles, paper, named sports | `unona` *newspaper*, `ezuna` *soccer* | [`-n`](/word-endings#named-n-beginner) the name ending | B |

## `-n` that is not a name {#n-not-a-name}

On a content word, `-n` marks a name ([word endings](/proper-names#proper-name--n)). These closed families also end in `-n` without naming anything:

| Words | What `-n` does there | Example | Stage |
|-------|------------------------|---------|-------|
| [special pronouns](/pronouns#special-pronouns), the [generic pronoun](/pronouns#generic-pronoun), and the [topic pronoun](/topic#topic-pronoun) | the usual ending on these person words | `zuwen` *I*, `zeyen` *one*, `zalen` *the topic* | B |
| [stand-ins](/stand-in-roles#speech-act-verbs) | `-rn` (single vowel) or `-n` (stacked vowel) names a kind of sentence content (statement, question, command, prohibition); on `/v/`, the matching response verb | `darn` *a statement*, `varn` *state* | A |
| [join words](/joins) with a `/v/`, `/x/`, `/ɡ/`, or `/h/` first letter | join content: a [list verb](/list-verbs#list-verbs), clause [sequence](/clause-sequence#clause-sequence), or a [join-relation](/join-relations#join-relations) | `van` *include*, `xan` *and then*, `gan` *including* | B / I |

These still count as names:

| Words | Why it is still a name | Stage |
|-------|------------------------|-------|
| a phrase join under `/z/`, `/d/`, or `/b/` | `-n` titles the bundle ([titled phrases](/proper-names#titled-phrases)) | I |
| a hook | `-n` titles a proper-name phrase ([titled phrases](/proper-names#titled-phrases)) | I |
| a number word | `-n` is a named designation, such as an official label or *the Second* ([number endings](/number-markers#number-endings)) | I |
