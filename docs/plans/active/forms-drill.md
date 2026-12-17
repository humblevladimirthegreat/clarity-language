# forms-drill handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2: the Definition of Done holds; this handoff is removed in the next commit.

## Work map

- **D1** (respeller): C1, holds.
- **D2** (totality test): C1, holds.
- **D3** (`npm run forms -- --drill [SET…]`): C2, C3, holds.
- **D4** (held-back members and their row): C2, holds.
- **D5** (made-of, measured): C2, holds.
- **D6** (first full run as the baseline): C3, holds.
- **D7** (`--help`, grammar tables' tools): C3, holds.
- **D8** (`npm run engine-diff -- --diff` zero): C4, holds.
- **D9** (`npm run verify -- --changed`): C4, holds.

## Done items that hold

- **D1**, **D2**: phase 1 (`src/forms/respell.test.ts`).
- **D3**, **D4**, **D5**: `src/forms/drill.test.ts`, and the full run below.
- **D6**: the report below; `src/forms/drill-baseline.json`.
- **D7**: `npm run forms -- --help`; `docs/meta/grammar-tables.md#forms-drill` and its tools line.
- **D8**: `npm run engine-diff -- --diff`, 0 differences, phase 2.
- **D9**: `npm run verify -- --changed` and the full `npm run verify` pass, phase 2.

## Closed files

- `src/forms/parts.ts`
- `src/forms/respell.ts`
- `src/forms/corpus.ts`
- `src/forms/respell.test.ts`
- `src/forms/drill.ts`
- `src/forms/drill-sets.ts`
- `src/forms/drill.test.ts`
- `src/forms/drill-baseline.json`
- `scripts/forms.ts`
- `docs/meta/grammar-tables.md`
- `package.json`

## Clusters left

none.

## Open files

none.

## Facts

- The baseline, the first full run (`npm run forms -- --drill --save`, 2026-12-17, 67 s): 85 sets, **6 of 56 traded sets row-driven** (`overlay.attempt`, `overlay.decision`, `overlay.locative`, `overlay.mention`, `overlay.mirative`, `overlay.ofRelation`), 50 differ, 29 with no trade (fewer than two members a word spells: construction ids, kinds and English, and `overlay.sake`, whose senses stand bare in one corpus word only). Only an overlay set's trade reaches the engines (through the overlay rows the classify tables are built from); every other set differs because the engines still read the default spellings, which is the work list of stories `forms-by-id` and `forms-word-grammar`. Per set:

- `closed.discourseHook`: 347 of 384 differ; held back ar, or, er; made of words 16/16, shared with parser.EXTRA_NOUN_HOOKS, parser.HOOK_EXTRA_NOUN, parser.HOOK_FORM_CONSTRUCTIONS and 4 more
- `closed.linker`: 45 of 62 differ; made of words 8/9
- `closed.polar`: 127 of 143 differ; made of words 18/19
- `closed.pronoun`: 339 of 354 differ; made of senses 5/5
- `closed.stance`: 53 of 57 differ; made of words 7/7, shared with parser.DIRECTIVE_ACTS
- `closed.turn`: 396 of 430 differ; made of words 4/4, shared with parser.DIRECTIVE_ACTS
- `overlay.ability`: no-trade; made of none (no word spells a member)
- `overlay.attempt`: row-driven (15 texts); made of senses 3/3
- `overlay.cause`: no-trade; made of senses 1/1
- `overlay.clauseHinge`: 138 of 421 differ; made of senses 22/24, shared with parser.LINKER_ENGLISH
- `overlay.decision`: row-driven (22 texts); made of senses 3/3
- `overlay.evidential`: 32 of 369 differ; made of senses 21/21, shared with parser.LIVE_CHANNELS, parser.MEMORY_CHANNELS, parser.REPORTED_CHANNELS
- `overlay.exchange`: no-trade; made of senses 1/1
- `overlay.formerClimate`: no-trade; made of senses 1/1
- `overlay.identity`: no-trade; made of senses 1/1
- `overlay.joinRelation`: 70 of 80 differ; made of senses 10/10, shared with overlay.listVerb
- `overlay.likeness`: 18 of 84 differ; made of senses 2/2
- `overlay.listVerb`: 23 of 24 differ; made of senses 10/10, shared with overlay.joinRelation
- `overlay.locative`: row-driven (116 texts); made of senses 7/7
- `overlay.may`: 10 of 111 differ; made of senses 3/3
- `overlay.mention`: row-driven (24 texts); made of senses 2/2
- `overlay.mirative`: row-driven (34 texts); made of senses 3/3
- `overlay.notional`: 1 of 34 differ; made of senses 3/3
- `overlay.ofRelation`: row-driven (90 texts); made of senses 7/7
- `overlay.pairing`: no-trade; made of senses 1/1
- `overlay.phasal`: 3 of 65 differ; made of senses 12/12
- `overlay.plan`: 19 of 86 differ; made of senses 3/3
- `overlay.proxy`: no-trade; made of senses 1/1
- `overlay.residue`: no-trade; made of senses 1/1
- `overlay.sake`: no-trade; made of senses 1/9
- `overlay.stimulus`: no-trade; made of senses 1/1
- `overlay.unpicked`: no-trade; made of senses 1/1
- `overlay.want`: 5 of 29 differ; made of senses 3/3
- `parser.BAR_SERIES`: 475 of 561 differ; made of slot series 3/3, shared with parser.BINDER_SERIES, parser.FORCE_CONSTRUCTIONS, parser.JOIN_SERIES and 6 more
- `parser.BINDER_SERIES`: 305 of 332 differ; made of slot series 2/2, shared with parser.BAR_SERIES, parser.JOIN_JOB_STANDALONE, parser.JOIN_SERIES and 6 more
- `parser.CLEARING_LINKERS`: 10 of 13 differ; made of senses 2/2, shared with parser.LINKER_ENGLISH
- `parser.CLOSED_ENTRIES`: no-trade; made of none (no word spells a member)
- `parser.DIRECTIVE_ACTS`: 139 of 160 differ; made of words 6/6, shared with closed.stance, closed.turn
- `parser.ENDINGS`: 5281 of 6144 differ; made of slot ending 3/3, shared with parser.WORD_ENDING_CONSTRUCTIONS
- `parser.ENFORCE_TIME_HINGES`: no-trade; made of none (no word spells a member)
- `parser.EXTRA_NOUN_HOOKS`: 462 of 513 differ; made of words 20/20, shared with closed.discourseHook, parser.HOOK_EXTRA_NOUN, parser.HOOK_FORM_CONSTRUCTIONS and 3 more
- `parser.FORCE_CONSTRUCTIONS`: 1537 of 1773 differ; made of slot series 4/5, shared with parser.BAR_SERIES, parser.JOIN_JOB_STANDALONE, parser.JOIN_SERIES and 5 more
- `parser.GRADED_STANCE_KINDS`: no-trade; made of none (no word spells a member)
- `parser.HOLDER_HOST_KINDS`: no-trade; made of none (no word spells a member)
- `parser.HOOK_EXTRA_NOUN`: 538 of 598 differ; made of words 37/37, shared with closed.discourseHook, parser.EXTRA_NOUN_HOOKS, parser.HOOK_FORM_CONSTRUCTIONS and 5 more
- `parser.HOOK_FORM_CONSTRUCTIONS`: 511 of 563 differ; made of words 27/27, shared with closed.discourseHook, parser.EXTRA_NOUN_HOOKS, parser.HOOK_EXTRA_NOUN and 5 more
- `parser.HOOK_IN_CLAUSE`: 324 of 357 differ; made of words 12/12, shared with closed.discourseHook, parser.EXTRA_NOUN_HOOKS, parser.HOOK_EXTRA_NOUN and 3 more
- `parser.HOOK_JOBS`: no-trade; made of none (no word spells a member)
- `parser.JOIN_BY_POS`: 5711 of 6087 differ; made of slot pos 9/9, shared with parser.STACKED_JOIN_R_POS, parser.WORD_FAMILY_CONSTRUCTIONS, parser.WORD_PLURAL_CONSTRUCTIONS
- `parser.JOIN_JOB_STANDALONE`: 1489 of 1683 differ; made of slot series 5/5, shared with parser.BINDER_SERIES, parser.FORCE_CONSTRUCTIONS, parser.JOIN_SERIES and 6 more
- `parser.JOIN_PLURAL_CONSTRUCTIONS`: no-trade; made of none (no word spells a member)
- `parser.JOIN_SERIES`: 1995 of 2235 differ; made of slot series 10/10, shared with parser.BAR_SERIES, parser.BINDER_SERIES, parser.FORCE_CONSTRUCTIONS and 9 more
- `parser.JOIN_SERIES_CONSTRUCTIONS`: 1995 of 2235 differ; made of slot series 10/10, shared with parser.BAR_SERIES, parser.BINDER_SERIES, parser.FORCE_CONSTRUCTIONS and 9 more
- `parser.KIND_SERIES`: 236 of 273 differ; made of slot series 2/2, shared with parser.BINDER_SERIES, parser.JOIN_JOB_STANDALONE, parser.JOIN_SERIES and 3 more
- `parser.LINKER_ENGLISH`: 85 of 102 differ; made of senses 9/9, shared with overlay.clauseHinge, parser.CLEARING_LINKERS
- `parser.LIVE_CHANNELS`: 33 of 44 differ; made of senses 3/3, shared with overlay.evidential
- `parser.MEMORY_CHANNELS`: 47 of 57 differ; made of senses 3/3, shared with overlay.evidential
- `parser.NESTED_KINDS`: no-trade; made of none (no word spells a member)
- `parser.NUMBER_FEATURE_CONSTRUCTIONS`: no-trade; made of none (no word spells a member)
- `parser.PAIRING_JOINS`: no-trade; made of none (no word spells a member)
- `parser.POINT_BACK_HOOKS`: 68 of 78 differ; made of words 7/7, shared with closed.discourseHook, parser.HOOK_EXTRA_NOUN, parser.HOOK_FORM_CONSTRUCTIONS and 3 more
- `parser.POLAR_CONSTRUCTIONS`: no-trade; made of none (no word spells a member)
- `parser.RANGE_MEMBER_CONSTRUCTIONS`: 30 of 36 differ; made of words 5/5, shared with parser.HOOK_EXTRA_NOUN, parser.HOOK_FORM_CONSTRUCTIONS, parser.POINT_BACK_HOOKS
- `parser.RANK_SERIES`: 554 of 652 differ; made of slot series 4/4, shared with parser.BAR_SERIES, parser.BINDER_SERIES, parser.FORCE_CONSTRUCTIONS and 7 more
- `parser.READ_TIME_HINGES`: no-trade; made of none (no word spells a member)
- `parser.REPORTED_CHANNELS`: 128 of 139 differ; made of senses 3/3, shared with overlay.evidential
- `parser.RESOLVE_TIME_HINGES`: no-trade; made of none (no word spells a member)
- `parser.RESPECTIVELY_ENDINGS`: 87 of 95 differ; made of slot horizon 2/2
- `parser.RESTRICTOR_CONSTRUCTIONS`: no-trade; made of none (no word spells a member)
- `parser.SAKE_FEATURE_CONSTRUCTIONS`: no-trade; made of none (no word spells a member)
- `parser.SCALE_SERIES`: 473 of 568 differ; made of slot series 3/3, shared with parser.BAR_SERIES, parser.BINDER_SERIES, parser.FORCE_CONSTRUCTIONS and 7 more
- `parser.SCOPE_TIME_HINGES`: no-trade; made of none (no word spells a member)
- `parser.SEQUENCE_SERIES`: 1450 of 1579 differ; made of slot series 5/5, shared with parser.BAR_SERIES, parser.BINDER_SERIES, parser.FORCE_CONSTRUCTIONS and 8 more
- `parser.SPAN_ENDPOINT_KIND`: 799 of 890 differ; made of slot marker 12/13
- `parser.SPAN_VOWELS`: 476 of 548 differ; made of slot series 5/5, shared with parser.BAR_SERIES, parser.BINDER_SERIES, parser.JOIN_JOB_STANDALONE and 7 more
- `parser.STACKED_JOIN_R_POS`: 5642 of 6037 differ; made of slot pos 7/7, shared with parser.JOIN_BY_POS, parser.WORD_FAMILY_CONSTRUCTIONS, parser.WORD_PLURAL_CONSTRUCTIONS
- `parser.STACKED_R_EXEMPT_VOWELS`: 157 of 208 differ; made of slot series 3/3, shared with parser.JOIN_JOB_STANDALONE, parser.JOIN_SERIES, parser.JOIN_SERIES_CONSTRUCTIONS and 5 more
- `parser.STAND_IN_CONSTRUCTIONS`: 1537 of 1773 differ; made of slot series 4/4, shared with parser.BAR_SERIES, parser.FORCE_CONSTRUCTIONS, parser.JOIN_JOB_STANDALONE and 5 more
- `parser.TIME_HOOKS`: 308 of 338 differ; made of words 11/11, shared with closed.discourseHook, parser.EXTRA_NOUN_HOOKS, parser.HOOK_EXTRA_NOUN and 4 more
- `parser.TIME_JOINS`: 172 of 196 differ; made of words 8/8, shared with closed.discourseHook, parser.EXTRA_NOUN_HOOKS, parser.HOOK_EXTRA_NOUN and 4 more
- `parser.WORD_ENDING_CONSTRUCTIONS`: 5927 of 6224 differ; made of slot ending 9/9, shared with parser.ENDINGS
- `parser.WORD_FAMILY_CONSTRUCTIONS`: no-trade; made of slot pos 1/10, shared with parser.JOIN_BY_POS, parser.STACKED_JOIN_R_POS, parser.WORD_PLURAL_CONSTRUCTIONS
- `parser.WORD_PLURAL_CONSTRUCTIONS`: 5811 of 6167 differ; made of slot pos 8/8, shared with parser.JOIN_BY_POS, parser.STACKED_JOIN_R_POS, parser.WORD_FAMILY_CONSTRUCTIONS
- `parser.WORD_READING_CONSTRUCTIONS`: no-trade; made of none (no word spells a member)
- `parser.WORD_XFAMILY_CONSTRUCTIONS`: no-trade; made of none (no word spells a member)

## Decisions settled

- **What the respeller spells from** (C1), review later, ledger `forms-drill-1`.
- **Which letters a set's trade moves** (C2), review later, ledger `forms-drill-2`: the place its members are measured in (whole words, senses after a role letter, or one slot), not a stated table.
- **Where the baseline is saved** (C3), autonomous (code shape): `src/forms/drill-baseline.json`, written by `--drill --save` and read by `--drill --compare`, beside the drill it records.
