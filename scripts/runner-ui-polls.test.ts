/**
 * The runner UI page's polls in a DOM (happy-dom, with `index.html`'s body): a read the server answers with an error
 * status is a failed poll the page shows, never a quiet keep of the last data.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, beforeEach, describe, it } from "node:test";
import { Window } from "happy-dom";

const window = new Window({ url: "http://127.0.0.1/" });
const html = readFileSync(new URL("./runner-ui/index.html", import.meta.url), "utf8");
window.document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(html)![1]!;
const globals = globalThis as Record<string, unknown>;
const realFetch = globalThis.fetch;
globals["document"] = window.document;
globals["localStorage"] = window.localStorage;
globals["HTMLElement"] = window.HTMLElement;

/** What the stub `fetch` answers next: a status and JSON body, or a rejection (the server does not answer). */
let answer: { status: number; body: unknown } | "no answer" = { status: 200, body: {} };
globalThis.fetch = (async () => {
  if (answer === "no answer") throw new TypeError("fetch failed");
  return new Response(JSON.stringify(answer.body), { status: answer.status, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;

// The page's modules are imported by URL, so the repo's typecheck (no DOM lib) does not follow them; the runner UI's own
// tsconfig checks them.
const page = (file: string): Promise<unknown> => import(new URL(`./runner-ui/${file}`, import.meta.url).href);
type Fetched = { ok: true; body: unknown } | { ok: false; answered: boolean; problem: string };
const { getJson } = (await page("server.ts")) as { getJson: (path: string) => Promise<Fetched> };
const { pollStatus } = (await page("status-panel.ts")) as { pollStatus: () => Promise<void> };
const banner = window.document.getElementById("banner") as unknown as { hidden: boolean; textContent: string | null };

// The console lines the polls log would only clutter the test output.
const quiet = { warn: console.warn, error: console.error, info: console.info };
console.warn = console.error = console.info = () => {};

after(() => {
  globalThis.fetch = realFetch;
  Object.assign(console, quiet);
  void window.happyDOM.close();
});

describe("runner-ui polls", () => {
  beforeEach(() => {
    answer = { status: 200, body: {} };
  });

  it("returns an error status as a failure the server answered, naming the status and its message", async () => {
    answer = { status: 500, body: { ok: false, message: "the store did not read" } };
    assert.deepEqual(await getJson("/api/backlog"), { ok: false, answered: true, problem: "HTTP 500: the store did not read" });
    answer = "no answer";
    assert.deepEqual(await getJson("/api/backlog"), { ok: false, answered: false, problem: "the request failed: TypeError: fetch failed" });
    answer = { status: 200, body: { items: [] } };
    assert.deepEqual(await getJson("/api/backlog"), { ok: true, body: { items: [] } });
  });

  it("shows the banner naming the status code when /api/status answers 500, and that the server does not answer when it does not", async () => {
    answer = { status: 500, body: { ok: false, message: "boom" } };
    await pollStatus();
    assert.equal(banner.hidden, false, "an HTTP error is a failed poll: the banner shows");
    assert.match(banner.textContent ?? "", /\/api\/status with HTTP 500: boom/);
    answer = "no answer";
    await pollStatus();
    assert.equal(banner.textContent, "The server does not answer; retrying.");
  });
});
