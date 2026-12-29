/** Sentence-parser rules for verb phrases: verb lists and parts, verb items, and verb join closes. */

import type { TokenType } from "chevrotain";
import {
  HostedB,
  VPlainEnd,
  VPlainMore,
  VStandIn,
  JoinVEnd,
  JoinVMore,
  WBefore,
} from "../tokens.js";
import type { GrammarParser } from "../sentence-grammar.js";
import { npSet } from "./np-rules.js";
import type { NpLevel } from "../types.js";
import { ROLE } from "../../grammar/jobs.generated.js";

/**
 * Defines the verb-phrase rules on the sentence parser: verb lists and their parts, items and join closes.
 * Called once from the parser's constructor.
 */
export function defineVpRules(p: GrammarParser): void {
  /**
   * A verb list: parts, each closed by its `/v/` join. An item is a verb and the `/h/`, `/d/` and `/b/` words before it,
   * so an item ends at its verb; the first item is a bare verb, since words before every verb are the clause's own and
   * cover every item (verb-and-stance-joins.md#vp-clause-forms). A verb or join marked `…More` has another verb after its
   * item words ({@link VPlainMore}), so the list goes on past it; one marked `…End` ends its part, or the list.
   *
   * The parts after the first come as a right-recursive tail (read back by `vpPartNodes`): after a join that another
   * verb follows, a part with verbs; after any other join, a lone join word as a part of its own, or nothing.
   */
  p.vpCoord = vpCoordRule(p, "vpCoord");

  p.vpTailAfterEndClosed = vpTailRule(p, "vpTailAfterEndClosed", "alone");

  p.vpTailAfterMoreClosed = vpTailRule(p, "vpTailAfterMoreClosed", "later");

  /**
   * One part of a verb list, by where it stands (`First`, a lone join word `Alone`, or later) and its join: `More` when
   * another verb comes after it, else `End`.
   */
  p.vpCoordPartFirstEndClosed = vpCoordPartRule(p, "vpCoordPartFirstEndClosed", "first", "EndClosed");

  p.vpCoordPartFirstMore = vpCoordPartRule(p, "vpCoordPartFirstMore", "first", "More");

  p.vpCoordPartAloneEndClosed = vpCoordPartRule(p, "vpCoordPartAloneEndClosed", "alone", "EndClosed");

  p.vpCoordPartAloneMore = vpCoordPartRule(p, "vpCoordPartAloneMore", "alone", "More");

  p.vpCoordPartEndClosed = vpCoordPartRule(p, "vpCoordPartEndClosed", "later", "EndClosed");

  p.vpCoordPartMore = vpCoordPartRule(p, "vpCoordPartMore", "later", "More");

  /**
   * A verb with no join: one verb, and the `/b/` a pair-reach verb hosts. A verb after another one is never a lone verb: a
   * second verb in the clause takes a join (joins.md#right-close).
   */
  p.vpVerb = p.RULE("vpVerb", () => {
    p.CONSUME(VPlainEnd, { LABEL: "V" });
    p.OPTION(() => {
      p.CONSUME(HostedB, { LABEL: "B" });
    });
  });

  /**
   * Two verbs or more, then an island, with no join between them: the island is the next item of the list, and the
   * list's join comes after it (`vowurol veruvol { vehohel val } vam`, scope-islands.md#scope-islands). The words right
   * before the island go with it. The build splits the rule into units and puts them in the list the join closes, as it
   * does one verb (`mergeIslandVerbs`, sentence-build.ts); `enforceOnePerRole` (enforce.ts) refuses a run no join closes.
   */
  p.vpRun = p.RULE("vpRun", () => {
    verbItem(p, 1, VPlainMore);
    verbItems(p, 1);
    p.MANY(() => {
      verbItem(p, 2, VPlainMore);
      verbItems(p, 2);
    });
    verbItem(p, 3, VPlainEnd);
    verbItems(p, 3);
    p.SUBRULE(p.islandUnit, { LABEL: "vpItemUnit" });
  });

  /**
   * A speech-act verb with its sentence after it ({@link VStandIn}): a verb phrase of one verb, which ends the main
   * clause, so the unit chain starts again after it (stand-in-roles.md#speech-act-verbs).
   */
  p.vpStandIn = p.RULE("vpStandIn", () => {
    p.CONSUME(VStandIn, { LABEL: "V" });
  });

  /**
   * The `/d/`, `/b/` and `/h/` units of a verb's item, as a chain like the clause's (read back by `vpItemNodes`): no
   * two noun phrases of one slot side by side, and no `/h/` list after another `/h/` unit.
   */
  p.vpItemsStart = vpItemsRule(p, "vpItemsStart", "start");

  p.vpItemsAfterD = vpItemsRule(p, "vpItemsAfterD", ROLE.object);

  p.vpItemsAfterB = vpItemsRule(p, "vpItemsAfterB", ROLE.extraNoun);

  p.vpItemsAfterH = vpItemsRule(p, "vpItemsAfterH", ROLE.adverb);

  p.vpItemsAfterHook = vpItemsRule(p, "vpItemsAfterHook", "hook");

  /** A `/d/` or `/b/` phrase in a verb's item: a list ending any way, or one noun. */
  p.vpItemUnitD = vpItemNpRule(p, "vpItemUnitD", ROLE.object);

  p.vpItemUnitB = vpItemNpRule(p, "vpItemUnitB", ROLE.extraNoun);

  p.vpItemUnitH = p.RULE("vpItemUnitH", () => {
    p.OR([
      { ALT: () => p.SUBRULE(p.adverbCoord) },
      { ALT: () => p.SUBRULE(p.hSingle, { LABEL: "adverbCoord" }) },
    ]);
  });

  /** A hook in a verb's item: an extra-noun hook, whose `/b/` comes next as its own unit (hooks.md#extra-noun). */
  p.vpItemUnitHook = p.RULE("vpItemUnitHook", () => {
    p.SUBRULE(p.hookUnitClosed, { LABEL: "hookUnit" });
  });

  p.vpItemUnitHSingle = p.RULE("vpItemUnitHSingle", () => {
    p.SUBRULE(p.hSingle, { LABEL: "adverbCoord" });
  });

  /**
   * A `/v/` join word that another verb follows (`More`), or that ends its part (`End`). The adverb right after the
   * list's join is an ordinary phrase here; `scopeVerbItems` puts it in the join's shared slot.
   */
  p.verbJoinCloseEndClosed = verbJoinCloseRule(p, "verbJoinCloseEndClosed", JoinVEnd);

  p.verbJoinCloseMore = verbJoinCloseRule(p, "verbJoinCloseMore", JoinVMore);
}

/** A verb list. */
function vpCoordRule(p: GrammarParser, name: string) {
  return p.RULE(name, () => vpParts(p, "first"));
}

/** The parts after a join: lone join words after an `End` join (`alone`), parts with verbs after a `More` one (`later`). */
function vpTailRule(p: GrammarParser, name: string, at: "alone" | "later") {
  return p.RULE(name, () => vpParts(p, at));
}

/**
 * One part, then the rest of the list: the part is the last one (its join `End`, sharing as the list ends), or the
 * tail goes on, after an `End` join with lone join words and after a `More` join with a part with verbs.
 */
function vpParts(p: GrammarParser, at: "first" | "alone" | "later"): void {
  const parts = {
    first: { EndClosed: p.vpCoordPartFirstEndClosed, More: p.vpCoordPartFirstMore },
    alone: { EndClosed: p.vpCoordPartAloneEndClosed, More: p.vpCoordPartAloneMore },
    later: { EndClosed: p.vpCoordPartEndClosed, More: p.vpCoordPartMore },
  }[at];
  p.OR([
    { ALT: () => p.SUBRULE(parts.EndClosed, { LABEL: "vpCoordPart" }) },
    {
      ALT: () => {
        p.SUBRULE2(parts.EndClosed, { LABEL: "vpCoordPart" });
        p.SUBRULE3(p.vpTailAfterEndClosed, { LABEL: "vpCoordPart" });
      },
    },
    {
      ALT: () => {
        p.SUBRULE6(parts.More, { LABEL: "vpCoordPart" });
        p.SUBRULE7(p.vpTailAfterMoreClosed, { LABEL: "vpCoordPart" });
      },
    },
  ]);
}

function vpCoordPartRule(p: GrammarParser, name: string, at: "first" | "alone" | "later", close: "EndClosed" | "More") {
  return p.RULE(name, () => {
    const join = { EndClosed: p.verbJoinCloseEndClosed, More: p.verbJoinCloseMore }[close];
    const alone = { ALT: () => p.SUBRULE(join, { LABEL: "standaloneJoin" }) };
    if (at === "alone") {
      alone.ALT();
      return;
    }
    const verb = (k: number, type: TokenType) => verbItem(p, k, type);
    const items = (k: number) => verbItems(p, k);
    const verbs = {
      ALT: () => {
        if (at === "later") items(1);
        p.or(2, [
          { ALT: () => verb(1, VPlainEnd) },
          {
            ALT: () => {
              // Each later verb comes after its item's `/h/`, `/d/` and `/b/` words; whether it is the last one shows at the verb.
              verb(2, VPlainMore);
              items(3);
              p.MANY(() => {
                verb(3, VPlainMore);
                items(4);
              });
              verb(4, VPlainEnd);
            },
          },
        ]);
        p.SUBRULE2(join, { LABEL: "verbJoinClose" });
      },
    };
    if (at === "first") p.OR([alone, verbs]);
    else verbs.ALT();
  });
}

/** A verb, and the `/b/` a pair-reach verb hosts. */
function verbItem(p: GrammarParser, k: number, type: TokenType): void {
  p.consume(k, type, { LABEL: "V" });
  p.option(k, () => {
    p.consume(k, HostedB, { LABEL: "B" });
  });
}

/** The words a later verb's item has before its verb, or none. */
function verbItems(p: GrammarParser, k: number): void {
  p.option(k + 10, () => p.subrule(k, p.vpItemsStart, { LABEL: "vpItemUnit" }));
}

function vpItemsRule(p: GrammarParser, name: string, state: "start" | Extract<NpLevel, "object" | "extraNoun"> | typeof ROLE.adverb | "hook") {
  return p.RULE(name, () => {
    // A hook with its `/b/` (an extra noun) is item material too, so `ul b_9 oel b_17` before a verb is that verb's.
    const kinds = [
      { kind: ROLE.object, unit: p.vpItemUnitD, next: () => p.vpItemsAfterD },
      { kind: ROLE.extraNoun, unit: p.vpItemUnitB, next: () => p.vpItemsAfterB },
      { kind: ROLE.adverb, unit: state === ROLE.adverb ? p.vpItemUnitHSingle : p.vpItemUnitH, next: () => p.vpItemsAfterH },
      { kind: "hook", unit: p.vpItemUnitHook, next: () => p.vpItemsAfterHook },
    ].filter((k) => k.kind !== state || k.kind === ROLE.adverb || k.kind === "hook");
    p.or(
      1,
      kinds.map((k, i) => ({
        ALT: () => {
          p.subrule(i + 1, k.unit, { LABEL: "vpItemUnit" });
          p.option(i + 1, () => p.subrule(i + 11, k.next(), { LABEL: "vpItemUnit" }));
        },
      })),
    );
  });
}

function vpItemNpRule(p: GrammarParser, name: string, level: Extract<NpLevel, "object" | "extraNoun">) {
  return p.RULE(name, () => {
    const r = npSet(p, level);
    const label = { LABEL: `${level}Coord` };
    p.OR(
      [r.coordClosed, r.coordShared, r.coordOpen, r.coordBare, r.noun].map((rule, i) => ({ ALT: () => p.subrule(i + 1, rule, label) })),
    );
  });
}

function verbJoinCloseRule(p: GrammarParser, name: string, join: TokenType) {
  return p.RULE(name, () => {
    // A `/w/` right before the join word is respectively `wazem` (joins.md § Respectively).
    p.MANY(() => {
      p.CONSUME(WBefore.JoinV, { LABEL: "W" });
    });
    p.CONSUME(join, { LABEL: "JoinV" });
  });
}
