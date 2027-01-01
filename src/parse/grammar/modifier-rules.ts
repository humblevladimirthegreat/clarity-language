/** Sentence-parser rules for `/ɡ/` and `/h/` lists, bars, stand-ins, hooks, zones and same-role pairs. */

import type { TokenType } from "chevrotain";
import {
  GInList,
  GInRespList,
  HostedBNoun,
  HostedBNumber,
  HostedBJoined,
  HostedBShared,
  HostedBTagged,
  HostedBJoinedTagged,
  HostedJoinG,
  HostedTag,
  HostedOdo,
  HostedOdoMark,
  LateOdo,
  HList,
  HLone,
  HPlainList,
  HPlainLone,
  HThList,
  HThLone,
  Amount,
  HZone,
  HZoneHeld,
  BarPlain,
  FenceBar,
  JoinD,
  JoinG,
  JoinH,
  JoinV,
  JoinZ,
  HookHosting,
  HookPlain,
  SameRolePair,
  WBefore,
  WLeaf,
} from "../tokens.js";
import type { GrammarParser } from "../sentence-grammar.js";

/**
 * Defines the modifier rules on the sentence parser: `/ɡ/` and `/h/` lists, bars, stand-ins, hooks, zones and same-role
 * pairs. Called once from the parser's constructor.
 */
export function defineModifierRules(p: GrammarParser): void {
  p.adjectiveCoord = p.RULE("adjectiveCoord", () => {
    p.AT_LEAST_ONE(() => p.SUBRULE(p.adjectiveCoordPart));
  });

  /**
   * A `/ɡ/` list right after a noun join that shares nothing: its first part is a lone join word, or a respectively
   * list (`zalahen zal gelavam gamazam wazem gal`, list-structure.md#respectively). Any other first adjective would be shared.
   */
  p.adjectiveCoordLead = p.RULE("adjectiveCoordLead", () => {
    p.SUBRULE(p.adjectiveCoordPartLead, { LABEL: "adjectiveCoordPart" });
    p.MANY(() => p.SUBRULE(p.adjectiveCoordPart));
  });

  /** A `/ɡ/` list right after a word that plain adjectives describe: its first part is a lone join word. */
  p.adjectiveCoordJoinLead = p.RULE("adjectiveCoordJoinLead", () => {
    p.SUBRULE(p.adjectiveCoordPartJoin, { LABEL: "adjectiveCoordPart" });
    p.MANY(() => p.SUBRULE(p.adjectiveCoordPart));
  });

  /**
   * A `/ɡ/` list after a list that shares an adjective: its first part is not a respectively list, whose first
   * adjective would sit right after the noun join (list-structure.md#respectively).
   */
  p.adjectiveCoordPlainLead = p.RULE("adjectiveCoordPlainLead", () => {
    p.SUBRULE(p.adjectiveCoordPartPlain, { LABEL: "adjectiveCoordPart" });
    p.MANY(() => p.SUBRULE(p.adjectiveCoordPart));
  });

  /** One part of a `/ɡ/` list: its items and join (`plain`, `respectively`, or either), or a lone join word. */
  p.adjectiveCoordPart = adjectiveCoordPartRule(p, "adjectiveCoordPart", "any");

  p.adjectiveCoordPartPlain = adjectiveCoordPartRule(p, "adjectiveCoordPartPlain", "plain");

  p.adjectiveCoordPartLead = adjectiveCoordPartRule(p, "adjectiveCoordPartLead", "respectively");

  p.adjectiveCoordPartJoin = adjectiveCoordPartRule(p, "adjectiveCoordPartJoin", "none");

  /** An adjective with no join, as its own unit: one whose hosted `/b/` the adjectives after it describe (`Open`), or any other. */
  p.gSingleOpen = p.RULE("gSingleOpen", () => {
    p.SUBRULE(p.gLoneOpen, { LABEL: "adjectivePackage" });
  });

  p.gSingleClosed = p.RULE("gSingleClosed", () => {
    p.SUBRULE(p.gLoneClosed, { LABEL: "adjectivePackage" });
  });

  p.adjectiveJoinClose = p.RULE("adjectiveJoinClose", () => {
    // Nothing modifies a list of adjectives (a following /ɡ/ is its own unit); only respectively `wazem` sits before the join.
    p.MANY(() => {
      p.CONSUME(WLeaf.Plain.JoinG, { LABEL: "W" });
    });
    p.CONSUME(JoinG);
  });

  p.adjectiveJoinCloseRespectively = p.RULE("adjectiveJoinCloseRespectively", () => {
    p.CONSUME(WLeaf.Pairing.JoinG, { LABEL: "W" });
    p.CONSUME(JoinG);
  });

  /** The join of a landmark's adjectives ({@link landmarkAdjs}). */
  p.adjectiveJoinCloseHosted = p.RULE("adjectiveJoinCloseHosted", () => {
    p.CONSUME(HostedJoinG, { LABEL: "JoinG" });
  });

  p.adverbCoord = p.RULE("adverbCoord", () => {
    // A `/w/` after a `/th/` or `/h/` word grades whatever it sits before; it opens another part only before `/h/`.
    p.AT_LEAST_ONE(() => p.SUBRULE(p.adverbCoordPart));
  });

  // Standalone stance `/th/` join (`thul` *no judgment*, fill-ask `thar` *why?*). No standalone `/h/` join:
  // plain `/h/` forms are restrictors.
  p.adverbCoordPart = p.RULE("adverbCoordPart", () => {
    p.OR([
      { ALT: () => p.SUBRULE(p.adverbJoinClose, { LABEL: "standaloneJoin" }) },
      {
        ALT: () => {
          p.AT_LEAST_ONE(() => p.SUBRULE(p.hUnitRule));
          p.SUBRULE2(p.adverbJoinClose);
          // `thugum thoyem thul barl …`: a stance join may sit between the last open host and its `barl`,
          // so it closes the stance words while the next sentence still fills the host (verb-and-stance-joins.md#stance-join-before-barl).
          p.OPTION2(() => p.CONSUME(LateOdo, { LABEL: "lateBound" }));
        },
      },
    ]);
  });

  /**
   * An adverb or stance word with no join, as its own unit (clause.md#adverbs-h): any (`hSingle`, inside a verb item),
   * one whose hosted `/b/` the adjectives after it describe (`Open`), or any other.
   */
  p.hSingle = p.RULE("hSingle", () => {
    p.OR([
      { ALT: () => p.SUBRULE(p.hUnitOpen, { LABEL: "hUnitRule" }) },
      { ALT: () => p.SUBRULE(p.hUnitClosed, { LABEL: "hUnitRule" }) },
    ]);
  });

  p.hSingleOpen = p.RULE("hSingleOpen", () => {
    p.SUBRULE(p.hUnitOpen, { LABEL: "hUnitRule" });
  });

  p.hSingleClosed = p.RULE("hSingleClosed", () => {
    p.SUBRULE(p.hUnitClosed, { LABEL: "hUnitRule" });
  });

  /** An `/h/` or `/th/` word hosting a stand-in, as its own unit: the main clause ends with it. */
  p.hGrounds = p.RULE("hGrounds", () => {
    p.SUBRULE(p.hStandIn, { LABEL: "hUnitRule" });
  });

  // Nothing is SHARED after a /h/ or /th/ join; `/w/` before the join word grades the list.
  p.adverbJoinClose = p.RULE("adverbJoinClose", () => {
    p.CONSUME(JoinH);
  });

  /**
   * An `/h/` or `/th/` word and its hosted `/b/` (clause.md#extra-nouns): any shape (`hUnitRule`), one whose `/b/` the
   * plain adjectives after it describe (`hUnitOpen`), or any other (`hUnitClosed`).
   */
  p.hUnitRule = hUnitRuleOf(p, "hUnitRule", "any");

  p.hUnitOpen = hUnitRuleOf(p, "hUnitOpen", "open");

  p.hUnitClosed = hUnitRuleOf(p, "hUnitClosed", "closed");

  /** A rank fence's bar. Inside the fence no predicate can come before the join, so a `/ɡ/` after its `/b/` describes that noun. */
  /** A rank fence's bar and what it hosts; `fenceBarUnit` is the first bar after a closed `ua` fence. */
  p.barUnit = barRule(p, "barUnit", BarPlain);

  p.fenceBarUnit = barRule(p, "fenceBarUnit", FenceBar);

  /** A list part's bars when the last hosts `barl` (right-recursive, read back by `barNodes`): only the last one shows it. */
  p.barsGrounds = p.RULE("barsGrounds", () => {
    p.OR([
      {
        ALT: () => {
          p.SUBRULE(p.barUnit, { LABEL: "bar" });
          p.SUBRULE(p.barsGrounds, { LABEL: "bar" });
        },
      },
      { ALT: () => p.SUBRULE(p.barStandIn, { LABEL: "bar" }) },
    ]);
  });

  /** A CLUES or PATTERN bar hosting `barl`: the next sentence is the grounds (bars.md#bars). */
  p.barStandIn = p.RULE("barStandIn", () => {
    p.MANY(() => {
      p.CONSUME(WBefore.Bar, { LABEL: "W" });
    });
    p.CONSUME(BarPlain, { LABEL: "H" });
    p.CONSUME(HostedOdo, { LABEL: "Odo" });
  });

  /** An `/h/` or `/th/` word hosting a forward stand-in: the next sentence fills it (dependents.md#dependent-clauses). */
  p.hStandIn = p.RULE("hStandIn", () => {
    p.MANY(() => {
      p.CONSUME(WBefore.HLone, { LABEL: "W" });
    });
    p.CONSUME(HLone, { LABEL: "H" });
    p.CONSUME(HostedOdo, { LABEL: "Odo" });
    p.OPTION(() => p.CONSUME(HostedOdoMark, { LABEL: "standInMark" }));
  });

  /**
   * The run itself, right-recursive (read back by {@link adjNodes}): whether an adjective is the last of the run is only
   * known at its hosted `/b/`, so the run does not have to decide before it.
   */
  p.trailingAdjRun = p.RULE("trailingAdjRun", () => {
    p.OR([
      {
        ALT: () => {
          p.SUBRULE(p.adjectivePackageClosed, { LABEL: "adjectivePackage" });
          p.OPTION(() => p.SUBRULE(p.trailingAdjRun, { LABEL: "adjectivePackage" }));
        },
      },
      { ALT: () => p.SUBRULE(p.adjectivePackageOpen, { LABEL: "adjectivePackage" }) },
    ]);
  });

  /**
   * A hook, and the stance `uom` holds as its zone (contrary-to.md#contrary-to-stance): one whose hosted `/b/` the adjectives
   * after it describe (`Open`), or any other (`Closed`). A `Plain` hook has no `/b/` or zone right after it ({@link HookPlain}).
   */
  p.hookUnitPlain = hookUnitRule(p, "hookUnitPlain", "plain");

  p.hookUnitOpen = hookUnitRule(p, "hookUnitOpen", "open");

  p.hookUnitClosed = hookUnitRule(p, "hookUnitClosed", "closed");

  p.zoneUnitOpen = zoneRule(p, "zoneUnitOpen", "open");

  p.zoneUnitClosed = zoneRule(p, "zoneUnitClosed", "closed");

  /**
   * A same-role word and the fill-ask blank it relates (`abam zar`, same-role-words.md): one unit, so a phrase of the
   * blank's role may follow it. Fronted, the pair takes its A from that phrase.
   */
  p.sameRolePair = p.RULE("sameRolePair", () => {
    p.CONSUME(SameRolePair, { LABEL: "Hook" });
    p.OR([
      { ALT: () => p.CONSUME(JoinZ, { LABEL: "Blank" }) },
      { ALT: () => p.CONSUME(JoinD, { LABEL: "Blank" }) },
      { ALT: () => p.CONSUME(JoinV, { LABEL: "Blank" }) },
    ]);
  });
}

/** Items are {@link GInList} adjectives before a plain join, {@link GInRespList} ones before `wazem` and the join. */
function adjectiveCoordPartRule(p: GrammarParser, name: string, close: "any" | "plain" | "respectively" | "none") {
  return p.RULE(name, () => {
    const plain = {
      ALT: () => {
        p.AT_LEAST_ONE(() => p.SUBRULE(p.gListItem, { LABEL: "adjectivePackage" }));
        p.SUBRULE2(p.adjectiveJoinClose);
      },
    };
    const respectively = {
      ALT: () => {
        p.AT_LEAST_ONE2(() => p.SUBRULE(p.gRespItem, { LABEL: "adjectivePackage" }));
        p.SUBRULE(p.adjectiveJoinCloseRespectively, { LABEL: "adjectiveJoinClose" });
      },
    };
    const alone = { ALT: () => p.SUBRULE(p.adjectiveJoinClose, { LABEL: "standaloneJoin" }) };
    const alts = { any: [alone, plain, respectively], plain: [alone, plain], respectively: [alone, respectively], none: [alone] }[close];
    if (alts.length === 1) alone.ALT();
    else p.OR(alts);
  });
}

/** `any` is an item of an `/h/` list ({@link HList}); `open` and `closed` are units of their own ({@link HLone}). */
function hUnitRuleOf(p: GrammarParser, name: string, variant: "any" | "open" | "closed") {
  return p.RULE(name, () => {
    const list = variant === "any";
    const [HTh, HPlain, H] = list ? [HThList, HPlainList, HList] : [HThLone, HPlainLone, HLone];
    p.MANY(() => {
      p.CONSUME(WBefore[list ? "HList" : "HLone"], { LABEL: "W" });
    });
    const alts: { ALT: () => void }[] = [];
    if (variant !== "open") {
      alts.push({
        ALT: () => {
          p.consume(1, HTh, { LABEL: "H" });
          p.option(1, () => {
            landmarkHosted(p, 10, "closed", { joins: true, grounds: true });
          });
        },
      });
      alts.push({
        ALT: () => {
          p.consume(5, HPlain, { LABEL: "H" });
          p.option(5, () => {
            landmarkHosted(p, 30, "closed", { joins: true });
          });
        },
      });
    }
    if (variant !== "closed") {
      alts.push({
        ALT: () => {
          p.consume(6, H, { LABEL: "H" });
          landmarkHosted(p, 60, "open", { joins: true });
        },
      });
    }
    if (alts.length === 1) alts[0]!.ALT();
    else p.or(1, alts);
  });
}

function barRule(p: GrammarParser, name: string, bar: TokenType) {
  return p.RULE(name, () => {
    p.MANY(() => {
      p.CONSUME(WBefore.Bar, { LABEL: "W" });
    });
    p.CONSUME(bar, { LABEL: "H" });
    p.OPTION(() => landmarkHosted(p, 10, "any", { joins: true }));
  });
}

/**
 * What follows a host's hosted `/b/` (clause.md § Complex chaining): a join filling the slot, a measure amount, then
 * plain adjectives that describe the landmark. The adjectives are part of the host's rule, so nothing has to look
 * back to find the host. Each helper takes `k`, the base of its DSL indices (it uses `k` to `k + 16`).
 *
 * `closedTail`: the amount after a number or after the join that fills the slot.
 */
export function closedTail(p: GrammarParser, k: number): void {
  // A number word right after the hosted /b/ is its amount (measure phrase, e.g. a signed offset).
  // An ordinal (a place, or a kin generation) or a label (a year, `bavawem g_1962`) is an adjective on
  // the landmark instead, free to host its own /b/.
  p.option(k + 1, () => p.consume(k, Amount, { LABEL: "G" }));
}

/**
 * A host's `/b/`: an `open` one is a noun with no join, or a list whose join shares an adjective ({@link HostedBShared}),
 * which the plain adjectives after it describe (so a plain adjective after the host would be one more of them); a
 * `closed` one is a list whose join shares none, a number, or a landmark that a tag names ({@link taggedHosted}). With `grounds`
 * (a `/th/` host), `barl` may follow a number: a channel's offset, then the grounds (evidentiality.md#evidence-clause). With
 * `joins` (an `/h/` or `/th/` host), `/ɡ/` joins may close the landmark's adjectives ({@link landmarkAdjs}).
 */
export function landmarkHosted(p: GrammarParser, k: number, shape: "open" | "closed" | "any", { joins = false, grounds = false }: { joins?: boolean; grounds?: boolean } = {}): void {
  const open = () => {
    p.or(k + 1, [
      {
        ALT: () => {
          p.consume(k, HostedBNoun, { LABEL: "B" });
          p.option(k, () => p.consume(k, Amount, { LABEL: "G" }));
        },
      },
      {
        ALT: () => {
          p.consume(k + 6, HostedBShared, { LABEL: "B" });
          p.subrule(k + 6, p.boundJoinTail);
          closedTail(p, k + 6);
        },
      },
    ]);
    landmarkAdjs(p, k + 1, joins);
  };
  if (shape === "open") {
    open();
    return;
  }
  const alts = [
    ...taggedHosted(p, k + 10, joins),
    {
      ALT: () => {
        joinedHosted(p, k + 3);
        if (grounds) p.option(k + 9, () => p.consume(k + 9, LateOdo, { LABEL: "Odo" }));
      },
    },
    {
      ALT: () => {
        p.consume(k + 4, HostedBNumber, { LABEL: "B" });
        closedTail(p, k + 4);
        if (grounds) p.option(k + 8, () => p.consume(k + 8, LateOdo, { LABEL: "Odo" }));
      },
    },
  ];
  p.or(k, shape === "any" ? [...alts, { ALT: open }] : alts);
}

/**
 * A hosted `/b/` that a tag names, past its amount and its adjectives (tag-pronouns.md#naming-with-a-tag): a lone landmark
 * ({@link HostedBTagged}), or a list whose group the tag after its join names. It is closed: the tag ends the landmark's phrase.
 */
export function taggedHosted(p: GrammarParser, k: number, joins = false): { ALT: () => void }[] {
  return [
    {
      ALT: () => {
        p.consume(k, HostedBTagged, { LABEL: "B" });
        closedTail(p, k);
        landmarkAdjs(p, k + 1, joins);
        p.consume(k + 1, HostedTag, { LABEL: "tag" });
      },
    },
    {
      ALT: () => {
        p.consume(k + 2, HostedBJoinedTagged, { LABEL: "B" });
        p.subrule(k + 2, p.boundJoinTail);
        closedTail(p, k + 4);
        trailingAdjs(p, k + 5);
        p.consume(k + 3, HostedTag, { LABEL: "groupTag" });
      },
    },
  ];
}

/** A hosted `/b/` that heads a list filling the slot (`hedam bledavol blezahol bal`), then the amount. */
export function joinedHosted(p: GrammarParser, k: number): void {
  p.consume(k, HostedBJoined, { LABEL: "B" });
  p.subrule(k, p.boundJoinTail);
  closedTail(p, k);
}

/**
 * Plain adjectives after a word, each describing it (clause.md#adjectives-ɡ). Only the last may end open (its hosted
 * `/b/` takes the adjectives after it, longer-chains.md#complex-chaining), so the run itself always ends open.
 */
export function trailingAdjs(p: GrammarParser, k: number): void {
  p.option(k + 1, () => p.subrule(k, p.trailingAdjRun, { LABEL: "adjectivePackage" }));
}

/**
 * The adjectives on a landmark, and with `joins` each `/ɡ/` join that closes them ({@link HostedJoinG}) with the adjectives after
 * it, as they stand after a noun (longer-chains.md#complex-chaining): `hewem blodozel gelazem gamahum gal`. The join's token type
 * is not that of a `/ɡ/` list after the unit, so the two never compete.
 */
function landmarkAdjs(p: GrammarParser, k: number, joins: boolean): void {
  trailingAdjs(p, k);
  if (!joins) return;
  p.many(k, () => {
    p.subrule(k, p.adjectiveJoinCloseHosted, { LABEL: "adjectiveJoinClose" });
    trailingAdjs(p, k + 1);
  });
}

function hookUnitRule(p: GrammarParser, name: string, shape: "plain" | "open" | "closed") {
  return p.RULE(name, () => {
    p.MANY(() => {
      p.CONSUME(WBefore[shape === "plain" ? "HookPlain" : "HookHosting"], { LABEL: "W" });
    });
    if (shape === "plain") {
      p.CONSUME(HookPlain, { LABEL: "Hook" });
      return;
    }
    p.CONSUME(HookHosting, { LABEL: "Hook" });
    const zone = { open: p.zoneUnitOpen, closed: p.zoneUnitClosed }[shape];
    if (shape === "open") p.SUBRULE(zone, { LABEL: "zone" });
    else p.OPTION(() => p.SUBRULE2(zone, { LABEL: "zone" }));
  });
}

/** The zone stance, with what it hosts, as a `/th/` host takes it. */
function zoneRule(p: GrammarParser, name: string, shape: "any" | "open" | "closed") {
  return p.RULE(name, () => {
    p.CONSUME(HZone, { LABEL: "H" });
    p.OPTION9(() => p.CONSUME(HZoneHeld, { LABEL: "Held" }));
    hostedOrStandIn(p, shape, true);
  });
}

/** An `/h/` or `/th/` host's `/b/` (see {@link landmarkHosted}), or a stand-in it hosts (closed); optional unless `open`. */
export function hostedOrStandIn(p: GrammarParser, shape: "any" | "open" | "closed", grounds: boolean): void {
  if (shape === "open") {
    landmarkHosted(p, 10, "open", { joins: true });
    return;
  }
  p.OPTION(() => {
    p.OR([
      { ALT: () => landmarkHosted(p, 20, shape, { joins: true, grounds }) },
      {
        ALT: () => {
          p.CONSUME(HostedOdo, { LABEL: "Odo" });
          p.option(90, () => p.CONSUME(HostedOdoMark, { LABEL: "standInMark" }));
        },
      },
    ]);
  });
}
