/**
 * The runner UI page's polls in a DOM (happy-dom, with `index.html`'s body): a read the server answers with an error
 * status is a failed poll the page shows, never a quiet keep of the last data.
 */
import assert from "node:assert/strict";
import { after, afterEach, beforeEach, describe, it } from "node:test";

import { pageWindow as window } from "./lib/runner-ui-test-dom.ts";

/** What the stub `fetch` answers next: a status and JSON body, or a rejection (the server does not answer). */
let answer: { status: number; body: unknown } | "no answer" = { status: 200, body: {} };
/** The page build the stub's replies name in their header, none when null. */
let serverBuild: string | null = null;
const stubFetch = (async () => {
  if (answer === "no answer") throw new TypeError("fetch failed");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (serverBuild !== null) headers["X-Runner-UI-Build"] = serverBuild;
  return new Response(JSON.stringify(answer.body), { status: answer.status, headers });
}) as typeof fetch;
/** The `fetch` each test found, put back after it. */
let foundFetch = globalThis.fetch;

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
  Object.assign(console, quiet);
});

describe("runner-ui polls", () => {
  beforeEach(() => {
    foundFetch = globalThis.fetch;
    globalThis.fetch = stubFetch;
    answer = { status: 200, body: {} };
  });
  afterEach(() => {
    globalThis.fetch = foundFetch;
    serverBuild = null;
    window.document.head.querySelector('meta[name="runner-ui-build"]')?.remove();
  });

  it("says to reload, in orange and never reloading, once the server serves another build than the page's, and shows a failure over it", async () => {
    const meta = window.document.createElement("meta");
    meta.setAttribute("name", "runner-ui-build");
    meta.setAttribute("content", "aaaaaaaaaaaa");
    window.document.head.appendChild(meta);
    const staleBanner = banner as typeof banner & { classList: { contains(c: string): boolean } };
    serverBuild = "aaaaaaaaaaaa";
    await getJson("/api/backlog");
    assert.equal(banner.hidden, true, "the same build: no banner");
    serverBuild = "bbbbbbbbbbbb";
    await getJson("/api/backlog");
    assert.equal(banner.hidden, false);
    assert.match(banner.textContent ?? "", /newer version of this page: reload it/);
    assert.equal(staleBanner.classList.contains("stale"), true);
    answer = "no answer";
    await getJson("/api/backlog");
    assert.match(banner.textContent ?? "", /does not answer/, "a server that does not answer comes first");
    assert.equal(staleBanner.classList.contains("stale"), false);
    answer = { status: 200, body: {} };
    serverBuild = "aaaaaaaaaaaa";
    await getJson("/api/backlog");
    assert.equal(banner.hidden, true, "back on the page's build: no banner");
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
