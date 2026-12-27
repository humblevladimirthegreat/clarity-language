/**
 * One turn: parse, resolve, apply. A sentence that does not parse gets a recast when a near form exists;
 * one that parses but has no handler (or uses grammar the engine cannot read yet) says so in the game's
 * voice; a character who cannot act says so in character. The three failures always look different.
 */
import { pronounRoot } from "../parse/pronoun-parts.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ConstructionError } from "../parse/enforce.js";
import { GlossSpellError } from "../forms/gloss-assemble.js";
import { glossToAgeben } from "../parse/gloss-inverse.js";
import { errorShape, inspectErrorFrom } from "../parse/inspect.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { isParseRejection, unlessRejected } from "../parse/try-parse.js";
import { tryParseWithTables } from "../parse/parse-core.js";
import type { ParseResult } from "../parse/types.js";
import { WordParseError } from "../forms/word.js";
import { readQuestion, textBefore, type Log, type TurnReferents } from "../interpret/log.js";
import { conversation, createSession, run } from "../interpret/run.js";
import type { Session } from "../interpret/host.js";
import type { Reply } from "../interpret/reply.js";
import { isStanding, withdraws, type Firing } from "../interpret/standing-orders.js";
import type { Reading } from "../interpret/types.js";
import { hedgedFrames } from "../interpret/value.js";
import { capitalize, nameOf, narrate, newCtx, pushSpeech, refuse, speak, type Ctx } from "./context.js";
import { createGenerator, type Generator } from "./generate.js";
import { EVERYTHING, gate, type GateData, type Progress } from "./gating.js";
import { gameLexicon, type GameLexicon } from "./lexicon.js";
import { QUESTS, type Quest } from "./quests.js";
import { createGameHost, nameable, type GameHost } from "./host.js";
import { invariant } from "../assert.js";
import { addTurns, ASKER, naming, placeKnown, placesTold, takeTold, type Told } from "./memory.js";
import { nearMisses, SEED_RULES, type RecastRule } from "./recast.js";
import { buildWorld, SANDBOX, type SceneSpec } from "./scene.js";
import { chase, handlerFor, lookAround, type Doing } from "./verbs.js";
import { createVoice, lineRoots, readAfter, unknownWordsIn, type LineUse, type Voice } from "./voice.js";
import { entity, isRoom, roomOf, sees, setState } from "./world.js";
import type { Entity, EntityId, ErrorCard, Line, Outcome, Spoken, TurnResult, World } from "./types.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import { leafLabel } from "../forms/leaf-front.js";

/** What the engine reads from the build: gate data, the doc-derived error table, and fixed lines already spelled. */
export type EngineData = {
  gate: GateData;
  rules: RecastRule[];
  spelled: Record<string, string>;
};

export type EngineOptions = {
  /** The learner's own name root, which names the player and says nothing of what they are; unset, the speaker special. */
  playerRoot?: string;
  scene?: SceneSpec;
  progress?: Progress;
};

export type Engine = {
  world: World;
  /** The conversation so far: the player's lines, what happened, and what characters answered (memory.ts). */
  readonly log: Log;
  progress: Progress;
  lex: GameLexicon;
  gen: Generator;
  voice: Voice;
  quests: Quest[];
  /** Play one line. Await it before the next, so the world and the log stay a function of the turns. */
  turn(input: string): Promise<TurnResult>;
  /** Do one act as the player with no line typed, as a tool call does: a turn like any other, so it is logged, time passes and quests are checked. */
  act(doing: Omit<Doing, "ctx" | "actor">): { outcome: Outcome; lines: Line[] };
  /** What the player may name now: themself, what they see or were told of, and the rooms here and through each door. */
  known(): Entity[];
  /** What a thing is in, at or held by, as the player sees it or was told; undefined when they do not know, or it is a room. */
  placeOf(id: EntityId): EntityId | undefined;
  /** Where the player starts and what they see. */
  opening(): Line[];
  reset(): Line[];
};

const BEYOND = "The words are true, but beyond your power yet.";

/** A reply that asks the player something the next line answers: the loop's *which one?*, or the host's own question. */
const isQuestion = (reply: Reply): boolean => reply.shape === "whichOne" || reply.shape === "ask";

type Attempt =
  | ({ ok: true } & LineUse)
  | { ok: false; card: ErrorCard };

/** Read the player's line in its conversation, `before` being what was said so far: alone when it parses alone, else after it. */
function attempt(text: string, before: string, tables: ClassifyTables): Attempt {
  // Whether a sentence stands before a *yes*, a discourse hook or a linker is the session's log to say (`ParseOptions.afterSentence`).
  // fallback: a line refused alone may be a short reply, so it is read after what was said, and that reading's refusal is the one reported
  const alone = tryParseWithTables(text, tables, { constructions: true, afterSentence: true });
  if (alone) return { ok: true, constructions: alone.constructions ?? [], roots: lineRoots(alone), unknown: unknownWordsIn(alone) };
  try {
    return { ok: true, ...readAfter(before, text, tables) };
  } catch (error) {
    // fallback: the player's line is refused, and the refusal is reported to them as an error card
    if (!isParseRejection(error)) throw error;
    const info = inspectErrorFrom(error);
    const kind = error instanceof ConstructionError ? error.rejection : error instanceof WordParseError ? "word" : "sentence";
    // A failed word's reservation row (after-the-tables.md#words): its text is in the message, and its page is the anchor.
    const anchor = error instanceof ConstructionError ? error.anchor : errorShape(error)?.site;
    return {
      ok: false,
      card: { kind, message: info.message, ...(info.expected ? { expected: info.expected } : {}), ...(anchor ? { anchor } : {}) },
    };
  }
}

export function createEngine(tables: ClassifyTables, data: EngineData, options: EngineOptions = {}): Engine {
  const lex = gameLexicon(tables);
  const voice = createVoice(tables, data.spelled);
  const gen = createGenerator(voice, lex);
  const scene = options.scene ?? SANDBOX;
  const playerRoot = options.playerRoot ?? pronounRoot("speaker");
  const rules = [...SEED_RULES, ...data.rules];
  // The discourse specials gloss by role (*speaker*, *listener*), not by their row's sense, so a typed gloss finds them here.
  for (const root of [pronounRoot("speaker"), pronounRoot("listener"), pronounRoot("youAndMe"), pronounRoot("generic")]) voice.learn(root);

  const engine: Engine = {
    world: buildWorld(scene, lex, playerRoot),
    get log() {
      return session.log;
    },
    progress: options.progress ?? EVERYTHING,
    lex,
    gen,
    voice,
    quests: QUESTS,
    turn: (input) => runTurn(input),
    act: (doing) => runAct(doing),
    known: () => nameable(ctxFor([])),
    placeOf(id) {
      const ctx = ctxFor([]);
      const { player } = ctx.world;
      const at = placeKnown(ctx, player, id)?.landmark;
      // A thing they know of may be in one that is hidden from them.
      const mayTell = placesTold(ctx, player).get(id) === at || nameable(ctx).some((e) => e.id === at);
      return mayTell && at !== id ? at : undefined;
    },
    opening: () => opening(),
    reset() {
      engine.world = buildWorld(scene, lex, playerRoot);
      session = createSession(host, tables, { speaker: ASKER });
      held = [];
      return opening();
    },
  };

  /** What happened in a turn that waits on a question to the player: logged once the question is answered or dropped, so that a short reply still comes right after the command. */
  let held: Told[] = [];
  const ctxFor = (lines: Line[]): Ctx => newCtx({ world: engine.world, lex, gen, gateData: data.gate, progress: engine.progress, tables, logged: () => session.log, held, lines });
  /** The turn being played: the host writes its lines here. */
  let current: Ctx = ctxFor([]);
  const host: GameHost = createGameHost(() => current);
  /**
   * Where in the turn's lines each handler call began, in call order. The evaluator makes one step per call, so a
   * standing order's firing (after the turn's own steps) is told apart from the turn by its steps' count.
   */
  let callStarts: number[] = [];
  const baseHandler = host.handler!.bind(host);
  host.handler = (root) => {
    const handler = baseHandler(root);
    return (
      handler &&
      ((action) => {
        callStarts.push(current.lines.length);
        const out = handler(action);
        // A call that asks the player is no step yet: the answer calls it again.
        if (!(out instanceof Promise) && !out.ok && "ask" in out) callStarts.pop();
        return out;
      })
    );
  };
  let session: Session<EntityId> = createSession(host, tables, { speaker: ASKER });

  function opening(): Line[] {
    const lines: Line[] = [];
    const ctx = ctxFor(lines);
    lookAround({ ctx, actor: ctx.world.player, verb: lex.root("eye") }, ctx.world.player);
    record(ctx, session.at);
    return lines;
  }

  /** Log what a turn's lines report and answer. `at` is the time the turn began, so a line of the player's from then on is this turn's. */
  function record(ctx: Ctx, at: number): void {
    const { told, named } = takeTold(ctx);
    held.push(...told);
    const said = session.log.entries.at(-1);
    if (named.length && said && said.at >= at) session.log = { ...session.log, entries: [...session.log.entries.slice(0, -1), { ...said, referents: naming(named, said.referents) }] };
    if (session.pending) return;
    session.log = addTurns(session.log, held.splice(0), tables);
    session.at = (session.log.entries.at(-1)?.at ?? session.at - 1) + 1;
  }

  /** Unlocked roots: everything in the sandbox, else the core roots reached. */
  function unlockedRoots(): string[] {
    const all = [...tables.published.keys()];
    if (engine.progress.position === Number.POSITIVE_INFINITY) return all;
    return all.filter((root) => (data.gate.coreRoots[root] ?? Number.POSITIVE_INFINITY) <= engine.progress.position);
  }

  function spellGloss(gloss: string): string | undefined {
    for (const leaf of gloss.split(" | ")) {
      const label = leafLabel(leaf).replace(/^←/, "");
      for (const root of lex.rootsLabelled(label)) voice.learn(root);
    }
    try {
      return glossToAgeben(gloss, tables, voice.index);
    } catch (error) {
      // fallback: a near miss whose gloss no Ageben line spells is not offered; any other throw is a bug
      if (error instanceof GlossSpellError) return undefined;
      throw error;
    }
  }

  /** A near miss counts only if it parses one way, every noun resolves in the scene, and its grammar is unlocked. */
  function viable(ctx: Ctx, ageben: string): { spoken: Spoken; result: ParseResult } | undefined {
    // fallback: a near miss the parser refuses is not offered
    const result = tryParseWithTables(ageben, tables, { constructions: true, checkAmbiguity: true, afterSentence: true });
    if (!result) return undefined;
    if (result.ambiguity?.length || unknownWordsIn(result).length) return undefined;
    const readings = readingsOf(ctx, ageben);
    if (!readings) return undefined;
    const roots = lineRoots(result);
    if (!gate(data.gate, engine.progress, result.constructions ?? [], roots).ok) return undefined;
    // fallback: a gloss is shown when it can be made; a candidate whose gloss is refused still runs, shown without one
    const gloss = unlessRejected(() => morphGlossLine(ageben, tables)) ?? "";
    return { spoken: { ageben, gloss, english: "", constructions: result.constructions ?? [], roots }, result };
  }

  async function runTurn(input: string): Promise<TurnResult> {
    const text = input.trim();
    const lines: Line[] = [];
    const ctx = ctxFor(lines);
    engine.world.turn += 1;
    const at = session.at;
    const burning = burningNow();
    // fallback: the player's line is shown without a gloss when the parser refuses it (the error card reports why)
    const gloss = unlessRejected(() => morphGlossLine(text, tables));
    lines.push({ kind: "player", ageben: text, ...(gloss ? { gloss } : {}) });
    const tried = attempt(text, textBefore(conversation(session)), tables);
    let outcome: Outcome;
    let ran: string | undefined;
    let constructions: string[] | undefined;

    if (tried.ok && tried.unknown.length === 0) {
      constructions = tried.constructions;
      outcome = await perform(ctx, text);
    } else {
      const card: ErrorCard = tried.ok
        ? { kind: "unknown-root", message: `The lexicon has no root for ${tried.unknown.join(", ")}.` }
        : tried.card;
      const misses = nearMisses(text, card.kind, {
        rules,
        roots: unlockedRoots(),
        known: (root) => tables.published.has(root) || tables.compounds.has(root),
        spellGloss,
      });
      let fits: { miss: (typeof misses)[number]; spoken: Spoken; result: ParseResult; doable: boolean }[] = [];
      for (const miss of misses) {
        const fit = viable(ctx, miss.ageben);
        if (fit) fits.push({ miss, ...fit, doable: (readingsOf(ctx, fit.spoken.ageben, false) ?? []).every((r) => r.claim.verb?.kind !== "thing" || !!handlerFor(ctx, r.claim.verb.root)) });
      }
      // The likely meaning is the fewest edits away, and one the game can act on: a verb with no handler loses to one with a handler.
      const best = Math.min(...fits.map((fit) => fit.miss.tier));
      fits = fits.filter((fit) => fit.miss.tier === best);
      if (fits.some((fit) => fit.doable)) fits = fits.filter((fit) => fit.doable);
      fits = fits.slice(0, 4);
      const listener = ctx.world.addressee && sees(ctx.world, ctx.world.player, ctx.world.addressee) && entity(ctx.world, ctx.world.addressee).talks ? ctx.world.addressee : undefined;
      if (fits.length === 1) {
        const fit = fits[0]!;
        lines.push({
          kind: "recast",
          ...(listener ? { speaker: listener } : {}),
          spoken: { ...fit.spoken, english: "Ah, you mean…?" },
          ...(fit.miss.why ? { why: fit.miss.why } : {}),
          ...(fit.miss.source ? { source: fit.miss.source } : {}),
        });
        ran = fit.spoken.ageben;
        constructions = fit.result.constructions;
        outcome = await perform(ctx, fit.spoken.ageben);
      } else if (fits.length > 1) {
        lines.push({ kind: "choice", ...(listener ? { speaker: listener } : {}), options: fits.map((f) => f.spoken) });
        outcome = "parse";
      } else {
        const spoken = listener ? gen.fixed("confused") : undefined;
        lines.push({ kind: "confused", ...(listener ? { speaker: listener } : {}), ...(spoken ? { spoken } : {}), card });
        outcome = "parse";
      }
    }
    record(ctx, at);
    tick(ctx, burning);
    checkQuests(ctx);
    return { input: text, outcome, lines, ...(gloss ? { gloss } : {}), ...(constructions ? { constructions } : {}), ...(ran ? { ran } : {}) };
  }

  const burningNow = (): EntityId[] => Object.values(engine.world.entities).flatMap((e) => (e.state.includes("burning") ? [e.id] : []));

  function runAct(doing: Omit<Doing, "ctx" | "actor">): { outcome: Outcome; lines: Line[] } {
    const lines: Line[] = [];
    const ctx = ctxFor(lines);
    const { world } = ctx;
    const handler = handlerFor(ctx, doing.verb);
    invariant(handler, () => `the verb ${lex.concrete(doing.verb)} has no handler`);
    world.turn += 1;
    const at = session.at;
    const burning = burningNow();
    // As with a typed line, what is acted on is here: a thing the player was only told of may be somewhere else.
    const far = [doing.patient, doing.recipient, doing.place?.landmark].find(
      (id) => id !== undefined && !isRoom(entity(world, id)) && !sees(world, world.player, id, { hidden: id === doing.patient && handler.patientScope === "search" }),
    );
    const outcome = far === undefined ? handler.run({ ...doing, ctx, actor: world.player }) : refuse(ctx, `You do not see ${nameOf(ctx, far)} here.`);
    record(ctx, at);
    tick(ctx, burning);
    checkQuests(ctx);
    return { outcome, lines };
  }

  /**
   * The readings of a line against the conversation so far, if the game can act on all of them: nothing unread or
   * unordered, nothing the host does not accept, and (with `refer`) every role found in the scene.
   */
  function readingsOf(ctx: Ctx, ageben: string, refer = true): Reading[] | undefined {
    current = ctx;
    // fallback: a line the parser refuses has no readings, so the game cannot act on it
    const readings = unlessRejected(() => readQuestion(conversation(session), ageben, tables, { speaker: session.speaker }));
    if (!readings) return undefined;
    for (const reading of readings) {
      if (reading.unread.length || hedgedFrames(reading).length || reading.unordered.length || host.accepts!(reading).length) return undefined;
      if (!refer) continue;
      for (const role of CLAIM_ROLES) {
        const term = reading.claim.roles[role];
        if (term && term.kind !== "blank" && host.refer!(term, { reading, role }).kind !== "one") return undefined;
      }
    }
    return readings;
  }

  /**
   * The interpreter's own spelled and checked line, for a reply the game's voice cannot say (its roots not yet learned, or
   * a short reply), read after the line it was checked after. With no speaker, the narrator asks or says it.
   */
  function speakReply(ctx: Ctx, speaker: EntityId | undefined, reply: Reply, answers?: TurnReferents): void {
    if (!reply.ageben || !reply.gloss) return;
    // The interpreter checked the line this way, so a refusal here is a bug and throws.
    const { constructions, roots } = readAfter(reply.before ?? "", reply.ageben, tables);
    const spoken: Spoken = { ageben: reply.ageben, gloss: reply.gloss, english: reply.english, constructions, roots };
    if (speaker) pushSpeech(ctx, speaker, spoken, answers);
    else ctx.lines.push({ kind: "refusal", english: reply.english, spoken, gate: gate(data.gate, engine.progress, constructions, roots) });
  }

  /** Run a line through the interpreter loop with this turn's lines, and write what it did. */
  async function perform(ctx: Ctx, text: string): Promise<Outcome> {
    current = ctx;
    // One *Sure.* per actor per turn, however many steps the command has (context.ts `speakFixed`).
    ctx.saidSure = new Set();
    const before = ctx.lines.length;
    callStarts = [];
    const turn = await run(text, session);
    // A turn refused whole names nothing.
    if (turn.outcome === "refused" && !turn.firings.length && turn.readings.every((r) => r.outcome === "refused" && !r.steps?.some((s) => s.outcome === "ok"))) ctx.named.length = 0;
    // The standing orders' firings ran after the turn's own steps: take their lines out, to tell them after the turn's.
    const fired = firedLines(ctx, turn.steps.length, turn.firings);
    if (turn.outcome === "parse") {
      // The session's refusal names its rule as `attempt`'s card does: the rejection as the kind, with its anchor.
      const card = { kind: turn.rejection ?? "sentence", message: turn.error ?? "The sentence did not read.", ...(turn.anchor ? { anchor: turn.anchor } : {}) };
      ctx.lines.push({ kind: "confused", card });
      return "parse";
    }
    if (turn.outcome === "beyond") {
      ctx.lines.push({ kind: "beyond", english: BEYOND, parts: turn.beyond.map((part) => (part.kind === "handler" ? `the verb ${lex.concrete(part.name)}` : part.kind === "accepts" ? part.name : `${part.kind}: ${part.name}`)) });
      return "beyond";
    }
    const answerer = ctx.world.addressee;
    // Each step's handler wrote its own lines as it ran; the replies follow (a refused step's *I didn't …*, a condition's *I can't say*).
    for (const done of turn.readings) sayReplies(ctx, answerer, done.replies.filter((reply) => !isQuestion(reply)), ctx.about.get(done.reading));
    // A question to the player: the character given the command asks it, and the narrator one about the player's own act.
    const waits = turn.asked && turn.readings.find((r) => r.reading.id === turn.asked!.reading)?.reading;
    if (waits) for (const reply of turn.replies.filter(isQuestion)) speakReply(ctx, host.asker(waits), reply);
    for (const done of turn.readings) {
      if (done.force !== "command" || done.outcome !== "ok" || done.steps?.length || done.replies.length || !answerer) continue;
      const name = capitalize(nameOf(ctx, answerer));
      // A standing order runs nothing when given, and an order said under *no longer* withdraws it (standing-orders.ts).
      if (isStanding(done.reading)) narrate(ctx, `${name} takes it as a standing order.`);
      else if (withdraws(done.reading)) narrate(ctx, `${name} drops the standing order.`);
      // A command whose condition got a `no` ran nothing (evaluate.ts); one that ran over an empty *every* had nothing to do.
      else if (done.conditions?.some((c) => c.verdict.kind === "no")) narrate(ctx, `${name} does nothing: the condition does not hold.`);
    }
    if (turn.outcome === "refused") refuseUnsaid(ctx, before, turn.readings.find((r) => r.outcome === "refused")?.refused ?? "");
    // Each firing: a line naming the order, what its steps wrote, then its replies, as the turn's own are spoken.
    for (const { firing, lines } of fired) {
      const actor = firing.steps[0]?.roles.subject ?? answerer;
      const who = actor ? capitalize(nameOf(ctx, actor)) : "Someone";
      const verb = firing.order.claim.verb;
      const act = verb?.kind === "thing" ? handlerFor(ctx, verb.root)?.english[0] : undefined;
      narrate(ctx, act ? `${who} keeps the standing order to ${act}.` : `${who} keeps a standing order.`);
      const start = ctx.lines.length;
      ctx.lines.push(...lines);
      // No line of the player's gave a firing, so a question in it waits on no answer and is not asked (interpreter-hosts.md#the-host).
      sayReplies(ctx, actor, firing.replies.filter((reply) => !isQuestion(reply)));
      if (firing.outcome === "refused") refuseUnsaid(ctx, start, firing.refused ?? "");
    }
    return turn.outcome;
  }

  /**
   * Replies in the speaker's voice, or the interpreter's own spelled line (a refused step's *I didn't …*, a condition's
   * *I can't say*). `about` is what a question's answer is about: its fullest line is logged, the clause over the fragment.
   */
  function sayReplies(ctx: Ctx, speaker: EntityId | undefined, replies: readonly Reply[], about?: TurnReferents): void {
    const answer = about && (replies.find((r) => r.shape === "fillClause") ?? replies.find((r) => r.shape === "fillFragment" || r.shape === "yes" || r.shape === "no"));
    for (const reply of replies) {
      const answers = reply === answer ? about : undefined;
      if (reply.gloss && speaker && !speak(ctx, speaker, [{ gloss: reply.gloss, english: reply.english, mentions: [] }], answers)) speakReply(ctx, speaker, reply, answers);
    }
  }

  /** A refusal that wrote no line since `from` (a role with no referent, or several): say why. */
  function refuseUnsaid(ctx: Ctx, from: number, reason: string): void {
    if (ctx.lines.slice(from).some((line) => line.kind === "refusal" || line.kind === "speech")) return;
    refuse(ctx, /no referent/.test(reason) ? "There is no such thing here." : /several/.test(reason) ? "There is more than one it could be." : reason);
  }

  /**
   * Cut the firings' lines out of the turn's: each firing's steps began at the handler calls after the turn's own
   * `own` steps (`callStarts`), and a firing with no step wrote nothing of its own.
   */
  function firedLines(ctx: Ctx, own: number, firings: readonly Firing[]): { firing: Firing<EntityId>; lines: Line[] }[] {
    let call = own;
    const starts = firings.map((firing) => {
      const start = firing.steps.length ? callStarts[call] : undefined;
      call += firing.steps.length;
      return start;
    });
    let end = ctx.lines.length;
    const out: { firing: Firing<EntityId>; lines: Line[] }[] = [];
    for (let i = firings.length - 1; i >= 0; i--) {
      const start = starts[i] ?? end;
      out.unshift({ firing: firings[i] as Firing<EntityId>, lines: ctx.lines.slice(start, end) });
      end = start;
    }
    ctx.lines.splice(end);
    return out;
  }

  /** After each turn: fires burn out (a needed thing survives singed), and whoever ran off comes back. `burning` is what burned when it began. */
  function tick(ctx: Ctx, burning: readonly EntityId[]): void {
    const { world } = ctx;
    for (const e of Object.values(world.entities)) {
      // A fire lit this turn burns until the next, so there is time to put it out.
      if (e.state.includes("burning") && burning.includes(e.id)) {
        setState(world, e.id, "burning", false);
        if (e.critical?.length) narrate(ctx, `The fire on ${nameOf(ctx, e.id)} dies down. It is singed, but whole.`);
        else {
          setState(world, e.id, "gone");
          setState(world, e.id, "ashes");
          narrate(ctx, `${capitalize(nameOf(ctx, e.id))} burns to ashes.`);
        }
      }
      if (e.state.includes("away") && e.returnsIn !== undefined) {
        e.returnsIn -= 1;
        if (e.returnsIn <= 0) {
          setState(world, e.id, "away", false);
          delete e.returnsIn;
          if (roomOf(world, e.id) === roomOf(world, world.player)) narrate(ctx, `${capitalize(nameOf(ctx, e.id))} comes back.`);
          chase(ctx, e.id);
        }
      }
    }
  }

  function checkQuests(ctx: Ctx): void {
    const { world } = ctx;
    for (const quest of engine.quests) {
      const fact = `quest:${quest.id}`;
      if (world.facts.includes(fact) || !quest.goal(world, session.log)) continue;
      world.facts.push(fact);
      ctx.lines.push({ kind: "quest", quest: quest.id, english: `${quest.title}: done. ${quest.done}` });
    }
  }

  return engine;
}
