/** Plain CSV reading and writing for the data/ files: quoted fields, a header row, one record per line. */

export function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Header row plus one line per row, `\n`-terminated; missing fields are empty. */
export function serializeCsv(headers: readonly string[], rows: readonly Record<string, unknown>[]): string {
  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escapeCsvField(String(row[h] ?? ""))).join(",")),
  ];
  return `${lines.join("\n")}\n`;
}

/** What {@link parseCsv} checks beyond the field count. */
export type ParseCsvOptions = {
  /** Columns that must be in the header and non-empty on every row. */
  requireCols?: readonly string[];
};

/**
 * Header row plus one record per non-empty line. `file` names the input in errors. Throws on a row whose field count
 * differs from the header's, and on a missing or empty `requireCols` column, naming the file and the line.
 */
export function parseCsv(content: string, file: string, options: ParseCsvOptions = {}): { headers: string[]; rows: Record<string, string>[] } {
  const lines = content
    .split(/\r?\n/)
    .map((text, index) => ({ text, line: index + 1 }))
    .filter(({ text }) => text.length > 0);
  if (lines.length === 0) {
    throw new Error(`${file}: CSV is empty`);
  }

  const headers = parseCsvLine(lines[0]!.text);
  const required = options.requireCols ?? [];
  const absent = required.filter((col) => !headers.includes(col));
  if (absent.length > 0) {
    throw new Error(`${file}: header has no required column ${absent.join(", ")}`);
  }
  const rows = lines.slice(1).map(({ text, line }) => {
    const fields = parseCsvLine(text);
    if (fields.length !== headers.length) {
      throw new Error(`${file}:${line}: ${fields.length} fields, but the header has ${headers.length}`);
    }
    const row: Record<string, string> = {};
    for (let i = 0; i < headers.length; i++) {
      row[headers[i]!] = fields[i]!;
    }
    const empty = required.filter((col) => row[col] === "");
    if (empty.length > 0) {
      throw new Error(`${file}:${line}: required column ${empty.join(", ")} is empty`);
    }
    return row;
  });
  return { headers, rows };
}

export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}
