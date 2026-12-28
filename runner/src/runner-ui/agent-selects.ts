/**
 * The runner UI page's **effort** and **model** cells on a backlog story's line. A story the runner has not taken up
 * (`todo`, not in the cloud, not claimed by a session build) shows each as a select whose change posts `story-agent`,
 * which rewrites the story file's frontmatter and commits it on `main`; any other story, one under way above all,
 * shows the plain value, since a run branch holds a copy of its file.
 */
import type { BacklogStoryView, StoryAgentKey } from "../lib/runner-api.ts";
import { agentOptions, DEFAULT_MODEL } from "./agent-options-view.ts";
import { lastBacklog, pollBacklog, renderBacklog } from "./backlog-panel.ts";
import { el } from "./dom.ts";
import { markWrites } from "./read-only.ts";
import { post } from "./server.ts";

/** Story `id`'s select for `key`, showing `current`; a change posts it (`""` clears a model) and polls the backlog. */
function agentSelect(id: string, key: StoryAgentKey, current: string | null): HTMLSelectElement {
  const select = markWrites(el("select", `agent-select${key === "effort" && current === null ? " warn" : ""}`));
  for (const option of agentOptions(key, current)) {
    const node = el("option", undefined, option.label);
    node.value = option.value;
    node.disabled = option.disabled;
    select.append(node);
  }
  select.value = current ?? "";
  select.title =
    key === "effort"
      ? `The effort ${id}'s phase owners run at; a change is committed to its file on the main branch`
      : `The model ${id}'s phase owners run on, which the model overrides never move; ${DEFAULT_MODEL} leaves it out (the runner's default model, which they may move); a change is committed to its file on the main branch`;
  select.addEventListener("change", () => {
    select.disabled = true;
    void post("story-agent", { id, key, value: select.value === "" ? null : select.value }).then(() => pollBacklog());
  });
  // A backlog poll skipped while the select had focus is drawn once it has left.
  select.addEventListener("blur", () => setTimeout(() => lastBacklog && renderBacklog(lastBacklog)));
  return select;
}

/**
 * Story `story`'s cell for `key`: a select while `editable`, else its value as text, a missing effort as a warning
 * `none` (the runner stops such a story) and a missing model empty (its phase owners run on the runner's default model, which the model overrides may move).
 */
export function agentCell(story: BacklogStoryView, key: StoryAgentKey, editable: boolean): HTMLTableCellElement {
  const current = story[key];
  if (editable) return el("td", "story-col", agentSelect(story.id, key, current));
  const missing = key === "effort" ? "none" : "";
  const cell = el("td", key === "effort" && current === null ? "story-col warn" : "story-col", current ?? missing);
  cell.title =
    key === "effort"
      ? current === null
        ? "The story sets no effort: the runner stops it at its next phase until one is set"
        : "The story's phase owners run at this effort"
      : current === null
        ? "The story sets no model: its phase owners run on the runner's default model, which the model overrides may move"
        : "The story's phase owners run on this model, which the model overrides never move";
  return cell;
}
