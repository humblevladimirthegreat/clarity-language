/**
 * The grouped view of a structural search as text lines (docs/meta/structural-search.md#where-it-runs): each heading
 * with its count, each match with its place, answer, steps and labels, then Not read and the tally. The interpreter
 * CLI's `ask --grouped` prints it. Browser-safe: no Node APIs.
 */
import { stepWords } from "./headings.js";
import type { SearchMatch, SearchResult } from "./search.js";

function matchLines(m: SearchMatch, fill: boolean): string[] {
  const place = `  sentence ${m.sentence}, turn ${m.turn}${m.speaker ? ` (${m.speaker})` : ""}: ${m.text ?? m.match.reading.id}`;
  const labels = [...m.evidenceLabels, ...m.switchLabels, m.inForce ? "in force" : "former"];
  return [
    place,
    ...(fill ? [`    answer ${m.answer.map((a) => `${a.at} = ${a.text}`).join(", ")}`] : []),
    `    steps ${m.steps.map(stepWords).join(", ") || "none"}`,
    `    labels ${labels.join("; ")}`,
  ];
}

/** Text for the grouped view: headings in order, Not read, and the counts. */
export function formatSearch(result: SearchResult): string[] {
  const fill = result.question === "fill";
  const out: string[] = [];
  if (!fill) out.push(result.any ? `yes, under: ${result.headings.map((g) => g.heading.title).join("; ")}` : "no match");
  else if (!result.any) out.push("no match");
  for (const g of result.headings) out.push(`${g.heading.title} (${g.matches.length})`, ...g.matches.flatMap((m) => matchLines(m, fill)));
  if (result.notRead.length) {
    out.push(`Not read (${result.notRead.length})`);
    for (const n of result.notRead) out.push(`  turn ${n.turn}: ${n.text}`, ...n.what.map((w) => `    ${w.split("\n")[0]}`));
  }
  const { byOwner, byHand, inForce, former } = result.tally;
  out.push(
    `by owner: ${Object.entries(byOwner).map(([k, n]) => `${k} ${n}`).join(", ") || "none"}`,
    `by hand: first-hand ${byHand.first}, by report ${byHand.report}, not stated ${byHand["not stated"]}`,
    `in force ${inForce}, former ${former}`,
  );
  return out;
}
