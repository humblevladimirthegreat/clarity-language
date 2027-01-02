import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { buildLog, readQuestion } from "./log.js";
import { inRange } from "./value.js";
import { translate } from "./translate.js";
import { leftWhole } from "./translate-types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const here = dirname(fileURLToPath(import.meta.url));
const fixtures = join(here, "fixtures");
const tables = loadDefaultTables();
const index = bareGlossIndex(tables);

/** A solver fixture's entries: label, Ageben line, English. */
function entries(file: string): { label: string; text: string }[] {
  return readFileSync(join(fixtures, file), "utf8")
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").filter((l) => l && !l.startsWith("#")))
    .filter((lines) => lines.length)
    .map((lines) => ({ label: lines[0]!.replace(/^@ /, ""), text: lines[1]! }));
}

/** A fixture line's turn: a leading "Name: " sets its speaker, as the log reader does; else the default speaker "a". */
const named = (line: string, at: number) => {
  const m = /^([A-Z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line);
  return m ? { speaker: m[1]!, at, text: m[2]! } : { speaker: "a", at, text: line };
};
const logOf = (texts: string[]) => buildLog(texts.map((text, at) => named(text, at)), tables);
const program = (...texts: string[]) => translate(logOf(texts), { lexicon: tables });
const fromGloss = (gloss: string): string => glossToAgeben(gloss, tables, index) + ".";
const fixtureFiles = readdirSync(fixtures).filter((f) => /^solve-.*\.txt$/.test(f));
/** Each solver fixture's log, built once: parsing it is nearly all of a fixture test's time, and `translate()` does not change it. */
const fixtureLogs = new Map<string, ReturnType<typeof logOf>>();
const fixtureLog = (file: string) => fixtureLogs.get(file) ?? fixtureLogs.set(file, logOf(entries(file).map((e) => e.text))).get(file)!;

describe("translate: golden program per solver fixture", () => {
  for (const file of fixtureFiles) {
    it(file, () => {
      const list = entries(file);
      const log = fixtureLog(file);
      const t = translate(log, { lexicon: tables });
      assert.deepEqual(t.left.filter(leftWhole), [], "every fixture reading has a row");
      // The golden file names each reading id's fixture label, so a reader can follow it. A reading belongs to the log
      // entry that holds it (or holds the top-level reading it sits in, as an aside's statement does), and the entry's `at` is its fixture index.
      const owner = new Map(log.entries.flatMap((e) => e.readings.map((r) => [r.id, e.at] as const)));
      const entryAt = (id: string) => owner.get(id) ?? [...owner].find(([top]) => id.startsWith(`${top}.`) || id.startsWith(`${top}/`))?.[1];
      const labels = t.readings.map((id) => `% ${id} = ${list[entryAt(id) ?? -1]?.label}`).join("\n");
      const text = `${labels}\n\n${t.program}`;
      const golden = join(fixtures, file.replace(/\.txt$/, ".lp"));
      if (process.env["UPDATE_GOLDEN"] || !existsSync(golden)) writeFileSync(golden, text);
      assert.equal(text, readFileSync(golden, "utf8"), `golden differs: rerun with UPDATE_GOLDEN=1 if the change is meant (${golden})`);
    });
  }
});

describe("translate: MAY and or (R3-1, R3-5, R3-7)", () => {
  it("the unpicked marker keeps MAY and leaves its ending unclaimed (knowing.md#when-unsure)", () => {
    const text = ab("zahelan wohevem thomam vagamul.");
    const reading = logOf([text]).readings[0]!;
    const may = reading.frames.find((f) => f.key === "overlay:may:stance")!;
    assert.deepEqual(may.values, { gloss: "MAY", unpicked: "abstract" }, "no `ending`: the follow-up member is not claimed");
    assert.deepEqual(may.details?.map((d) => `${d.kind} ${d.key}`), ["unpicked overlay:unpicked:nextDescriber"]);
    assert.deepEqual(reading.unread, []);
    const marked = program(text);
    assert.deepEqual(marked.left, []);
    assert.equal(marked.program, program(ab("zahelan thomam vagamul.")).program, "the same MAY rule as the bare host");
  });

  it("the unpicked marker before the tie or a hooked join sits on that join's part (comparatives.md#equatives-oe-shared-scale)", () => {
    for (const [text, values] of [
      [ab("zazozon zalazun wohevem zoem gamahum."), { series: "equalRank", unpicked: "abstract" }],
      [ab("zazozon wohevem zexam blohahal vowurol."), { series: "and", hook: ab("el"), unpicked: "abstract" }],
    ] as const) {
      const reading = logOf([text]).readings[0]!;
      const list = reading.claim.roles.subject;
      assert.equal(list?.kind, "list", text);
      if (list?.kind !== "list") continue;
      assert.deepEqual(list.values, values, ab(`${text}: no \`ending\`, the -m member is not claimed`, "-m"));
      assert.deepEqual(list.parts[0]!.values, values, text);
      assert.deepEqual(list.parts[0]!.details?.map((d) => `${d.kind} ${d.key} ${d.words[0]!.raw}`), [ab("unpicked overlay:unpicked:nextDescriber wohevem", "wohevem")], text);
      assert.deepEqual(reading.unread, [], text);
    }
  });

  it(ab("the unpicked marker before the tie gives the bare zoem tie (knowing.md#when-unsure, row 24)", "zoem"), () => {
    const marked = program(ab("zazozon zalazun wohevem zoem gamahum."));
    assert.deepEqual(marked.left, []);
    assert.equal(marked.program, program(ab("zazozon zalazun zoem gamahum.")).program, ab("the same tie(…,abstract) as the bare zoem", "zoem"));
    assert.match(marked.program, ab(/holds\(tie\(dt\("slot:adj","gamahum"\),azozo,alazu,abstract\)\)/, "gamahum"));
  });

  it("the /ɡ/ unpicked marker beside a stand-in sits on its standIn link (stand-in-vowels.md#stand-in)", () => {
    for (const [text, marker] of [
      [ab("zazozon vezuyol darm gohevem zalazun vehohel."), ab("gohevem")],
      [ab("zazozon vezuyol glohevem darm zalazun vehohel."), ab("glohevem")],
    ] as const) {
      const reading = logOf([text]).readings[0]!;
      const standIn = reading.links.find((l) => l.kind === "standIn")!;
      assert.equal(standIn.values?.["unpicked"], "standInOpen", text);
      assert.equal(standIn.values?.["ending"], undefined, ab(`${text}: the -rm member is not claimed`, "-rm"));
      assert.deepEqual(standIn.details?.map((d) => `${d.kind} ${d.key} ${d.words[0]!.raw}`), [`unpicked overlay:unpicked:adjective ${marker}`], text);
      assert.deepEqual(reading.unread, [], text);
      assert.deepEqual(program(text).left, [], text);
    }
  });

  it("the MAY rows that have none yet are left out", () => {
    const key = (text: string) => program(text).left.map((l) => l.key ?? l.construction);
    // R4b-25 (D5): MAY on an only-if hinge's condition now has its row.
    assert.deepEqual(key(ab("zalazun vehohel thebem blarl zazozon thomam vowurol.")), []);
    // A carried holder on MAY beside a hinge (R4b-27 builds it on a plain claim only).
    assert.deepEqual(key(ab("zalazun theyomazozon vudurul. thomam zalazun vehohel thohem blarl zazozon vowurol.")), ["frameCombination"]);
    // MAY over `huam` or `hal` over MAY (R4b-22, R4b-23 build only `hual` / `hal` under MAY and `hual` over it), and other stance numbers.
    assert.deepEqual(key(ab("thomam zazozon vowurol huam.")), ["lexReading:restrictor"]);
    assert.deepEqual(key(ab("hal zazozon vowurol thomam.")), ["lexReading:restrictor"]);
    assert.deepEqual(key(ab("zalazun vudurul th_3.")), ["lexReading:number:stance"]);
  });

  it("an or list's items are pooled as terms, with their slots", () => {
    const t = program(ab("zazozon vowurol veruvol vel."));
    assert.ok(t.terms.has("owuro(z(azozo))") && t.terms.has("eruvo(z(azozo))"));
    assert.deepEqual([...t.slots.keys()], ['i("t:0.0",1)', 'i("t:0.0",2)']);
  });
});

describe("translate: encoding", () => {
  it("Clingo 5 / 6 common ground: no classical negation, no conditional literal in a body, no `_` inside `not`, no integer division or modulo", () => {
    for (const file of fixtureFiles) {
      const { program: text } = translate(fixtureLog(file), { lexicon: tables, switches: { widen: true, defaults: true, closed: true } });
      const rules = text.split("\n").filter((l) => l && !l.startsWith("%"));
      assert.ok(!rules.some((l) => /(^|[\s,(])-holds/.test(l)), `${file}: a denial is holds(neg(T))`);
      assert.ok(!rules.some((l) => /:-.*[^:]:[^-]/.test(l.replace(/"[^"]*"/g, ""))), `${file}: no conditional literal`);
      assert.ok(!rules.some((l) => /not [^,.]*\b_\b/.test(l)), `${file}: no _ inside not`);
      // Clingo 6 floors `/` where Clingo 5 truncates, so `\` (modulo) is banned with it; a directive's `name/N` signature is not division.
      const code = rules.filter((l) => !l.startsWith("#")).map((l) => l.replace(/"[^"]*"/g, "").replace(/%.*$/, ""));
      assert.ok(!code.some((l) => /[/\\]/.test(l)), `${file}: no integer division or modulo`);
    }
  });

  it("every reading is switched by on(Id), and every rule has its fired twin", () => {
    const t = program(ab("zazozon vowurol."), ab("zalazun vehohel thohem blarl zazozon vowurol."));
    assert.deepEqual(t.readings, ["t:0.0", "t:0.1"]);
    const lines = t.program.split("\n");
    lines.forEach((line, i) => {
      if (/^(holds|clash|count|detail|always|never|\{)/.test(line) && line.includes('on("')) assert.match(lines[i + 1] ?? "", /^fired\(/, line);
    });
  });

  it(ab("row 5: unless (`thohem blurl`) writes the condition negated and swaps its truth pair"), () => {
    const t = program(ab("zazozon vowurol thohem blurl zalazun vezuvel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(if\(neg\(c\("t:0\.0"\)\),o\("t:0\.0"\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- holds\(if\(neg\(c\("t:0\.0"\)\),o\("t:0\.0"\)\)\), fits\(P,c\("t:0\.0"\)\), holds\(neg\(P\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ezuve\(z\(alazu\)\)\) :- .*fits\(P,o\("t:0\.0"\)\), holds\(neg\(P\)\), on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(program(ab("zazozon vowurol thohem blarl zalazun vezuvel.")).program, /neg\(c\(/);
  });

  it("row 66: a share is the part, by its event and part letter, and derives nothing about the participant", () => {
    const t = program(ab("zazozon dalazun vabuvul."), ab("zahelan dwuzem vayebel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ayebe\(z\(ahela\),d\(part\("t:0\.0",z\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ayebe\(z\(ahela\),d\(azozo\)\)\)/m, "nothing is said of the person");
    // The same event's other part is another term.
    assert.match(program(ab("zazozon dalazun vabuvul."), ab("zahelan dwudem vayebel.")).program, /^holds\(ayebe\(z\(ahela\),d\(part\("t:0\.0",d\)\)\)\) :- /m);
  });

  it("row 66: a tag pair's share is both parts, and says whose it is where others filled one too (tag-pronouns.md#tag-pairs)", () => {
    const seen = (event: string, share: string): string => /^holds\(ayebe\(z\(ahela\),d\((.*)\)\)\) :- /m.exec(program(event, ab(`zahelan ${share} vayebel.`)).program)![1]!;
    const told = ab("zazozon zwal balazun bwol vezuyol.");
    assert.deepEqual([ab("dwaom"), ab("dwam"), ab("dwom")].map((share) => seen(told, share)), ['part("t:0.0",z,b)', 'part("t:0.0",z)', 'part("t:0.0",b)']);
    const three = ab("zazozon zwal zodozel zwel zam balazun bwol vezuyol.");
    assert.deepEqual([ab("dwaom"), ab("dwoem"), ab("dwaem"), ab("dwem"), ab("dwom")].map((share) => seen(three, share)), ['part("t:0.0",z,b,"1+")', 'part("t:0.0",z,b,"2+")', 'part("t:0.0",z,"1+2")', 'part("t:0.0",z,"2")', 'part("t:0.0",b)']);
  });

  it(ab("row 66: a practice (`dwozem`) is another part than what was done this time"), () => {
    assert.match(program(ab("zazozon veduyol."), ab("zahelan dwozem vayebel.")).program, /^holds\(ayebe\(z\(ahela\),d\(part\("t:0\.0",z,o\)\)\)\) :- /m);
  });

  it("rows 96 and 97: a pointer to a part no word fills is what filled it, by its event and part letter", () => {
    const whoever = program(ab("dugedel vayebel."), ab("zwuzur veruvol."), ab("zwuzer vowurol."));
    assert.deepEqual(whoever.left, []);
    assert.match(whoever.program, /^holds\(eruvo\(z\(filled\("t:0\.0",z\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.match(whoever.program, /^holds\(owuro\(z\(filled\("t:0\.0",z\)\)\)\) :- on\("t:0\.2"\)\.$/m);
    const sees = (word: string): string => /^holds\(ayebe\(z\(ahela\),d\((.*)\)\)\) :- /m.exec(program(ab("zazozon veruvol."), ab(`zahelan ${word} vayebel.`)).program)![1]!;
    assert.deepEqual([ab("dwuger"), ab("dwuher"), ab("dwuther"), ab("dwuwer"), ab("dwoher")].map(sees), ["g", "h", "th", "w", "h,o"].map((p) => `filled("t:0.0",${p})`));
    assert.equal(sees(ab("dwuhel")), ab('pro("t:0.1","dwuhel")', "dwuhel"));
    assert.equal(sees(ab("dwuver")), "eruvo", "the event pointer is the event");
  });

  it(ab("roles.md#the-extra-b-party-b: a role compound on `-r` is the participant of the event it resumes, or what filled that part unsaid", "-r"), () => {
    const doer = (...texts: string[]): string => /^holds\(ozuye\(z\((.*)\)\)\) :- /m.exec(program(...texts).program)![1]!;
    assert.equal(doer(ab("zazozon vowurol."), ab("zwuzowuror vozuyel.")), "azozo");
    assert.equal(doer(ab("zazozon dalazun vayebel."), ab("zwudayeber vozuyel.")), "alazu");
    assert.equal(doer(ab("zazozon vayebel."), ab("zwudayeber vozuyel.")), 'filled("t:0.0",d)');
    assert.notEqual(doer(ab("zazozon vowurol."), ab("zwuzowurol vozuyel.")), "azozo", ab("on `-l` it is anyone who walks", "-l"));
    // One that points at its own clause's verb names nobody else, and never a part of its own reading, whose id no question shares (say-people-places.md).
    assert.match(program(ab("zalazun vayebel dwudayeber")).program, /^holds\(ayebe\(z\(alazu\),d\(ayebe\)\)\) :- /m);
  });

  it(ab("here-there.md#deixis: *I* outside a quote, after `darl` too, is the turn's speaker, which its `speaker` link uses"), () => {
    const darl = program(ab("zalazun vezuyol darl zodozel vehohel em bluwen."));
    assert.deepEqual(darl.left, []);
    assert.match(darl.program, ab(/^holds\(ezuyo\(z\(alazu\),d\(cl\(ehohe\(z\(odoze\),w\(dt\("hookJob:extraNoun","em",sp\("a"\),w\)\)\)\)\)\)\) :- /m, "em"));
    assert.deepEqual(program(ab("zuwen vehohel.")).left, []);
    // So does one that bounds a hooked join (hooked-joins.md#hooked-joins), the bound a detail of the one it leaves unnamed.
    const forMe = program(ab("doxar bluwen vuzuvem."));
    assert.deepEqual(forMe.left, []);
    assert.match(forMe.program, ab(/^detail\(ls\("t:0\.0",d\),dt\("word:hookedJoin","doxar bluwen",sp\("a"\),w\)\) :- /m, "doxar bluwen"));
  });

  it(ab("row 64: the sentence after a speech-act verb is its object, as the verb with `darth` writes it"), () => {
    const t = program(ab("zazozon varn zalazun vehohel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, ab(/^holds\(varn\(z\(azozo\),d\(cl\(ehohe\(z\(alazu\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m, "varn"));
    assert.doesNotMatch(t.program, /^holds\(ehohe\(/m, "the content is not claimed");
    assert.match(program(ab("zalazun vehohel."), ab("zazozon varn darth.")).program, ab(/^holds\(varn\(z\(azozo\),d\(cl\(ehohe\(z\(alazu\)\)\)\)\)\) :- on\("t:0\.1"\)\.$/m, "varn"));
    assert.match(program(ab("zazozon balazun vorn zahelan vehohel.")).program, ab(/^holds\(vorn\(z\(azozo\),d\(cl\(o,ehohe\(z\(ahela\)\)\)\),b\(alazu\)\)\) :- /m, "vorn"));
    // The sentence starts right after the verb, with or without a `/z/`.
    const paid = program(ab("zazozon varn varal balazun."));
    assert.deepEqual(paid.left, []);
    assert.match(paid.program, ab(/^holds\(varn\(z\(azozo\),d\(cl\(ara\(b\(alazu\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m, "varn"));
  });

  it("R1-2: no K with a verb denies the head; with no verb the kind itself clashes", () => {
    const t = program(ab("zul gobozal vewobol."), ab("zul godozel vuzuvem."));
    assert.match(t.program, /^holds\(neg\(ewobo\(z\(X\)\)\)\) :- holds\(isa\(X,oboza\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^clash\(none\("t:0\.1"\)\) :- holds\(isa\(X,odoze\)\), on\("t:0\.1"\)\.$/m);
  });

  it("row 8: a closed universal with its verb denied denies each member", () => {
    const t = program(ab("zual gogozel vezuvel vul."));
    assert.match(t.program, /^holds\(neg\(ezuve\(z\(X\)\)\)\) :- holds\(isa\(X,ogoze\)\), on\("t:0\.0"\)\.$/m);
  });

  it("row 8: a hinge on a closed universal takes the kind in its body, through the member's conditional (R4e decision 2)", () => {
    const t = program(ab("zual gebezel vewobol thohem blarl zazozon vowurol."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(if\(c\("t:0\.0"\),o\("t:0\.0"\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(if\(c\("t:0\.0",X\),o\("t:0\.0",X\)\)\) :- holds\(if\(c\("t:0\.0"\),o\("t:0\.0"\)\)\), holds\(isa\(X,ebeze\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ewobo\(z\(X\)\)\) :- holds\(if\(c\("t:0\.0",X\),o\("t:0\.0",X\)\)\), holds\(isa\(X,ebeze\)\), fits\(c\("t:0\.0",X\),P\), holds\(P\), on\("t:0\.0"\)\.$/m);
  });

  it("R4b-16: a resume pronoun in a universal hinge's condition is the member, with per-member slots", () => {
    const t = program(ab("zual gogozel vezuvel thohem blarl zogozer guzemel."), ab("zazozon gogozel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(isa\(X,uzeme\)\)\) :- holds\(if\(c\("t:0\.0",X\),o\("t:0\.0",X\)\)\), holds\(isa\(X,ogoze\)\), fits\(P,o\("t:0\.0",X\)\), holds\(neg\(P\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^fits\(c\("t:0\.0",azozo\),isa\(azozo,uzeme\)\)\.$/m);
    assert.ok(t.conditionals.has('if(c("t:0.0",azozo),o("t:0.0",azozo))'));
    // Only a member the log states of the kind gets slots.
    assert.ok(!t.slots.has('c("t:0.0",X)') && !t.slots.has('c("t:0.0")'));
  });

  it(ab("R1-9: standalone thul or thal keeps the claim and notes its frame (verb-and-stance-joins.md#standalone-stance-joins)", "thul", "thal"), () => {
    for (const [text, key] of [[ab("zazozon vowurol thul."), "joinSeries:not:standalone"], [ab("zazozon vowurol thal."), "joinSeries:and:standalone"]]) {
      const t = program(text!);
      assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m, text);
      assert.deepEqual(t.notes.map((n) => n.frame.key), [key], text);
    }
  });

  it("a frame with no row leaves its reading out, reported", () => {
    const t = program(ab("zazozon vowurol."), fromGloss(ab("y-question | z-Azozon | v-walk", "Azozon")));
    assert.deepEqual(t.readings, ["t:0.0"]);
    assert.deepEqual(t.left.map((l) => [l.reading, l.reason]), [["t:1.0", "noRow"]]);
  });

  it(ab("a collective -x verb under zual + kind gets no per-member rule: the reading is left out, reported", "zual"), () => {
    const t = program(ab("zual gogozel vezuvelx."));
    assert.deepEqual(t.readings, []);
    assert.doesNotMatch(t.program, /ezuve/);
    assert.deepEqual(t.left.map((l) => [l.reading, l.reason, l.key]), [["t:0.0", "noRow", "joinSeries:everythingBut"]]);
  });

  it("closed world: a candidate per ground term, under switch(closed)", () => {
    const t = translate(logOf([ab("zazozon vowurol.")]), { switches: { closed: true } });
    assert.match(t.program, /^switch\(closed\)\.$/m);
    assert.match(t.program, /^candidate\(owuro\(z\(azozo\)\)\)\.$/m);
  });
});

describe("translate: holders and say words (R2-1, R2-4)", () => {
  const holds = (t: ReturnType<typeof program>): string[] => t.program.split("\n").filter((l) => /^(holds|via)\(.*on\("/.test(l));

  it("row 1: a holder's view is wrapped, never your claim; its channel is data", () => {
    assert.deepEqual(holds(program(ab("zalazun theyomazozon vudurul."))), ['via("t:0.0",clues) :- on("t:0.0").', 'holds(view(azozo,uduru(z(alazu)))) :- on("t:0.0").']);
  });

  it(ab("row 3, R2-4: -r resumes its root; -x, the interlocutors and the generic pronoun are their own holders", "-r"), () => {
    assert.match(program(ab("zazozon vowurol. zalazun theyomazozor vudurul.")).program, /^holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.match(program(ab("zalazun theyomazozonx vudurul.")).program, /^holds\(view\(grp\(azozo\),/m);
    assert.match(program(ab("zalazun theyomayan vudurul.")).program, /^holds\(view\(we\(0\),/m);
    assert.match(program(ab("theyomeyen zalazun vudurul.")).program, /^holds\(view\(generic,/m);
    assert.match(program(ab("zalazun theyomeyel vudurul.")).program, /^holds\(isa\(nm\("t:0\.0",h\),eye\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("a holder on MAY is a choice of its view (R2-3); R4a-4: the topic pronoun holder is its topic, its link used", () => {
    assert.match(program(ab("zalazun thomamazozon vudurul.")).program, /^\{ holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) \} :- on\("t:0\.0"\)\.$/m);
    // R4d-1: the topic word is a note, so nothing is left.
    assert.deepEqual(program(ab("xazozon theyomalen zalazun vudurul.")).left.map((l) => l.key), []);
  });

  it("row 4: who has the say, by part and ending; pair reach e on z keeps its bl- word as to(X)", () => {
    assert.match(program(ab("zazozon vowurol hwuval.")).program, /^holds\(say\(rules,v,close,open,concrete,owuro\(z\(azozo\)\)\)\) :- on/m);
    assert.match(program(ab("zazozon vowurol hwuvam blalazun.")).program, /^holds\(say\(alazu,v,close,open,abstract,owuro\(z\(azozo\)\)\)\) :- on/m);
    assert.match(program(ab("zazozon vowurol hwuvam.")).program, /^holds\(say\(sp\("a"\),v,close,open,abstract,/m);
    assert.match(program(ab("zalazun vezuvel hwuvur.")).program, /^holds\(say\(unsaid,v,close,close,resume,/m);
    assert.match(program(ab("zuwen vowurol hwezal blahelan.")).program, /^holds\(say\(sp\("a"\),z,front,open,concrete,owuro\(z\(sp\("a"\)\)\),to\(ahela\)\)\) :- on/m);
    assert.doesNotMatch(program(ab("zazozon vowurol hwuval.")).program, /^holds\(owuro/m);
  });

  it("two say words in one clause: each is its own say term over the claim, as across two turns (permission-consent.md#say-reach)", () => {
    const say = (text: string) => program(text).program.split("\n").filter((l) => l.startsWith("holds(say(") && l.includes(":- on("));
    const one = program(ab("zazozon vowurol hwovam hwuvum."));
    assert.deepEqual(one.left, []);
    assert.deepEqual(say(ab("zazozon vowurol hwovam hwuvum.")), [...say(ab("zazozon vowurol hwovam.")), ...say(ab("zazozon vowurol hwuvum."))].map((l) => l.replace("t:0.1", "t:0.0")));
    assert.deepEqual(program(ab("zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.")).left, []);
    // Beside a frame that shapes the wrap, a further say word has no row yet.
    assert.deepEqual(program(ab("thomam zazozon vowurol hwuval hwuvul.")).left.map((l) => l.key), ["wordFamily:say"]);
  });

  it("R4a-12 (D1): a say word over a hinge leaves a condition with a frame and a carried holder, and reads *even if* whole", () => {
    const leftOf = (...texts: string[]) => program(...texts).left.map((l) => `${l.reading} ${l.reason} ${(l.unused ?? [l.key ?? l.construction]).join(",")}`);
    const cases: [string[], string[]][] = [
      [[ab("zazozon dodozel vayebel hwoval thebem blarl zalazun vowurol.")], []],
      // A new member in the condition (`zul gazozon`) has no row there.
      [[ab("zazozon dodozel vayebel hwoval thebem blarl zul gazozon dalazun vowurol.")], ["t:0.0 noRow overlay:clause_hinge:stance"]],
      // `thezem` before the hinge is *even if*, read with it.
      [[ab("zazozon dodozel vayebel hwovol thezem thohem blarl zazozor dodozel vowurol.")], []],
      // A channel and its holder carried over from the turn before.
      [[ab("zazozon thebamalazun vowurol."), ab("zazozon dodozel vayebel hwovol thezem thohem blarl zazozor dodozel vowurol.")], ["t:0.1 noRow frameCombination"]],
    ];
    assert.deepEqual(cases.map(([texts]) => leftOf(...texts)), cases.map(([, want]) => want));
  });
});

describe("translate: ranges (ranges.md#ranges, open-ranges.md#rays)", () => {
  const v = (value: number) => ({ kind: "scalar" as const, value });
  const end = (value: number) => ({ value: v(value) });
  it(ab("oel keeps both ends, uel leaves out the end said second, uol both, ual keeps the outside; a ray's infinite end", "oel", "uel", "uol", "ual"), () => {
    const cases: [number, Parameters<typeof inRange>[1], boolean][] = [
      [3, { first: end(3), second: end(5), hook: ab("oel") }, true],
      [5, { first: end(3), second: end(5), hook: ab("uel") }, false],
      [3, { first: end(5), second: end(3), hook: ab("uel") }, false],
      [4, { first: end(5), second: end(3), hook: ab("uel") }, true],
      [3, { first: end(3), second: end(5), hook: ab("uol") }, false],
      [6, { first: end(3), second: end(5), hook: ab("ual") }, true],
      [4, { first: end(3), second: end(5), hook: ab("ual") }, false],
      // +∞ down to 3 with 3 left out is more than 3; −∞ up to 5 is at most 5.
      [5, { first: { infinite: 1 }, second: end(3), hook: ab("uel") }, true],
      [3, { first: { infinite: 1 }, second: end(3), hook: ab("uel") }, false],
      [5, { first: { infinite: -1 }, second: end(5), hook: ab("oel") }, true],
      [6, { first: { infinite: -1 }, second: end(5), hook: ab("oel") }, false],
    ];
    assert.deepEqual(cases.map(([x, range]) => inRange(v(x), range)), cases.map(([, , want]) => want));
  });
});

describe("translate: a short reply's own parts, through the rebuilt reading (fill-ask-jobs.md#short-replies)", () => {
  const leftOf = (...texts: string[]) => program(...texts).left.map((l) => `${l.reading} ${l.reason} ${(l.unused ?? [l.key]).join(",")}`);
  it("a reply's content is used as a full clause's is", () => {
    for (const reply of [ab("herom blarl zodozel gelazem."), ab("huxal blarl zodozel gelazem.")]) assert.deepEqual(leftOf(ab("zazozon vowurol."), reply), [], reply);
    assert.deepEqual(leftOf(ab("zazozon vehohel al blohahal."), ab("zalazun vowurol."), ab("zarx ar.")), [ab('t:0.2 dropped list joinSeries:and "zarx"', "zarx")]);
    assert.deepEqual(leftOf(ab("zazozon vowurol."), ab("vul.")), []);
    assert.deepEqual(leftOf(ab("zazozon vowurol vul."), ab("vul.")), []);
  });
  it("a stand-in with no content, or a point-back hook with no landmark, is left as in the full clause", () => {
    const pairs: [string[], string][] = [
      [[ab("zazozon vowurol."), ab("herom blarl.")], ab("zazozon vowurol herom blarl.")],
      [[ab("zazozon vowurol."), ab("huxal blarl.")], ab("zazozon vowurol huxal blarl.")],
      [[ab("zazozon vowurol."), ab("zarx ar.")], ab("zarx vowurol ar.")],
    ];
    const tail = (left: string[]) => left.map((l) => l.replace(/^\S+ /, ""));
    for (const [reply, full] of pairs) assert.deepEqual(tail(leftOf(...reply)), tail(leftOf(full)), reply.join(" "));
  });
});

describe("translate: a NOTIONAL question takes its supposition from the reader's link (reader-solver boundary B5)", () => {
  // The question's id has no `?`: only the `supposition` link (readQuestion) names the view it asks inside.
  const holderOf = (texts: string[], question: string): unknown => {
    const log = logOf(texts);
    // The solver translates a question without its ask force, naming it as the question (solve-questions.ts `prepare`).
    const read = readQuestion(log, question, tables)[0]!;
    const asked = { ...read, frames: read.frames.filter((f) => f.family !== "force") };
    const wrap = translate({ readings: [...log.readings, asked], entries: log.entries }, { lexicon: tables, question: asked.id }).wraps.get(asked.id);
    return wrap?.kind === "view" ? wrap.holder : undefined;
  };
  it("the latest stated NOTIONAL reading's view; with none, the question's own holder", () => {
    const pair = [ab("zazozon theyum vowurol."), ab("zazozon theyum vowurol vul.")];
    assert.equal(holderOf(pair, ab("yel zazozon theyum vowurol.")), `notional(${JSON.stringify(logOf(pair).readings[1]!.id)})`);
    assert.equal(holderOf([ab("zazozon theyum vowurol."), ab("zazozon vehohel.")], ab("yel zazozon theyum vehohel.")), `notional(${JSON.stringify(logOf([ab("zazozon theyum vowurol.")]).readings[0]!.id)})`);
    // No link: the question's own holder (its id counts the log's utterance), which nothing holds.
    assert.equal(holderOf([ab("zazozon vowurol.")], ab("yel zazozon theyum vowurol.")), 'notional("q:1.0")');
  });
});
