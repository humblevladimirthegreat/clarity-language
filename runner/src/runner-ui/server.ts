/**
 * The runner UI page's server: the API's shapes as the page reads them, the banner shown while the server does not
 * answer or answers `/api/status` with an error, or serves a newer page than this one (its build header differs from the
 * page's `runner-ui-build` meta tag: the page says to reload, and never reloads itself), the console log of each path's failures, the JSON reads (`getJson`) and the writes (`post`), whose refusals it
 * shows, and refuses at once while the server runs read-only (`read-only.ts`).
 */
import type { StatusSlot, Park, StatusBody, ReplyBody as Answer } from "../lib/runner-api.ts";
import { pollStatus } from "./status-panel.ts";
import type { CloudView } from "./cloud-view.ts";
import { byId } from "./dom.ts";
import { isReadOnly } from "./read-only.ts";
import type { SessionBuildView } from "./session-build-view.ts";

/** A slot as the page reads it: the API's slot, its park split by `statusOf` into the park and whose it is. */
export type RunnerSlot = Omit<StatusSlot, "park"> & {
  /** The park the story waits on, its own or its epic's (`parkOn`); null with none. */
  park: Park | null;
  parkOn: "story" | "epic" | null;
};

/** A story in the cloud as the page reads it: its record, its story's facts as a `RunnerSlot`, and whether this run's runner launched it. */
export type CloudCard = CloudView & { story: RunnerSlot | null; byRunner: boolean };

/** A claimed story as the page reads it: its claim, and its story's facts as a `RunnerSlot`. */
export type SessionBuildCard = SessionBuildView & { story: RunnerSlot | null };

/** The runner's status as the page reads it, its slots, and the stories of its cloud records and claims, `RunnerSlot`s. */
export type RunnerStatus = Omit<StatusBody, "stories" | "idle" | "cloud" | "sessionBuilds"> & { stories: RunnerSlot[]; idle: RunnerSlot[]; cloud: CloudCard[]; sessionBuilds: SessionBuildCard[] };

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

/** Why the last `/api/status` poll failed while the server answers, null when it read; the banner shows it. */
let statusProblem: string | null = null;

/** The header naming the build of the page the server serves now (`BUILD_HEADER` in runner/src/runner-ui.ts). */
const BUILD_HEADER = "X-Runner-UI-Build";

/** The build this page was served from, its `runner-ui-build` meta tag; null with no tag, as in a test's DOM. */
function ownBuild(): string | null {
  // fallback: optional data, a page with no meta tag (a test's DOM) is never stale
  return document.querySelector<HTMLMetaElement>('meta[name="runner-ui-build"]')?.content ?? null;
}

/** The build the server's last reply named, null before one names it. */
let serverBuild: string | null = null;

/** Whether the server now serves another build than this page's: a reload would load a newer page. */
function pageStale(): boolean {
  const own = ownBuild();
  return own !== null && serverBuild !== null && own !== serverBuild;
}

/** Notes the build a reply's header names, logging once when it first differs from this page's. */
function noteBuild(response: Response): void {
  const build = response.headers.get(BUILD_HEADER);
  if (build === null || build === serverBuild) return;
  const was = pageStale();
  serverBuild = build;
  if (!was && pageStale()) console.warn(`${stamp()} the server serves page build ${build}, this page is ${ownBuild()}: the banner says to reload`);
}

/**
 * The banner: that the server does not answer, else that `/api/status` fails and the status shown is old, else, in
 * orange, that the server serves a newer page; hidden with none.
 */
function drawBanner(): void {
  const stale = answering && statusProblem === null && pageStale();
  banner.hidden = answering && statusProblem === null && !stale;
  banner.classList.toggle("stale", stale);
  banner.textContent = !answering
    ? "The server does not answer; retrying."
    : statusProblem !== null
      ? `The server answers /api/status with ${statusProblem}; the status shown is from before; retrying.`
      : "The server has a newer version of this page: reload it to see the current one.";
}

function serverAnswers(ok: boolean): void {
  if (ok !== answering) {
    answering = ok;
    if (ok) console.info(`${stamp()} the server answers again`);
    else console.error(`${stamp()} the server does not answer; the banner shows until it does`);
  }
  drawBanner();
}

/** Shows on the banner why the `/api/status` poll failed (`problem`), or hides that when it read (null). */
export function showStatusProblem(problem: string | null): void {
  statusProblem = problem;
  drawBanner();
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

/**
 * A read's result: its body, or why it failed, `answered` false when the server did not answer (the banner then shows)
 * and true when it answered with an error status or a body that is not JSON.
 */
export type Fetched<T> = { ok: true; body: T } | { ok: false; answered: boolean; problem: string };

/** `fetch`, or the error when the server does not answer (a `TypeError`, as `fetch` rejects then); any other error throws. */
async function request(path: string, init: RequestInit): Promise<Response | TypeError> {
  try {
    return await fetch(path, init);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return error;
  }
}

/**
 * Reads `path` as JSON. A failure, the server not answering, an error status or a body that is not JSON, is returned
 * for the caller to show, and logged once until the path answers again (`report`).
 */
export async function getJson<T>(path: string): Promise<Fetched<T>> {
  const response = await request(path, { cache: "no-store" });
  if (response instanceof TypeError) {
    serverAnswers(false);
    const problem = `the request failed: ${errorText(response)}`;
    report(path, problem);
    return { ok: false, answered: false, problem };
  }
  noteBuild(response);
  serverAnswers(true);
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: unknown } | null;
    const problem = `HTTP ${response.status}${typeof data?.message === "string" ? `: ${data.message}` : ""}`;
    report(path, problem);
    return { ok: false, answered: true, problem };
  }
  try {
    const body = (await response.json()) as T;
    report(path, null);
    return { ok: true, body };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    const problem = `HTTP ${response.status}, but the body did not read as JSON: ${errorText(error)}`;
    report(path, problem);
    return { ok: false, answered: true, problem };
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
 * Sends a write and shows its answer when it is a refusal; while the server runs read-only it sends nothing and shows that refusal. Every write is logged to the console: the body as it goes, then its answer (info
 * for a done write, a warning for a refusal or an answer that is not JSON, an error for no answer) with the time it took.
 */
export async function post(path: string, body: unknown): Promise<Answer> {
  let answer: Answer;
  const what = `POST /api/control/${path}`;
  const text = JSON.stringify(body);
  const started = performance.now();
  const took = (): string => `${Math.round(performance.now() - started)}ms`;
  if (isReadOnly()) {
    answer = { ok: false, message: "The server runs read-only and refuses writes: run npm run runner-ui without --read-only to write." };
    console.warn(`${stamp()} ${what} not sent: the server runs read-only`);
    showRefusal(answer);
    return answer;
  }
  console.info(`${stamp()} ${what} sent: ${text}`);
  const response = await request(`/api/control/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: text,
  });
  if (response instanceof TypeError) {
    serverAnswers(false);
    answer = { ok: false, message: `the server does not answer: ${response.message}` };
    console.error(`${stamp()} ${what} failed after ${took()}: ${errorText(response)}`);
  } else {
    noteBuild(response);
    serverAnswers(true);
    const data = (await response.json().catch((error: unknown) => {
      console.warn(`${stamp()} ${what}: HTTP ${response.status}, but the body did not read as JSON: ${errorText(error)}`);
      return null;
    })) as Partial<Answer> | null;
    const message = typeof data?.message === "string" ? data.message : `HTTP ${response.status}`;
    answer = { ok: response.ok && data?.ok !== false, message };
    if (answer.ok) console.info(`${stamp()} ${what} done (HTTP ${response.status}, ${took()}): ${message}`);
    else console.warn(`${stamp()} ${what} refused (HTTP ${response.status}, ${took()}): ${message}`);
  }
  showRefusal(answer);
  pollStatus().catch((error: unknown) => console.error(`${stamp()} the status poll after ${what} threw`, error));
  return answer;
}
