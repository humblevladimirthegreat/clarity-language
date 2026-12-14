/**
 * The grammar rows the parser enforces through enforce-rows.ts: each row's `accept` witnesses parse, and each `reject`
 * witness fails with the row's rejection id (or the one the witness names).
 */
import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "../grammar/index.js";
import type { ConstructionRow, Ending, NumberBody, Partner, Slot } from "../grammar/types.js";
import { classify } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { enforceAfterRow, enforceAt, enforceMainClause, enforcePlacementRow, enforceScope, enforceSidesRow, enforceUnitListHook, enforceUnitsRow, enforceWordRow, openingAt, readAfterRow, readPlacedRow, readScopeRow, readSidesRow, readWordRow, rowPredicate, SITED_POSITIONS, SITED_SCOPES, UNIT_POSITIONS, wordRuleAllows } from "./enforce-rows.js";
import { slotMatches } from "./slot-match.js";
import { GRAMMAR_SETS } from "../grammar/sets.generated.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { parseWord } from "./word.js";
import type { IslandUnit, Unit } from "./types.js";

const tables = loadDefaultTables();

/** The rows the parser reads: the `word` rows by id (enforce-word.ts), the others by their `at` or their partner's `scope`. */
const PARSER_ROWS = ["holderHost", "holderSeamW", "hookPrefixSlot", "hookedJoinSlot", "hookedJoinPointBack", "hookedJoinRestrictor", "hookedJoinTime", "sequenceSeries", "stanceJoinNamed", "joinPlural", "retiredSomeone", "retiredChannelRoot", "retiredNotYet", "holderTwice", "hookDiscourseStack", "discourseHookCall", "hookBeforeJoin", "sameRoleSides", "stackedPointBackBeforeVerb"];
/** The rows run on each hook of a unit list, by id (`enforceUnitListHook`): they name no position. */
const UNIT_LIST_ROWS = ["hookSameRoleStack", "hookResumeNoun"];
/** The both-sides partner rows, run by id (`enforceSidesRow`): their sites hand over the words on each side. */
const SIDES_ROWS = ["hookSameRole", "stackedHookResume"];
/** The partner rows on the word right after the host, run by id (`enforceAfterRow`): their sites hand over that word. */
const AFTER_ROWS = ["unpickedEnding", "channelRankOffset", "channelRankOffset.plan", "channelOffsetSign", "channelOffsetSign.live", "channelOffsetSign.plan", "intentionHost", "asOfOffset", "standInHostUndo"];
/** The placement rows with no position, run by id where their site raised them (`enforcePlacementRow`). */
const SITE_ROWS = ["genitiveHost"];
/** The rows with no rejection of their own whose predicate a site reads by the row's id (`rowPredicate`). */
const PREDICATE_ROWS = ["sentence.hookUnit.zone"];
/** The island rows, run in one site (`enforceIsland`): the binder by its units predicate (`enforceUnitsRow`), then the counts (`enforceCount`). */
const ISLAND_ROWS = ["emptyIsland", "islandBinder", "islandSlotRole", "islandOneSlot"];

const rows = GRAMMAR_FILES.flatMap((file) => file.constructions ?? []);

function rejectionOf(text: string): string | undefined {
  try {
    parse(text, tables);
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

describe("enforce-rows: the rows' witnesses", () => {
  for (const id of [...PARSER_ROWS, ...UNIT_LIST_ROWS, ...SIDES_ROWS, ...AFTER_ROWS, ...SITE_ROWS, ...ISLAND_ROWS]) {
    const row = rows.find((r) => r.id === id);
    // A second row on a rejection is its id and a suffix (`channelRankOffset.plan`).
    it(`${id}: the row exists, with its rejection`, () => assert.equal(row?.rejection, id.split(".")[0]));
    if (!row) continue;
    for (const text of row.accept) it(`${id} accepts ${text}`, () => assert.equal(rejectionOf(text), undefined));
    for (const reject of row.reject) {
      const text = typeof reject === "string" ? reject : reject.text;
      const expected = typeof reject === "string" ? row.rejection : reject.rejection;
      it(`${id} rejects ${text}`, () => assert.equal(rejectionOf(text), expected));
    }
  }
});

describe("enforce-rows: the rows read through their predicate", () => {
  for (const id of PREDICATE_ROWS) {
    const row = rows.find((r) => r.id === id);
    it(`${id}: the row exists, with a registered predicate`, () => assert.equal(typeof rowPredicate(id), "function"));
    if (!row) continue;
    for (const text of row.accept) it(`${id} accepts ${text}`, () => assert.equal(rejectionOf(text), undefined));
    for (const reject of row.reject) {
      if (typeof reject === "string") continue;
      it(`${id} rejects ${reject.text}`, () => assert.equal(rejectionOf(reject.text), reject.rejection));
    }
  }
});

describe("enforce-rows: which way a word row's slots read", () => {
  const word = (raw: string, pos: string, ending: string, family: object) => ({ raw, pos, ending, family }) as never;
  const rejection = (run: () => void) => {
    try {
      run();
      return undefined;
    } catch (error) {
      return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
    }
  };

  it("allowed: the slots name what the word may be, and a word no slot picks out is rejected", () => {
    assert.equal(rows.find((r) => r.id === "hookPrefixSlot")?.slotsList, "allowed");
    const prefixed = (pos: string) => word(`${pos}uoxuvuvul`, pos, "l", { kind: "x", xFamily: "hookPrefix" });
    assert.equal(rejection(() => enforceWordRow("hookPrefixSlot", prefixed("g"), tables)), undefined);
    assert.equal(rejection(() => enforceWordRow("hookPrefixSlot", prefixed("v"), tables)), "hookPrefixSlot");
  });

  it("rejected: the slots name the words the row rejects, and any other word passes", () => {
    assert.equal(rows.find((r) => r.id === "stanceJoinNamed")?.slotsList, "rejected");
    const join = (raw: string, pos: string, ending: string) => word(raw, pos, ending, { kind: "joinMarker", series: "a" });
    assert.equal(rejection(() => enforceWordRow("stanceJoinNamed", join("than", "th", "n"), tables)), "stanceJoinNamed");
    assert.equal(rejection(() => enforceWordRow("stanceJoinNamed", join("thal", "th", "l"), tables)), undefined);
    assert.equal(rejection(() => enforceWordRow("stanceJoinNamed", join("van", "v", "n"), tables)), undefined);
  });

  it("a row's verdict is the same on a second call: a bad id or shape still throws", () => {
    const prefixed = (pos: string) => word(`${pos}uoxuvuvul`, pos, "l", { kind: "x", xFamily: "hookPrefix" });
    for (let call = 0; call < 2; call++) {
      assert.throws(() => enforceWordRow("noSuchRow", prefixed("g"), tables), /grammar row noSuchRow: no word row with a rejection/);
    }
    for (let call = 0; call < 2; call++) {
      assert.throws(() => enforceWordRow("hookBeforeJoin", prefixed("g"), tables), /grammar row hookBeforeJoin: no word row with a rejection/);
    }
    for (let call = 0; call < 2; call++) {
      assert.equal(rejection(() => enforceWordRow("hookPrefixSlot", prefixed("v"), tables)), "hookPrefixSlot");
      assert.equal(rejection(() => enforceWordRow("hookPrefixSlot", prefixed("g"), tables)), undefined);
    }
  });
});

/** What a dispatcher call raises: the rejection id, or nothing. */
function raised(run: () => void): string | undefined {
  try {
    run();
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

describe("enforce-rows: the dispatcher", () => {
  const hook = (form: string) => ({ raw: form, pos: undefined, ending: form.at(-1), family: { kind: "hook", form } }) as never;

  it("every parser row that is no word row says where it runs, at a position or over a scope the parser has a site for", () => {
    for (const id of PARSER_ROWS) {
      const row = rows.find((r) => r.id === id)!;
      if (row.shape === "word") continue;
      const sited = (row.at ?? []).some((p) => SITED_POSITIONS.includes(p)) || (row.partner?.scope !== undefined && SITED_SCOPES.includes(row.partner.scope));
      assert.equal(sited, true, id);
    }
  });

  it("runs a row at the positions its at names, and nowhere else", () => {
    for (const position of ["leftEdge", "afterJoin", "afterLinker"] as const) {
      assert.equal(raised(() => enforceAt(position, { word: hook("an"), job: "discourse" }, tables)), "discourseHookCall", position);
      assert.equal(raised(() => enforceAt(position, { word: hook("uel"), job: "discourse" }, tables)), "hookDiscourseStack", position);
      assert.equal(raised(() => enforceAt(position, { word: hook("al"), job: "discourse" }, tables)), undefined, position);
    }
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("an"), job: "discourse" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("listLast", { word: hook("al"), job: "clause" }, tables)), undefined);
  });

  it("runs a placement row with no position by its id, on the word and job its site hands over", () => {
    assert.equal(raised(() => enforcePlacementRow("genitiveHost", { word: hook("om"), job: "stray" }, tables)), "genitiveHost");
    assert.equal(raised(() => enforcePlacementRow("genitiveHost", { word: hook("om"), job: "genitive" }, tables)), undefined);
    // A row with a position runs where its `at` says: by id it is a build error.
    assert.throws(() => enforcePlacementRow("hookBeforeJoin", { word: hook("al") }, tables), /has no at/);
  });

  it("a position is a site only: the slot's job picks the hook", () => {
    // `an bazozon zalazun vezuvel.`: a hook with a noun after it is an extra noun, in an opening place too.
    assert.equal(raised(() => enforceAt("afterJoin", { word: hook("an"), job: "extraNoun" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("al"), job: "clause" }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => enforceAt("clauseEnd", { word: hook("al"), job: "clause" }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => enforceAt("clauseEnd", { word: hook("ar"), job: "clause" }, tables)), undefined);
    // `zazozon vowurol xam al xam zalazun vezuvel.`: a member that is only a discourse hook.
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("al"), job: "discourse" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("aor"), job: "clause" }, tables)), undefined);
  });

  it("a partner row at a position reads the word before, and its predicate picks the word", () => {
    const sameRole = { raw: "abam", pos: undefined, ending: "m", reading: "sameRole", family: { kind: "content", roots: ["aba"] } } as never;
    assert.equal(raised(() => enforceAt("leftEdge", { word: sameRole, job: "discourse" }, tables)), "sameRoleSides");
    assert.equal(raised(() => enforceAt("afterJoin", { word: sameRole, job: "clause" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("leftEdge", { word: sameRole, job: "discourse", before: hook("al") }, tables)), undefined);
  });

  it("before the verb, a row's atOnly test reads the word before: required, the row runs only when there is one", () => {
    // `zazozon aer grazal vayebel.`: a stacked point-back hook right after a phrase, before the verb.
    const noun = { raw: "zazozon", pos: "z", ending: "n", family: { kind: "content", roots: ["azo"] } } as never;
    assert.equal(raised(() => enforceAt("beforeVerb", { word: hook("aer"), job: "resume", before: noun }, tables)), "stackedPointBackBeforeVerb");
    assert.equal(raised(() => enforceAt("beforeVerb", { word: hook("aer"), job: "resume" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("beforeVerb", { word: hook("aer"), job: "resume", before: hook("ul") }, tables)), undefined);
    assert.equal(raised(() => enforceAt("beforeVerb", { word: hook("oer"), job: "resume", before: noun }, tables)), undefined);
  });

  it("runs a row over the scope its partner reads", () => {
    const holder = (raw: string) => ({ raw, pos: "th", family: { kind: "x", xFamily: "holder" } }) as never;
    const stance = { raw: "thomam", pos: "th", family: { kind: "content", roots: ["oma"] } } as never;
    assert.equal(raised(() => enforceScope("clause", [holder("theyomazozon"), holder("thebamalazun")], tables)), "holderTwice");
    assert.equal(raised(() => enforceScope("clause", [holder("theyomazozon"), stance], tables)), undefined);
    assert.equal(raised(() => enforceScope("mainClause", [holder("theyomazozon"), holder("thebamalazun")], tables)), undefined);
  });

  it("reads a hook's job only when the site gives one", () => {
    assert.equal(slotMatches({ root: "a", job: ["discourse"] }, hook("an"), "discourse"), true);
    assert.equal(slotMatches({ root: "a", job: ["discourse"] }, hook("an"), "clause"), false);
    assert.equal(slotMatches({ root: "a", job: ["discourse"] }, hook("an")), false);
  });

  it("runs a row at a sited position only where its atOnly when holds on the word before", () => {
    const noun = { raw: "zazozon", pos: "z", ending: "n", family: { kind: "content", roots: ["azozo"] } } as never;
    // A fixture row: an `-l` hook at a clause's end is rejected, unless a hook stands right before it.
    const row = {
      id: "hookBeforeJoin",
      shape: "placement",
      rejection: "hookBeforeJoin",
      status: "allowed",
      accept: [],
      reject: [],
      at: ["clauseEnd", "beforeJoin"],
      slots: [{ kind: "hook", endings: ["l"] }],
      atOnly: { clauseEnd: { when: { side: "before", need: "forbidden", adjacent: true, slot: { kind: "hook" } } } },
    } as unknown as ConstructionRow;
    assert.equal(raised(() => readPlacedRow(row, "clauseEnd", { word: hook("al"), before: noun }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => readPlacedRow(row, "clauseEnd", { word: hook("al") }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => readPlacedRow(row, "clauseEnd", { word: hook("al"), before: hook("ar") }, tables)), undefined);
    // At a position with no atOnly, the row runs whatever stands before.
    assert.equal(raised(() => readPlacedRow(row, "beforeJoin", { word: hook("al"), before: hook("ar") }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => readPlacedRow(row, "leftEdge", { word: hook("al"), before: noun }, tables)), undefined);
    const when = row.atOnly!.clauseEnd!.when!;
    const refused = (atOnly: object, at = row.at) => assert.throws(() => readPlacedRow({ ...row, at, atOnly } as ConstructionRow, "clauseEnd", { word: hook("al") }, tables), /grammar row hookBeforeJoin: /);
    refused({ clauseEnd: { when, run: { max: 2 } } });
    refused({ clauseEnd: {} });
    refused({ afterJoin: { when } });
    refused({ turn: { when } }, ["clauseEnd", "turn"]);
    refused({ clauseEnd: { when: { ...when, side: "after" } } });
    refused({ clauseEnd: { when: { ...when, need: "optional" } } });
    refused({ clauseEnd: { when: { ...when, scope: "clause" } } });
    assert.throws(() => readPlacedRow({ ...row, notAt: ["afterJoin"] } as ConstructionRow, "clauseEnd", { word: hook("al") }, tables), /notAt or count/);
  });
});

describe("enforce-rows: the unit positions", () => {
  const word = (raw: string, pos: string | undefined, kind = "content") => ({ raw, pos, ending: raw.at(-1), family: kind === "hook" ? { kind, form: raw } : { kind, roots: [raw.slice(1, -1)] } }) as never;
  const gadamul = word("gadamul", "g");
  const plain = { kind: "predicate", adj: { word: gadamul, modifiers: [] } } as Unit;
  const hosting = { kind: "predicate", adj: { word: gadamul, modifiers: [], hosted: {} } } as unknown as Unit;
  const resume = { kind: "hook", word: word("or", undefined, "hook"), modifiers: [], job: "resume" } as Unit;
  const np = { kind: "np", coord: { level: "z", parts: [] } } as unknown as Unit;
  const vp = { kind: "vp", coord: { parts: [] } } as unknown as Unit;
  const stance = { kind: "h", unit: { word: word("thomam", "th") } } as unknown as Unit;
  const base = { status: "allowed", accept: [], reject: [] };
  // `predicateAfterVerb` as R7 restates it: a plain predicate right after the verb, past a resume hook, needs a noun after it.
  const afterVerb = {
    ...base,
    id: "predicateAfterVerb",
    shape: "partner",
    rejection: "predicateAfterVerb",
    at: ["afterVerb"],
    slots: [{ unit: ["predicate"], hosts: false }],
    partner: { side: "after", need: "required", adjacent: true, slot: { unit: ["np"] } },
    atOnly: { afterVerb: { skip: [{ kind: "hook", job: ["resume"] }] } },
  } as unknown as ConstructionRow;
  // `predicateBeforeNoun` as R7 restates it: the first predicate, noun or verb of a clause is a plain predicate, and a verb follows.
  const clauseStart = {
    ...base,
    id: "predicateBeforeNoun",
    shape: "placement",
    rejection: "predicateBeforeNoun",
    at: ["clauseStart"],
    slots: [{ unit: ["predicate"], hosts: false }],
    atOnly: {
      clauseStart: {
        skip: [{ unit: ["h", "hook", "linker", "writingSpan", "island", "clauseCoord", "gCoord"] }],
        when: { side: "after", need: "required", adjacent: false, slot: { unit: ["vp"] } },
      },
    },
  } as unknown as ConstructionRow;

  it("reads a unit's kind and what it hosts, a partner on the next unit, and passes over the units skip picks out", () => {
    const at = (unit: Unit, later: Unit[]) => raised(() => readPlacedRow(afterVerb, "afterVerb", { word: gadamul, unit, later }, tables));
    assert.equal(at(plain, []), "predicateAfterVerb");
    assert.equal(at(plain, [vp]), "predicateAfterVerb");
    assert.equal(at(plain, [np]), undefined);
    assert.equal(at(hosting, []), undefined);
    assert.equal(at(np, []), undefined);
    assert.equal(at(resume, [plain]), "predicateAfterVerb");
    assert.equal(at(resume, [plain, np]), undefined);
    assert.equal(at(resume, []), undefined);
    assert.throws(() => readPlacedRow(afterVerb, "afterVerb", { word: gadamul, unit: plain }, tables), /hands over no later units/);
  });

  it("runs a row only where its when holds on any later unit", () => {
    const at = (unit: Unit, later: Unit[]) => raised(() => readPlacedRow(clauseStart, "clauseStart", { word: gadamul, unit, later }, tables));
    assert.equal(at(plain, [np, vp]), "predicateBeforeNoun");
    assert.equal(at(stance, [resume, plain, vp]), "predicateBeforeNoun");
    assert.equal(at(plain, [np]), undefined);
    assert.equal(at(np, [plain, vp]), undefined);
    assert.equal(at(stance, [np, plain, vp]), undefined);
    assert.equal(at(stance, [hosting, vp]), undefined);
  });

  it("reads skip, a later unit and a partner after the word at a unit position only", () => {
    const refused = (row: object) => assert.throws(() => readPlacedRow({ ...clauseStart, ...row } as ConstructionRow, "clauseEnd", { word: gadamul, later: [] }, tables), /grammar row predicateBeforeNoun: /);
    refused({ at: ["clauseEnd"], atOnly: { clauseEnd: { skip: [{ kind: "hook" }] } } });
    refused({ at: ["clauseEnd"], atOnly: { clauseEnd: { when: clauseStart.atOnly!.clauseStart!.when } } });
    refused({ shape: "partner", at: ["clauseEnd"], atOnly: undefined, partner: afterVerb.partner });
    refused({ at: ["clauseStart"], atOnly: { clauseStart: { skip: [{ unit: ["phrase"] }] } } });
  });

  // `sentenceStart`: the site hands over the body's linker as its unit and the body's clause units as `later`.
  const linkerAt = (raw: string, later: Unit[]) => {
    const linker = parseWord(raw) as never;
    return { word: linker, unit: { kind: "linker", word: linker } as Unit, later };
  };
  // `linkerAlone` as R7 restates it, but for the linker's topic effect: a body linker with no clause unit after it.
  const linkerAlone = {
    ...base,
    id: "linkerAlone",
    shape: "placement",
    rejection: "linkerAlone",
    at: ["sentenceStart"],
    slots: [{ unit: ["linker"] }],
    atOnly: { sentenceStart: { when: { side: "after", need: "forbidden", adjacent: false, slot: {} } } },
  } as unknown as ConstructionRow;
  // `choiceJoinOpens` as R7 restates it: an `e` clause join or `xaen` opening a sentence: a join's series `e` with any
  // ending, or `ae` with `-n`.
  const choiceJoinOpens = {
    ...base,
    id: "choiceJoinOpens",
    shape: "placement",
    rejection: "choiceJoinOpens",
    at: ["sentenceStart"],
    slots: [
      { letters: ["x"], set: "parser.JOIN_SERIES", roots: ["e"] },
      { letters: ["x"], set: "parser.JOIN_SERIES", roots: ["ae"], endings: ["n"] },
    ],
  } as unknown as ConstructionRow;

  it("reads the body's linker at sentenceStart, and the clause units after it", () => {
    const alone = (raw: string, later: Unit[]) => raised(() => readPlacedRow(linkerAlone, "sentenceStart", linkerAt(raw, later), tables));
    assert.equal(alone("xezem", []), "linkerAlone");
    assert.equal(alone("xan", []), "linkerAlone");
    assert.equal(alone("xezem", [np, vp]), undefined);
    assert.equal(alone("xan", [vp]), undefined);
    const opens = (raw: string) => raised(() => readPlacedRow(choiceJoinOpens, "sentenceStart", linkerAt(raw, [np, vp]), tables));
    for (const raw of ["xel", "xem", "xer", "xen", "xaen"]) assert.equal(opens(raw), "choiceJoinOpens", raw);
    for (const raw of ["xan", "xun", "xon", "xael", "xaem", "xezem", "xrodol"]) assert.equal(opens(raw), undefined, raw);
  });

  it("does not run a row at a unit position that still names a predicate: its site's code runs it", () => {
    const named = rows.filter((row) => row.predicate && (row.at ?? []).some((p) => UNIT_POSITIONS.includes(p)));
    assert.equal(named.length, 11);
    for (const position of UNIT_POSITIONS) {
      assert.ok(SITED_POSITIONS.includes(position), position);
      for (const row of named.filter((r) => r.at!.includes(position))) {
        for (const slot of row.slots ?? []) {
          const picked = { word: word("zuzon", slot.letters?.[0] ?? "z"), before: word("zual", "z", "joinMarker"), later: [] };
          assert.equal(raised(() => enforceAt(position, picked, tables)), undefined, `${row.id} at ${position}`);
        }
      }
    }
  });
});

describe("enforce-rows: a word rule's letters", () => {
  it("reads the letters the word rule lists, and no other", () => {
    for (const pos of ["z", "d", "b", "x", "y"]) assert.equal(wordRuleAllows("nameInstanceSlot", pos), true);
    for (const pos of ["g", "v", "h", "w", "th"]) assert.equal(wordRuleAllows("nameInstanceSlot", pos), false);
    for (const pos of ["th", "h", "g", "w"]) assert.equal(wordRuleAllows("unpickedHost", pos), true);
    for (const pos of ["z", "d", "b", "v", "x", "y"]) assert.equal(wordRuleAllows("unpickedHost", pos), false);
  });
  it("names the rule when no grammar file holds it", () => {
    assert.throws(() => wordRuleAllows("noSuchWordRule", "z"), /word rule noSuchWordRule/);
  });
});

describe("enforce-rows: the opening of a later clause", () => {
  it("reads sentence.hookUnit.Hook's at and atOnly: a run with no bound, and after a linker no landmark right after", () => {
    assert.deepEqual(openingAt("afterJoin"), { max: undefined, when: undefined });
    const linker = openingAt("afterLinker");
    assert.equal(linker?.max, undefined);
    assert.deepEqual(linker?.when, { side: "after", need: "forbidden", adjacent: true, slot: { letters: ["b"], bl: true } });
  });

  it("gives the discourse job to a run of hooks after a clause join, and to a hook after a linker with no /b/ noun after it", () => {
    assert.equal(rejectionOf("zazozon vowurol xam al el zalazun vezuvel."), undefined);
    assert.equal(rejectionOf("xahom an zalazun vezuvel."), "discourseHookCall");
    assert.equal(rejectionOf("zazozon vowurol xam al an zalazun vezuvel."), "discourseHookCall");
  });
});

describe("enforce-rows: the both-sides rows", () => {
  const word = (raw: string, pos: string | undefined) => ({ raw, pos, ending: "l", family: { kind: "content", roots: [raw] } }) as never;
  const oer = { raw: "oer", pos: undefined, ending: "r", family: { kind: "hook", form: "oer" } } as never;

  // `stackedHookResume` is not live (its row passes over `/w/` after the hook too; the code before it only), but the reader reads it.
  it("passes over the skipped letters, needs a word on each side, and reads their letters", () => {
    assert.equal(raised(() => enforceSidesRow("stackedHookResume", { word: oer }, { before: [word("wa", "w"), word("za", "z")], after: [word("zo", "z")] })), undefined);
    assert.equal(raised(() => enforceSidesRow("stackedHookResume", { word: oer }, { before: [word("za", "z")], after: [] })), "stackedHookResume");
    assert.equal(raised(() => enforceSidesRow("stackedHookResume", { word: oer }, { before: [word("za", "z")], after: [word("ve", "v")] })), "stackedHookResume");
  });

  it("passes over the skipped letters on skipSide only", () => {
    const row = {
      id: "stackedHookResume",
      shape: "partner",
      rejection: "stackedHookResume",
      slots: [{ kind: "hook", vowels: ["oe"], endings: ["r"] }],
      partner: { side: "both", need: "required", adjacent: true, skip: ["w"], skipSide: "before", agree: "letter", slot: {} },
      status: "open",
      note: "a test row",
      accept: [],
      reject: [],
    } satisfies ConstructionRow as ConstructionRow;
    const zo = [word("zo", "z")];
    assert.equal(raised(() => readSidesRow(row, { word: oer }, { before: [word("wa", "w"), word("za", "z")], after: zo })), undefined);
    // On the side after, a /w/ word is the partner, and it does not agree with the /z/ word before.
    assert.equal(raised(() => readSidesRow(row, { word: oer }, { before: [word("za", "z")], after: [word("wa", "w"), word("zo", "z")] })), "stackedHookResume");
    const after = { ...row, partner: { ...row.partner!, skipSide: "after" as const } };
    assert.equal(raised(() => readSidesRow(after, { word: oer }, { before: [word("za", "z")], after: [word("wa", "w"), word("zo", "z")] })), undefined);
    assert.equal(raised(() => readSidesRow(after, { word: oer }, { before: [word("wa", "w"), word("za", "z")], after: zo })), "stackedHookResume");
    const { skip: _skip, ...unskipped } = row.partner!;
    assert.throws(() => readSidesRow({ ...row, partner: unskipped },{ word: oer }, { before: [], after: [] }), /grammar row stackedHookResume: skipSide/);
  });

  it("checks an optional partner only when both sides are there, and runs no row its predicate turns off", () => {
    const al = { raw: "al", pos: undefined, ending: "l", family: { kind: "hook", form: "al" } } as never;
    const sides = { before: [word("za", "z")], after: [word("ga", "g")] };
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "clause" }, sides)), "hookSameRole");
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "clause" }, { ...sides, afterClauseJoin: true })), undefined);
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "clause" }, { ...sides, before: [] })), undefined);
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "discourse" }, sides)), undefined);
  });
});

describe("enforce-rows: the unit-list hook rows", () => {
  const hook = (form: string) => ({ raw: form, pos: undefined, ending: form.at(-1), family: { kind: "hook", form } }) as never;

  it("rejects a clause-job ae hook, and a resume hook with a noun phrase right after it", () => {
    assert.equal(raised(() => enforceUnitListHook({ word: hook("ael"), job: "clause" })), "hookSameRoleStack");
    assert.equal(raised(() => enforceUnitListHook({ word: hook("ael"), job: "discourse" })), undefined);
    assert.equal(raised(() => enforceUnitListHook({ word: hook("ur"), job: "resume", next: { letter: "b" } })), "hookResumeNoun");
    assert.equal(raised(() => enforceUnitListHook({ word: hook("ur"), job: "resume", next: {} })), undefined);
    assert.equal(raised(() => enforceUnitListHook({ word: hook("ur"), job: "resume" })), undefined);
  });
});

describe("enforce-rows: the rows on the word after", () => {
  const overlay = (raw: string, pos: string, senseForm: string) => ({ raw, pos, ending: senseForm.at(-1), family: { kind: "content", roots: [] }, overlay: { senseForm } }) as never;
  const word = (raw: string, pos: string, ending: string) => ({ raw, pos, ending, family: { kind: "content", roots: [raw] } }) as never;

  it("rejects a forbidden partner right after the word its slots pick out, and reads no other word", () => {
    const wohevem = overlay("wohevem", "w", "ohevem");
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: wohevem, after: word("thomal", "th", "l") }, tables)), "unpickedEnding");
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: wohevem, after: word("thomam", "th", "m") }, tables)), undefined);
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: wohevem }, tables)), undefined);
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: word("welazem", "w", "m"), after: word("thomal", "th", "l") }, tables)), undefined);
  });

  it("holds no rule for a host and partner pair its except names", () => {
    const hook = (form: string) => ({ raw: form, pos: undefined, ending: form.at(-1), family: { kind: "hook", form } }) as never;
    const standIn = (raw: string, series: string) => ({ raw, pos: "b", ending: "rl", bl: true, family: { kind: "joinMarker", series } }) as never;
    const row = {
      id: "hookStandIn",
      shape: "partner",
      rejection: "hookStandIn",
      slots: [{ kind: "hook" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { kind: "standIn" }, except: [{ host: { kind: "hook", root: "u", endings: ["l"] }, partner: { kind: "standIn", root: "a" } }] },
      status: "open",
      note: "a test row",
      accept: [],
      reject: [],
    } satisfies ConstructionRow as ConstructionRow;
    assert.equal(raised(() => readAfterRow(row, { word: hook("ul"), after: standIn("blarl", "a") }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(row, { word: hook("al"), after: standIn("blarl", "a") }, tables)), "hookStandIn");
    assert.equal(raised(() => readAfterRow(row, { word: hook("ul"), after: standIn("blerl", "e") }, tables)), "hookStandIn");
    const { except: _except, ...noExcept } = row.partner!;
    assert.equal(raised(() => readAfterRow({ ...row, partner: noExcept },{ word: hook("ul"), after: standIn("blarl", "a") }, tables)), "hookStandIn");
    assert.throws(() => readAfterRow({ ...row, partner: { ...row.partner!, skip: ["w"], skipSide: "before" } }, { word: hook("ul") }, tables), /grammar row hookStandIn: /);
  });

  it("reads a partner slot that names a bl- word", () => {
    const noun = (raw: string, pos: string, bl: boolean) => ({ raw, pos, ending: "n", bl, family: { kind: "content", roots: [raw.slice(bl ? 2 : 1, -1)] } }) as never;
    const row = {
      id: "blAfterTest",
      shape: "partner",
      rejection: "blNoHost",
      slots: [{ letters: ["z"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { letters: ["b"], bl: true } },
      status: "open",
      note: "a test row",
      accept: [],
      reject: [],
    } satisfies ConstructionRow as ConstructionRow;
    assert.equal(raised(() => readAfterRow(row, { word: noun("zazozon", "z", false), after: noun("blalazun", "b", true) }, tables)), "blNoHost");
    assert.equal(raised(() => readAfterRow(row, { word: noun("zazozon", "z", false), after: noun("balazun", "b", false) }, tables)), undefined);
  });

  it("refuses a row whose partner is not the adjacent word after it", () => {
    assert.throws(() => enforceAfterRow("hookSameRole", { word: overlay("thevum", "th", "evum") }, tables), /grammar row hookSameRole: /);
  });

  /** A partner row on one slot, whose required partner after it is absent: it raises exactly when the slot picks the word. */
  const slotRow = (slot: Slot, partner: Partial<Partner> = {}): ConstructionRow =>
    ({ id: "test.slot", shape: "partner", rejection: "asOfIntroduceBound", slots: [slot], partner: { side: "after", need: "required", adjacent: true, slot: {}, ...partner }, status: "open", note: "a test row", accept: [], reject: [] }) satisfies ConstructionRow;
  const picks = (slot: Slot, picked: unknown): boolean => raised(() => readAfterRow(slotRow(slot), { word: picked as never }, tables)) === "asOfIntroduceBound";
  const hinge = (raw: string, pos: string, root: string, senseForm: string) => ({ raw, pos, ending: senseForm.at(-1), family: { kind: "content", roots: [root] }, overlay: { senseForm } }) as never;

  it("reads the as-of hinges and the likeness overlays by their sets (overlay.clauseHinge, overlay.likeness)", () => {
    const asOf = { letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "ena", endings: ["m"] } satisfies Slot as Slot;
    assert.equal(picks(asOf, hinge("henam", "h", "ena", "enam")), true);
    assert.equal(picks(asOf, hinge("henar", "h", "ena", "enar")), false);
    assert.equal(picks(asOf, hinge("hohem", "h", "ohe", "ohem")), false);
    const likeness = { letters: ["w"], set: "overlay.likeness" } satisfies Slot as Slot;
    assert.equal(picks(likeness, hinge("wewem", "w", "ewe", "ewem")), true);
    assert.equal(picks(likeness, hinge("wenam", "w", "ena", "enam")), false);
  });

  it("reads a lateral with a landmark (Slot.landmark)", () => {
    const lateral = (raw: string, landmark?: true) => ({ raw, pos: raw[0], ending: raw.at(-1), family: { kind: "x", xFamily: "lateral", ...(landmark ? { landmark } : {}) } }) as never;
    assert.equal(picks({ landmark: true }, lateral("gewuhothel", true)), true);
    assert.equal(picks({ landmark: true }, lateral("hewezathuzozer")), false);
    assert.equal(picks({ landmark: true }, hinge("henam", "h", "ena", "enam")), false);
  });

  it("raises an as-of row as restated on the host's ending, and still refuses an ending condition on the partner", () => {
    const slots = (endings: Ending[]) => [{ letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "ena", endings }] satisfies Slot[] as Slot[];
    const resume = { ...slotRow({}, { need: "forbidden" }), id: "asOfResumeBound", rejection: "asOfResumeBound", slots: slots(["r"]) } satisfies ConstructionRow as ConstructionRow;
    const bound = { raw: "blohel", pos: "b", ending: "l", family: { kind: "content", roots: ["ohe"] } } as never;
    assert.equal(raised(() => readAfterRow(resume, { word: hinge("henar", "h", "ena", "enar"), after: bound }, tables)), "asOfResumeBound");
    assert.equal(raised(() => readAfterRow(resume, { word: hinge("henar", "h", "ena", "enar") }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(resume, { word: hinge("henam", "h", "ena", "enam"), after: bound }, tables)), undefined);
    assert.throws(() => readAfterRow(slotRow({}, { whenEnding: ["m"] }), { word: hinge("henam", "h", "ena", "enam") }, tables), /grammar row test.slot: /);
    assert.throws(() => readAfterRow(slotRow({}, { unlessEnding: ["r"] }), { word: hinge("henam", "h", "ena", "enam") }, tables), /grammar row test.slot: /);
  });

  it("reads each number body field, and a body only on a number", () => {
    const cases: [NumberBody, string, string][] = [
      // [body, a word it picks, one it does not]
      [{}, "throdol", "thomal"],
      [{ markers: ["ro"] }, "throdol", "thradol"],
      [{ markers: ["rua", "rue"] }, "wruawal", "wrawal"],
      [{ markers: ["rue"] }, "wruel", "wruol"],
      [{ digits: { min: 1 } }, "th#3e", "throl"],
      [{ digits: { min: 0, max: 0 } }, "th-1e", "th#3e"],
      [{ digits: { min: 2 } }, "g+1.1e", "th-3e"],
      [{ tails: ["wu"] }, "thrugewul", "th#3e"],
      [{ tails: [] }, "throdol", "wruwul"],
      [{ notTails: ["wu"] }, "wruawal", "wruwul"],
      [{ groups: true }, "g+1,500", "g+1500"],
      [{ decimal: true }, "th#2.5", "th#25"],
      [{ percent: true }, "th#50%", "g+2%*"],
      [{ percentPoints: true }, "g+2%*", "th#50%"],
      [{ value: { max: 1 } }, "th#1", "th#2"],
      [{ value: { min: 2 } }, "th#2", "th#2,3"],
      [{ plain: true }, "th#25", "th#2e3"],
      [{ plain: false }, "w#2,3", "w#2"],
      [{ special: true }, "wruwul", "gruol"],
      [{ special: false }, "gruor", "wruwul"],
    ];
    for (const [body, yes, no] of cases) {
      assert.equal(picks({ body }, parseWord(yes)), true, `${JSON.stringify(body)} picks ${yes}`);
      assert.equal(picks({ body }, parseWord(no)), false, `${JSON.stringify(body)} does not pick ${no}`);
    }
  });

  it("reads the rank and degree slots the rows restate", () => {
    const depth = { letters: ["th"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } } satisfies Slot as Slot;
    for (const raw of ["th#2,3", "th#2.5", "th#2e3", "th#50%", "th#3e"]) assert.equal(picks(depth, parseWord(raw)), true, raw);
    for (const raw of ["th#2", "throl", "w#2,3"]) assert.equal(picks(depth, parseWord(raw)), false, raw);
    const blank = { letters: ["w"], endings: ["r"], body: { digits: { min: 0, max: 0 }, special: false } } satisfies Slot as Slot;
    assert.equal(picks(blank, parseWord("wruer")), true);
    assert.equal(picks(blank, parseWord("wruwur")), false);
  });

  it("refuses a body field the parser cannot read", () => {
    assert.throws(() => readAfterRow(slotRow({ body: { mantissa: 2 } as never }), { word: parseWord("throl") as never }, tables), /cannot read number body field mantissa/);
  });

  it("reads the plural -x (Slot.plural), each way", () => {
    assert.equal(picks({ plural: true }, parseWord("zwalx")), true);
    assert.equal(picks({ plural: true }, parseWord("zwal")), false);
    assert.equal(picks({ plural: false }, parseWord("zwal")), true);
    assert.equal(picks({ plural: false }, parseWord("zwalx")), false);
    // The ending stays the ending: `-lx` is ending `l`, plural.
    assert.equal(picks({ endings: ["l"], plural: true }, parseWord("zwalx")), true);
  });

  it("reads the overlay sets of the bar, the zone and the first-hand channels by their sense forms", () => {
    const sets = ["overlay.notional", "overlay.want", "overlay.formerClimate", "overlay.ability", "overlay.decision", "parser.MEMORY_CHANNELS", "parser.LIVE_CHANNELS"] as const;
    for (const set of sets) {
      const members = (GRAMMAR_SETS as Record<string, { members: readonly string[] }>)[set]!.members;
      const outside = sets.map((other) => (GRAMMAR_SETS as Record<string, { members: readonly string[] }>)[other]!.members).flat().find((form) => !members.includes(form))!;
      for (const form of members) assert.equal(picks({ set }, hinge(`th${form}`, "th", form.slice(0, -1), form)), true, `${set} picks ${form}`);
      assert.equal(picks({ set }, hinge(`th${outside}`, "th", outside.slice(0, -1), outside)), false, `${set} does not pick ${outside}`);
      assert.equal(picks({ set }, parseWord("thomal")), false, `${set} reads no word with no overlay`);
    }
  });
});

describe("enforce-rows: the rows as R6 and R7 restate them", () => {
  /** A word as the parser classifies it, out of a clause. */
  const word = (raw: string) => classify(parseWord(raw), tables);
  const wordRow = (id: string, rejection: string, slots: Slot[]): ConstructionRow =>
    ({ id, shape: "word", rejection, slotsList: "rejected", slots, status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;
  const detail = (run: () => void): string | undefined => {
    try {
      run();
      return undefined;
    } catch (error) {
      if (!(error instanceof ConstructionError)) throw error;
      // The message opens with the detail: `thevum throdol: …`.
      return `${error.rejection}: ${error.message.split(": ")[0]}`;
    }
  };

  it("tagPlural: -mx on a tag raises, -lx, -rx, -nx and no -x do not", () => {
    const row = wordRow("tagPlural", "tagPlural", [{ endings: ["m"], plural: true }]);
    for (const raw of ["dwamx"]) assert.equal(raised(() => readWordRow(row, word(raw), tables)), "tagPlural", raw);
    for (const raw of ["zwalx", "zwarx", "zwanx", "zwal", "zwam"]) assert.equal(raised(() => readWordRow(row, word(raw), tables)), undefined, raw);
  });

  it("reserved.pointerSharePlural: -mx on a pointer raises, -rx and -m do not", () => {
    const row = wordRow("reserved.pointerSharePlural", "pointerSharePlural", [{ endings: ["m"], plural: true }]);
    assert.equal(raised(() => readWordRow(row, word("dwuzemx"), tables)), "pointerSharePlural");
    for (const raw of ["zwuzerx", "dwuzem"]) assert.equal(raised(() => readWordRow(row, word(raw), tables)), undefined, raw);
  });

  it("pluralInterjection: -lx and -mx on a /y/ interjection raise, -nx does not", () => {
    const row = wordRow("pluralInterjection", "pluralInterjection", [{ letters: ["y"], endings: ["l", "m"], plural: true }]);
    for (const raw of ["yogozelx", "yogozemx"]) assert.equal(raised(() => readWordRow(row, word(raw), tables)), "pluralInterjection", raw);
    for (const raw of ["yogozenx", "yogozel"]) assert.equal(raised(() => readWordRow(row, word(raw), tables)), undefined, raw);
  });

  describe("joinPlural", () => {
    const VOWELS = ["a", "e", "i", "o", "u"];
    const parts = [...VOWELS, ...VOWELS.flatMap((a) => VOWELS.map((b) => a + b))];
    const LETTERS = ["z", "d", "b", "v", "g", "h", "w", "th", "x", "y"];
    /** Every plural join marker a letter, a vowel part and an ending spell (a stand-in's `-rl` too). */
    const joins = LETTERS.flatMap((letter) =>
      parts.flatMap((part) =>
        ["l", "m", "n", "r", "rl"].flatMap((ending) => {
          try {
            const parsed = word(`${letter}${part}${ending}x`);
            return parsed.family.kind === "joinMarker" ? [parsed] : [];
          } catch {
            return [];
          }
        }),
      ),
    );
    const series = (GRAMMAR_SETS as Record<string, { members: readonly string[] }>)["parser.JOIN_SERIES"]!.members;
    const row = wordRow("joinPlural", "joinPlural", [
      { letters: ["z", "d", "b"], notEndings: ["r"], set: "parser.JOIN_SERIES", plural: true },
      { letters: ["g", "h", "w", "th", "x", "y"], set: "parser.JOIN_SERIES", plural: true },
    ]);

    it("finds the plural join markers it reads", () => assert.ok(joins.length > 50, `${joins.length}`));

    it("premise: every joinMarker series is a member of parser.JOIN_SERIES", () => {
      for (const join of joins) assert.ok(join.family.kind === "joinMarker" && series.includes(join.family.series), join.raw);
    });

    it("premise: a z d b joinMarker with ending r always reads join", () => {
      for (const join of joins.filter((j) => ["z", "d", "b"].includes(j.pos ?? "") && j.ending === "r")) assert.equal(join.reading, "join", join.raw);
    });

    it("the restated row raises exactly where the parser's joinPlural row does", () => {
      for (const join of joins) assert.equal(raised(() => readWordRow(row, join, tables)), raised(() => enforceWordRow("joinPlural", join, tables)), join.raw);
    });
  });

  describe("handDepthChannel, over the main clause", () => {
    const partnerRow = (id: string, set: "parser.MEMORY_CHANNELS" | "parser.LIVE_CHANNELS"): ConstructionRow =>
      ({
        id,
        shape: "partner",
        rejection: "handDepthChannel",
        slots: [{ letters: ["th"], set }],
        partner: { side: "both", need: "forbidden", adjacent: false, scope: "mainClause", slot: { letters: ["th"], body: { markers: ["ro"] } } },
        status: "closed",
        note: "a test row",
        accept: [],
        reject: [],
      }) as ConstructionRow;
    const memory = partnerRow("handDepthChannel", "parser.MEMORY_CHANNELS");
    const live = partnerRow("handDepthChannel.live", "parser.LIVE_CHANNELS");
    const units = (raws: string[]): Unit[] => raws.map((raw) => ({ kind: "h", unit: { word: word(raw) } }) as unknown as Unit);
    const byRows = (raws: string[]) => {
      const words = units(raws).map((unit) => (unit.kind === "h" ? unit.unit.word : undefined)!);
      return detail(() => {
        readScopeRow(memory, "mainClause", words, tables);
        readScopeRow(live, "mainClause", words, tables);
      });
    };
    /** Each case with the rejection and detail the hand-written check gave (channel first, then the hand count), before the rows replaced it. */
    const cases: [string[], string | undefined][] = [
      [["thevum", "throdol"], "handDepthChannel: thevum throdol"],
      [["thevur", "throgel"], "handDepthChannel: thevur throgel"],
      [["thugem", "throdol"], "handDepthChannel: thugem throdol"],
      [["thugel", "throdol"], "handDepthChannel: thugel throdol"],
      [["throdol", "thugem"], "handDepthChannel: thugem throdol"],
      [["thevum"], undefined],
      [["thugem"], undefined],
      [["thebam", "throdol"], undefined],
      [["throdol"], undefined],
      [["thevum", "thradol"], undefined],
    ];

    it("raises as the hand-written check did, with its detail", () => {
      for (const [raws, expected] of cases) assert.equal(byRows(raws), expected, raws.join(" "));
    });

    it("runs over the main clause only where its partner reads it", () => {
      const words = units(["thevum", "throdol"]).map((unit) => (unit.kind === "h" ? unit.unit.word : undefined)!);
      assert.equal(raised(() => readScopeRow(memory, "clause", words, tables)), undefined);
      assert.equal(raised(() => readScopeRow({ ...memory, partner: { ...memory.partner!, scope: "clause" } }, "clause", words, tables)), "handDepthChannel");
    });

    it("the main clause's entry point reads the restated rows as the hand-written check did", () => {
      assert.equal(SITED_SCOPES.includes("mainClause"), true);
      for (const [raws, expected] of cases) {
        assert.equal(detail(() => enforceMainClause(units(raws), tables)), expected, raws.join(" "));
      }
    });
  });
});

describe("enforce-rows: a slot's closed roots and a writing span's bracket, on rows given whole", () => {
  const wordRow = (slot: Slot): ConstructionRow =>
    ({ id: "test.slot", shape: "word", rejection: "asOfIntroduceBound", slotsList: "rejected", slots: [slot], status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;
  const raisedBy = (slot: Slot, word: unknown): boolean => {
    try {
      readWordRow(wordRow(slot), word as never, tables);
      return false;
    } catch (error) {
      if (!(error instanceof ConstructionError)) throw error;
      return error.rejection === "asOfIntroduceBound";
    }
  };
  const content = (raw: string, root: string) => ({ raw, pos: "z", ending: "n", family: { kind: "content", roots: [root] } });
  const span = (raw: string, bracket: string) => ({ raw, pos: "d", family: { kind: "writingSpan", bracket, payload: raw.slice(2), marks: [] } });

  it("roots: the word's root is one of the closed roots the slot lists", () => {
    assert.equal(raisedBy({ letters: ["z"], roots: ["azo", "ulo"] }, content("zazon", "azo")), true);
    assert.equal(raisedBy({ letters: ["z"], roots: ["azo", "ulo"] }, content("zabon", "abo")), false);
  });

  it("bracket: the word is a writing span opened by one of the brackets the slot lists", () => {
    assert.equal(raisedBy({ bracket: ["["] }, span("d[azozon", "[")), true);
    assert.equal(raisedBy({ bracket: ["["] }, span("d(azozon", "(")), false);
    assert.equal(raisedBy({ bracket: ["["] }, content("zazon", "azo")), false);
  });
});

describe("enforce-rows: a units predicate (enforceUnitsRow)", () => {
  /** The units of the first island found anywhere in a parsed sentence's tree. */
  const islandUnits = (text: string): Unit[] => {
    const seen = new Set<unknown>();
    const find = (value: unknown): IslandUnit | undefined => {
      if (value === null || typeof value !== "object" || seen.has(value)) return undefined;
      seen.add(value);
      const node = value as { kind?: unknown; island?: IslandUnit };
      if (node.kind === "island" && node.island) return node.island;
      for (const child of Object.values(value)) {
        const found = find(child);
        if (found) return found;
      }
      return undefined;
    };
    const island = find(parse(text, tables));
    assert.ok(island, `no island in ${text}`);
    return island.units;
  };
  const raisedBy = (units: readonly Unit[]): string | undefined => {
    try {
      enforceUnitsRow("islandBinder", "island", units);
      return undefined;
    } catch (error) {
      if (!(error instanceof ConstructionError)) throw error;
      return error.rejection;
    }
  };

  it("passes an island whose binder is an /h/ word or a join", () => {
    assert.equal(raisedBy(islandUnits("zazozon { hogugem zodozel gerulol } vayebel.")), undefined);
    assert.equal(raisedBy(islandUnits("zazozon { zalazun zal } zam vowurol.")), undefined);
  });

  it("raises the row's rejection when the predicate does not hold", () => {
    const phrase = islandUnits("zazozon { hogugem zodozel gerulol } vayebel.").filter((unit) => unit.kind !== "h");
    assert.equal(phrase.length, 1);
    assert.equal(raisedBy(phrase), "islandBinder");
  });

  it("islandClauseWhole: a clause with more beside its island of clauses names the island's { … }", () => {
    const text = "zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.";
    const island = islandUnits(text);
    const seen = new Set<unknown>();
    const find = (value: unknown): Extract<Unit, { kind: "clauseCoord" }> | undefined => {
      if (value === null || typeof value !== "object" || seen.has(value)) return undefined;
      seen.add(value);
      if ((value as { kind?: unknown }).kind === "clauseCoord") return value as Extract<Unit, { kind: "clauseCoord" }>;
      for (const child of Object.values(value)) {
        const found = find(child);
        if (found) return found;
      }
      return undefined;
    };
    const whole = find(parse(text, tables));
    assert.ok(whole, "no clause list in the sentence");
    const group = whole.coord.links.at(-1)!.clause!.units;
    assert.equal(group.length, 1);
    assert.equal(group[0]!.kind, "island");
    assert.ok(island.length > 0);
    const extra = whole.coord.first!.units[0]!;
    try {
      enforceUnitsRow("islandClauseWhole", "clause", [group[0]!, extra]);
      assert.fail("islandClauseWhole did not raise");
    } catch (error) {
      if (!(error instanceof ConstructionError)) throw error;
      assert.equal(error.rejection, "islandClauseWhole");
      assert.equal(error.message.split(": ")[0], "{ … }");
    }
    assert.doesNotThrow(() => enforceUnitsRow("islandClauseWhole", "clause", group));
  });

  it("refuses a row with no registered units predicate, naming the row", () => {
    assert.throws(() => enforceUnitsRow("emptyIsland", "island", []), /grammar row emptyIsland: /);
    assert.throws(() => enforceUnitsRow("unpickedEnding", "island", []), /grammar row unpickedEnding: /);
  });
});

describe("enforce-rows: a word row read with the binding (pointers, tags)", () => {
  const word = (raw: string) => classify(parseWord(raw), tables);
  const rejected = (id: string, rejection: string, slots: Slot[]): ConstructionRow =>
    ({ id, shape: "word", rejection, slotsList: "rejected", slots, status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;

  it("reserved.pointerShareSelf as its row would state it: a self pointer's share raises, another's does not", () => {
    const row = rejected("reserved.pointerShareSelf", "pointerShareSelf", [{ endings: ["m"], pointerVowel: ["o"] }]);
    const dwuzom = word("dwuzom");
    assert.equal(raised(() => readWordRow(row, dwuzom, tables, { pronoun: dwuzom, kind: "pointer", part: "z", pointerVowel: "o" })), "pointerShareSelf");
    const dwuzem = word("dwuzem");
    assert.equal(raised(() => readWordRow(row, dwuzem, tables, { pronoun: dwuzem, kind: "pointer", part: "z", pointerVowel: "e" })), undefined);
  });

  it("tagPairAssign and reserved.tagPairPlural as their rows would state them: a pair's -l, and a pair's -mx, raise", () => {
    const assign = rejected("tagPairAssign", "tagPairAssign", [{ endings: ["l"], tagVowels: 2 }]);
    assert.equal(raised(() => readWordRow(assign, word("zwael"), tables)), "tagPairAssign");
    assert.equal(raised(() => readWordRow(assign, word("zwal"), tables)), undefined);
    const plural = rejected("reserved.tagPairPlural", "tagPlural", [{ endings: ["m"], tagVowels: 2, plural: true }]);
    assert.equal(raised(() => readWordRow(plural, word("zwaemx"), tables)), "tagPlural");
    assert.equal(raised(() => readWordRow(plural, word("zwamx"), tables)), undefined);
  });
});

describe("enforce-rows: a hosted partner's amount and grounds (Partner.amount, Partner.grounds)", () => {
  const word = (raw: string) => classify(parseWord(raw), tables);
  const after = (id: string, rejection: string, slots: Slot[], partner: Partner): ConstructionRow =>
    ({ id, shape: "partner", rejection, slots, partner, status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;
  const forbidden = { side: "after", need: "forbidden", adjacent: true } as const;

  it("channelOffsetSign as its row would state it: the offset is the /b/ when it is a number, else the amount after it", () => {
    const signed = { body: { sign: ["+" as const] } };
    const row = after("channelOffsetSign", "channelOffsetSign", [{ letters: ["th"], set: "parser.MEMORY_CHANNELS" }], { ...forbidden, slot: signed, amount: signed });
    const thevum = word("thevum");
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word("blugorum"), amount: word("gragel") }, tables)), "channelOffsetSign");
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word("blugorum"), amount: word("grugel") }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word("brul"), amount: word("gragel") }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word("blugorum") }, tables)), undefined);
    const { amount: _amount, ...noAmount } = row.partner!;
    assert.equal(raised(() => readAfterRow({ ...row, partner: noAmount },{ word: thevum, after: word("blugorum"), amount: word("gragel") }, tables)), undefined);
  });

  it("intentionHost as its row would state it: an except pair's amount, a number after a /b/ that is none", () => {
    const offset = { partner: { body: {} }, amount: { body: {} } };
    const row = after("intentionHost", "intentionHost", [{ letters: ["th"], set: "overlay.plan" }, { letters: ["th"], set: "overlay.decision" }], {
      ...forbidden,
      slot: {},
      except: [{ host: { letters: ["th"], set: "overlay.plan" }, ...offset }],
    });
    assert.equal(raised(() => readAfterRow(row, { word: word("thagom"), after: word("blugorum"), amount: word("grugel") }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(row, { word: word("thagom"), after: word("blugorum") }, tables)), "intentionHost");
    assert.equal(raised(() => readAfterRow(row, { word: word("thogem"), after: word("blugorum"), amount: word("grugel") }, tables)), "intentionHost");
  });

  it("retiredDespiteHinge's grounds clause as its row would state it: a /b/ after an offset is no partner", () => {
    const row = after("retiredDespiteHinge", "retiredDespiteHinge", [{ letters: ["h"], root: "eze" }], { ...forbidden, slot: {}, grounds: false });
    const hezem = word("hezem");
    assert.equal(raised(() => readAfterRow(row, { word: hezem, after: word("blalazun") }, tables)), "retiredDespiteHinge");
    assert.equal(raised(() => readAfterRow(row, { word: hezem, after: word("barl"), grounds: word("barl") }, tables)), undefined);
    const grounds = after("standInHost", "standInHost", [{ letters: ["h"], root: "eze" }], { ...forbidden, slot: { kind: "standIn" }, grounds: true });
    assert.equal(raised(() => readAfterRow(grounds, { word: hezem, after: word("barl"), grounds: word("barl") }, tables)), "standInHost");
    assert.equal(raised(() => readAfterRow(grounds, { word: hezem, after: word("barl") }, tables)), undefined);
  });
});
