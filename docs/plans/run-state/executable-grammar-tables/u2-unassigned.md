# U2: the unassigned page from the rows (P5c)

`npx tsx scripts/unassigned-rows.ts` (`src/grammar/render-reserved.ts`) renders the reservation rows (status `open` or
`closed`) of the four migrated families into `docs/meta/unassigned-reserved.md`. Rows are grouped by family (the
grammar file's name) and site (first cite anchor, else the decision's anchor, else `(no cite)`); `PLACEMENT` in
`render-reserved.ts` maps each group to a page heading, with `family|*` as the family's fallback. A row no key places
fails `--render`, `--write` and `--check`. Each block sits right after its section's `Source:` line, *beside* the
hand-written entries, which stay until the orchestrator's commit deletes them. 13 rows, 7 blocks.

Bullet format: `- **STATUS (DECISION LINK):** NOTE Spellings: WITNESSES; parser: IDS. Row ID.` A D-id links to
`design-decisions.md` (D-rows have no anchor); a named section to its anchor, its id as the link text.

## What the generated entries lose, across all families

- **The shape in words.** A row has no field for a description of what it rejects: an open row shows its note, a
  closed row shows only its decision link. Every closed entry below loses the hand-written description and the
  reason sentence (*Plain `x` already spells an exact number*); a reader has to follow the link.
- **Bare words.** Witnesses are whole sentences (`zolamalrawal vayebel.`); the page wrote the word (`zolamalrawal`).
- **Advice.** *Resume the person instead (`theyomazozor`, `hewuhothazozor`)*, *Your own view needs no holder* and
  links to other pages have no field.

What the generated entries add: the row id, every witness (the twelve discourse words, `uem` / `uom` included), and the
parser outcome per witness (`stackedHookResume` for `uor`, which the page files under `hookDiscourseStack`).

## join-relations (Restrictors)

- Generated: `- **open:** /w/ is never a phrase-list item, so there is no package to name. Spellings: zazozon wan
  vowurol., zugedal wan.; parser: no word. Row reserved.wJoinRelation.`
- Hand-written: `- **open:** **-n** on /w/ (wan, …). /w/ is never a phrase-list item, so there is no package to name.
  (/h/…-n is join-relations.)`
- Hand only: the shape (*-n on /w/*), the pointer to join-relations for `/h/…-n`. Generated only: the parser says
  *no word*; two witnesses.
- Not migrated: `/th/`…-n under Joins (J1 in `u1-unassigned.md`): no row exists, so it stays hand-written.

## discourse-hooks (Hooks — in-clause)

- Generated 1: `**open:** Extra-noun point-back … (For example, anyway? In fact, as I said?). Spellings: aor / aer /
  uor zazozon vowurol.; parser: hookDiscourseStack, stackedHookResume. Row reserved.discourseStackedR.`
- Hand-written 1: `**open:** stacked -r at the front of a sentence (aor …, aer …, uor …). [same note] Parser:
  hookDiscourseStack.`
- Hand only: the shape (*stacked -r at the front of a sentence*). Generated only: `uor` gives `stackedHookResume`.
- Generated 2: `**open:** Toward, out of, through and against give no guessable sentence-to-sentence glue. Spellings:
  the twelve words before zalazun vezuvel.; parser: hookDiscourseStack. Row reserved.discourseZoneHooks.`
- Hand-written 2: `**open:** discourse oel / ual / uel / uol (and -m / -n) at the front of a sentence. [same note] (guesses
  range from Alternatively to Apart from that). The parser rejects them.`
- Hand only: the shape, the range of guesses. Generated only: all twelve spellings and the id.
- Not migrated: the hand-written entry between them (stacked `aer` right after a phrase and before the verb) has no row
  and stays.

## holder (Role pointers, Tag pronouns, Pronouns and plurality)

- Role pointers, generated: two bullets, `**closed (pointers in a seam):** Spellings: zalazun theyomwuzer vudurul.;
  parser: holderSeamW. Row reserved.holderSeamPointer.` and the same with `zalazun howuhethwuzer vudurul.`, parser
  *no word*, row `reserved.holderSeamPointer.lateral`.
- Hand-written: one bullet: *a role pointer in a holder seam or as a viewpoint lateral's facing anchor (theyomwuzer,
  howuhethwuzer). Resume the person instead (theyomazozor, hewuhothazozor). Parser: holderSeamW, no word.*
- Hand only: the shape, the advice. Generated only: which spelling gives which outcome (two rows, two bullets).
- Tag pronouns, generated: `**closed (D-56):** Spellings: zalazun theyomwar vudurul.; parser: holderSeamW. Row
  reserved.holderSeamTag.` Hand-written: `**closed (D-56):** a tag in a holder seam (theyomwar). Parser: holderSeamW.`
  Hand only: the shape.
- Pronouns and plurality, generated: `**closed (D-68):** Spellings: zalazun theyomuwen vudurul., zalazun theyomuwenx
  vudurul.; parser: holderSeamSpeaker. Row reserved.holderSeamSpeaker.` Hand-written adds the shape (*the speaker in a
  holder seam*) and *Your own view needs no holder*.

## numeric-prefixes (Numbers — numeric prefixes, Hooked joins)

- `numeric.rootFirst` (closed D-58), `numeric.seamLx` (closed D-57): generated has the decision, the witness and *no
  word*; hand-written also has the shape (*a root, then -l / -m, then a number body*; *lx after a number body*) and the
  reason (*The kind goes last…*; *Plain x already spells an exact number*).
- `numeric.seamNxRx`, `numeric.oneVowelStem`, `numeric.nesting` (open): the generated note is the hand-written reason;
  hand only: the shape (*nx / rx after a number body*; *a number body, x or mx, then one vowel and an ending*; the list
  of nestings: label reach, ability, inside a hook prefix, a role-compound stem).
- `numeric.joinAfterSeam` (closed `#hooked-joins`) goes under Hooked joins. Hand-written: *a number body or a
  role-compound stem before x + a join (zragexual, zwazuduyexual). Parser: no word.* The row covers only the number
  body (`zragexual`); the role-compound half (`zwazuduyexual`) has no row and would be lost if the whole bullet is
  replaced.
- Not migrated: the table of seven open cells (`+e0xROOT` …): the parser accepts all seven today
  (`m5-numeric-prefixes.md`), so they have no rejection row and stay hand-written.

## Blocker for the replacing commit

`numeric.rootFirst`, `numeric.seamLx`, `numeric.seamNxRx`, `numeric.oneVowelStem` and `numeric.nesting` cite
`unassigned-reserved.md#numeric-prefixes` with quotes taken from the hand-written bullets. Deleting those bullets
breaks their cite quotes (`grammar-rows --check`); quoting the generated text instead would be circular. Those rows
should drop the cite (a closed row's decision and an open row's note stand in its place); the `numeric-prefixes|*`
placement key keeps them in the same section either way.
