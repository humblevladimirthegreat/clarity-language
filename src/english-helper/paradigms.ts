/**
 * The Markdown tables the helper and the design search read: the cells of a table line, the grammar links in it, a
 * Stage cell's band, and the cheat sheets' tables as blocks of closed forms that belong together, for the design
 * search's cost (scripts/lib/design-search/cost.ts). Pure: the caller reads the pages and resolves anchors.
 */
import { BANDS, type Band } from "../lint/learning-order.js";
import { stripFormTags } from "../forms/form-tag.js";

/**
 * One table row: the sections it links (`page.md#slug`, canonical), its band (from the Stage
 * column, the lowest band a span names), and its rendered lines: every cell (`line`),
 * or only its forms and English (`lean`, empty when no form is left).
 */
export type ParadigmRow = { links: string[]; line: string; lean: string; band?: Band };

/** One cheat sheet table, under the heading it sits in. */
export type ParadigmBlock = {
  /** `cheat-sheets/x.md`. */
  sheet: string;
  /** The heading the table sits under. */
  heading: string;
  rows: ParadigmRow[];
};

/** Split a table line into its cells, on pipes outside code spans (`a|b` in backticks stays one cell). */
export function tableCells(line: string): string[] {
  line = stripFormTags(line);
  const cells: string[] = [];
  let cell = "";
  let code = false;
  for (let k = 0; k < line.length; k++) {
    const ch = line[k]!;
    if (ch === "\\" && line[k + 1] === "|") {
      cell += "|";
      k++;
    } else if (ch === "`") {
      code = !code;
      cell += ch;
    } else if (ch === "|" && !code) {
      cells.push(cell.trim());
      cell = "";
    } else cell += ch;
  }
  cells.push(cell.trim());
  // A row starts and ends with a pipe: drop the empty edges.
  if (cells[0] === "") cells.shift();
  if (cells.at(-1) === "") cells.pop();
  return cells;
}

/** `/comparatives#equatives` → `comparatives.md#equatives`; none for a link off the grammar pages. */
export function siteLink(href: string): string | undefined {
  const m = /^\/([a-z0-9-]+)(?:#([^\s)]+))?$/.exec(href);
  if (!m || m[1] === "cheat-sheets") return undefined;
  return m[2] ? `${m[1]}.md#${m[2]}` : `${m[1]}.md`;
}

/** A Stage cell (`B`, `I`, `A`, or a span such as `B / I`) → the lowest band it names. */
export function stageBand(cell: string | undefined): Band | undefined {
  const letter = /[BIA]/.exec(cell ?? "")?.[0];
  return BANDS.find((b) => b[0]!.toUpperCase() === letter);
}

/** A cell as prompt text: links keep their text, emphasis marks and HTML go. */
export function plainCell(cell: string): string {
  return cell
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/(?<![`\w])\*\*?([^*`]+)\*\*?(?![`\w])/g, "$1")
    .trim();
}

/**
 * Every table on one cheat sheet, as blocks. `canonical` maps a `page.md#id` link to the section
 * it lands in (`page.md#slug`, so a pinned old id and the heading id agree); a link it does not
 * know is kept as written. The Stage column is dropped from each line and read as the row's band.
 * `isForm` says whether a code span is Ageben; the lean line keeps only those, so notation (`o`,
 * `/ɡ/`, `w+2`) never reads as a word to copy.
 */
export function parseParadigmBlocks(
  sheet: string,
  markdown: string,
  canonical: (link: string) => string = (l) => l,
  isForm: (span: string) => boolean = () => true,
): ParadigmBlock[] {
  const blocks: ParadigmBlock[] = [];
  let heading = "";
  let fence = false;
  const lines = markdown.split("\n");
  for (let k = 0; k < lines.length; k++) {
    const line = lines[k]!;
    if (/^\s*```/.test(line)) fence = !fence;
    if (fence) continue;
    const h = /^#{1,6}\s+(.*?)\s*(?:\{#[^}]+\})?$/.exec(stripFormTags(line));
    if (h) heading = h[1]!;
    if (!line.startsWith("|") || !/^\|[\s:|-]+\|$/.test(lines[k + 1] ?? "")) continue;
    const header = tableCells(line);
    const stage = header.findIndex((c) => c.toLowerCase() === "stage");
    const rows: ParadigmRow[] = [];
    for (k += 2; k < lines.length && lines[k]!.startsWith("|"); k++) {
      const cells = tableCells(lines[k]!);
      const links = [...lines[k]!.matchAll(/\]\(([^)\s]+)\)/g)].flatMap((m) => siteLink(m[1]!) ?? []).map(canonical);
      const text = cells.filter((_, c) => c !== stage).map(plainCell).filter(Boolean);
      const forms = [...new Set(cells.flatMap((c) => [...c.matchAll(/`([^`]+)`/g)].flatMap((m) => (isForm(m[1]!) ? [`\`${m[1]}\``] : []))))];
      const english = cells.flatMap((c) => [...c.replace(/`[^`]*`/g, "").matchAll(/(?<![*\w])\*([^*]+)\*(?![*\w])/g)].map((m) => m[1]!.trim()));
      const lean = forms.length ? `- ${forms.join(" / ")}${english.length ? ` — ${english.join(" / ")}` : ""}` : "";
      const band = stage < 0 ? undefined : stageBand(cells[stage]);
      if (text.length) rows.push({ links: [...new Set(links)], line: `- ${text.join(" — ")}`, lean, ...(band ? { band } : {}) });
    }
    k--;
    if (rows.length) blocks.push({ sheet, heading, rows });
  }
  return blocks;
}
