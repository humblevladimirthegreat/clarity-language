/** The files a reader compares claims from (scripts/lib/claims-brief.ts; docs/meta/grammar-tables.md#claims-stamps). */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { comparedNow, confirmed, toCompare, type ClaimStamp } from "../../src/grammar/claim-stamps.js";
import { SPELLED_GROUPS, namedRoots } from "../../src/grammar/claim-words.js";
import { claimsOf, picksOf, type FiledClaim } from "../../src/grammar/claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import type { NumberBody, Slot } from "../../src/grammar/types.js";
import type { Claim } from "../../src/grammar/claim-types.js";
import { WORD_GROUPS } from "../../src/grammar/word-groups.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { BODY_KEY, briefFiles, groupWords, readBriefed, SLOT_KEY, writeBrief } from "./claims-brief.ts";
import { confirmedAsBriefed } from "./grammar-rows-claims.ts";

const options = { tables: loadDefaultTables(), roots: namedRoots(GRAMMAR_FILES) };

const filed = (anchor: string, quote: string): FiledClaim => ({ file: "src/grammar/fixture.ts", claim: { cite: { anchor, quote }, untestable: "a fixture" } as Claim });
const CLAIMS = [filed("fixture.md#one", "Any noun goes first."), filed("fixture.md#two", "Every hook is short."), filed("fixture.md#two", "No hook is long.")];
const NOW = comparedNow(CLAIMS);
const stampsBut = (...left: string[]): ClaimStamp[] => confirmed(NOW, [], NOW.map(({ of }) => of), "agent", "2026-12-27").stamps.filter(({ of }) => !left.includes(of));

const PAGES = [
  {
    page: "fixture.md",
    markdown: "# Fixture\n\n## Time hinges on a noun {#time}\n<!-- Agent summary: A time hinge stands before a noun. -->\n\nText.\n\n## The unhinged\n<!-- Agent summary: Not this one. -->\n\nText.\n\n## Polar words\n\nNo summary here.\n",
  },
];
const brief = (stamps: ClaimStamp[], ...targets: string[]): Record<string, string> => Object.fromEntries(briefFiles(toCompare(NOW, stamps, targets), () => "READING", options, PAGES).map(({ name, text }) => [name, text]));
const numbered = (text: string): string[] => [...text.matchAll(/^(?:## )?\d+\. (\S+)/gm)].map((match) => match[1]!);

test("the files hold every sentence and group that is not confirmed and no other, and a target narrows them", () => {
  const stamps = stampsBut("fixture.md#two", "group:timeHinge", "group:polarWord");
  const all = brief(stamps);
  assert.deepEqual([numbered(all["sentences.md"]!), numbered(all["groups.md"]!)], [["fixture.md#two", "fixture.md#two"], ["group:polarWord", "group:timeHinge"]]);
  assert.match(all["sentences.md"]!, /1\. fixture\.md#two\n {4}Every hook is short\.\n {4}- \(src\/grammar\/fixture\.ts\) READING\n\n2\. fixture\.md#two\n {4}No hook is long\./);
  const some = (...targets: string[]) => ["sentences.md", "groups.md"].map((name) => numbered(brief(stamps, ...targets)[name]!));
  assert.deepEqual(some("group:timeHinge"), [[], ["group:timeHinge"]]);
  assert.deepEqual(some("fixture.md#two"), [["fixture.md#two", "fixture.md#two"], []]);
  // A confirmed sentence is not compared again.
  assert.deepEqual(some("fixture.md#one"), [[], []]);
  // With no stamp at all, every one is there.
  assert.equal(toCompare(NOW, [], []).length, Object.keys(WORD_GROUPS).length + CLAIMS.length);
});

test("a brief's own sentences and groups are stamped, and one changed since, or left out of the brief, is not", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "claims-brief-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const stamps = stampsBut("fixture.md#one", "fixture.md#two", "group:timeHinge", "group:polarWord");
  // The brief leaves out group:polarWord; afterwards one claim of #two changes and #two gets a third sentence.
  const compared = toCompare(NOW, stamps, ["fixture.md", "group:timeHinge"]);
  writeBrief(dir, briefFiles(compared, () => "READING", options, PAGES));
  const [one, two, changed] = CLAIMS as [FiledClaim, FiledClaim, FiledClaim];
  const later = comparedNow([one, two, { ...changed, claim: { ...changed.claim, untestable: "another reason" } as Claim }, filed("fixture.md#two", "Some hook is new.")]);
  const result = confirmedAsBriefed(later, stamps, readBriefed(dir), "agent", "2026-12-28");
  assert.deepEqual(result.confirmed.map(({ says }) => says).sort(), [one.claim.cite.quote, two.claim.cite.quote, WORD_GROUPS.timeHinge.phrases.join(", ").slice(0, 60)].sort());
  assert.deepEqual(result.changed.map(({ of, says }) => [of, says]), [["fixture.md#two", "No hook is long."]]);
  assert.deepEqual(toCompare(later, result.stamps, []).map(({ says }) => says).slice(1), ["No hook is long.", "Some hook is new."]);
  assert.equal(result.stamps.length, stamps.length + 3);
});

test("a group has the summary of each section whose heading holds its phrase, and a phrase with none is listed", () => {
  const text = brief(stampsBut("group:timeHinge", "group:polarWord"))["groups.md"]!;
  assert.match(text, /\*time hinge\*: fixture\.md#time\n/);
  assert.match(text, /# Summaries of the sections\n\n## fixture\.md#time\n\nTime hinges on a noun: A time hinge stands before a noun\.\n\n# Phrases/);
  // A heading with no summary defines nothing, and the plural is not listed beside its singular.
  assert.match(text, /# Phrases with no section\n\n- \*polar word\*, of group:polarWord\n$/);
});

test("a closed group gives every word or root it holds and what it leaves out of the same set", () => {
  const { inventory } = options.tables;
  const words = (id: string) => groupWords(id, options)!;
  const shown = (lines: readonly string[]): string[] => lines.flatMap((line) => [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1]!)).sort();
  const jobs = (lines: readonly string[]): string[] => lines.flatMap((line) => line.replace(/^\S+: /, "").split(", ").map((member) => member.split(" ")[0]!)).sort();
  // A slot's own set, narrowed by roots or by an exception: each member is on one side.
  const hinges = words("timeHinge");
  assert.ok(["after", "before", "by", "until", "while"].every((job) => jobs(hinges.held).includes(job)));
  assert.ok(["because", "if"].every((job) => jobs(hinges.left).includes(job)));
  assert.deepEqual([...jobs(hinges.held), ...jobs(hinges.left)].sort(), Object.keys(inventory.sets["overlay.clauseHinge"]!).sort());
  assert.deepEqual(jobs(words("polarWord").left), ["wonder"]);
  // Hooks have no roots: the words themselves, against every hook.
  const range = words("rangeHook");
  assert.deepEqual([...shown(range.held), ...shown(range.left)].sort(), shown(words("hook").held));
  assert.deepEqual(words("hook").left, []);
  // Roots listed by kind, against every closed set of roots; and roots no set holds, each with its senses.
  const relations = words("relationRoot");
  assert.ok(jobs(relations.held).includes("between"));
  assert.ok(jobs(relations.left).includes("about") && jobs(relations.left).includes("memory"));
  const closed = words("closedRoot");
  assert.ok(jobs(closed.held).includes("mention") && jobs(closed.held).includes("byTheWay") && jobs(closed.held).includes("allOfUs"));
  assert.ok(jobs(closed.held).includes("autonomy") && jobs(closed.held).includes("topic"));
  assert.deepEqual(closed.left, []);
  const feelings = words("openFeeling");
  assert.deepEqual(shown(feelings.held), [...WORD_GROUPS.openFeeling.pick.roots].sort());
  assert.match(feelings.left.join(), /not known/);
});

test("a group that takes any root, any name or numbers is open", () => {
  for (const id of ["adverb", "heldChannel", "count", "prefixedWord"]) assert.equal(groupWords(id, options), undefined, id);
});

test("the key says what each part of a slot of a group or a claim is", () => {
  const slots = [
    ...Object.values(SPELLED_GROUPS).flatMap(({ pick, except = [] }) => [pick, ...except]),
    ...claimsOf(GRAMMAR_SOURCES).flatMap(({ claim }) => ("fill" in claim ? claim.fill.flatMap(picksOf) : [])).flatMap((pick) => ("group" in pick ? (pick.only ?? []) : [pick])),
  ] as (Slot & { said?: string })[];
  const missing = slots.flatMap(({ said: _, body = {}, ...slot }) => [...Object.keys(slot).filter((field) => !(field in SLOT_KEY)), ...Object.keys(body as NumberBody).filter((field) => !(field in BODY_KEY))]);
  assert.deepEqual(missing, []);
  const values = (field: "family" | "reading"): string[] => [...new Set(slots.flatMap((slot): readonly string[] => slot[field] ?? []))];
  for (const field of ["family", "reading"] as const) for (const value of values(field)) assert.ok(SLOT_KEY[field].includes(`\`${value}\``), `${field} ${value}`);
});
