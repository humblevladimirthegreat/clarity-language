import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import { escapeHtml, renderSpec } from "./render.js";
import type { Finding, SpecRecord } from "./types.js";
import { ab } from "../ageben-marks.js";

const here = dirname(fileURLToPath(import.meta.url));
const spec = readSpec(join(here, "fixtures", "ir.spec.ab"), loadDefaultTables());
const records = specRecords(spec);

const findings: Finding[] = [
  { check: "question", level: "warn", ids: ["q1"], message: "An open question <still> asked & unanswered." },
  { check: "clash", level: "fail", ids: ["n1", "t1"], message: "These two clash." },
  { check: "unparsed", level: "fail", ids: ["gone"], message: "Not read: \"x\"." },
];

/** The HTML of one sentence's section. */
function section(html: string, id: string): string {
  const match = html.match(new RegExp(`<section class="sentence" id="s-${id}">[\\s\\S]*?</section>`));
  return match?.[0] ?? assert.fail(`no section for ${id}`);
}

describe("renderSpec", () => {
  const html = renderSpec(records, findings);

  it("writes one standalone page with a section per sentence, in file order", () => {
    assert.match(html, /^<!DOCTYPE html>\n<html lang="en">/);
    assert.match(html, /<\/html>\n$/);
    assert.doesNotMatch(html, /<(script|link)\b/);
    const ids = [...html.matchAll(/<section class="sentence" id="s-([^"]+)">/g)].map((m) => m[1]);
    assert.deepEqual(
      ids,
      records.map((r) => r.id),
    );
  });

  it("shows each sentence's id, line, kind, Ageben, gloss, English and findings, escaped", () => {
    assert.equal(
      section(html, "q1"),
      [
        '<section class="sentence" id="s-q1">',
        '<p class="head"><a class="id" href="#s-q1">q1</a> <span class="line">line 6</span> <span class="kind">question</span></p>',
        ab('<p class="ageben" lang="x-ageben">yel dar zahelan vayebel.</p>'),
        ab('<p class="gloss">y-question | d-wh | z-Ahelan | v-see</p>', "Ahelan"),
        ab('<p class="english">What does Ahelan see?</p>', "Ahelan"),
        '<ul class="findings"><li class="finding warn"><span class="level">warn</span> <code>question</code>: An open question &lt;still&gt; asked &amp; unanswered.</li></ul>',
        "</section>",
      ].join("\n"),
    );
  });

  it("groups the sentences by topic, the untopicked first", () => {
    const headings = [...html.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map((m) => m[1]);
    assert.deepEqual(headings, [
      "No topic",
      `${onEnding('Topic <code lang="x-ageben">odoze</code> (dog), ending <code>', ENDING.concrete)}</code>`,
      "Not in any sentence read",
    ]);
    const topicGroup = html.slice(html.indexOf("Topic <code"), html.indexOf("Not in any sentence read"));
    assert.deepEqual(
      [...topicGroup.matchAll(/ id="s-([^"]+)"/g)].map((m) => m[1]),
      ["tp1", "L45", "o1"],
    );
  });

  it("puts each finding under every sentence it names, the others it names beside it", () => {
    assert.match(section(html, "n1"), /<code>clash<\/code>: These two clash\. <span class="ids">\(t1\)<\/span>/);
    assert.match(section(html, "t1"), /<code>clash<\/code>: These two clash\. <span class="ids">\(n1\)<\/span>/);
    assert.doesNotMatch(section(html, "f1"), /class="findings"/);
  });

  it("lists a finding about no record after the groups, and counts findings by level", () => {
    const loose = html.slice(html.indexOf("Not in any sentence read"));
    assert.match(loose, /<code>unparsed<\/code>: Not read: &quot;x&quot;\. <span class="ids">\(gone\)<\/span>/);
    assert.match(html, /12 sentences; findings: 2 fail, 1 warn, 0 note\./);
  });

  it("escapes every text", () => {
    const hostile: SpecRecord = {
      ...records[0]!,
      id: `a"b`,
      english: "<b>bold</b>",
      gloss: "x & y",
      trip: { ...records[0]!.trip, ageben: "<i>" },
      topic: { root: "<r>", ending: "&", gloss: "<g>" },
    };
    const out = renderSpec([hostile], [{ check: "left", level: "note", ids: [`a"b`], message: "'q'" }], "<T>");
    assert.ok(!/<b>|<i>|<r>|<g>|<T>/.test(out));
    for (const text of ["&lt;b&gt;bold&lt;/b&gt;", "x &amp; y", "&lt;i&gt;", "&lt;r&gt;", "(&lt;g&gt;)", "a&quot;b", "&#39;q&#39;", "&lt;T&gt;"]) {
      assert.ok(out.includes(text), text);
    }
  });

  it("escapes the five HTML specials", () => {
    assert.equal(escapeHtml(`<a href="x">&'</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;");
  });
});
