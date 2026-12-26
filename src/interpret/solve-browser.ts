/**
 * The solver for the browser: the same calls as `solve.ts`, `solve-questions.ts` and `solve-say.ts`, each loaded on its first call.
 * They and `clingo-wasm` come in by a dynamic import, so a page that never asks pays nothing; in a browser
 * `clingo-wasm` resolves to its web build, which runs Clingo in a module worker it spawns on its first run. A bundler
 * must emit that worker as an ES module (Vite: `worker: { format: "es" }`).
 */
import type * as Solve from "./solve.js";
import type * as Questions from "./solve-questions.js";
import type * as Say from "./solve-say.js";

export type { Answer, BlankSite, Clash, ClashResult, EveryClashResult, FillAnswer, Filler, FillOptions, FillVerdict, GiveUpResult, Label, Semantics, SolveOptions, SolveSwitch, SolveVerdict, Standing, StandsOptions, StandsResult, WhyNotResult } from "./solve.js";
export type { Prepared } from "./solve-questions.js";
export type { SayEntry, SayStanding, SayTest, SayVerdict } from "./solve-say.js";

let loading: Promise<typeof Solve> | undefined;

/** The solver module, imported once. */
const solver = (): Promise<typeof Solve> => (loading ??= import("./solve.js"));

let loadingQuestions: Promise<typeof Questions> | undefined;

/** The questions module, imported once. */
const questions = (): Promise<typeof Questions> => (loadingQuestions ??= import("./solve-questions.js"));

let loadingSay: Promise<typeof Say> | undefined;

/** The say-precedence module, imported once. */
const say = (): Promise<typeof Say> => (loadingSay ??= import("./solve-say.js"));

/** {@link Questions.prepare}: the program {@link follows} and {@link couldBe} ask a question of, for a caller that keeps it. */
export async function prepare(...args: Parameters<typeof Questions.prepare>): Promise<Questions.Prepared> {
  return (await questions()).prepare(...args);
}

/** {@link Questions.follows}: does the question follow from the log? */
export async function follows(...args: Parameters<typeof Questions.follows>): ReturnType<typeof Questions.follows> {
  return (await questions()).follows(...args);
}

/** {@link Questions.couldBe}: could the question be so? */
export async function couldBe(...args: Parameters<typeof Questions.couldBe>): ReturnType<typeof Questions.couldBe> {
  return (await questions()).couldBe(...args);
}

/** {@link Solve.clashes}: the log's smallest clashes. */
export async function clashes(...args: Parameters<typeof Solve.clashes>): ReturnType<typeof Solve.clashes> {
  return (await solver()).clashes(...args);
}

/** {@link Solve.everyClash}: every smallest clash among some readings. */
export async function everyClash(...args: Parameters<typeof Solve.everyClash>): ReturnType<typeof Solve.everyClash> {
  return (await solver()).everyClash(...args);
}

/** {@link Solve.giveUp}: a smallest set of readings to give up. */
export async function giveUp(...args: Parameters<typeof Solve.giveUp>): ReturnType<typeof Solve.giveUp> {
  return (await solver()).giveUp(...args);
}

/** {@link Solve.whyNot}: the smallest clash a claim joins. */
export async function whyNot(...args: Parameters<typeof Solve.whyNot>): ReturnType<typeof Solve.whyNot> {
  return (await solver()).whyNot(...args);
}

/** {@link Solve.stands}: what stands, each reading in, out or undecided. */
export async function stands(...args: Parameters<typeof Solve.stands>): ReturnType<typeof Solve.stands> {
  return (await solver()).stands(...args);
}

/** {@link Solve.fill}: what fills each blank of a fill question. */
export async function fill(...args: Parameters<typeof Solve.fill>): ReturnType<typeof Solve.fill> {
  return (await solver()).fill(...args);
}

/** {@link Say.sayStands}: which say word holds on an act. */
export async function sayStands(...args: Parameters<typeof Say.sayStands>): ReturnType<typeof Say.sayStands> {
  return (await say()).sayStands(...args);
}
