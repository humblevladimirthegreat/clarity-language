# Grammar audit: stance frames (knowing, residue, intention)

Scope: knowing, evidentiality, holder, dated-channel, universality, usually-vs-must, residue-and-former, contrary-to, mirative, notional, already-still-yet, intention, try, want-and-decide, can-and-cant (beginner). Tables: `src/grammar/knowing/`, `residue/`, `intention/` (80 rows: 50 allowed, 22 closed, 6 open; 63 reject cases; top rejections `zoneKind` 8, `intentionHost` 8, `retiredIntentionRoot` 7, holder-seam family 14).

## 0. The shared template, and who departs from it

Template **T**: `/th/` + closed root + ending grade `-l` / `-m` / `-r` on the settled-to-passing scale (`-m` = middle, default when unsure, `wohevem` leaves it unpicked; `-n` = ordinary name). Clause reach, text order. A `/w/` copy narrows it to one `/ɡ/` adjective.

| Family | Letter | Grade carrier | `-l` / `-m` / `-r` gloss | Departs from T |
|---|---|---|---|---|
| MAY `thomam` | th | ending | find out / we'll see / passing | hosts a holder seam; the holder carries but MAY does not |
| 7 channels `thugem`…`thabem` | th | ending | evidence strength (show / describe / gesture) | carries as a frame; fixed above attitude, surprise, cause; hosts a holder seam; `/b/` = offset or source or `blral` or `blarl` (reasoned three only); `th#N` (not LIVE/MEMORY); LIVE/MEMORY also set tense |
| MIRATIVE `themem` | th | ending | firmness of the overturned expectation | no `/w/` (D-35: `wemem` is the ordinary *surprisingly*); not after `uom`; not on directives (D-77) |
| NOTIONAL `theyum` | th | ending | rehearse / picture / what-if | carries as a frame; a question inside must repeat it; no holder (`reserved.holderHostNotional`, open) |
| NOT YET `thelom` | th | ending | firmness of the expected change | the one `/th/` member of the phase set (D-76) |
| ALREADY / STILL / NO LONGER `havem` `hawum` `huvum` | h | ending | lasting / could change / for now | — |
| RESIDUE `haram`, FORMER `helam` | h | none: always `-m` | — | no grade; no offset; FORMER covers a `hual` before it |
| PLAN `thagom` | th | ending | atlas / itinerary / sketch | `+` offset only; no `/w/` (D-35); no `bl-` owner (D-46) |
| WANT `thalom` | th | ending | recurring / these days / whim | no `/w/`; no `bl-` owner |
| DECISION `thogem` | th | ending | irreversible / **modifiable** / temporary | `-m` claims a value, not the unstated middle; no `/b/` at all |
| ATTEMPT `howam` | h | ending | committed / real go / trial | no holder (observable, D-46); no `/w/` |
| Ability `-x`+vowel, `hodaxol` | inside verb; `oda` on h/w | **vowel** `xa`/`xo`/`xe`/`xu` | (ending = concrete/abstract) | grade on the vowel; unsure default `xe`, not `-m` |

So the template is real for about 20 of the 25 sets. The departures cluster into five groups: (a) the grade moves or vanishes (ability, RESIDUE/FORMER, DECISION `-m`); (b) frame carry (channels, holder, NOTIONAL); (c) fixed order (channel, seam, FORMER); (d) `/w/` gaps (MIRATIVE, intentions); (e) `/b/` partner rules that differ per word (offset sign, source, `blral`, `blarl`, `th#N`, intention none).

## 1. Simplification candidates

| # | Current state | Proposal | Learner gains | Cost / risk | Conf. |
|---|---|---|---|---|---|
| S1 | The settled-to-passing scale is "taught first" on knowing.md#follow-up-endings, then glossed anew on 10 pages (MAY, channels, MIRATIVE, NOTIONAL, PLAN, WANT, DECISION, ATTEMPT, phase, not-yet). Each page says "on the settled-to-passing scale" and gives three new glosses. | State the scale once as a trait **Grade(S2P)** with one abstract meaning: `-l` = locked in / would hold up if checked, `-m` = ordinary middle, also *not stated*, `-r` = light, passing, could drop. Each family page gives a one-line gloss table only. | About 30 ending glosses become one rule plus mnemonics; a learner can guess an unseen family's `-l`. | None; the D-ids already lean on it (design-decisions "Feeling words": "reuses the settled-to-passing scale every other sake ending uses"). | high |
| S2 | DECISION `-m` "claims the decision can still change, not a default that leaves the question open" (want-and-decide.md#decision-revisability), while design-decisions *Whose plan or decision* says "`-m` stays *unstated* everywhere". | Read `thogem` as *unstated* like every other `-m` (modifiable is its implicature, as *no backups yet* is for PLAN). | Removes the one family where `-m` asserts a value; `wohevem thogem` stops being odd. | Loses the explicit *I can still change this* claim, which guards against locking in (an empowerment point). Keep it if the claim matters; then the meta page sentence is wrong and should name DECISION as the exception. Either way, fix the contradiction. | med |
| S3 | Ability grades on the vowel: `xu` never, `xe` can't yet (default when unsure), `xo` can't for now (can-and-cant.md#can-and-cant). Not tied to the scale anywhere on the page (grep: no *settled*). | Teach `xu` / `xe` / `xo` as the settled-to-passing scale on the vowel: `xu` = `-l` lasting, `xe` = `-m` middle/unsure, `xo` = `-r` for now. Same order as `huvul` / `huvum` / `huvur`. | Ability stops being a separate grading system; the *when unsure* rule (knowing.md#when-unsure) covers it as stated. | None (no form change). A later bold option is to move the grade to the ending, but the ending is already the word's concrete/abstract slot. | high |
| S4 | Four rows of word-reach.md#earlier-covers-later are about the same thing: a remark stays the speaker's outside what is asked; a channel is never under an attitude, surprise or cause; a seam word covers its whole clause; `uom` + stance is a remark. | One **Tier** trait, checked before text order: *act word* > *remark* (speaker's: attitude, MIRATIVE, `uom` pair, sake on clause) > *warrant* (channel, seam word) > *claim words* (MAY, phase, residue, intention, hinges) in text order. | Three or four table rows become one ranked list; holder.md's "seam word is yours wherever it sits" and evidentiality.md#evidence-clause's "never under an attitude" become consequences. | Must check how a channel orders against MAY and against attitude in the pair table (`scope-profiles.ts`); if MAY may cover a channel, warrant is not strictly above claim words. Needs an engine-side check. | med |
| S5 | Holder scope has three local exceptions: after `uom` the holder covers only that pair (contrary-to.md#contrary-to-holder); before `thezem` it gives the holder only the hinge's expectation (holder.md#what-the-holder-covers); grounds after `blarl` on the seam word itself are yours. | Merge the first two into one rule: *a seam word on a word that names a counter-expectation (`uom` + stance, `thezem`) owns only that expectation* (both are D-76 / D-105 expectation words). | Two exceptions become one; the learner learns "expectation words fence their holder". | None in meaning; both already behave this way. | high |
| S6 | Offset sign is a per-word table (dated-channel.md#offset): MEMORY `-`, LIVE none, PLAN `+`, others either; rejections `channelOffsetSign`, `.live`, `.plan`. The table omits DEDUCED, MAY and WANT, which all accept an offset (`zazozon thanam blugorum grugel vowurol.`, `zazozon thomam blugorum grugel vowurol.`, `zazozon thalom blugorum grugel vowurol.` parse). | Give each word a **Time** trait (past / now / later / free) and state one rule: an offset may not contradict the word's own time; zero always fits. | The table and the zero-offset exceptions (dated-channel.md#now-and-today: MEMORY and PLAN take zero) become one rule; gaps in the table close. | None. | high |
| S7 | `/w/` narrowing is taught on four pages (mood-on-one-adjective.md, residue-and-former.md, already-still-yet.md, can-and-cant.md#oda) with its own list of who may move: mood words, CAUSE, phase, `oda`; not MIRATIVE, not intentions (D-35). | One trait **Narrows to `/w/`**: yes for every word about *how you know or how things stand*; no for intention words (D-35: an adjective names no act). For MIRATIVE, teach `wemem` as its narrowed form: D-35 already says `wemem` = *surprisingly*, which is what a narrowed MIRATIVE would mean. | MIRATIVE stops being the one mood that does not narrow; the four pages each drop their restatement. | `wemel` / `wemer` grades would need a reading (the ordinary word's ending picks a sense, D-86 logic); keep only `wemem` if so. | med |
| S8 | The intention stack order "WANT, PLAN, DECISION" (want-and-decide.md#decision-revisability, line 192) is taught as a rule, but the reverse parses (`zuwen thogel thagom vowurol.`, `zuwen thagom thalol vowurol.`), so it is plain text order. | Teach it as earlier-covers-later and say what the reverse means (DECISION over PLAN = *I've firmly decided to plan*). | One fewer ad hoc order; consistent with intention.md's own "earlier covers the later". | None. | high |
| S9 | Frame carry: channel, holder and NOTIONAL carry; MAY does not, but a holder seam on MAY carries (holder.md#naming-a-holder). A question neither takes nor ends a channel frame, but under NOTIONAL a question must repeat `theyum` (notional.md#notional-as-if-framing). | Name a **Carry** trait with one definition and two values for questions: *warrant frames* (channel, holder) are skipped by a question; *world frames* (NOTIONAL) are entered by a question that repeats the word. MAY + holder: the seam carries, its host does not, stated as "the seam is a warrant, MAY is a claim word" (from S4). | The MAY/holder split stops looking arbitrary; NOTIONAL's question rule is one of two named behaviors. | None; behavior unchanged. | med |
| S10 | MIRATIVE, `uom` + channel/PLAN, and `thezem blarl` all express *against expectation*, on three pages, with cross-notes (mirative.md last line, contrary-to.md#contrary-to-stance). | Keep all three (synonymy is not a cost) but teach one contrast table on one page: MIRATIVE = you are surprised by the news; `uom` X = the event goes against X (a source, plan, rule); `thezem` = against an expectation the hinge names. | One comparison instead of three partial ones. | None. | med |

## 2. Trait table

Dimensions: **Reach** (W word, A adjective, C clause); **Order** (TO text order, FX fixed, TO\* text order with a fixed partner rule); **Owner** (Sp speaker, Ho holder's under a seam, Ask asked in a question); **Carry**; **Mind** (D-46/D-76: `/th/` in a mind, `/h/` observable); **Grade**; **Host** of a holder; **`uom`** (can follow it); **Directive** (reading on a command, D-77); **`/b/`** partner; **Time** (new, S6); **`/w/`**.

| Feature | Reach | Order | Owner (Q) | Carry | Mind | Grade | Hosts holder | after `uom` | Directive | `/b/` | Time | `/w/` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| MAY | C | TO | Ho; Ask | no (its seam does) | th | S2P end | yes | no | no | offset | free | yes |
| LIVE / MEMORY | C | FX (warrant) | Ho; listener's grounds | frame | th | S2P end | yes | yes | no | offset, source | now / past | yes |
| PATTERN, CLUES, DEDUCED | C | FX | as above | frame | th | S2P end | yes | yes | no | offset, source, `blral`, `blarl`, `th#N` | free | yes |
| REPORTED, INTUITION | C | FX | as above | frame | th | S2P end | yes | yes | REPORTED only | offset, source, `blral`, `th#N` | free | yes |
| Holder seam | C | FX (whole clause) | Sp (seam) / Ho (rest) | frame | th | host's | — | pair only | no | host's | host's | no (`holderSeamW`) |
| MIRATIVE | C | FX (remark) | Sp, outside Ask | no | th | S2P end | no (takes one as an owner) | no | no | none | — | no (S7) |
| NOTIONAL | C | TO | own view | frame (world) | th | S2P end | reserved | no | ? | none | — | yes |
| NOT YET | C | TO | Ho | no | th | S2P end | no | no | ? | — | expects later | yes |
| ALREADY/STILL/NO LONGER | C | TO | Ho | no | h | S2P end | no | no | ? | — | now vs change | yes |
| RESIDUE | C | TO | Ho | no | h | fixed `-m` | no | no | ? | none | now | yes |
| FORMER | C | TO\* (over `hual`) | Ho | no | h | fixed `-m` | no | no | ? | none | past pattern | yes |
| PLAN | C | TO | Sp, or Ho; Ask = listener's | no | th | S2P end | no (preceding seam) | yes | yes | `+` offset | later | no |
| WANT | C | TO | as PLAN | no | th | S2P end | no | yes | ? | offset | free | no |
| DECISION | C | TO | as PLAN | no | th | S2P end (`-m` asserts) | no | yes | ? | none | none | no |
| ATTEMPT | C | TO | observable, no holder | no | h | S2P end | no | no | ? | — | — | no |
| Ability (verb) | W | — | — | no | in verb | vowel | no | no | ? | — | — | n/a |
| ABIL `hodaxol` | C | TO | — | no | h | vowel | no | no | ? | — | — | yes |
| `uom` + stance | C | FX (remark) | Sp, outside Ask | no | — | stance's | holder covers pair only | — | reluctant order | — | — | — |

### What traits would predict (state once)

- **Mind = th** predicts: can name a mental standard, so (if an expectation or norm setter) can follow `uom`; holder only through a seam (D-46, D-64, D-76). **Mind = h** predicts: no holder, no `uom`, observable (try page's "Not a stance, no holder" sentence, residue/former's "on `/h/`" sentence).
- **Grade = S2P** predicts every family's ending meaning in outline, the *when unsure → `-m`* rule, and `wohevem` placement (D-85–87). Covers ability too if S3 lands.
- **Time** predicts the offset sign table (S6) and *only LIVE/MEMORY place the event in time*.
- **Claim-bound** (needs a claim) predicts D-77's directive rejections, MIRATIVE "never on a command", MAY "no reading on a command", the question behavior of MAY (asks whether it could be so).
- **Warrant** (channel, seam) predicts: carry as a frame, fixed above claim words, never under attitude/cause, covers dependents after `blarl`, asks the listener's grounds in a question, `/b/` = source.
- **Narrows to `/w/`** predicts the four pages' `/w/` paragraphs.
- **Order TO** predicts intention stacking (S8), phase vs MAY, MAY vs NOT YET (the `MAY_BEFORE` anchor in `src/parse/scope.ts` is plain earlier-covers-later).

### Irreducible exceptions (keep, state as exceptions)

1. FORMER covers a restrictor before it (`zazozon hual vozuyel helam.`); `helam` cannot precede `hual` because that slot is the restrictor's occasion list (residue-and-former.md#former-climate).
2. RESIDUE / FORMER have no grade (always `-m`).
3. Grounds after `blarl` on the seam word are the speaker's (holder.md#what-the-holder-covers).
4. MAY on the name (`thomamazozon`, your guess) vs MAY under the holder (`theyomazozon thomam`, theirs): a real shape contrast.
5. REPORTED is the one channel on a directive (D-77).
6. `th#N` excludes LIVE/MEMORY (first-hand is the channel); `blarl` only on the three reasoned channels.
7. Intention words have no `/w/` form (D-35: an adjective names no act), and the `/w/` spellings are their roots' ordinary words.
8. NOT YET on `/th/` while its siblings are `/h/` (D-76: expectation is in a mind; the other three can be watched). Predicted by Mind, but a learner meets it as an exception inside one set; teach it with the trait.

## 3. Quick wins

1. **One settled-to-passing section with the abstract meaning** (S1), plus the ability vowel mapping (S3): every family page cuts its scale preamble to a gloss row. No form changes.
2. **Fix the stated rules that the parser contradicts**: the intention stack is text order (S8); the offset sign table lacks DEDUCED, MAY, WANT (S6); DECISION `-m` vs "`-m` stays unstated everywhere" (S2, needs a one-line choice).
3. **Merge the two expectation-word holder exceptions** (S5) into one sentence on holder.md, cited from contrary-to.md.

## 4. Bold ideas

1. **A tier ladder replaces the special rows of the earlier-covers-later table** (S4): act > remark > warrant > claim words (text order). The table shrinks to place rules (hinge last, `/th/` join) and FORMER. Needs the pair-table rows in `src/parse/scope-profiles.ts` audited against the ladder first.
2. **Feature cards by trait.** Every frame word page opens with one line: *Mind th · Grade S2P (glosses) · Warrant/claim tier · Carry: no · Hosts holder: no · `uom`: yes · `/w/`: no · `/b/`: `+` offset*. The prose then covers only meaning and exceptions. On my pages this removes roughly the repeated paragraphs on whole-clause reach (6 pages), `/w/` narrowing (4), *when unsure* (10), whose it is in a question (5), directive behavior (3).
3. **Give MIRATIVE and NOTIONAL the full template.** Narrow MIRATIVE to `/w/` as `wemem` (S7) and decide the open `reserved.holderHostNotional` (a holder's imagining, through the seam): then *every* `/th/` mood hosts a holder or none does by one rule (warrant and claim moods host; intentions use a preceding seam). Risk: a holder on NOTIONAL needs a psychological reading (someone else's supposition, known how?); D-46's warrant invariant is preserved because the seam host is the channel.

## Follow-ups noticed (not edited)

- contrary-to.md#contrary-to-channel lists six channels after `uom` but not DEDUCED, which parses (`zazozon vowurol uom thanam.`).
- The `zoneKind` parser message lists "a speaker attitude" after `uom`; contrary-to.md#contrary-to-stance's list (plan, say word, channel) and design-decisions *Contrary to a stance* do not mention attitudes.
- mood-on-one-adjective.md's H1 is "Mood on one adjective": file name and title disagree.
- dated-channel.md offset table: missing DEDUCED, MAY, WANT rows (see S6).

## Not covered

claritish/can-and-cant.md (a different band); the pair-table rows in `src/parse/scope-profiles.ts` (needed to confirm S4); prose of usually-vs-must beyond summaries.
