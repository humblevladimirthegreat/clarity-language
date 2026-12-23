/**
 * An entry file's lines (docs/meta/knowledge-store.md#entries): `@ id`, one line of morph gloss, and an optional
 * `= English` line; `#` lines are comments and blank lines separate entries. Browser-safe: no Node APIs.
 */

/** One entry as its file writes it. */
export type EntryText = { id: string; file: string; line: number; gloss: string; english?: string };

/** The entries of one file, in order, with every line the format has no place for. */
export function parseEntries(file: string, text: string): { entries: EntryText[]; problems: string[] } {
  const entries: EntryText[] = [];
  const problems: string[] = [];
  let open: EntryText | undefined;
  const bad = (line: number, why: string): void => void problems.push(`${file}:${line}: ${why}`);
  const close = (): void => {
    if (open?.gloss) entries.push(open);
    else if (open) bad(open.line, `the entry \`${open.id}\` has no gloss line`);
    open = undefined;
  };
  text.split("\n").forEach((raw, i) => {
    const line = raw.trim();
    const at = i + 1;
    if (line.startsWith("#")) return;
    if (line === "") return close();
    if (line.startsWith("@")) {
      close();
      const id = line.slice(1).trim();
      if (!id) bad(at, "an `@` line with no id");
      open = { id, file, line: at, gloss: "" };
    } else if (!open) bad(at, `a line outside any entry: ${line}`);
    else if (line.startsWith("=")) {
      if (!open.gloss || open.english !== undefined) bad(at, "an entry has one `=` line, after its gloss");
      open.english = line.slice(1).trim();
    } else if (open.gloss) bad(at, `the entry \`${open.id}\` has a second gloss line`);
    else open.gloss = line;
  });
  close();
  return { entries, problems };
}
