/**
 * The fire call that starts a story's cloud session: one `POST` to the API trigger of the standing routine
 * the project keeps for it, whose saved prompt is `runner/src/lib/run-story-routine.md`. The routine's id and token come from
 * `<NAME>_ROUTINE_ID` and `<NAME>_ROUTINE_TOKEN`, NAME being the settings' `name` in capitals, in the environment or else the main checkout's `.env`.
 *
 * The trigger is in research preview, so its URL and headers sit in `fireRequest` alone. A fire is never retried:
 * there is no idempotency key, and a second fire starts a second session. No message here ever holds the token.
 */
import { z } from "zod";
import { readEnvFile } from "./load-env.ts";
import { PROJECT } from "./this-project.ts";
import { mainEnvFile } from "./unit-cap.ts";

/** The payload the routine accepts: a story id, optionally ` --ceiling N`. The routine's prompt quotes its source. */
export const PAYLOAD_PATTERN = /^[a-z0-9-]+( --ceiling [0-9]{1,2})?$/;

const PREFIX = PROJECT.name.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
export const ROUTINE_ID_ENV = `${PREFIX}_ROUTINE_ID`;
export const ROUTINE_TOKEN_ENV = `${PREFIX}_ROUTINE_TOKEN`;

export type Routine = { id: string; token: string };

export type FireResult = { ok: true; session: string; url: string } | { ok: false; message: string };

/**
 * The routine's id and token, from `env` or else the main checkout's `.env` (`envFile` names it, from `cwd`); a
 * message naming the first missing key.
 */
export function routineEnv(cwd: string, env: NodeJS.ProcessEnv = process.env, envFile: (cwd: string) => string = mainEnvFile): Routine | string {
  let dotenv: Record<string, string> | undefined;
  const read = (key: string): string | undefined => {
    const own = env[key]?.trim();
    if (own) return own;
    dotenv ??= readEnvFile(envFile(cwd));
    return dotenv[key]?.trim() || undefined;
  };
  const id = read(ROUTINE_ID_ENV);
  if (!id) return `${ROUTINE_ID_ENV} is not set, in the environment or the main checkout's .env`;
  const token = read(ROUTINE_TOKEN_ENV);
  if (!token) return `${ROUTINE_TOKEN_ENV} is not set, in the environment or the main checkout's .env`;
  return { id, token };
}

/** The one place the trigger's URL and headers are written. */
function fireRequest(payload: string, routine: Routine): { url: string; init: RequestInit } {
  return {
    url: `https://api.anthropic.com/v1/claude_code/routines/${encodeURIComponent(routine.id)}/fire`,
    init: {
      method: "POST",
      headers: {
        Authorization: `Bearer ${routine.token}`,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({ text: payload }),
    },
  };
}

/** Drops the token from text that came back from the network, in case a server or proxy echoes it. */
function redact(text: string, token: string): string {
  return token ? text.split(token).join("<token>") : text;
}

/** A text field of an error body: a string, or absent; any other value is dropped, not refused. */
const errorText = z.string().optional().catch(undefined);

/** What a refused fire's JSON body may tell: the error's `reason`, `type` and `message`, and a top-level `reason`. */
const errorBodySchema = z.object({
  error: z.object({ reason: errorText, type: errorText, message: errorText }).optional().catch(undefined),
  reason: errorText,
});

/** A fire's success body: the new session's id and URL; other keys are dropped. */
const fireBodySchema = z.object({ claude_code_session_id: z.string().min(1), claude_code_session_url: z.string().min(1) });

/** `body` parsed as JSON; undefined when it is not JSON. */
function jsonBody(body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch (e) {
    if (e instanceof SyntaxError) return undefined;
    throw e;
  }
}

/** The error's `reason` (or `type`) and `message` from a JSON error body, as far as the body has them. */
function errorDetail(body: string): { reason?: string | undefined; text?: string | undefined } {
  const parsed = errorBodySchema.safeParse(jsonBody(body));
  if (!parsed.success) return {};
  const { error = {}, reason } = parsed.data;
  return { reason: error.reason ?? reason ?? error.type, text: error.message };
}

/** The plain next step for a refused fire, or "" when there is none to give. */
function hint(status: number, reason: string | undefined, retryAfter: string | null): string {
  if (reason === "routine_paused") return "the routine is paused: resume it on claude.ai, then launch again";
  if (status === 401) return `the token was refused: generate a new token in the routine's settings on claude.ai and update ${ROUTINE_TOKEN_ENV} in .env`;
  if (status === 429) {
    const wait = retryAfter ? `retry after ${retryAfter} s` : "retry later";
    return `rate limited: ${wait} (limits: 30 fires an hour per routine, 100 an hour per account)`;
  }
  return "";
}

/** Fires the routine once with `payload`. Never retried: a second fire would start a second session. */
export async function fireRoutine(payload: string, routine: Routine, fetchFn: typeof fetch = fetch): Promise<FireResult> {
  const { url, init } = fireRequest(payload, routine);
  let response: Response;
  try {
    response = await fetchFn(url, init);
  } catch (error) { // fallback: a network error is returned as the fire's failure, with its message
    const why = error instanceof Error ? error.message : String(error);
    return { ok: false, message: redact(`routine fire failed before a reply (network error): ${why}`, routine.token) };
  }
  let body = "";
  try {
    body = await response.text();
  } catch { // fallback: an unreadable body leaves the status to report; an ok reply without a session is refused below
    body = "";
  }
  if (!response.ok) {
    const { reason, text } = errorDetail(body);
    const parts = [`routine fire refused: HTTP ${response.status}`];
    if (reason) parts.push(`reason ${reason}`);
    if (text) parts.push(text);
    const next = hint(response.status, reason, response.headers.get("retry-after"));
    if (next) parts.push(next);
    return { ok: false, message: redact(parts.join("; "), routine.token) };
  }
  const parsed = fireBodySchema.safeParse(jsonBody(body));
  if (parsed.success) return { ok: true, session: parsed.data.claude_code_session_id, url: parsed.data.claude_code_session_url };
  return {
    ok: false,
    message: redact(`routine fire returned HTTP ${response.status} without a session id and url: ${body.slice(0, 200)}`, routine.token),
  };
}
