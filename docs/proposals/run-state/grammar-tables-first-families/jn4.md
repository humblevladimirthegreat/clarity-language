# JN4: universals-domains.md, join-limits.md, named-phrases.md

Rows in `src/grammar/joins/universals.ts`. Differences are logged under the H3 that teaches them; none is acted on.
Forms checked 2026-12-03 with `node scripts/parse.mjs --check-lexicon`.

## universals-domains.md

### Every kind {#universals-domains-generics}

- **`pluralKindAfterUniversal` covers `ue` too.** The page teaches *the kind word after the `ua` join takes no `-x`*;
  the parser tests `KIND_SERIES` (`ua ue`), so `zuel gogozelx vezuvel.` → `ERROR zuel gogozelx: the kind word after a
  universal join …`. The `ue` half is taught nowhere on this page (set-joins.md does not state it either). Row follows
  the engine (`parser.KIND_SERIES`).

### The kind itself (`zuan`) {#kind-reference}

- **Verb `-x` after `zuan`.** Page: *Because the kind is one individual, its verb and adjectives stay singular, and the
  kind word takes no `-x`.* Repro: `node scripts/parse.mjs 'zuan gogozel vezuvelx.'` → `[z-the-kind | g-cat] |
  v-sleep-x` (accepted). The kind word's `-x` is rejected (`pluralKindAfterUniversal`). Verdict: `prose.pending`.
- **`reading:kind` is never read** (M7b Difference 2, rechecked): `zuan gedozel gedozem.` traces `reading.kind`, and no
  reader site emits the `reading:kind` key (`classes.ts` has the row; the reader gives the `joinSeries:ua` binder and
  `shared:kind`). The row `reading.kind` names the key as `constructionKey` gives it.

### Bound tags {#bound-tags}

- **`zuan` + a tag `-n` parses.** `zuan gogozel zwan gedozem.` → `[[z-the-kind | g-cat] | z-tag.A.name] |
  g-obsolescence`: the fence test is `ua` not on `-n`, or `u`. The page names only `zual`, `zuam`, `zul` as binding,
  so this agrees; logged because no sentence says what a tag after `zuan` is.

## join-limits.md

### Allowed joins by role letter {#allowed-joins-by-pos}

- No difference. `stanceJoinNamed` is the one id; the ending rules the table restates (`stackedJoinResume`,
  `joinPlural`) and the `/w/` rows (`joinDetail`, `unpickedJoin`) are anchored on other pages, and their sentences
  here are judged noise as restatements.

### Constraints

- *Several manner words under `/h/` or `/w/` take no join.* `zazozon vowurol hadurom halozum hal.` →
  `z-Azozon | v-walk | h-haste | h-quietude | h-only-when`: the trailing `hal` reads as the restrictor *only when*, so
  no join reading arises. Judged noise (advice); logged in case the sitting wants a row.

## named-phrases.md

### A set phrase as one name (`-n`) {#named-phrase-n}

- **Named list has no id and no reading** (M7b Difference 3, rechecked): `zobodel zubudal zan vowurol.` →
  `NAME[z-bread | z-butter | z-and] | v-walk`; the `NAME[…]` mark is the gloss's only (`gloss-structure.ts`), the
  trace is `join.a` as for `zal`, and the reader gives a plain list. No row is possible without an id. `zan vezuvel.`
  → `NAME[z-none] | v-sleep` (standalone `zan`, *null*, also glossed as a name).

## Fields

- **Plural `-x` on a slot** (`pluralKindAfterUniversal`): the parser reads `word.plural`; no `Slot` field names it
  (`endings` holds the ending before the `-x`). The row keeps the predicate `enforceShared`.
- **Partner = the list's join word** for a slot at `afterListJoin` (`pluralKindAfterUniversal`, `tagConstantBound`,
  `tagNegatedEvery`, `shared.kind`): written as a `before` partner, which is exact only for the first shared word.
- **Quantifier fences** (`ua` not on `-n`, or `u`; `isQuantifierFence`, resolve.ts, and inline in `enforceFenceTag`):
  no set; `tagConstantBound`'s partner names `ua` only, the predicate holds the rest.
- **The previous list part's join and this part's item count** (`tagNegatedEvery`): no field.
- **Tag pronoun as a word kind**: `WORD_KINDS` has no `tag`, so the bound-tag rows name no slot.
- **Resolve state as a condition** (`tagBoundExpired`, `tagBoundRebind`: bound by a fence and still live): no field;
  scope `talk` goes only on a partner or count, which these rows cannot state. Predicate `enforceBindings` kept.
- **Name reading of a list on `-n`** (named-phrases.md): no id, no field.
