import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { PracticeItem, SpoilerLine } from "../lint/practice-items.js";
import { checkpointAnswers } from "./load.js";

const item = (spoiler: SpoilerLine[], also: string[] = []): PracticeItem => ({
  type: "en-ag",
  number: 1,
  index: 0,
  prompt: { start: 0, end: 0 },
  promptSpans: [],
  promptEnglish: "Azozon walks.",
  hasDetails: true,
  spoiler,
  alsoCorrect: also.map((text) => ({ text, index: 0 })),
});

describe("checkpointAnswers", () => {
  it("gives the spoiler's Ageben line, then each also-correct span", () => {
    const answers = checkpointAnswers(item([{ text: "zazozon vowurol.", index: 0, kind: "ageben" }], ["vowurol zazozon."]), "x.md:3");
    assert.deepEqual(answers, ["zazozon vowurol.", "vowurol zazozon."]);
  });

  it("throws, naming the item, when the spoiler has no Ageben line", () => {
    const html = item([{ text: "<code>zazozon vowurol.</code>", index: 0, kind: "text" }]);
    assert.throws(() => checkpointAnswers(html, "x.md:3"), /x\.md:3: checkpoint item has no Ageben answer line/);
  });
});
