/** Role pointers: what a role or content pointer binds among the fillers and anchors of the clauses in play (pronouns.md#role-pointers). */

import type { FormInventory } from "../forms/inventory.js";
import { isSharedHUnit, isSharedAdjectivePackage, isScaleShared, verbsOf } from "./ast-walk.js";
import { isClauseAdverb } from "./classify.js";
import { linkerEnglish } from "./linkers.js";
import { type Filler, type Anchor, type Ctx, type OpenClause, isNounSlot, nameKey } from "./resolve.js";
import { wholeStem } from "../forms/word-reads.js";
import { hingeSense } from "./scope.js";
import type { NpCoord, Hosted, RolePart, LexWord, HUnit, Unit, Clause, AnaphorBind, PointerVowel } from "./types.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";

// ── Role pointers (pronouns.md#role-pointers) ──────────────────────────────

/**
 * Who a noun phrase names. A lone join on **-r** that is no blank (`zar vowurol.` *something walks*) names one the
 * speaker leaves unnamed; an `asked` one names no one yet.
 */
function npFiller(coord: NpCoord, asked: boolean): Filler | undefined {
  const words = coord.parts.flatMap((part) => part.items.flatMap((item) => (item.kind === "package" ? [item.package.head] : [])));
  if (words.length === 0) {
    const join = coord.parts[0]?.join;
    return !asked && join?.ending === ENDING.resume ? { words: [join], unnamed: true } : undefined;
  }
  return { words, join: [...coord.parts].reverse().find((part) => part.join)?.join };
}

function hostedFiller(hosted: Hosted | undefined): Filler | undefined {
  if (!hosted) return undefined;
  return { words: [hosted.bound, ...(hosted.boundJoin?.members ?? []).map((member) => member.word)], join: hosted.boundJoin?.join };
}

/** The `/h/` time hinges by gloss sense, as the resolver reads them. */
export const RESOLVE_TIME_HINGES: ReadonlySet<string> = new Set(["until", "by", "before", "after", "while"]);

const STANCE_SKIP = new Set(["evidential", "may", "notional", "mirative"]);

const SLOT_PARTS = new Set<RolePart>([ROLE.subject, ROLE.object, ROLE.extraNoun]);

function isMannerWord(word: LexWord): boolean {
  if (word.pos !== ROLE.adverb) return false;
  if (word.family.kind === "say") return false;
  if (word.family.kind === "x" && word.family.xFamily === "pointer") return false;
  if (word.reading === "restrictor" || word.reading === "joinRelation") return false;
  if (word.family.kind === "number") return false;
  if (isClauseAdverb(word)) return false;
  if (word.overlay?.kind === "clause_hinge" && RESOLVE_TIME_HINGES.has(hingeSense(word.overlay.gloss))) return false;
  return word.family.kind === "content" || word.family.kind === "x";
}

function isStanceWord(word: LexWord): boolean {
  if (word.pos !== ROLE.stance) return false;
  if (word.family.kind === "x" && word.family.xFamily === "holder") return false;
  if (word.overlay && STANCE_SKIP.has(word.overlay.kind)) return false;
  if (word.reading === "sake") return true;
  if (word.overlay?.kind === "cause" || word.overlay?.kind === "clause_hinge") return true;
  if (word.overlay?.kind === "plan" || word.overlay?.kind === "want" || word.overlay?.kind === "decision") return true;
  return word.family.kind === "content";
}

function takeHUnit(unit: HUnit, pred: (word: LexWord) => boolean, words: LexWord[]): void {
  if (pred(unit.word)) words.push(unit.word);
}

function collectHWords(units: Unit[], pred: (word: LexWord) => boolean, words: LexWord[]): void {
  for (const unit of units) {
    if (unit.kind === ROLE.adverb) takeHUnit(unit.unit, pred, words);
    else if (unit.kind === "vp") {
      for (const part of unit.coord.parts) {
        for (const item of part.shared) if (isSharedHUnit(item)) takeHUnit(item, pred, words);
        for (const nested of part.itemUnits ?? []) collectHWords(nested.units, pred, words);
        collectHWords(part.sharedUnits ?? [], pred, words);
      }
    } else if (unit.kind === "np") {
      for (const part of unit.coord.parts) {
        for (const item of part.shared) if (isSharedHUnit(item)) takeHUnit(item, pred, words);
      }
    } else if (unit.kind === "island") collectHWords(unit.island.units, pred, words);
    else if (unit.kind === "hook" && unit.zone) takeHUnit(unit.zone, pred, words);
  }
}

function contentFiller(clause: Clause, pred: (word: LexWord) => boolean): Filler | undefined {
  const words: LexWord[] = [];
  collectHWords(clause.units, pred, words);
  return words.length > 0 ? { words } : undefined;
}

export function isConsequenceLinker(word: LexWord, inventory: FormInventory): boolean {
  const tag = linkerEnglish(word, inventory);
  return tag === "therefore" || tag === "it-follows";
}

/**
 * The anchor of a clause: its verb (or its `/ɡ/` word with no verb) and the overt filler of each
 * role. Doer `/z/`, undergoer `/d/`; the extra party is the verb's unhosted `/b/` or the `/b/` a
 * `/ɡ/` predicate hosts. Content-rule parts harvest manner `/h/` and stance `/th/` words here
 * (role-parts.md#content-of-the-event). `asked`: the clause's joins on **-r** are blanks (`yel zar vowurol.`).
 */
export function anchorOf(clause: Clause, asked: boolean): Anchor | undefined {
  let verb: LexWord | undefined;
  let gPredicate: { word: LexWord; hosted?: Hosted | undefined } | undefined;
  let sharedPredicate: { word: LexWord; hosted?: Hosted | undefined } | undefined;
  const fillers: Anchor["fillers"] = {};
  let unhosted: Filler | undefined;
  clause.units.forEach((unit, index) => {
    switch (unit.kind) {
      case "vp":
        verb ??= verbsOf(unit.coord)[0];
        return;
      case "predicate":
        gPredicate ??= { word: unit.adj.word, hosted: unit.adj.hosted };
        return;
      case "adjectiveCoord": {
        const adj = unit.coord.parts[0]?.items.find((item) => item.kind === "adj");
        if (adj?.kind === "adj") gPredicate ??= { word: adj.adj.word, hosted: adj.adj.hosted };
        return;
      }
      case "np": {
        const filler = npFiller(unit.coord, asked);
        if (!filler) return;
        if (unit.coord.level === ROLE.subject) {
          fillers.subject ??= filler;
          // A join with a shared `/ɡ/` and no verb (`zazawan zalahen zel gamadam`): the `/ɡ/` is the predicate.
          const shared = unit.coord.parts.flatMap((part) => part.shared).find(isSharedAdjectivePackage);
          if (shared && !isScaleShared(shared)) sharedPredicate ??= { word: shared.word, hosted: shared.hosted };
        }
        else if (unit.coord.level === ROLE.object) fillers.object ??= filler;
        else if (clause.units[index - 1]?.kind !== "hook") unhosted ??= filler;
        return;
      }
    }
  });
  gPredicate ??= sharedPredicate;
  const predicate = verb ?? gPredicate?.word;
  if (!predicate) return undefined;
  const extra = verb ? unhosted : hostedFiller(gPredicate?.hosted);
  if (extra) fillers.extraNoun = extra;
  const manner = contentFiller(clause, isMannerWord);
  if (manner) fillers.adverb = manner;
  const stance = contentFiller(clause, isStanceWord);
  if (stance) fillers.stance = stance;
  return { predicate, fillers };
}

/** Who a word refers to: a resume or pointer is its antecedent's referent; a name is the same person each time. */
export function referentKey(ctx: Ctx, word: LexWord, seen = new Set<LexWord>()): string {
  const known = ctx.referents.get(word);
  if (known) return known;
  const bind = ctx.anaphors.find((item) => item.pronoun === word);
  if (bind?.antecedent && !seen.has(word)) {
    seen.add(word);
    return referentKey(ctx, bind.antecedent, seen);
  }
  const family = word.family;
  if (word.ending === ENDING.named || (word.ending === ENDING.resume && family.kind === "content")) {
    return `${word.ending === ENDING.named ? "name" : "the"}:${wholeStem(word, ctx.inventory)}${word.plural ? "+x" : ""}`; // form: the English article of a gloss label, no Ageben form
  }
  return `at:${word.at ?? -1}`;
}

export function fillerKey(ctx: Ctx, filler: Filler): string {
  return filler.words.map((word) => referentKey(ctx, word)).sort().join("&");
}

/** The word a pointer binds: the one filler, or the join that closes a group. */
export function fillerWord(filler: Filler): LexWord {
  return filler.words.length === 1 ? filler.words[0]! : (filler.join ?? filler.words[0]!);
}

function pinPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, filler: Filler | undefined, host: LexWord): void {
  bind.antecedent = filler ? fillerWord(filler) : host;
  // With no filler the pointer is bound to the predicate and names its part of that event; a `g` pointer names the
  // state of the participant it is bound to; `v` names the event itself (role-parts.md#content-of-the-event).
  if (part === ROLE.adjective || (!filler && part !== ROLE.verb)) bind.namesPart = true;
  if (pronoun.ending !== ENDING.resume) ctx.referents.set(pronoun, `${pronoun.ending}:${pronoun.at ?? -1}`);
  else ctx.referents.set(pronoun, filler ? fillerKey(ctx, filler) : `${part}@${host.at ?? -1}`);
}

function resultingState(anchor: Anchor): Filler | undefined {
  return anchor.fillers.object ?? anchor.fillers.subject;
}

/** A `y` content pointer: the current turn's act (`o`), the one before the latest (`a`), else the latest. */
function bindTurnPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel): void {
  if (pointerVowel === VOWEL.back) {
    const head = ctx.currentTurn?.head;
    if (head) pinPointer(ctx, bind, pronoun, part, undefined, head);
    return;
  }
  const latest = ctx.turns.at(-1);
  if (pointerVowel === VOWEL.open) {
    const other = ctx.turns.at(-2);
    if (other) pinPointer(ctx, bind, pronoun, part, undefined, other.head);
    return;
  }
  if (latest) pinPointer(ctx, bind, pronoun, part, undefined, latest.head);
}

/** An `h` or `th` content pointer: the anchor whose slot it fills, or for `u` the latest that leaves it empty. */
function bindSlotContentPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, slot: Extract<RolePart, "adverb" | "stance">, pointerVowel: PointerVowel, open: OpenClause | undefined, earlier: Anchor[]): void {
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === VOWEL.back) {
    anchor = open?.anchor;
    filler = anchor?.fillers[slot];
  } else if (pointerVowel === VOWEL.close) {
    anchor = earlier.find((item) => !item.fillers[slot]);
  } else {
    const filled = earlier.filter((item) => item.fillers[slot]);
    anchor = filled[0];
    if (pointerVowel === VOWEL.open && anchor) {
      const same = fillerKey(ctx, anchor.fillers[slot]!);
      anchor = filled.find((item) => fillerKey(ctx, item.fillers[slot]!) !== same);
      filler = anchor?.fillers[slot];
    } else if (pointerVowel === VOWEL.front) {
      filler = anchor?.fillers[slot];
      if (!anchor) anchor = earlier[0];
    }
  }
  if (!anchor) return;
  if (pointerVowel !== VOWEL.close && pointerVowel !== VOWEL.front && pointerVowel !== VOWEL.back && !filler) return;
  pinPointer(ctx, bind, pronoun, slot, filler, anchor.predicate);
}

/** What a self pointer (`o`) reads: its own clause with the question's blanks in, since it names whoever the answer is (`yel zar dwuzor vayebel.`). */
function ownAnchor(open: OpenClause | undefined): Anchor | undefined {
  return open?.withBlanks ?? open?.anchor;
}

/** A `g` content pointer: an anchor's resulting state. */
function bindStatePointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel, open: OpenClause | undefined, earlier: Anchor[]): void {
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === VOWEL.back) {
    anchor = ownAnchor(open);
    filler = anchor ? resultingState(anchor) : undefined;
  } else if (pointerVowel === VOWEL.close) {
    anchor = earlier.find((item) => !resultingState(item)) ?? earlier[0];
    filler = anchor ? resultingState(anchor) : undefined;
  } else {
    anchor = earlier.find((item) => resultingState(item)) ?? earlier[0];
    filler = anchor ? resultingState(anchor) : undefined;
  }
  if (!anchor) return;
  pinPointer(ctx, bind, pronoun, part, filler, anchor.predicate);
}

/** An `x` content pointer: an anchor's outcome, or the open clause's event where a consequence stands here. */
function bindOutcomePointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel, open: OpenClause | undefined, earlier: Anchor[]): void {
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === VOWEL.back) {
    if (ctx.consequenceHere && open?.anchor) {
      pinPointer(ctx, bind, pronoun, part, undefined, open.anchor.predicate);
      return;
    }
    anchor = open?.anchor;
    filler = anchor?.fillers.joiner;
  } else if (pointerVowel === VOWEL.close) {
    anchor = earlier.find((item) => !item.fillers.joiner);
  } else {
    const filled = earlier.filter((item) => item.fillers.joiner);
    anchor = filled[0];
    if (pointerVowel === VOWEL.open && anchor) {
      const same = fillerKey(ctx, anchor.fillers.joiner!);
      anchor = filled.find((item) => fillerKey(ctx, item.fillers.joiner!) !== same);
    }
    filler = anchor?.fillers.joiner;
  }
  if (!anchor) return;
  if (pointerVowel !== VOWEL.close && !filler) return;
  pinPointer(ctx, bind, pronoun, part, filler, anchor.predicate);
}

/**
 * Content-rule pointers (role-parts.md#content-of-the-event): manner, state, stance, extent, speech move,
 * outcome, and the event itself. Structure decides which words count; the resolver uses no word meanings.
 */
function bindContentPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel): void {
  const open = ctx.clauses.at(-1);
  const earlier = ctx.anchors.slice(0, open?.before ?? ctx.anchors.length).reverse();

  if (part === ROLE.act) {
    bindTurnPointer(ctx, bind, pronoun, part, pointerVowel);
    return;
  }

  if ((part === ROLE.adjective || part === ROLE.nextDescriber) && pointerVowel === VOWEL.open) return;

  if (part === ROLE.adverb || part === ROLE.stance) {
    bindSlotContentPointer(ctx, bind, pronoun, part, pointerVowel, open, earlier);
    return;
  }

  if (part === ROLE.adjective) {
    bindStatePointer(ctx, bind, pronoun, part, pointerVowel, open, earlier);
    return;
  }

  if (part === ROLE.nextDescriber || part === ROLE.verb) {
    let anchor: Anchor | undefined;
    if (pointerVowel === VOWEL.back) anchor = open?.anchor;
    else if (pointerVowel === VOWEL.open) anchor = earlier[1];
    else anchor = earlier[0];
    if (!anchor) return;
    pinPointer(ctx, bind, pronoun, part, undefined, anchor.predicate);
    return;
  }

  if (part === ROLE.joiner) bindOutcomePointer(ctx, bind, pronoun, part, pointerVowel, open, earlier);
}

/**
 * A name's `-x` in a noun role (`zazozonx`): its associates are a group already named in the conversation that holds
 * the name (collectives.md#associate-set-resolution), the latest earlier `a`-joined list with the name among its members,
 * bound by its join word. With none it binds nothing, and who the associates are stays open.
 */
export function bindNamedGroup(ctx: Ctx, word: LexWord): void {
  if (!word.plural || !isNounSlot(word)) return;
  const key = nameKey({ ...word, plural: false });
  if (!key) return;
  const open = ctx.clauses.at(-1);
  const earlier = ctx.anchors.slice(0, open?.before ?? ctx.anchors.length).reverse();
  for (const anchor of earlier) {
    for (const filler of Object.values(anchor.fillers)) {
      const join = filler.join;
      if (join?.family.kind !== "joinMarker" || join.family.series !== SERIES.and || join.family.hook) continue;
      if (!filler.words.some((member) => nameKey({ ...member, plural: false }) === key)) continue;
      ctx.anaphors.push({ pronoun: word, kind: "group", antecedent: join });
      return;
    }
  }
}

export function bindPointer(ctx: Ctx, pronoun: LexWord): void {
  const family = pronoun.family;
  if (family.kind !== "x") return;
  const part = family.part!;
  const pointerVowel: PointerVowel = family.pointerVowel!;
  const bind: AnaphorBind = { pronoun, kind: "pointer", part, pointerVowel };
  ctx.anaphors.push(bind);
  if (!SLOT_PARTS.has(part)) {
    bindContentPointer(ctx, bind, pronoun, part, pointerVowel);
    return;
  }
  const open = ctx.clauses.at(-1);
  const earlier = ctx.anchors.slice(0, open?.before ?? ctx.anchors.length).reverse();
  // The pointer follows whoever last filled that slot.
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === VOWEL.back) {
    anchor = ownAnchor(open);
    filler = anchor?.fillers[part];
    if (filler?.words.includes(pronoun)) {
      bind.ownSlot = true;
      return;
    }
  } else if (pointerVowel === VOWEL.close) {
    // *Something* says nobody either, so whoever it was is that one (`zar vowurol. zwuzur vezuvel.`).
    anchor = earlier.find((item) => !item.fillers[part] || item.fillers[part].unnamed);
  } else {
    const filled = earlier.filter((item) => item.fillers[part]);
    anchor = filled[0];
    if (pointerVowel === VOWEL.open && anchor) {
      const same = fillerKey(ctx, anchor.fillers[part]!);
      anchor = filled.find((item) => fillerKey(ctx, item.fillers[part]!) !== same);
    }
    filler = anchor?.fillers[part];
  }
  if (!anchor) return;
  if (pointerVowel !== VOWEL.close && !filler) return;
  // A new one (**-l**) copies a kind, and *something* names none (pronouns.md#a-new-one).
  if (filler?.unnamed && pronoun.ending === ENDING.concrete) {
    bind.noKind = true;
    return;
  }
  pinPointer(ctx, bind, pronoun, part, filler, anchor.predicate);
}
