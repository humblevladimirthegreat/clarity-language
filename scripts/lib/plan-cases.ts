/** Several goals tried at once, each in a program of its own with a time limit (`plan -- make --cases`), so that one that hangs hides no other. */
import { spawn } from "node:child_process";

/** What the program of a case sends beside its answer: how many states were tried, and how long the plan took once all was loaded. */
export type Tried = { states: number; seconds: number };

/** Cases that run at once. */
const AT_ONCE = 3;

/** The cases of a file, one to a line: `GOAL :: RULE :: RULE`. Empty lines and `#` lines are skipped. */
export const casesOf = (text: string): string[][] => text.split("\n").filter((l) => /^\s*[^#\s]/.test(l)).map((l) => l.split("::").map((part) => part.trim()));

/** Run each case by the node arguments `argsOf` gives, telling its lines as it ends. Exit 1: one was refused or failed; else 3: one was cut. */
export async function runCases(cases: readonly string[][], seconds: number, argsOf: (one: string[], at: number) => string[], tell: (text: string) => void): Promise<0 | 1 | 3> {
  const exits = new Set<number>();
  const left = [...cases.entries()];
  const worker = async (): Promise<void> => {
    for (let next = left.shift(); next; next = left.shift()) {
      const [at, one] = next;
      const { exit, lines } = await runCase(argsOf(one, at), seconds);
      exits.add(exit);
      tell([`${at + 1}. ${one.join(" :: ")}`, ...lines.map((l) => `   ${l}`)].join("\n"));
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return exits.has(1) ? 1 : exits.has(3) ? 3 : 0;
}

/** `timeout` holds the limit, so a search that never yields ends by it even when this program is killed first. */
function runCase(args: string[], seconds: number): Promise<{ exit: 0 | 1 | 3; lines: string[] }> {
  return new Promise((done, fail) => {
    const began = performance.now();
    const child = spawn("timeout", ["-s", "KILL", String(seconds), process.execPath, ...args], { stdio: ["ignore", "pipe", "pipe", "ipc"] });
    let text = "";
    let tried: Tried | undefined;
    for (const stream of [child.stdout!, child.stderr!]) stream.setEncoding("utf8").on("data", (part: string) => void (text += part));
    // tsx sends messages of its own.
    child.on("message", (sent) => void (typeof sent === "object" && "states" in sent && (tried = sent as Tried)));
    child.on("error", fail);
    child.on("close", (code, signal) => {
      const took = (performance.now() - began) / 1000;
      const end = (exit: 0 | 1 | 3, how: string): void => done({ exit, lines: [how, ...text.trimEnd().split("\n")] });
      if ((code === 137 || signal === "SIGKILL") && took >= seconds) end(3, `cut at ${seconds} s`);
      else if (tried && (code === 0 || code === 3)) end(0, `${tried.seconds.toFixed(1)} s, ${tried.states} states`);
      else end(1, `failed or refused after ${took.toFixed(1)} s (exit ${code ?? signal})`);
    });
  });
}
