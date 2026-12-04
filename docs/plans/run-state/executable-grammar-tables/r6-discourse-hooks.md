# R6: discourse-hooks.ts refit (P5b)

## Rows before and after

Before: 26 rows, all written out: `sentence.leftEdge.Hook`, `sentence.hookUnit.Hook`, `hookDiscourseStack`,
`sameRoleSides`, 16 `hook.*`, 6 `unruled` `-n` hooks.

After: 22 written rows, 29 once expanded (`grammar-rows --check`: 29 rows, 0 findings).

- `sentence.leftEdge.Hook`: one template with the combinators,
  `((call | w* hook)* polar (call | w* hook)* | (call | w* hook)* act{0,2} (w* hook)*) body`, where a call is a `/y/`
  word except a turn, stance or polar word, an act is a `closed.turn` or `closed.stance` word or `yem`, and the polar
  word excludes `yem`. Three cites (turn marker either side; a second hook; before a linker). 8 more accept and 6
  reject witnesses (polar before or after an act, two polars, three acts, a call after an act, `w` before a call).
  The six member `differ` pairs of the old `hook.am` / `om` / `aol` / `aom` / `ael` / `aem` rows moved here (the
  job comes from the member), since a set row's witnesses cannot name a second member.
- `sentence.hookUnit.SecondHook` (new): the second hook after a clause join, class `detail:hook`, key
  `hookJob:clause`, cite *A hook later in the body is an in-clause hook.* Kept predicate `hookJob`, as on
  `sentence.hookUnit.Hook`.
- `hook` (set row, `eachMember` over `closed.discourseHook`, `job: "fromMember"`, reach `none`, kept): gives
  `hook.al` `am` `ol` `om` `aol` `aom` `ael` `aem`, with six cites. Written out under their member ids:
  `hook.el` `em` `ur` (withdraw), `ul` `um` (`excepted`), `ar` `or` `er` (kept): reach `priorSentence` and
  `reads.to: "sentenceBefore"` (the reader's `discourseTo`: any `-r` hook and `el` `em` `ul` `um` take
  `previousSentence`). Member ids are as before, so `hookJobs` (translate-rows.ts) reads the same sets.
- `reserved.discourseStackedR` (H1) and `reserved.discourseZoneHooks` (H2, with `uem` and `uom`): open, rejection
  `hookDiscourseStack`, U1's notes and witnesses. `hookDiscourseStack` keeps its witnesses too.
- `hookDiscourseStack`, `sameRoleSides`, the six `unruled` rows: unchanged.

## Differences, page vs engine (rows follow the engine)

1. *the hook comes after any vocatives and interjections* (`#discourse-placements` table) and *the call comes first,
   then the discourse hook*: `al yazozon zalazun vowurol.` and `yazozon al yazozon el zalazun vowurol.` parse.
2. `uor` at the front: the page (and `unassigned-reserved.md`) names `hookDiscourseStack`; the parser raises
   `stackedHookResume` (`uor zazozon vowurol.`). Kept as the engine has it, on both rows.
3. As in `p3-rows.md` § discourse-hooks.ts: a second hook after a join (now its own row) is read in-clause
   (`zazozon vowurol xam al el zalazun vezuvel.` → `detail hook hookJob:clause el`), while at the front `al el …`
   gives two discourse links; the page states a second hook only at a sentence's opening.

## Rules that fit no row, and fields still missing

- The `-n` hooks (`an` … `aen`) are accepted in the left-edge hook position but are not in `closed.discourseHook`;
  the template's hook slot names only the set (no set or slot field picks out *a hook on `-n`*: `Letter` has no hook).
- `Slot` has no field for *an act word*: written as `closed.turn` | `closed.stance` | `closed.polar` root `yem`
  (`yem` is in the polar set; `yem yal …` parses, `yaol yal …` does not).
- The left-edge template is descriptive: no engine or check runs it (render.ts only).
- `hookUnit` reads `job: "fromMember"`, but a later clause's hook's `to` depends on the member (`reads.to` is per
  row); the set row cannot say it either for the eight members written out.
- A set row's `differ` pairs cannot name a second member, so member-against-member pairs sit on the left-edge row.
- The reservation rows have no cite: an open row with only a note has no site (`rowSite`), so `page-readers` places
  them nowhere.

Kept as code: `hookJob` (2 rows), `excepted` (2 rows).
