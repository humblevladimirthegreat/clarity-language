# Form-to-meaning consistency in Ageben

Cross-cutting audit: does each formal device mean the same thing wherever it appears? Sources: `cheat-sheets/vowels.md`, `cheat-sheets/consonants.md`, `cheat-sheets/word-shape-clause.md`, `cheat-sheets/to-english.md` (by-shape table, `/w/` and `/h/` rows), agent summaries of word-endings, firm-soft, knowing, sakes, speech-moves, joins, hooks, pronouns, tag-pronouns, plurality, label-seams, stand-in-vowels, and `docs/meta/design-decisions.md` (By design, Rejected alternatives up to *Sake inventory*).

**Headline.** The repo already thinks in traits. The two cheat sheets organise every vowel and ending use into named **scales** (vowels: size, order; endings: content, exactness, completeness, reference, settled-to-passing) and derived **series**, each with a *fit cue*. So the question is not whether Ageben has traits, but how many scales a learner must hold and where a series fits its scale poorly. The answer: two vowel scales and five ending scales, with about six cells that do not fit their scale. Three abstractions would cover nearly every ending use: **L pinned**, **M open**, **R displaced**. The `u` vowel is already one fully uniform trait (undo or none), and its pitch contour backs it up.

Legend: **U** uniform, **P** patterned (abstraction named), **O** overloaded.

## 1. Device map

### 1a. Role and position letters

| Device | Meanings (subsystem, anchor) | Verdict |
|---|---|---|
| `/z/` `/d/` `/b/` first | subject / object / extra noun (clause#role-letters). As the **part consonant** in pointers and role compounds (`zwuzer`, `zwuzeduyol`): doer / undergoer / the one told (pronouns#role-pointers, roles) | **U.** The part letter is the same role in an earlier event |
| `bl-` | completes the host right before it (clause#extra-nouns). A landmark after a free hook is plain `/b/`, never `bl-` (hooks#extra-noun) | **P**: `b` = an extra party; `l` = bound to the host |
| `/v/` | verb. The join `-n` gives a list verb (`van` *include*); stand-in `/v/` + `-rn` gives the response verb (`varn` *state*) | **U** |
| `/ɡ/` | adjective. `gl-` = left-bound adjective. A sake word on `/ɡ/` also says the noun is yours (sakes#personal-possession). `govam` / `gezem` = the speaker's aim or expectation for a noun (D-64, D-76) | **P**: about the noun, including the speaker's attitude to it |
| `/h/` | adverb; clause hinges (`habam`, `halam`); of-relations; restrictors (`hal`, `her`, `hual`); say words (`hwuvom`); ATTEMPT; hostless ability; already / still / no longer (D-46, D-76) | **P**. D-46 states the abstraction: `/h/` = what others could check |
| `/th/` first | stance: MAY, the channels, WANT / PLAN / DECISION, purpose `thovam`, *because* `thahum`, MIRATIVE, the event's sake (knowing, sakes, D-46) | **U**: what is in a mind (D-46, D-76) |
| `th` mid-word (seam) | label reach (`gonumuthul`), sake stance (`guwatham`), viewpoint lateral (`gewuhothazozon`), holder seam (`theyomazozon`) (label-seams, sakes, knowing) | **P**: a viewpoint on the stem. **Sake roots read the same slot on a different series** (§1b) |
| `-rth` | points back at content already said (`darth`) (stand-in-vowels#pointing-back) | **Outlier** for `th`. As an ending it belongs with `-r`, not with `th` |
| `/w/` first | grades the next `/ɡ/`, `/h/` or `/th/` word: degree (`welazem`), restrictor (`wal`), mood on one adjective (`wabel`), phasal (`wavel`), unpicked (`wohevem`) | **U** as a role |
| `w` second (after a role letter) | opens the closed-word family: pointers, tags, role compounds, say words (consonants#other-jobs; *Pointer and number letters*) | **O** next to `/w/` first; the position tells them apart |
| `w` in a number body | exponent sign (`wa` / `wu`) (D-52, D-62) | **O**; the position tells it apart |
| `/y/` first | a turn opener. With a root: `-n` = a call, `-l` / `-m` = a reaction (speech-moves#interjections). Vowels only: an act word or a polar word | **P**. The ending follows the content scale (name = call, sense = reaction) |
| `/x/` first | continues the turn; linkers (`xahom`); clause joins (`xal`, `xan`); topic return (`xazozor`) | **U** (glues to the prior talk) |
| `x` mid-word | ordinary compound; hyphenated name; ability (`…xa`); conversation-length bid (`SELFxan`); hook prefix (`guoxuvuvul`); hooked join (`zexual`); numeric prefix (`zragexezuyol`) (word-shape-clause#x) | **P**: a seam that fuses two pieces into one word, head on the right (*Hooked joins*: the head comes last in *every other* `x` word). Ability and bid break the head-right rule: there a vowel modifies the left piece |
| `-x` last | associates or a group (`-nx`, `-lx`, `-rx`, `zarx`) | **U** |
| `lx` / `mx` / `rx` seams | `mx` = the `-m` reading moved into the seam (an approximate number, the `-m` zone of a hook); `rx` = the hook's own point-back `-r`; plain `x` = `-l` (D-57, *Hooked joins*, *Numeric prefixes*) | **U**: the free word's ending moves into the seam unchanged. **This is a model trait** |
| `r` second | starts a number word (`gragel`) | Positional; no other `r` job collides |
| root tail consonant | kind of thing (`z` creatures, `m` mind, …); memory aid only, each tail **echoing** a role letter's job (consonants#root-kinds) | Not grammar. Echo for `w` is stale (follow-ups) |

### 1b. Vowels

| Series (scale) | `a` / `o` / `e` / `u` | Fit to the scale | Verdict |
|---|---|---|---|
| Size (root middle vowel) | big / medium / small / none | the scale itself; memory aid only | U |
| Order: digits, tags, finger code, pitch | 1st / 2nd / 3rd / 4th | clean | U |
| Join (size) | *and* / rank / pick one / *not* | "how much list is left" | P |
| Act, stand-in, say-word answer (join) | statement / command / question / prohibition; *that* / *to* / *whether* / *lest*; allow / require / their call / forbid | the act's effect on the discourse list; the stand-in and answer rows copy the act row | P (strong) |
| Same-role hook, glue, hook resume (join) | *including* / *rather* / *instead* / *except*; `al` *Additionally* …; `ar` *Going back to that* … | how much of A stays in the slot | P (strong) |
| Number marker (join) | count / ordinal / digit string / negative | `+` grows, `#` ranks, `_` one string, `-` takes away | P |
| Restrictors (join) | `hal` / — / `her` / `hur`, `hual` | the restrictors are joins on `/h/` | U with joins |
| Root last vowel (join) | holds / path / one whole / takes away | memory aid only | P |
| Ability (size) | can / can't right now / can't yet / never | monotone | P |
| Label reach (size) | type / practiced role / this pair / this episode | monotone, clean | P (strong) |
| Conversation length (size) | open / few minutes / one slot / passing | monotone, clean | P (strong) |
| Sake stance (size) | met / motive / prescription / unmet | the ends fit (in, none); the middle two are not clearly ordered by "how much of the sake is in" | P (weak middle) |
| **Pointer vowels** (size) | other one / this sentence / latest / unsaid | cheat sheet says "how far the pointing reaches", yet `o` (this sentence, distance 0) is nearer than `e` (the latest earlier sentence). The pages teach it by English cue instead (`a` a different one, `o` own, `e` latest, `u` unsaid; pronouns) | **O** (not monotone) |
| **Extra-noun hook** (hook, same spelling) | *in* / *for* / *at* / *from* | "landmark as the hook job". `a` include → in and `u` except → from carry over; `o` rather → for and `e` instead → at do not | **O** (half bridged) |
| **Extra-noun stacks** | `ao` *using*, `ua` *out of*, `uo` *against*, `ae` *on*, `oe` *toward*, `ue` *through* | the cheat sheet says "each keeps its own English meaning here" (vowels#extra-noun-stacks) | **O as documented**, but see §2 |
| Feeling urges (extra noun) | staying / giving / aimed / away, plus the six stacks | each urge is the extra-noun picture applied to an urge | P off extra noun |
| Join stacks | `ao` A then B, `ua` everything but, `uo` rank reversed, `ae` and/or, `oe` tie, `ue` anything but | `u` first inverts; any other pair combines (vowels#join-stacks) | P |
| Polar stacks | `ao` yes, `uo` no, `ae` sure, `ue` not that, `ua` doesn't apply, `oe` won't answer | the first vowel names the family: undo / accept / pass (*Stacked vowels*) | P |
| **Range hooks** | `oel` through, `uel` through with B left out, `ual` outside, `uol` strictly between, `aol` in turn | *Hooks and relations*: "`uol` *against* suggests neither, so it takes the reading left over" | **O** (a third reading per stack) |
| Stacked reach | `u` pairs = a join's *everything but*; `ae` / `ao` / `oe` = extra-noun hooks (*Stacked reach readings*) | splits by first vowel | P (two parents) |

The `u` vowel is the most uniform device in the language. In every series it means undo or none: *not*, *except*, *from*, prohibition, forbid, unmet, never, unsaid, negative, this episode (the smallest reach), and the inverting `u` stacks. *Stacked vowels* adds a pitch cue: every `u` stack falls and every other stack rises, so polarity is audible. A learner gets this trait for free.

### 1c. Endings

The cheat sheet's scales (consonants#scales), with one candidate abstraction per letter:

| Ending | Content | Exactness | Completeness | Reference | Settled-to-passing | Other | Candidate abstraction |
|---|---|---|---|---|---|---|---|
| `-l` | concrete, first mention | exact | locked: only these | a new one | lasting / firm (`yal`, `thomal`, `…thal`) | hook *in*-contact; plain `x` seam | **pinned**: definite, closed, holds |
| `-m` | published abstract | approximate | open: maybe more | **their part (share)** | the middle, the default; soft act (`yam`) | gist (`-rm`); *amid* / *near*; `mx` seam; the when-unsure pick | **open**: loose, maybe more, middle |
| `-r` | — | — | **an unnamed member** (`zar`); a fill-ask blank | **the same one** (resume, pointer, tag recall, hook resume) | **passing / for now** (`yar`, `thomar`, `waver`) | stand-in `-rl` / `-rm` (the next sentence); `-rth` (the last content); digitless `grar` | **displaced**: the content is not in this word |
| `-n` | a name | — | the package as a name (titled phrase) | — (tag `-n` = `-r` + a name claim) | none | special pronouns; the join's move as a word (`van`, `xan`, `gan`); stand-in kinds (`darn`) | **designated**: a fixed individual, or a structure taken as one unit |

Verdicts:

- **`-l`: P.** Every cell reads as "pinned down". The concrete sense is the pinned sense (*look*: you can point at it).
- **`-m`: P, with two misfits.** The **share** (`zwuzem` *what they did*) is a part of a participant, not a loose version of one. The **published abstract** (`azozom` *grace*) is a different sense, not a looser one. The pages' cues already split: `m ≈ meaning` on content words, `m ≈ maybe more` on joins and hooks.
- **`-r`: O as five scales, P under "displaced".** For each use, the referent or content is somewhere other than this word: earlier (resume, `-rth`, hook resume), unsaid (`zar`, `zwuzur`), for the listener to supply (a fill-ask blank), in the next sentence (the `-rl` stand-in), or held only for now (passing). "Passing" fits worst; it is displacement in time.
- **`-n`: P under "designated", with outliers.** `xan` *and then* (clause sequence) is not a designation in any learner-visible sense. Special pronouns are names relative to the conversation (they change each turn). The cheat sheet carries a whole table, *`-n` that is not a name*, which is itself the cost signal.
- **Mixed hosts.** On a number, `-l` / `-m` read as exactness, `-n` as content and `-r` as reference; `-ln` writes content `-n` and reads as reference `-l` (consonants#scales). Under the four abstractions these need no per-host rule: an exact number is pinned, a digitless number is displaced, and so on.

The cheat sheet already lists two **same spelling, not the same scale** pairs. Both dissolve under the abstractions: extra-noun `-m` *amid* (exactness) and same-role `-m` *maybe more* (completeness) are both **open**. Stand-in `-rm` *gist* is **displaced + open**. Resume-sense `-rm` (the abstract sense of a stem) is the one left: there `m` is content-scale *meaning*.

## 2. Overloaded devices: respelling and reassignment

| Device | Option | Cost | Explaining decision | Recommendation (confidence) |
|---|---|---|---|---|
| **Pointer vowels** | (a) Swap `o` and `e`, so `a` = skip past the latest, `o` = the latest, `e` = this sentence (`e` = *one whole thing*, the join's pick-one), `u` = unsaid. That still isn't monotone in distance. (b) Keep the spelling and re-parent the series on **join** (`a` adds another, `e` picks the one, `u` unsaid = not said, `o` = own) | (a) moves the commonest pointer (`zwuzer`) and every example, and `-m` / `-l` gaps differ by vowel (`o` has no `-m` or `-x` reading; `-l` has no `u`). (b) is relabelling only | none found in design-decisions | (b) relabel: the size-scale claim in vowels#scales misleads (medium). Respell only if a monotone order is wanted (low) |
| **Extra-noun hook vowels** | Teach a bridge per vowel: `a` included → *in*; `u` taken out → *from*; `e` one point → *at* (the join's `e` = one); `o` ranked first / meant for → *for*. The alternative is a distinct spelling for extra nouns (no current candidate: a hook is vowels only, and `/b/` already marks the reading) | A new spelling would double the Beginner hook inventory and break the feeling urges and hooked joins built on it | *Hooked joins*: set readings are kept out of the bound reading on purpose | Keep; replace the fit cue with per-vowel bridges that run through the **join** series, not the hook series (medium) |
| **Extra-noun stacks** | Re-teach them as compositional. A `u` first undoes the second vowel: `ua` not in → *out of*, `uo` not for → *against*, `ue` not stopping at → *through*. Other pairs combine: `oe` for + at → *toward*, `ae` in + at → *on* (contact at a surface), `ao` in + for → *using* | none (docs only) | none | Strong case: the "own English meaning" line under-sells a pattern that the join stacks already teach (`u` first inverts). Medium-high |
| **Range hooks** | Re-derive from the **join** stacks, not the extra-noun stacks: `ual` = everything but the stretch → *outside* ✓; `aol` = A then B → *in turn* ✓; `uel` = through, with the `u` taking B out ✓; `oel` tie → *through* (weak); `uol` rank reversed → *strictly between* ✗ | `uol` stays arbitrary. Respelling *strictly between* as, say, `uoel` would add a three-vowel stack, against the six-stack rule (*Stacked vowels*) | *Hooks and relations* (one range series on every ordered line; `uol` took the leftover reading) | Re-teach via joins (medium); accept `uol` as one memorised cell |
| **`-r`** | No respelling. Teach it as one trait, "displaced: look elsewhere", with the place named by context (earlier / unsaid / blank / next sentence / later) | The settled-to-passing cell is the weak fit; moving passing to another letter is impossible (four endings, all in use) | *Closed-root endings* explains which `-r` wins on a closed root | Name the trait (medium) |
| **`-n` in closed families** | Teach "designated". `xan` / `van` / `gan`: the join's move, named as a word of that role | Respelling the join-relation and list-verb `-n` would need a fifth ending letter; none is free | *Closed-root endings*, *Multipart names* | Keep; fold the *`-n` that is not a name* table into the abstraction (low-medium) |
| **`w` second vs `/w/` first vs exponent `w`** | Swapping with `r` was rejected (*Pointer and number letters*) | Swapping collides `war` (*sometimes*) with digitless `rar` and doubles `ww` | *Pointer and number letters*; D-52 | Keep; position-only overload, unrelated meanings (high) |
| **Sake vs reach on the `th` seam** | Same slot, two series picked by the root class (the nine sake roots) | Respelling the sake seam (e.g. to another consonant) would lose "`th` = viewpoint" | D-36 | Keep; both are size-scale series and the root set is closed (medium) |

## 3. One meaning, several devices

| Meaning | Devices now | Could one device carry it all? |
|---|---|---|
| **Point back** | `-r` resume; pointer `…-r`; tag recall `zwar`; hook resume `ar` / `or` / `er` / `ur`; `rx` seam; `-rth` content; topic return `xazozor`; `thoher` (stem resume on a closed root); **topic pronoun `zalen` (`-n`)** | It already nearly does: `r` is in every form but `zalen`. The topic pronoun is the outlier; it designates the topic rather than resuming a word, which "designated" explains |
| **Open / unsure** | `-m` (joins, hooks, soft acts, approximate numbers, gist, the when-unsure pick); `mx` seam; span `~`; MAY `thomam`; unpicked `wohevem` | `-m` is already the carrier; `~` exists only for spans (written only) |
| **Undo / negate** | `u` vowel in every series; `u` stacks; falling pitch; `uom` *contrary to*; `gul` to deny a label | Uniform already |
| **Temporary / this time** | `-r` passing (acts, MAY, sakes, phasal); reach `u` (`thu` this episode); ability `o` (can't right now); bid `u` (passing) | Two devices: the `-r` ending (passing) and the smallest size vowel `u`. They answer different questions (how long a stance holds vs how far a label reaches), so merging them would lose a distinction. Keep, but teach both as "small" |
| **Landmark relation** | free hook + `/b/` (`al bohahal`); `/h/` relation + `bl-` (`hedam blX`); hooked join (`zexual blohahal`); hook prefix (`gamxohalal`) | D-66 / D-67 already refuse a fourth spelling. The four sit in different syntactic slots |
| **Group / more than one** | `-x`; and-list join; `zarx`; `ayan` vs `uwenx` (clusivity) | `-x` is uniform; the joins add list structure, not plurality |
| **Mind vs observable** | `/th/` vs `/h/` (D-46, D-64, D-76) | Already a trait: one letter, one side |
| **Whose** | sake on `/ɡ/` (yours); `gegunum` + `bl-`; `om` + owner; holder seam | Different jobs (stake vs ownership vs relation); no merge |

## 4. What a "trait as formal marking" would look like

A formal trait is a letter in a fixed slot whose meaning predicts every use, so a learner can read the trait off the spelling. The closest devices to that ideal, best first:

1. **`u` = undo / none**, in every vowel series, with the falling pitch. Already a full trait.
2. **Seam grade copying** (`x` / `mx` / `rx` = the free word's `-l` / `-m` / `-r`). A trait carried into a new slot unchanged. This is the template to copy.
3. **Settled-to-passing `-l` / `-m` / `-r`**: one ordered scale reused across MAY, sakes (horizon and changeability), feeling duration, prescription warrant, phasal words, acts, polar words, linkers and evidence strength. `-m` is always the middle and the default (knowing#when-unsure). It works as a **strength trait**: the same three grades mean firm / default / passing on every stance word.
4. **`/th/` vs `/h/` = mind vs checkable** (D-46). A letter trait.
5. **`-r` = point back**, once "displaced" absorbs the unnamed member and passing.

Proposed shape: **four ending traits and four vowel traits**, each stated once and inherited by every series.

| Trait | Spelling | Predicts | Known misfits to fix or document |
|---|---|---|---|
| PINNED | `-l`, plain `x` seam | concrete, exact, closed, new and definite, lasting, firm | none found |
| OPEN | `-m`, `mx` seam | maybe more, approximate, soft, middle, the default when unsure | share (`zwuzem`); published abstract (`azozom`, cue `m ≈ meaning`) |
| DISPLACED | `-r`, `rx` seam, `-rth` | earlier, unsaid, a blank, the next sentence, passing | passing is the weak member |
| DESIGNATED | `-n` | a name, a title, a pronoun, a structure as a unit | `xan` |
| ADD / ALL | `a` | grows, includes, biggest, first, a statement | pointer `a` (the other one) |
| RANK / OWN | `o` | ordering, medium, second, a command | pointer `o` (this sentence); extra-noun `o` *for* |
| ONE / PICK | `e` | choose one, small, third, a question | extra-noun `e` *at* (bridgeable) |
| UNDO / NONE | `u` | not, except, from, none, never, unsaid | none |

What this would simplify:

- The five ending scales become four traits, one per letter. The cheat sheet's "mixed host" rule and its two "same spelling, not the same scale" rows would no longer be needed.
- The tree diagrams (consonants#ending-tree, vowels#vowel-tree) would collapse into the eight-row table above plus a list of misfits.
- The misfits that remain are few: pointer `o` / `a`, extra-noun `o` / `e`, range `uol`, share `-m`, content `-m`, `xan`. Each one is a cell to memorise, and each gets a clear label in the docs.

The trait framing is weakest on **content `-m`**. A published abstract is a different sense, not an "open" one, and that is the most frequent `-m` a Beginner meets. Two options: (i) accept the content scale as a separate **lexical** trait (the ending picks the lexicon reading on open-class roots, and the grammatical traits apply on closed words, joins and stance words), or (ii) keep the cue `m ≈ meaning` and frame the abstract as the "loose, not pointable" sense. Option (i) is honest and cheap: the cheat sheet already separates *content* from the other four scales by host type. Recommendation: (i), medium confidence.

## Not covered

- Feelings, intention, viewpoint-lateral and holder pages: read only through cheat sheets and design decisions.
- `lexicon-overlays.csv`: not scanned. The ending reading of every overlay family (for example evidence strength `wabel` / `wabem` / `waber` = strong / fair / weak) was sampled through to-english only.
- Number-word internals (digit syllables, exponents) beyond D-52 / D-62.
- The pointer vowels' history: no design decision on their assignment was found. Check `rejected/` before acting on the §2 option (a).

## Follow-ups seen

- `docs/grammar/cheat-sheets/consonants.md:174`: the root-tail echo gives `/w/` as *with*, but the role table (line 30) and clause#adjective-detail-w define `/w/` as detail on the next word.
- `docs/grammar/cheat-sheets/vowels.md:32` and the tree at line 47: pointer vowels are listed under size ("how far the pointing reaches"), which their meanings do not follow in order.
- `docs/grammar/cheat-sheets/vowels.md:188`: "each keeps its own English meaning here" hides the `u`-first inversion that the extra-noun stacks do follow.
