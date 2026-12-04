# Pilot: discourse-hooks

Unit L2 of `checkable-section-rules.md`, phase 1. Page: `docs/grammar/intermediate/discourse-hooks.md`. No page was edited.

All check-lexicon witnesses ran in one batch (`node scripts/parse.mjs --check-lexicon …`, 49 inputs, plus a second batch of 23 for the first screenful and the ending probes). Readings: `npm run -s reading -- '<text>'`, batched in one loop.

## Opening a sentence with a hook {#discourse}

```md
<!-- Section:
forms: series:discourse-hook ending l|m|r (al ol el ul, am om em um, ar or er ur)
shape: hook-vowel (a|o|e|u) + l|m|r
slot: sentence front, before the body
partner: clause body; optional
default: none
when-unsure: al / el
reach: sentence
never-with: none
contrasts: al~am, ol~om, el~em, ul~um, el~er, al~ar, ol~or
near:
  - "anyway": er, not el
  - "back to a person or thing": xazozor (topic return), not er
notes: `er …` leaves the topic set by an `/x/` opener alone, so the full return is `er xazozor …`: `er xazozor vowurol.`
-->
```

Witnesses:

- accept, `al zazozon vowurol.`, forms, yes, `additionally | z-Azozon | v-walk`
- accept, `ol zazozon vowurol.`, forms, yes, `in.other.words | …`
- accept, `el zazozon vowurol.`, forms, yes, `instead | …`
- accept, `ul zazozon vowurol.`, forms, yes, `except | …`
- accept, `am zazozon vowurol.`, forms, yes, `additionally.open | …`
- accept, `om zazozon vowurol.`, forms, yes, `in.other.words.open | …`
- accept, `em zazozon vowurol.`, forms, yes, `instead.open | …`
- accept, `um zazozon vowurol.`, forms, yes, `except.open | …`
- accept, `er zazozon vowurol.`, forms, yes, `anyway | …`
- accept, `or zazozon vowurol.`, forms, yes, `as.I.said | …`
- accept, `ar zalazun vezuvel.`, forms, yes, `going.back.to.that | …`
- accept, `ur zalazun vezuvel.`, forms, yes, `never.mind.that | …`
- differ, `al zazozon vowurol.` ≢ `am zazozon vowurol.`, contrasts, yes (vacuous: the readings differ only in `link discourse edge:hook "al"` vs `"am"`; see finding F4)
- differ, `el zazozon vowurol.` ≢ `er zazozon vowurol.`, contrasts, yes (same caveat)
- differ, `al zazozon vowurol.` ≢ `ar zalazun vezuvel.`, contrasts, yes (same caveat)
- accept, `er xazozor vowurol.`, notes, yes, `anyway | x-←Azozon | v-walk`
- not kept (shape mutation, -n ending): `an zazozon vowurol.` parses as `additionally.named | …`; `on` / `en` / `un` parse with a bare gloss (`on | z-Azozon | v-walk`). The page makes no claim on `-n`, so this is finding F2, not a divergence.
- not kept (partner mutation): `al.` parses as `additionally`; the partner is optional, so the field says so.

Clauses → fields:

1. discourse hook = a hook at the front of a sentence that ties it to what was said before → slot (added)
2. `-l`: `al` *Additionally* … → forms
3. `-m` = one of several you could say … → forms (+ shape)
4. `-r` = points back to an earlier stretch … → forms (+ shape)
5. `el …` replaces the last claim → contrasts (el~er)
6. `er …` leaves the side topic standing and the topic alone → full return `er xazozor …` → notes
7. Back to a person or thing → topic return (`xazozor`) → near

Notes: 1 of 7.

## Opening a sentence with stacked hooks {#stacked-discourse}

```md
<!-- Section:
forms: series:discourse-hook two-vowel (aol ael aem aom)
shape: (ao|ae) + l|m
slot: sentence front, before the body
partner: clause body; optional
default: none
when-unsure: aol
reach: sentence
never-with: none
contrasts: al~ael, al~aol, ael~aol, ael~aem, aol~aom
near:
  - "next", "by the way", "on the contrary": a linker (closed:linker), not a two-vowel hook
  - "such as" inside a clause: am
notes: only[series:hook-two-vowel: aol, ael, aem, aom] `◻ zalazun vezuvel.`; with `/b/` right after, the hook is no discourse hook: `aol zalazun vezuvel.` ≢ `aol bazozon zalazun vezuvel.`
-->
```

Witnesses:

- accept, `aol zalazun vezuvel.`, forms, yes, `in.fact | z-Alazun | v-sleep`
- accept, `ael zalazun vezuvel.`, forms, yes, `for.example | …`
- accept, `aem zalazun vezuvel.`, forms, yes, `for.example.open | …`
- accept, `aom zalazun vezuvel.`, forms, yes, `in.fact.open | …`
- differ, `aol zalazun vezuvel.` ≢ `ael zalazun vezuvel.`, contrasts, yes (vacuous, F4)
- differ, `aol zalazun vezuvel.` ≢ `aol bazozon zalazun vezuvel.`, notes, yes, `[using | b-Azozon] | z-Alazun | v-sleep`
- reject (set claim), `oel zalazun vezuvel.`, expected `#stacked-discourse`, notes, holds as a reject but → `hooks.md#discourse-hooks` (finding F1)
- reject (set claim), `ual …`, `uel …`, `uol …`, `oem …`, `uam …`, `aor …`, `aer …`: same as `oel`, all → `hooks.md#discourse-hooks`
- reject (set claim), `aon zalazun vezuvel.`: no, parses as `aon | z-Alazun | v-sleep` → divergence D1
- reject (set claim), `aen zalazun vezuvel.`: no, parses as `aen | z-Alazun | v-sleep` → divergence D1
- accept, `zuvayal am zalazun vowurol.`, near (no field derives it), yes, `z-family | including.open | z-Alazun | v-walk`

Clauses → fields:

1. two-vowel hook at the front, no `/b/` right after; `aol …` = *In fact* (cue) → forms + slot; the `/b/` condition → notes
2. `ael …` = *For example* (cue) → forms
3. With `-m`: `aem …`, `aom …` → forms + shape
4. No other two-vowel hook opens a sentence: *next* … → a linker → notes (set claim) + near
5. `al …` adds a separate point → contrasts
6. `ael …` gives an instance → contrasts
7. `aol …` goes further → contrasts
8. Inside a clause, *such as* = `am` → near

Notes: 2 of 8 (clauses 1 in part, and 4).

## Other places these hooks can sit {#discourse-placements}

```md
<!-- Section:
forms: series:discourse-hook (as in #discourse and #stacked-discourse)
shape: none
slot: HOOK BODY; HOOK yal BODY (after vocatives and interjections); … JOIN HOOK BODY (after a clause /x/ join); HOOK LINKER BODY
partner: clause body; optional
default: yal (implied before the body)
when-unsure: HOOK BODY
reach: the linker and the rest of the sentence, in HOOK LINKER BODY
never-with: a second discourse hook
contrasts: none
near:
  - "packaging a list": prefixed joins zal / zam / val, not a hook
notes: ⚠`al xahom zalazun vezuvel.` (one connective is enough: plain `al …` or `xahom …`); after a written turn marker a hook in the body is in-clause: `yal zazozon al zalazun vowurol.` ≢ `yazozon al zalazun vowurol.`
-->
```

Witnesses:

- accept, `al zalazun vowurol.`, slot, yes
- accept, `yazozon al zalazun vowurol.`, slot, yes, `y-Azozon | additionally | z-Alazun | v-walk`
- accept, `al yal zalazun vowurol.`, slot, yes, `additionally | y-statement | z-Alazun | v-walk`
- accept, `zazozon vowurol xam al zalazun vezuvel.`, slot, yes, `[z-Azozon | v-walk | x-and.open | additionally | z-Alazun | v-sleep]`
- accept, `al xahom zalazun vezuvel.`, slot, yes, `additionally | x-therefore | z-Alazun | v-sleep`
- same, `al yal zalazun vowurol.` ≡ `al zalazun vowurol.`, default: no → divergence D4
- reject (slot mutation, hook before the vocative), `al yazozon zalazun vowurol.`: no, parses as `additionally | y-Azozon | z-Alazun | v-walk` → divergence D2
- reject (slot mutation, hook before the join), `zazozon vowurol al xam zalazun vezuvel.`: no, parses as `[… | including | x-and.open | …]` → divergence D3
- reject (never-with), `al el zalazun vowurol.`: no → known K1
- reject (never-with), `er al zalazun vowurol.`, `aol al zalazun vezuvel.`: no, the second hook reads as in-clause `including` → filed under K1
- prefer, `al xahom zalazun vezuvel.`, notes, yes (parses)
- differ, `yal zazozon al zalazun vowurol.` ≢ `yazozon al zalazun vowurol.`, notes, yes (`detail hook hookJob:clause al` vs `link discourse edge:hook "al"`)
- `yal al zalazun vowurol.` parses as `y-statement | including | z-Alazun | v-walk` → known K2 (no witness kept)

Clauses → fields:

1. a discourse hook keeps its spellings and vowel meanings in four placements → forms + slot
2. `HOOK BODY` before a default-statement body (implied `yal`; Beginner placement) → slot + default
3. `HOOK yal BODY` before a written turn marker, after vocatives and interjections → slot
4. `… JOIN HOOK BODY` after a clause `/x/` join, before the body (`A xam al B`) → slot
5. `HOOK LINKER BODY` before an `/x/` linker, applying to linker and rest together → slot + reach
6. One connective enough → plain `al …` or `xahom …` → notes (⚠)
7. A sentence opening takes only one discourse hook, no chaining → never-with
8. After a written turn marker, a hook inside the body is in-clause → notes (≢)
9. Packaging a list = prefixed joins (`zal` / `zam` / `val`) → near

Notes: 2 of 9.

## Fields

Clauses: 24; in `notes:` 5 (21%), counting clause 1 of #stacked-discourse, which splits between forms and notes.

Used (blocks with a value other than `none`, of 3):

| Field | Blocks | Witnesses derived |
|-------|--------|-------------------|
| forms | 3 | 16 accept |
| shape | 2 | the closed-ending rejects; none written (F2) |
| partner | 3 | none: optional everywhere (`al.` parses) |
| default | 1 | 1 same (fails, D4) |
| when-unsure | 3 | none |
| reach | 2 | none (scope is a meaning claim) |
| never-with | 1 | 3 reject (all fail, K1) |
| contrasts | 2 | 4 differ written (12 pairs listed), all vacuous (F4) |
| near | 3 | none (free text) |
| notes | 3 | 1 accept, 2 differ, 1 prefer, 1 set claim (10 rejects: 8 hold with another anchor, 2 fail) |

Added:

- **`slot:`** where the construction sits in the sentence, as a list of templates. It recurs in all three blocks and no draft field fits (`reach` is scope, `partner` is what it needs). Derives one `accept` per template from the section's example, and one `reject` per mutation that moves the form out of its slot (before a vocative, before the join). Both slot mutations on this page fail (D2, D3).

Witnesses no field derives (kept in `notes:` or from `near:`): `er xazozor vowurol.` (accept); `aol zalazun vezuvel.` ≢ `aol bazozon zalazun vezuvel.`; the set claim on two-vowel openers; ⚠`al xahom zalazun vezuvel.`; `yal zazozon al zalazun vowurol.` ≢ `yazozon al zalazun vowurol.`; `zuvayal am zalazun vowurol.` (accept, from a `near:` cue).

## Divergences

New: 4. Known: 2.

### D1 `aon` / `aen` open a sentence {#stacked-discourse}

- Page: "No other two-vowel hook opens a sentence: for *next*, *by the way*, and *on the contrary*, use a linker."
- Reproduction: `node scripts/parse.mjs --check-lexicon 'aon zalazun vezuvel.' 'aen zalazun vezuvel.'` → `aon | z-Alazun | v-sleep`, `aen | z-Alazun | v-sleep` (bare glosses). The other two-vowel spellings (`oel ual uel uol oem uam aor aer`) are rejected.
- Options: the page allows `aon` / `aen` at the front (and a page teaches a reading); the parser rejects them like `oel`.
- **Recommendation:** the parser rejects them with the `#stacked-discourse` anchor; the bare gloss shows no reading exists. Confidence: high.

### D2 A hook before a vocative {#discourse-placements}

- Page: "`HOOK yal BODY` … the hook comes after any vocatives and interjections"; "When the sentence starts with a call to someone, the call comes first, then the discourse hook, then the body."
- Reproduction: `node scripts/parse.mjs --check-lexicon 'al yazozon zalazun vowurol.'` → `additionally | y-Azozon | z-Alazun | v-walk`. Its reading equals that of `yazozon al zalazun vowurol.` (`frame call … / link discourse edge:hook "al"`).
- Options: the page allows either order (vocative first as the default); the parser rejects the hook before the vocative.
- **Recommendation:** the page allows both orders and keeps vocative-first as the default, since the reading is the same and a second way to say it costs nothing. Confidence: medium.

### D3 A hook before the clause join {#discourse-placements}

- Page: "On a later clause in a clause `/x/` join, the hook goes right after the join, before that clause's body."
- Reproduction: `node scripts/parse.mjs --check-lexicon 'zazozon vowurol al xam zalazun vezuvel.'` → `[z-Azozon | v-walk | including | x-and.open | z-Alazun | v-sleep]`: an in-clause *including* with nothing on its right.
- Options: the page allows it (and teaches what the dangling *including* means); the parser rejects an in-clause hook with no item on its right.
- **Recommendation:** the parser rejects it, with the `#discourse-placements` anchor; it is the mirror of K2 (an in-clause hook with nothing on its left), so rule both together. Confidence: medium.

### D4 Written `yal` and implied `yal` read differently {#discourse-placements}

- Page: "`al yal zalazun vowurol` is `al zalazun vowurol` with its `yal` written out."
- Reproduction: `npm run -s reading -- 'al yal zalazun vowurol.'` → `frame force edge:force "yal"` / `claim verb vowurol …` / `link discourse edge:hook "al"`; `npm run -s reading -- 'al zalazun vowurol.'` → the same without the `frame force` line.
- Options: the readings match (the interpreter writes the implied default force, or the `same` comparison treats a missing force as `yal`); the page says the two differ.
- **Recommendation:** the `same` check (or the interpreter) treats an absent force as the implied `yal`; the page's claim is the design. Confidence: medium. This likely recurs on every page that states an implied `yal`, so the checker unit should settle it before the sweep.

### K1 A second discourse hook {#discourse-placements}

Known: newcomer-rewrite-leftovers.md, P19 *Allow the second hook*

- Page: "A sentence opening takes only one discourse hook; you cannot chain them the way you chain in-clause hooks."
- Reproduction: `node scripts/parse.mjs --check-lexicon 'al el zalazun vowurol.' 'er al zalazun vowurol.' 'aol al zalazun vezuvel.'` → `additionally | instead | z-Alazun | v-walk`; `anyway | including | z-Alazun | v-walk`; `in.fact | including | z-Alazun | v-sleep`. Note the last two read the second hook as in-clause *including* with nothing on its left (the K2 shape), while `al el` reads two discourse hooks.
- Options: the page allows a second hook; the parser rejects it.
- **Recommendation:** as the leftovers item; the `er al` / `aol al` readings belong to the same ruling. Confidence: low (ruling already open).

### K2 A hook right after a written turn marker {#discourse-placements}

Known: newcomer-rewrite-leftovers.md, P19 (in-clause *including* with nothing on its left)

- Page: "After a written turn marker, a hook inside the body is an in-clause hook."
- Reproduction: `node scripts/parse.mjs --check-lexicon 'yal al zalazun vowurol.'` → `y-statement | including | z-Alazun | v-walk`.
- Options: the page teaches a reading for it; the parser rejects it.
- **Recommendation:** rule with D3 (the same dangling in-clause hook). Confidence: low (ruling already open).

## Findings (not divergences)

- **F1 Reject anchor names another owner.** The two-vowel front rejects carry `hooks.md#discourse-hooks`, and the message is stale: "at the front of a sentence only al el ol ul, aol and ael have a reading" (it omits `-m`, `-r`, `aem`, `aom`). Under *Wrong for this section's reason*, the witnesses would need `→ hooks.md#discourse-hooks`, or the parser's anchor moves to `discourse-hooks.md#stacked-discourse`.
- **F2 `-n` at the front.** `an zazozon vowurol.` parses as `additionally.named`, a gloss no grammar page teaches at the front (layer 3); `on` / `en` / `un` parse with a bare gloss. The page makes no claim, but a `shape: … l|m|r` field cannot derive its ending rejects until this is ruled.
- **F3 Partner optional.** `al.` and `er.` parse alone, so no discourse block can say the body is required.
- **F4 Vacuous `differ`.** Readings of two discourse hooks differ only in the literal `edge:hook "al"` vs `"am"`, so every `contrasts:` pair holds whatever the meanings. The `differ` check needs a reading that carries the hook's job, or `contrasts:` between spellings of one closed set should not count as witnesses.
- **F5 No data rows.** Discourse hooks are not in `closed-words.csv`; the only inventory is `HOOK_JOB` in `src/parse/morph-gloss-tables.ts` (glosses, no English or cue, and it holds `an`). So `forms:` cannot render the page's English (*Among other things*) or cues from data.

## Sets named

- `series:discourse-hook`: the keys of `HOOK_JOB` (`al am an ol om aol aom ael aem el em ul um ar or er ur`). A parser table holds it; no resolver names it yet.
- `series:hook-two-vowel`: every two-vowel spelling (`ao ae oe ua ue uo` × `l m n r`), the domain of "No other two-vowel hook opens a sentence". No table holds the complement; a finding for open decision 1.
- `closed:linker` (named by the *next / by the way / on the contrary → a linker* cue): exists as a `kind` of `closed-words.csv`.

## Tool calls per H3

Total 15 (14 before writing this file). Shared: 9 (brief, outlines, the proposal's block section, the page, four calls to find where hooks live as data, the gloss table). Witness batch (1 call) covered all three H3s.

| H3 | Calls (beyond shared) |
|----|-----------------------|
| #discourse | 1.5 (the first-screen batch with ending probes, half the reading loop) |
| #stacked-discourse | 0.5 (share of the main batch) |
| #discourse-placements | 2 (half the reading loop, the implied-`yal` and vocative readings) |
| writing | 2 (folder, file) |

Sizing: with the set providers known in advance, a page costs about 5 calls of setup plus 1 to 2 per H3; one batched check per page carries most of the witnesses.
