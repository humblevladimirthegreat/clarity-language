import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { grammar as everyProgram } from "../grammar/every-program.js";
import type { GrammarFile } from "../grammar/types.js";
import type { FnHead, FnRule, SolverRule } from "../grammar/solver-types.js";
import { notionalHolder } from "./translate-helpers.js";
import { fill, filledHeads, filledRules, fillRule, hookJobs, rowTexts, ruleText, viewClashes, viewTerm, wrapHolder } from "./translate-rows.js";
import { ab } from "../ageben-marks.js";

/** A grammar file with one construction row whose `solve` carries translation row `row`, given whole. */
function fileWith(row: number, solve: { fn?: string; rules?: FnRule[]; heads?: FnHead[] }): GrammarFile {
  const table = { row, title: "t", keys: "k", anchors: "a", program: "p" };
  const entry = solve.fn ? { ...solve, table } : { takes: ["x"], rules: solve.rules ?? [], table };
  return { file: "fixture.ts", constructions: [{ id: "fixture.row", status: "allowed", accept: [], reject: [], solve: [{ fn: "other" }, entry] }] } as unknown as GrammarFile;
}

const view = (t: string): string => `view(azozo,${t})`;

describe("translate-rows", () => {
  it("sorts every discourse hook with a job into one action", () => {
    assert.deepEqual(
      (["kept", "withdraw", "except"] as const).map((a) => [...hookJobs(a)].sort()),
      [
        ["add", "addOpen", "addToEarlier", "backToMain", "goFurther", "goFurtherOpen", "instance", "instanceOpen", "restate", "reword", "rewordOpen"],
        ["dropLast", "replace", "replaceOpen"],
        ["except", "exceptOpen"],
      ],
    );
  });

  it("gives the generic clashes inside a view as the every-program view rows state them", () => {
    const rows = ["view.clash", "view.clash.fits"].map((id) => everyProgram.everyProgram.find((r) => r.id === id)!.rule);
    assert.deepEqual(viewClashes(), rows.map(ruleText));
  });

  it("writes a view term as the claim encoder does, the holder's own MAY inside it", () => {
    assert.equal(viewTerm("azozo", "uduru(z(alazu))"), "view(azozo,uduru(z(alazu)))");
    assert.equal(viewTerm("azozo", "uduru(z(alazu))", true), "view(azozo,may(uduru(z(alazu))))");
  });

  it("fills any placeholder given, longest first and once, and leaves the rest as written", () => {
    assert.equal(fill("view(H, T)", { H: "h", T: "t" }), "view(h, t)");
    assert.equal(fill("holds(T[X]), fits(c(Id), P), T@to, i(Id, k)", { T: "a", "T[X]": "b(X)", "c(Id)": "c(r1,X)", Id: "r1" }, true), "holds(b(X)),fits(c(r1,X),P),T@to,i(r1,k)");
    assert.equal(fill("more(S, A, B)", { S: "B", A: "x", B: "y" }, true), "more(B,x,y)");
  });

  it("reads a function's rules and heads by its translation row, its template's rules for a template row", () => {
    const rules: FnRule[] = [{ head: "holds(T)", body: ["on(Id)"], kind: "holds" }];
    const heads: FnHead[] = [{ term: "more(S, A, B)", over: "pair" }];
    assert.deepEqual(rowTexts(17, [fileWith(17, { fn: "Translator.ranked", heads })]), { fn: "Translator.ranked", rules: [], heads });
    assert.deepEqual(rowTexts(1, [fileWith(1, { rules })]), { rules, heads: [] });
    assert.throws(() => rowTexts(2, [fileWith(1, { rules })]), /no solve entry carries translation row 2/);
  });

  it("writes row 4's whole-list denial as Translator.body does: …k per item, the wrap on the head and each held item", () => {
    const rules: FnRule[] = [{ head: "clash(notall(Id))", body: ["fits(i(Id, k), Pk)", "holds(Pk)", "…k", "on(Id)"], kind: "clash" }];
    const [rule] = filledRules(4, { values: { Id: "r1" }, items: 2, wrap: view }, [fileWith(4, { fn: "Translator.body", rules })]);
    assert.deepEqual(rule, {
      head: "view(azozo,notall(r1))",
      kind: "clash",
      body: [
        { atom: "fits(i(r1,1),P1)" },
        { atom: "holds(view(azozo,P1))", premise: "view(azozo,P1)" },
        { atom: "fits(i(r1,2),P2)" },
        { atom: "holds(view(azozo,P2))", premise: "view(azozo,P2)" },
      ],
    });
  });

  it("picks a function's rules by its key, the sign inside the wrap, and splits each marker's head", () => {
    const rules: FnRule[] = [
      { head: "holds(T)", body: ["on(Id)"], kind: "holds", when: ab("hual") },
      { head: "always(T)", body: ["on(Id)"], kind: "always", when: ab("hual") },
      { head: "holds(neg(T))", body: ["on(Id)"], kind: "holds", when: ab("hal") },
      { head: "never(T)", body: ["on(Id)"], kind: "never", when: ab("hal") },
    ];
    const files = [fileWith(15, { fn: "Translator.body", rules })];
    const how = { values: { T: "uduru(z(alazu))" }, wrap: view };
    assert.deepEqual(filledRules(15, { ...how, when: ab("hal") }, files), [
      { head: "view(azozo,neg(uduru(z(alazu))))", body: [], kind: "holds" },
      { head: "view(azozo,uduru(z(alazu)))", body: [], kind: "never" },
    ]);
    assert.deepEqual(filledRules(15, { ...how, when: ab("hual") }, files).map((r) => r.kind), ["holds", "always"]);
    const signed: SolverRule = { head: "holds(neg(Out))", body: ["on(Id)"], kind: "holds" };
    assert.equal(fillRule(signed, { values: { Out: "a" }, sign: -1 }).head, "a");
    assert.equal(fillRule({ head: "holds(Out)", body: ["on(Id)"], kind: "holds" }, { values: { Out: "a" }, sign: -1, wrap: view }).head, "view(azozo,neg(a))");
  });

  it("gives a gate, a choice and a channel fact their heads, unwrapped where Translator.rule writes no wrap", () => {
    const how = { values: { Id: "r1", Channel: "ch", T: "t" }, wrap: view };
    assert.deepEqual(fillRule({ head: "{ maybe(Id) }", body: ["on(Id)"], kind: "gate" }, how), { head: "maybe(r1)", body: [], kind: "gate" });
    assert.deepEqual(fillRule({ head: "{ holds(T) }", body: ["on(Id)"], kind: "choice" }, how), { head: "view(azozo,t)", body: [], kind: "choice" });
    assert.deepEqual(fillRule({ head: "via(Id, Channel)", body: ["on(Id)"], kind: "via" }, how), { head: "via(r1,ch)", body: [], kind: "via" });
    assert.throws(() => fillRule({ head: "holds(T)", body: [], kind: "clash" }), /not of kind clash/);
  });

  it("writes row 10's open rule as open (translate-body.ts) does: the caller's body for the isa premise, the exception wrapped", () => {
    const rule: SolverRule = { head: "{ holds(T[X]) }", body: ["holds(isa(X, K))", "not holds(neg(T[X]))", "on(Id)"], kind: "choice" };
    const lead = [{ atom: "holds(view(azozo,isa(X,odoze)))", premise: "view(azozo,isa(X,odoze))" }, { atom: "X!=m1" }];
    assert.deepEqual(fillRule(rule, { values: { "T[X]": "uduru(z(X))" }, lead, leadFor: ["holds(isa(X, K))"], wrap: view }), {
      head: "view(azozo,uduru(z(X)))",
      kind: "choice",
      body: [...lead, { atom: "not holds(view(azozo,neg(uduru(z(X)))))" }],
    });
  });

  it("writes a hinge's rules as hinge does: the slot's wrap, a denied outcome's pair swapped, the term as a unit", () => {
    const wc = (t: string) => t;
    const wrap = (t: string, slot?: string) => (slot === "c(Id)" ? wc(t) : view(t));
    const back: SolverRule = { head: "holds(neg(Cond))", body: ["holds(if(c(Id), o(Id)))", "fits(P, o(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" };
    const how = { values: { Id: "r1", Cond: "c1" }, units: { "if(c(Id), o(Id))": "if(c(r1),neg(o(r1)))" }, wrap };
    assert.deepEqual(fillRule(back, { ...how, deny: ["o(Id)"] }).body, [
      { atom: "holds(view(azozo,if(c(r1),neg(o(r1)))))", premise: "view(azozo,if(c(r1),neg(o(r1))))" },
      { atom: "fits(o(r1),P)" },
      { atom: "holds(view(azozo,P))", premise: "view(azozo,P)" },
    ]);
    const forth: SolverRule = { head: "holds(Out)", body: ["fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" };
    assert.deepEqual(fillRule(forth, { values: { Id: "r1", Out: "o1" }, wrap }), { head: "view(azozo,o1)", body: [{ atom: "fits(c(r1),P)" }, { atom: "holds(P)", premise: "P" }], kind: "holds" });
  });

  it("fills a function's heads, their body's premises marked", () => {
    const heads: FnHead[] = [
      { term: "more(S, A, B)", over: "pair" },
      { term: "T[v]", over: "verb", body: ["member(ls(Id, P), X, k)"] },
    ];
    assert.deepEqual(filledHeads(44, { values: { S: "s", A: "a", B: "b", Id: "r1", "T[v]": "t" } }, [fileWith(44, { fn: "Translator.verbJoin", heads })]), [
      { term: "more(s,a,b)", over: "pair", body: [] },
      { term: "t", over: "verb", body: [{ atom: "member(ls(r1,P),X,k)" }] },
    ]);
  });

  it("reads the notional holder from the family's view wrap, as the solver names it", () => {
    assert.equal(wrapHolder("notional", { Id: "r1" }), notionalHolder("r1"));
  });
});
