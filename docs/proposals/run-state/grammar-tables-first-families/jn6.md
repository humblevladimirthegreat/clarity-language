# JN6: list verb rows (P7)

Rows in `src/grammar/joins/list-verbs.ts`: `token.listVerb` (class `lexReading:listVerb`), and the set row `overlay.listVerb.v` over `overlay.listVerb` (`eachMember`, the ten `overlay.*.v` ids, class `overlay:list_verb:v`), with `memberEnglish` from the page's table. `list-verbs.md` is judged: 7 absolutes, 4 backed, 3 noise, 0 pending.

`joins/relations.ts`: `at: ["hosted"]` on the four `boundJoinTail` placement rows (the hosted `/b/` site, S1 position 15); no row there is live.

## Differences (page against engine)

### List verbs (`list-verbs.md#list-verbs`)

1. Page: "For an associative group (*Alazun and company*), put noun `-x` on the object as usual … `-x` on the verb itself is collective: one shared act." The parser rejects `-x` on a list verb, reading it as a join word with `-x`:
   `node scripts/parse.mjs --check-lexicon 'zazozon daledel vanx.'` → `ERROR vanx: a join takes -x after -r on /z/ /d/ /b/ (`zarx`, some ones), or on /v/ for one shared act (`varx`) — joins.md#unspecified-member-r-phrase`. (`zazozon dalazunx van.` parses.)
2. Not a conflict, noted: page: "What the act is done to is the verb's object, one `/d/` phrase". The parser takes a list verb with no object: `node scripts/parse.mjs --check-lexicon 'zazozon van.'` → `z-Azozon | v-includes`. No row states the object.

## Fields

- **Render, `memberEnglish` on an overlay set:** `slotForms` (`render.ts`) takes an overlay set's English from the lexicon inventory (`lexicon-overlays.csv` gloss: `choose`, `starts-with`, …) and never reads `memberEnglish`, so the page table's English given here is checked (members) but not shown. Nothing missing for the rows themselves.
- No field holds the list verb's object (a `/d/` partner the parser does not require); not needed to state today's engine.

## Predicates kept

None. The reading comes from `classify.ts:140` (`overlay.kind === "list_verb"`), a lexicon overlay lookup the set row names.
