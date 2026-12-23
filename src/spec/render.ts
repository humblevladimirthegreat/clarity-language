/**
 * Ageben Spec: the glossed HTML render for reviewers who don't speak Ageben (ageben-spec.md#implementation-and-read-back).
 * One standalone page: the sentences grouped by the topic they are said under, each with its id, its Ageben,
 * its morph gloss, the author's English, and the check findings about it inline. Findings whose ids name no record (a
 * sentence the log rejected) are listed after the groups. Every text is escaped.
 */
import type { Finding, SpecRecord, SpecTopic } from "./types.js";
import { isMemberJob, memberSpelling } from "../forms/set-jobs.js";
import { defaultFormInventory } from "../forms/inventory.js";

const LEVELS: Finding["level"][] = ["fail", "warn", "note"];

/** `text` escaped for HTML element content and quoted attribute values. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot", "'": "#39" }[c]};`);
}

const topicKey = (topic: SpecTopic | undefined): string => (topic ? `${topic.root}\u0000${topic.ending}` : "");

/** The records grouped by topic, the groups in the order their first sentence comes, the records in file order. */
function groups(records: SpecRecord[]): { topic?: SpecTopic; records: SpecRecord[] }[] {
  const byKey = new Map<string, { topic?: SpecTopic; records: SpecRecord[] }>();
  for (const r of records) {
    const key = topicKey(r.topic);
    const group = byKey.get(key) ?? { ...(r.topic ? { topic: r.topic } : {}), records: [] };
    group.records.push(r);
    byKey.set(key, group);
  }
  return [...byKey.values()];
}

function findingItem(f: Finding, ownId?: string): string {
  const others = f.ids.filter((id) => id !== ownId);
  const also = others.length ? ` <span class="ids">(${others.map(escapeHtml).join(", ")})</span>` : "";
  return `<li class="finding ${f.level}"><span class="level">${f.level}</span> <code>${escapeHtml(f.check)}</code>: ${escapeHtml(f.message)}${also}</li>`;
}

function findingList(found: Finding[], ownId?: string): string {
  if (!found.length) return "";
  const sorted = [...found].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  return `<ul class="findings">${sorted.map((f) => findingItem(f, ownId)).join("")}</ul>`;
}

function sentence(r: SpecRecord, found: Finding[]): string {
  const id = escapeHtml(r.id);
  const kinds = r.kind.length ? r.kind.map(escapeHtml).join(", ") : "none";
  const english = r.english
    ? `<p class="english">${escapeHtml(r.english)}</p>`
    : `<p class="english missing">(no English given)</p>`;
  const verdict = r.trip.verdict === "ok" ? "" : `<p class="trip">round trip: ${escapeHtml(r.trip.verdict)}</p>`;
  return [
    `<section class="sentence" id="s-${id}">`,
    `<p class="head"><a class="id" href="#s-${id}">${id}</a> <span class="line">line ${r.line}</span> <span class="kind">${kinds}</span></p>`,
    `<p class="ageben" lang="x-ageben">${escapeHtml(r.trip.ageben)}</p>`,
    `<p class="gloss">${escapeHtml(r.gloss)}</p>`,
    english,
    verdict,
    findingList(found, r.id),
    `</section>`,
  ]
    .filter(Boolean)
    .join("\n");
}

const STYLE = `body{font-family:system-ui,sans-serif;max-width:60rem;margin:2rem auto;padding:0 1rem;line-height:1.4}
.sentence{border-top:1px solid #ccc;padding:.5rem 0}
.head{margin:0;color:#555;font-size:.9em}.id{font-weight:bold;font-family:monospace}.kind{font-style:italic}
.ageben{font-size:1.2em;margin:.25rem 0}.gloss{font-family:monospace;color:#333;margin:.25rem 0}
.english{margin:.25rem 0}.missing{color:#999}.trip{color:#a60}
.findings{margin:.25rem 0;padding-left:1.25rem}.level{font-weight:bold;text-transform:uppercase;font-size:.8em}
.fail .level{color:#b00}.warn .level{color:#a60}.note .level{color:#06a}.ids{color:#555}`;

/** The spec as one standalone HTML page: sentences grouped by topic, each glossed, with the findings about it inline. */
export function renderSpec(records: SpecRecord[], findings: Finding[], title = "Ageben spec"): string {
  const ids = new Set(records.map((r) => r.id));
  const about = (id: string) => findings.filter((f) => f.ids.includes(id));
  const loose = findings.filter((f) => !f.ids.some((id) => ids.has(id)));
  const counts = LEVELS.map((level) => `${findings.filter((f) => f.level === level).length} ${level}`).join(", ");
  const body = groups(records).map((g) => {
    const heading = g.topic
      // default inventory: the tree's spelling, as the report shows it
      ? `<h2>Topic <code lang="x-ageben">${escapeHtml(g.topic.root)}</code> (${escapeHtml(g.topic.gloss)}), ending <code>${escapeHtml(isMemberJob("parser.WORD_ENDING_CONSTRUCTIONS", g.topic.ending) ? memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", g.topic.ending, defaultFormInventory()) : g.topic.ending)}</code></h2>`
      : `<h2>No topic</h2>`;
    return `<section class="topic">\n${heading}\n${g.records.map((r) => sentence(r, about(r.id))).join("\n")}\n</section>`;
  });
  if (loose.length) {
    body.push(`<section class="topic">\n<h2>Not in any sentence read</h2>\n${findingList(loose)}\n</section>`);
  }
  return [
    `<!DOCTYPE html>`,
    `<html lang="en">`,
    `<head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${STYLE}</style></head>`,
    `<body>`,
    `<h1>${escapeHtml(title)}</h1>`,
    `<p class="summary">${records.length} sentences; findings: ${counts}.</p>`,
    ...body,
    `</body>`,
    `</html>`,
    ``,
  ].join("\n");
}
