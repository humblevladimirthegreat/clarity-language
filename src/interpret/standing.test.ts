import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { anchorTags, grammarHeadings } from "../lint/grammar-anchors.js";
import { FRAME_KEYS, type FrameFamily } from "../parse/scope.js";
import { ask, type Match } from "./ask.js";
import { passThrough } from "./host.js";
import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { framePath, readingTree, type FramePath } from "./match.js";
import { calledFor, commitment, CONTENT, NO_ROW, plain, STANDING, replyTo, standingOf, standingRow, type Step } from "./standing.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import type { Frame, Reading, Term } from "./types.js";
import { ab } from "../ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = loadDefaultTables();
const index = bareGlossIndex(tables);

/** Each reading of one turn with its frame path, outermost reading first. */
function read(text: string): { reading: Reading; path: FramePath }[] {
  const log = buildLog([{ speaker: "A", at: 0, text }], tables);
  assert.deepEqual(log.rejected, [], text);
  const tree = readingTree(log.readings);
  return [...tree.keys()].map((reading) => ({ reading, path: framePath(reading, tree) }));
}

/** A term's root (a denied verb's inside its `u` list), or the word itself when it names no thing. */
const nameOf = (t: Term | undefined): string => (t?.kind === "thing" ? t.root : t?.kind === "list" ? t.members.map(nameOf).join("+") : t && "word" in t ? t.word.raw : "-");

/** A step as a short label: its mode, its owner kind, `?KEY` for an unclassified frame, or `unsettled`. */
const label = (s: Step): string => (s.kind === "mode" ? s.mode : s.kind === "owner" ? s.owner : s.kind === "unclassified" ? `?${s.frame.key}` : "unsettled");

const rowNamed = (name: string) => {
  const row = STANDING.find((r) => r.name === name);
  assert.ok(row, name);
  return row;
};

describe("standing: the STANDING and CONTENT tables", () => {
  it("row names are unique", () => {
    const names = [...STANDING, ...CONTENT].map((r) => r.name);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  });

  it("every frame family has a row or is listed in NO_ROW", () => {
    const families = new Set(Object.values(FRAME_KEYS).map((row) => row.family));
    const rowed = new Set<FrameFamily>(STANDING.map((r) => r.family));
    assert.deepEqual([...families].filter((f) => !rowed.has(f) && !(f in NO_ROW)), []);
    for (const f of Object.keys(NO_ROW)) assert.ok(!rowed.has(f as FrameFamily), `${f} has a row and a NO_ROW entry`);
  });

  it("every row's key is a frame key of its family", () => {
    for (const row of STANDING) if (row.key) assert.equal(FRAME_KEYS[row.key]?.family, row.family, `${row.name}: ${row.key}`);
  });

  it("every row cites grammar sections that exist", () => {
    const ids = new Map<string, Set<string>>();
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.name.endsWith(".md")) {
          const text = readFileSync(path, "utf8");
          const found = ids.get(entry.name) ?? new Set<string>();
          for (const { id } of [...grammarHeadings(text), ...anchorTags(text)]) found.add(id);
          ids.set(entry.name, found);
        }
      }
    };
    walk(join(rootDir, "docs", "grammar"));
    for (const row of [...STANDING, ...CONTENT]) {
      assert.ok(row.anchors.length > 0, row.name);
      for (const anchor of row.anchors) {
        assert.match(anchor, /^[a-z0-9-]+\.md#[a-z0-9-]+$/, row.name);
        const [page, id] = anchor.split("#") as [string, string];
        assert.ok(ids.get(page)?.has(id), `${row.name}: ${anchor} names no section`);
      }
    }
  });
});

describe("standing: one case per row", () => {
  // [row, sentence, reading (0 the outermost, 1 the nested one), steps, the speaker's commitment]
  const CASES: [string, string, number, string[], "yes" | "denial" | "no"][] = [
    ["force.statement", ab("yal zazozon vowurol."), 0, [], "yes"],
    ["force.question", ab("yel zazozon vowurol."), 0, ["asked"], "no"],
    ["force.bare-question", ab("yel."), 0, ["asked"], "no"],
    ["force.command", ab("yol vowurol."), 0, ["directed"], "no"],
    ["force.command", ab("yul vowurol."), 0, ["directed"], "no"],
    ["force.later", ab("yol yal vowurol."), 0, ["directed"], "no"],
    ["polarity.negation", ab("zazozon vowurol vul."), 0, ["denied"], "denial"],
    ["polarity.standalone", ab("zazozon vowurol thul."), 0, [], "yes"],
    ["say", ab("zalazun vowurol hwuvam."), 0, ["ruled"], "no"],
    ["stance.may", ab("zalazun thomam vudurul."), 0, ["possible"], "no"],
    ["stance.sourced", ab("zazozon vowurol thebam blazozon."), 0, ["told"], "no"],
    ["stance.hand-depth", ab("zalazun thebam blazozon throdol vudurul."), 0, ["told"], "no"],
    ["stance.grounds", ab("zalazun vabuvul theyom blarl zazozon vozumul."), 1, [], "yes"],
    ["stance.grounds", ab("zalazun vabuvul thubom blarl zazozon vozumul."), 1, [], "yes"],
    ["stance.grounds", ab("zalazun vabuvul thanam blarl zazozon vozumul."), 1, [], "yes"],
    ["stance.channel", ab("zazozon vowurol thebam."), 0, [], "yes"],
    ["holder", ab("zazozon vowurol thebamalazun."), 0, ["view"], "no"],
    ["hinge.if.outcome", ab("zazozon vowurol thohem blarl zalazun vezuyol."), 0, ["conditional"], "no"],
    ["hinge.if.condition", ab("zazozon vowurol thohem blarl zalazun vezuyol."), 1, ["supposed"], "no"],
    ["hinge.only-if-iff.outcome", ab("zazozon vowurol thebem blarl zalazun vezuyol."), 0, ["conditional"], "no"],
    ["hinge.only-if-iff.condition", ab("zazozon vowurol thebem blarl zalazun vezuyol."), 1, ["supposed"], "no"],
    ["hinge.only-if-iff.outcome", ab("zazozon vowurol thewum blarl zalazun vezuyol."), 0, ["conditional"], "no"],
    ["hinge.only-if-iff.condition", ab("zazozon vowurol thewum blarl zalazun vezuyol."), 1, ["supposed"], "no"],
    ["hinge.because.outcome", ab("zazozon vudurul thahum blarl zalazun vezuyol."), 0, [], "yes"],
    ["hinge.because.condition", ab("zazozon vudurul thahum blarl zalazun vezuyol."), 1, [], "yes"],
    ["hinge.only-because.outcome", ab("zazozon vowurol thebem thahum blarl zalazun vezuvel."), 0, [], "yes"],
    ["hinge.only-because.condition", ab("zazozon vowurol thebem thahum blarl zalazun vezuvel."), 1, [], "yes"],
    ["hinge.although.outcome", ab("zazozon vowurol thezem blarl zalazun vezuvel."), 0, [], "yes"],
    ["hinge.although.condition", ab("zazozon vowurol thezem blarl zalazun vezuvel."), 1, [], "yes"],
    ["hinge.even-if.outcome", ab("zazozon vowurol thezem thohem blarl zalazun vezuvel."), 0, [], "yes"],
    ["hinge.even-if.condition", ab("zazozon vowurol thezem thohem blarl zalazun vezuvel."), 1, ["supposed"], "no"],
    ["hinge.so-that.outcome", ab("zazozon vowurol thovam blarl zalazun vezuvel."), 0, [], "yes"],
    ["hinge.so-that.aim", ab("zazozon vowurol thovam blarl zalazun vezuvel."), 1, ["aimed"], "no"],
    ["intention.want", ab("zazozon thalom vowurol."), 0, ["aimed"], "no"],
    ["intention.plan", ab("zazozon thagom vowurol."), 0, ["aimed"], "no"],
    ["intention.decision", ab("zuwen thogem vozuyel."), 0, ["aimed"], "no"],
    ["intention.attempt", ab("zazozon howam varuyol."), 0, ["aimed"], "no"],
    ["ability.fallback", ab("zazozon hodaxol vowurol."), 0, ["possible"], "no"],
    ["ability.fallback", ab("zazozon hodaxol dodozel vowurol."), 0, ["possible"], "no"],
    ["ability.verb", ab("zalazun vovodaxol."), 0, ["possible"], "no"],
    ["ability.verb", ab("zazozon gozuyexal."), 0, ["possible"], "no"],
    ["ability.verb", ab("zalazun gwuzaruyoxam."), 0, ["possible"], "no"],
    ["ability.verb", ab("zazozon wodaxal gozuyel."), 0, ["possible"], "no"],
    ["ability.verb", ab("zalazun wodaxam gwuzaruyom."), 0, ["possible"], "no"],
    ["phase.already-still", ab("zazozon hawum vowurol."), 0, [], "yes"],
    ["phase.already-still", ab("zazozon hawur vowurol."), 0, [], "yes"],
    ["phase.no-longer", ab("zazozon huvum vowurol."), 0, ["former"], "no"],
    ["phase.not-yet", ab("zalazun vowurol thelom."), 0, ["denied"], "denial"],
    ["residue.former", ab("zazozon vozuyel helam."), 0, ["former"], "no"],
    ["residue.residue", ab("zalazun haram vudurul."), 0, [], "yes"],
    ["notional", ab("zazozon theyum vowurol."), 0, ["supposed"], "no"],
    ["mirative", ab("zalazun themem vudurul."), 0, [], "yes"],
    ["contrary.stance", ab("zazozon vowurol uom thalom."), 0, [], "yes"],
    ["occasion.never", ab("zalazun hal vowurol."), 0, ["denied"], "denial"],
    ["occasion.always", ab("zazozon hual vehohel."), 0, [], "yes"],
    ["occasion.other", ab("zazozon vowurol ham."), 0, ["scoped"], "no"],
    ["occasion.other", ab("zazozon vowurol wruwul hual."), 0, ["scoped"], "no"],
    ["sake.prescription", ab("zahelan vozuyel thobathel blwuzor."), 0, ["ought"], "no"],
    ["sake.prescription", ab("zazozon valewul dohol thobathem."), 0, ["ought"], "no"],
    ["sake.clause", ab("zahelan vozuyel thobatham."), 0, [], "yes"],
    ["attitude", ab("thewemum zodozel vowurol."), 0, [], "yes"],
    ["attitude", ab("theguyom thaber blral zazozon vowurol."), 0, [], "yes"],
    ["attitude.open", ab("thevemem zodozel vowurol."), 0, ["possible"], "no"],
    ["attitude.open", ab("zazozon theguyom vowurol."), 0, ["possible"], "no"],
    ["call", ab("yalazun zazozon vowurol."), 0, [], "yes"],
    ["quote.telling", ab("zalazun d[abezum#] vezuyol."), 0, [], "yes"],
    ["quote.words", ab("zalazun d[abezum#] vezuyol."), 1, ["told"], "no"],
    ["binder.new-member", ab("zalazun dogozel vayebel."), 0, [], "yes"],
    ["binder.new-members", ab("zazozon dodozelx vayebel."), 0, ["scoped"], "no"],
    ["binder.new-members", ab("zazozon danalx gragel vayebel."), 0, ["scoped"], "no"],
    ["binder.every-kind", ab("zual gogozel vowurol."), 0, [], "yes"],
    ["binder.hooked-every", ab("zexual blezahol vowurol."), 0, [], "yes"],
    ["binder.everything", ab("zuam vowurol."), 0, ["scoped"], "no"],
    ["binder.everything-closed", ab("zual vowurol."), 0, [], "yes"],
    ["binder.everything-closed", ab("zazozon zual vowurol."), 0, [], "yes"],
    ["binder.no-kind", ab("zul gogozel vowurol."), 0, ["denied"], "denial"],
    ["binder.but", ab("zazozon thagom zuol bral vavurol."), 0, ["scoped"], "no"],
  ];

  it("each case's row takes a frame on its path, with the case's steps and commitment", () => {
    const got = CASES.map(([name, text, at]) => {
      const row = rowNamed(name);
      const { path } = read(text)[at]!;
      const steps = standingOf(path);
      const place = row.place ?? "own";
      const hit = steps.some((s) => (s.kind === "mode" || s.kind === "owner") && s.row === row) || path.frames.some((pf) => standingRow(pf.frame, pf.reading, place) === row);
      return [hit ? name : `no frame on the path takes ${name}`, text, at, steps.map(label), commitment(steps).value];
    });
    assert.deepEqual(got, CASES);
  });

  it("every row has a case", () => {
    const cased = new Set(CASES.map(([n]) => n));
    assert.deepEqual(STANDING.map((r) => r.name).filter((n) => !cased.has(n)), []);
  });
});

describe("standing: whose the content of a telling is, and what a clause join says of its clauses", () => {
  before(warmSolver);
  // [content rows, sentence, reading (1 the content, 2 a clause inside it), steps, the speaker's commitment]
  type Case = [string[], string, number, string[], "yes" | "denial" | "no"];
  const CASES: Case[] = [
    [["content.own", "content.statement"], ab("zuwen varn zodozel vodozel."), 1, [], "yes"],
    [["content.own", "content.statement"], ab("zuwen vaorn zodozel vodozel."), 1, [], "yes"],
    [["content.own", "content.denial"], ab("zuwen vuorn zodozel vodozel."), 1, ["denied"], "denial"],
    [["content.own", "content.denial"], ab("zuwen vuorn zodozel vodozel vul."), 1, ["denied", "denied"], "yes"],
    [["content.own", "content.denial.part"], ab("zuwen vuorn zual gogozel vowurol."), 1, ["unsaid"], "no"],
    [["content.own", "content.denial"], ab("zuwen vuorn zodozel vodozel xam zazozon vozuyel."), 1, ["denied"], "denial"],
    [["content.own", "content.denial.part"], ab("zuwen vuorn zodozel vodozel xam zazozon vozuyel."), 2, ["unsaid"], "no"],
    [["content.own", "content.question"], ab("zuwen vern zodozel vodozel."), 1, ["asked"], "no"],
    [["content.own", "content.instruction"], ab("zuwen vorn zodozel vodozel."), 1, ["directed"], "no"],
    [["content.own", "content.proposal"], ab("zuwen vaern zuwen vehohel."), 1, ["proposed"], "no"],
    [["content.own", "content.premise"], ab("zuwen vuarn zodozel vodozel."), 1, ["disputed"], "no"],
    [["content.report", "content.statement"], ab("zazozon vaorn zodozel vodozel."), 1, ["told azozo"], "no"],
    [["content.report", "content.denial"], ab("zazozon vuorn zodozel vodozel."), 1, ["told azozo", "denied"], "no"],
    [["content.report", "content.instruction"], ab("zazozon vurn zodozel vodozel."), 1, ["told azozo", "directed"], "no"],
    [["content.report", "content.proposal"], ab("zazozon vuern zazozon vehohel."), 1, ["told azozo", "proposed"], "no"],
    [["content.report", "content.premise"], ab("zazozon vuarn zodozel vodozel."), 1, ["told azozo", "disputed"], "no"],
    [["content.report", "content.statement"], ab("varn zodozel vodozel."), 1, ["told -"], "no"],
    [["content.report", "content.statement"], ab("zayan vaorn zodozel vodozel."), 1, [ab("told zayan", "zayan")], "no"],
    [["content.role", "content.statement"], ab("zazozon vezuyol darl zodozel vodozel."), 1, ["act azozo ezuyo"], "no"],
    [["content.role", "content.statement"], ab("zazozon vanam darl zodozel vodozel."), 1, ["act azozo ana"], "no"],
    [["content.role", "content.statement"], ab("zazozon vayebel darl zodozel vodozel."), 1, ["act azozo ayebe"], "no"],
    [["content.role", "content.question"], ab("zazozon vayebel derl zodozel vodozel."), 1, ["act azozo ayebe", "asked"], "no"],
    [["content.role", "content.statement"], ab("gagugom zarl zodozel vodozel."), 1, ["act - agugo"], "no"],
    [["content.noun", "content.denial"], ab("zazozon vayebel duorn zodozel vodozel."), 1, ["told -", "denied"], "no"],
    // The telling's own steps come first: a telling that is denied, asked, possible or wanted passes nothing on.
    [["content.role", "content.denied-telling"], ab("zazozon vezuyol vul balazun darl zodozel veruvol."), 1, ["unsaid", "act azozo ezuyo"], "no"],
    [["content.role", "content.denied-telling"], ab("zazozon vezuyol vul balazun darl zodozel veruvol vul."), 1, ["unsaid", "act azozo ezuyo", "denied"], "no"],
    [["content.role"], ab("yel zazozon vezuyol balazun darl zodozel veruvol."), 1, ["asked", "act azozo ezuyo"], "no"],
    [["content.role"], ab("zazozon thomam vezuyol balazun darl zodozel veruvol."), 1, ["possible", "act azozo ezuyo"], "no"],
    [["content.report"], ab("zuwen thalom varn zodozel vodozel."), 1, ["aimed", ab("told zuwen", "zuwen")], "no"],
    // *I* after `darl` is still you, but the act is only told of; inside a quote *I* is the quoted person, who makes it.
    [["content.role", "content.report", "content.denial"], ab("zazozon vezuyol darl zuwen vuorn zodozel vodozel."), 2, ["act azozo ezuyo", ab("told zuwen", "zuwen"), "denied"], "no"],
    [["content.own", "content.denial"], ab("zazozon d[zuwen vuorn zodozel vodozel] vezuyol."), 2, ["told -", "denied"], "no"],
    // Past a period (sentence-linkers.md#past-a-period).
    [["content.own", "content.denial"], ab("zuwen vuorn. zodozel vodozel."), 1, ["denied"], "denial"],
    [["content.own", "content.statement"], ab("zuwen varn. zodozel vodozel."), 1, [], "yes"],
    [["content.role", "content.statement"], ab("zazozon vezuyol darl. zodozel vodozel."), 1, ["act azozo ezuyo"], "no"],
    // A clause join (joins.md#clause-joins): reading 1 is the first clause in it, 2 the second, 3 the third.
    ...[ab("xal"), ab("xam"), ab("xan"), ab("xaol"), ab("xaom")].map((join): Case => [["join.each"], ab(`zodozel vodozel ${join} zazozon vozuyel.`), 2, [], "yes"]),
    [["join.each"], ab("zodozel vodozel xun zazozon vozuyel."), 2, ["denied"], "denial"],
    [["join.before"], ab("zodozel vodozel xuon zazozon vozuyel."), 2, [], "yes"],
    ...[ab("xel"), ab("xem"), ab("xen"), ab("xael"), ab("xaem"), ab("xaen")].map((join): Case => [["join.choice"], ab(`zodozel vodozel ${join} zazozon vozuyel.`), 1, ["possible"], "no"]),
    [["join.choice"], ab("zodozel vodozel vul xel zazozon vozuyel."), 1, ["possible", "denied"], "no"],
    ...[ab("xul"), ab("xum")].map((join): Case => [["join.neither"], ab(`zodozel vodozel ${join} zazozon vozuyel.`), 1, ["denied"], "denial"]),
    ...[ab("xol"), ab("xom"), ab("xoel"), ab("xoem"), ab("xuol"), ab("xuom")].map((join): Case => [["join.rank"], ab(`zodozel vodozel ${join} zazozon vozuyel.`), 1, ["scoped"], "no"]),
    // A group in a join, on the left or in braces: the outer list's step, then the group's own.
    [["join.each", "join.choice"], ab("zodozel vodozel xel zazozon vozuyel xal zahelan vezuvel."), 1, ["possible"], "no"],
    [["join.each"], ab("zodozel vodozel xel zazozon vozuyel xal zahelan vezuvel."), 3, [], "yes"],
    [["join.choice", "join.each"], ab("zazozon vozuyel xel { zodozel vodozel xal zahelan vezuvel }."), 2, ["possible"], "no"],
    [["join.neither.group", "join.each"], ab("zodozel vodozel xal zazozon vozuyel xul zahelan vezuvel."), 1, ["unsaid"], "no"],
    [["join.neither.group", "join.choice"], ab("zodozel vodozel xel zazozon vozuyel xul zahelan vezuvel."), 1, ["unsaid", "possible"], "no"],
    [["join.each", "join.neither"], ab("zodozel vodozel xul zazozon vozuyel xal zahelan vezuvel."), 1, ["denied"], "denial"],
    // A binder in the first clause reaches a later one: it does something there when a word points at its member, and
    // nothing when none does.
    [["join.each"], ab("zual godozel vowurol xam zalazun vehohel."), 2, [], "yes"],
    [["join.each"], ab("zual godozel vowurol xam zodozer vehohel."), 2, [], "yes"],
    [["join.each"], ab("zuam godozel vowurol xam zalazun vehohel."), 2, [], "yes"],
    [["join.each"], ab("zuam godozel vowurol xam zalazun vehohel xam zodozer vehohel."), 3, ["scoped"], "no"],
    [["join.each"], ab("zuam godozel vowurol xam zalazun dodozer vayebel."), 2, ["scoped"], "no"],
    [["join.each"], ab("zul godozel vowurol xam zalazun vehohel."), 2, [], "yes"],
    [["join.each"], ab("zul godozel vowurol xam zodozer vehohel."), 2, ["denied"], "denial"],
    [["join.choice"], ab("zual godozel vowurol xel zalazun vehohel."), 2, ["possible"], "no"],
    // The act word and the telling come before the join.
    [["join.choice"], ab("yel zodozel vodozel xel zazozon vozuyel."), 1, ["asked", "possible"], "no"],
    [["content.role", "content.statement", "join.choice"], ab("zazozon vezuyol darl zodozel vodozel xel zazozon vozuyel."), 2, ["act azozo ezuyo", "possible"], "no"],
  ];

  /** A step's label, an owner's with its party and an act's with its verb. */
  const full = (s: Step): string => (s.kind !== "owner" ? label(s) : [s.owner, nameOf(s.party), ...(s.act ? [nameOf(s.act)] : [])].join(" "));

  it("each case gives its steps and commitment, each step but a frame's from one of its rows", () => {
    const got = CASES.map(([rows, text, at]) => {
      const steps = standingOf(read(text)[at]!.path);
      const used = steps.flatMap((s) => (s.kind === "mode" || s.kind === "owner") && CONTENT.some((r) => r === s.row) ? [s.row.name] : []);
      const transparent = new Set(CONTENT.filter((r) => r.does === "transparent").map((r) => r.name));
      assert.deepEqual([...used].sort(), rows.filter((r) => !transparent.has(r)).sort(), text);
      return [rows, text, at, steps.map(full), commitment(steps).value];
    });
    assert.deepEqual(got, CASES);
  });

  it("every content row has a case", () => {
    const cased = new Set(CASES.flatMap(([rows]) => rows));
    assert.deepEqual(CONTENT.map((r) => r.name).filter((n) => !cased.has(n)), []);
  });

  it(ab("whoever a verb in `-rn` reports commits to what they state and denies what they deny; an `act` owner is asked nothing", "-rn"), () => {
    const of = (text: string) => {
      const steps = standingOf(read(text)[1]!.path);
      const step = steps.find((s) => s.kind === "owner");
      assert.ok(step?.kind === "owner", text);
      return commitment(steps, { kind: "told", party: step.party }).value;
    };
    assert.equal(of(ab("zazozon vaorn zodozel vodozel.")), "yes");
    assert.equal(of(ab("zazozon vuorn zodozel vodozel.")), "denial");
    assert.equal(of(ab("zazozon vuarn zodozel vodozel.")), "no");
    assert.equal(of(ab("zazozon vezuyol darl zodozel vodozel.")), "no");
  });

  it("the solver never answers unknown or no where the speaker commits to the claim, nor yes where they do not", async () => {
    // The rows of the reproduction, each with the question asked of it.
    const EATS = ab("yel zodozel vodozel.");
    const SITS = ab("yel zalazun vehohel.");
    const ROWS: [string, string, "yes" | "denial" | "no"][] = [
      [ab("zuwen vuorn zodozel vodozel."), EATS, "denial"],
      [ab("zazozon vezuyol darl zodozel vodozel."), EATS, "no"],
      [ab("zazozon vuorn zodozel vodozel."), EATS, "no"],
      [ab("zuwen vuarn zodozel vodozel."), EATS, "no"],
      [ab("varn zodozel vodozel."), EATS, "no"],
      [ab("zazozon vanam darl zodozel vodozel."), EATS, "no"],
      [ab("zazozon vayebel darl zodozel vodozel."), EATS, "no"],
      [ab("zazozon valewul dohol thobathem."), ab("yel zazozon valewul dohol."), "no"],
      [ab("zuwen vaorn zodozel vodozel."), EATS, "yes"],
      [ab("zuwen varn zodozel vodozel."), EATS, "yes"],
      [ab("zuwen vuorn. zodozel vodozel."), EATS, "denial"],
      [ab("zodozel vodozel xel zazozon vozuyel."), EATS, "no"],
      [ab("zodozel vodozel xul zazozon vozuyel."), EATS, "denial"],
      [ab("zalazun vehohel xal zazozon vozuyel."), SITS, "yes"],
      [ab("zalazun vehohel xel zazozon vozuyel."), SITS, "no"],
      [ab("zalazun vehohel xael zazozon vozuyel."), SITS, "no"],
      [ab("zalazun vehohel xul zazozon vozuyel."), SITS, "denial"],
      [ab("zalazun vehohel xel zazozon vozuyel xal zahelan vezuvel."), SITS, "no"],
      [ab("zalazun vehohel xal zazozon vozuyel xul zahelan vezuvel."), SITS, "no"],
    ];
    const VERDICT = { yes: "yes", denial: "no", no: "unknown" };
    for (const [text, asked, value] of ROWS) {
      const log = buildLog([{ speaker: "A", at: 0, text }], tables);
      const matches = ask(readQuestion(log, asked, tables)[0]!, log, { lexicon: tables });
      assert.deepEqual(matches.map((m) => commitment(standingOf(m.path)).value), [value], text);
      assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, VERDICT[value], text);
    }
  });
});

describe("standing: owners, stacks and frames never asserted", () => {
  const ownerStep = (steps: Step[], owner: "told" | "view") => {
    const step = steps.find((s) => s.kind === "owner" && s.owner === owner);
    assert.ok(step && step.kind === "owner", owner);
    return step;
  };

  it("a hand count after a source: the source tells the claim; with no source it stays unclassified", () => {
    const steps = standingOf(read(ab("zalazun thebam blazozon throdol vudurul."))[0]!.path);
    assert.deepEqual(steps.map(label), ["told"]);
    const told = ownerStep(steps, "told");
    assert.equal(told.party?.kind === "thing" && told.party.root, "azozo");
    assert.equal(commitment(steps, { kind: "told", party: told.party }).value, "yes");
    assert.deepEqual(standingOf(read(ab("zalazun throdol vudurul."))[0]!.path).map(label), ["?lexReading:number:stance"]);
  });

  it("a denial inside a report: the speaker is not committed, the source denies", () => {
    const steps = standingOf(read(ab("zazozon vowurol vul thebam blazozon."))[0]!.path);
    assert.deepEqual(steps.map(label), ["told", "denied"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "owner", step: steps[0] });
    const told = ownerStep(steps, "told");
    assert.equal(told.party?.kind === "thing" && told.party.root, "azozo");
    assert.equal(commitment(steps, { kind: "told", frame: told.frame }).value, "denial");
    assert.equal(commitment(steps, { kind: "told", party: told.party }).value, "denial");
    assert.deepEqual(commitment(steps, { kind: "view" }), { value: "no", why: "absent" });
  });

  it("a report inside a view: the speaker hands to the holder, the holder to the source", () => {
    const steps = standingOf(read(ab("zazozon vowurol thebam blazozon thebamalazun."))[0]!.path);
    assert.deepEqual(steps.map(label), ["view", "told"]);
    const view = ownerStep(steps, "view");
    assert.equal(view.party?.kind === "thing" && view.party.root, "alazu");
    assert.equal(commitment(steps).value, "no");
    assert.deepEqual(commitment(steps, { kind: "view", frame: view.frame }), { value: "no", why: "owner", step: steps[1] });
    assert.equal(commitment(steps, { kind: "told" }).value, "yes");
    const denied = standingOf(read(ab("zazozon vowurol vul thebam blazozon thebamalazun."))[0]!.path);
    assert.deepEqual(denied.map(label), ["view", "told", "denied"]);
    assert.equal(commitment(denied, { kind: "told" }).value, "denial");
  });

  it("a denial inside a view: the holder denies", () => {
    const steps = standingOf(read(ab("zazozon vowurol vul thebamalazun."))[0]!.path);
    assert.deepEqual(steps.map(label), ["view", "denied"]);
    assert.equal(commitment(steps).value, "no");
    assert.equal(commitment(steps, { kind: "view" }).value, "denial");
    assert.deepEqual(commitment(steps, { kind: "told" }), { value: "no", why: "absent" });
  });

  it("a mode outside the owner's reach: no for that owner too", () => {
    const steps = standingOf(read(ab("zalazun huvum vowurol hwuvam."))[0]!.path);
    assert.deepEqual(steps.map(label), ["former", "ruled"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "mode", step: steps[0] });
  });

  it("an unsettled pair: the first step, named, and never asserted", () => {
    const { path } = read(ab("zazozon vowurol thul."))[0]!;
    const [a, b] = [path.frames[0]!.frame, path.frames[0]!.frame];
    const steps = standingOf({ ...path, unsettled: [[a, b]] });
    assert.deepEqual(steps.map(label), ["unsettled"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "unsettled", step: steps[0], pair: [a, b] });
    assert.equal(commitment(steps, { kind: "told" }).value, "no");
  });

  it("an unknown word: unclassified, never asserted", () => {
    const steps = standingOf(read(ab("banozel vowurol."))[0]!.path);
    assert.deepEqual(steps.map(label), ["?lexReading:unknown"]);
    assert.deepEqual(commitment(steps), { value: "no", why: "unclassified", step: steps[0] });
  });

  it("two denials flip back", () => {
    const steps = standingOf(read(ab("zul gogozel vowurol vul."))[0]!.path);
    assert.deepEqual(steps.map(label), ["denied", "denied"]);
    assert.equal(commitment(steps).value, "yes");
  });
});

describe("standing: plain", () => {
  const match = (path: FramePath, switches: Match["switches"] = []): Match =>
    ({ reading: path.readings[path.readings.length - 1]!, binding: { blanks: [], switches }, path, unsettled: path.unsettled, switches }) as Match;

  it("a match through a switch, or with an unsettled pair, is not plain", () => {
    const { path } = read(ab("zazozon vowurol."))[0]!;
    assert.equal(plain(match(path)), true);
    assert.equal(plain(match(path, ["infer"])), false);
    assert.equal(plain(match(path, ["widen"])), false);
    const pair: [Frame, Frame] = [path.frames[0]?.frame as Frame, path.frames[0]?.frame as Frame];
    assert.equal(plain(match({ ...path, unsettled: [pair] })), false);
  });

  // The loop glosses of run.test.ts (`COMMAND_OK`, `COMMAND_BEYOND`, `QUESTIONS`), each with its own act word left off.
  // The old test: every other frame passes through (`passThrough`). The new: no step but the own act word's. They agree
  // but where `plain` was widened on purpose (`WIDENED`).
  const LOOP: string[] = [
    "y-command | y-command | v-walk",
    "y-command | y-question | v-walk",
    "y-command | v-walk | th-physical-met-for-a-while",
    "y-command | th-revelation | v-walk",
    "y-sleepy | y-command | v-walk",
    "y-command | d-door | v-open",
    ab("y-Azozon | y-command | v-walk", "Azozon"),
    "y-command | v-walk | [contrary-to | th-plan-itinerary]",
    "y-command | v-walk | th-not",
    "y-command | v-walk | h-episode-event-ALLOW-said",
    "y-command | v-walk | th-REPORTED",
    ab("y-command | v-walk | th-REPORTED-Azozon", "Azozon"),
    "y-command | v-walk | [th-if | bl-rain]",
    "y-command | v-walk | th-plan-itinerary",
    "y-command | v-walk | th-WANT-these-days",
    "y-command | h-ATTEMPT-trial | v-walk",
    "y-command | h-ABIL-able | v-walk",
    "y-command | h-still | v-walk",
    "y-command | h-RESIDUE | v-walk",
    "y-command | h-always | v-walk | h-FORMER",
    "y-command | th-NOTIONAL | v-walk",
    "y-command | h-always | v-walk",
    "y-command | [b-everything | g-cat] | v-pay",
    "y-command | d-CITE[flaw]# | v-tell",
    ab("y-question | z-Alazun | b-Azozon | v-pay | th-not", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | h-episode-event-ALLOW-said", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | th-MAY", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | th-REPORTED-Ahelan", "Alazun", "Azozon", "Ahelan"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | [th-if | bl-rain]", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | th-plan-itinerary", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | h-ABIL-able | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | h-still | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-question | h-RESIDUE | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-question | th-NOTIONAL | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | [contrary-to | th-plan-itinerary]", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | h-always | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-question | [z-everything | g-cat] | b-Azozon | v-pay", "Azozon"),
    ab("y-question | z-Alazun | d-CITE[flaw]# | v-tell", "Alazun"),
    ab("y-question | y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-Ahelan | y-question | z-Alazun | b-Azozon | v-pay", "Ahelan", "Alazun", "Azozon"),
    ab("y-question | th-hope | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-sleepy | y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | th-MIRATIVE", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | b-Azozon | v-pay | th-physical-met-for-a-while", "Alazun", "Azozon"),
    ab("y-question | z-Alazun | d-door | v-open", "Alazun"),
  ];
  // [gloss, plain now]: the old test said not plain. A standalone `thul` (answer 8), a closed *every K*, the telling of
  // a quote and MIRATIVE are transparent too.
  const WIDENED = new Map<string, boolean>([
    ["y-command | v-walk | th-not", true],
    ["y-command | [b-everything | g-cat] | v-pay", true],
    ["y-command | d-CITE[flaw]# | v-tell", true],
    [ab("y-question | z-Alazun | b-Azozon | v-pay | th-not", "Alazun", "Azozon"), true],
    [ab("y-question | [z-everything | g-cat] | b-Azozon | v-pay", "Azozon"), true],
    [ab("y-question | z-Alazun | d-CITE[flaw]# | v-tell", "Alazun"), true],
    [ab("y-question | z-Alazun | b-Azozon | v-pay | th-MIRATIVE", "Alazun", "Azozon"), true],
    ["y-command | v-walk | th-REPORTED", true],
    ["y-command | h-still | v-walk", true],
    ["y-command | h-RESIDUE | v-walk", true],
    ["y-command | h-always | v-walk", true],
    [ab("y-question | z-Alazun | h-still | b-Azozon | v-pay", "Alazun", "Azozon"), true],
    [ab("y-question | h-RESIDUE | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), true],
    [ab("y-question | z-Alazun | h-always | b-Azozon | v-pay", "Alazun", "Azozon"), true],
  ]);

  it("agrees with the old pass-through test, but where widened", () => {
    const disagree = LOOP.flatMap((gloss) => {
      const { reading, path } = read(glossToAgeben(gloss, tables, index))[0]!;
      const own = reading.frames.find((f) => f.key === "edge:force");
      const rest = path.frames.map((pf) => pf.frame).filter((f) => f !== own);
      const old = rest.every((f) => passThrough(f, rest) !== undefined);
      const now = standingOf(path).every((s) => (s.kind === "mode" || s.kind === "owner") && s.frame === own);
      return now === (WIDENED.get(gloss) ?? old) ? [] : [`${gloss}: old ${old}; steps ${standingOf(path).map(label).join(", ")}`];
    });
    assert.deepEqual(disagree, []);
  });
});

describe("standing: past a period, calls and replies", () => {
  /** The path of the last reading of a text. */
  const last = (text: string): FramePath => read(text).at(-1)!.path;

  it("a hinge's clause past a period stands as in the hinge's own sentence", () => {
    const steps = (text: string): string[] => standingOf(last(text)).map(label);
    assert.deepEqual(steps(ab("zazozon vowurol thohem blarl. zodozel vodozel.")), ["supposed"]);
    assert.deepEqual(steps(ab("zazozon vowurol thohem blarl. zodozel vodozel vul.")), ["supposed", "denied"]);
    // The denial and the restrictor of the hinge's own clause stay out of it.
    for (const text of [ab("zazozon vowurol vul thahum blarl. zodozel vodozel."), ab("zazozon vowurol hal thahum blarl. zodozel vodozel.")]) assert.deepEqual(steps(text), [], text);
    // A binder that reaches into the clause (joins.md#everything-ua) does not take the hinge's place.
    for (const text of [ab("zual gogozel vezuvel thahum blarl. zogozer guzemel."), ab("zual gogozel vezuvel thebem thahum blarl. zogozer guzemel.")]) assert.deepEqual(steps(text), [], text);
    assert.deepEqual(steps(ab("zual gogozel vezuvel thohem blarl. zogozer guzemel.")), ["supposed"]);
  });

  it("calledFor: an ought or a command, turned round by a denial of the act or a prohibition", () => {
    const called = (text: string) => calledFor(standingOf(last(text)));
    assert.equal(called(ab("zayan valewul dohol thobathem.")), "for");
    assert.equal(called(ab("zayan valewul vul dohol thobathem.")), "against");
    assert.equal(called(ab("yol valewul dohol.")), "for");
    assert.equal(called(ab("yul valewul dohol.")), "against");
    assert.equal(called(ab("yol valewul dohol thobathem.")), "for");
    assert.equal(called(ab("yul valewul dohol thobathem.")), "against");
    for (const text of [ab("zayan valewul dohol."), ab("zohol vagowum vul."), ab("yel zayan valewul dohol thobathem.")]) assert.equal(called(text), undefined, text);
  });

  it("replyTo: a firm polar word, or your own confirming or denying of that same claim", () => {
    const says = (text: string) => replyTo(last(ab(`zohol vagowum. ${text}`)))?.says;
    for (const yes of [ab("yaol."), ab("zuwen vaorn darth.")]) assert.equal(says(yes), "yes", yes);
    for (const no of [ab("yuol."), ab("zuwen vuorn darth.")]) assert.equal(says(no), "no", no);
    for (const other of [ab("yaom."), ab("yaor."), ab("yuom."), ab("yel yaol."), ab("zazozon vaorn darth."), ab("zuwen vaorn darl zohor vagowum.")]) assert.equal(says(other), undefined, other);
  });
});
