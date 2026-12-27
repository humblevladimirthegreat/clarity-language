// The solver's Clingo calls (docs/meta/solver.md): one run, consequences, worlds, the model's atoms, and the program
// size limit. The only importer of `clingo-wasm`, which it loads on the first run: the agent bundle leaves it out
// (src/agent/ageben.ts), so the parser there runs with nothing installed.
import { liveProgram } from "./live-rules.js";
import type { SolveOptions } from "./solve.js";

type Clingo = (typeof import("clingo-wasm"))["default"];

let loading: Promise<Clingo> | undefined;

/**
 * `clingo-wasm`, imported once. Under Node it would pick its multithreaded build, which starts a thread pool the size of
 * the machine at its first run, and no call asks for parallel solving (`-t`); so it is started on the single-threaded
 * build, which also solves each call faster. A browser gets the single-threaded build unless the page is cross-origin
 * isolated, and the web build is left to choose.
 */
async function load(): Promise<Clingo> {
  const { default: clingo } = await import("clingo-wasm");
  const entry = typeof globalThis.process?.versions?.node === "string" ? import.meta.resolve("clingo-wasm") : "";
  if (entry.endsWith("/index.node.js")) await clingo.init(new URL("clingo.wasm", entry).href);
  return clingo;
}

const clingo = (): Promise<Clingo> => (loading ??= load());

// ── Clingo ──────────────────────────────────────────────────────────────────

/** About 1 MiB: `clingo-wasm` copies the program text onto a fixed WebAssembly stack, and a larger text fails (Research, S1). */
export const MAX_PROGRAM_BYTES = 1024 * 1024;

const NO_WORLD = "The solver found no world.";

type Run = { ok: true; atoms: string[] } | { ok: false; why: string };

const bytes = (program: string): number => new TextEncoder().encode(program).length;

export function tooLarge(program: string, options: SolveOptions): string | undefined {
  const size = bytes(program);
  const limit = options.maxBytes ?? MAX_PROGRAM_BYTES;
  return size > limit ? `The log is too large for the solver: its program is ${size} bytes, over the ${limit}-byte limit.` : undefined;
}

export type Raw =
  | { ok: true; unsat: boolean; witnesses: string[][]; costs: number[][]; more: boolean }
  | { ok: false; why: string };

/** How many solved calls {@link call} keeps: a job asks the same program again (a question's worlds, then its consequences). */
let solvedKept = 512;

/** Keeps the last `count` solved calls from here on, for a run that asks the same programs again far apart (the forms drill). */
export function keepSolved(count: number): void {
  solvedKept = count;
}

/** Solved calls by models, arguments and program, oldest first: Clingo gives one program the same answer every time. */
const solved = new Map<string, Raw & { ok: true }>();
/** The calls under way, by the same key, so that two questions asked at once don't solve one program twice. */
const underWay = new Map<string, Promise<Raw>>();

/**
 * One Clingo call: every witness printed, with its costs under the program's `#minimize` levels (highest priority
 * first; none without one), whether the program had no world, and whether more models were left.
 */
export async function call(program: string, models: number, args: string[]): Promise<Raw> {
  const key = `${models}\n${args.join(" ")}\n${program}`;
  const kept = solved.get(key);
  if (kept) return copied(kept);
  const other = underWay.get(key);
  if (other) {
    const raw = await other;
    return raw.ok ? copied(raw) : raw;
  }
  const solving = solve(program, models, args);
  underWay.set(key, solving);
  const raw = await solving.finally(() => underWay.delete(key));
  if (raw.ok) {
    if (solved.size >= solvedKept) solved.delete(solved.keys().next().value!);
    solved.set(key, copied(raw));
  }
  return raw;
}

/** A solved call's answer that its caller may change. */
const copied = (raw: Raw & { ok: true }): Raw & { ok: true } => ({ ...raw, witnesses: raw.witnesses.map((w) => [...w]), costs: raw.costs.map((c) => [...c]) });

async function solve(program: string, models: number, args: string[]): Promise<Raw> {
  try {
    const result = (await (await clingo()).run(liveProgram(program), models, args)) as {
      Result: string;
      Error?: string;
      Call?: ({ Witnesses?: { Value?: string[]; Costs?: number[] }[] } | null)[];
      Models?: { More?: string };
    };
    if (result.Result === "ERROR") return { ok: false, why: `The solver failed: ${result.Error ?? "unknown error"}.` };
    // fallback: under a core-guided or hierarchical `--opt-strategy`, clingo-wasm also prints bound entries (`Lower`) with no `Value`.
    const found = (result.Call?.[0]?.Witnesses ?? []).filter((w): w is { Value: string[]; Costs?: number[] } => w.Value !== undefined);
    // fallback: a program with no `#minimize` prints no costs.
    const costs = found.map((w) => w.Costs ?? []);
    return { ok: true, unsat: result.Result === "UNSATISFIABLE", witnesses: found.map((w) => w.Value), costs, more: result.Models?.More === "yes" };
    // fallback: clingo-wasm throws when it cannot run a program (a WebAssembly abort); every job reports it as `refused`.
  } catch (error) {
    return { ok: false, why: `The solver failed: ${error instanceof Error ? error.message : String(error)}.` };
  }
}

/** One run in `cautious` (every world) or `brave` (some world) mode: the consequences, or why there are none. */
export async function consequences(program: string, mode: "cautious" | "brave"): Promise<Run> {
  const r = await call(program, 0, [`--enum-mode=${mode}`, "--quiet=1"]);
  if (!r.ok) return r;
  if (r.unsat) return { ok: false, why: NO_WORLD };
  return { ok: true, atoms: r.witnesses.at(-1) ?? [] };
}

/**
 * R3-4: the {@link consequences} in the worlds a question reads, and the program that has just those worlds. Clash-free
 * worlds first (`:- clash(P).`); when every world clashes, every world, so the log's own clash shows as `both`.
 */
export async function inWorlds(program: string, mode: "cautious" | "brave"): Promise<{ ok: true; atoms: string[]; program: string } | { ok: false; why: string }> {
  for (const tried of [`${program}\n:- clash(P).`, program]) {
    const run = await consequences(tried, mode);
    if (run.ok) return { ...run, program: tried };
    if (run.why !== NO_WORLD) return run;
  }
  return { ok: false, why: NO_WORLD };
}

/**
 * The atoms of the program's one world, or `several` when it has more than one: the choices (row 9's open rules, the
 * closed world's loops) matter. One call: the atoms true in every world of a one-world program are that world's.
 */
export async function oneWorld(program: string): Promise<Run | "several"> {
  const r = await call(program, 2, []);
  if (!r.ok) return r;
  if (r.witnesses.length > 1) return "several";
  if (r.unsat) return { ok: false, why: NO_WORLD };
  return { ok: true, atoms: r.witnesses[0] ?? [] };
}

/** Split `f(a,g(b),"c,d")` into its name and top-level arguments. */
export function splitAtom(atom: string): { name: string; args: string[] } {
  const open = atom.indexOf("(");
  if (open < 0) return { name: atom, args: [] };
  const args: string[] = [];
  let depth = 0;
  let quoted = false;
  let start = open + 1;
  for (let i = open + 1; i < atom.length - 1; i++) {
    const ch = atom[i]!;
    if (quoted) {
      if (ch === "\\") i++;
      else if (ch === '"') quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      args.push(atom.slice(start, i));
      start = i + 1;
    }
  }
  args.push(atom.slice(start, atom.length - 1));
  return { name: atom.slice(0, open), args };
}

export const unquote = (s: string): string => (s.startsWith('"') ? (JSON.parse(s) as string) : s);

export const negOf = (t: string): string | undefined => (t.startsWith("neg(") && t.endsWith(")") ? t.slice(4, -1) : undefined);

/** An answer set, indexed for the *why* walk. */
export class Model {
  readonly holds = new Set<string>();
  readonly clash: string[] = [];
  readonly fired = new Map<string, string[]>();
  readonly used = new Map<string, string[]>();
  readonly fits = new Map<string, string[]>();
  readonly candidate = new Set<string>();
  /** Every atom of the run, as Clingo prints it. */
  readonly atoms: ReadonlySet<string>;

  constructor(atoms: readonly string[]) {
    this.atoms = new Set(atoms);
    for (const atom of atoms) {
      const { name, args } = splitAtom(atom);
      const push = (map: Map<string, string[]>, key: string, value: string): void => void map.set(key, [...(map.get(key) ?? []), value]);
      if (name === "holds") this.holds.add(args[0]!);
      else if (name === "clash") this.clash.push(args[0]!);
      else if (name === "fired") push(this.fired, args[1]!, unquote(args[0]!));
      else if (name === "used") push(this.used, `${unquote(args[0]!)}|${args[1]!}`, args[2]!);
      else if (name === "fits") push(this.fits, args[0]!, args[1]!);
      else if (name === "candidate") this.candidate.add(args[0]!);
    }
  }
}
