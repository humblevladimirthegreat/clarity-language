/**
 * The runner UI page's DOM helpers: finding and building elements, a card's rows and badges, and a session link. No
 * state and no import of the page's other modules, so any of them can use it at load.
 */
import type { Stage, StageTone } from "../lib/story-stage.ts";
import type { CardText } from "./card-row.ts";

/** The page's element with id `id`; throws when `index.html` lacks it. */
export function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing #${id}`);
  return node as T;
}

/** What `el` and `fields` take as children: a node, text, or nothing. */
export type Child = Node | string | null | undefined | false;

/** A new `tag` element with class `cls`, holding `children` (nothing for null, undefined or false). */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

/**
 * A `dl` of name and value rows, as every card and panel shows its facts. A row named null is a value alone across
 * both columns, a further value of the row before it (a table, say).
 */
export function fields(rows: [string | null, Child | Child[]][]): HTMLDListElement {
  const dl = el("dl", "fields");
  for (const [name, value] of rows) {
    const dd = el("dd", name === null ? "wide" : undefined);
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined || child === false) continue;
      dd.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    if (name === null) dl.append(dd);
    else dl.append(el("dt", undefined, name), dd);
  }
  return dl;
}

/** A card row's value as the page draws it: a session link, text in its tone's class, or plain text. */
export function cardText(part: CardText): Child {
  if (part.link) return sessionLink(part.text);
  if (!part.tone && !part.title) return part.text;
  const span = el("span", part.tone, part.text);
  if (part.title) span.title = part.title;
  return span;
}

/** The class a card takes for each stage tone, which colours its left edge. */
const CARD_CLASSES: Record<StageTone, string> = { ok: "live", warn: "waiting", bad: "halted", park: "edge-park", queued: "edge-queued", next: "next-up" };

/** The class a badge or text takes for each stage tone, which colours it. */
const TEXT_CLASSES: Record<StageTone, string> = { ok: "ok", warn: "warn", bad: "bad", park: "parked", queued: "queued", next: "next-up" };

/** The class a card takes for a stage's tone, with its leading space (`CARD_CLASSES`), or none. */
export function toneClass(tone: Stage["tone"]): string {
  return tone === null ? "" : ` ${CARD_CLASSES[tone]}`;
}

/** The class a badge or text takes for a stage's tone (`TEXT_CLASSES`), or null for none. */
export function toneText(tone: Stage["tone"]): string | null {
  return tone === null ? null : TEXT_CLASSES[tone];
}

/** A stage's badge: its word in its tone, the file's status as its title. */
export function stageBadge(stage: Stage): HTMLSpanElement {
  return badge(stage.word, toneText(stage.tone), stage.title);
}

/** A link to a cloud session, opened in a new tab. */
function sessionLink(url: string): HTMLAnchorElement | HTMLSpanElement {
  if (safeUrl(url) === null) return el("span", "muted", url);
  const link = el("a", "session-link", url);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

/** A badge: its text, in its tone's class when it has one, with `title` shown on hover when given. */
export function badge(text: string, tone?: string | null, title?: string | null): HTMLSpanElement {
  const span = el("span", tone ? `badge ${tone}` : "badge", text);
  if (title) span.title = title;
  return span;
}

/** Only an absolute http(s) URL stays a link; a relative one names a repo file this server does not serve. */
export function safeUrl(href: string): string | null {
  return /^https?:\/\//i.test(href) ? href : null;
}

/** Draws `button` as a toggle, pressed or not. */
export function press(button: HTMLButtonElement, on: boolean): void {
  button.setAttribute("aria-pressed", String(on));
}
