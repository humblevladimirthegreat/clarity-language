import assert from "node:assert/strict";
import { it } from "node:test";

import { parseCliArgs } from "./cli-args.js";
import { ab } from "../ageben-marks.js";

it("parseCliArgs reads the flags and keeps the Ageben inputs", () => {
  assert.deepEqual(
    [
      parseCliArgs(["--check-lexicon", "--rejections", "--constructions", "--at", "clause#adverbs-h", ab("zazozon vowurol."), "-"]),
      parseCliArgs(["--llm-prompt", "--loose", "--examples", "3", ab("zal.")]),
      parseCliArgs(["--json", "--check-ambiguity", ab("zal.")]),
    ],
    [
      { checkAmbiguity: false, constructions: true, checkLexicon: true, llmPrompt: false, loose: false, examples: undefined, json: false, rejections: true, at: "clause#adverbs-h", args: [ab("zazozon vowurol."), "-"] },
      { checkAmbiguity: false, constructions: false, checkLexicon: false, llmPrompt: true, loose: true, examples: 3, json: false, rejections: false, at: undefined, args: [ab("zal.")] },
      { checkAmbiguity: true, constructions: false, checkLexicon: false, llmPrompt: false, loose: false, examples: undefined, json: true, rejections: false, at: undefined, args: [ab("zal.")] },
    ],
  );
});

it("parseCliArgs refuses --json or --rejections with --llm-prompt, --loose without it, --at with --json, and --examples that is no whole number", () => {
  const refusal = (raw: string[]): string => {
    try {
      parseCliArgs([...raw, ab("zal.")]);
    } catch (error) {
      return (error as Error).message;
    }
    return "no refusal";
  };
  const refused = [["--json", "--llm-prompt"], ["--loose"], ["--at", "clause", "--json"], ["--rejections", "--llm-prompt"], ["--llm-prompt", "--examples", "x"]].map(refusal);
  assert.deepEqual(refused, [
    "--llm-prompt prints text; it does not combine with --constructions, --check-ambiguity, or --json",
    "--loose and --examples go with --llm-prompt",
    "--at adds lines to the gloss report; it does not combine with --llm-prompt or --json",
    "--rejections goes with the gloss report or --json, not --llm-prompt",
    '--examples wants a whole number, not "x"',
  ]);
});
