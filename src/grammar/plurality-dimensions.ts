// The dimensions of the plurality family's speaker and listener pronouns (plurality.md#clusivity), as a literal table:
// the jobs of `closed.pronoun` show no suffix, so the design search reads which part marks whom from here
// (docs/meta/design-search.md#dimensions).
import type { DimensionTable } from "./claim-types.js";

export const dimensions = [
  {
    paradigm: "person and set",
    sets: ["closed.pronoun"],
    dimensions: [
      { name: "person", exponents: ["vowels"], values: { uwe: "speaker", awa: "listener", aya: "speaker and listener" } },
      { name: "set", exponents: ["ending"], values: { named: "the person", "named plural": "the set built on the person" } },
    ],
  },
] satisfies readonly DimensionTable[];
