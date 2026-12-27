import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { liveProgram, ruleOf } from "./live-rules.js";
import { consequences } from "./solve-clingo.js";
import { SHARED_RULES } from "./translate.js";

const rules = SHARED_RULES.filter((line) => line.includes(":- "));

test("a shared rule's names are those of its positive premises, and any other shape throws", () => {
  assert.deepEqual(ruleOf("clash(Q) :- holds(neg(Q)), fits(Q, P), not apart(Q, P), N != rk(1)."), { needs: new Set(["holds", "neg", "fits"]), gives: new Set(["clash"]) });
  assert.equal(ruleOf("% A title :- of rules."), undefined);
  assert.equal(ruleOf("on(a)."), undefined);
  assert.throws(() => ruleOf("p(X) :- q(X), 1 { r(X, Y) }."), /live-rules\.ts does not read/);
  assert.throws(() => ruleOf("p(X) :- q(X) : r(X)."), /live-rules\.ts does not read/);
  for (const rule of rules) assert.ok(ruleOf(rule)!.needs.size > 0, rule);
});

test("a rule stays when its names are written in the log's lines or in the head of a rule that stays", () => {
  const kept = (own: string) => liveProgram([...SHARED_RULES, own].join("\n")).split("\n").filter((line) => rules.includes(line));
  assert.deepEqual(kept("on(a)."), []);
  const place = kept("holds(place(s, a, rk(2))).");
  assert.ok(place.some((line) => line.startsWith("holds(neg(most(S, A)))")));
  // `neg` is in no line of the log: the rule above writes it.
  assert.ok(place.includes("clash(P) :- holds(P), holds(neg(P)), not apart(P, P)."));
  assert.ok(!place.some((line) => line.includes("say(")));
});

/** What the jobs add to a log's program: the acts a permission is asked of and the log's order (solve-say.ts), and the switches. */
const ADDED = ["ask(T) :- holds(say(W, P, R, A, E, T)).", "later(J, I) :- on(J), on(I), J > I.", "switch(widen).", "switch(closed).", "candidate(owuro(z(awa)))."];

/** Each golden program of the translator (fixtures/*.lp), the same with {@link ADDED}, and the lines of each fifth reading of it alone. */
function programs(): string[] {
  const fixtures = join(import.meta.dirname, "fixtures");
  return readdirSync(fixtures).filter((file) => file.endsWith(".lp")).flatMap((file) => {
    const golden = readFileSync(join(fixtures, file), "utf8");
    const lines = golden.split("\n");
    const ids = lines.flatMap((line) => /^on\(("[^"]*")\)\.$/.exec(line)?.[1] ?? []);
    return [golden, [golden, ...ADDED].join("\n"), ...ids.filter((_, i) => i % 5 === 0).map((id) => [...SHARED_RULES, ...lines.filter((line) => line.includes(id) && !line.startsWith("%"))].join("\n"))];
  });
}

test("a program says the same without the rules that can't fire in it", async () => {
  // Every name a shared rule needs, in a comment: with it no rule is left out.
  const every = `\n% ${[...new Set(rules.flatMap((rule) => [...ruleOf(rule)!.needs]))].map((name) => `${name}(`).join(" ")}`;
  const used = new Set<string>();
  const dropped = new Set<string>();
  for (const program of programs()) {
    assert.equal(liveProgram(program + every), program + every);
    const live = new Set(liveProgram(program).split("\n"));
    for (const rule of rules) (live.has(rule) ? used : dropped).add(rule);
    const [without, whole] = [await consequences(program, "cautious"), await consequences(program + every, "cautious")];
    assert.ok(without.ok && whole.ok);
    assert.deepEqual([...without.atoms].sort(), [...whole.atoms].sort(), program);
  }
  assert.deepEqual(rules.filter((rule) => !dropped.has(rule)), [], "each shared rule is left out of some program");
  assert.deepEqual(rules.filter((rule) => !used.has(rule)), [], "and stays in another");
});
