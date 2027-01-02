/**
 * The grammar rows the parser enforces through enforce-rows.ts: each row's `accept` witnesses parse, and each `reject`
 * witness fails with the row's rejection id (or the one the witness names).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { witnessText } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { ConstructionRow, Ending, NumberBody, Partner, Slot } from "../grammar/types.js";
import { classify } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { isMemberJob, memberOfText, membersOfText, memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { enforceAfterRow, enforceHosted, hostedJobsOf, enforceAt, enforcePlacementRow, enforceScope, enforceSidesRow, enforceUnitListHook, enforceUnitsRow, enforceWordRow, openingAt, readAfterRow, readPlacedRow, readScopeRow, readSidesRow, readWordRow, rowPredicate, SITED_POSITIONS, SITED_SCOPES, UNIT_POSITIONS, wordRuleAllows } from "./enforce-rows.js";
import { slotMatches } from "./slot-match.js";
import { GRAMMAR_SETS } from "../grammar/sets.generated.js";
import { parse } from "./index.js";
import { jobOfText } from "../forms/inventory.js";
import { loadDefaultTables } from "./default-tables.js";
import { parseWord } from "../forms/word.js";
import type { IslandUnit, LexWord, Unit } from "./types.js";
import { HOOK_MEMBER_SETS } from "../forms/hook-members.js";
import { ab } from "../ageben-marks.js";
const tables = loadDefaultTables();

/** The overlay whose row's sense form the tree writes as `form`: of the first of `sets` that holds it. */
const overlayOf = (form: string, sets: readonly string[] = OVERLAY_SETS) => {
  const set = [...sets, ...OVERLAY_SETS].find((s) => jobOfText(s, form) !== undefined)!;
  return { senseForm: form, kind: set.slice("overlay.".length), job: jobOfText(set, form) };
};
const OVERLAY_SETS = Object.keys(GRAMMAR_SETS).filter((set) => set.startsWith("overlay."));

/** The rows the parser reads: the `word` rows by id (enforce-word.ts), the others by their `at` or their partner's `scope`. */
const PARSER_ROWS = ["holderHost", "holderSeamW", "hookPrefixSlot", "hookedJoinSlot", "hookedJoinRestrictor", "hookedJoinTime", "sequenceSeries", "stanceJoinNamed", "joinPlural", "retiredSomeone", "retiredChannelRoot", "retiredNotYet", "holderTwice", "hookDiscourseStack", "discourseHookCall", "hookBeforeJoin", "sameRoleSides", "stackedPointBackBeforeVerb"];
/** The rows run on each hook of a unit list, by id (`enforceUnitListHook`): they name no position. */
const UNIT_LIST_ROWS = ["hookSameRoleStack", "rangeHookPair", "hookResumeNoun"];
/** The both-sides partner rows, run by id (`enforceSidesRow`): their sites hand over the words on each side. */
const SIDES_ROWS = ["hookSameRole"];
/** The partner rows on the word right after the host, run by id (`enforceAfterRow`): their sites hand over that word. */
const AFTER_ROWS = ["unpickedEnding", "channelRankOffset", "channelRankOffset.plan", "channelOffsetSign", "channelOffsetSign.live", "channelOffsetSign.plan", "asOfOffset", "standInHostUndo"];
/** The row that reads the jobs of a word's `/b/` (`enforceHosted`). */
const HOSTED_ROWS = ["hostedJob"];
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
  // One test a row: a test over every witness would run for seconds.
  for (const id of [...PARSER_ROWS, ...UNIT_LIST_ROWS, ...SIDES_ROWS, ...AFTER_ROWS, ...HOSTED_ROWS, ...SITE_ROWS, ...ISLAND_ROWS]) {
    it(`${id}: the row exists with its rejection, its accept witnesses parse and its reject witnesses raise it`, () => {
      const row = rows.find((r) => r.id === id);
      // A second row on a rejection is its id and a suffix (`channelRankOffset.plan`).
      assert.equal(row?.rejection, id.split(".")[0]);
      const witnesses = [
        ...row!.accept.map((w) => [witnessText(w), undefined]),
        ...row!.reject.map((reject) => (typeof reject === "string" ? [reject, row!.rejection] : [reject.text, reject.rejection])),
      ];
      assert.deepEqual(
        witnesses.map(([text]) => [text, rejectionOf(text!)]),
        witnesses,
      );
    });
  }

  for (const id of PREDICATE_ROWS) {
    it(`${id}: the row has a registered predicate, its accept witnesses parse and its reject witnesses raise theirs`, () => {
      rowPredicate(id);
      const row = rows.find((r) => r.id === id)!;
      const witnesses = [...row.accept.map((w) => [witnessText(w), undefined]), ...row.reject.flatMap((reject) => (typeof reject === "string" ? [] : [[reject.text, reject.rejection]]))];
      assert.deepEqual(
        witnesses.map(([text]) => [text, rejectionOf(text!)]),
        witnesses,
      );
    });
  }
});

describe("enforce-rows: which way a word row's slots read", () => {
  const word = (raw: string, pos: string, ending: string, family: object) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", ending), family }) as never;
  const rejection = (run: () => void) => {
    try {
      run();
      return undefined;
    } catch (error) {
      return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
    }
  };

  it("rejected: the slots name the words the row rejects, and any other word passes", () => {
    const join = (raw: string, pos: string, ending: string) => word(raw, pos, ending, { kind: "joinMarker", series: "and" });
    assert.deepEqual(
      [join(ab("than"), "th", ab("n")), join(ab("thal"), "th", ab("l")), join(ab("van"), "v", ab("n"))].map((w) => rejection(() => enforceWordRow("stanceJoinNamed", w, tables))),
      ["stanceJoinNamed", undefined, undefined],
    );
  });

  it("allowed: the slots name what the word may be, and a word no slot picks out is rejected; the verdict is the same on a second call, and a bad id or shape still throws", () => {
    const prefixed = (pos: string) => word(onEnding(`${pos}uoxuvuvu`, ENDING.concrete), pos, onEnding("", ENDING.concrete), { kind: "x", xFamily: "hookPrefix" });
    for (let call = 0; call < 2; call++) {
      assert.throws(() => enforceWordRow("noSuchRow", prefixed("g"), tables), /grammar row noSuchRow: no word row with a rejection/);
      assert.throws(() => enforceWordRow("hookBeforeJoin", prefixed("g"), tables), /grammar row hookBeforeJoin: no word row with a rejection/);
      assert.deepEqual(
        [prefixed("v"), prefixed("g")].map((w) => rejection(() => enforceWordRow("hookPrefixSlot", w, tables))),
        ["hookPrefixSlot", undefined],
      );
    }
  });

  it("a row checked under its own shape still throws when looked up under another", () => {
    const prefixed = word(ab("vuoxuvuvul"), "v", ab("l"), { kind: "x", xFamily: "hookPrefix" });
    assert.equal(rejection(() => enforceWordRow("hookPrefixSlot", prefixed, tables)), "hookPrefixSlot");
    assert.throws(() => enforcePlacementRow("hookPrefixSlot", { word: prefixed }, tables), /grammar row hookPrefixSlot: no placement row with a rejection/);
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
  const hook = (form: string) => ({ raw: form, pos: undefined, ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", form.at(-1)!), family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, form) } }) as never;

  it("every parser row that is no word row says where it runs, at a position or over a scope the parser has a site for", () => {
    const unsited = PARSER_ROWS.map((id) => rows.find((r) => r.id === id)!).filter(
      (row) => row.shape !== "word" && !(row.at ?? []).some((p) => SITED_POSITIONS.includes(p)) && !(row.partner?.scope !== undefined && SITED_SCOPES.includes(row.partner.scope)),
    );
    assert.deepEqual(
      unsited.map((row) => row.id),
      [],
    );
  });

  it("runs a row at the positions its at names, where the slot's job picks the hook and a partner reads the word before", () => {
    const sameRole = { raw: ab("abam"), pos: undefined, ending: "abstract", reading: "sameRole", family: { kind: "content", roots: ["aba"] } } as never;
    const noun = { raw: ab("zazozon"), pos: ROLE.subject, ending: "named", family: { kind: "content", roots: ["azo"] } } as never;
    const cases: [Parameters<typeof enforceAt>[0], Parameters<typeof enforceAt>[1], string | undefined][] = [
      ...(["leftEdge", "afterJoin", "afterLinker", "afterStandIn"] as const).flatMap((position): [typeof position, Parameters<typeof enforceAt>[1], string | undefined][] => [
        [position, { word: hook(ab("an")), job: "discourse" }, "discourseHookCall"],
        [position, { word: hook(ab("uel")), job: "discourse" }, "hookDiscourseStack"],
        [position, { word: hook(ab("al")), job: "discourse" }, undefined],
      ]),
      // Nowhere else.
      ["beforeJoin", { word: hook(ab("an")), job: "discourse" }, undefined],
      ["listLast", { word: hook(ab("al")), job: "clause" }, undefined],
      // A position is a site only: `an bazozon zalazun vezuvel.`, a hook with a noun after it is an extra noun, in an
      // opening place too; `zazozon vowurol xam al xam zalazun vezuvel.`, a member that is only a discourse hook.
      ["afterJoin", { word: hook(ab("an")), job: "extraNoun" }, undefined],
      ["beforeJoin", { word: hook(ab("al")), job: "clause" }, "hookBeforeJoin"],
      ["clauseEnd", { word: hook(ab("al")), job: "clause" }, "hookBeforeJoin"],
      ["clauseEnd", { word: hook(ab("ar")), job: "clause" }, undefined],
      ["beforeJoin", { word: hook(ab("al")), job: "discourse" }, undefined],
      ["beforeJoin", { word: hook(ab("aor")), job: "clause" }, undefined],
      // A partner row reads the word before, and its predicate picks the word.
      ["leftEdge", { word: sameRole, job: "discourse" }, "sameRoleSides"],
      ["afterJoin", { word: sameRole, job: "clause" }, undefined],
      ["leftEdge", { word: sameRole, job: "discourse", before: hook(ab("al")) }, undefined],
      // Before the verb, a row's atOnly test reads the word before: required, the row runs only when there is one
      // (`zazozon aer grazal vayebel.`: a stacked point-back hook right after a phrase).
      ["beforeVerb", { word: hook(ab("aer")), job: "resume", before: noun }, "stackedPointBackBeforeVerb"],
      ["beforeVerb", { word: hook(ab("aer")), job: "resume" }, undefined],
      ["beforeVerb", { word: hook(ab("aer")), job: "resume", before: hook(ab("ul")) }, undefined],
      ["beforeVerb", { word: hook(ab("oer")), job: "resume", before: noun }, undefined],
    ];
    assert.deepEqual(
      cases.map(([position, placed]) => raised(() => enforceAt(position, placed, tables))),
      cases.map(([, , expected]) => expected),
    );
  });

  it("runs a placement row with no position by its id, on the word and job its site hands over", () => {
    assert.equal(raised(() => enforcePlacementRow("genitiveHost", { word: hook(ab("om")), job: "stray" }, tables)), "genitiveHost");
    assert.equal(raised(() => enforcePlacementRow("genitiveHost", { word: hook(ab("om")), job: "genitive" }, tables)), undefined);
    // A row with a position runs where its `at` says: by id it is a build error.
    assert.throws(() => enforcePlacementRow("hookBeforeJoin", { word: hook(ab("al")) }, tables), /has no at/);
  });

  it("runs a row over the scope its partner reads", () => {
    const holder = (raw: string) => ({ raw, pos: ROLE.stance, family: { kind: "x", xFamily: "holder" } }) as never;
    const stance = { raw: ab("thomam"), pos: ROLE.stance, family: { kind: "content", roots: ["oma"] } } as never;
    assert.equal(raised(() => enforceScope("clause", [holder(ab("theyomazozon")), holder(ab("thebamalazun"))], tables)), "holderTwice");
    assert.equal(raised(() => enforceScope("clause", [holder(ab("theyomazozon")), stance], tables)), undefined);
    assert.equal(raised(() => enforceScope("sentence", [holder(ab("theyomazozon")), holder(ab("thebamalazun"))], tables)), undefined);
  });

  it("reads a hook's job only when the site gives one", () => {
    assert.equal(slotMatches({ vowels: ["open"], job: ["discourse"] }, hook(ab("an")), "discourse"), true);
    assert.equal(slotMatches({ vowels: ["open"], job: ["discourse"] }, hook(ab("an")), "clause"), false);
    assert.equal(slotMatches({ vowels: ["open"], job: ["discourse"] }, hook(ab("an"))), false);
  });

  it("runs a row at a sited position only where its atOnly when holds on the word before", () => {
    const noun = { raw: ab("zazozon"), pos: ROLE.subject, ending: "named", family: { kind: "content", roots: ["azozo"] } } as never;
    // A fixture row: an `-l` hook at a clause's end is rejected, unless a hook stands right before it.
    const row = {
      id: "hookBeforeJoin",
      shape: "placement",
      rejection: "hookBeforeJoin",
      status: "allowed",
      accept: [],
      reject: [],
      at: ["clauseEnd", "beforeJoin"],
      slots: [{ kind: "hook", endings: ["concrete"] }],
      atOnly: { clauseEnd: { when: { side: "before", need: "forbidden", adjacent: true, slot: { kind: "hook" } } } },
    } as unknown as ConstructionRow;
    assert.equal(raised(() => readPlacedRow(row, "clauseEnd", { word: hook(ab("al")), before: noun }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => readPlacedRow(row, "clauseEnd", { word: hook(ab("al")) }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => readPlacedRow(row, "clauseEnd", { word: hook(ab("al")), before: hook(ab("ar")) }, tables)), undefined);
    // At a position with no atOnly, the row runs whatever stands before.
    assert.equal(raised(() => readPlacedRow(row, "beforeJoin", { word: hook(ab("al")), before: hook(ab("ar")) }, tables)), "hookBeforeJoin");
    assert.equal(raised(() => readPlacedRow(row, "leftEdge", { word: hook(ab("al")), before: noun }, tables)), undefined);
    const when = row.atOnly!.clauseEnd!.when!;
    const refused = (atOnly: object, at = row.at) => assert.throws(() => readPlacedRow({ ...row, at, atOnly } as ConstructionRow, "clauseEnd", { word: hook(ab("al")) }, tables), /grammar row hookBeforeJoin: /);
    refused({ clauseEnd: { when, run: { max: 2 } } });
    refused({ clauseEnd: {} });
    refused({ afterJoin: { when } });
    refused({ turn: { when } }, ["clauseEnd", "turn"]);
    refused({ clauseEnd: { when: { ...when, side: "after" } } });
    refused({ clauseEnd: { when: { ...when, need: "optional" } } });
    refused({ clauseEnd: { when: { ...when, scope: "clause" } } });
    assert.throws(() => readPlacedRow({ ...row, notAt: ["afterJoin"] } as ConstructionRow, "clauseEnd", { word: hook(ab("al")) }, tables), /notAt or count/);
  });
});

describe("enforce-rows: the unit positions", () => {
  const word = (raw: string, pos: string | undefined, kind = "content") => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", raw.at(-1)!), family: kind === "hook" ? { kind, form: raw } : { kind, roots: [raw.slice(1, -1)] } }) as never;
  const gadamul = word(ab("gadamul"), "g");
  const plain = { kind: "predicate", adj: { word: gadamul, modifiers: [] } } as Unit;
  const hosting = { kind: "predicate", adj: { word: gadamul, modifiers: [], hosted: {} } } as unknown as Unit;
  const resume = { kind: "hook", word: word(ab("or"), undefined, "hook"), modifiers: [], job: "resume" } as Unit;
  const np = { kind: "np", coord: { level: "z", parts: [] } } as unknown as Unit;
  const vp = { kind: "vp", coord: { parts: [] } } as unknown as Unit;
  const stance = { kind: ROLE.adverb, unit: { word: word(ab("thomam"), "th") } } as unknown as Unit;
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
        skip: [{ unit: ["adverb", "hook", "linker", "writingSpan", "island", "clauseCoord", "adjectiveCoord"] }],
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
  // `choiceJoinOpens` as R7 restates it: an `e` clause join or `xaen` opening a sentence: a join of series `orExactlyOne`
  // (`e`) with any ending, or `andOr` (`ae`) with `-n`.
  const choiceJoinOpens = {
    ...base,
    id: "choiceJoinOpens",
    shape: "placement",
    rejection: "choiceJoinOpens",
    at: ["sentenceStart"],
    slots: [
      { roles: ["joiner"], set: "parser.JOIN_SERIES", roots: ["orExactlyOne"] },
      { roles: ["joiner"], set: "parser.JOIN_SERIES", roots: ["andOr"], endings: ["named"] },
    ],
  } as unknown as ConstructionRow;

  it("reads the body's linker at sentenceStart, and the clause units after it", () => {
    const alone = (raw: string, later: Unit[]) => raised(() => readPlacedRow(linkerAlone, "sentenceStart", linkerAt(raw, later), tables));
    assert.deepEqual([alone(ab("xezem"), []), alone(ab("xan"), []), alone(ab("xezem"), [np, vp]), alone(ab("xan"), [vp])], ["linkerAlone", "linkerAlone", undefined, undefined]);
    const opens = (raw: string) => raised(() => readPlacedRow(choiceJoinOpens, "sentenceStart", linkerAt(raw, [np, vp]), tables));
    const raws = [ab("xel"), ab("xem"), ab("xer"), ab("xen"), ab("xaen"), ab("xan"), ab("xun"), ab("xon"), ab("xael"), ab("xaem"), ab("xezem"), ab("xrodol")];
    assert.deepEqual(
      raws.map((raw) => [raw, opens(raw)]),
      raws.map((raw, i) => [raw, i < 5 ? "choiceJoinOpens" : undefined]),
    );
  });

  it("does not run a row at a unit position that still names a predicate: its site's code runs it", () => {
    const named = rows.filter((row) => row.predicate && (row.at ?? []).some((p) => UNIT_POSITIONS.includes(p)));
    assert.equal(named.length, 11);
    assert.deepEqual(
      UNIT_POSITIONS.filter((position) => !SITED_POSITIONS.includes(position)),
      [],
    );
    const ran = UNIT_POSITIONS.flatMap((position) =>
      named
        .filter((r) => r.at!.includes(position))
        .flatMap((row) =>
          (row.slots ?? []).flatMap((slot) => {
            const picked = { word: word(ab("zuzon"), memberText("form.roleLetter", slot.roles?.[0] ?? ROLE.subject)), before: word(ab("zual"), "z", "joinMarker"), later: [] };
            const verdict = raised(() => enforceAt(position, picked, tables));
            return verdict === undefined ? [] : [`${row.id} at ${position}: ${verdict}`];
          }),
        ),
    );
    assert.deepEqual(ran, []);
  });
});

describe("enforce-rows: a word rule's roles", () => {
  it("reads the roles the word rule lists, and no other", () => {
    const roles = [ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.joiner, ROLE.act, ROLE.adjective, ROLE.verb, ROLE.adverb, ROLE.nextDescriber, ROLE.stance];
    assert.deepEqual(
      ["nameInstanceSlot", "unpickedHost"].map((id) => roles.filter((pos) => wordRuleAllows(id, pos))),
      [
        [ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.joiner, ROLE.act],
        [ROLE.adjective, ROLE.adverb, ROLE.nextDescriber, ROLE.stance],
      ],
    );
  });
  it("names the rule when no grammar file holds it", () => {
    assert.throws(() => wordRuleAllows("noSuchWordRule", ROLE.subject), /word rule noSuchWordRule/);
  });
});

describe("enforce-rows: the opening of a later clause", () => {
  it("reads sentence.hookUnit.Hook's at and atOnly: a run with no bound, and after a linker or a stand-in no landmark right after", () => {
    assert.deepEqual(openingAt("afterJoin"), { max: undefined, when: undefined });
    for (const position of ["afterLinker", "afterStandIn"] as const)
      assert.deepEqual(openingAt(position), { max: undefined, when: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["extraNoun"], bl: true } } });
  });

  it("gives the discourse job to each hook of a run after a clause join", () => {
    assert.equal(rejectionOf(ab("zazozon vowurol xam al an zalazun vezuvel.")), "discourseHookCall");
  });
});

describe("enforce-rows: the both-sides rows", () => {
  const word = (raw: string, pos: string | undefined) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: "concrete", family: { kind: "content", roots: [raw] } }) as never;
  const oer = { raw: ab("oer"), pos: undefined, ending: "resume", family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("oer")) } } as never;

  // No live row requires a partner on both sides; `hookSameRole`'s is optional.
  const row = {
    id: "sidesTest",
    shape: "partner",
    rejection: "hookSameRole",
    slots: [{ kind: "hook", vowels: ["backFront"], endings: ["resume"] }],
    partner: { side: "both", need: "required", adjacent: true, skip: ["nextDescriber"], agree: "letter", slot: {} },
    status: "open",
    note: "a test row",
    accept: [],
    reject: [],
  } satisfies ConstructionRow as ConstructionRow;

  it("passes over the skipped letters, needs a word on each side, and reads their letters", () => {
    const run = (before: never[], after: never[]) => raised(() => readSidesRow(row, { word: oer }, { before, after }, tables));
    assert.equal(run([word("wa", "w"), word("za", "z")], [word("wa", "w"), word("zo", "z")]), undefined);
    assert.equal(run([word("za", "z")], []), "hookSameRole");
    assert.equal(run([word("za", "z")], [word("ve", "v")]), "hookSameRole");
  });

  it("names the span in its error: the word on each side that is there, around the hook", () => {
    const detail = (sides: { before: never[]; after: never[] }) => {
      let message = "";
      assert.throws(() => readSidesRow(row, { word: oer }, sides, tables), (error) => {
        message = error instanceof ConstructionError ? error.message : `not a ConstructionError: ${String(error)}`;
        return true;
      });
      return message.split(":")[0];
    };
    assert.equal(detail({ before: [word("wa", "w"), word("za", "z")], after: [word("ve", "v")] }), ab("za oer ve", "oer"));
    assert.equal(detail({ before: [word("za", "z")], after: [] }), ab("za oer", "oer"));
    assert.equal(detail({ before: [], after: [word("zo", "z")] }), ab("oer zo", "oer"));
    assert.equal(detail({ before: [], after: [] }), ab("oer"));
    // A word with no letter is there, though it is no partner.
    assert.equal(detail({ before: [word("za", "z")], after: [word(ab("uel"), undefined)] }), ab("za oer uel", "oer uel"));
  });

  it("checks an optional partner only when both sides are there, and runs no row its predicate turns off", () => {
    const al = { raw: ab("al"), pos: undefined, ending: "concrete", family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("al")) } } as never;
    const sides = { before: [word("za", "z")], after: [word("ga", "g")] };
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "clause" }, sides, tables)), "hookSameRole");
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "clause" }, { ...sides, afterClauseJoin: true }, tables)), undefined);
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "clause" }, { ...sides, before: [] }, tables)), undefined);
    assert.equal(raised(() => enforceSidesRow("hookSameRole", { word: al, job: "discourse" }, sides, tables)), undefined);
  });
});

describe("enforce-rows: the unit-list hook rows", () => {
  const hook = (form: string) => ({ raw: form, pos: undefined, ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", form.at(-1)!), family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, form) } }) as never;

  it("rejects a clause-job ae hook, and a resume hook with a noun phrase right after it", () => {
    assert.equal(raised(() => enforceUnitListHook({ word: hook(ab("ael")), job: "clause" })), "hookSameRoleStack");
    assert.equal(raised(() => enforceUnitListHook({ word: hook(ab("ael")), job: "discourse" })), undefined);
    assert.equal(raised(() => enforceUnitListHook({ word: hook(ab("ur")), job: "resume", next: { role: "extraNoun" } })), "hookResumeNoun");
    assert.equal(raised(() => enforceUnitListHook({ word: hook(ab("ur")), job: "resume", next: {} })), undefined);
    assert.equal(raised(() => enforceUnitListHook({ word: hook(ab("ur")), job: "resume" })), undefined);
  });

  it("runs on a hook + landmark riding on a list item's noun: a resume hook there is rejected, a plain one parses", () => {
    assert.equal(rejectionOf(ab("zazozon zodozel aer blohahal zal vowurol.")), "hookResumeNoun");
    assert.equal(rejectionOf(ab("zanal aer bluwen thagom zol garolem.")), "hookResumeNoun");
    assert.equal(rejectionOf(ab("zazozon zodozel om blazozor zal vowurol.")), undefined);
  });
});

describe("enforce-rows: the rows on the word after", () => {
  const overlay = (raw: string, pos: string, senseForm: string) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", senseForm.at(-1)!), family: { kind: "content", roots: [] }, overlay: overlayOf(senseForm) }) as never;
  const word = (raw: string, pos: string, ending: string) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", ending), family: { kind: "content", roots: [raw] } }) as never;

  it("rejects a forbidden partner right after the word its slots pick out, and reads no other word", () => {
    const wohevem = overlay(ab("wohevem"), "w", ab("ohevem"));
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: wohevem, after: word(ab("thomal"), "th", ab("l")) }, tables)), "unpickedEnding");
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: wohevem, after: word(ab("thomam"), "th", ab("m")) }, tables)), undefined);
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: wohevem }, tables)), undefined);
    assert.equal(raised(() => enforceAfterRow("unpickedEnding", { word: word(ab("welazem"), "w", ab("m")), after: word(ab("thomal"), "th", ab("l")) }, tables)), undefined);
  });

  it("holds no rule for a host and partner pair its except names", () => {
    const hook = (form: string) => ({ raw: form, pos: undefined, ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", form.at(-1)!), family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, form) } }) as never;
    const standIn = (raw: string, series: string) => ({ raw, pos: ROLE.extraNoun, ending: "standInLocked", bl: true, family: { kind: "joinMarker", series } }) as never;
    const row = {
      id: "hookStandIn",
      shape: "partner",
      rejection: "hookStandIn",
      slots: [{ kind: "hook" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { kind: "standIn" }, except: [{ host: { kind: "hook", vowels: ["close"], endings: ["concrete"] }, partner: { kind: "standIn", root: "and" } }] },
      status: "open",
      note: "a test row",
      accept: [],
      reject: [],
    } satisfies ConstructionRow as ConstructionRow;
    assert.equal(raised(() => readAfterRow(row, { word: hook(ab("ul")), after: standIn(ab("blarl"), "and") }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(row, { word: hook(ab("al")), after: standIn(ab("blarl"), "and") }, tables)), "hookStandIn");
    assert.equal(raised(() => readAfterRow(row, { word: hook(ab("ul")), after: standIn(ab("blerl"), "orExactlyOne") }, tables)), "hookStandIn");
    const { except: _except, ...noExcept } = row.partner!;
    assert.equal(raised(() => readAfterRow({ ...row, partner: noExcept },{ word: hook(ab("ul")), after: standIn(ab("blarl"), "and") }, tables)), "hookStandIn");
    assert.throws(() => readAfterRow({ ...row, partner: { ...row.partner!, skip: ["nextDescriber"] } }, { word: hook(ab("ul")) }, tables), /grammar row hookStandIn: /);
  });

  it("reads a partner slot that names a bl- word", () => {
    const noun = (raw: string, pos: string, bl: boolean) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: "named", bl, family: { kind: "content", roots: [raw.slice(bl ? 2 : 1, -1)] } }) as never;
    const row = {
      id: "blAfterTest",
      shape: "partner",
      rejection: "blNoHost",
      slots: [{ roles: ["subject"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["extraNoun"], bl: true } },
      status: "open",
      note: "a test row",
      accept: [],
      reject: [],
    } satisfies ConstructionRow as ConstructionRow;
    assert.equal(raised(() => readAfterRow(row, { word: noun(ab("zazozon"), "z", false), after: noun(ab("blalazun"), "b", true) }, tables)), "blNoHost");
    assert.equal(raised(() => readAfterRow(row, { word: noun(ab("zazozon"), "z", false), after: noun(ab("balazun"), "b", false) }, tables)), undefined);
  });

  it("refuses a row whose partner is not the adjacent word after it", () => {
    assert.throws(() => enforceAfterRow("hookSameRole", { word: overlay(ab("thevum"), "th", ab("evum")) }, tables), /grammar row hookSameRole: /);
  });

  /** A partner row on one slot, whose required partner after it is absent: it raises exactly when the slot picks the word. */
  const slotRow = (slot: Slot, partner: Partial<Partner> = {}): ConstructionRow =>
    ({ id: "test.slot", shape: "partner", rejection: "asOfIntroduceBound", slots: [slot], partner: { side: "after", need: "required", adjacent: true, slot: {}, ...partner }, status: "open", note: "a test row", accept: [], reject: [] }) satisfies ConstructionRow;
  const picks = (slot: Slot, picked: unknown): boolean => raised(() => readAfterRow(slotRow(slot), { word: picked as never }, tables)) === "asOfIntroduceBound";
  const hinge = (raw: string, pos: string, root: string, senseForm: string) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", senseForm.at(-1)!), family: { kind: "content", roots: [root] }, overlay: overlayOf(senseForm) }) as never;

  it("reads the as-of hinges and the likeness overlays by their sets (overlay.clauseHinge, overlay.likeness)", () => {
    const asOf = { roles: ["adverb", "adjective", "nextDescriber", "stance"], set: "overlay.clauseHinge", root: "asOfLedger" } satisfies Slot as Slot;
    assert.equal(picks(asOf, hinge(ab("henam"), "h", "ena", ab("enam"))), true);
    assert.equal(picks(asOf, hinge(ab("henar"), "h", "ena", ab("enar"))), false);
    assert.equal(picks(asOf, hinge(ab("hohem"), "h", "ohe", ab("ohem"))), false);
    const likeness = { roles: ["nextDescriber"], set: "overlay.likeness" } satisfies Slot as Slot;
    assert.equal(picks(likeness, hinge(ab("wewem"), "w", "ewe", ab("ewem"))), true);
    assert.equal(picks(likeness, hinge(ab("wenam"), "w", "ena", ab("enam"))), false);
  });

  it("reads a lateral with a landmark (Slot.landmark)", () => {
    const lateral = (raw: string, landmark?: true) => ({ raw, pos: raw[0], ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", raw.at(-1)!), family: { kind: "x", xFamily: "lateral", ...(landmark ? { landmark } : {}) } }) as never;
    assert.equal(picks({ landmark: true }, lateral(ab("gewuhothel"), true)), true);
    assert.equal(picks({ landmark: true }, lateral(ab("hewezathuzozer"))), false);
    assert.equal(picks({ landmark: true }, hinge(ab("henam"), "h", "ena", ab("enam"))), false);
  });

  it("raises an as-of row as restated on the host's ending, and still refuses an ending condition on the partner", () => {
    const slots = (endings: Ending[]) => [{ roles: ["adverb", "adjective", "nextDescriber", "stance"], set: "overlay.clauseHinge", roots: ["asOfLedger", "asOfLedgerResume"], endings }] satisfies Slot[] as Slot[];
    const resume = { ...slotRow({}, { need: "forbidden" }), id: "asOfResumeBound", rejection: "asOfResumeBound", slots: slots(["resume"]) } satisfies ConstructionRow as ConstructionRow;
    const bound = { raw: ab("blohel"), pos: ROLE.extraNoun, ending: "concrete", family: { kind: "content", roots: ["ohe"] } } as never;
    assert.equal(raised(() => readAfterRow(resume, { word: hinge(ab("henar"), "h", "ena", ab("enar")), after: bound }, tables)), "asOfResumeBound");
    assert.equal(raised(() => readAfterRow(resume, { word: hinge(ab("henar"), "h", "ena", ab("enar")) }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(resume, { word: hinge(ab("henam"), "h", "ena", ab("enam")), after: bound }, tables)), undefined);
    assert.throws(() => readAfterRow(slotRow({}, { whenEnding: ["abstract"] }), { word: hinge(ab("henam"), "h", "ena", ab("enam")) }, tables), /grammar row test.slot: /);
    assert.throws(() => readAfterRow(slotRow({}, { unlessEnding: ["resume"] }), { word: hinge(ab("henam"), "h", "ena", ab("enam")) }, tables), /grammar row test.slot: /);
  });

  it("reads each number body field, and a body only on a number", () => {
    const cases: [NumberBody, string, string][] = [
      // [body, a word it picks, one it does not]
      [{}, ab("throdol"), ab("thomal")],
      [{ markers: ["ro"] }, ab("throdol"), ab("thradol")],
      [{ markers: ["rua", "rue"] }, ab("wruawal"), ab("wrawal")],
      [{ markers: ["rue"] }, ab("wruel"), ab("wruol")],
      [{ digits: { min: 1 } }, "th#3e", ab("throl")],
      [{ digits: { min: 0, max: 0 } }, "th-1e", "th#3e"],
      [{ digits: { min: 2 } }, "g+1.1e", "th-3e"],
      [{ tails: ["wu"] }, ab("thrugewul"), "th#3e"],
      [{ tails: [] }, ab("throdol"), ab("wruwul")],
      [{ notTails: ["wu"] }, ab("wruawal"), ab("wruwul")],
      [{ groups: true }, "g+1,500", "g+1500"],
      [{ decimal: true }, "th#2.5", "th#25"],
      [{ percent: true }, "th#50%", "g+2%*"],
      [{ percentPoints: true }, "g+2%*", "th#50%"],
      [{ percentGroups: { min: 2 } }, "g+2%,300%", "g+2,300%"],
      [{ percentNotLast: true }, "g+2%,300", "g+2,300%"],
      [{ value: { max: 1 } }, "th#1", "th#2"],
      [{ value: { min: 2 } }, "th#2", "th#2,3"],
      [{ plain: true }, "th#25", "th#2e3"],
      [{ plain: false }, "w#2,3", "w#2"],
      [{ special: true }, ab("wruwul"), ab("gruol")],
      [{ special: false }, ab("gruor"), ab("wruwul")],
    ];
    assert.deepEqual(
      cases.map(([body, yes, no]) => [body, picks({ body }, parseWord(yes)), picks({ body }, parseWord(no))]),
      cases.map(([body]) => [body, true, false]),
    );
  });

  it("reads the rank and degree slots the rows restate", () => {
    const depth = { roles: ["stance"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } } satisfies Slot as Slot;
    const blank = { roles: ["nextDescriber"], endings: ["resume"], body: { digits: { min: 0, max: 0 }, special: false } } satisfies Slot as Slot;
    const cases: [Slot, string, boolean][] = [
      ...["th#2,3", "th#2.5", "th#2e3", "th#50%", "th#3e"].map((raw): [Slot, string, boolean] => [depth, raw, true]),
      ...["th#2", ab("throl"), "w#2,3"].map((raw): [Slot, string, boolean] => [depth, raw, false]),
      [blank, ab("wruer"), true],
      [blank, ab("wruwur"), false],
    ];
    assert.deepEqual(
      cases.map(([slot, raw]) => [raw, picks(slot, parseWord(raw))]),
      cases.map(([, raw, expected]) => [raw, expected]),
    );
  });

  it("refuses a body field the parser cannot read", () => {
    assert.throws(() => readAfterRow(slotRow({ body: { mantissa: 2 } as never }), { word: parseWord(ab("throl")) as never }, tables), /cannot read number body field mantissa/);
  });

  it("reads the plural -x (Slot.plural), each way", () => {
    // The ending stays the ending: `-lx` is ending `l`, plural.
    const cases: [Slot, string, boolean][] = [
      [{ plural: true }, ab("zwalx"), true],
      [{ plural: true }, ab("zwal"), false],
      [{ plural: false }, ab("zwal"), true],
      [{ plural: false }, ab("zwalx"), false],
      [{ endings: ["concrete"], plural: true }, ab("zwalx"), true],
    ];
    assert.deepEqual(
      cases.map(([slot, raw]) => picks(slot, parseWord(raw))),
      cases.map(([, , expected]) => expected),
    );
  });

  it("reads the overlay sets of the bar, the zone and the first-hand channels by their sense forms", () => {
    const sets = ["overlay.notional", "overlay.want", "overlay.formerClimate", "overlay.ability", "overlay.decision", "parser.MEMORY_CHANNELS", "parser.LIVE_CHANNELS"] as const;
    const membersOf = (set: string) => (GRAMMAR_SETS as Record<string, { members: readonly string[] }>)[set]!.members;
    const misread = sets.flatMap((set) => {
      const members = membersOf(set);
      const outside = sets.flatMap(membersOf).find((form) => !members.includes(form))!;
      const own = [set.startsWith("overlay.") ? set : "overlay.evidential"];
      const picksForm = (form: string) => picks({ set }, { ...(hinge(`th${form}`, "th", form.slice(0, -1), form) as LexWord), overlay: overlayOf(form, own) } as unknown as LexWord);
      return [
        ...members.filter((form) => !picksForm(form)).map((form) => `${set} does not pick ${form}`),
        ...(picksForm(outside) ? [`${set} picks ${outside}`] : []),
        ...(picks({ set }, parseWord(ab("thomal"))) ? [`${set} reads a word with no overlay`] : []),
      ];
    });
    assert.deepEqual(misread, []);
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

  it("tagPlural, reserved.pointerSharePlural and pluralInterjection: the plural -x on the endings each row names raises", () => {
    const tagPlural = wordRow("tagPlural", "tagPlural", [{ endings: ["abstract"], plural: true }]);
    const pointerPlural = wordRow("reserved.pointerSharePlural", "pointerSharePlural", [{ endings: ["abstract"], plural: true }]);
    const interjection = wordRow("pluralInterjection", "pluralInterjection", [{ roles: ["act"], endings: ["concrete", "abstract"], plural: true }]);
    const cases: [ConstructionRow, string, string | undefined][] = [
      // -mx on a tag raises, -lx, -rx, -nx and no -x do not.
      [tagPlural, ab("dwamx"), "tagPlural"],
      ...[ab("zwalx"), ab("zwarx"), ab("zwanx"), ab("zwal"), ab("zwam")].map((raw): [ConstructionRow, string, undefined] => [tagPlural, raw, undefined]),
      // -mx on a pointer raises, -rx and -m do not.
      [pointerPlural, ab("dwuzemx"), "pointerSharePlural"],
      [pointerPlural, ab("zwuzerx"), undefined],
      [pointerPlural, ab("dwuzem"), undefined],
      // -lx and -mx on a /y/ interjection raise, -nx does not.
      [interjection, ab("yogozelx"), "pluralInterjection"],
      [interjection, ab("yogozemx"), "pluralInterjection"],
      [interjection, ab("yogozenx"), undefined],
      [interjection, ab("yogozel"), undefined],
    ];
    assert.deepEqual(
      cases.map(([row, raw]) => [raw, raised(() => readWordRow(row, word(raw), tables))]),
      cases.map(([, raw, expected]) => [raw, expected]),
    );
  });

  describe("joinPlural", () => {
    const VOWELS = ["a", "e", "i", "o", "u"];
    const parts = [...VOWELS, ...VOWELS.flatMap((a) => VOWELS.map((b) => a + b))];
    const LETTERS = ["z", "d", "b", "v", "g", "h", "w", "th", "x", "y"];
    /** Every plural join marker a letter, a vowel part and an ending spell (a stand-in's `-rl` too). */
    const joins = LETTERS.flatMap((letter) =>
      parts.flatMap((part) =>
        [ab("l"), ab("m"), ab("n"), ab("r"), ab("rl")].flatMap((ending) => {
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
      { roles: ["subject", "object", "extraNoun"], notEndings: ["resume"], set: "parser.JOIN_SERIES", plural: true },
      { roles: ["adjective", "adverb", "nextDescriber", "stance", "joiner", "act"], set: "parser.JOIN_SERIES", plural: true },
    ]);

    it("premise: every joinMarker series is a member of parser.JOIN_SERIES, and a z d b joinMarker with ending r always reads join", () => {
      assert.deepEqual(
        joins.filter((join) => !(join.family.kind === "joinMarker" && isMemberJob("parser.JOIN_SERIES", join.family.series) && series.includes(memberText("parser.JOIN_SERIES", join.family.series)))).map((join) => join.raw),
        [],
      );
      assert.deepEqual(
        joins.filter((j) => ["z", "d", "b"].includes(j.pos ?? "") && j.ending === "resume" && j.reading !== "join").map((join) => join.raw),
        [],
      );
    });

    it("the restated row raises exactly where the parser's joinPlural row does, over the plural join markers it reads", () => {
      assert.ok(joins.length > 50, `${joins.length}`);
      assert.deepEqual(
        joins.filter((join) => raised(() => readWordRow(row, join, tables)) !== raised(() => enforceWordRow("joinPlural", join, tables))).map((join) => join.raw),
        [],
      );
    });
  });

  describe("handDepthChannel, over the clause", () => {
    const partnerRow = (id: string, set: "parser.MEMORY_CHANNELS" | "parser.LIVE_CHANNELS"): ConstructionRow =>
      ({
        id,
        shape: "partner",
        rejection: "handDepthChannel",
        slots: [{ roles: ["stance"], set }],
        partner: { side: "both", need: "forbidden", adjacent: false, scope: "clause", slot: { roles: ["stance"], body: { markers: ["ro"] } } },
        status: "closed",
        note: "a test row",
        accept: [],
        reject: [],
      }) as ConstructionRow;
    const memory = partnerRow("handDepthChannel", "parser.MEMORY_CHANNELS");
    const live = partnerRow("handDepthChannel.live", "parser.LIVE_CHANNELS");
    const byRows = (raws: string[]) => {
      const words = raws.map((raw) => word(raw));
      return detail(() => {
        readScopeRow(memory, "clause", words, tables);
        readScopeRow(live, "clause", words, tables);
      });
    };
    /** Each case with the rejection and detail the hand-written check gave (channel first, then the hand count), before the rows replaced it. */
    const cases: [string[], string | undefined][] = [
      [[ab("thevum"), ab("throdol")], ab("handDepthChannel: thevum throdol", "thevum throdol")],
      [[ab("thevur"), ab("throgel")], ab("handDepthChannel: thevur throgel", "thevur throgel")],
      [[ab("thugem"), ab("throdol")], ab("handDepthChannel: thugem throdol", "thugem throdol")],
      [[ab("thugel"), ab("throdol")], ab("handDepthChannel: thugel throdol", "thugel throdol")],
      [[ab("throdol"), ab("thugem")], ab("handDepthChannel: thugem throdol", "thugem throdol")],
      [[ab("thevum")], undefined],
      [[ab("thugem")], undefined],
      [[ab("thebam"), ab("throdol")], undefined],
      [[ab("throdol")], undefined],
      [[ab("thevum"), ab("thradol")], undefined],
    ];

    it("raises as the hand-written check did, with its detail, by the rows and over the clause", () => {
      assert.deepEqual(
        cases.map(([raws]) => [raws, byRows(raws), detail(() => enforceScope("clause", raws.map((raw) => word(raw)), tables))]),
        cases.map(([raws, expected]) => [raws, expected, expected]),
      );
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
  const content = (raw: string, root: string) => ({ raw, pos: ROLE.subject, ending: "named", family: { kind: "content", roots: [root] } });
  const span = (raw: string, bracket: string) => ({ raw, pos: ROLE.object, family: { kind: "writingSpan", bracket, payload: raw.slice(2), marks: [] } });

  it("roots: the word's root is one of the closed roots the slot lists; bracket: the word is a writing span opened by one of the brackets the slot lists", () => {
    const cases: [Slot, unknown, boolean][] = [
      [{ roles: ["subject"], roots: ["azo", "ulo"] }, content(ab("zazon"), "azo"), true],
      [{ roles: ["subject"], roots: ["azo", "ulo"] }, content(ab("zabon"), "abo"), false],
      [{ bracket: ["["] }, span(ab("d[azozon"), "["), true],
      [{ bracket: ["["] }, span(ab("d(azozon"), "("), false],
      [{ bracket: ["["] }, content(ab("zazon"), "azo"), false],
    ];
    assert.deepEqual(
      cases.map(([slot, word]) => raisedBy(slot, word)),
      cases.map(([, , expected]) => expected),
    );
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
    return find(parse(text, tables))!.units;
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

  it("passes an island whose binder is an /h/ word or a join, and raises the row's rejection when the predicate does not hold", () => {
    const binder = islandUnits(ab("zazozon { hogugem dodozel gerulol } vayebel."));
    assert.deepEqual(
      [binder, islandUnits(ab("zazozon { zalazun zal } zam vowurol.")), binder.filter((unit) => unit.kind !== ROLE.adverb)].map(raisedBy),
      [undefined, undefined, "islandBinder"],
    );
  });

  it("islandClauseWhole: a clause with more beside its island of clauses names the island's { … }", () => {
    const text = ab("zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.");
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
    const whole = find(parse(text, tables))!;
    const group = whole.coord.links.at(-1)!.clause!.units;
    const extra = whole.coord.first!.units[0]!;
    assert.throws(
      () => enforceUnitsRow("islandClauseWhole", "clause", [group[0]!, extra]),
      (error: unknown) => error instanceof ConstructionError && error.rejection === "islandClauseWhole" && error.message.split(": ")[0] === "{ … }",
    );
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
    const row = rejected("reserved.pointerShareSelf", "pointerShareSelf", [{ endings: ["abstract"], pointerVowel: ["back"] }]);
    const dwuzom = word(ab("dwuzom"));
    assert.equal(raised(() => readWordRow(row, dwuzom, tables, { pronoun: dwuzom, kind: "pointer", part: ROLE.subject, pointerVowel: "back" })), "pointerShareSelf");
    const dwuzem = word(ab("dwuzem"));
    assert.equal(raised(() => readWordRow(row, dwuzem, tables, { pronoun: dwuzem, kind: "pointer", part: ROLE.subject, pointerVowel: "front" })), undefined);
  });

  it(ab("tagPairAssign and reserved.tagPairPlural as their rows would state them: a pair's -l, and a pair's -mx, raise", "-l", "-mx"), () => {
    const assign = rejected("tagPairAssign", "tagPairAssign", [{ endings: ["concrete"], tagVowels: 2 }]);
    assert.equal(raised(() => readWordRow(assign, word(ab("zwael")), tables)), "tagPairAssign");
    assert.equal(raised(() => readWordRow(assign, word(ab("zwal")), tables)), undefined);
    const plural = rejected("reserved.tagPairPlural", "tagPlural", [{ endings: ["abstract"], tagVowels: 2, plural: true }]);
    assert.equal(raised(() => readWordRow(plural, word(ab("zwaemx")), tables)), "tagPlural");
    assert.equal(raised(() => readWordRow(plural, word(ab("zwamx")), tables)), undefined);
  });
});

describe("enforce-rows: a hosted partner's amount (Partner.amount)", () => {
  const word = (raw: string) => classify(parseWord(raw), tables);
  const after = (id: string, rejection: string, slots: Slot[], partner: Partner): ConstructionRow =>
    ({ id, shape: "partner", rejection, slots, partner, status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;
  const forbidden = { side: "after", need: "forbidden", adjacent: true } as const;

  it("channelOffsetSign as its row would state it: the offset is the /b/ when it is a number, else the amount after it", () => {
    const signed = { family: ["number" as const], body: { sign: ["+" as const] } };
    const row = after("channelOffsetSign", "channelOffsetSign", [{ roles: ["stance"], set: "parser.MEMORY_CHANNELS" }], { ...forbidden, slot: signed, amount: signed });
    const thevum = word(ab("thevum"));
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word(ab("blugorum")), amount: word(ab("gragel")) }, tables)), "channelOffsetSign");
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word(ab("blugorum")), amount: word(ab("grugel")) }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word(ab("brul")), amount: word(ab("gragel")) }, tables)), undefined);
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word(ab("blugorum")) }, tables)), undefined);
    // A noun with a signed numeric prefix is a noun, and no offset: the slot's `family` names the number word.
    assert.equal(raised(() => readAfterRow(row, { word: thevum, after: word(ab("blrabaxezuyol")) }, tables)), undefined);
    const { amount: _amount, ...noAmount } = row.partner!;
    assert.equal(raised(() => readAfterRow({ ...row, partner: noAmount },{ word: thevum, after: word(ab("blugorum")), amount: word(ab("gragel")) }, tables)), undefined);
  });
});

describe("enforce-rows: the jobs of a word's /b/ (hosted)", () => {
  const word = (raw: string) => classify(parseWord(raw), tables);
  const run = (host: string, bound: string, amount?: string) => raised(() => enforceHosted({ word: word(host), after: word(bound), amount: amount === undefined ? undefined : word(amount) }, tables));

  it("reads each word's jobs off its own row, then its family's", () => {
    const jobs: Record<string, string[]> = {
      [ab("thebam")]: ["source", "offset", "date"], [ab("thebamazozon")]: ["source", "offset", "date"], [ab("thomamazozon")]: [], [ab("thomam")]: ["anyDate"], [ab("thagom")]: ["laterOffset", "date"],
      [ab("thogem")]: [], [ab("hwuvam")]: ["sayer"], [ab("thudathum")]: ["stake"], [ab("heham")]: ["price"], [ab("thenam")]: ["snapshot", "offset", "date"], [ab("henam")]: ["snapshot", "date"],
      [ab("theguyom")]: [], "th+70": [], [ab("hahelam")]: ["landmark"],
      [ab("gewuhothel")]: ["landmark"], [ab("hewuhothel")]: ["landmark"],
    };
    for (const [raw, want] of Object.entries(jobs)) assert.deepEqual(hostedJobsOf(word(raw), tables), want, raw);
  });

  it("a counted unit after a restrictor is refused with the divider in its place", () => {
    for (const [text, instead] of [[ab("zazozon vowurol hual blazurom gradol."), ab("hrudol blazurom")], [ab("zazozon vowurol hual blazurom g+20."), ab("h-20 blazurom")]] as const) {
      assert.throws(() => parse(text, tables), (error: Error) => error.message.includes(`how often is a divider before the unit: ${instead}`), text);
    }
  });

  it("refuses a kind no job of the word takes, and names the kind and the jobs", () => {
    assert.equal(run(ab("thomam"), ab("blugorum"), ab("grugel")), "hostedJob");
    assert.equal(run(ab("thudathum"), ab("blodozel"), ab("grazal")), undefined);
    assert.equal(run(ab("heham"), ab("blugorum"), ab("gradol")), undefined);
    assert.equal(run(ab("haram"), "bl_#22,7"), "hostedJob");
    // Every kind of thing: a name, a noun, a counted noun, a label, a rank, a pronoun.
    for (const [host, ...bound] of [[ab("thalom"), ab("blalazun")], [ab("helam"), ab("blodozel")], [ab("theguyom"), ab("blodozel"), ab("grazal")], [ab("thagom"), "bl_5"], [ab("thalom"), "bl#3"], [ab("thomamazozon"), ab("bluwen")]] as const) {
      assert.equal(run(host, ...(bound as [string, string?])), "hostedJob", `${host} ${bound.join(" ")}`);
    }
    // A forward stand-in is `standInHost`'s to rule.
    assert.equal(run(ab("thomam"), ab("blarl")), undefined);
    assert.throws(() => enforceHosted({ word: word(ab("thomam")), after: word(ab("blral")) }, tables), ab(/an offset from now in \/b\/; thomam takes a date, and nothing else/, "thomam"));
    assert.throws(() => enforceHosted({ word: word(ab("thomam")), after: word(ab("blalazun")) }, tables), ab(/a name in \/b\/; thomam takes a date, and nothing else/, "thomam"));
    assert.throws(() => enforceHosted({ word: word(ab("thalom")), after: word("bl_5") }, tables), ab(/a number label in \/b\/; thalom takes an offset from now or a date, and nothing else/, "thalom"));
    assert.throws(() => enforceHosted({ word: word(ab("helam")), after: word("bl_#22,7") }, tables), ab(/a date in \/b\/; helam takes nothing there/, "helam"));
  });

  it("refuses a time after a landmark lateral, on /ɡ/ as on /h/, and takes every landmark", () => {
    const hosts = [(bound: string) => `${ab("zodozel gewuhothel")} ${bound}.`, (bound: string) => `${ab("glewuhothel")} ${bound} ${ab("zodozel vehohel")}.`, (bound: string) => `${ab("zodozel vehohel hewuhothel")} ${bound}.`];
    for (const host of hosts) {
      for (const time of [ab("blral"), ab("blrul"), ab("blugorum grugel"), ab("blazurom gramol"), "bl_#22,7"]) assert.equal(rejectionOf(host(time)), "hostedJob", host(time));
      for (const landmark of [ab("blohahal"), ab("blalazun"), ab("bluwen"), "bl_5", ab("blugorum grogel"), ab("blodozel grazal")]) assert.equal(rejectionOf(host(landmark)), undefined, host(landmark));
    }
    assert.throws(() => parse(ab("zodozel gewuhothel blral."), tables), ab(/gewuhothel blral \(an offset from now in \/b\/; gewuhothel takes a landmark, and nothing else\)/, "gewuhothel blral", "gewuhothel"));
    assert.throws(() => parse(`${ab("zodozel gewuhothel")} bl_#22,7.`, tables), ab(/\(a date in \/b\/; gewuhothel takes a landmark, and nothing else\)/, "gewuhothel"));
  });

  it("leaves the other /ɡ/ words' /b/ alone", () => {
    for (const host of [ab("zodozel gegalom"), ab("zodozel gedam"), ab("zodozel gewuhothazozon"), ab("zodozel gewuhol")]) {
      for (const time of [ab("blral"), ab("blugorum grugel"), "bl_#22,7"]) assert.equal(rejectionOf(`${host} ${time}.`), undefined, `${host} ${time}`);
    }
  });

  it("links the section that says what the word's own /b/ holds", () => {
    const anchorOf = (text: string): string | undefined => {
      try {
        parse(text);
      } catch (error) {
        if (error instanceof ConstructionError && error.message.endsWith(` — ${error.anchor}`)) return error.anchor;
        throw error;
      }
      return undefined;
    };
    const links = {
      [ab("zazozon danal helam blazozon veham.")]: "residue-and-former.md#former-climate",
      // Its row sits at #residue, and the page rules its /b/ with FORMER's.
      [ab("zazozon haram blazozon vowurol.")]: "residue-and-former.md#former-climate",
      [ab("zazozon thomam blral vowurol.")]: "knowing.md#may",
      [ab("zazozon hwuvam blral vowurol.")]: "permission-consent.md#permission",
      // No section of its page is cited for the /b/, so the link is where the word is taught.
      [ab("zazozon thagom blazozon vowurol.")]: "intention.md#plan",
      [ab("zodozel gewuhothel blral.")]: "viewpoint.md#landmark-facing",
      [ab("zodozel vehohel hewuhothel blral.")]: "viewpoint.md#landmark-facing",
    };
    for (const [text, anchor] of Object.entries(links)) assert.equal(anchorOf(text), anchor, text);
  });
});

describe("enforce-rows: an ending letter the word has no reading for", () => {
  it("names in the error the words to write in its place, those its own rows accept", () => {
    const named = (text: string): string | undefined => {
      try {
        parse(text, tables);
      } catch (error) {
        if (!(error instanceof ConstructionError)) throw error;
        return /^(.*?\)): /.exec(error.message)?.[1];
      }
      return undefined;
    };
    const rank = onEnding("g@#2e-1", ENDING.concrete);
    const cases = {
      [ab("zodozern vowurol.")]: ab("zodozern (write zodozen or zodozer)", "zodozern", "zodozen", "zodozer"),
      [ab("zodozernx vowurol.")]: ab("zodozernx (write zodozenx or zodozerx)", "zodozernx", "zodozenx", "zodozerx"),
      [ab("zazozon thomarl vowurol.")]: ab("thomarl (write thomar or thomal)", "thomarl", "thomar", "thomal"),
      [ab("zazozon thagorm vowurol.")]: ab("thagorm (write thagor or thagom)", "thagorm", "thagor", "thagom"),
      // A holder is a compound to the word grammar, which reads its pin as one.
      [ab("zalazun theyomazozorl vudurul.")]: ab("theyomazozorl (write theyomazozor or theyomazozol)", "theyomazozorl", "theyomazozor", "theyomazozol"),
      [ab(`zodozel ${rank}.`)]: `${rank} (write g@#2e-1)`,
      [ab("zodozel g~ragel.")]: ab("g~ragel (write gragem)", "g~ragel", "gragem"),
      [ab("zazozon vowurol. xahom zalazun vezuvel. xahorx zahelan vehohel.")]: ab("xahorx (write xahor)", "xahorx", "xahor"),
      // A code's letters after a mark are its own, and a compound or a content word takes a pin.
      [ab("z@_nl vowurol.", "vowurol")]: undefined,
      [ab("zodozerl vayebel.")]: undefined,
      [ab("zanaxalazurl vowurol.")]: undefined,
    };
    for (const [text, words] of Object.entries(cases)) assert.equal(named(text), words, text);
  });
});
