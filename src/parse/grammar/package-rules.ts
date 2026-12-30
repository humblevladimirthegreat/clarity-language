/** Sentence-parser rules for noun and `/ɡ/` packages, as-of and likeness pairs, shared scales and shared adverbs. */

import type { TokenType } from "chevrotain";
import {
  B,
  B_ITEM_TOKENS,
  GGlBefore,
  GPlain,
  GShareable,
  GAdj,
  GInList,
  GInRespList,
  GOnItem,
  HostedBNoun,
  HostedBNumber,
  HostedTag,
  HScale,
  BScale,
  JoinB,
  WBefore,
  type WGroupName,
  type WTarget,
} from "../tokens.js";
import { NP_HEAD, wOf, wTargetOfHead, type ParserRule } from "../sentence-shapes.js";
import type { NpLevel } from "../types.js";
import { ROLE } from "../../grammar/jobs.generated.js";
import type { GrammarParser } from "../sentence-grammar.js";
import { closedTail, hostedOrStandIn, joinedHosted, landmarkHosted, taggedHosted, trailingAdjs } from "./modifier-rules.js";

/**
 * Defines the package rules on the sentence parser: as-of and likeness `/w/` pairs, the `/ɡ/` package variants by
 * where they stand, bound joins, shared adjectives and shared scales. Called once from the parser's constructor.
 */
export function definePackageRules(p: GrammarParser): void {
  /** An as-of `/w/` and its bound, by the adjective it grades (`asOfWPair` before any plain adjective). */
  p.asOfWPairs = Object.fromEntries(
    PAIR_TARGETS.map((target) => [target, wPairRule(p, target === "G" ? "asOfWPair" : `asOfWPair${target}`, "AsOf", target)]),
  ) as Record<WTarget | WGroupName, ParserRule>;
  /** A likeness `/w/` and its model, by the adjective it grades (relations.md#likeness: `wewem blohahal gelazem`). */
  p.likenessWPairs = Object.fromEntries(
    PAIR_TARGETS.map((target) => [target, wPairRule(p, target === "G" ? "likenessWPair" : `likenessWPair${target}`, "Likeness", target)]),
  ) as Record<WTarget | WGroupName, ParserRule>;

  /**
   * Adjective packages, one rule per shape (each keeps its `/w/` words and hosted `/b/`):
   * - `adjectivePackageOpen`: a plain adjective whose hosted `/b/` the adjectives after it describe; `adjectivePackageClosed`: any other.
   *   They describe the word before them, whatever their run ({@link GAdj}).
   * - `gLone…`: an adjective unit of its own ({@link GAdj}); `gShared…` / `adjectivePackage` (any shape): the adjective a noun
   *   join shares ({@link GShareable}).
   * - `gListItem` / `gRespItem`: an item of a joined `/ɡ/` list, where a plain adjective after its `/b/` is the next item.
   * - `gOnItem`: an adjective on an item of the list that fills a hosted `/b/` slot, which hosts nothing ({@link GOnItem}).
   * - `glPackage`: a `gl-` adjective, which leans on the noun or call after it (left-bound-adjectives.md#left-bound-adjectives).
   */
  p.adjectivePackageOpen = adjectivePackageRule(p, "adjectivePackageOpen", GPlain, "open");

  p.adjectivePackageClosed = adjectivePackageRule(p, "adjectivePackageClosed", GPlain, "closed");

  p.gLoneOpen = adjectivePackageRule(p, "gLoneOpen", GAdj, "open");

  p.gLoneClosed = adjectivePackageRule(p, "gLoneClosed", GAdj, "closed");

  p.gSharedOpen = adjectivePackageRule(p, "gSharedOpen", GShareable, "open");

  p.gSharedClosed = adjectivePackageRule(p, "gSharedClosed", GShareable, "closed");

  p.gListItem = adjectivePackageRule(p, "gListItem", GInList, "item");

  p.gRespItem = adjectivePackageRule(p, "gRespItem", GInRespList, "item");

  p.gOnItem = adjectivePackageRule(p, "gOnItem", GOnItem, "bare");

  p.glPackageZ = adjectivePackageRule(p, "glPackageZ", GGlBefore.Z, "any");

  p.glPackageD = adjectivePackageRule(p, "glPackageD", GGlBefore.D, "any");

  p.glPackageB = adjectivePackageRule(p, "glPackageB", GGlBefore.B, "any");

  p.glPackageTurn = adjectivePackageRule(p, "glPackageTurn", GGlBefore.Turn, "any");

  p.glPackageCitation = adjectivePackageRule(p, "glPackageCitation", GGlBefore.Citation, "any");

  // The one hosted /b/ slot may hold a join: more /b/ members (nouns or written spans), each member and the first item
  // with its own adjectives and the tag that names it, closed by a /b/ join word.
  p.boundJoinTail = p.RULE("boundJoinTail", () => {
    p.MANY(() =>
      p.or(1, [
        ...B_ITEM_TOKENS.map((type, i) => ({ ALT: () => p.consume(i + 1, type, { LABEL: "B" }) })),
        { ALT: () => p.SUBRULE(p.gOnItem, { LABEL: "adjectivePackage" }) },
        { ALT: () => p.CONSUME(HostedTag, { LABEL: "tag" }) },
      ]),
    );
    p.CONSUME(JoinB);
  });

  p.sharedAdjOpen = p.RULE("sharedAdjOpen", () => {
    p.SUBRULE(p.gSharedOpen, { LABEL: "adjectivePackage" });
  });

  p.sharedAdjClosed = p.RULE("sharedAdjClosed", () => {
    p.SUBRULE(p.gSharedClosed, { LABEL: "adjectivePackage" });
  });

  /** A rank join's scale: an `/h/` or `/th/` word (with its hosted `/b/` or stand-in), or a digitless `/b/` number. */
  p.sharedScale = p.RULE("sharedScale", () => {
    p.OR([
      { ALT: () => p.SUBRULE(p.hScaleClosed, { LABEL: "hUnitRule" }) },
      { ALT: () => p.CONSUME(BScale, { LABEL: "scale" }) },
    ]);
  });

  p.sharedScaleOpen = p.RULE("sharedScaleOpen", () => {
    p.SUBRULE(p.hScaleOpen, { LABEL: "hUnitRule" });
  });

  /** An `/h/` or `/th/` scale word and what it hosts, in any shape, `Open` or `Closed` (see {@link landmarkHosted}). */
  p.hScaleOpen = hScaleRule(p, "hScaleOpen", "open");

  p.hScaleClosed = hScaleRule(p, "hScaleClosed", "closed");
}

/**
 * A noun package: any head in a list (`Package`). A lone phrase is a noun or written span (`Noun`), a forward
 * stand-in (`StandIn`), which ends its sentence's main clause, or a bare tag **-l** as a new referent (`Tag`).
 * A tag **-l** right after the head and its adjectives names that phrase (tag-pronouns.md#naming-with-a-tag); a lone noun
 * or stand-in with one is `…Tagged`, since a plain adjective after the tag no longer describes the noun.
 */
export function npPackageRule(p: GrammarParser, level: NpLevel, variant: "Package" | "Noun" | "NounTagged" | "StandIn" | "StandInTagged" | "Tag") {
  const head = NP_HEAD[level];
  const noun = { type: head.noun, label: undefined };
  const span = { type: head.span, label: "WritingSpan" };
  // The tag takes the head noun's CST label, so a reader finds the phrase's head under one key.
  const tag = { type: head.tag, label: head.noun.name };
  // A stand-in in a list is one whose run reaches the list's join ({@link OdoZList}); any other is a phrase of its own.
  const heads = {
    Package: [noun, { type: head.standInList, label: "Odo" }, span],
    Noun: [noun, span],
    NounTagged: [noun, span],
    StandIn: [{ type: head.standIn, label: "Odo" }],
    StandInTagged: [{ type: head.standIn, label: "Odo" }],
    Tag: [tag],
  }[variant];
  const tagged = { Package: "optional", NounTagged: "required", StandInTagged: "required" } as const;
  return p.RULE(`${level}${variant}`, () =>
    npPackageBody(p, heads, {
      gl: { [ROLE.subject]: p.glPackageZ, [ROLE.object]: p.glPackageD, [ROLE.extraNoun]: p.glPackageB }[level],
      tag: head.tag,
      tagged: variant in tagged ? tagged[variant as keyof typeof tagged] : "none",
    }),
  );
}

/**
 * Parses a noun package's body: the `gl-` adjectives before it, one of the given heads, the adjectives after it, and the
 * tag the `tagged` option asks for. Shared by the noun package rules and the citation rule (unit-rules.ts).
 */
export function npPackageBody(p: GrammarParser,
  heads: { type: TokenType; label: string | undefined }[],
  { gl, tag, tagged = "none" }: { gl: ParserRule; tag?: TokenType; tagged?: "none" | "optional" | "required" },
): void {
  // Each `gl-` adjective leans on the head after them all (left-bound-adjectives.md#left-bound-adjectives).
  p.MANY(() => p.SUBRULE(gl, { LABEL: "adjectivePackage" }));
  p.or(
    1,
    heads.map(({ type, label }, i) => ({ ALT: () => p.consume(i + 1, type, label ? { LABEL: label } : undefined) })),
  );
  // A `gl-` adjective leans on the next noun, so it ends this package (left-bound-adjectives.md#left-bound-adjectives).
  trailingAdjs(p, 1);
  if (tag && tagged === "optional") p.OPTION3(() => p.CONSUME(tag, { LABEL: "tag" }));
  if (tag && tagged === "required") p.CONSUME2(tag, { LABEL: "tag" });
}

/** The adjectives a `/w/` pair can grade. */
const PAIR_TARGETS = ["G", "Shareable", "GAdj", "GInList", "GInRespList", "GOnItem", "GlZ", "GlD", "GlB", "GlTurn", "GlCitation"] as const;

function wPairRule(p: GrammarParser, name: string, kind: "AsOf" | "Likeness", target: WTarget | WGroupName) {
  return p.RULE(name, () => {
    p.CONSUME(wOf(kind, target), { LABEL: "W" });
    // The as-of bound or the likeness model is a /b/ noun, never a stand-in (relations.md § as-of).
    p.OPTION(() => p.CONSUME(B));
  });
}

function adjectivePackageRule(p: GrammarParser, name: string, head: TokenType, shape: "any" | "open" | "closed" | "item" | "bare") {
  return p.RULE(name, () => {
    // Plain `/w/` words, then at most one as-of or likeness pair, which more plain `/w/` words may follow.
    const target = wTargetOfHead(head);
    const asOf = p.asOfWPairs[target];
    const likeness = p.likenessWPairs[target];
    p.MANY(() => {
      p.CONSUME(wOf("Plain", target), { LABEL: "W" });
    });
    p.OPTION(() => {
      p.or(90, [{ ALT: () => p.SUBRULE(asOf, { LABEL: "asOfWPair" }) }, { ALT: () => p.SUBRULE2(likeness, { LABEL: "likenessWPair" }) }]);
      p.MANY2(() => {
        p.CONSUME2(wOf("Plain", target), { LABEL: "W" });
      });
    });
    p.CONSUME(head, { LABEL: "G" });
    if (shape === "bare") return;
    if (shape === "open") {
      landmarkHosted(p, 10, "open");
    } else if (shape === "item") {
      p.OPTION2(() => {
        p.OR([
          ...taggedHosted(p, 40),
          { ALT: () => joinedHosted(p, 20) },
          {
            ALT: () => {
              p.OR2([
                { ALT: () => p.CONSUME2(HostedBNoun, { LABEL: "B" }) },
                { ALT: () => p.CONSUME3(HostedBNumber, { LABEL: "B" }) },
              ]);
              closedTail(p, 10);
            },
          },
        ]);
      });
    } else {
      p.OPTION2(() => landmarkHosted(p, 10, shape));
    }
  });
}

function hScaleRule(p: GrammarParser, name: string, shape: "any" | "open" | "closed") {
  return p.RULE(name, () => {
    p.MANY(() => {
      p.CONSUME(WBefore.HScale, { LABEL: "W" });
    });
    p.CONSUME(HScale, { LABEL: "H" });
    hostedOrStandIn(p, shape, false);
  });
}
