/**
 * The words a story's agent fields take, with no Node import, so the runner UI page's compile takes them: its
 * `effort` (`EFFORTS`) and the models the page offers for its `model` (`MODEL_CHOICES`).
 */
import { MODEL_NAMES } from "./models/names.ts";

/** The efforts a phase owner, or a story's `effort`, may name (`claude --effort`). */
export const EFFORTS = ["low", "medium", "high", "xhigh", "max"] as const;
export type Effort = (typeof EFFORTS)[number];

/**
 * The models the runner UI's model select offers for a story's `model`, beside none (the default): the registry's
 * tiers, then its aliases (`MODEL_NAMES` of `models/names.ts`), the words `isModelWord` takes. The select shows a
 * stored one not listed here too, which the story checks refuse.
 */
export const MODEL_CHOICES: readonly string[] = MODEL_NAMES;
