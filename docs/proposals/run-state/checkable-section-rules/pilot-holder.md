# Pilot: holder

Unit L3 of phase 1 of `checkable-section-rules.md`. Page: `docs/grammar/intermediate/holder.md`. Three teaching H3s (Practice has no summary). Every witness below was checked on 2026-12-02 in two batched `node scripts/parse.mjs --check-lexicon` calls; `same` / `differ` and reach witnesses with `npm run -s reading`.

Witness line form: kind | text (or a ≢ b) | expected anchor | field | holds | what printed.

## Naming whose view a sentence gives {#naming-a-holder}

```md
<!-- Section:
forms: overlay:evidential/th + overlay:may/th (hosts); closed:pronoun minus uwen (holder words)
shape: host + host's own grade letter (-l / -m / -r, the seam) + holder noun (name + -n | -r | -lx on a kind | -l on a kind) [+ -x]
partner: none (the host keeps its own optional /b/: see #what-the-holder-covers)
default: no seam = your own claim
when-unsure: -m (evidence strength unknown)
reach: clause; carries forward like a channel until a new frame; on MAY the holder carries, the MAY does not
never-with: a tag in the seam (✗`theyomwar`); -x on the generic pronoun (✗`theyomeyenx` → pronouns.md#generic-pronoun)
contrasts: theyom~theyomazozon, thebamazozon~thebam blazozon, thomam~thomamazozon
near:
  - "X thinks / she's upset / he doubts": seam on a channel or MAY
  - "according to X": source, a separate bl- word after the channel
notes: the seam is the only way to name a holder ≢ a bl- source (`zalazun thebamazozon vudurul.` ≢ `zalazun thebam blazozon vudurul.`); the name keeps its -n, -n is never a seam: ✗`zalazun theyonazozon vudurul.` → shape
-->
```

Witnesses:

- accept | `zalazun theyomazozon vudurul.` | – | shape | yes | z-Alazun \| th-CLUES-Azozon \| v-departure
- accept | `zalazun theyom vudurul.` | – | default | yes | z-Alazun \| th-CLUES \| v-departure
- accept | `zalazun thebamazozon vudurul.` | – | forms | yes | th-REPORTED-Azozon
- accept | `zalazun thomamazozon vudurul.` | – | forms | yes | th-MAY-Azozon
- accept | `zalazun thebam blazozon vudurul.` | – | near / contrasts | yes | [th-REPORTED \| bl-Azozon]
- accept | `zalazun theyolazozon vudurul.` | – | shape (grade) | yes | th-CLUES.strong-Azozon
- accept | `zalazun thebarazozon vudurul.` | – | shape (grade) | yes | th-REPORTED.weak-Azozon
- accept | `zalazun thomarazozon vudurul.` | – | shape (follow-up) | yes | th-MAY-who-knows-Azozon
- accept | `zazozon vowurol. zalazun theyomazozor vudurul.` | – | shape (-r) | yes | th-CLUES-←Azozon
- accept | `zalazun theyomazozonx vudurul.` | – | shape (-x) | yes | th-CLUES-Azozon-x
- accept | `zalazun theyomeyelx vudurul.` | – | shape (-lx) | yes | th-CLUES-person-x
- accept | `zalazun theyomeyel vudurul.` | – | shape (-l kind) | yes | th-CLUES-person
- accept | `xazozon theyomalen zalazun vudurul.` | – | forms (closed:pronoun) | yes | th-CLUES-TOPIC
- accept | `theyomeyen zalazun vudurul.` | – | forms (closed:pronoun) | yes | th-CLUES-ONE
- accept | `zalazun theyomayan vudurul.` | – | forms (closed:pronoun) | yes | th-CLUES-interlocutors
- accept | `zalazun theyomawan vudurul.` | – | forms (closed:pronoun; the page names no rule for the listener) | yes | th-CLUES-listener
- reject | `zalazun theyomwar vudurul.` | holder.md#naming-a-holder | never-with | yes | holderSeamW, a tag is never a holder
- reject | `theyomeyenx zalazun vudurul.` | pronouns.md#generic-pronoun | never-with (other owner) | yes | the generic pronoun takes no -x
- reject | `zalazun theyonazozon vudurul.` | shape | notes | yes | not in the lexicon: theyonazozon
- differ | `zalazun theyomazozon vudurul.` ≢ `zalazun theyom vudurul.` | – | contrasts | yes | holder frame + holderHost vs bare channel frame
- differ | `zalazun thebamazozon vudurul.` ≢ `zalazun thebam blazozon vudurul.` | – | contrasts / notes | yes | holder frame vs channel `hosted blazozon`
- reach | `zalazun theyomazozon vudurul. zalazun vezuvel.` | – | reach | yes | t:0.1 carriedFrame carry:holder and carry:channel
- reach | `zalazun thomamazozon vudurul. zalazun vezuvel.` | – | reach | yes | t:0.1 carries carry:holder only, no MAY

Field-derived witness that does not work as a check: the shape field's closed ending set, mutated on a name root, gives other lexicon words, not errors: `theyomazozom` → th-CLUES-grace, `theyomazozol` → th-CLUES-swan, `theyomeyem` → th-CLUES-humanity. Ending mutation needs a probe root whose sibling endings are unlisted, or it must be dropped for holder words. The page claims no ending is wrong, so this is not a divergence.

Clauses → fields (13):

- holder = name joined after the host's own last letter, `theyom` + `azozon` → shape
- `zalazun theyomazozon vudurul.` vs `zalazun theyom vudurul.` (your own claim) → contrasts, default
- the only way to name a holder, so a report always says how you know → notes (≢ witness)
- other hosts `thebamazozon`, `thomamazozon` → forms
- holder ≠ source `thebam blazozon` → contrasts, near
- seam letter keeps its meaning; `-m` when unsure → shape, when-unsure
- the name keeps its `-n`, never a seam → notes (✗ → shape)
- carries forward like a channel until a new frame → reach
- on MAY the holder carries, the MAY covers its own sentence → reach
- holder word endings `-n` / `-r` / `-x` / `-lx` / kind → shape
- no tag in the seam → never-with
- topic and generic pronoun can be the holder → forms
- generic pronoun takes no `-x` → never-with

## Someone else's plan, aim, or motive {#holder-plans-and-motives}

```md
<!-- Section:
forms: overlay:plan/th, thovam (so-that hinge), overlay:sake/th motive words, under a holder from #naming-a-holder
shape: none (no word of its own; the holder seam word plus PLAN / aim / motive word)
partner: the seam word's own /b/; optional (a schedule's record)
default: no holder = your plan, your aim, what the act serves for you
when-unsure: none
reach: clause; covers PLAN, the aim hinge and the motive word before or after the seam word
never-with: none
contrasts: thagom~thebamazozon thagom, thawethom~thawethom theyomazozon
near:
  - "X plans to": holder + PLAN
  - "is scheduled to": REPORTED.strong holder + /b/ record + PLAN, not a forecast
  - "why the actor does it": holder + motive word, not the motive word alone
notes: the holder and the one who acts can differ: `zazozon theyomalazun thagom vowurol.`; the seam word says how you know what they plan ◇
-->
```

Witnesses:

- accept | `zazozon thagom vowurol.` | – | default | yes | th-plan-itinerary
- accept | `zazozon thebamazozon thagom vowurol.` | – | forms | yes | th-REPORTED-Azozon \| th-plan-itinerary
- accept | `zazozon theyomalazun thagom vowurol.` | – | notes | yes | th-CLUES-Alazun \| th-plan-itinerary
- accept | `zazozon thebalazozon blagorol thagom vezuyol.` | – | partner / near | yes | [th-REPORTED.strong-Azozon \| bl-calendar]
- accept | `zazozon vowurol thovam blarl zazozon vehohel.` | – | default | yes | [th-so-that \| bl-that-clause]
- accept | `zazozon thebamazozon vowurol thovam blarl zazozon vehohel.` | – | reach | yes | th-REPORTED-Azozon … th-so-that
- accept | `zazozon vezuyol thawethom.` | – | default | yes | th-relatedness-motive-for-a-while
- accept | `zazozon vezuyol thawethom theyomazozon.` | – | reach | yes | motive then th-CLUES-Azozon
- accept | `zazozon vezuyol theyomazozon thawethom.` | – | reach | yes | th-CLUES-Azozon then motive
- differ | `zazozon thagom vowurol.` ≢ `zazozon thebamazozon thagom vowurol.` | – | contrasts | yes (parse: holder frame only on the second)
- same | `zazozon vezuyol thawethom theyomazozon.` ≡ `zazozon vezuyol theyomazozon thawethom.` | – | reach | yes | both: holder > sake, channel > sake, same frames

Clauses → fields (8):

- someone else's plan = holder + PLAN, vs your plan → forms, contrasts
- the seam word says how you know what they plan → notes ◇
- the holder and the one who acts can differ → notes (accept)
- the seam word keeps its `/b/` source → partner
- a schedule = a plan known from a record, the record in `/b/` → near
- `thovam` alone = your aim; with a holder the holder's, wherever the hinge sits → default, reach
- motive word alone = what the act serves for you, not why the actor does it → default, near
- with a holder, the holder's motive, before or after the seam word → reach (same witness)

## What belongs to the holder {#what-the-holder-covers}

```md
<!-- Section:
forms: overlay:evidential/th + overlay:may/th (the only hosts); closed:pronoun (holders), minus uwen
shape: none (owned by #naming-a-holder)
partner: the host's own /b/; optional (`thebamazozon blral`)
default: no holder = every word in the clause is yours
when-unsure: none
reach: clause, text order free (before or after the seam word), and any dependent inside it; a new /x/ sentence ends it unless it has its own seam word; a dependent's own seam word switches holder for that sentence only
covers: event, MAY (own word), CAUSE hinges, so-that, PLAN, prescription, sake and feeling words, /g/ my reading, another channel, standalone stance join, grounds after blarl; not: pronouns, speech moves, speaker attitudes, the seam word itself, and under `thezem` the event and the obstacle
never-with: the speaker as holder (✗`theyomuwen`); a second holder in the clause (✗, see Divergences)
contrasts: thomamazozon~theyomazozon thomam
near:
  - "X hopes": holder + WANT, not `theguyom`
  - "upset for X": feeling word + bl- whose stake, no holder
  - "on behalf of X": proxy `hanem`
  - "X allowed / agreed": /b/ on permission or consent
  - "X said, in their words": a cite
  - a dictionary compound: a listed word, no seam
notes: the seam word is yours: no claim that the holder is right and none about your own view ◇; your own no-judgment goes in a sentence of its own ◇; with the interlocutors as holder the view is one you claim you both share, and on MEMORY a sweeping never / always covers only the times you both remember ◇; the holder's view is their view now ◇; only[overlay:evidential/th, overlay:may/th] `zalazun th◻azozon vudurul.` → shape for the rest
-->
```

Witnesses:

- accept | `zanal guwatham theyomazozon.` | – | covers (/g/ my) | yes | [z-book \| g-competence-met-for-a-while] \| th-CLUES-Azozon
- accept | `zalazun theyomazozon thugem vudurul.` | – | covers (channel) | yes | th-CLUES-Azozon \| th-LIVE
- accept | `zonal wawethumel goyom blalazun theyomazozon.` | – | covers (sake / feeling) | yes
- accept | `thomam thuwathumuem theyomalazun.` | – | covers (feeling, no object) | yes
- accept | `zazozon vowurol thul thevumazozon.` | – | covers (stance join) | yes | th-not \| th-MEMORY-Azozon
- accept | `zalazun theyomazozon thomam vudurul.` | – | covers (MAY) | yes | th-CLUES-Azozon \| th-MAY
- accept | `zazozon vowurol theyomalazun thezem blerulal.` | – | covers (not: thezem) | yes | th-CLUES-Alazun \| [th-although \| bl-rain]
- accept | `zawan vebal hal thevumayan.` | – | forms (closed:pronoun) | yes | th-MEMORY-interlocutors
- accept | `zayan theyomayan thagom vowurol.` | – | forms / covers (PLAN) | yes
- accept | `zalazun vabuvul theyomazozon blarl zazozon vozumul.` | – | covers (grounds) | yes | [th-CLUES-Azozon \| bl-that-clause] — the page has no such example (Known: newcomer-rewrite-leftovers.md, I28)
- accept | `zalazun theyomazozon thalom vowurol.` | – | near (hope = WANT) | yes | th-WANT-these-days — the page has no such example (Known: newcomer-rewrite-leftovers.md, I28)
- accept | `zalazun thebamazozon blral vudurul.` | – | partner | yes | [th-REPORTED-Azozon \| bl-later]
- accept | `wawethum goyom zarl zalazun wawethum goyom theyomazozon.` | – | reach (dependent switches) | yes
- accept | `thunathulam blazozon.` | – | near | yes | [th-autonomy-… \| bl-Azozon]
- reject | `zalazun theyomuwen vudurul.` | holder.md#what-the-holder-covers | never-with | yes | holderSeamSpeaker
- reject | `zalazun theguyomazozon vowurol.` | shape | near | yes | not in the lexicon: theguyomazozon
- reject | `zalazun thememazozon vudurul.` | shape | notes only[…] (overlay:mirative/th) | yes | not in the lexicon
- reject | `zazozon thagomazozon vowurol.` | shape | notes only[…] (overlay:plan/th) | yes | not in the lexicon
- reject | `zazozon thalomazozon vowurol.` | shape | notes only[…] (overlay:want/th) | yes | not in the lexicon
- reject | `zazozon thogemazozon vowurol.` | shape | notes only[…] (overlay:decision/th) | yes | not in the lexicon
- reject | `zazozon vowurol thuwamazozon.` | shape | notes only[…] (overlay:sake/th) | yes | not in the lexicon
- differ | `zalazun thomamazozon vudurul.` ≢ `zalazun theyomazozon thomam vudurul.` | – | contrasts | yes (MAY as holderHost vs MAY as its own frame)
- reject (did not hold) | `zalazun theyumazozon vudurul.` | – | notes only[…] (overlay:notional/th) | **no**: z-Alazun \| th-NOTIONAL-Azozon \| v-departure → Divergences D1
- reject (did not hold) | `zalazun theyomazozon thebamalazun vudurul.` | – | never-with | **no**: two holder frames, nested → Divergences D2

The `only[…]` rejects hold only as `→ shape` (*not in the lexicon*): no non-host seam word carries this section's anchor, so a `✗` there would need the `→ shape` mark on every member.

Clauses → fields (24):

- the seam word is yours wherever it sits; no claim the holder is right, none about your view → notes ◇
- the rest of the clause, before or after the seam word, is the holder's → reach
- the event (you do not assert it) → covers
- MAY, CAUSE hinges, *so that*, PLAN, prescription → covers
- sake and feeling words with their endings → covers
- a `/ɡ/` sake's *my* reading → covers
- another channel = how the holder knows → covers
- a standalone stance join; your own *no judgment* → a sentence of its own → covers; notes ◇
- the grounds after `blarl` (not asserted by you) → covers
- MAY joined to the name vs MAY as its own word → contrasts
- exception: a holder right before `thezem` covers only the expectation → covers (not:)
- interlocutors as holder = a view you both share, on any host → forms, notes ◇
- on MEMORY a sweeping *never* / *always* covers only shared times → notes ◇
- stay yours: pronouns, speech moves, speaker attitudes → covers (not:)
- you are never the holder → never-with
- someone else's hope = holder with WANT, never `theguyom` → near (✗ → shape)
- the holder's view is their view now → notes ◇
- a channel with a holder still takes its own `/b/` → partner
- one holder per clause → never-with (divergence)
- it covers the clause and any dependent inside it → reach
- a new `/x/` sentence is yours again unless it has its own seam word → reach
- a dependent with its own seam word switches holder for that sentence only → reach
- only the seven channels and MAY take a holder; their own words → a cite → forms + notes only[…]; near
- near misses: upset *for*, *on behalf of*, `/b/` on permission or consent, dictionary compound → near

## Fields

Used (sections using the field / clauses mapped to it):

| Field | Sections | Clauses |
|-------|----------|---------|
| forms | 3 | 5 |
| shape | 1 | 3 |
| partner | 2 | 2 |
| default | 2 | 3 |
| when-unsure | 1 | 1 |
| reach | 3 | 8 |
| never-with | 2 | 4 |
| contrasts | 3 | 4 |
| near | 3 | 6 |
| notes | 3 | 10 |

Every field appears in every block (`none` where empty), as the draft requires. *shape* says `none` in two blocks: the seam shape is owned by the first section and the other two build on it.

Added:

- **`covers:`** (a list of frame families, with a `not:` list). The holder's whole job is which words in its clause it takes over; seven summary clauses list them and three more list what stays out. No draft field fits: *reach* says how far, not what. It derives one `accept` per listed family (an example with that word under a holder) and a reading check that the holder orders over that family's frame (`order xFamily:holder > <family>`), and for each `not:` member a reading check that no such order appears. Its rendering rule (one example per listed family) catches the two missing examples from leftovers I28: the grounds after `blarl` and the hope with WANT (the latter through `near:`). A family with no example on the page is a finding.
- No other field. *reach* had to hold three kinds of statement (carry forward, dependents, text-order freedom); if the sweep finds the same on other stance pages, split out `order:` (text order free or fixed), which derives a `same` per order pair.

Share of clauses in `notes:`: 10 of 45 (22%) with `covers:`; 18 of 45 (40%) without it (the eight `covers:` clauses not already in `notes:`). Of the 10, 6 are `◇` (no testable form), 4 carry a witness or a set claim.

Witnesses no field derives (they stay in `notes:`): `zalazun theyonazozon vudurul.` (✗ → shape, -n never a seam); `zazozon theyomalazun thagom vowurol.` (holder ≠ actor); the `only[overlay:evidential/th, overlay:may/th]` set over the other `/th/` overlay kinds.

Known leftovers items, field by field:

- The lead's *only the word that carries the name is your own claim*: the lead is not a summary; its summary twin (first clause of #what-the-holder-covers) is `◇`. No field would catch it overstating; the `covers:` `not:` list would at least make the overstatement visible beside `thezem`, pronouns and speech moves. Known: newcomer-rewrite-leftovers.md, lead
- *The holder's view is their view now* has no example: it names no form, so `◇`; no field catches it. Known: newcomer-rewrite-leftovers.md, view-now
- Grounds after `blarl` and a holder with WANT have no example (I28): both parse (above); `covers:` and `near:` would have flagged both as rows with no example. Known: newcomer-rewrite-leftovers.md, I28

## Divergences

New: 2. Known: 0 (the three leftovers items above are missing examples, not divergences).

### D1: NOTIONAL takes a holder (#what-the-holder-covers)

- Page: *Only the seven channels and MAY take a holder: they are the ways you can have access to someone else's view.* (line 286; the summary says *Only the seven channels and MAY take a holder*.)
- Reproduction: `node scripts/parse.mjs --check-lexicon 'zalazun theyumazozon vudurul.'` → `z-Alazun | th-NOTIONAL-Azozon | v-departure`.
- Context: `notional.md` line 40 teaches *NOTIONAL takes a holder the same way a channel does: `theyum` plus `azozon` is `theyumazozon`*, and `src/parse/scope.ts` names an evidential, MAY or NOTIONAL `/th/` overlay as the seam host.
- Options: (a) the page allows the form: add NOTIONAL to the sentence and the summary (the seven channels, MAY, and NOTIONAL); (b) the parser rejects a NOTIONAL seam, and `notional.md` drops its holder.
- **Recommendation:** (a), high confidence: another grammar page teaches the form and the parser and interpreter carry it.

### D2: two holders in one clause (#what-the-holder-covers)

- Page: *Each clause has one holder, which covers the clause and any dependent sentence inside it.* (line 276; summary: *One holder per clause*.)
- Reproduction: `node scripts/parse.mjs --check-lexicon 'zalazun theyomazozon thebamalazun vudurul.'` → `z-Alazun | th-CLUES-Azozon | th-REPORTED-Alazun | v-departure`. `npm run -s reading` gives two `xFamily:holder` frames with `order xFamily:holder > xFamily:holder (rule)`: the interpreter nests one holder under the other.
- Options: (a) the page allows the form: teach a second seam word in the clause as a nested holder (a holder's view of someone else's view, my channel then theirs); (b) the parser rejects a second holder seam word in one clause, and the page's dependent route (`wawethum goyom zarl zalazun wawethum goyom theyomazozon.`) stays the one way to stack views.
- **Recommendation:** (b), low confidence. The page's *one holder per clause* and its *another channel = how the holder knows* row point to rejection, but the interpreter's explicit holder-over-holder order rule suggests nesting was meant; check the design decisions for the holder (D-56, D-68 neighbours) before ruling.

## Sets named

- `overlay:evidential/th` (the seven channels, 21 rows) and `overlay:may/th` (3 rows): the hosts, `forms:` in two blocks and the `only[…]` claim.
- The rest of the `/th/` overlay kinds as the `only[…]` complement: `overlay:mirative/th`, `overlay:plan/th`, `overlay:want/th`, `overlay:decision/th`, `overlay:sake/th`, `overlay:notional/th`, `overlay:phasal/th`, `overlay:clause_hinge/th`, `overlay:cause/th`. Five probed (all `→ shape`), NOTIONAL diverges (D1); phasal, clause_hinge and cause not probed.
- `closed:pronoun` (`uwen`, `awan`, `ayan`, `eyen`, `alen`): who can be a holder; `uwen` rejects (#what-the-holder-covers), the other four parse. The page names no rule for `awan` as holder; it parses.
- `ending:noun` restricted to `-n` / `-r` / `-l` plus `-x`: holder word endings. Mutation over a name root lands on other lexicon roots (see #naming-a-holder), so it is not a usable reject source as is.
- Finding (open decision 1): *speaker attitudes* (`theguyom`, the summary's *stay yours* list) and *speech moves* have no set the draft resolves: `theguyom` lives in `lexicon-compounds.csv`, which has no `kind` for it, and no closed-words kind covers either.

## Tool calls per H3

About 25 calls in all. Shared setup (brief, outline, the proposal's block section, heading anchors, folder): 5. Writing this file: 2.

| H3 | Calls | What |
|----|-------|------|
| #naming-a-holder | about 7 | prose read 1, rejection lookups in code 4, its share of the two check batches 1, readings 1 |
| #holder-plans-and-motives | about 2 | share of the batches and readings; no prose read |
| #what-the-holder-covers | about 9 | prose read 1, overlay and closed-word set lookups 4, notional and one-holder greps 1, share of batches 2, MAY-carry reading 1 |

A sweep unit should budget about 8 calls per dense H3 (one with absolutes over sets) and 2 to 3 per H3 that only builds on another section's form.
