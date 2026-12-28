/**
 * The folders and the file a project has when its settings name no other (`project-settings.ts`, whose schema takes them
 * from here). A hook reads the settings without the schema, so it takes them from here too. No import.
 */

/** The defaults of `folders`. */
export const FOLDER_DEFAULTS = {
  backlog: "docs/backlog",
  plans: "docs/plans",
  runState: "docs/plans/run-state",
  notes: "docs/meta",
  procedures: "docs/meta/procedures",
} as const;

/** The default of `notes.ledger`. */
export const LEDGER_DEFAULT = "docs/meta/optimization-ledger.md";
