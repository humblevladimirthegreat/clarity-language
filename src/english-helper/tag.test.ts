import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { cueWords, doerVerb, tagEnglish } from "./tag.js";
import { ab } from "../ageben-marks.js";

function terms(text: string) {
  return tagEnglish(text).flatMap((s) => s.clauses.flatMap((c) => c.terms));
}

function clause(text: string) {
  return tagEnglish(text)[0]!.clauses[0]!;
}

describe("tagEnglish", () => {
  it("reads a word's class from context", () => {
    const [, saw, , tool] = terms("He saw a saw.");
    assert.deepEqual(
      [saw, tool].map((t) => [t!.cls, t!.lemma]),
      [
        ["verb", "see"],
        ["noun", "saw"],
      ],
    );
  });

  it("reads a noun / verb word between its subject and to + verb as the verb", () => {
    const verbs = [ab("Ahelan wishes to sing.", "Ahelan"), "The cat wishes to eat.", ab("Ahelan often wishes to sing.", "Ahelan")].map((text) => {
      const wishes = terms(text).find((x) => x.normal === "wishes")!;
      return [wishes.cls, wishes.lemma, wishes.plural];
    });
    assert.deepEqual(verbs, Array(3).fill(["verb", "wish", undefined]));
    assert.deepEqual(
      ["The wishes to sing were loud.", "My plans to leave failed."].map((text) => terms(text)[1]!.cls),
      ["noun", "noun"],
    );
  });

  it("reads a verb word after a count or amount word, before a verb, as a plural noun", () => {
    const nouns = ["Seven or more birds sing.", ab("Uzozen sees that fewer dogs bark.", "Uzozen")].map((text) => {
      const noun = terms(text).find((x) => x.normal === "birds" || x.normal === "dogs")!;
      return [noun.cls, noun.plural];
    });
    assert.deepEqual(nouns, [
      ["noun", true],
      ["noun", true],
    ]);
    assert.equal(terms("The cat sees two dogs.").find((x) => x.normal === "sees")!.cls, "verb");
  });

  it("lemmatizes irregular forms", () => {
    const t = terms("The children went home.");
    assert.deepEqual(
      [t.find((x) => x.normal === "children")!.lemma, t.find((x) => x.normal === "went")!.lemma, terms("Cats sleep.")[0]!.lemma],
      ["child", "go", "cat"],
    );
  });

  it("reads a preposition the library tags as an adjective", () => {
    assert.deepEqual(
      ["aboard", "underneath", "beneath"].map((word) => terms(`We sat ${word} the train.`).find((x) => x.normal === word)!.cls),
      ["preposition", "preposition", "preposition"],
    );
  });

  it("expands contractions into a negative word", () => {
    assert.deepEqual(
      terms("My sister couldn't come.").map((x) => [x.normal, x.cls]),
      [
        ["my", "pronoun"],
        ["sister", "noun"],
        ["could", "modal"],
        ["not", "negative"],
        ["come", "verb"],
      ],
    );
  });

  it("applies a forced reading", () => {
    const [, saw] = terms("He saw/n it.");
    assert.deepEqual([saw!.cls, saw!.lemma, saw!.forced], ["noun", "saw", true]);
  });

  it("records clause features", () => {
    assert.deepEqual(clause(ab("Azozon will have been walking.", "Azozon")).features, { modals: ["will"], negated: false, question: false, tense: "future", perfect: true, progressive: true });
    assert.deepEqual(
      ["Where did you go?", "I used to walk.", ab("Alazun had seen it.", "Alazun")].map((text) => clause(text).features),
      [
        { modals: [], negated: false, question: true, tense: "past" },
        { modals: [], negated: false, question: false, usedTo: true, tense: "past" },
        { modals: [], negated: false, question: false, tense: "past", perfect: true },
      ],
    );
  });

  it("marks names, plurals and possessives", () => {
    const t = terms(ab("The dogs like Alazun's house.", "Alazun"));
    const alazun = t.find((x) => x.normal === ab("alazun"))!;
    assert.deepEqual(
      [t.find((x) => x.normal === "dogs")!.plural, alazun.proper, alazun.possessive, terms("The walker sits.")[1]!.proper],
      [true, true, true, undefined],
    );
  });
});

describe("doerVerb", () => {
  it("finds the verb under an -er noun", () => {
    assert.deepEqual(
      ["teacher", "writer", "runner", "actor", "sister", "mother"].map(doerVerb),
      ["teach", "write", "run", "act", undefined, undefined],
    );
  });
});

describe("percents", () => {
  const numbers = (text: string) => terms(text).flatMap((t) => (t.cls === "number" ? [[t.text, t.normal, t.value, !!t.percent]] : []));

  it("reads a number and the percent after it as one word, as with the sign", () => {
    assert.deepEqual(numbers("30% of cats"), [["30%", "30%", 30, true]]);
    assert.deepEqual(numbers("Thirty percent of cats"), [["Thirty percent", "30%", 30, true]]);
    assert.deepEqual(numbers("30 per cent of cats"), [["30 per cent", "30%", 30, true]]);
    assert.deepEqual(numbers("30 cats"), [["30", "30", 30, false]]);
  });

  it("reads an amount of several words as one word, alone and with its percent", () => {
    assert.deepEqual(numbers("Fifty-five percent of cats"), [["Fifty-five percent", "55%", 55, true]]);
    assert.deepEqual(numbers("fifty five per cent of cats"), [["fifty five per cent", "55%", 55, true]]);
    assert.deepEqual(numbers("a hundred and five percent of cats"), [["a hundred and five percent", "105%", 105, true]]);
    assert.deepEqual(numbers("twenty-five cats"), [["twenty-five", "twenty five", 25, false]]);
  });

  it("keeps separate amounts, and the words of a fraction, apart", () => {
    assert.deepEqual(numbers("two, three cats").map(([, , value]) => value), [2, 3]);
    assert.deepEqual(numbers("two and twenty five cats").map(([, , value]) => value), [2, 25]);
    assert.deepEqual(numbers("two thirds of the cats").map(([text]) => text), ["two", "thirds"]);
  });

  it("marks an amount of several words that ends in a rank as a rank", () => {
    const rank = terms("the twenty-first dog").find((t) => t.cls === "number")!;
    assert.deepEqual([rank.value, rank.ordinal], [21, true]);
  });

  it("reads percentage points as one word that is no percent", () => {
    for (const text of ["five percentage points", "5 percentage points"]) {
      const [points, ...rest] = terms(text);
      assert.deepEqual([points!.text, points!.value, points!.points, points!.percent, rest], [text, 5, true, undefined, []]);
    }
  });
});

describe("cueWords", () => {
  it("splits a cue the way the tagger splits a sentence", () => {
    assert.deepEqual(["can't", "so that"].map(cueWords), [
      ["can", "not"],
      ["so", "that"],
    ]);
  });

  it("keeps a percent's sign, so a cue tells it from a count", () => {
    assert.deepEqual(["25% of the cats", "5 or more"].map(cueWords), [["25%", "of", "the", "cats"], ["5", ab("or"), "more"]]);
  });
});
