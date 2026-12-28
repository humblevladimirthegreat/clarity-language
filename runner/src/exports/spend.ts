/** What a model's tokens cost, by the token report's own measure: for a tool that starts agents and guards what they spend. No CLI. */

/** Dollars per input token of each model family, fitted to what recorded runs cost. */
export { INPUT_USD_PER_TOKEN } from "../lib/token-report-story.ts";
/** The family of a model's id, a key of {@link INPUT_USD_PER_TOKEN}; the id itself when it is of no known family. */
export { modelFamily } from "../lib/token-report-story.ts";
/** An API call's usage as a count of input tokens that would cost the same. */
export { weight } from "../lib/token-report-parse.ts";
