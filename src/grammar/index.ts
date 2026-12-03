// The grammar files the engines and the row check read, one per owning grammar page.
// Each entry is a file's `grammar` export (`import { grammar as joinRelations } from "./join-relations.js";`).
import { grammar as discourseHooks } from "./discourse-hooks.js";
import { grammar as everyProgram } from "./every-program.js";
import { grammar as hinge } from "./hinge.js";
import { grammar as holder } from "./holder.js";
import { grammar as joinRelations } from "./join-relations.js";
import { grammar as may } from "./may.js";
import { grammar as numericPrefixes } from "./numeric-prefixes.js";
import { grammar as say } from "./say.js";
import type { GrammarFile } from "./types.js";

export const GRAMMAR_FILES: readonly GrammarFile[] = [joinRelations, discourseHooks, holder, everyProgram, may, say, hinge, numericPrefixes];
