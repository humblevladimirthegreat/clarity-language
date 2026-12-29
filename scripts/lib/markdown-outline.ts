/**
 * The headings of a Markdown text with their line ranges and sizes. It imports nothing, since the edit-time hook
 * (.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs) loads it on every call and must still load when the parser does not.
 */

/** A Markdown heading's section: its level, its title without a `{#id}`, and its 1-based lines down to the line before the next heading of the same or a higher level. */
export type Section = { level: number; title: string; start: number; end: number; tokens: number };

/** The headings of a Markdown text down to `maxDepth`, outside code fences, in page order. */
export function outline(text: string, maxDepth: number): Section[] {
  const lines = text.split("\n");
  const sections: Section[] = [];
  let fence: string | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fenceMatch = /^\s*(```|~~~)/.exec(line);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1]!;
      else if (fenceMatch[1] === fence) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const heading = /^(#{1,6})\s+(.*?)\s*(\{#[^}]*\})?\s*$/.exec(line);
    if (!heading) continue;
    const level = heading[1]!.length;
    if (level > maxDepth) continue;
    sections.push({ level, title: heading[2]!, start: i + 1, end: lines.length, tokens: 0 });
  }
  for (let k = 0; k < sections.length; k++) {
    const next = sections.slice(k + 1).find((s) => s.level <= sections[k]!.level);
    sections[k]!.end = next ? next.start - 1 : lines.length;
    const body = lines.slice(sections[k]!.start - 1, sections[k]!.end).join("\n");
    sections[k]!.tokens = Math.round(body.length / 4);
  }
  return sections;
}
