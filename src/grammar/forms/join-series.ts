// The join series vowels, each with its job, which the `join.*` ids name (joins.md#join-type-vowel-series), and made of its member of the vowel series:
// the part every other series set names.
import type { FormTable } from "../types.js";

export const JOIN_SERIES_FORMS = {
  name: "parser.JOIN_SERIES",
  members: [
    { job: "and", parts: ["form.vowelSeries.open"], cue: "add" },
    { job: "rankMore", parts: ["form.vowelSeries.back"], cue: "rank" },
    { job: "inOrder", parts: ["form.vowelSeries.openBack"], cue: "add, then rank: *and then*" },
    { job: "not", parts: ["form.vowelSeries.close"], cue: "undo" },
    { job: "everythingBut", parts: ["form.vowelSeries.closeOpen"], cue: "undo, then add" },
    { job: "rankLess", parts: ["form.vowelSeries.closeBack"], cue: "undo, then rank" },
    { job: "orExactlyOne", parts: ["form.vowelSeries.front"], cue: "choice" },
    { job: "andOr", parts: ["form.vowelSeries.openFront"], cue: "add, then choice" },
    { job: "equalRank", parts: ["form.vowelSeries.backFront"], cue: "rank, then choice (one shared rank)" },
    { job: "anythingBut", parts: ["form.vowelSeries.closeFront"], cue: "undo, then choice" },
  ],
} satisfies FormTable;
