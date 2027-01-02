/**
 * Which ending an exchange is ready for (docs/meta/argument-map.md#endings). An ending is only suggested here: the two
 * people end the exchange, by confirming the same one (`endingOf`, exchange.ts). Browser-safe: no Node APIs.
 */
import type { CruxResult } from "./crux.js";
import type { EndingName, Exchange } from "./exchange.js";
import { isVouched, type ArgumentLists, type ListName } from "./lists.js";
import { deniesAClaim, openNoes, sakesNamed } from "./sakes.js";
import type { Sides, Stand } from "./sides.js";
import { openSteps } from "./steps.js";

/** An ending whose condition holds; an open one with the claims that wait on evidence. */
export type Suggestion = { name: Exclude<EndingName, "open"> } | { name: "open"; waitsOn: Stand[] };

/** The lists whose lines say that the two agree. */
const AGREE: ReadonlySet<ListName> = new Set(["you both accept", "you both want it"]);

/** The endings whose condition holds as the exchange stands, once both people have written. */
export function endingsFor(exchange: Exchange, lists: ArgumentLists, crux: CruxResult): Suggestion[] {
  if (new Set(exchange.turns.map((t) => t.by)).size < 2) return [];
  const { lines, sides, notRead } = lists;
  const waitsOn = [...lines.flatMap((l) => (l.list === "passed on, and denied" ? l.claims.filter((s) => s.side === "passes on") : [])), ...openSteps(exchange, lists)];
  const unsure = !!crux.refused || !!crux.more || notRead.length > 0;
  const agreed = lines.length > 0 && lines.every((l) => AGREE.has(l.list)) && !openNoes(lists).length;
  const opposed = lines.filter((l) => l.list === "you want opposite things");
  // Two who differ on what to do have not found where they differ on what is so.
  const cruxes = crux.cruxes.filter((c) => !c.overAct);
  const out: Suggestion[] = [];
  if (agreed && !cruxes.length && !waitsOn.length && !unsure) out.push({ name: "converged" });
  // A crux from the lists holds whether or not the solver answered.
  if (cruxes.length || lines.some((l) => l.list === "one of you denies" || l.list === "you disagree on why")) out.push({ name: "crux agreed" });
  if (opposed.length && !deniesAClaim(lists) && !cruxes.length && opposed.every(({ claims: [a, b] }) => differ(a, b, sides))) out.push({ name: "different sakes" });
  if (waitsOn.length) out.push({ name: "open", waitsOn: waitsOn.filter((s, i) => waitsOn.indexOf(s) === i) });
  return out;
}

/** Whether both people have named what they want the act for, and not the same sakes. */
function differ(a: Stand, b: Stand, sides: Sides): boolean {
  const [x, y] = [a, b].map((call) => [...new Set(sakesNamed(call, sides).map((f) => f.values["root"]))].sort().join());
  return !!x && !!y && x !== y;
}

/** The claims an open ending can wait on evidence for: those its suggestion names first, then each other one in the order said. */
export function claimsToSettle({ sides }: Pick<ArgumentLists, "sides">, suggested: readonly Suggestion[]): Stand[] {
  const first = suggested.flatMap((s) => (s.name === "open" ? s.waitsOn : []));
  return [...first, ...sides.stands.filter((s) => !s.yesTo && !first.includes(s) && (isVouched(s) || s.side === "passes on"))];
}
