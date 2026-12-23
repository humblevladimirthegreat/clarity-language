/**
 * What one turn works with: the world, the generator, the gate, and the lines it writes. Speech always
 * shows in Ageben (with its gate result for testers); narration shows in Ageben only when the gate passes.
 * An event's report line and a character's answer are also turns of the log (memory.ts), added once the turn is over.
 */
import type { Draft, Generator, View } from "./generate.js";
import { gate, type GateData, type Progress } from "./gating.js";
import type { GameLexicon } from "./lexicon.js";
import type { Traits } from "./objects.js";
import { traits as traitsIn } from "./world.js";
import type { Act, EntityId, Line, Spoken, World } from "./types.js";
import { invariant } from "../assert.js";
import type { Log, TurnReferents } from "../interpret/log.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { answerTurn, eventTurn, mentioned, type Told } from "./memory.js";

export type Ctx = {
  world: World;
  lex: GameLexicon;
  gen: Generator;
  gateData: GateData;
  progress: Progress;
  lines: Line[];
  tables: ClassifyTables;
  /** The conversation's log, without this turn's own lines. */
  logged: () => Log;
  /** Turns of earlier lines not logged yet, since a question to the player waits. */
  held: readonly Told[];
  /** The turns this turn's lines add to the log, by line: they are logged in the order the lines are shown. */
  told: Map<Line, Told>;
  /** Entities this turn names that no turn in `told` does: the player's own words, a line that only describes. */
  named: EntityId[];
  /** What each question answered this turn was about, for the character's answer to it. */
  about: Map<Reading, TurnReferents>;
  /** The actors who have said *Sure.* this turn: one each, so a command's later steps do not repeat it (reset where `perform` starts a turn). */
  saidSure?: Set<EntityId>;
};

export function traitsOf(ctx: Ctx, id: EntityId): Traits {
  return traitsIn(ctx.world, id, ctx.lex);
}

function gated(ctx: Ctx, spoken: Spoken) {
  return gate(ctx.gateData, ctx.progress, spoken.constructions, spoken.roots);
}

/** What a turn works with before anything in it is said. */
export function newCtx(parts: Pick<Ctx, "world" | "lex" | "gen" | "gateData" | "progress" | "tables" | "logged"> & Partial<Pick<Ctx, "lines" | "held">>): Ctx {
  return { lines: [], held: [], ...parts, told: new Map(), named: [], about: new Map() };
}

/** Entities now named in the conversation: later lines resume them with **-r**. */
export function remember(ctx: Ctx, mentions: readonly EntityId[]): void {
  ctx.named.push(...mentions);
}

/** Show a character's line; with `answers`, it answers the player about those entities, so the log takes it. */
export function pushSpeech(ctx: Ctx, who: EntityId, spoken: Spoken, answers?: TurnReferents): void {
  const line: Line = { kind: "speech", speaker: who, spoken, gate: gated(ctx, spoken) };
  ctx.lines.push(line);
  if (answers) ctx.told.set(line, answerTurn(ctx.world, who, spoken.ageben, answers));
}

/** A character speaks the first draft that spells; false (and nothing written) when none does. */
export function speak(ctx: Ctx, who: EntityId, drafts: Draft[], answers?: TurnReferents): boolean {
  const spoken = ctx.gen.say(drafts);
  if (!spoken) return false;
  remember(ctx, spoken.mentions);
  pushSpeech(ctx, who, spoken, answers);
  return true;
}

/** A fixed line; an actor says *Sure.* once a turn, so a composed command's later steps skip it (and return false). */
export function speakFixed(ctx: Ctx, who: EntityId, line: Parameters<Generator["fixed"]>[0], answers?: TurnReferents): boolean {
  if (line === "sure" && ctx.saidSure?.has(who)) return false;
  const spoken = ctx.gen.fixed(line);
  if (!spoken) return false;
  if (line === "sure") (ctx.saidSure ??= new Set()).add(who);
  pushSpeech(ctx, who, spoken, answers);
  return true;
}

/** An event: its report line, logged with who saw it. `left` had it in sight before the doer moved on. */
export function reportEvent(ctx: Ctx, act: Act, english: string, drafts: Draft[], left: readonly EntityId[] = []): void {
  const spoken = ctx.gen.say(drafts);
  // The log is the only record of an event, so one with no Ageben line would be forgotten.
  invariant(spoken, `no draft of an event's report line spells: ${english}`);
  const line: Line = { kind: "narration", english, spoken, gate: gated(ctx, spoken) };
  ctx.lines.push(line);
  ctx.told.set(line, eventTurn(ctx.world, act, spoken.ageben, spoken.mentions, left));
}

/** Narration: Ageben when every construction and root in it is unlocked, else English. */
export function narrate(ctx: Ctx, english: string, drafts: Draft[] = []): void {
  const spoken = drafts.length ? ctx.gen.say(drafts) : undefined;
  if (!spoken) {
    ctx.lines.push({ kind: "narration", english });
    return;
  }
  remember(ctx, spoken.mentions);
  ctx.lines.push({ kind: "narration", english, spoken, gate: gated(ctx, spoken) });
}

/** Someone cannot or will not (or nobody is there to): in character when `who` is set, else in the narrator's voice. */
export function refuse(ctx: Ctx, english: string, who?: EntityId): "refused" {
  ctx.lines.push({ kind: "refusal", ...(who ? { speaker: who } : {}), english });
  return "refused";
}

/** Whose *I* and *you* a line uses, by default the narrator's (the player is *you*), with what was named before it. */
export function viewOf(ctx: Ctx, persons: Pick<View, "speaker" | "listener"> = { listener: ctx.world.player }): View {
  return { ...persons, said: mentioned(ctx) };
}

/** English name of an entity in the narrator's view, or another's. */
export function nameOf(ctx: Ctx, id: EntityId, view: View = viewOf(ctx)): string {
  return ctx.gen.english(ctx.world, id, view);
}

/** `You open` / `The guard opens`: a subject and a verb that agree. */
export function clause(subject: string, verb: [string, string], rest = ""): string {
  const plain = subject === "you" || subject === "I";
  const text = `${subject} ${plain ? verb[0] : verb[1]}${rest ? ` ${rest}` : ""}.`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** `a, b and c`. */
export function listEnglish(items: string[]): string {
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
