/** Sentence-parser rules for a clause's unit chain and its variants, hook chains, islands and citations. */

import { Citation, IslandClose, IslandOpen } from "../tokens.js";
import {
  LIST_ENDS,
  type ChainState,
  type ListEnd,
  type ParserRule,
  type UnitEnd,
} from "../sentence-shapes.js";
import type { NpLevel } from "../types.js";
import { ROLE } from "../../grammar/jobs.generated.js";
import type { GrammarParser } from "../sentence-grammar.js";
import { npSet } from "./np-rules.js";
import { npPackageBody } from "./package-rules.js";

/**
 * Defines the unit rules on the sentence parser: the clause's unit chain and its variants, hook chains, islands and
 * citations. Called once from the parser's constructor.
 */
export function defineUnitRules(p: GrammarParser): void {
  /**
   * A clause's units, as a chain: each unit rule holds one unit and the rest of the clause (labeled `unit`), read by
   * {@link chainUnits}. The rule for what may follow depends on the unit before (clause.md, joins.md):
   * - Two noun phrases of one slot, or two verb phrases, never stand side by side; more than one goes in a join.
   *   A forward stand-in ends its phrase, so the next sentence may open with a noun of that slot.
   * - A joined `/ɡ/` or `/h/` list takes every adjective or adverb right before its join, so no list follows
   *   another `/ɡ/` or `/h/` unit. Unjoined adjectives and adverbs are separate units.
   * - A plain adjective describes the word before it (clause.md#adjectives-ɡ). So after a unit that ends **open**
   *   (a noun and its adjectives, a list's join, a hosted `/b/` that adjectives describe), no unit starts with a plain
   *   adjective: that adjective would describe the unit. Only a `/ɡ/` list that opens with its join word, or a
   *   respectively list, follows there (`*Open` rules).
   * - After a list whose join shares an adjective (`*Shared` rules), a respectively `/ɡ/` list does not follow: its
   *   adjectives start right at the join, so the first one is not shared (list-structure.md#respectively).
   */
  p.unit = unitChainRule(p, "unit", "start", "closed");

  /** The first clause item after a cross-period join: a unit chain that does not open with a hook. */
  p.unitAfterCross = unitChainRule(p, "unitAfterCross", "start", "closed", "none");

  /** The first unit of a body that may not open with a plain hook (see {@link sentence}), or a plain adjective either. */
  p.unitNoGlue = unitChainRule(p, "unitNoGlue", "start", "closed", "hosting");

  p.unitAfterTurn = unitChainRule(p, "unitAfterTurn", "start", "open", "hosting");

  p.unitOpen = unitChainRule(p, "unitOpen", "start", "open");

  p.unitAfterZ = unitChainRule(p, "unitAfterZ", ROLE.subject, "closed");

  p.unitAfterZOpen = unitChainRule(p, "unitAfterZOpen", ROLE.subject, "open");

  p.unitAfterZShared = unitChainRule(p, "unitAfterZShared", ROLE.subject, "shared");

  p.unitAfterZBare = unitChainRule(p, "unitAfterZBare", ROLE.subject, "bare");

  p.unitAfterD = unitChainRule(p, "unitAfterD", ROLE.object, "closed");

  p.unitAfterDOpen = unitChainRule(p, "unitAfterDOpen", ROLE.object, "open");

  p.unitAfterDShared = unitChainRule(p, "unitAfterDShared", ROLE.object, "shared");

  p.unitAfterDBare = unitChainRule(p, "unitAfterDBare", ROLE.object, "bare");

  p.unitAfterB = unitChainRule(p, "unitAfterB", ROLE.extraNoun, "closed");

  p.unitAfterBOpen = unitChainRule(p, "unitAfterBOpen", ROLE.extraNoun, "open");

  p.unitAfterBShared = unitChainRule(p, "unitAfterBShared", ROLE.extraNoun, "shared");

  p.unitAfterBBare = unitChainRule(p, "unitAfterBBare", ROLE.extraNoun, "bare");

  p.unitAfterZFree = unitChainRule(p, "unitAfterZFree", "subjectFree", "closed");

  p.unitAfterZFreeOpen = unitChainRule(p, "unitAfterZFreeOpen", "subjectFree", "open");

  p.unitAfterZFreeShared = unitChainRule(p, "unitAfterZFreeShared", "subjectFree", "shared");

  p.unitAfterZFreeBare = unitChainRule(p, "unitAfterZFreeBare", "subjectFree", "bare");

  p.unitAfterDFree = unitChainRule(p, "unitAfterDFree", "objectFree", "closed");

  p.unitAfterDFreeOpen = unitChainRule(p, "unitAfterDFreeOpen", "objectFree", "open");

  p.unitAfterDFreeShared = unitChainRule(p, "unitAfterDFreeShared", "objectFree", "shared");

  p.unitAfterDFreeBare = unitChainRule(p, "unitAfterDFreeBare", "objectFree", "bare");

  p.unitAfterBFree = unitChainRule(p, "unitAfterBFree", "extraNounFree", "closed");

  p.unitAfterBFreeOpen = unitChainRule(p, "unitAfterBFreeOpen", "extraNounFree", "open");

  p.unitAfterBFreeShared = unitChainRule(p, "unitAfterBFreeShared", "extraNounFree", "shared");

  p.unitAfterBFreeBare = unitChainRule(p, "unitAfterBFreeBare", "extraNounFree", "bare");

  p.unitAfterV = unitChainRule(p, "unitAfterV", ROLE.verb, "closed");

  p.unitAfterVOpen = unitChainRule(p, "unitAfterVOpen", ROLE.verb, "open");

  p.unitAfterG = unitChainRule(p, "unitAfterG", ROLE.adjective, "closed");

  p.unitAfterGOpen = unitChainRule(p, "unitAfterGOpen", ROLE.adjective, "open");

  p.unitAfterH = unitChainRule(p, "unitAfterH", ROLE.adverb, "closed");

  p.unitAfterHOpen = unitChainRule(p, "unitAfterHOpen", ROLE.adverb, "open");

  /** A unit chain that starts with a hook (read by {@link chainUnits} like any `unit` rule). */
  p.hookChain = unitChainRule(p, "hookChain", "start", "closed", "only");

  /**
   * A scope island (scope-islands.md#scope-islands): a unit chain, or a clause group, the chain then clause joins
   * (`{ zalazun veruvol xel zahelan vezuvel }`, read back by `buildIsland`).
   */
  p.islandUnit = p.RULE("islandUnit", () => {
    p.CONSUME(IslandOpen);
    p.OPTION(() => {
      p.SUBRULE(p.unit);
      p.OPTION2(() => p.SUBRULE(p.clauseRest));
    });
    p.CONSUME(IslandClose);
  });

  /**
   * A word with no role letter, with what describes it (`ohun galuden`, word-endings.md#citation-forms). It fills no
   * slot, so it is never a clause unit: it stands as a whole sentence ({@link sentence}).
   */
  p.citation = p.RULE("citation", () => {
    npPackageBody(p, [{ type: Citation, label: "Citation" }], { gl: p.glPackageCitation });
  });
}

type UnitChainRules = Record<UnitEnd, Partial<Record<ChainState, ParserRule>>>;

/** Each parser's unit-chain rules, filled on first use (inside a rule body, once every rule exists). */
const unitChainRules = new WeakMap<GrammarParser, UnitChainRules>();

function unitChain(p: GrammarParser, state: ChainState, end: UnitEnd): ParserRule {
  let rules = unitChainRules.get(p);
  if (!rules) {
    rules = unitChainRulesOf(p);
    unitChainRules.set(p, rules);
  }
  return rules[end][state]!;
}

function unitChainRulesOf(p: GrammarParser): UnitChainRules {
  return {
    closed: {
      start: p.unit,
      [ROLE.subject]: p.unitAfterZ,
      [ROLE.object]: p.unitAfterD,
      [ROLE.extraNoun]: p.unitAfterB,
      [ROLE.verb]: p.unitAfterV,
      [ROLE.adjective]: p.unitAfterG,
      [ROLE.adverb]: p.unitAfterH,
      subjectFree: p.unitAfterZFree,
      objectFree: p.unitAfterDFree,
      extraNounFree: p.unitAfterBFree,
    },
    open: {
      start: p.unitOpen,
      [ROLE.verb]: p.unitAfterVOpen,
      [ROLE.subject]: p.unitAfterZOpen,
      [ROLE.object]: p.unitAfterDOpen,
      [ROLE.extraNoun]: p.unitAfterBOpen,
      [ROLE.adjective]: p.unitAfterGOpen,
      [ROLE.adverb]: p.unitAfterHOpen,
      subjectFree: p.unitAfterZFreeOpen,
      objectFree: p.unitAfterDFreeOpen,
      extraNounFree: p.unitAfterBFreeOpen,
    },
    shared: {
      [ROLE.subject]: p.unitAfterZShared,
      [ROLE.object]: p.unitAfterDShared,
      [ROLE.extraNoun]: p.unitAfterBShared,
      subjectFree: p.unitAfterZFreeShared,
      objectFree: p.unitAfterDFreeShared,
      extraNounFree: p.unitAfterBFreeShared,
    },
    bare: {
      [ROLE.subject]: p.unitAfterZBare,
      [ROLE.object]: p.unitAfterDBare,
      [ROLE.extraNoun]: p.unitAfterBBare,
      subjectFree: p.unitAfterZFreeBare,
      objectFree: p.unitAfterDFreeBare,
      extraNounFree: p.unitAfterBFreeBare,
    },
  };
}

/**
 * Every kind of unit: its rule, the CST label builders read it by, the state it leaves the chain in, and how it
 * ends (see the `unit` rules). `after` lists the endings of the unit before that a kind may follow, when not all of
 * them. The grammar is LR(1) (`npm run grammar-check`), so the order of the kinds chooses nothing.
 */
function unitKinds(p: GrammarParser): {
  rule: ParserRule;
  label: string;
  state: ChainState;
  end: UnitEnd;
  kind: ChainState | "list";
  after?: UnitEnd[];
  /** At the `…Free` state of its slot, a kind that may open with a bare tag (`never`), or its form that does not (`only`). */
  free?: "only" | "never";
}[] {
  const np = (level: NpLevel) => {
    const r = npSet(p, level);
    const unit = { label: `${level}Coord`, kind: level };
    const end = (listEnd: ListEnd) => listEnd.replace(/^Grounds/, "").toLowerCase() as UnitEnd;
    // A list whose last bar hosts `barl` ends the main clause, so the chain goes on as at the start (`…Free`).
    const lists = (start: "First" | "Free") =>
      LIST_ENDS.map((listEnd) => ({
        ...unit,
        rule: r.list[start][listEnd],
        state: listEnd.startsWith("Grounds") ? (`${level}Free` as const) : level,
        end: end(listEnd),
        free: start === "Free" ? ("only" as const) : ("never" as const),
      }));
    return [
      ...lists("First"),
      ...lists("Free"),
      { ...unit, rule: r.run, state: "start" as const, end: "closed" as const },
      { ...unit, rule: r.floatRunOpen, state: ROLE.adverb, end: "open" as const },
      { ...unit, rule: r.floatRunClosed, state: ROLE.adverb, end: "closed" as const },
      { ...unit, rule: r.nounTagged, state: level, end: "closed" as const },
      { ...unit, rule: r.noun, state: level, end: "open" as const },
      { ...unit, rule: r.tag, state: level, end: "open" as const, free: "never" as const },
      { ...unit, rule: r.standInTagged, state: "start" as const, end: "closed" as const },
      { ...unit, rule: r.standIn, state: `${level}Free` as const, end: "open" as const },
    ];
  };
  const notOpen: UnitEnd[] = ["closed", "shared"];
  return [
    { rule: p.islandUnit, label: "islandUnit", state: "start", end: "closed", kind: "start" },
    ...np(ROLE.subject),
    ...np(ROLE.object),
    ...np(ROLE.extraNoun),
    { rule: p.vpCoord, label: "vpCoord", state: ROLE.verb, end: "closed", kind: ROLE.verb },
    { rule: p.vpVerb, label: "vpCoord", state: ROLE.verb, end: "closed", kind: ROLE.verb },
    { rule: p.vpRun, label: "vpCoord", state: "start", end: "closed", kind: ROLE.verb },
    // A speech-act verb whose sentence follows ends the main clause, so the chain goes on as at the start.
    { rule: p.vpStandIn, label: "vpCoord", state: "start", end: "closed", kind: ROLE.verb },
    { rule: p.adjectiveCoord, label: "adjectiveCoord", state: ROLE.adjective, end: "closed", kind: ROLE.adjective, after: ["closed"] },
    { rule: p.adjectiveCoordPlainLead, label: "adjectiveCoord", state: ROLE.adjective, end: "closed", kind: ROLE.adjective, after: ["shared"] },
    { rule: p.adjectiveCoordLead, label: "adjectiveCoord", state: ROLE.adjective, end: "closed", kind: ROLE.adjective, after: ["bare"] },
    { rule: p.adjectiveCoordJoinLead, label: "adjectiveCoord", state: ROLE.adjective, end: "closed", kind: ROLE.adjective, after: ["open"] },
    { rule: p.gSingleClosed, label: "adjectiveCoord", state: ROLE.adjective, end: "closed", kind: "list", after: notOpen },
    { rule: p.gSingleOpen, label: "adjectiveCoord", state: ROLE.adjective, end: "open", kind: "list", after: notOpen },
    { rule: p.adverbCoord, label: "adverbCoord", state: ROLE.adverb, end: "closed", kind: ROLE.adverb },
    { rule: p.hSingleClosed, label: "adverbCoord", state: ROLE.adverb, end: "closed", kind: "list" },
    { rule: p.hSingleOpen, label: "adverbCoord", state: ROLE.adverb, end: "open", kind: "list" },
    { rule: p.hGrounds, label: "adverbCoord", state: "start", end: "closed", kind: "list" },
    { rule: p.hookUnitPlain, label: "hookUnit", state: "start", end: "closed", kind: "start" },
    { rule: p.hookUnitClosed, label: "hookUnit", state: "start", end: "closed", kind: "start" },
    { rule: p.hookUnitOpen, label: "hookUnit", state: "start", end: "open", kind: "start" },
    { rule: p.sameRolePair, label: "sameRolePair", state: "start", end: "closed", kind: "start" },
  ];
}

/**
 * `hooks`: which hook units may start the chain (`hosting`: only one with a `/b/` or zone right after the hook;
 * `only`: the chain starts with a hook).
 */
function unitChainRule(p: GrammarParser, name: string, state: ChainState, end: UnitEnd, hooks: "all" | "none" | "hosting" | "only" = "all") {
  // Built on the rule's first entry, chevrotain's recording pass in `performSelfAnalysis`, once every rule exists;
  // kept after that, since it depends only on `state`, `end` and `hooks`, and its closures read nothing else.
  let alts: { ALT: () => void }[] | undefined;
  return p.RULE(name, () => {
    if (!alts) {
      const free = state.endsWith("Free");
      const kinds = unitKinds(p).filter(
        (kind) =>
          (state === "start" || free || kind.kind !== state) &&
          (`${kind.kind}Free` === state ? kind.free !== "never" : kind.free !== "only") &&
          (!kind.after || kind.after.includes(end)) &&
          (hooks !== "only" || kind.label === "hookUnit") &&
          !(kind.label === "hookUnit" && (hooks === "none" || (hooks === "hosting" && kind.rule === p.hookUnitPlain))),
      );
      alts = kinds.map((kind, i) => ({
        ALT: () => {
          p.subrule(i + 1, kind.rule, { LABEL: kind.label });
          p.option(i + 1, () => {
            p.subrule(i + 1, unitChain(p, kind.state, kind.end), { LABEL: "unit" });
          });
        },
      }));
    }
    p.or(1, alts);
  });
}
