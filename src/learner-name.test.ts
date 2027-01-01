import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import {
  DEFAULT_SELF_ROOT,
  eligibleNames,
  nameBanReason,
  SUGGESTED_EMOJI,
  suggestedNames,
  fillSelf,
  hasSelfSlot,
  unfillSelfChange,
} from "./learner-name.js";
import { pronounRoot } from "./parse/pronoun-parts.js";
import { CLOSED } from "./closed-roots.js";
import { onEnding } from "./forms/word-endings.js";
import { ENDING } from "./grammar/jobs.generated.js";
import { parseOverlayCsv, parsePublishedCsv } from "./lexicon-search.js";
import { ab } from "./ageben-marks.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rows = parsePublishedCsv(readFileSync(join(root, "data", "lexicon-published.csv"), "utf8"));
const overlays = parseOverlayCsv(readFileSync(join(root, "data", "lexicon-overlays.csv"), "utf8"));
const eligible = eligibleNames(rows, overlays);
const eligibleRoots = new Set(eligible.map((option) => option.root));
/** Current root of an emoji row, so these tests follow a lexicon retie. */
const rootOf = (emoji: string) => rows.find((row) => row.emoji === emoji)!.root;

describe("eligibleNames", () => {
  it("allows ordinary roots, including unflattering ones and rows without an abstract", () => {
    for (const root of ["😀", "💀", "💩", "🐀"].map(rootOf)) assert.equal(eligibleRoots.has(root), true, root);
  });

  it("bans only confusing names, with a reason", () => {
    const reason = (root: string) => nameBanReason(rows.find((row) => row.root === root)!, overlays);
    const roles = [pronounRoot("speaker"), pronounRoot("listener"), pronounRoot("youAndMe"), CLOSED.neutral];
    assert.equal(DEFAULT_SELF_ROOT, pronounRoot("speaker"), "with no name chosen, the slot is the speaker pronoun's root");
    const cast = [CLOSED.swan, CLOSED.lion, CLOSED.hibiscus];
    for (const root of [...roles, ...cast, CLOSED.glasses]) {
      assert.equal(eligibleRoots.has(root), false, root);
      assert.ok(reason(root), root);
    }
    assert.match(reason(CLOSED.lion)!, ab(/Alazun/, "Alazun"));
    // **-n** on a mood root (DECISION ✅, MAY 💭) is an ordinary proper name, so these stay eligible.
    for (const root of [rootOf("✅"), rootOf("💭")]) assert.equal(eligibleRoots.has(root), true, root);
    const flag = rows.find((row) => /[\u{1F1E6}-\u{1F1FF}]/u.test(row.emoji))!;
    assert.match(nameBanReason(flag, overlays)!, /country/);
  });
});

describe("suggestedNames", () => {
  it("offers all hand-picked names, each allowed and with both senses", () => {
    const suggested = suggestedNames(rows);
    assert.equal(suggested.length, SUGGESTED_EMOJI.length);
    for (const option of suggested) {
      assert.ok(eligibleRoots.has(option.root), option.root);
      assert.ok(option.concrete && option.abstract, option.root);
    }
    assert.equal(suggested[0]!.name, onEnding(rootOf("😀"), ENDING.named));
  });
});

describe("fillSelf", () => {
  it("fills words with the default speaker root", () => {
    assert.equal(fillSelf(ab("zSELFn vowurol.")), ab(`${onEnding(`z${CLOSED.microphone}`, ENDING.named)} vowurol.`));
  });

  it("fills gloss slots with the gloss English", () => {
    assert.equal(fillSelf("z-SELF | v-walk"), "z-speaker | v-walk");
    assert.equal(fillSelf("z-SELF | v-walk", "egeva"), `z-${onEnding("Egeva", ENDING.named)} | v-walk`);
  });

  it("leaves SELF inside an English word alone", () => {
    assert.equal(fillSelf("SELFISH"), "SELFISH");
    assert.equal(hasSelfSlot("SELFISH"), false);
    assert.equal(hasSelfSlot(ab("`zSELFn`")), true);
  });

  it("writes a filled splice back through the SELF slot", () => {
    const root = DEFAULT_SELF_ROOT;
    const named = (stem: string) => onEnding(stem, ENDING.named);
    assert.equal(unfillSelfChange(named("SELFxe"), named(`${root}xe`), named(`${root}xo`)), named("SELFxo"));
    assert.equal(unfillSelfChange(named("zSELF"), named(`z${root}`), named(`z${root}`)), named("zSELF"));
    assert.equal(unfillSelfChange(named("SELFxe"), named(`${root}xe`), ab("vuzunoxol")), null);
    assert.equal(unfillSelfChange(named("uwexe"), named(`${root}xe`), named(`${root}xo`)), null);
  });
});
