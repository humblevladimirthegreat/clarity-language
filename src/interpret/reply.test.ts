import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import {
  cascadeStopReply,
  checkLine,
  clashReply,
  closed,
  fillAnswerReply,
  fillClauseDraft,
  giveUpReply,
  listGroup,
  spell,
  stepRefusedDraft,
  whatIsItLikeDraft,
} from "./reply.js";
import { emptyLog, readQuestion } from "./log.js";
import { corpusParse } from "../parse/corpus-parse.js";
import { parseWithTables } from "../parse/parse-core.js";
import { claimRoleOfCode } from "./claim-roles.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const ageben = (gloss: string) => closed(glossToAgeben(gloss, tables, index));

/** Tables whose lexicon throws a `TypeError`: a bug, not a parse rejection. */
const broken = (tables: ClassifyTables): ClassifyTables =>
  new Proxy(tables, {
    get(target, prop, receiver) {
      if (prop === "published") throw new TypeError("broken tables");
      return Reflect.get(target, prop, receiver);
    },
  });

describe("checkLine", () => {
  it("passes a line that reads as one tree, with its constructions", () => {
    const check = checkLine(ageben("z-speaker | d-door | v-see"), tables);
    assert.equal(check.ok, true);
  });

  it("says why a line does not parse", () => {
    const check = checkLine("qqq zzz.", tables);
    assert.match(check.ok ? "" : check.why, /^does not parse \(Expected /);
  });

  it("throws on a failure that is not a parse rejection", () => {
    assert.throws(() => checkLine(ab("zahelan dazozon vayebel."), broken(tables)), /broken tables/);
  });
});

describe("spell", () => {
  it("gives nothing for a gloss no form spells", () => {
    assert.equal(spell({ gloss: "z-dog | v-not-a-real-sense", english: "" }, tables), undefined);
  });

  it("throws on a failure that is not a gloss the forms cannot spell", () => {
    assert.throws(() => spell({ gloss: "y-command | d-[red | dog] | v-construct", english: "" }, tables), /unbalanced bracket/);
  });
});

describe("shared shapes", () => {
  it("the solver's replies name readings by id and carry no line", () => {
    assert.deepEqual(
      [clashReply(["t:0.0", "t:2.0"]), giveUpReply(["t:0.0"]), giveUpReply([])],
      [
        { shape: "clash", english: "These cannot all hold: t:0.0, t:2.0.", because: ["t:0.0", "t:2.0"] },
        { shape: "giveUp", english: "Giving up t:0.0 resolves every clash.", because: ["t:0.0"] },
        { shape: "giveUp", english: "Nothing clashes; nothing needs giving up.", because: [] },
      ],
    );
  });

  it("a list is one leaf alone, else an and-list in the first leaf's role", () => {
    assert.equal(listGroup(["d-dog"]), "d-dog");
    assert.equal(listGroup(["d-dog", "d-door"]), "[d-dog | d-door | d-and]");
  });

  it("a fill answer: one role blank or a predicate blank a fragment, a tuple or a why clause no line", () => {
    const f = (at: string[], term: string[]) => ({ at, term, because: [] });
    assert.deepEqual(fillAnswerReply({ verdict: "filled", fillers: [f(["z"], [ab("zazozon")]), f(["z"], [ab("zalazun")])] }, tables), {
      shape: "fillFragment",
      english: ab("Azozon and Alazun.", "Azozon", "Alazun"),
      ageben: ab("zazozon zalazun zal"),
      gloss: ab("[z-Azozon | z-Alazun | z-and]", "Azozon", "Alazun"),
    });
    assert.equal(fillAnswerReply({ verdict: "filled", fillers: [f(["predicate.0"], [ab("gogozel")])] }, tables)?.gloss, "g-cat");
    assert.equal(fillAnswerReply({ verdict: "filled", fillers: [f(["z", "d"], [ab("zazozon"), ab("dodozel")])] }, tables), undefined);
    assert.equal(fillAnswerReply({ verdict: "filled", fillers: [f(["bl"], [ab("zalazun vezuvel")])] }, tables), undefined);
    assert.equal(fillAnswerReply({ verdict: "yes", fillers: [] }, tables)?.shape, "yes");
    assert.equal(fillAnswerReply({ verdict: "nobody", fillers: [] }, tables), undefined);
  });

  it("which one? asks what the noun is like, the noun as subject, and spells", () => {
    const draft = whatIsItLikeDraft({ leaf: "d-←dog", english: "dog" });
    assert.deepEqual(draft, { gloss: "y-question | g-wh | z-←dog", english: "Which dog?" });
    assert.equal(spell(draft, tables), ab("yel gar zodozer."));
    assert.equal(spell(listDraft(), tables), ab("zuwen dodozel dohel dal vayebel."));
  });

  it("a refused step names its verb and its referred roles, and spells (bounded-evaluator: step results)", () => {
    // A named thing stays bare; a common noun takes *the*.
    const refused = (gloss: string, role: "b" | "d") => {
      const draft = stepRefusedDraft(readQuestion(emptyLog(), ageben(gloss), tables)[0]!, [claimRoleOfCode(role)], tables)!;
      return [draft, spell(draft, tables)];
    };
    assert.deepEqual(
      [refused(ab("y-command | b-Azozon | v-pay", "Azozon"), "b"), refused("y-command | d-box | v-open", "d")],
      [
        [{ gloss: ab("z-speaker | [v-pay | v-not] | b-Azozon", "Azozon"), english: ab("I didn't pay Azozon.", "Azozon") }, ab("zuwen varal vul bazozon.")],
        [{ gloss: "z-speaker | [v-open | v-not] | d-box", english: "I didn't open the box." }, ab("zuwen vohel vul dubogal.")],
      ],
    );
  });

  it("a cascade's two stops spell, and name the orders by key (bounded-evaluator: standing orders, cascades)", () => {
    assert.deepEqual([cascadeStopReply("standingLoop", ["user@0#0", "user@1#0"], tables), cascadeStopReply("firingCap", [], tables)], [
      {
        shape: "standingLoop",
        english: "I stop the loop.",
        ageben: ab("zuwen dalugom vezohul."),
        gloss: "z-speaker | d-recurrence | v-stop",
        because: ["user@0#0", "user@1#0"],
      },
      { shape: "firingCap", english: "I stop at the limit.", ageben: ab("zuwen bonugum vezohul."), gloss: "z-speaker | b-boundary | v-stop", because: [] },
    ]);
  });
});

describe("fillClauseDraft: the one who answers says the clause", () => {
  const clause = (question: string, at: string, leaf: string) => {
    const draft = fillClauseDraft(ageben(question), at, { leaf, english: leaf }, tables)!;
    return [draft.gloss, spell(draft, tables) !== undefined];
  };

  it("I and you are swapped in the words kept from the question, and the answer's own word stays", () => {
    assert.deepEqual(clause("y-question | z-speaker | d-bell | v-give | b-wh", "b", "b-speaker"), ["z-listener | d-bell | v-give | b-speaker", true]);
    assert.deepEqual(clause(ab("y-question | d-wh | z-Alazun | v-give | b-speaker", "Alazun"), "d", "d-bell"), [ab("d-bell | z-Alazun | v-give | b-listener", "Alazun"), true]);
    assert.deepEqual(clause("y-question | z-listener-x | v-give | b-wh", "b", ab("b-Alazun", "Alazun")), [ab("z-speaker-x | v-give | b-Alazun", "Alazun"), true]);
  });

  it("a where answer swaps them too; what a quote holds, and *we*, stay", () => {
    const where = fillClauseDraft(ageben("y-question | z-listener | v-sit | [at | bl-wh]"), "claim/detail.0/hosted", { leaf: "[at | bl-house]", english: "at the house" }, tables, { hook: "at", nth: 0 });
    assert.equal(where!.gloss, "z-speaker | v-sit | [at | bl-house]");
    // Anything? and anywhere? take an answer as what? and where? do.
    const anywhere = fillClauseDraft(ageben("y-question | z-listener | v-sit | [at | bl-any]"), "claim/detail.0/hosted", { leaf: "[at | bl-house]", english: "at the house" }, tables, { hook: "at", nth: 0 });
    assert.equal(anywhere!.gloss, where!.gloss);
    const quoted = fillClauseDraft(ab("yel zar vehohel d[zuwen vowurol] buwen."), "z", { leaf: ab("z-Alazun", "Alazun"), english: ab("Alazun", "Alazun") }, tables);
    assert.equal(quoted!.gloss, ab("z-Alazun | v-sit | d-CITE[z-speaker | v-walk] | b-listener", "Alazun"));
  });
});

function listDraft() {
  return { gloss: `z-speaker | ${listGroup(["d-dog", "d-door"])} | v-see`, english: "I see a dog and a door." };
}

describe("spell and checkLine, made once", () => {
  const gloss = "[z-at-x-none | bl-house] | v-sleep";

  it("spells a gloss as a fresh spelling and check do, keyed by phrase and before", () => {
    const line = ageben(gloss);
    assert.equal(checkLine(line, tables).ok, true);
    assert.equal(spell({ gloss, english: "" }, tables), line);
    assert.equal(spell({ gloss, english: "" }, tables), line);
    assert.equal(spell({ gloss, english: "" }, tables, { phrase: true }), line.slice(0, -1));
  });

  it("gives a line that does not read undefined again, and keeps it apart from the line alone", () => {
    assert.equal(spell({ gloss, english: "" }, tables, { before: "qqq." }), undefined);
    assert.equal(spell({ gloss, english: "" }, tables, { before: "qqq." }), undefined);
    assert.equal(spell({ gloss, english: "" }, tables, { before: " " }), ageben(gloss));
  });

  it("checks a doc text from its held parse as a fresh parse does, and a rejection as a fresh one", () => {
    const text = ab("zexual blohahal vezuvel.");
    corpusParse(text, tables);
    const check = checkLine(text, tables);
    assert.equal(check.ok, true);
    assert.deepEqual(check.result, parseWithTables(text, tables, { constructions: true, checkAmbiguity: true, afterSentence: true }));
    assert.deepEqual(checkLine("qqq.", tables), checkLine("qqq.", tables));
    assert.match((checkLine("qqq.", tables) as { why: string }).why, /^does not parse/);
  });
});
