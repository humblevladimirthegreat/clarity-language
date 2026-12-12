---
{
  "epic": "prose-in-step.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
The section stamp, as designed in `prose-in-step.md#stamp`: each generated row block gains a stamp of its rows' rule-bearing content, the build fails a block whose rows no longer match it, and one command confirms a section after its prose and summary are edited or read.

Code: `src/grammar/render.ts` (the block and the one line the render keeps), `src/grammar/check.ts` or a file beside it (the canonical dump and the hash), `scripts/grammar-rows.ts` (the check, the confirm command, the flag that lists confirms with no prose change). Pages: every grammar page with a row block gains its first stamp from one `--write`, committed alone.

## Definition of Done

- A canonical dump of a row's rule-bearing fields and witnesses exists, and a test shows that a change to a cite, a note or the block's format leaves its hash unchanged while a change to a template, a reach, a reading or a witness changes it.
- Every generated row block on a grammar page carries one stamp line, written by one `--write` whose commit holds nothing else.
- `npm run grammar-rows` fails a block whose rows hash to something other than its stamp, and its message names the page and section, each changed row with the fields that differ, the sentences those rows quote, and the section's agent summary.
- One command confirms a named section: it prints the same comparison and writes the new stamp.
- The stamp line says whether the section's prose and summary changed since the last stamp, and one flag of `grammar-rows` lists every section whose last confirm changed neither, with who confirmed it.
- `npm run grammar-rows -- --render --write` keeps a stamp line as it finds it and still rewrites the rest of the block.
- A test changes one row's template in a fixture and shows the failure, then the confirm, then a clean check.
- `docs/meta/grammar-tables.md` states the stamp, the confirm command and the flag, and its section on changing a family with rows names the confirm as a step; the rebase rule for generated blocks in `docs/meta/procedures/conducting.md` says a stamp conflict is settled by confirming again.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
