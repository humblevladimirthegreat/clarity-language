import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseCompoundCsv } from "../lexicon-compounds.js";
import { parseOverlayCsv, parsePublishedCsv } from "../lexicon-search.js";
import { buildLexiconIndex, lookupLexicon, rootsByForm, splitSenses } from "./lexicon.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

const published = parsePublishedCsv(
  "emoji,concrete,root,kind,shape,size,onset,abstract,event,mnemonic,english_by_pos,english_aliases,core\n" +
    "😀,grin,egevo,mind,one,,g,delight,none,m,v:smile,glad; joy,\n" +
    "🚶,walk,owoga,doing,order,,w,,concrete,m,,stroll,\n",
);
const compounds = parseCompoundCsv("stem,left,join,right,concrete,abstract,mnemonic,core\nowogalegevo,owoga,concrete,egevo,glad walk,,m,\n");
const overlays = parseOverlayCsv(ab("sense_form,pos,emoji,kind,gloss,definition,mnemonic,anchor,job\nahum,th,🗳️,sake,autonomy,d,m,sakes.md#word-shape,autonomy\n", "ahum"));
const index = buildLexiconIndex(published, compounds, overlays);

describe("splitSenses", () => {
  it("splits on ; , / and or", () => {
    assert.deepEqual(splitSenses("on / onto; upon or atop"), ["on", "onto", "upon", "atop"]);
  });
});

describe("buildLexiconIndex", () => {
  it("indexes senses with their side and english_by_pos roles", () => {
    assert.deepEqual(
      ["grin", "delight", "smile"].flatMap((w) => lookupLexicon(index, [w])),
      [
        { tier: "root", form: "egevo", emoji: "😀", side: "concrete", sense: "grin" },
        { tier: "root", form: "egevo", emoji: "😀", side: "abstract", sense: "delight" },
        { tier: "root", form: "egevo", emoji: "😀", side: "concrete", roles: [ROLE.verb], sense: "smile" },
      ],
    );
  });

  it("keeps aliases, compounds and overlays in their own tiers", () => {
    assert.deepEqual(
      ["glad", "glad walk", "autonomy"].flatMap((w) => lookupLexicon(index, [w])),
      [
        { tier: "alias", form: "egevo", emoji: "😀", senses: { concrete: "grin", abstract: "delight" }, sense: "glad" },
        { tier: "compound", form: "owogalegevo", emoji: "", side: "concrete", sense: "glad walk" },
        { tier: "overlay", form: ab("ahum"), emoji: "🗳️", pos: "th", anchor: "sakes.md#word-shape", overlayKind: "sake", sense: "autonomy" },
      ],
    );
  });

  it("ranks a root sense of any form above an alias of the lemma", () => {
    assert.deepEqual(lookupLexicon(index, ["stroll", "walk"]).map((s) => s.tier), ["root", "alias"]);
  });

  it("finds a name's root by form", () => {
    assert.equal(rootsByForm(index).get("owoga")!.sense, "walk");
  });
});
