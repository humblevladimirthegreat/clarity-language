// The grammar files the engines and the row check read, one per owning grammar page, or a family folder's files.
// Each entry is a file's `grammar` export (`import { grammar as joinRelations } from "./joins/relations.js";`).
import { grammar as everyProgram } from "./every-program.js";
import { grammar as hinge } from "./hinge.js";
import { grammar as holder } from "./holder.js";
import { grammar as coreHooks } from "./hooks/core.js";
import { grammar as discourseHooks } from "./hooks/discourse.js";
import { grammar as inClauseHooks } from "./hooks/in-clause.js";
import { grammar as joinedHooks } from "./hooks/joined.js";
import { grammar as joinRelations } from "./joins/relations.js";
import { grammar as may } from "./may.js";
import { grammar as numericPrefixes } from "./numeric-prefixes.js";
import { grammar as say } from "./say.js";
import type { GrammarFile } from "./types.js";

export const GRAMMAR_FILES: readonly GrammarFile[] = [
  joinRelations,
  discourseHooks,
  coreHooks,
  inClauseHooks,
  joinedHooks,
  holder,
  everyProgram,
  may,
  say,
  hinge,
  numericPrefixes,
];
