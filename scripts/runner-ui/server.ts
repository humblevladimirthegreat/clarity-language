/**
 * The runner UI page's server: the API's shapes as the page reads them, the banner shown while the server does not
 * answer, the console log of each path's failures, the JSON reads (`getJson`) and the writes (`post`), whose refusals it
 * shows.
 */
import type { StatusSlot, Park, StatusBody, ReplyBody as Answer } from "../lib/runner-api.ts";
import { pollStatus } from "./status-panel.ts";
import type { CloudView } from "./cloud-view.ts";
import { byId } from "./dom.ts";
import type { HereView } from "./here-view.ts";

/** A slot as the page reads it: the API's slot, its park split by `statusOf` into the park and whose it is. */
export type RunnerSlot = Omit<StatusSlot, "park"> & {
  /** The park the story waits on, its own or its epic's (`parkOn`); null with none. */
  park: Park | null;
  parkOn: "story" | "epic" | null;
};

/** A story in the cloud as the page reads it: its record, and its story's facts as a `RunnerSlot`. */
export type CloudCard = CloudView & { story: RunnerSlot | null };

/** A claimed story as the page reads it: its claim, and its story's facts as a `RunnerSlot`. */
export type HereCard = HereView & { story: RunnerSlot | null };

/** The runner's status as the page reads it, its slots, and the stories of its cloud records and claims, `RunnerSlot`s. */
export type RunnerStatus = Omit<StatusBody, "stories" | "held" | "idle" | "cloud" | "here"> & { stories: RunnerSlot[]; held: RunnerSlot[]; idle: RunnerSlot[]; cloud: CloudCard[]; here: HereCard[] };

// ---- The server ----

const banner = byId<HTMLDivElement>("banner");

// The console log: the banner showing and hiding, and each API path's failure, logged once until the path answers
// again, so a poll that keeps failing the same way does not fill the console.

/** A console line's prefix: the local time and the page's name. */
export function stamp(): string {
  return `${new Date().toLocaleTimeString("en-GB", { hour12: false })} [runner-ui]`;
}

/** An error as a console line gives it: its name and message. */
export function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** Whether the last request reached the server, as the banner shows it. */
let answering = true;

function serverAnswers(ok: boolean): void {
  banner.hidden = ok;
  if (ok === answering) return;
  answering = ok;
  if (ok) console.info(`${stamp()} the server answers again`);
  else console.error(`${stamp()} the server does not answer; the banner shows until it does`);
}

/** The last failure logged for each API path, without its query. */
const lastProblem = new Map<string, string>();

/** Logs `problem` for `path` when it differs from the last one logged, or that the path answers again when it is null. */
function report(path: string, problem: string | null): void {
  const key = path.split("?")[0]!;
  const before = lastProblem.get(key);
  if (problem === null) {
    if (before === undefined) return;
    lastProblem.delete(key);
    console.info(`${stamp()} ${key} answers again (it failed with: ${before})`);
    return;
  }
  lastProblem.set(key, problem);
  if (problem !== before) console.warn(`${stamp()} ${key}: ${problem}`);
}

/** Reads `path` as JSON, or null when it fails; logs a failure once until the path answers again (`report`). */
export async function getJson<T>(path: string): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(path, { cache: "no-store" });
  } catch (error) {
    serverAnswers(false);
    report(path, `the request failed: ${errorText(error)}`);
    return null;
  }
  serverAnswers(true);
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: unknown } | null;
    report(path, `HTTP ${response.status}${typeof data?.message === "string" ? `: ${data.message}` : ""}`);
    return null;
  }
  try {
    const body = (await response.json()) as T;
    report(path, null);
    return body;
  } catch (error) {
    serverAnswers(false);
    report(path, `HTTP ${response.status}, but the body did not read as JSON: ${errorText(error)}`);
    return null;
  }
}

const answerBox = byId<HTMLDivElement>("answer");

/** How long a write's answer shows before it hides. */
const ANSWER_MS = 10_000;

let answerTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Shows a refused write's answer for `ANSWER_MS`; a later refusal replaces it and starts the time again. A done write
 * shows nothing here: the controls, cards and backlog redraw with its effect.
 */
export function showRefusal(answer: Answer): void {
  if (answer.ok) return;
  answerBox.hidden = false;
  answerBox.textContent = answer.message;
  clearTimeout(answerTimer);
  answerTimer = setTimeout(() => {
    answerBox.hidden = true;
  }, ANSWER_MS);
}

/**
 * Sends a write and shows its answer when it is a refusal. Every write is logged to the console: the body as it goes, then its answer (info
 * for a done write, a warning for a refusal or an answer that is not JSON, an error for no answer) with the time it took.
 */
export async function post(path: string, body: unknown): Promise<Answer> {
  let answer: Answer;
  const what = `POST /api/control/${path}`;
  const text = JSON.stringify(body);
  const started = performance.now();
  const took = (): string => `${Math.round(performance.now() - started)}ms`;
  console.info(`${stamp()} ${what} sent: ${text}`);
  try {
    const response = await fetch(`/api/control/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: text,
    });
    serverAnswers(true);
    const data = (await response.json().catch((error: unknown) => {
      console.warn(`${stamp()} ${what}: HTTP ${response.status}, but the body did not read as JSON: ${errorText(error)}`);
      return null;
    })) as Partial<Answer> | null;
    const message = typeof data?.message === "string" ? data.message : `HTTP ${response.status}`;
    answer = { ok: response.ok && data?.ok !== false, message };
    if (answer.ok) console.info(`${stamp()} ${what} done (HTTP ${response.status}, ${took()}): ${message}`);
    else console.warn(`${stamp()} ${what} refused (HTTP ${response.status}, ${took()}): ${message}`);
  } catch (error) {
    serverAnswers(false);
    answer = { ok: false, message: `the server does not answer: ${error instanceof Error ? error.message : String(error)}` };
    console.error(`${stamp()} ${what} failed after ${took()}: ${errorText(error)}`);
  }
  showRefusal(answer);
  pollStatus().catch((error: unknown) => console.error(`${stamp()} the status poll after ${what} threw`, error));
  return answer;
}
