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
    const text = "zahelan wohevem thomam vagamul.";
    const reading = logOf([text]).readings[0]!;
    const may = reading.frames.find((f) => f.key === "overlay:may:stance")!;
    assert.deepEqual(may.values, { gloss: "MAY", unpicked: "abstract" }, "no `ending`: the follow-up member is not claimed");
    assert.deepEqual(may.details?.map((d) => `${d.kind} ${d.key}`), ["unpicked overlay:unpicked:nextDescriber"]);
    assert.deepEqual(reading.unread, []);
    const marked = program(text);
    assert.deepEqual(marked.left, []);
    assert.equal(marked.program, program("zahelan thomam vagamul.").program, "the same MAY rule as the bare host");
  });

  it("the unpicked marker before the tie or a hooked join sits on that join's part (comparatives.md#equatives-oe-shared-scale)", () => {
    for (const [text, values] of [
      ["zazozon zalazun wohevem zoem gamahum.", { series: "equalRank", unpicked: "abstract" }],
      ["zazozon wohevem zexam blohahal vowurol.", { series: "and", hook: "el", unpicked: "abstract" }],
    ] as const) {
      const reading = logOf([text]).readings[0]!;
      const list = reading.claim.roles.subject;
      assert.equal(list?.kind, "list", text);
      if (list?.kind !== "list") continue;
      assert.deepEqual(list.values, values, `${text}: no \`ending\`, the -m member is not claimed`);
      assert.deepEqual(list.parts[0]!.values, values, text);
      assert.deepEqual(list.parts[0]!.details?.map((d) => `${d.kind} ${d.key} ${d.words[0]!.raw}`), ["unpicked overlay:unpicked:nextDescriber wohevem"], text);
      assert.deepEqual(reading.unread, [], text);
    }
  });

  it("the unpicked marker before the tie gives the bare zoem tie (knowing.md#when-unsure, row 24)", () => {
    const marked = program("zazozon zalazun wohevem zoem gamahum.");
    assert.deepEqual(marked.left, []);
    assert.equal(marked.program, program("zazozon zalazun zoem gamahum.").program, "the same tie(…,abstract) as the bare zoem");
    assert.match(marked.program, /holds\(tie\(dt\("slot:adj","gamahum"\),azozo,alazu,abstract\)\)/);
  });

  it("the /ɡ/ unpicked marker beside a stand-in sits on its standIn link (stand-in-vowels.md#stand-in)", () => {
    for (const [text, marker] of [
      ["zazozon vezuyol darm gohevem zalazun vehohel.", "gohevem"],
      ["zazozon vezuyol glohevem darm zalazun vehohel.", "glohevem"],
    ] as const) {
      const reading = logOf([text]).readings[0]!;
      const standIn = reading.links.find((l) => l.kind === "standIn")!;
      assert.equal(standIn.values?.["unpicked"], "standInOpen", text);
      assert.equal(standIn.values?.["ending"], undefined, `${text}: the -rm member is not claimed`);
      assert.deepEqual(standIn.details?.map((d) => `${d.kind} ${d.key} ${d.words[0]!.raw}`), [`unpicked overlay:unpicked:adjective ${marker}`], text);
      assert.deepEqual(reading.unread, [], text);
      assert.deepEqual(program(text).left, [], text);
    }
  });

  it("the MAY rows that have none yet are left out", () => {
    const key = (text: string) => program(text).left.map((l) => l.key ?? l.construction);
    // R4b-25 (D5): MAY on an only-if hinge's condition now has its row.
    assert.deepEqual(key("zalazun vehohel thebem blarl zazozon thomam vowurol."), []);
    // A carried holder on MAY beside a hinge (R4b-27 builds it on a plain claim only).
    assert.deepEqual(key("zalazun theyomazozon vudurul. thomam zalazun vehohel thohem blarl zazozon vowurol."), ["frameCombination"]);
    // MAY over `huam` or `hal` over MAY (R4b-22, R4b-23 build only `hual` / `hal` under MAY and `hual` over it), and other stance numbers.
    assert.deepEqual(key("thomam zazozon vowurol huam."), ["lexReading:restrictor"]);
    assert.deepEqual(key("hal zazozon vowurol thomam."), ["lexReading:restrictor"]);
    assert.deepEqual(key("zalazun vudurul th_3."), ["lexReading:number:stance"]);
  });

  it("an or list's items are pooled as terms, with their slots", () => {
    const t = program("zazozon vowurol veruvol vel.");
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
    const t = program("zazozon vowurol.", "zalazun vehohel thohem blarl zazozon vowurol.");
    assert.deepEqual(t.readings, ["t:0.0", "t:0.1"]);
    const lines = t.program.split("\n");
    lines.forEach((line, i) => {
      if (/^(holds|clash|count|detail|always|never|\{)/.test(line) && line.includes('on("')) assert.match(lines[i + 1] ?? "", /^fired\(/, line);
    });
  });

  it("row 5: unless (`thohem blurl`) writes the condition negated and swaps its truth pair", () => {
    const t = program("zazozon vowurol thohem blurl zalazun vezuvel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(if\(neg\(c\("t:0\.0"\)\),o\("t:0\.0"\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- holds\(if\(neg\(c\("t:0\.0"\)\),o\("t:0\.0"\)\)\), fits\(P,c\("t:0\.0"\)\), holds\(neg\(P\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ezuve\(z\(alazu\)\)\) :- .*fits\(P,o\("t:0\.0"\)\), holds\(neg\(P\)\), on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(program("zazozon vowurol thohem blarl zalazun vezuvel.").program, /neg\(c\(/);
  });

  it("row 66: a share is the part, by its event and part letter, and derives nothing about the participant", () => {
    const t = program("zazozon dalazun vabuvul.", "zahelan dwuzem vayebel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ayebe\(z\(ahela\),d\(part\("t:0\.0",z\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ayebe\(z\(ahela\),d\(azozo\)\)\)/m, "nothing is said of the person");
    // The same event's other part is another term.
    assert.match(program("zazozon dalazun vabuvul.", "zahelan dwudem vayebel.").program, /^holds\(ayebe\(z\(ahela\),d\(part\("t:0\.0",d\)\)\)\) :- /m);
  });

  it("row 66: a practice (`dwozem`) is another part than what was done this time", () => {
    assert.match(program("zazozon veduyol.", "zahelan dwozem vayebel.").program, /^holds\(ayebe\(z\(ahela\),d\(part\("t:0\.0",z,o\)\)\)\) :- /m);
  });

  it("rows 96 and 97: a pointer to a part no word fills is what filled it, by its event and part letter", () => {
    const whoever = program("dugedel vayebel.", "zwuzur veruvol.", "zwuzer vowurol.");
    assert.deepEqual(whoever.left, []);
    assert.match(whoever.program, /^holds\(eruvo\(z\(filled\("t:0\.0",z\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.match(whoever.program, /^holds\(owuro\(z\(filled\("t:0\.0",z\)\)\)\) :- on\("t:0\.2"\)\.$/m);
    const sees = (word: string): string => /^holds\(ayebe\(z\(ahela\),d\((.*)\)\)\) :- /m.exec(program("zazozon veruvol.", `zahelan ${word} vayebel.`).program)![1]!;
    assert.deepEqual(["dwuger", "dwuher", "dwuther", "dwuwer", "dwoher"].map(sees), ["g", "h", "th", "w", "h,o"].map((p) => `filled("t:0.0",${p})`));
    assert.equal(sees("dwuhel"), 'pro("t:0.1","dwuhel")');
    assert.equal(sees("dwuver"), "eruvo", "the event pointer is the event");
  });

  it("roles.md#the-extra-b-party-b: a role compound on `-r` is the participant of the event it resumes, or what filled that part unsaid", () => {
    const doer = (...texts: string[]): string => /^holds\(ozuye\(z\((.*)\)\)\) :- /m.exec(program(...texts).program)![1]!;
    assert.equal(doer("zazozon vowurol.", "zwuzowuror vozuyel."), "azozo");
    assert.equal(doer("zazozon dalazun vayebel.", "zwudayeber vozuyel."), "alazu");
    assert.equal(doer("zazozon vayebel.", "zwudayeber vozuyel."), 'filled("t:0.0",d)');
    assert.notEqual(doer("zazozon vowurol.", "zwuzowurol vozuyel."), "azozo", "on `-l` it is anyone who walks");
    // One that points at its own clause's verb names nobody else, and never a part of its own reading, whose id no question shares (say-people-places.md).
    assert.match(program("zalazun vayebel dwudayeber").program, /^holds\(ayebe\(z\(alazu\),d\(ayebe\)\)\) :- /m);
  });

  it("here-there.md#deixis: *I* outside a quote, after `darl` too, is the turn's speaker, which its `speaker` link uses", () => {
    const darl = program("zalazun vezuyol darl zodozel vehohel em bluwen.");
    assert.deepEqual(darl.left, []);
    assert.match(darl.program, /^holds\(ezuyo\(z\(alazu\),d\(cl\(ehohe\(z\(odoze\),w\(dt\("hookJob:extraNoun","em",sp\("a"\),w\)\)\)\)\)\)\) :- /m);
    assert.deepEqual(program("zuwen vehohel.").left, []);
    // So does one that bounds a hooked join (hooked-joins.md#hooked-joins), the bound a detail of the one it leaves unnamed.
    const forMe = program("doxar bluwen vuzuvem.");
    assert.deepEqual(forMe.left, []);
    assert.match(forMe.program, /^detail\(ls\("t:0\.0",d\),dt\("word:hookedJoin","doxar bluwen",sp\("a"\),w\)\) :- /m);
  });

  it("row 64: the sentence after a speech-act verb is its object, as the verb with `darth` writes it", () => {
    const t = program("zazozon varn zalazun vehohel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(varn\(z\(azozo\),d\(cl\(ehohe\(z\(alazu\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ehohe\(/m, "the content is not claimed");
    assert.match(program("zalazun vehohel.", "zazozon varn darth.").program, /^holds\(varn\(z\(azozo\),d\(cl\(ehohe\(z\(alazu\)\)\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.match(program("zazozon balazun vorn zahelan vehohel.").program, /^holds\(vorn\(z\(azozo\),d\(cl\(o,ehohe\(z\(ahela\)\)\)\),b\(alazu\)\)\) :- /m);
    // The sentence starts right after the verb, with or without a `/z/`.
    const paid = program("zazozon varn varal balazun.");
    assert.deepEqual(paid.left, []);
    assert.match(paid.program, /^holds\(varn\(z\(azozo\),d\(cl\(ara\(b\(alazu\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("R1-2: no K with a verb denies the head; with no verb the kind itself clashes", () => {
    const t = program("zul gobozal vewobol.", "zul godozel vuzuvem.");
    assert.match(t.program, /^holds\(neg\(ewobo\(z\(X\)\)\)\) :- holds\(isa\(X,oboza\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^clash\(none\("t:0\.1"\)\) :- holds\(isa\(X,odoze\)\), on\("t:0\.1"\)\.$/m);
  });

  it("row 8: a closed universal with its verb denied denies each member", () => {
    const t = program("zual gogozel vezuvel vul.");
    assert.match(t.program, /^holds\(neg\(ezuve\(z\(X\)\)\)\) :- holds\(isa\(X,ogoze\)\), on\("t:0\.0"\)\.$/m);
  });

  it("row 8: a hinge on a closed universal takes the kind in its body, through the member's conditional (R4e decision 2)", () => {
    const t = program("zual gebezel vewobol thohem blarl zazozon vowurol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(if\(c\("t:0\.0"\),o\("t:0\.0"\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(if\(c\("t:0\.0",X\),o\("t:0\.0",X\)\)\) :- holds\(if\(c\("t:0\.0"\),o\("t:0\.0"\)\)\), holds\(isa\(X,ebeze\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ewobo\(z\(X\)\)\) :- holds\(if\(c\("t:0\.0",X\),o\("t:0\.0",X\)\)\), holds\(isa\(X,ebeze\)\), fits\(c\("t:0\.0",X\),P\), holds\(P\), on\("t:0\.0"\)\.$/m);
  });

  it("R4b-16: a resume pronoun in a universal hinge's condition is the member, with per-member slots", () => {
    const t = program("zual gogozel vezuvel thohem blarl zogozer guzemel.", "zazozon gogozel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(isa\(X,uzeme\)\)\) :- holds\(if\(c\("t:0\.0",X\),o\("t:0\.0",X\)\)\), holds\(isa\(X,ogoze\)\), fits\(P,o\("t:0\.0",X\)\), holds\(neg\(P\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^fits\(c\("t:0\.0",azozo\),isa\(azozo,uzeme\)\)\.$/m);
    assert.ok(t.conditionals.has('if(c("t:0.0",azozo),o("t:0.0",azozo))'));
    // Only a member the log states of the kind gets slots.
    assert.ok(!t.slots.has('c("t:0.0",X)') && !t.slots.has('c("t:0.0")'));
  });

  it("R1-9: standalone thul or thal keeps the claim and notes its frame (verb-and-stance-joins.md#standalone-stance-joins)", () => {
    for (const [text, key] of [["zazozon vowurol thul.", "joinSeries:not:standalone"], ["zazozon vowurol thal.", "joinSeries:and:standalone"]]) {
      const t = program(text!);
      assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m, text);
      assert.deepEqual(t.notes.map((n) => n.frame.key), [key], text);
    }
  });

  it("a frame with no row leaves its reading out, reported", () => {
    const t = program("zazozon vowurol.", fromGloss("y-question | z-Azozon | v-walk"));
    assert.deepEqual(t.readings, ["t:0.0"]);
    assert.deepEqual(t.left.map((l) => [l.reading, l.reason]), [["t:1.0", "noRow"]]);
  });

  it("a collective -x verb under zual + kind gets no per-member rule: the reading is left out, reported", () => {
    const t = program("zual gogozel vezuvelx.");
    assert.deepEqual(t.readings, []);
    assert.doesNotMatch(t.program, /ezuve/);
    assert.deepEqual(t.left.map((l) => [l.reading, l.reason, l.key]), [["t:0.0", "noRow", "joinSeries:everythingBut"]]);
  });

  it("closed world: a candidate per ground term, under switch(closed)", () => {
    const t = translate(logOf(["zazozon vowurol."]), { switches: { closed: true } });
    assert.match(t.program, /^switch\(closed\)\.$/m);
    assert.match(t.program, /^candidate\(owuro\(z\(azozo\)\)\)\.$/m);
  });
});

describe("translate: holders and say words (R2-1, R2-4)", () => {
  const holds = (t: ReturnType<typeof program>): string[] => t.program.split("\n").filter((l) => /^(holds|via)\(.*on\("/.test(l));

  it("row 1: a holder's view is wrapped, never your claim; its channel is data", () => {
    assert.deepEqual(holds(program("zalazun theyomazozon vudurul.")), ['via("t:0.0",clues) :- on("t:0.0").', 'holds(view(azozo,uduru(z(alazu)))) :- on("t:0.0").']);
  });

  it("row 3, R2-4: -r resumes its root; -x, the interlocutors and the generic pronoun are their own holders", () => {
    assert.match(program("zazozon vowurol. zalazun theyomazozor vudurul.").program, /^holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.match(program("zalazun theyomazozonx vudurul.").program, /^holds\(view\(grp\(azozo\),/m);
    assert.match(program("zalazun theyomayan vudurul.").program, /^holds\(view\(we\(0\),/m);
    assert.match(program("theyomeyen zalazun vudurul.").program, /^holds\(view\(generic,/m);
    assert.match(program("zalazun theyomeyel vudurul.").program, /^holds\(isa\(nm\("t:0\.0",h\),eye\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("a holder on MAY is a choice of its view (R2-3); R4a-4: the topic pronoun holder is its topic, its link used", () => {
    assert.match(program("zalazun thomamazozon vudurul.").program, /^\{ holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) \} :- on\("t:0\.0"\)\.$/m);
    // R4d-1: the topic word is a note, so nothing is left.
    assert.deepEqual(program("xazozon theyomalen zalazun vudurul.").left.map((l) => l.key), []);
  });

  it("row 4: who has the say, by part and ending; pair reach e on z keeps its bl- word as to(X)", () => {
    assert.match(program("zazozon vowurol hwuval.").program, /^holds\(say\(rules,v,close,open,concrete,owuro\(z\(azozo\)\)\)\) :- on/m);
    assert.match(program("zazozon vowurol hwuvam blalazun.").program, /^holds\(say\(alazu,v,close,open,abstract,owuro\(z\(azozo\)\)\)\) :- on/m);
    assert.match(program("zazozon vowurol hwuvam.").program, /^holds\(say\(sp\("a"\),v,close,open,abstract,/m);
    assert.match(program("zalazun vezuvel hwuvur.").program, /^holds\(say\(unsaid,v,close,close,resume,/m);
    assert.match(program("zuwen vowurol hwezal blahelan.").program, /^holds\(say\(sp\("a"\),z,front,open,concrete,owuro\(z\(sp\("a"\)\)\),to\(ahela\)\)\) :- on/m);
    assert.doesNotMatch(program("zazozon vowurol hwuval.").program, /^holds\(owuro/m);
  });

  it("two say words in one clause: each is its own say term over the claim, as across two turns (permission-consent.md#say-reach)", () => {
    const say = (text: string) => program(text).program.split("\n").filter((l) => l.startsWith("holds(say(") && l.includes(":- on("));
    const one = program("zazozon vowurol hwovam hwuvum.");
    assert.deepEqual(one.left, []);
    assert.deepEqual(say("zazozon vowurol hwovam hwuvum."), [...say("zazozon vowurol hwovam."), ...say("zazozon vowurol hwuvum.")].map((l) => l.replace("t:0.1", "t:0.0")));
    assert.deepEqual(program("zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.").left, []);
    // Beside a frame that shapes the wrap, a further say word has no row yet.
    assert.deepEqual(program("thomam zazozon vowurol hwuval hwuvul.").left.map((l) => l.key), ["wordFamily:say"]);
  });

  it("R4a-12 (D1): a say word over a hinge leaves a condition with a frame and a carried holder, and reads *even if* whole", () => {
    const leftOf = (...texts: string[]) => program(...texts).left.map((l) => `${l.reading} ${l.reason} ${(l.unused ?? [l.key ?? l.construction]).join(",")}`);
    const cases: [string[], string[]][] = [
      [["zazozon dodozel vayebel hwoval thebem blarl zalazun vowurol."], []],
      // A new member in the condition (`zul gazozon`) has no row there.
      [["zazozon dodozel vayebel hwoval thebem blarl zul gazozon dalazun vowurol."], ["t:0.0 noRow overlay:clause_hinge:stance"]],
      // `thezem` before the hinge is *even if*, read with it.
      [["zazozon dodozel vayebel hwovol thezem thohem blarl zazozor dodozel vowurol."], []],
      // A channel and its holder carried over from the turn before.
      [["zazozon thebamalazun vowurol.", "zazozon dodozel vayebel hwovol thezem thohem blarl zazozor dodozel vowurol."], ["t:0.1 noRow frameCombination"]],
    ];
    assert.deepEqual(cases.map(([texts]) => leftOf(...texts)), cases.map(([, want]) => want));
  });
});

describe("translate: ranges (ranges.md#ranges, open-ranges.md#rays)", () => {
  const v = (value: number) => ({ kind: "scalar" as const, value });
  const end = (value: number) => ({ value: v(value) });
  it("oel keeps both ends, uel leaves out the end said second, uol both, ual keeps the outside; a ray's infinite end", () => {
    const cases: [number, Parameters<typeof inRange>[1], boolean][] = [
      [3, { first: end(3), second: end(5), hook: "oel" }, true],
      [5, { first: end(3), second: end(5), hook: "uel" }, false],
      [3, { first: end(5), second: end(3), hook: "uel" }, false],
      [4, { first: end(5), second: end(3), hook: "uel" }, true],
      [3, { first: end(3), second: end(5), hook: "uol" }, false],
      [6, { first: end(3), second: end(5), hook: "ual" }, true],
      [4, { first: end(3), second: end(5), hook: "ual" }, false],
      // +∞ down to 3 with 3 left out is more than 3; −∞ up to 5 is at most 5.
      [5, { first: { infinite: 1 }, second: end(3), hook: "uel" }, true],
      [3, { first: { infinite: 1 }, second: end(3), hook: "uel" }, false],
      [5, { first: { infinite: -1 }, second: end(5), hook: "oel" }, true],
      [6, { first: { infinite: -1 }, second: end(5), hook: "oel" }, false],
    ];
    assert.deepEqual(cases.map(([x, range]) => inRange(v(x), range)), cases.map(([, , want]) => want));
  });
});

describe("translate: a short reply's own parts, through the rebuilt reading (fill-ask-jobs.md#short-replies)", () => {
  const leftOf = (...texts: string[]) => program(...texts).left.map((l) => `${l.reading} ${l.reason} ${(l.unused ?? [l.key]).join(",")}`);
  it("a reply's content is used as a full clause's is", () => {
    for (const reply of ["herom blarl zodozel gelazem.", "huxal blarl zodozel gelazem."]) assert.deepEqual(leftOf("zazozon vowurol.", reply), [], reply);
    assert.deepEqual(leftOf("zazozon vehohel al blohahal.", "zalazun vowurol.", "zarx ar."), ['t:0.2 dropped list joinSeries:and "zarx"']);
    assert.deepEqual(leftOf("zazozon vowurol.", "vul."), []);
    assert.deepEqual(leftOf("zazozon vowurol vul.", "vul."), []);
  });
  it("a stand-in with no content, or a point-back hook with no landmark, is left as in the full clause", () => {
    const pairs: [string[], string][] = [
      [["zazozon vowurol.", "herom blarl."], "zazozon vowurol herom blarl."],
      [["zazozon vowurol.", "huxal blarl."], "zazozon vowurol huxal blarl."],
      [["zazozon vowurol.", "zarx ar."], "zarx vowurol ar."],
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
    const pair = ["zazozon theyum vowurol.", "zazozon theyum vowurol vul."];
    assert.equal(holderOf(pair, "yel zazozon theyum vowurol."), `notional(${JSON.stringify(logOf(pair).readings[1]!.id)})`);
    assert.equal(holderOf(["zazozon theyum vowurol.", "zazozon vehohel."], "yel zazozon theyum vehohel."), `notional(${JSON.stringify(logOf(["zazozon theyum vowurol."]).readings[0]!.id)})`);
    // No link: the question's own holder (its id counts the log's utterance), which nothing holds.
    assert.equal(holderOf(["zazozon vowurol."], "yel zazozon theyum vowurol."), 'notional("q:1.0")');
  });
});
