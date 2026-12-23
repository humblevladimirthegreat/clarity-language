/**
 * The wizard as an interpreter host (the interpreter plan's host section): `refer` finds a term's entity in the scene,
 * `holds` reads live world state for a question, `handler` runs a verb on a command, `told` does what a statement does
 * in the world, and `accepts` names what the game cannot act on yet. The loop (src/interpret/run.ts) dispatches; this
 * file never walks the parse tree for meaning, only the readings it is handed. What happened, and who knows it, is the
 * log's (memory.ts).
 */
import { assertNever } from "../assert.js";
import type { LexWord, RolePart } from "../parse/types.js";
import { blankSites, isAndList, isEvery, type Answered, type Asking, type Bound, type Held, type Host, type ReferCtx, type Referent, type Refusal, type ClaimRole, type Verdict } from "../interpret/host.js";
import { throughAntecedent } from "../interpret/match.js";
import { defaultVerdict, forceOf } from "../interpret/run.js";
import { whichQuestion } from "../interpret/reply.js";
import type { Match } from "../interpret/ask.js";
import { plain } from "../interpret/standing.js";
import type { TurnReferents } from "../interpret/log.js";
import type { Claim, Frame, Reading, Term } from "../interpret/types.js";
import { capitalize, nameOf, narrate, refuse, remember, speak, speakFixed, traitsOf, viewOf, type Ctx } from "./context.js";
import { greetingDrafts, placeHook } from "./generate.js";
import { abilityOf, canBe, deniedBy, isSo, opposite, qualitiesOf, type Truth } from "./live.js";
import { handlerFor, type Doing } from "./verbs.js";
import { ASKER, heardOf, latestIn, loggedReferent, NARRATOR, placesTold, recallOf, sawAllOf } from "./memory.js";
import { absent, entity, has, heldBy, knownTo, roomOf, sees, setState, visibleTo } from "./world.js";
import type { Entity, EntityId, EntityState, Outcome, Scope, World } from "./types.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";

/** The referent of a command's object whose verb makes it (`construct`): nothing in the scene yet. */
export const UNMADE = "";

/**
 * How many earlier turns of the log are read again with each new one. Chosen from a 240-turn session: a turn takes about
 * 17 ms at 16, however long the session, and 260 ms and growing with no window. Sixteen turns are the player's last five
 * or six lines with what came of them, enough for a short reply or a resume to reach what it means; what happened before
 * them is read from the log's entries (memory.ts).
 */
export const WINDOW = 16;

/** Verbs whose truth is a standing state of the doer (`sleep`, `chair` as *sit*) or of the thing (`door` as *open*, `fire` as *burn*). */
const DOER_STATES: Record<string, EntityState> = { sleep: "asleep", chair: "sitting" };
const THING_STATES: Record<string, EntityState> = { door: "open", fire: "burning" };
/** Verbs of having a thing in hand (`luggage` as *carry*, `hold`). */
const HOLDING = new Set(["luggage", "hold"]);

function contentRoot(word: LexWord): string | undefined {
  return word.family.kind === "content" && word.family.roots.length === 1 ? word.family.roots[0] : undefined;
}

/** Where a thing is, as a hook and a landmark (`al` + its room when it is loose there). */
export function whereIs(world: World, id: EntityId): { hook: string; landmark: EntityId } | undefined {
  const place = entity(world, id).place;
  if (place.rel === "room") return { hook: placeHook("in"), landmark: place.room };
  if (place.rel === "in") return { hook: placeHook("in"), landmark: place.of };
  if (place.rel === "at") return { hook: placeHook("at"), landmark: place.of };
  return { hook: placeHook("for"), landmark: place.by };
}

function placeHolds(world: World, id: EntityId, hook: string, landmark: EntityId): boolean {
  const where = whereIs(world, id);
  if (!where) return false;
  if (where.landmark === landmark) return true;
  // *In the room* also holds of what sits at a table in that room.
  return hook === placeHook("in") && roomOf(world, id) === landmark;
}

/** A pointer word's role (pronouns.md#role-pointers): only the plain `/u e/ -r` pointers are read. */
const POINTER_ROLES: Partial<Record<RolePart, ClaimRole>> = { [ROLE.subject]: ROLE.subject, [ROLE.object]: ROLE.object, [ROLE.extraNoun]: ROLE.extraNoun };

const isPointer = (word: LexWord) => word.family.kind === "x" && word.family.xFamily === "pointer";

function pointerRole(word: LexWord): ClaimRole | undefined {
  if (word.family.kind !== "x" || word.family.reachVowel !== VOWEL.close || word.family.pointerVowel !== VOWEL.front || word.ending !== ENDING.resume) return undefined;
  return word.family.part === undefined ? undefined : POINTER_ROLES[word.family.part];
}

/** Which entity a term means, or why it means none. */
export type Resolution =
  | { ok: true; id: EntityId }
  | { ok: false; reason: "none"; root?: string }
  | { ok: false; reason: "ambiguous"; root: string; candidates: EntityId[] }
  | { ok: false; reason: "nobody"; word: LexWord };

/**
 * Where a term is looked for: who says *I* and *you*, whose view the reach is measured from, and how far it reaches.
 * `saidBy` gives who said a person term that a short reply carries over from the line before it, when not the player.
 */
type Reach = { ctx: Ctx; world: World; speaker: EntityId; listener?: EntityId; viewer: EntityId; scope: Scope; saidBy?: Reading["saidBy"] };

type Person = Extract<Term, { kind: "speaker" | "listener" | "we" }>;

/** Who *I* or *you* is: the player and the one called, but for a term someone else said, who was talking to the player. */
function personOf(term: Person, { saidBy, speaker, listener, world }: Pick<Reach, "saidBy" | "speaker" | "listener" | "world">): EntityId | undefined {
  const by = saidBy?.get(term) ?? ASKER;
  if (term.kind === "listener") return by === ASKER ? listener : world.player;
  return by === ASKER ? speaker : by === NARRATOR ? undefined : by;
}

/** Why the game cannot read a term in a role yet; undefined when it can. */
function unreadable(term: Term): string | undefined {
  switch (term.kind) {
    case "speaker":
    case "listener":
    case "we":
    case "blank":
      return undefined;
    case "thing":
      return term.head.plural ? `a group (${term.head.raw})` : undefined;
    case "pronoun": {
      const word = term.word;
      if (isPointer(word)) return pointerRole(word) ? undefined : `this role pointer (${word.raw})`;
      const to = throughAntecedent(term);
      if (to.kind === "pronoun" && to.sort === "generic" && to.word.plural) return `a group (${to.word.raw})`;
      if (to.kind === "speaker" || to.kind === "listener" || to.kind === "we") return undefined;
      return (to.kind === "thing" ? to.root : contentRoot(word)) ? undefined : `this pronoun (${word.raw})`;
    }
    case "literal":
    case "number":
    case "list":
    case "clause":
    case "quote":
      return `a ${term.kind} in a role`;
    default:
      return assertNever(term, "term");
  }
}

/**
 * Why the game cannot read a term filling a role. In a command the evaluator runs a closed *every K* and an and-list
 * once per member (joins.md#everything-ua, joins.md#and-lists-a): an every is read by its kind, an and-list item by
 * item. Only commands are evaluated, so elsewhere a list stays unread.
 */
function unreadableInRole(term: Term, command: boolean): string | undefined {
  if (command && (isEvery(term) || isAndList(term))) return term.members.map(unreadable).find((why) => why);
  return unreadable(term);
}

/** Every entity in reach of a closed *every K*'s kind, narrowed by its other shared adjectives. */
function everyOf(term: Extract<Term, { kind: "list" }>, reach: Reach): EntityId[] {
  const shared = term.sharedDetails ?? [];
  const kindWord = shared.find((d) => d.values["role"] === "kind")?.words[0];
  const kind = kindWord && contentRoot(kindWord);
  if (!kind) return [];
  const props = shared.filter((d) => d.values["role"] !== "kind").flatMap((d) => d.words).flatMap((w) => contentRoot(w) ?? []);
  return inReach(reach)
    .filter((e) => e.root === kind && props.every((p) => e.props.includes(p) || e.root === p))
    .map((e) => e.id);
}

/** Adjectives on a term that narrow which one it is. */
const adjsOf = (t: Term): LexWord[] => ("details" in t && t.details ? t.details.flatMap((d) => d.words).filter((w) => !!contentRoot(w)) : []);

/** The viewer's room and the rooms its doors lead to: places you can name and go to. */
function roomsInReach(world: World, viewer: EntityId): Entity[] {
  const here = roomOf(world, viewer);
  if (!here) return [];
  const rooms = new Set([here]);
  for (const door of visibleTo(world, viewer)) for (const room of door.joins ?? []) rooms.add(room);
  return [...rooms].map((id) => entity(world, id));
}

function inReach(reach: Reach): Entity[] {
  const self = entity(reach.world, reach.viewer);
  const rooms = roomsInReach(reach.world, reach.viewer);
  const { ctx, world, viewer, scope } = reach;
  const past = scope === "past" ? heardOf(ctx, viewer).map((id) => entity(world, id)) : [];
  const things = scope === "known" || scope === "past" ? knownTo(world, viewer, placesTold(ctx, viewer).keys()) : visibleTo(world, viewer, { hidden: scope === "search" });
  return [...new Map([self, ...things, ...rooms, ...past].map((e) => [e.id, e])).values()];
}

function pick(found: Entity[], root: string, adjs: LexWord[], anyOne: boolean): Resolution {
  let left = found;
  for (const adj of adjs) {
    const prop = contentRoot(adj);
    if (prop) left = left.filter((e) => e.props.includes(prop) || e.root === prop);
  }
  if (left.length === 0) return { ok: false, reason: "none", root };
  // A first mention (**-l**) is any one of its kind; a known one (**-r**) must be the one both mean.
  if (left.length === 1 || anyOne) return { ok: true, id: left[0]!.id };
  return { ok: false, reason: "ambiguous", root, candidates: left.map((e) => e.id) };
}

/** A noun by its root: a name, or a kind used as a title (`yagayun` calls the guard; speech-moves.md#vocative). */
function byRoot(reach: Reach, root: string, named: boolean, adjs: LexWord[], firstMention: boolean): Resolution {
  const found = inReach(reach);
  // A past act may be about any of a kind, so all of them are found (`meant`).
  if (!named) return pick(found.filter((e) => e.root === root), root, adjs, firstMention && reach.scope !== "past");
  const byName = found.filter((e) => e.name === root);
  return pick(byName.length ? byName : found.filter((e) => e.root === root), root, adjs, false);
}

/**
 * Which entity a term means. Start simple: the only one in reach, adjectives narrowing; with several left, the
 * character asks which. *I* and *you* follow the turn; a role pointer reads the latest event with someone in that part.
 */
function resolveTerm(term: Term, reach: Reach): Resolution {
  if (unreadable(term)) return { ok: false, reason: "none" };
  const person = (who: Person, word: LexWord): Resolution => {
    const id = personOf(who, reach);
    return id ? { ok: true, id } : { ok: false, reason: "nobody", word };
  };
  switch (term.kind) {
    case "speaker":
    case "listener":
      return person(term, term.word);
    case "we":
      // No entity is the turn's *we* yet: looked for by its root, as a name in a role.
      return byRoot(reach, contentRoot(term.word)!, true, adjsOf(term), false);
    case "thing":
      return byRoot(reach, term.root, term.named, adjsOf(term), term.head.ending === ENDING.concrete);
    case "pronoun": {
      const word = term.word;
      if (isPointer(word)) {
        const id = latestIn(reach.ctx, pointerRole(word)!);
        return id ? { ok: true, id } : { ok: false, reason: "none" };
      }
      const to = throughAntecedent(term);
      if (to.kind === "speaker" || to.kind === "listener") return person(to, word);
      if (to.kind === "we") return resolveTerm(to, reach);
      const root = to.kind === "thing" ? to.root : contentRoot(word)!;
      // The generic pronoun is looked for as a name, as it was in a role before it was a pronoun of its sort.
      const named = to.kind === "thing" ? to.named : to.kind === "pronoun" && to.sort === "generic";
      // *The bell* is the one said before, with what described it there; an adjective said with it now narrows it too.
      return byRoot(reach, root, named, to === term ? adjsOf(to) : [...adjsOf(to), ...adjsOf(term)], word.ending === ENDING.concrete);
    }
    case "blank":
    case "literal":
    case "number":
    case "list":
    case "clause":
    case "quote":
      return { ok: false, reason: "none" };
    default:
      return assertNever(term, "term");
  }
}

function asReferent(res: Resolution): Referent<EntityId> {
  if (res.ok) return { kind: "one", entity: res.id };
  if (res.reason === "ambiguous") return { kind: "several", entities: res.candidates };
  return { kind: "none" };
}

const callFrames = (reading: Reading): Frame[] => reading.frames.filter((f) => f.family === "call" && f.party);
const placeDetails = (claim: Claim) => claim.details.filter((d) => d.kind === "place" && d.hosted && d.words[0]);

/** The wizard's host. Its `refer` and `accepts` answer at once: the engine checks a scene line with them (engine.ts). */
export type GameHost = Omit<Host<EntityId>, "refer" | "accepts"> & {
  refer: (term: Term, ctx: ReferCtx<EntityId>) => Referent<EntityId>;
  accepts: (reading: Reading) => string[];
  /** Who asks the player about a command or an act that names several: the character commanded, or no one (the narrator). */
  asker: (reading: Reading) => EntityId | undefined;
};

/** How an act went, or the question it asks the player first. */
type Done = Outcome | Asking<EntityId>;

/** Whether the player is the subject: *I*, or in a short reply the *you* of a line said to them (*You see the door*, `deboral.`). */
function playerIsSubject(reading: Reading): boolean {
  const subject = reading.claim.roles.subject;
  if (subject?.kind !== "speaker" && subject?.kind !== "listener") return false;
  const byPlayer = (reading.saidBy?.get(subject) ?? ASKER) === ASKER;
  return byPlayer === (subject.kind === "speaker");
}

/** A statement of the player's own act: *I carry the bell*. */
const isOwnAct = (reading: Reading): boolean => forceOf(reading) === "statement" && !!reading.claim.verb && playerIsSubject(reading);

/** What the player's answers to *which one?* pick, by the role each question was about. */
function picks(answers: readonly Answered<EntityId>[]): Given {
  const out: Given = {};
  for (const { question, answer } of answers) {
    if (question.kind !== "which" || answer.kind !== "which") continue;
    if (question.place) out.place = answer.entity;
    else if (question.role) out[question.role] = answer.entity;
  }
  return out;
}

/** The roles of a command step the evaluator already referred, and its first place detail's landmark when it gave one. */
type Given = Partial<Record<ClaimRole, EntityId>> & { place?: EntityId };

/** The wizard's host over the current turn's context (`ctx()` gives the world and the lines being written). */
export function createGameHost(ctx: () => Ctx): GameHost {
  /** Where a term of `reading` is looked for from `viewer`'s view: speaker is the player, listener the one called. */
  function reachOf(viewer: EntityId, scope: Scope, reading?: Reading): Reach {
    const { world } = ctx();
    return { ctx: ctx(), world, speaker: world.player, ...(world.addressee ? { listener: world.addressee } : {}), viewer, scope, ...(reading?.saidBy ? { saidBy: reading.saidBy } : {}) };
  }

  const resolve = (term: Term, viewer: EntityId, scope: Scope, reading?: Reading): Resolution => resolveTerm(term, reachOf(viewer, scope, reading));

  /** Who a reading's call addresses: the call on it, else the latest call. */
  function callee(reading: Reading): EntityId | undefined {
    const { world } = ctx();
    for (const frame of callFrames(reading)) {
      const res = resolve(frame.party!, world.player, "visible");
      if (res.ok) return res.id;
    }
    return world.addressee;
  }

  /** Apply a reading's calls: the one called becomes the addressee. A call that finds no one is refused. */
  function applyCalls(reading: Reading): Outcome {
    const c = ctx();
    for (const frame of callFrames(reading)) {
      const res = resolve(frame.party!, c.world.player, "visible");
      if (!res.ok) return unresolved(c, res, undefined);
      if (res.id === c.world.player) return refuse(c, "You call your own name. No one else answers.");
      c.world.addressee = res.id;
    }
    return "ok";
  }

  /** A talking character the player can address now, or the refusal that says why not. */
  function listener(c: Ctx): { id: EntityId } | { reason: string } {
    const id = c.world.addressee;
    if (!id || !sees(c.world, c.world.player, id)) return { reason: refuseWith(c, "No one is listening. Call someone first.") };
    if (has(c.world, id, "asleep")) return { reason: refuseWith(c, `${capitalize(nameOf(c, id))} is asleep. Call them to wake them.`) };
    if (!entity(c.world, id).talks) return { reason: refuseWith(c, `${capitalize(nameOf(c, id))} cannot answer.`) };
    return { id };
  }

  function respondToCall(c: Ctx, id: EntityId): void {
    const e = entity(c.world, id);
    if (e.talks) {
      if (has(c.world, id, "asleep")) {
        setState(c.world, id, "asleep", false);
        narrate(c, `${capitalize(nameOf(c, id))} wakes up.`);
      }
      if (e.name) speak(c, id, greetingDrafts(c.gen, e.name));
    } else if (traitsOf(c, id).animate) {
      narrate(c, `${capitalize(nameOf(c, id))} looks up at you.`);
    } else {
      narrate(c, `${capitalize(nameOf(c, id))} waits for your word.`);
    }
  }

  /** Whether live state decides a claim's verb: how the doer or the thing is now, or what the doer sees or has. */
  function isLive(claim: Claim, asked: (role: ClaimRole) => boolean = () => false): boolean {
    const verb = claim.verb;
    if (verb?.kind !== "thing") return true;
    const concrete = ctx().lex.concrete(verb.root);
    const names = (role: ClaimRole) => !!claim.roles[role] && !asked(role);
    if (abilityOf(verb) !== undefined) return true;
    // *There is a dog*; the concrete sense is the act of standing.
    if (concrete === "stand") return verb.head.ending === ENDING.abstract && names(ROLE.subject);
    if (DOER_STATES[concrete]) return true;
    // *Is the box open?* asks how it is; *Did the guard open the box?* asks what the guard did.
    if (THING_STATES[concrete]) return !claim.roles.subject && names(ROLE.object);
    if (HOLDING.has(concrete)) return names(ROLE.object) && (names(ROLE.subject) || !claim.roles.subject);
    return concrete === "eye" && names(ROLE.subject) && names(ROLE.object);
  }

  /**
   * The turns `who` has that say what a reading asks about a past act, from anyone but the player. All of them are over,
   * so *already* on the question asks nothing more (already-still-yet.md#stage-of-change).
   */
  function acts(c: Ctx, reading: Reading, who: EntityId): Match[] {
    const frames = reading.frames.filter((f) => !(f.family === "phase" && f.values["gloss"] === "already"));
    return recallOf(c, { ...reading, frames }, who, (term) => meant(term, reading, who)).filter(plain);
  }

  /** Every entity a term of a past act may mean to `who`. */
  function meant(term: Term, reading: Reading, who: EntityId): EntityId[] {
    const res = resolve(term, who, "past", reading);
    return res.ok ? [res.id] : res.reason === "ambiguous" ? res.candidates : [];
  }

  /**
   * Whether an act happened, as `who` has it in the log. No memory of it is a *no* only from someone who sees the doer now
   * (or is the doer) and saw everything the doer did; anyone else can't say.
   */
  function happened(c: Ctx, reading: Reading, who: EntityId): Truth {
    const { claim } = reading;
    if (acts(c, reading, who).length) return "yes";
    const verb = claim.verb as Extract<Term, { kind: "thing" }>;
    // Only an act with a handler is ever reported, and a report says nothing of how it was done.
    if (!handlerFor(c, verb.root) || verb.details.length || claim.details.length > placeDetails(claim).length) return "unknown";
    const doers = claim.roles.subject ? meant(claim.roles.subject, reading, who) : [];
    return doers.length && doers.every((doer) => sees(c.world, who, doer) && sawAllOf(c, who, doer)) ? "no" : "unknown";
  }

  /** Whether a claim holds, as `answerer` knows the world. */
  function truth(c: Ctx, reading: Reading, bound: Bound<EntityId>, answerer: EntityId): Truth {
    const { world, lex } = c;
    const { claim } = reading;
    const denied = deniedBy(claim.verb);
    if (denied) return opposite(truth(c, { ...reading, claim: { ...claim, verb: denied } }, bound, answerer));
    if (!isLive(claim)) return happened(c, reading, answerer);
    const subject = bound.subject;
    if (subject && subject.kind !== "one") return subject.kind === "none" && !claim.verb ? "no" : "unknown";
    const id = subject?.kind === "one" ? subject.entity : undefined;
    if (id) {
      for (const quality of qualitiesOf(claim)) {
        const said = isSo(c, id, quality);
        if (said !== "yes") return said;
      }
      for (const place of placeDetails(claim)) {
        const landmark = resolve(place.hosted!, answerer, "known", reading);
        if (!landmark.ok || !placeHolds(world, id, place.words[0]!.raw, landmark.id)) return "no";
      }
    }
    const verb = claim.verb;
    if (!verb || verb.kind !== "thing") return id ? "yes" : "unknown";
    const concrete = lex.concrete(verb.root);
    const object = bound.object;
    if (object?.kind === "several") return "unknown";
    if (object?.kind === "none") return "no";
    const thing = object?.kind === "one" ? object.entity : undefined;
    if (abilityOf(verb) !== undefined) return canBe(c, verb, id, thing);
    if (concrete === "stand" && id) return absent(world, id) ? "no" : "yes";
    const doerState = DOER_STATES[concrete];
    if (doerState && id) return has(world, id, doerState) ? "yes" : "no";
    const thingState = THING_STATES[concrete];
    if (thingState && thing) return has(world, thing, thingState) ? "yes" : "no";
    if (concrete === "eye" && id && thing) return visibleTo(world, id).some((e) => e.id === thing) ? "yes" : "no";
    if (HOLDING.has(concrete) && thing) return (id ? heldBy(world, id).some((e) => e.id === thing) : entity(world, thing).place.rel === "held") ? "yes" : "no";
    return "unknown";
  }

  function boundFrom(reading: Reading, viewer: EntityId): Bound<EntityId> {
    const out: Bound<EntityId> = {};
    for (const role of CLAIM_ROLES) {
      const term = reading.claim.roles[role];
      if (term && term.kind !== "blank") out[role] = asReferent(resolve(term, viewer, "known", reading));
    }
    return out;
  }

  /**
   * Resolve the rest of the clause from the actor's view and run the verb's handler. `given` holds the roles the
   * evaluator already referred (a member of an *every* or an and-list, a role pointing back), and the first place
   * detail's landmark when it gave one (`given.place`): those are not resolved again. A term that means several asks the
   * player which. `agree` runs once every term is found, before the act.
   */
  function doVerb(c: Ctx, reading: Reading, actor: EntityId | undefined, { forced, given = {}, agree }: { forced?: EntityId; given?: Given; agree?: () => void } = {}): Done {
    const { world } = c;
    const verb = reading.claim.verb;
    if (!verb || verb.kind !== "thing") return refuse(c, "Say what to do with a verb.");
    const handler = handlerFor(c, verb.root)!;
    if (handler.spell && actor && actor !== world.player) return refuse(c, "Only you can work magic.");
    if (!actor && !handler.selfPatient) return refuse(c, "Someone has to do that.");
    const asker = actor && actor !== world.player && entity(world, actor).talks ? actor : undefined;
    const viewer = actor ?? world.player;
    const find = (term: Term | undefined, scope: Scope, role: ClaimRole, known?: EntityId, place = false): { ok: true; id: EntityId | undefined } | { ok: false; outcome: Done } => {
      if (!term) return { ok: true as const, id: undefined };
      if (known !== undefined && known !== UNMADE) return { ok: true as const, id: known };
      if (term.kind === "blank") return { ok: false as const, outcome: refuse(c, "A blank belongs in a question.") };
      const res = resolve(term, viewer, scope, reading);
      if (res.ok) return { ok: true, id: res.id };
      return { ok: false, outcome: res.reason === "ambiguous" ? { ok: false, ask: whichQuestion(role, res.candidates, { place }) } : unresolved(c, res, asker) };
    };
    const { roles } = reading.claim;
    const patient = forced ? { ok: true as const, id: forced } : handler.patientScope === "create" ? { ok: true as const, id: undefined } : find(roles.object, handler.patientScope ?? "visible", ROLE.object, given.object);
    if (!patient.ok) return patient.outcome;
    const recipient = find(roles.extraNoun, "visible", ROLE.extraNoun, given.extraNoun);
    if (!recipient.ok) return recipient.outcome;
    const first = placeDetails(reading.claim)[0];
    const landmark = find(first?.hosted, "visible", ROLE.extraNoun, given.place, true);
    if (!landmark.ok) return landmark.outcome;
    agree?.();
    if (handler.needsPatient && !patient.id && handler.patientScope !== "create") {
      return refuse(c, `${capitalize(handler.english[0])} what? Name it as the object, with \`/d/\`.`);
    }
    remember(c, [patient.id, recipient.id, landmark.id].filter((id): id is EntityId => !!id));
    const doing: Doing = {
      ctx: c,
      reading,
      verb: verb.root,
      ...(actor ? { actor } : {}),
      ...(patient.id ? { patient: patient.id } : {}),
      ...(recipient.id ? { recipient: recipient.id } : {}),
      ...(first && landmark.id ? { place: { hook: first.words[0]!.raw, landmark: landmark.id } } : {}),
    };
    return handler.run(doing);
  }

  function prohibit(c: Ctx, reading: Reading, actor: EntityId): Outcome {
    const verb = reading.claim.verb?.kind === "thing" ? c.lex.concrete(reading.claim.verb.root) : "";
    const state = verb === "sleep" ? "asleep" : verb === "chair" ? "sitting" : undefined;
    if (state && has(c.world, actor, state)) {
      setState(c.world, actor, state, false);
      narrate(c, `${capitalize(nameOf(c, actor))} stops.`);
    } else if (entity(c.world, actor).talks) {
      speakFixed(c, actor, "sure");
    } else {
      narrate(c, `${capitalize(nameOf(c, actor))} stays as it is.`);
    }
    return "ok";
  }

  /** A command or prohibition to the one called. `sentence` holds the turn's calls: `reading`, or the sentence whose clause join it is a member of. */
  function command(c: Ctx, reading: Reading, sentence: Reading, prohibition: boolean, z: EntityId | undefined, given: Given = {}): Done {
    const { world } = c;
    if (applyCalls(sentence) === "refused") return "refused";
    const actor = world.addressee;
    if (!actor || !sees(world, world.player, actor)) return refuse(c, "No one is listening. Call someone first.");
    if (z !== undefined && z !== actor) return refuse(c, "A command goes to the one you called.");
    const verb = reading.claim.verb as Extract<Term, { kind: "thing" }>;
    const handler = handlerFor(c, verb.root)!;
    const e = entity(world, actor);
    const name = capitalize(nameOf(c, actor));
    if (has(world, actor, "asleep")) return refuse(c, `${name} is asleep. Call them to wake them.`);
    if (prohibition) return prohibit(c, reading, actor);
    if (e.talks) {
      if (handler.spell) return refuse(c, `${name} cannot work magic. Only you can.`, actor);
      return doVerb(c, reading, actor, { given, agree: () => void speakFixed(c, actor, "sure") });
    }
    const traits = traitsOf(c, actor);
    if (traits.animate) {
      if (!traits.obeys) return refuse(c, `${name} ignores you.`);
      if (!handler.creature) return refuse(c, `${name} cannot do that.`);
      return doVerb(c, reading, actor, { given });
    }
    if (handler.selfPatient && !reading.claim.roles.object) return doVerb(c, reading, undefined, { forced: actor, given });
    return refuse(c, `${name} cannot do that.`);
  }

  /** A statement: a call wakes the one called; *I do X* does it; anything else the one called confirms or denies. */
  function state(c: Ctx, reading: Reading, answers: readonly Answered<EntityId>[]): Done {
    const { world } = c;
    const { claim } = reading;
    const bodyless = !claim.verb && !Object.keys(claim.roles).length && !claim.predicate.length && !claim.details.length;
    if (applyCalls(reading) === "refused") return "refused";
    if (bodyless) {
      if (callFrames(reading).length) {
        respondToCall(c, world.addressee!);
        return "ok";
      }
      const who = world.addressee && sees(world, world.player, world.addressee) ? world.addressee : undefined;
      narrate(c, who ? `${capitalize(nameOf(c, who))} waits.` : "Nothing happens.");
      return "ok";
    }
    if (claim.verb?.kind === "blank") return refuse(c, "A blank belongs in a question.");
    if (isOwnAct(reading)) return doVerb(c, reading, world.player, { given: picks(answers) });
    if (claim.verb && !claim.roles.subject) return refuse(c, "Nothing happens: the sentence names no one who does it. Say who acts, or call someone and command them.");
    const who = world.addressee && sees(world, world.player, world.addressee) && entity(world, world.addressee).talks && !has(world, world.addressee, "asleep") ? world.addressee : undefined;
    if (!who) {
      narrate(c, "You say it aloud. Nothing changes.");
      return "ok";
    }
    const said = truth(c, reading, boundFrom(reading, who), who);
    if (said === "unknown") return refuse(c, `${capitalize(nameOf(c, who))} cannot say.`, who);
    speakFixed(c, who, said === "yes" ? "yes" : "no", { roles: {}, named: [] });
    return "ok";
  }

  /** Where a thing is, as `who` knows it: as it is, when they see it or the scene says they know; else as they were last told. */
  function placeKnown(c: Ctx, who: EntityId, id: EntityId): EntityId | undefined {
    const { world } = c;
    if (sees(world, who, id) || (entity(world, who).knows ?? []).includes(id)) return whereIs(world, id)?.landmark;
    return placesTold(c, who).get(id);
  }

  /** Who a live *who?* means: whoever is in that state, or has the thing, as far as `who` sees. */
  function liveDoer(c: Ctx, concrete: string, thing: EntityId | undefined, who: EntityId): EntityId | undefined {
    const { world } = c;
    const state = DOER_STATES[concrete];
    if (state) return Object.values(world.entities).find((e) => e.state.includes(state) && sees(world, who, e.id))?.id;
    const place = HOLDING.has(concrete) && thing ? entity(world, thing).place : undefined;
    return place?.rel === "held" && sees(world, who, thing!) ? place.by : undefined;
  }

  /**
   * What the one asked knows of a question: live state, or for a past act the log. Fill answers are noun leaves keyed by
   * blank site. What the answer is about is kept on the turn (`Ctx.about`), so the log takes it with the answer.
   */
  function holds(claim: Claim, bound: Bound<EntityId>, question: Reading): Held[] {
    const c = ctx();
    const { world } = c;
    const answerer = world.addressee;
    if (!answerer) return [];
    const id = bound.subject?.kind === "one" ? bound.subject.entity : undefined;
    if (id) remember(c, [id]);
    const roles: TurnReferents["roles"] = {};
    for (const role of CLAIM_ROLES) {
      const to = bound[role];
      if (to?.kind === "one") roles[role] = to.entity;
    }
    const source = nameOf(c, answerer);
    const answered = () => c.about.set(question, { roles, named: Object.values(roles) });
    const sites = blankSites(claim);
    if (!sites.length) {
      const said = truth(c, question, bound, answerer);
      if (said === "unknown") return [];
      answered();
      return [{ holds: said === "yes", source }];
    }
    const view = viewOf(c, { speaker: answerer, listener: world.player });
    const answers: NonNullable<Held["answers"]> = {};
    const answer = (at: string, role: ClaimRole | "place", to: EntityId | undefined) => {
      if (!to) return;
      answers[at] = { leaf: c.gen.mention(world, to, role === "place" ? ROLE.extraNoun : role, view), english: nameOf(c, to, view) };
      roles[role] = to;
    };
    const verb = claim.verb?.kind === "thing" ? c.lex.concrete(claim.verb.root) : undefined;
    const thing = bound.object?.kind === "one" ? bound.object.entity : undefined;
    const isBlank = (role: ClaimRole) => claim.roles[role]?.kind === "blank";
    const live = isLive(claim, isBlank);
    // The latest act that fits, for each blank it fills.
    const past = live ? [] : acts(c, question, answerer);
    const lastIn = (role: ClaimRole | "place") => past.findLast((m) => m.entry?.referents?.roles[role])?.entry?.referents?.roles[role];
    for (const site of sites) {
      if (site.detail && site.at.endsWith("/hosted")) {
        // Where? (fill-ask-jobs.md#where)
        if (!live) {
          const at = lastIn("place");
          // The landmark of an act (*went to the chair*) is not where its doer is, so it is answered but not logged as that.
          if (at) answers[site.at] = { leaf: c.gen.mention(world, at, ROLE.extraNoun, view), english: nameOf(c, at, view) };
        } else if (id) answer(site.at, "place", placeKnown(c, answerer, id));
        continue;
      }
      const role = CLAIM_ROLES.find((r) => site.at === memberText("form.roleLetter", r));
      if (!role || !verb) continue;
      // Who? (`zar`), what? (`dar`), to whom? (`bar`)
      let now: EntityId | undefined;
      if (role === ROLE.subject) now = liveDoer(c, verb, thing, answerer);
      else if (role === ROLE.object && id) now = (verb === "eye" ? visibleTo(world, id) : verb && HOLDING.has(verb) ? heldBy(world, id) : [])[0]?.id;
      answer(site.at, role, now ?? lastIn(role));
    }
    if (!Object.keys(answers).length) return [];
    answered();
    return [{ holds: true, source, answers }];
  }

  /** Parts of a reading the game cannot act on yet. */
  function accepts(reading: Reading): string[] {
    const c = ctx();
    const out: string[] = [];
    const { claim } = reading;
    const isCommand = forceOf(reading) === "command";
    for (const role of CLAIM_ROLES) {
      const term = claim.roles[role];
      const why = term && unreadableInRole(term, isCommand);
      if (why) out.push(why);
    }
    // The first place detail's landmark runs per member as a role does (the evaluator's `eachRoles`); the others do not.
    const places = placeDetails(claim).map((d) => d.hosted);
    for (const [i, term] of [...claim.predicate, ...places].entries()) {
      if (!term) continue;
      const why = i === claim.predicate.length ? unreadableInRole(term, isCommand) : unreadable(term);
      if (why) out.push(why);
    }
    // A command's clause join is the evaluator's (`xan`, `xen`): the loop names a join it cannot run. Other joins are not read.
    if (claim.clauses && forceOf(reading) !== "command") out.push("a clause join");
    const force = reading.frames.find((f) => f.family === "force")?.values["series"];
    const verb = claim.verb;
    if ((!force || force === SERIES.and) && verb?.kind === "thing" && playerIsSubject(reading) && !handlerFor(c, verb.root)) {
      out.push(`the verb ${verb.head.raw}`);
    }
    return out;
  }

  return {
    window: WINDOW,
    refer(term, site) {
      const c = ctx();
      const { world } = c;
      if (site.side) {
        // A turn the game wrote says itself what its words stand for.
        const logged = site.side === "target" && site.entry ? loggedReferent(site.entry, site.reading, term) : undefined;
        if (logged) return { kind: "one", entity: logged };
        const viewer = site.side === "query" ? (world.addressee ?? world.player) : world.player;
        return asReferent(resolve(term, viewer, "known", site.reading));
      }
      const reading = site.reading;
      const called = site.sentence ?? reading;
      // The player's own act is looked at from where they stand, whoever they last called.
      const viewer = reading && isOwnAct(reading) ? world.player : ((called && callee(called)) ?? world.player);
      let scope: Scope = "visible";
      if (site.role === ROLE.object && reading?.claim.verb?.kind === "thing") {
        const patientScope = handlerFor(c, reading.claim.verb.root)?.patientScope;
        if (patientScope === "create") return { kind: "one", entity: UNMADE };
        if (patientScope) scope = patientScope;
      }
      if (isEvery(term)) {
        const ids = everyOf(term, reachOf(viewer, scope, reading));
        return ids.length > 1 ? { kind: "several", entities: ids } : ids[0] ? { kind: "one", entity: ids[0] } : { kind: "none" };
      }
      return asReferent(resolve(term, viewer, scope, reading));
    },
    holds,
    handler(root) {
      if (!handlerFor(ctx(), root)) return undefined;
      return (action) => {
        // The evaluator refers every role, so the place is all the game asks about: its answer is the landmark.
        const place = action.answer?.kind === "which" ? action.answer.entity : action.place;
        const given: Given = { ...action.roles, ...(place !== undefined ? { place } : {}) };
        const out = command(ctx(), action.reading, action.sentence, action.prohibition, action.roles.subject, given);
        if (typeof out === "object") return out;
        return out === "ok" ? { ok: true } : { ok: false, reason: out };
      };
    },
    told(reading, _session, answers) {
      const out = state(ctx(), reading, answers);
      if (typeof out === "object") return out;
      return out === "ok" ? [] : ({ ok: false, reason: out } satisfies Refusal);
    },
    verdict(question, _matches, held): Verdict {
      const c = ctx();
      const found = listener(c);
      if ("reason" in found) return { kind: "refused", reason: found.reason };
      // What the character knows decides (`holds`). For the rest only what they have from someone else counts, whether or not
      // it is still in the log's window, so not the loop's matches (wizard-game.md#conversation). A blank no one could
      // fill stays open: a term of someone else's line would answer it with that line's *I* and *you*.
      if (held.length || blankSites(question.claim).length) return defaultVerdict(question, [], held);
      return defaultVerdict(question, acts(c, question, found.id), []);
    },
    accepts,
    asker(reading) {
      const { world } = ctx();
      const id = isOwnAct(reading) ? undefined : callee(reading);
      return id && sees(world, world.player, id) && entity(world, id).talks && !has(world, id, "asleep") ? id : undefined;
    },
  };
}

function refuseWith(c: Ctx, english: string): string {
  refuse(c, english);
  return english;
}

/** A resolution that failed: say why. An act that means several asks which instead (`doVerb`). */
function unresolved(c: Ctx, res: Exclude<Resolution, { ok: true }>, asker: EntityId | undefined): Outcome {
  if (res.reason === "ambiguous") {
    return refuse(c, `There is more than one ${c.gen.nounEnglish(res.root)} here. Call one with a word that describes it.`);
  }
  if (res.reason === "nobody") return refuse(c, "No one is listening to be *you*. Call someone first.");
  const what = res.root ? c.gen.nounEnglish(res.root) : "one";
  return refuse(c, asker ? `${capitalize(nameOf(c, asker))} knows of no ${what} here.` : `There is no ${what} here.`, asker);
}

