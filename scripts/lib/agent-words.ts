/**
 * The words a story's agent fields take, with no Node import, so the runner UI page's compile takes them: its
 * `effort` (`EFFORTS`) and the models the page offers for its `model` (`MODEL_CHOICES`).
 */

/** The efforts a phase owner, or a story's `effort`, may name (`claude --effort`). */
export const EFFORTS = ["low", "medium", "high", "xhigh", "max"] as const;
export type Effort = (typeof EFFORTS)[number];

/**
 * The models the runner UI's model select offers for a story's `model`, beside none (the default). A story's `model`
 * may be any model word (`isModelWord`); the select shows one not listed here too.
 */
export const MODEL_CHOICES = ["fable", "opus", "sonnet", "haiku"] as const;
