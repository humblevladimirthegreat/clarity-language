# Cross-hand edits (leaf C4)

Each is needed for a `cross.tsv` cite on `feelings.md#speaker-attitude`, a new anchor for the row, so the row needs a teaching witness there (`grammar-tables.md#teaching-witnesses`). Every form below parses (`parse.mjs --check-lexicon`), and each differ pair reads apart (reading probe: an attitude frame vs an adverb detail; `slot:newMember > slot:th` vs `slot:th > slot:newMember`).

## `src/grammar/clause/modifiers.ts`, row `sentence.hUnitRule.H`

Append to `accept`:

```ts
        // A speaker attitude: a feeling root on `/th/` (feelings.md#speaker-attitude).
        { text: "zazozon theguyom vowurol.", teach: true },
        { text: "zazozon tholezem vowurol.", teach: true },
        { text: "zazozon thewemum vowurol.", teach: true },
        { text: "zazozon thonumum vowurol.", teach: true },
        "zazozon thodebem vowurol.",
        { text: "zazozon heguyom vowurol.", teach: true },
```

Append to `differ`:

```ts
        ["zazozon theguyom vowurol.", "zazozon heguyom vowurol."],
```

## `src/grammar/joins/clauses.ts`, row `slot.newMember`

Append to `accept`:

```ts
        // A speaker attitude beside a first-mention noun: the earlier covers the later (feelings.md#speaker-attitude).
        { text: "dadal thevemem vumewel.", teach: true },
        { text: "thevemem dadal vumewel.", teach: true },
```

Append to `differ`:

```ts
        ["dadal thevemem vumewel.", "thevemem dadal vumewel."],
```
