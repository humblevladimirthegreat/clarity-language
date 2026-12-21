/**
 * The one happy-dom window of the runner UI's DOM tests, holding `index.html`'s body, installed as the page's globals
 * (`document`, `localStorage`, `HTMLElement`, and `HTMLInputElement` and `HTMLSelectElement`, which the controls test
 * inputs by when a status draws them). A shard runs its test files in one process (docs/meta/testing.md), and
 * the page's modules, loaded once there, keep the elements they found when first imported: so every DOM test file
 * takes this window, and each finds the elements the page's modules draw into. A test file that stubs `fetch` sets it
 * around its own tests and puts back the one it found, never the real one, so a stub of another file stands.
 */
import { readFileSync } from "node:fs";
import { after } from "node:test";
import { Window } from "happy-dom";

export const pageWindow = new Window({ url: "http://127.0.0.1/" });
const html = readFileSync(new URL("../runner-ui/index.html", import.meta.url), "utf8");
pageWindow.document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(html)![1]!;
const globals = globalThis as Record<string, unknown>;
globals["document"] = pageWindow.document;
globals["localStorage"] = pageWindow.localStorage;
globals["HTMLElement"] = pageWindow.HTMLElement;
globals["HTMLInputElement"] = pageWindow.HTMLInputElement;
globals["HTMLSelectElement"] = pageWindow.HTMLSelectElement;

after(() => void pageWindow.happyDOM.close());
