/**
 * The sake row (sakes.md#met, for-a-sake.md#whose-stake): a sake word on `/ɡ/` after a noun says how that belonging
 * stands toward a sake, and that it is yours (sakes.md: "The sake word on `/ɡ/` already says the house is yours"). The
 * verbless claim `zohahal guwatham.` is the term `sake(Thing, Who, Sake, Stance, Ending)`, with no `isa(Thing, ..)` for
 * the sake word:
 *
 * - `Thing` the noun's term (a first mention keeps its `isa` witness),
 * - `Who` whose stake it is: the `bl-` party after the sake word, else the turn's speaker (`sp("…")`; a question has
 *   no turn, so `speaker`),
 * - `Sake` the sake root (`uwa` competence), `Stance` the stance vowel (`a` met, `u` unmet), and `Ending` the ending
 *   (`l`, `m`, `r`: the time horizon on met, the changeability on unmet), kept as said.
 *
 * `holds(sake(nm("t:0.0",z),sp("A"),uwa,a,m)) :- on("t:0.0").` A sake word in a list (`zanal godethur guwathal gal.`),
 * beside a verb, a feeling word, or a sake word with any frame or detail of its own stays left.
 */
import { pool } from "./translate-conditions.js";
import { name, str, termFrames } from "./translate-helpers.js";
import type { Ctx } from "./translate-types.js";
import { readingParts, type Translator } from "./translate.js";
import type { Detail, Frame, Reading, Term } from "./types.js";

export type SakeClaim = { thing: Term; detail: Detail; frame: Frame };

/** The values a plain sake word carries: no feeling tail (`horizon`, `locus`). */
const SAKE_VALUES: ReadonlySet<string> = new Set(["root", "pos", "stanceVowel", "ending"]);

/** The verbless claim the sake row takes: one thing in `/z/` and one sake word on `/ɡ/`, or undefined. */
export function sakeOf(reading: Reading): SakeClaim | undefined {
  const { claim } = reading;
  const thing = claim.roles.z;
  const pred = claim.predicate[0];
  if (reading.unread.length || claim.verb || claim.clauses || claim.roles.d || claim.roles.b || claim.details.length || claim.predicate.length !== 1) return undefined;
  if (thing?.kind !== "thing" || pred?.kind !== "thing" || termFrames(thing).length || termFrames(pred).length) return undefined;
  if (reading.stanceLists?.length || reading.frames.some((f) => f.key !== "slot:newMember")) return undefined;
  if (thing.details.some((d) => d.frames?.length || d.content?.length || d.hosted)) return undefined;
  const [detail, ...rest] = pred.details;
  const frame = detail?.frames?.length === 1 ? detail.frames[0] : undefined;
  if (!detail || rest.length || detail.key !== "lexReading:sake:g" || detail.content?.length || detail.details?.length || detail.hosted) return undefined;
  if (!frame || frame.key !== detail.key || frame.content?.length || frame.hosted || frame.inner?.length) return undefined;
  if (!Object.keys(frame.values).every((k) => SAKE_VALUES.has(k)) || !frame.values.root || !frame.values.stanceVowel || !frame.values.ending) return undefined;
  return { thing, detail, frame };
}

/** The sake row's rules for a reading {@link sakeOf} took. */
export function sakeRow(tr: Translator, reading: Reading, s: SakeClaim): void {
  const id = str(reading.id);
  const out: string[] = [];
  const ctx: Ctx = { reading, id, subst: new Map(), asserted: true, out };
  for (const f of reading.frames) if (f.key === "slot:newMember" && f.hosted) tr.newMembers.add(f.hosted);
  const { root, stanceVowel, ending } = s.frame.values;
  const thing = tr.term(s.thing, "z", ctx);
  const who = s.frame.party ? tr.term(s.frame.party, "b", ctx) : tr.speaker(reading);
  const text = `sake(${thing},${who},${name(root!)},${name(stanceVowel!)},${name(ending!)})`;
  tr.rule(ctx, text, []);
  pool(tr, reading, text, reading.claim, 1);
  tr.use(s.detail, s.frame, ...reading.frames);
  const parts = readingParts(reading);
  const unused = parts.filter((p) => !tr.used.has(p.of));
  if (unused.length) return tr.leave(reading, { construction: unused[0]!.key, key: unused[0]!.key, reason: "unused", unused: unused.map((p) => p.text) });
  tr.accounting.set(reading.id, { parts, used: tr.used });
  tr.readings.push(reading.id);
  tr.lines.push(`% ${reading.id}`, `on(${id}).`, ...out);
}
