/**
 * `--batch FILE`: many find queries over one parse of the docs. Each non-blank line of
 * FILE that does not start with `#` is `LABEL<TAB>flags…`. The flags are split shell-style,
 * but only so far: whitespace separates arguments, `'…'` quotes literally, `"…"` quotes
 * with `\"` and `\\` as the only escapes, and a backslash outside quotes is kept as it is
 * (so `\.` in an unquoted regex stays). There is no expansion of any kind. `pass.ts`
 * checks and parses each line's flags; errors here are plain, and it names FILE:LINE.
 */

/** One query line of a batch file: its 1-based line number, label, and split flags. */
export type BatchLine = { line: number; label: string; args: string[] };

/** Splits a batch line's flags into arguments; throws on an unclosed quote. */
export function splitBatchFlags(text: string): string[] {
  const out: string[] = [];
  let current = "";
  let inWord = false;
  let quote: "'" | '"' | undefined;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quote) {
      const next = text[i + 1];
      if (ch === quote) quote = undefined;
      else if (quote === '"' && ch === "\\" && (next === '"' || next === "\\")) current += text[++i];
      else current += ch;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
      inWord = true;
    } else if (/\s/.test(ch)) {
      if (inWord) out.push(current);
      current = "";
      inWord = false;
    } else {
      current += ch;
      inWord = true;
    }
  }
  if (quote) throw new Error(`unclosed ${quote} quote`);
  if (inWord) out.push(current);
  return out;
}

/** An error on one line of a batch file. */
export class BatchLineError extends Error {
  constructor(
    readonly line: number,
    message: string,
  ) {
    super(message);
  }
}

/** The query lines of a batch file, in order. Throws `BatchLineError` for a bad line or a repeated label. */
export function readBatchLines(text: string): BatchLine[] {
  const out: BatchLine[] = [];
  const seen = new Set<string>();
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    if (raw.trim() === "" || raw.trimStart().startsWith("#")) return;
    const tab = raw.indexOf("\t");
    if (tab < 0) throw new BatchLineError(line, "no tab between the label and the flags (LABEL<TAB>flags…)");
    const label = raw.slice(0, tab).trim();
    if (!label) throw new BatchLineError(line, "empty label");
    if (seen.has(label)) throw new BatchLineError(line, `label ${label} is already used`);
    seen.add(label);
    let args: string[];
    try {
      args = splitBatchFlags(raw.slice(tab + 1));
    } catch (error) {
      throw new BatchLineError(line, (error as Error).message);
    }
    if (args.length === 0) throw new BatchLineError(line, `no flags after label ${label}`);
    out.push({ line, label, args });
  });
  return out;
}
