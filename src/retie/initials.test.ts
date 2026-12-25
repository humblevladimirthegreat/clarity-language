// The closed-form retie reads this folder; left as written, since `written` spells each text as the tree does.
// retie: skip
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { written } from "../forms/test-spelling.js";
import { respellInitials, titleInitials } from "./initials.js";

const PAGE = [
  "> `z@_nl vezuyol.`",
  ">",
  "> 🔊 `zrenulan vezuyol.`",
  ">",
  "> z-_nl.named | v-tell",
  ">",
  '> "The NL announces." (the office whose full title is *Book-Courage*)',
  "",
  "| `zanaxalazun` | long title | *Book-Courage* |",
  "| `z@_nl` (🔊 `zrenulan`) | initials | *the NL* |",
  "| `z=_nl` (🔊 `zrenular`) | resume | *that office again* |",
].map((line) => written(line)).join("\n");

describe("titleInitials", () => {
  it("takes each title root's first consonant, one letter per root", () => {
    assert.equal(titleInitials(written("zanaxalazun")), "nl");
    assert.equal(titleInitials(written("zanaxalazuxomun")), "nlm");
    assert.equal(titleInitials(written("zanan")), undefined);
  });
});

describe("respellInitials", () => {
  it("moves a handle, its 🔊 lines, its morph copy and its capitals with the title", () => {
    const text = PAGE.replace(written("zanaxalazun"), written("zanaxabazun"));
    const result = respellInitials(PAGE, text, new Map([[written("zanaxalazun"), written("zanaxabazun")]]));
    assert.equal(
      result.text,
      PAGE.replace(written("zanaxalazun"), written("zanaxabazun"))
        .replaceAll("_nl", "_nb")
        .replaceAll(written("zrenulan"), written("zrenubun"))
        .replaceAll(written("zrenular"), written("zrenubur"))
        .replaceAll("NL", "NB"),
    );
    assert.deepEqual(result.reviews, []);
    assert.deepEqual(result.fixes, [
      { index: 3, from: "z@_nl", to: "z@_nb" },
      { index: 50, from: "z-_nl", to: "z-_nb" },
      { index: 195, from: "z@_nl", to: "z@_nb" },
      { index: 245, from: "z=_nl", to: "z=_nb" },
      { index: 23, from: written("🔊 `zrenulan vezuyol.`"), to: written("🔊 `zrenubun vezuyol.`") },
      { index: 203, from: written("🔊 `zrenulan`"), to: written("🔊 `zrenubun`") },
      { index: 253, from: written("🔊 `zrenular`"), to: written("🔊 `zrenubur`") },
      { index: 80, from: "NL", to: "NB" },
      { index: 236, from: "NL", to: "NB" },
    ]);
  });

  it("leaves titles that share the old initials for review", () => {
    const before = `${PAGE}\n\nAlso \`${written("zanaxalomun")}\`.`;
    const text = before.replace(written("zanaxalazun"), written("zanaxabazun"));
    const result = respellInitials(before, text, new Map([[written("zanaxalazun"), written("zanaxabazun")]]));
    assert.equal(result.text, text);
    assert.deepEqual(result.reviews, [
      {
        index: 147,
        text: written("zanaxalazun / zanaxalomun"),
        reason: "titles share initials nl; respell their handles and 🔊 lines by hand",
      },
    ]);
  });

  it("changes nothing when the title's initials keep their letters", () => {
    const text = PAGE.replace(written("zanaxalazun"), written("zanaxalozun"));
    const result = respellInitials(PAGE, text, new Map([[written("zanaxalazun"), written("zanaxalozun")]]));
    assert.equal(result.text, text);
    assert.deepEqual(result.fixes, []);
  });
});
