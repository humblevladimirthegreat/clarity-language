# Pilot: join-relations

Page: `docs/grammar/intermediate/join-relations.md`. One teaching H3 (`#join-relations`); `### Practice` has no summary and is not a teaching section. Probed 2026-12-02 in worktree L1.

## Join-relations {#join-relations}

```md
### Join-relations {#join-relations}
<!-- Section:
forms: series:join × g|h + -n
shape: g|h + join-vowel + -n
attaches: g → the noun before it; h → the clause, as one adverb
partner: /b/ word (bl-); one; required; adjacent
partner-takes: noun -x; phrase join (members + one /b/ join word); standalone /b/ join
default: none
when-unsure: none
reach: none
never-with: none
contrasts: gun~guan, guan~guen, gen~gaen, gon~gaon
near:
  - "with a tool": aol, not han
  - "on behalf of": hanem, not hen
  - "against a party": uol, not hun
  - "including, as an afterthought": al, not gan
  - "like": gewem / hewem, not goen / hoen
notes: adjective joins `gal` / `gam` / `gar` close a list and take no `/b/` word: ✗`zugedal gal bluwedal.` → clause.md#extra-nouns. `-n` here marks no name (reading claim; no record kind tests it; see divergence D3).
-->
```

The draft's `forms: closed-words kind=join-relation` does not resolve: `data/closed-words.csv` has no join-relation rows. The inventory is the parser's table `JOIN_RELATION` in `src/parse/morph-gloss-tables.ts`, keyed by join series, so the block names `series:join`. The English per pair comes from the same table's gloss labels (`g-including`, `g-exclusive-for`, …), which matches the page's first English word for each pair.

Witnesses (kind, text, expected, field, holds, printed):

- accept, all[series:join] `zugedal g◻n bluwedal.` (10 members: `gan gen gaen gun guan guen gon gaon goen guon`), forms/shape, yes, each `z-cupcake | [g-<label> | bl-peanut]`
- accept, all[series:join] `zazozon h◻n blalazun vowurol.` (10 members), forms/shape, yes, each `z-Azozon | [h-<label> | bl-Alazun] | v-walk`
- reject, `zugedal gin bluwedal.`, shape, shape (no join vowel `i`), yes, `ERROR word "gin": Expected …` (no anchor)
- reject, `zugedal gal bluwedal.` (also `gam`, `gar`), notes ✗ (shape mutation: other ending), → clause.md#extra-nouns, yes, `a bl- word completes the /ɡ/ /h/ or /th/ word right before it … — clause.md#extra-nouns`
- accept, `zugedal gan bluwedal.`, attaches (g), yes, `z-cupcake | [g-including | bl-peanut]`
- accept, `zazozon gan blalazun vowurol.`, attaches (g on the subject), yes, `[z-Azozon | [g-including | bl-Alazun]] | v-walk`
- accept, `zazozon han blalazun vowurol.`, attaches (h), yes, `z-Azozon | [h-including | bl-Alazun] | v-walk`
- reject, `zugedal gan.`, partner required (drop partner), join-relations.md#join-relations, **no**: parses `z-cupcake | g-including` → D1
- reject, `zazozon han vowurol.`, partner required (drop partner), join-relations.md#join-relations, **no**: parses `z-Azozon | h-including | v-walk` → D2
- reject, `zugedal guan.`, partner required (drop partner, other member), join-relations.md#join-relations, **no**: parses `z-cupcake | g-without` → D2
- reject, `zazozon han vowurol blalazun.`, partner adjacent (move partner away), → clause.md#extra-nouns, yes, `a bl- word completes the /ɡ/ /h/ or /th/ word right before it … — clause.md#extra-nouns`
- reject, `zugedal gan gelazem bluwedal.`, partner adjacent (word between), join-relations.md#join-relations, **no**: parses `[z-cupcake | g-including | [g-big | bl-peanut]]` (the `bl-` word binds to `gelazem`; `gan` is left bare) → D2
- reject, `zugedal gan bluwedal blugedam.`, partner one (add a second `bl-` word), → clause.md#extra-nouns, yes, `a bl- word completes … — clause.md#extra-nouns`
- accept, `zuhunam gan blazozonx.`, partner-takes (-x), yes, `z-teamwork | [g-including | bl-Azozon-x]`
- accept, `zazozon han blalazun blahelan bal vowurol.`, partner-takes (phrase join), yes, `z-Azozon | [h-including | [bl-Alazun | bl-Ahelan | b-and]] | v-walk`
- accept, `zugedal gan bluwedal blugedam bal.`, partner-takes (phrase join, g), yes, `z-cupcake | [g-including | [bl-peanut | bl-coda | b-and]]`
- accept, `zugedal gan blar.`, partner-takes (standalone join), yes, `z-cupcake | [g-including | bl-something]`
- accept, `zugedal guan blal.`, partner-takes (standalone join), yes, `z-cupcake | [g-without | bl-none]`
- differ, `zugedal gun blumudel.` ≢ `zugedal guan blumudel.`, contrasts, yes, `pred gun … of blumudel` vs `pred guan … of blumudel`
- differ, `zugedal guan bluwedal.` ≢ `zugedal guen bluwedal.`, contrasts, yes
- differ, `zuhunam gen blazozon.` ≢ `zuhunam gaen blazozon.`, contrasts, yes
- differ, `zobeval gon blurewem.` ≢ `zobeval gaon blurewem.`, contrasts, yes
- differ, `zazozon hanem blalazun vuguyol.` ≢ `zazozon hen blalazun vuguyol.`, near (needs a frame; see Fields), yes, `overlay:proxy:h hanem` vs `lexReading:joinRelation hen`
- differ, `zazozon hewem blalazun vozuyel.` ≢ `zazozon hoen blalazun vozuyel.`, near (frame), yes, `likeness overlay:likeness:h hewem` vs `relation … hoen`
- differ, `zuhunam gan blazozon vowurol.` ≢ `zuhunam al zazozon vowurol.`, near (frame), yes, relation on `zuhunam` vs `hook hookJob:clause al`
- accept, `zazozon vuruyel aol bohowel.`, near (the named alternative parses), yes, `z-Azozon | v-repair | [using | b-hammer]`
- accept, `zazozon vuruyel uol balazun.`, near, yes, `z-Azozon | v-repair | [against | b-Alazun]`
- accept, `zuhunam al zazozon vowurol.`, near, yes, `z-teamwork | including | z-Azozon | v-walk`

Not kept as witnesses: `zugedal gan buwedal.` and `zugedal han bluwedal.` both fail with `fill-ask-jobs.md#short-replies` (no verb, so a short reply); they test the clause frame, not this section.

Clauses → fields (29 clauses, the ten pairs and the near misses counted one per semicolon):

1. g/h + join vowel + `-n` → `shape:`, `forms:`
2. then right away one `/b/` word naming the extra thing; keep the pair together → `partner:` (one, required, adjacent)
3. `gan` + `/b/` describes a noun → `attaches:` (added)
4. `han` + `/b/` = one adverb → `attaches:` (added)
5. `gan` always needs its `/b/` word → `partner:` (required)
6. `-n` here marks no name → `notes:`
7. associative group → noun `-x` on the `/b/` word → `partner-takes:` (added)
8. several members → phrase join inside the `/b/` phrase → `partner-takes:`
9. unnamed member or none → standalone `/b/` join → `partner-takes:`
10–19. the ten pairs with English → `forms:` (English from the table's labels)
20–23. four close pairs → `contrasts:`
24. tool = `aol`, not `han` → `near:`
25. *on behalf of* = `hanem`, not `hen` → `near:`
26. *against* a party = `uol`, not `hun` → `near:`
27. `gal` / `gam` / `gar` close a list and take no `/b/` word → `notes:` (✗, owner clause.md#extra-nouns)
28. *including* as an afterthought = `al` → `near:`
29. *like* = `gewem` / `hewem`, not `goen` / `hoen` → `near:`

In `notes:`: 2 of 29 clauses (7%); 2 of 11 if the ten pairs count as one clause and the near misses as one each (18%).

## Fields

Used (clauses each maps): `forms:` 11, `shape:` 1, `partner:` 2, `contrasts:` 4, `near:` 5, `notes:` 2. Required but `none` here: `default:`, `when-unsure:`, `reach:`, `never-with:`.

Added:

- `attaches:` what the form describes, per letter (`g` → the noun before it; `h` → the clause as one adverb). Derives one `accept` per letter from the section's examples. The draft's `reach:` could hold it if `reach:` means *what the form modifies*; the draft does not say, so the pilot kept them apart.
- `partner-takes:` what may fill the partner slot beyond one plain word (noun `-x`, a phrase join, a standalone join). Derives one `accept` each, from the section's examples. Recurs wherever a `bl-` partner can be a group (likeness, proxy, hooks with `/b/`).
- `near:` entries gain an optional frame, so a near miss derives a `differ` when the page gives both sentences: `- "on behalf of": hanem, not hen; frame zazozon ◻ blalazun vuguyol.` Without it, `near:` derives only an `accept` of the named alternative.
- `partner:` gains `one` (the partner is a single `/b/` word or phrase). Derives a `reject` by adding a second `bl-` word.

Witnesses no field derives:

- `-n` here marks no name: no record kind tests that a word is read as not named (it would need a reading record, e.g. `not-named`). Left in `notes:` with no marker; see D3.
- The other-ending rejects (`gal` / `gam` / `gar` + `bl-`) come from the `notes:` ✗, not a field; `shape:` mutation would derive them only with an ending set to mutate over (`ending:join`).

Derived rejects whose error names another owner: adjacency (move away) and *one* (second `bl-` word) both fail with `clause.md#extra-nouns`, the general `bl-` rule, not `#join-relations`. A field-derived reject needs an owner override (`→ clause.md#extra-nouns`) as the ✗ marker has.

Leftovers asks (context, not divergences): a default among the ten fits `default:` (or `when-unsure:` if it is a learner's fallback, e.g. `gan` / `han`); where the `han` pair sits in the clause has no field. Probes show it free: `zazozon vowurol han blalazun.` and `han blalazun zazozon vowurol.` both parse with the same pair. A `placement:` field (e.g. `placement: h pair anywhere in the clause; g pair after its noun`) would hold it and derive one `accept` per position.

## Divergences

### D1 `#join-relations`: bare `gan`

Page: *`gan` always needs its `/b/` word (`gan b…`).*
Reproduction: `node scripts/parse.mjs --check-lexicon 'zugedal gan.'` → `z-cupcake | g-including`.
Options: (a) the page allows the form (`gan` with no partner, read as *including* with the partner left open); (b) the parser rejects it.
**Recommendation:** (a), high: the user has already ruled to allow it.
Known: newcomer-rewrite-leftovers.md, FX3 (P15, P16) *`gan` always needs its `/b/` word … Allow it.*

### D2 `#join-relations`: every join-relation without its partner

Page: *followed right away by one `/b/` word that names the extra thing … Keep the pair together.* The leftovers item names only `gan`; the same rule fails for `han` and for the other members, and for a word put between the pair.
Reproduction:
- `node scripts/parse.mjs --check-lexicon 'zazozon han vowurol.'` → `z-Azozon | h-including | v-walk`
- `node scripts/parse.mjs --check-lexicon 'zugedal guan.'` → `z-cupcake | g-without`
- `node scripts/parse.mjs --check-lexicon 'zugedal gan gelazem bluwedal.'` → `[z-cupcake | g-including | [g-big | bl-peanut]]`
- `node scripts/parse.mjs --check-lexicon 'zazozon han bal vowurol.'` → `z-Azozon | h-including | b-none | v-walk` (the page's standalone join is a `bl-` word, `blal`)
Options: (a) the page allows every join-relation with no partner, as D1 does for `gan`; (b) the parser rejects a join-relation with no `bl-` partner right after it.
**Recommendation:** (a), medium: it follows the D1 ruling, and the parser already reads all twenty the same way; the FX3 unit should word the page for the whole series, not `gan` alone.

### D3 `#join-relations`: a predicate join-relation is read as a name

Page: *Here too, `-n` does not mark a name.*
Reproduction: `npm run -s reading -- 'zugedal gun blumudel.'` → `pred gun (named) {relation lexReading:joinRelation gun of blumudel}`; the same for `guan`, `guen`, `gen`, `gaen`, `gon`, `gaon` as predicates, and for bare `zugedal gan.`. In a clause with a verb (`zuhunam gan blazozon vowurol.`) the relation is not marked named. `zodozel gelazem.` gives `pred gelazem` with no mark, and the name adjective `zodozel gazozon.` gives `pred gazozon (named)`: the reader takes the `-n` of a predicate join-relation as the name ending.
Options: (a) the page allows it (a predicate join-relation counts as a name), which contradicts the reading the page and the gloss give; (b) the interpreter stops marking a predicate join-relation as named. The parse is unchanged either way.
**Recommendation:** (b), high: it is a misread in the interpreter, not a language rule, and no form changes status.

Counts: 1 known (D1), 2 new (D2, D3).

## Sets named

- `series:join`: the ten join vowels, as the forms set and in both `all[…]` frames. Held by the parser's `JOIN_RELATION` table (`src/parse/morph-gloss-tables.ts`); not in `data/closed-words.csv` (the draft's `closed-words kind=join-relation` names rows that do not exist; open decision 1).
- the adjective join words `gal` / `gam` / `gar` (an ending set, `ending:join`, if `shape:` mutation should derive the other-ending rejects); the page names three, the parser's set may hold more.
- *hooks* (`aol`, `uol`, `al`) and the relation overlays (`hanem` = `overlay:proxy/h`, `gewem` / `hewem` = `overlay:likeness`) appear only as single near-miss forms; no claim on the page is over their whole set.

## Tool calls per H3

- Setup (brief, proposal Layer 2 and open decisions, page outline): 4
- `#join-relations`: 12 (data lookup for the forms set 3, prose read 1, one `--check-lexicon` batch of 47 inputs 1, leftovers lookup 1, readings for contrasts and near misses 1, reading re-probe for D3 1, placement probe 1, write-up 3)
- One teaching H3 with a long summary (29 clauses) took about 12 calls; a sweep unit of about 3 such sections, or 6 to 8 short ones, fits a 40-call cap.
