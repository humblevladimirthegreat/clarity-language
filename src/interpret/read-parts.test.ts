/**
 * Every part of a unit is read, wherever the unit stands (docs/meta/interpreter.md#every-part): the sentences whose
 * words the reader once dropped, one per place, and the table that names each field.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "../parse/index.js";
import type { HUnit, LexWord } from "../parse/types.js";
import { coverage } from "./coverage.js";
import { noMeaning, readBy, readParts, type PartReaders } from "./read-parts.js";
import { allReadings, readParse } from "./read.js";
import { tables } from "./read-test-helpers.js";
import type { Detail, Frame, Link, Reading, Term } from "./types.js";
import { ab } from "../ageben-marks.js";

/** Each unread entry of a text's readings, as its word and reason. */
const unreads = (readings: Reading[]): string[] => allReadings(readings).flatMap((r) => r.unread.map((u) => `${u.word?.raw} ${u.reason}`));

/** The readings of `text`, once every word of it has a place; `left` names the words whose place has no meaning for them. */
function read(text: string, left: string[] = []): Reading[] {
  const parsed = parse(text, tables);
  const readings = readParse(parsed, { tables });
  assert.deepEqual(coverage(parsed, readings).missing.map((entry) => entry.word.raw), [], text);
  assert.deepEqual(unreads(readings), left.map((word) => `${word} noRow`), text);
  return readings;
}

/** A detail as its words, then what it hosts and what is on it, in brackets. */
const said = (d: Detail): string => [d.words.map((w) => w.raw).join(" "), ...(d.hosted ? [`<${heard(d.hosted)}>`] : []), ...(d.details ?? []).map((x) => `(${said(x)})`)].join(" ").trim();

/** A term as its word, then the details on it. */
function heard(t: Term | undefined): string {
  if (!t || t.kind === "clause") return "-";
  if (t.kind === "list") return [t.join?.raw, ...t.members.map(heard), ...(t.sharedDetails ?? []).map((d) => `${d.values["role"]} ${said(d)}`)].join(" ");
  return [t.kind === "thing" ? t.head.raw : t.word.raw, ...(t.details ?? []).map((d) => `[${said(d)}]`)].join(" ");
}

describe("the words on a cite", () => {
  it("a `/ɡ/` word after a cite is its detail, as a noun's is", () => {
    assert.equal(heard(read(ab("zalazun d[odoze] gamezem varuyol."))[0]!.claim.roles.object), ab("d[odoze] [gamezem]", "gamezem"));
  });

  it("a `gl-` word before a cite is its detail, with the `bl-` word it hosts", () => {
    assert.equal(heard(read(ab("glegol blabezul z[odoze] gamezem."))[0]!.claim.roles.subject), ab("z[odoze] [glegol <blabezul>]", "glegol", "blabezul"));
  });
});

describe("the words after a list a word hosts", () => {
  const hosted = (text: string): string => heard(read(text)[0]!.claim.predicate[0]);

  it(ab("after a join on -r alone the adjectives are SHARED, as after `zar` in a role", "-r"), () => {
    assert.equal(hosted(ab("zodozel gonumul blar gelazem.")), ab("gonumul [gonumul <blar distribute gelazem>]"));
    assert.equal(hosted(ab("zerulal gebem blur gahum blugalal.")), ab("gebem [gebem <blur ordinary gahum <blugalal>>]", "gebem", "blur", "gahum", "blugalal"));
    assert.equal(heard(read(ab("zar gelazem vowurol."))[0]!.claim.roles.subject), ab("zar distribute gelazem", "zar", "gelazem"));
  });

  it("a number after a hosted join is SHARED too", () => {
    assert.equal(hosted(ab("zodozel gewem blar gragel.")), ab("gewem [gewem <blar distribute gragel>]"));
    const plan = read(ab("zuwen thagom blazurom blual grabal vudurul."))[0]!.frames.find((f) => f.family === "intention");
    assert.equal(heard(plan?.hosted), ab("blual blazurom kind grabal", "blual blazurom", "grabal"));
  });
});

/** What grades a word: its details, then the words of its frames. */
const grades = (on: { details?: Detail[] | undefined; frames?: Frame[] | undefined }): string[] => [...(on.details ?? []).map(said), ...(on.frames ?? []).flatMap((f) => f.words.map((w) => w.raw))];

describe("the `/w/` words before a hook (in-clause-hooks.md#hook-w)", () => {
  const hooks = (reading: Reading): string[] => reading.links.flatMap((l: Link) => (l.kind === "discourse" || l.kind === "hookResume" ? [`${l.words[0]!.raw}: ${grades(l).join(" ")}`] : []));

  it("are details and frames of a hook that is a link: a point-back hook, each opening hook, a member's hook", () => {
    assert.deepEqual(hooks(read(ab("zogozel vezuvel wal ar."))[0]!), [ab("ar: wal")]);
    assert.deepEqual(hooks(read(ab("zazozon vowurol. wur al zalazun vowurol."))[1]!), [ab("al: wur")]);
    assert.deepEqual(hooks(read(ab("zazozon vowurol. wur al wamezem er zalazun vowurol."))[1]!), [ab("al: wur"), ab("er: wamezem")]);
    assert.deepEqual(allReadings(read(ab("zazozon vowurol xal wur al zalazun vezuvel."))).flatMap(hooks), [ab("al: wur")]);
  });

  it("are on the frame of a contrary-to zone, beside the stance it holds", () => {
    const zone = (text: string): Frame => read(text)[0]!.frames.find((f) => f.key === "hookJob:zone")!;
    const degree = zone(ab("zazozon vowurol wamezem uom thagom."));
    assert.deepEqual([degree.details?.map(said), degree.inner?.map((f) => f.key)], [[ab("wamezem")], ["overlay:plan:stance"]]);
    assert.deepEqual(zone(ab("zazozon vowurol wal uom thagom.")).inner?.map((f) => f.words[0]?.raw), [ab("thagom"), ab("wal")]);
    const [aside] = zone(ab("zazozon vowurol w(zalazun vezuvel) uom thagom.")).details ?? [];
    assert.equal(heard(aside?.content?.[0]?.claim.verb), ab("vezuvel"));
    assert.equal(allReadings(read(ab("zazozon vowurol w(zalazun vezuvel) uom thagom."))).length, 2, "what the aside says is a reading of the text");
  });
});

describe(ab("the words on an asked `har` or `hor`"), () => {
  const asked = (text: string, left?: string[]): Detail => read(text, left)[0]!.claim.details[0]!;

  it("a `/w/` word before it grades it, and an asked one keeps its question", () => {
    assert.deepEqual(grades(asked(ab("yel wamezem har zahelan vowurol."))), [ab("wamezem")]);
    const { frames } = asked(ab("yel wer hor zayan vowurol."));
    assert.deepEqual(frames?.map((f) => [f.words[0]?.raw, f.values["ask"]]), [[ab("wer"), "fillAsk"]]);
  });

  it("a time after it is the kind of time asked for, a resumed one too, and a name is no time (restrictors.md#time-after-restrictor)", () => {
    const period = (text: string, left?: string[]): string => heard(asked(text, left).hosted);
    assert.equal(period(ab("yel har blanurul zahelan vowurol.")), ab("har [har <blanurul>]", "har", "blanurul"));
    assert.equal(period(ab("yel har blazozon zahelan vowurol."), [ab("blazozon")]), ab("har"));
    const resumed = read(ab("zazozon vowurol hal blanurul. yel har blanurur zahelan vowurol."))[1]!;
    assert.equal(heard(resumed.claim.details[0]!.hosted), ab("har [har <blanurur>]", "har"));
  });
});

describe("the second end of a counted range", () => {
  it("is a number alone: no page gives it a `bl-` word (ranges.md#number-ranges)", () => {
    const subject = (text: string, left?: string[]): string => heard(read(text, left)[0]!.claim.roles.subject);
    assert.equal(subject(ab("zodozel gragel oel grazal vowurol.")), ab("zodozel [gragel (oel <grazal>)]"));
    assert.equal(subject(ab("zodozel gragel oel grazal blazozon vowurol."), [ab("blazozon")]), ab("zodozel [gragel (oel <grazal>)]"));
  });
});

describe("a reply of `/w/` words that grades a `/th/` word (fill-ask-jobs.md#short-replies)", () => {
  /** The stance words of a reading, each with what grades it. */
  const stances = (reading: Reading): string[] => reading.frames.filter((f) => f.key !== "edge:force").map((f) => `${f.words[0]?.raw}: ${grades({ details: f.details, frames: f.inner }).join(" ")}`);
  const replies = (text: string): string[][] => read(text).slice(1).map(stances);

  it("fills the blank on it, and the word comes back with the reply's word on it", () => {
    assert.deepEqual(replies(ab("yel war thubom guzemel zazozon. wal.")), [[ab("thubom: wal")]]);
    assert.deepEqual(replies(ab("yel war thubom zazozon vowurol. wal.")), [[ab("thubom: wal")]]);
    assert.deepEqual(replies(ab("yel wer thubom guzemel zazozon. welazem.")), [[ab("thubom: welazem")]]);
  });

  it("keeps the answer on it for the next reply, with no blank of the question, and fills one in a member of a clause join there", () => {
    assert.deepEqual(replies(ab("yel war thubom zazozon vowurol. wal. wamezem.")).at(-1), [ab("thubom: wamezem wal")]);
    assert.deepEqual(replies(ab("zazozon vowurol thubom. welazem. wamezem.")).at(-1), [ab("thubom: wamezem")]);
    const reply = read(ab("yel zazozon vowurol xal war thubom zalazun vezuvel. wal."))[1]!;
    assert.deepEqual([stances(reply), allReadings([reply]).slice(1).map(stances)], [[], [[], [ab("thubom: wal")]]]);
  });
});

describe("the table of a unit's parts", () => {
  const nothing = (): void => {};

  it("gives each part to its reader, in the order the table names them, and skips the ones the unit lacks", () => {
    const seen: string[] = [];
    const unit: { a: number; b?: string; c: string } = { a: 0, c: "x" };
    readParts(unit, { c: (c) => seen.push(`c ${c}`), a: (a) => seen.push(`a ${a}`), b: () => seen.push("b") });
    assert.deepEqual(seen, ["c x", "a 0"]);
  });

  it("does not type check when a place leaves out a field, an optional one too", () => {
    type Grown = HUnit & { extra?: LexWord };
    const named: PartReaders<HUnit> = { word: nothing, modifiers: nothing, hosted: nothing, closes: nothing };
    // @ts-expect-error: the place does not name `extra`
    const missed: PartReaders<Grown> = named;
    assert.ok(missed);
  });

  it("`noMeaning` leaves an unread entry on each word of the part, and `readBy` none", () => {
    const readings = read(ab("zazozon vowurol."));
    const { verb } = readings[0]!.claim;
    const here = { reading: readings[0]! } as unknown as Parameters<typeof noMeaning>[0];
    readBy("the test")(verb);
    assert.deepEqual(unreads(readings), []);
    noMeaning(here)(verb?.kind === "thing" && verb.head);
    assert.deepEqual(unreads(readings), [ab("vowurol noRow", "vowurol")]);
  });
});
