/**
 * The runner UI page's **effort** and **model** selects, with no DOM: whether a story takes them, and the options each
 * offers. `agent-selects.ts` draws what these return; the tests import this module directly.
 */
import { EFFORTS, MODEL_CHOICES } from "../lib/agent-words.ts";
import type { BacklogStoryView, StoryAgentKey } from "../lib/runner-api.ts";

/** What the model select shows for no `model`: the runner's default model, which the model overrides may move. */
export const DEFAULT_MODEL = "default";

/** Whether story `story` takes an agent select: `todo`, and neither in the cloud nor claimed (`claimed`) nor in a slot (`live`). */
export function agentEditable(story: Pick<BacklogStoryView, "status" | "cloud">, live: boolean, claimed: boolean): boolean {
  return story.status === "todo" && story.cloud === null && !live && !claimed;
}

/**
 * The options of story `key`'s select, each a value (`""` for none) and its label: every effort, a missing one as a
 * warning `none` first, which cannot be chosen; or none (the default) and every tier and alias of the model registry
 * (`MODEL_CHOICES`), with `current` added when it is a model the list does not name.
 */
export function agentOptions(key: StoryAgentKey, current: string | null): { value: string; label: string; disabled: boolean }[] {
  if (key === "effort") {
    const none = current === null ? [{ value: "", label: "none", disabled: true }] : [];
    return [...none, ...EFFORTS.map((e) => ({ value: e, label: e, disabled: false }))];
  }
  const models: string[] = [...MODEL_CHOICES];
  if (current !== null && !models.includes(current)) models.push(current);
  return [{ value: "", label: DEFAULT_MODEL, disabled: false }, ...models.map((m) => ({ value: m, label: m, disabled: false }))];
}
