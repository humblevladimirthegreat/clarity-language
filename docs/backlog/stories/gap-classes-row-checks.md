---
{
  "epic": "engine-gap-classes.md",
  "after": [
    "grammar-follow-ups-2026-12-16"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Adds the checks that hold the grammar rows and the parser to each other, and gives the parser one test for a `bl-` word token, as `engine-gap-classes.md#row-checks` designs it.

**Why `fable`:** each row the new checks fail is settled on its row by `grammar-tables.md#settling`, a ruling the checks cannot judge, and the span change accepts a new form.

**Items** (`docs/backlog/follow-ups.md`):

- `src/grammar/joins/verbs.ts`: a two-vowel `-r` restrictor on `/w/` (`zazozon waer guzemel.`) fails as a `SentenceParseError` with no rejection id, while the same word on `/h/` (`zazozon vowurol haer.`) raises `stackedJoinResume`; the row's slots list `z d b v x g h` and leave `/w/` out, so the learner gets no message for it (found in `rulings-sakes-restrictors`).
- 2026-12-17 (`rulings-close-tables-refactor`, phase 2): seven allowed rows of `src/grammar/numeric-prefixes.ts` state `digits` and `tails` as spoken syllables, which `bodyMatches` (`src/parse/number-body.ts`) reads otherwise, so their own accept witnesses match none of their slots: `numeric.body.quasiN` (`zruwudoxewum`), `.rankWiped` (`zromowaxamahum`), `.hyperbole` and `.hyperboleMinus` (a `1` mantissa, `zrabawaxazulam`, reads as the tail `bawa` with no digit), `.magnitude` (`zrawagexolamal`), `.partsExponent` (`zrawubayazaxaram`) and `.privativeLong` (`zruwageyagexobeval`); restate each slot in the fields the parser reads (`exponent`, `digit`, the `mowa` / `bawa` tails) and add a check that each accept witness of a `numeric.body.*` row carries a body one of its slots picks out.
- 2026-12-17 (`rulings-close-tables-refactor`, phase 3): the word rows `handDepth` and `handDepth.digitless` (`src/grammar/knowing/channels.ts`) state a body on `/th/` with no `family`, so their slots also pick a stance word with a rank prefix (`throbaxezuyol`, which parses), where their site runs them on number words only; the `reading.*Scale` rows of `src/grammar/comparatives/arity.ts` state a body the same way. Say `family: ["number"]` on each slot that means a number word alone, as the partner rows do.
- 2026-12-17 (`rulings-hooks-and-joins`, phase 5): a span as a later item of a hosted list or of a hook's landmark list is rejected with `blNoHost` (`zazozon hewem blodozel bl@<Ann> bal vezuvel.`, `zazozon vowurol el bl@<Sam> bl@<Ann> bal.`, the second on `main` too), while a span as the list's first item parses (`hewem bl@<Ann> blodozel bal`); and a plain span there is read as a recipient list where a plain noun is `blListItem` (`zazozon hewem bl@<Sam> b@<Ann> bal vezuvel.`). The list loops of `joinClosesAhead`, `skipHosted`, `gListTypeAt`, `glTypeAt` (`src/parse/mark-context.ts`), `hostedListCloses` (`src/parse/enforce-word.ts`) and `boundJoinTail` (`src/parse/grammar/package-rules.ts`) take only the token `B`, never `WritingSpanB`.
- 2026-12-17 (`rulings-pages-and-data`, phase 3): two vowels with `-rth` (`daerth`, `blaerth`) fail in the word grammar with a raw error (*Expected "x" or … but "t" found*) and no rejection id, where the same vowels with `-rl` / `-rm` now fail with `standInSeries` (row `reserved.standInSeries`, `src/grammar/dependents/stand-in-vowels.ts`) and with `-rn` are taught words or `standInNamedSeries`; the word grammar could read the shape so that a row (a third ending on `reserved.standInSeries`, or `-rth` on its own reservation) gives it an id and a message.

## Definition of Done

- Every accept witness of an allowed row holds a word one of the row's slots picks out, checked by the row check, and each row it fails is settled by `grammar-tables.md#settling`, the seven `numeric.body.*` rows of the item included.
- A word row whose form also stands as a numeric prefix names its twin row in `src/grammar/numeric-prefixes.ts`, and a check holds each pair to the same slots.
- A slot whose row runs at a site of one family states that family, checked; `handDepth`, `handDepth.digitless` and the `reading.*Scale` rows say `family: ["number"]`.
- A test builds forms from slot values (role letters, endings, the restrictor and join series in each slot position) and fails on any rejection with no id; `zazozon waer guzemel.` fails with a rejection id (a `SentenceParseError` with none today).
- `daerth` and `blaerth` fail with a rejection id and its message, from a row (a third ending on `reserved.standInSeries`, or a reservation of its own), not the word grammar's raw error (`node scripts/parse.mjs --rejections`).
- One predicate names a `bl-` word token, and `joinClosesAhead`, `skipHosted`, `gListTypeAt`, `glTypeAt` (`src/parse/mark-context.ts`), `hostedListCloses` (`src/parse/enforce-word.ts`) and `boundJoinTail` (`src/parse/grammar/package-rules.ts`) use it.
- `zazozon hewem blodozel bl@<Ann> bal vezuvel.` and `zazozon vowurol el bl@<Sam> bl@<Ann> bal.` parse (`blNoHost` today), and `zazozon hewem bl@<Sam> b@<Ann> bal vezuvel.` is rejected as `blListItem`, as with a plain noun (`node scripts/parse.mjs --rejections`).
- The section that teaches a span as a `bl-` word (`spans-as-words.md`) says a span stands as any item of a hosted or landmark list, with a witness on its row.
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass.
- `npm run build` passes.
- `npm run verify -- --changed` passes.
