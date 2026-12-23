/**
 * What happened, and who knows it (wizard-game.md#log): the game's side of the conversation's log. An event is a turn the
 * narrator says, its report line, and a character's answer is a turn of theirs; each carries who has it (`witnesses`) and
 * what its words stand for (`referents`). The game keeps no other list of events: what was said before, what a role
 * pointer reaches, what someone did and what a character knows are all read here, from the log and its views.
 *
 * Nothing here depends on the log's window: a turn's witnesses and referents stay on its entry, and `recall` reads each
 * turn alone.
 */
import { invariant } from "../assert.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import type { Host } from "../interpret/host.js";
import { appendTurn, type Log, type LogEntry, type Turn, type TurnReferents } from "../interpret/log.js";
import { throughAntecedent } from "../interpret/steps.js";
import type { Match } from "../interpret/ask.js";
import type { ClaimRole, Detail, Reading, Term } from "../interpret/types.js";
import { recall, view } from "../interpret/view.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Ctx } from "./context.js";
import { placeHook } from "./generate.js";
import type { Act, EntityId, World } from "./types.js";
import { absent, entity, has, isRoom, sees, traits } from "./world.js";

/** The log speaker who asks: the one the engine's session speaks as. */
export const ASKER = "player";
/** The log speaker who reports what happens. */
export const NARRATOR = "narrator";

/** A turn the game adds to the log once the player's own turn is over; the log gives it its `at`. */
export type Told = Omit<Turn, "at">;

/** The log with the game's own turns added. The game writes them, so one the log cannot take is a bug. */
export function addTurns(log: Log, told: readonly Told[], tables: ClassifyTables): Log {
  return told.reduce((had, turn) => {
    const next = appendTurn(had, { ...turn, at: (had.entries.at(-1)?.at ?? -1) + 1 }, tables);
    const refused = next.rejected[had.rejected.length];
    invariant(!refused, () => `the log refused the game's own line «${turn.text}»: ${refused!.error}`);
    return next;
  }, log);
}

/** `had` with the entities `named` brings up too. */
export const naming = (named: readonly EntityId[], had: TurnReferents = { roles: {}, named: [] }): TurnReferents => ({ ...had, named: [...new Set([...had.named, ...named])] });

/**
 * What a turn's lines add to the log, in the order they are shown. The entities only the player's own words or a line
 * that is no event named go on the last of them; with none, they are `named`, for the player's own turn.
 */
export function takeTold(ctx: Ctx): { told: Told[]; named: EntityId[] } {
  const told = ctx.lines.flatMap((line) => ctx.told.get(line) ?? []);
  const named = ctx.named.splice(0);
  ctx.told.clear();
  const last = told.pop();
  return last ? { told: [...told, { ...last, referents: naming(named, last.referents) }], named: [] } : { told: [], named };
}

/** The log as the turn being played sees it: what is logged, then the lines still to be logged, unread. */
export function logOf(ctx: Ctx): Log {
  const log = ctx.logged();
  const waiting = [...ctx.held, ...ctx.told.values()];
  if (!waiting.length) return log;
  const at = (log.entries.at(-1)?.at ?? -1) + 1;
  return { ...log, entries: [...log.entries, ...waiting.map((turn, i): LogEntry => ({ ...turn, at: at + i, readings: [] }))] };
}

/** Every entity named so far: a later mention resumes it with **-r**. */
export function mentioned(ctx: Ctx): Set<EntityId> {
  return new Set([...logOf(ctx).entries.flatMap((e) => e.referents?.named ?? []), ...ctx.named]);
}

/** Who sees `id` now and would know of it later: each talking character in play who is awake, the player among them. */
export function onlookers(world: World, id: EntityId | undefined): EntityId[] {
  if (id === undefined) return [];
  return Object.values(world.entities)
    .filter((e) => e.talks && !absent(world, e.id) && !has(world, e.id, "asleep") && sees(world, e.id, id))
    .map((e) => e.id);
}

/**
 * An event as a turn. It is seen by its doer and whoever sees them (with no doer, the thing it happened to), and by
 * `also`: those in the room the doer left.
 */
export function eventTurn(world: World, act: Act, text: string, named: EntityId[], also: readonly EntityId[] = []): Told {
  const saw = new Set([...(act.agent ? [act.agent] : []), ...onlookers(world, act.agent ?? act.patient), ...also]);
  return {
    speaker: NARRATOR,
    text,
    witnesses: [...saw].map((party) => ({ party, how: "saw" })),
    referents: {
      roles: {
        ...(act.agent ? { [ROLE.subject]: act.agent } : {}),
        ...(act.patient ? { [ROLE.object]: act.patient } : {}),
        ...(act.recipient ? { [ROLE.extraNoun]: act.recipient } : {}),
        ...(act.place ? { place: act.place.landmark } : {}),
      },
      named,
    },
  };
}

/** A character's answer as a turn, heard by the player and whoever else is there. */
export function answerTurn(world: World, who: EntityId, text: string, referents: TurnReferents): Told {
  const heard = new Set([world.player, ...onlookers(world, who)]);
  heard.delete(who);
  return { speaker: who, text, witnesses: [...heard].map((party) => ({ party, how: "heard" })), referents };
}

/** The turns `who` has from someone other than the player, whose own claim is no evidence for a character. */
const turnsOf = (ctx: Ctx, who: EntityId) => {
  const log = logOf(ctx);
  const mine = view(log, who);
  return { log, mine: { ...mine, entries: mine.entries.filter((e) => log.entries[e.turn]!.speaker !== ASKER) } };
};

/** The entities the turns `who` has bring up, gone ones among them. */
export function heardOf(ctx: Ctx, who: EntityId): EntityId[] {
  const { log, mine } = turnsOf(ctx, who);
  return [...new Set(mine.entries.flatMap((e) => log.entries[e.turn]!.referents?.named ?? []))];
}

/** Where `who` was last told each thing is: a character's answer to *where?*, never an event nor their own word. */
export function placesTold(ctx: Ctx, who: EntityId): Map<EntityId, EntityId> {
  const { log, mine } = turnsOf(ctx, who);
  const out = new Map<EntityId, EntityId>();
  for (const { turn } of mine.entries) {
    const { speaker, referents } = log.entries[turn]!;
    const thing = referents?.roles[ROLE.subject];
    if (speaker !== NARRATOR && speaker !== who && thing && referents.roles.place) out.set(thing, referents.roles.place);
  }
  return out;
}

/** Where a thing is, as a hook and a landmark (`al` + its room when it is loose there). */
export function whereIs(world: World, id: EntityId): { hook: string; landmark: EntityId } {
  const place = entity(world, id).place;
  if (place.rel === "room") return { hook: placeHook("in"), landmark: place.room };
  if (place.rel === "in") return { hook: placeHook("in"), landmark: place.of };
  if (place.rel === "at") return { hook: placeHook("at"), landmark: place.of };
  return { hook: placeHook("for"), landmark: place.by };
}

/** Where a thing is, as `who` knows it: as it is, when they see it or the scene says they know; else as they were last told. */
export function placeKnown(ctx: Ctx, who: EntityId, id: EntityId): { hook: string; landmark: EntityId } | undefined {
  const { world, lex } = ctx;
  if (sees(world, who, id) || (entity(world, who).knows ?? []).includes(id)) return whereIs(world, id);
  const landmark = placesTold(ctx, who).get(id);
  if (landmark === undefined) return undefined;
  const { container, animate } = traits(world, landmark, lex);
  return { hook: placeHook(container || isRoom(entity(world, landmark)) ? "in" : animate ? "for" : "at"), landmark };
}

/** Whether `who` knows where a thing is without seeing it: the scene says so, or someone told them. */
export function knowsPlaceOf(ctx: Ctx, who: EntityId, id: EntityId): boolean {
  return (entity(ctx.world, who).knows ?? []).includes(id) || placesTold(ctx, who).has(id);
}

/** The latest event with someone in `role`: what a role pointer reaches. */
export function latestIn(ctx: Ctx, role: ClaimRole): EntityId | undefined {
  return logOf(ctx).entries.findLast((e) => e.speaker === NARRATOR && e.referents?.roles[role])?.referents?.roles[role];
}

/** Whether `who` saw every event `doer` did, so an act they have no memory of did not happen. */
export function sawAllOf(ctx: Ctx, who: EntityId, doer: EntityId): boolean {
  return logOf(ctx).entries.every((e) => e.speaker !== NARRATOR || e.referents?.roles[ROLE.subject] !== doer || !!e.witnesses?.some((w) => w.party === who));
}

const firstPlaceOf = (details: readonly Detail[]): Detail | undefined => details.find((d) => d.kind === "place" && d.hosted && d.words[0]);

/** The entity a logged term stands for, by the role it fills; undefined when the turn's referents do not say. */
export function loggedReferent(entry: LogEntry, reading: Reading | undefined, term: Term): EntityId | undefined {
  const claim = reading?.claim;
  const roles = entry.referents?.roles;
  if (!claim || !roles) return undefined;
  const is = (t: Term | undefined) => !!t && throughAntecedent(t) === throughAntecedent(term);
  const role = CLAIM_ROLES.find((r) => is(claim.roles[r]));
  if (role) return roles[role];
  return is(firstPlaceOf(claim.details)?.hosted) ? roles.place : undefined;
}

/**
 * The turns `who` has that say what `question` asks, in log order, a turn of the player's never among them. `meant` gives
 * every entity a term may mean, gone ones included: a turn fits when what it is about is one of them. The adjectives
 * that told them apart are then left out of the match, since a report line names a thing without them.
 */
export function recallOf(ctx: Ctx, question: Reading, who: EntityId, meant: (term: Term) => EntityId[]): Match[] {
  const { log, mine } = turnsOf(ctx, who);
  const asked = new Map<Term, { key: string; ids: Set<EntityId> }>();
  const bare = (term: Term, key: string): Term => {
    if (term.kind === "blank") return term;
    const to = throughAntecedent(term);
    const plain = "details" in to ? { ...to, details: [] } : { ...to };
    asked.set(plain, { key: `asked:${key}`, ids: new Set(meant(term)) });
    return plain;
  };
  const { claim } = question;
  const place = firstPlaceOf(claim.details);
  const roles = Object.fromEntries(CLAIM_ROLES.flatMap((role) => (claim.roles[role] ? [[role, bare(claim.roles[role], role)]] : []))) as typeof claim.roles;
  const details = claim.details.map((d) => (d === place ? { ...d, hosted: bare(d.hosted!, "place") } : d));
  const host: Host<EntityId> = {
    referent(term, side, site) {
      if (side === "query") return asked.get(term)?.key;
      const id = site.entry && loggedReferent(site.entry, site.reading, term);
      if (id === undefined) return undefined;
      const claimed = site.reading!.claim;
      const at = CLAIM_ROLES.find((r) => claimed.roles[r] && throughAntecedent(claimed.roles[r]) === term) ?? "place";
      const want = [...asked.values()].find((a) => a.key === `asked:${at}`);
      return want?.ids.has(id) ? want.key : id;
    },
  };
  return recall({ ...question, claim: { ...claim, roles, details } }, mine, log, ctx.tables, host);
}
